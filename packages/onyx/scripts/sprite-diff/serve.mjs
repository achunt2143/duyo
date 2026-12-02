// Serves packages/onyx over http so the pages can load both sides' CSS.
//   node scripts/sprite-diff/serve.mjs [port]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const TYPES = {
	'.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript',
	'.png': 'image/png', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.json': 'application/json',
};

export function serve(port = 4191) {
	const server = createServer(async (req, res) => {
		const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '');
		const file = join(root, path);
		if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
		try {
			const body = await readFile(file);
			res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
			res.end(body);
		} catch {
			res.writeHead(404).end();
		}
	});
	return new Promise((ok) => server.listen(port, () => ok(server)));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
	const port = Number(process.argv[2]) || 4191;
	await serve(port);
	console.log(`http://localhost:${port}/scripts/sprite-diff/gallery.html`);
}
