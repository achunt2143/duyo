// Renders every case with the sprite-era CSS and with the current CSS at device scales 1, 1.5 and 2,
// compares them, and writes ./report (README.md, results.json, crops/).
//   node scripts/sprite-diff/run.mjs [id-filter ...]
// Uses Microsoft Edge or Chrome over the DevTools protocol; set CHROMIUM_PATH to pick one.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from './serve.mjs';
import { cases } from './cases.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(resolve(here, '../../../../package.json'));
const WebSocket = require('ws');
const SCALES = [1, 1.5, 2];
const filters = process.argv.slice(2);
const selected = cases.filter((c) => !filters.length || filters.some((f) => c.id.includes(f)));
if (!selected.length) { console.error('no cases match', filters); process.exit(1); }

const browserPath = process.env.CHROMIUM_PATH || [
	'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
	'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
	'C:/Program Files/Google/Chrome/Application/chrome.exe',
	'/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].find(existsSync);
if (!browserPath) { console.error('No Chromium found; set CHROMIUM_PATH'); process.exit(1); }

const server = await serve(0);
const port = server.address().port;
const profile = mkdtempSync(join(tmpdir(), 'sprite-diff-'));
const debugPort = 9300 + Math.floor(Math.random() * 500);
const proc = spawn(browserPath, [
	'--headless=new', `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profile}`,
	'--no-first-run', '--no-default-browser-check', '--disable-gpu', '--hide-scrollbars',
	'--force-color-profile=srgb', '--font-render-hinting=none', 'about:blank',
], { stdio: 'ignore' });

async function target() {
	for (let i = 0; i < 100; i++) {
		try {
			const list = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
			const page = list.find((t) => t.type === 'page');
			if (page) return page.webSocketDebuggerUrl;
		} catch {}
		await new Promise((ok) => setTimeout(ok, 100));
	}
	throw new Error('browser did not start');
}

function connect(url) {
	const ws = new WebSocket(url, { perMessageDeflate: false, maxPayload: 512 * 1024 * 1024 });
	let id = 0;
	const pending = new Map();
	ws.on('message', (m) => {
		const msg = JSON.parse(m);
		if (msg.id && pending.has(msg.id)) {
			const { ok, fail } = pending.get(msg.id);
			pending.delete(msg.id);
			msg.error ? fail(new Error(JSON.stringify(msg.error))) : ok(msg.result);
		}
	});
	const send = (method, params = {}) => new Promise((ok, fail) => {
		const n = ++id;
		pending.set(n, { ok, fail });
		ws.send(JSON.stringify({ id: n, method, params }));
	});
	return new Promise((ok) => ws.on('open', () => ok({ send, close: () => ws.close() })));
}

const cdp = await connect(await target());
const evaluate = async (expression) => {
	const r = await cdp.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
	if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
	return r.result.value;
};
async function go(url) {
	await cdp.send('Page.navigate', { url });
	for (let i = 0; i < 200; i++) {
		if (await evaluate('window.__ready === true').catch(() => false)) return;
		await new Promise((ok) => setTimeout(ok, 50));
	}
	throw new Error('page never ready: ' + url);
}

async function shoot(side, scale) {
	await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1400, height: 900, deviceScaleFactor: scale, mobile: false });
	await go(`http://localhost:${port}/scripts/sprite-diff/page.html?side=${side}&paused=1&only=${encodeURIComponent(selected.map((c) => c.id).join(','))}`);
	const rects = await evaluate(`[...document.querySelectorAll('.case')].map((e) => { const r = e.getBoundingClientRect(); return { id: e.dataset.id, x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height }; })`);
	const out = {};
	for (const r of rects) {
		const shot = await cdp.send('Page.captureScreenshot', {
			format: 'png', captureBeyondViewport: true,
			clip: { x: r.x, y: r.y, width: r.w, height: r.h, scale: 1 },
		});
		out[r.id] = 'data:image/png;base64,' + shot.data;
	}
	return out;
}

const results = [];
const boxModel = [];
const reportDir = join(here, 'report');
const cropDir = join(reportDir, 'crops');
mkdirSync(cropDir, { recursive: true });
try {
	await cdp.send('Page.enable');
	await cdp.send('Runtime.enable');
	for (const scale of SCALES) {
		const before = await shoot('before', scale);
		const after = await shoot('after', scale);
		await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1400, height: 900, deviceScaleFactor: 1, mobile: false });
		await go(`http://localhost:${port}/scripts/sprite-diff/diff.html`);
		for (const c of selected) {
			if (!before[c.id] || !after[c.id]) continue;
			const r = await evaluate(`window.__compare(${JSON.stringify(before[c.id])}, ${JSON.stringify(after[c.id])})`);
			const name = `${c.id}-${String(scale).replace('.', '_')}x.png`;
			writeFileSync(join(cropDir, name), Buffer.from(r.crop.split(',')[1], 'base64'));
			const scored = !c.texture && !c.animated && !c.byEye;
			results.push({ id: c.id, sprites: c.sprites, scale, size: r.size, sizeMatch: r.sizeMatch, mismatch: r.mismatch, shape: r.shape, mean: r.mean, scored, note: c.note || '', crop: `crops/${name}` });
			const pct = (v) => (v * 100).toFixed(2).padStart(6) + '%';
			console.log(`${c.id.padEnd(34)} ${String(scale).padEnd(4)}x ${r.size.padEnd(10)} mismatch ${pct(r.mismatch)} shape ${pct(r.shape)} mean ${pct(r.mean)}${scored ? '' : '  (by eye)'}${r.sizeMatch ? '' : '  SIZE DIFFERS'}`);
		}
	}

	// Box model check: every element of every case must keep its box under a page-wide `* { box-sizing: border-box }`.
	await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1400, height: 900, deviceScaleFactor: 1, mobile: false });
	const only = encodeURIComponent(selected.map((c) => c.id).join(','));
	const boxes = async (extra) => {
		await go(`http://localhost:${port}/scripts/sprite-diff/page.html?side=after&paused=1&only=${only}${extra}`);
		return evaluate(`Object.fromEntries([...document.querySelectorAll('.case')].map((c) => { const o = c.getBoundingClientRect();
			return [c.dataset.id, [...c.querySelectorAll('*')].map((e) => { const r = e.getBoundingClientRect();
				return { name: (typeof e.className === 'string' && e.className) || e.tagName.toLowerCase(), box: [r.x - o.x, r.y - o.y, r.width, r.height].map(Math.round).join() }; })]; }))`);
	};
	const plain = await boxes('');
	const reset = await boxes('&reset=1');
	for (const [id, list] of Object.entries(plain)) {
		const changed = list.filter((e, i) => reset[id]?.[i] && reset[id][i].box !== e.box).map((e, i) => `${e.name}`);
		if (changed.length) boxModel.push({ id, changed });
	}
	if (boxModel.length) {
		process.exitCode = 1;
		console.log('\nBOX MODEL: these change under `* { box-sizing: border-box }`:');
		for (const b of boxModel) console.log(`  ${b.id}: ${b.changed.slice(0, 5).join(', ')}${b.changed.length > 5 ? ', ...' : ''}`);
	} else {
		console.log('\nbox model: no case changes under `* { box-sizing: border-box }`');
	}
} finally {
	cdp.close();
	proc.kill();
	server.close();
	setTimeout(() => { try { rmSync(profile, { recursive: true, force: true }); } catch {} }, 500);
}

// Merge with earlier results for cases not run this time, so a filtered run doesn't drop the rest.
const resultsFile = join(reportDir, 'results.json');
let previous = [];
try { previous = JSON.parse((await import('node:fs')).readFileSync(resultsFile, 'utf8')); } catch {}
const ran = new Set(results.map((r) => r.id));
const all = [...previous.filter((r) => !ran.has(r.id) && cases.some((c) => c.id === r.id)), ...results]
	.sort((a, b) => cases.findIndex((c) => c.id === a.id) - cases.findIndex((c) => c.id === b.id) || a.scale - b.scale);
writeFileSync(resultsFile, JSON.stringify(all, null, 2));
const keep = new Set(all.map((r) => r.crop.slice('crops/'.length)));
for (const f of readdirSync(cropDir)) if (!keep.has(f)) rmSync(join(cropDir, f));

const pct = (v) => (v * 100).toFixed(2) + '%';
const rows = all.map((r) => `| \`${r.id}\` | ${r.sprites.map((s) => '`' + s + '`').join(' ')} | ${r.scale}× | ${r.size}${r.sizeMatch ? '' : ' ⚠'} | ${r.scored ? pct(r.mismatch) : 'by eye'} | ${r.scored ? pct(r.shape) : ''} | ${r.scored ? pct(r.mean) : ''} | ![](${r.crop}) |`);
writeFileSync(join(reportDir, 'README.md'), `# Drawn Onyx chrome vs. sprites

Generated by \`node scripts/sprite-diff/run.mjs\`. Crops are written to ./crops locally and not committed; run it to see them. Each crop is: sprite-era CSS | drawn CSS | difference
(red: shape mismatch, yellow: colour mismatch over ${16}/255 only, grey: under the threshold).
See \`../README.md\` for what the columns mean.

${(await import('./notes.mjs')).notes}

## Box model

Each case is also laid out under a page-wide \`* { box-sizing: border-box }\` (Remochi's stylesheet has one), and every
box must stay where it was. ${boxModel.length ? 'These cases change: ' + boxModel.map((b) => '`' + b.id + '`').join(', ') + '.' : 'Last run: no case changes.'}

| case | sprites | scale | size | mismatch | shape | mean | crop |
|---|---|---|---|---|---|---|---|
${rows.join('\n')}
`);
console.log(`\nwrote ${join(reportDir, 'README.md')}`);
