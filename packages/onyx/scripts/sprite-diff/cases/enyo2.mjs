// Enyo 2 Onyx sprites behind the --onyx-*-image variables (variables.css).
// Each case uses the DOM and classes the kinds render (controls.tsx, navigation.tsx).
export const notes = [
	'- **Enyo 2 sprites** (checkbox, more, slider knob, close, cancel, grabber, gradients) are drawn as SVG data URIs of the same size and state layout, fitted to the pixels of the sprites; edges differ by under a pixel.',
	'- **Gradients**: the drawn ramp is crisp where the sprite was resampled, so when the element height is fractional the one edge row of the gradient is anti-aliased and reads a little lighter (about 0.7% of a button case).',
	'- **Spinners** are SMIL-animated SVGs (eight dots, a big one stepping round every 0.1s, as in the GIF). The harness cannot pause SMIL or GIF, so these are judged by eye; dot edges are anti-aliased where the GIF was hard-edged.',
	'- **Disabled checkbox states** (rows 3 and 4 of the sheet) are the enabled ones at half opacity, as measured.',
].join('\n');

// A hover can't be forced, so the hover sprite is set inline. A url() inside a custom property resolves against the page,
// so the sprite side needs its own path (fixtures/before/images) while the drawn side can use the variable.
const beforeSide = typeof location !== 'undefined' && new URLSearchParams(location.search).get('side') === 'before';
const closeActive = beforeSide ? 'url(fixtures/before/images/close-active.png)' : 'var(--onyx-close-active-image)';
const btn = (label, cls = '') => `<button class="onyx-button ${cls}">${label}</button>`;
const checkbox = (state) => `<div class="onyx-checkbox"${state.on ? ' aria-checked="true"' : ''}${state.disabled ? ' aria-disabled="true"' : ''} role="checkbox" style="margin:4px"></div>`;
const tab = (label, close) => `<div class="onyx-tab-item"><button type="button" role="tab">${label}</button><div class="onyx-tab-item-close" role="button"${close ? ` style="background-image:${closeActive}"` : ''}></div></div>`;
const tabBar = (close) => `<div class="onyx-tab-bar"><div class="onyx-tab-bar-scroller"><div class="onyx-tab-wrapper"><div><div class="onyx-tab-holder" role="tablist">${tab('Tab one', close)}${tab('Tab two', close)}</div><div class="onyx-tab-line"></div></div></div></div></div>`;
const slider = (cls) => `<div style="padding:24px 0 20px"><div class="onyx-progress-bar onyx-slider"><div class="onyx-progress-bar-bar" style="width:40%"></div><div class="onyx-slider-taparea"></div><div class="onyx-slider-knob ${cls}" style="left:40%"></div></div></div>`;
const progressButton = (iconStyle = '') => `<div class="onyx-progress-bar onyx-progress-button"><div class="onyx-progress-bar-bar onyx-progress-button-bar" style="width:40%"></div><div class="onyx-progress-button-client">Download</div><div class="onyx-icon onyx-progress-button-icon" role="button" style="${iconStyle}"></div></div>`;
const more = (cls) => `<div class="onyx-toolbar onyx-more-toolbar" style="display:flex;align-items:center"><div class="onyx-more-toolbar-client onyx-toolbar-inline">${btn('Button')}</div><div class="onyx-popup-decorator"><div class="onyx-icon onyx-icon-button onyx-more-button ${cls}" role="button"></div></div></div>`;

export const cases = [
	{ id: 'enyo2-gradient-button', sprites: ['gradient.png'], width: 240, html: `<div style="padding:8px">${btn('Button')} ${btn('Light', 'onyx-light')} ${btn('Disabled').replace('<button', '<button disabled')}</div>` },
	{ id: 'enyo2-gradient-button-pressed', sprites: ['gradient-invert.png'], width: 240, html: `<div style="padding:8px">${btn('Pressed', 'pressed')} ${btn('Active', 'active')}</div>` },
	{ id: 'enyo2-gradient-button-tall', sprites: ['gradient.png'], width: 240, html: `<div style="padding:8px"><button class="onyx-button" style="height:90px;width:120px">Tall</button></div>` },
	{ id: 'enyo2-gradient-toolbar', sprites: ['gradient.png'], width: 320, html: `<div class="onyx-toolbar onyx-toolbar-inline">${btn('One')}${btn('Two')}</div>` },
	{ id: 'enyo2-gradient-popup', sprites: ['gradient.png'], width: 240, html: `<div class="onyx-popup" style="position:static;display:block;height:120px">Popup</div>` },
	{ id: 'enyo2-gradient-radiobutton', sprites: ['gradient.png', 'gradient-invert.png'], width: 320, html: `<div style="padding:8px"><div class="onyx-radiobutton-group" style="display:inline-flex"><button class="onyx-radiobutton">One</button><button class="onyx-radiobutton active">Two</button><button class="onyx-radiobutton">Three</button></div></div>` },
	{ id: 'enyo2-gradient-togglebutton', sprites: ['gradient.png', 'gradient-invert.png'], width: 240, html: `<div style="padding:8px"><div class="onyx-toggle-button"><div class="onyx-toggle-content on">On</div><div class="onyx-toggle-button-knob"></div></div> <div class="onyx-toggle-button off"><div class="onyx-toggle-button-knob"></div><div class="onyx-toggle-content off">Off</div></div></div>` },
	{ id: 'enyo2-gradient-progressbar', sprites: ['gradient.png', 'gradient-invert.png'], width: 300, html: `<div class="onyx-progress-bar"><div class="onyx-progress-bar-bar" style="width:40%"></div></div>` },
	{ id: 'enyo2-gradient-groupbox', sprites: ['gradient.png'], width: 240, html: `<div class="onyx-groupbox"><div class="onyx-groupbox-header">Header</div><div style="padding:8px">Item</div></div>` },
	{ id: 'enyo2-checkbox', sprites: ['checkbox.png'], width: 240, html: `<div style="padding:4px">${checkbox({})}${checkbox({ on: true })}${checkbox({ disabled: true })}${checkbox({ on: true, disabled: true })}</div>` },
	{ id: 'enyo2-slider', sprites: ['slider-handle.png'], width: 300, html: slider('') },
	{ id: 'enyo2-slider-pressed', sprites: ['slider-handle.png'], width: 300, html: slider('pressed') },
	{ id: 'enyo2-spinner-dark', sprites: ['spinner-dark.gif'], animated: true, bg: '#444', html: '<div class="onyx-spinner"></div>' },
	{ id: 'enyo2-spinner-light', sprites: ['spinner-light.gif'], animated: true, html: '<div class="onyx-spinner onyx-light"></div>' },
	{ id: 'enyo2-tab-close', sprites: ['close-inactive.png'], width: 260, html: tabBar(false) },
	{ id: 'enyo2-tab-close-hover', sprites: ['close-active.png'], width: 260, html: tabBar(true) },
	{ id: 'enyo2-progress-cancel', sprites: ['progress-button-cancel.png'], width: 300, html: progressButton() },
	{ id: 'enyo2-progress-cancel-pressed', sprites: ['progress-button-cancel.png'], width: 300, html: progressButton('background-position:0 -32px') },
	{ id: 'enyo2-more', sprites: ['more.png'], width: 240, html: more('') },
	{ id: 'enyo2-more-active', sprites: ['more.png'], width: 240, html: more('active') },
	{ id: 'enyo2-grabber', sprites: ['grabbutton.png'], width: 80, bg: '#ddd', html: '<div class="onyx-grabber" style="margin:8px auto"></div>' },
	// no image here: form controls, so the box model check (a page-wide border-box reset) covers inputs and buttons too
	{ id: 'layout-form-controls', sprites: [], width: 320, bg: '#eaeaea',
		html: '<div class="onyx" style="display:flex;flex-direction:column;gap:8px;align-items:flex-start;font-size:16px">'
			+ '<label class="onyx-input-decorator onyx-tool-decorator"><input class="onyx-input" placeholder="Name"></label>'
			+ '<label class="onyx-input-decorator onyx-tool-decorator"><textarea class="onyx-textarea" rows="2" placeholder="Notes"></textarea></label>'
			+ '<div><button type="button" class="onyx-button">Button</button> <button type="button" class="onyx-button onyx-affirmative">OK</button></div>'
			+ '<input type="checkbox" class="onyx-checkbox"></div>' },
];
