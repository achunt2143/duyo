// RowGroup and dialog frames (rowgroup.css, dialogs.css).
export const notes = `- RowGroup and dialog frames: the outline of the frames is a box-shadow, one alpha and one width for the 1x and the 1.5x sprites (a CSS border thinner than a px is drawn too thick at 1.5x), so the sprites' small variations of alpha (0.42 to 0.48) are not drawn, nor the soft darker edge round the labelled band.
- The 1.5x sprites put the bottom edge of the labelled frames one device pixel closer to the box than the 1x ones; the drawing keeps the 1x distance.
- Toaster dialog: the 1.5x sprite is a different, simpler render (face 2 css px lower, no soft shadow above it, flat until the middle); the drawing follows the 1x sprite, so at 1.5x it differs by the shadow and a 2px offset of the top edge.
- Dialog: the 1px light rim on the left of the face, which fades out over the top 50px, is not drawn.
- Toaster dialog sides: the sprite cut its outline and shadow off at the sides (a bug that full-width webOS dialogs hid). The drawing cuts only the bottom, so a narrower dialog (\`toaster-dialog-narrow\`, \`--onyx-dialog-max-width\`) has an outlined side and a shadow that wraps round its corners. At full width the sides are past the screen edge, so the full-width cases score as before.`;
const rows = '<div class="onyx-row onyx-row-first">First</div><div class="onyx-row onyx-row-middle">Middle</div><div class="onyx-row onyx-row-last">Last</div>';
const dialogRows = '<div class="onyx-row onyx-row-first">Wi-Fi</div><div class="onyx-row onyx-row-last">Bluetooth</div>';
const button = (t) => `<button type="button" class="onyx-button">${t}</button>`;
const still = 'animation:none;';
export const cases = [
	{ id: 'rowgroup-unlabeled', sprites: ['webos-group-unlabeled.png', 'webos-group-unlabeled-1.5.png'], width: 300, bg: '#d8d8d8',
		html: `<div class="onyx-rowgroup"><div class="onyx-rowgroup-inner">${rows}</div></div>` },
	{ id: 'rowgroup-labeled', sprites: ['webos-group-labeled.png', 'webos-group-labeled-1.5.png'], width: 300, bg: '#d8d8d8',
		html: `<div class="onyx-rowgroup onyx-rowgroup-labeled"><div class="onyx-rowgroup-label">Label</div><div class="onyx-rowgroup-inner">${rows}</div></div>` },
	{ id: 'dialog-group-unlabeled', sprites: ['webos-dialog-group-unlabeled.png', 'webos-dialog-group-unlabeled-1.5.png'], width: 300, bg: '#ccc',
		html: `<div class="onyx-modaldialog-container"><div class="onyx-rowgroup"><div class="onyx-rowgroup-inner">${dialogRows}</div></div></div>` },
	{ id: 'dialog-group-labeled', sprites: ['webos-dialog-group-labeled.png', 'webos-dialog-group-labeled-1.5.png'], width: 300, bg: '#ccc',
		html: `<div class="onyx-modaldialog-container"><div class="onyx-rowgroup onyx-rowgroup-labeled"><div class="onyx-rowgroup-label">Network</div><div class="onyx-rowgroup-inner">${dialogRows}</div></div></div>` },
	// the dialog's own box is 320px wide, over a darker page so that its shadow shows
	{ id: 'dialog-modal', sprites: ['webos-dialog.png', 'webos-dialog-1.5.png'], width: 360, bg: '#7d8794',
		html: `<div class="onyx-modaldialog" style="${still}position:relative"><div class="onyx-modaldialog-container"><div class="onyx-modaldialog-title">Settings</div><div class="onyx-modaldialog-content">${button('Done')}</div></div></div>` },
	{ id: 'dialog-modal-group', sprites: ['webos-dialog.png', 'webos-dialog-1.5.png', 'webos-dialog-group-labeled.png', 'webos-dialog-group-labeled-1.5.png'], width: 360, bg: '#7d8794',
		html: `<div class="onyx-modaldialog" style="${still}position:relative"><div class="onyx-modaldialog-container"><div class="onyx-modaldialog-title">Network</div><div class="onyx-modaldialog-content"><div class="onyx-rowgroup onyx-rowgroup-labeled"><div class="onyx-rowgroup-label">Connections</div><div class="onyx-rowgroup-inner">${dialogRows}</div></div>${button('Done')}</div></div></div>` },
	// a DialogPrompt: the toaster dialog slid in from the bottom of its screen (the dark padding around is the bezel)
	{ id: 'toaster-dialog-prompt', sprites: ['webos-toaster-dialog.png', 'webos-toaster-dialog-1.5.png'], width: 320, bg: '#111',
		html: `<div style="position:relative;height:230px;background:#7d8794;overflow:hidden"><div class="onyx-toaster onyx-toaster-from-bottom onyx-dialog" style="${still}"><div class="onyx-dialog-inner"><div class="onyx-dialog-prompt-title">Mood</div><div class="onyx-dialog-prompt-content"><div class="onyx-dialog-prompt-message">Are you having a good day?</div>${button('Yes')}${button('No')}</div></div></div></div>` },
	{ id: 'toaster-dialog-plain', sprites: ['webos-toaster-dialog.png', 'webos-toaster-dialog-1.5.png'], width: 320, bg: '#111',
		html: `<div style="position:relative;height:120px;background:#e8e8e8;overflow:hidden"><div class="onyx-toaster onyx-toaster-from-bottom onyx-dialog" style="${still}"><div class="onyx-dialog-inner"><div class="onyx-dialog-prompt-content">Are you sure?</div></div></div></div>` },
	// narrower than its screen (--onyx-dialog-max-width): the sprite never had finished sides, so this one is judged by eye
	{ id: 'toaster-dialog-narrow', sprites: ['webos-toaster-dialog.png'], width: 420, bg: '#7d8794', byEye: true,
		html: `<div style="position:relative;height:230px;background:#7d8794;overflow:hidden;--onyx-dialog-max-width:300px"><div class="onyx-toaster onyx-toaster-from-bottom onyx-dialog" style="${still}"><div class="onyx-dialog-inner"><div class="onyx-dialog-prompt-title">Mood</div><div class="onyx-dialog-prompt-content"><div class="onyx-dialog-prompt-message">Are you having a good day?</div>${button('Yes')}${button('No')}</div></div></div></div>` },
];
