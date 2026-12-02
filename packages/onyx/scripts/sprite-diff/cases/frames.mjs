// RowGroup and dialog frames (rowgroup.css, dialogs.css).
export const notes = '';
const rows = '<div class="onyx-row onyx-row-first">First</div><div class="onyx-row onyx-row-middle">Middle</div><div class="onyx-row onyx-row-last">Last</div>';
export const cases = [
	{ id: 'rowgroup-unlabeled', sprites: ['webos-group-unlabeled.png', 'webos-group-unlabeled-1.5.png'], width: 300, bg: '#d8d8d8',
		html: `<div class="onyx-rowgroup"><div class="onyx-rowgroup-inner">${rows}</div></div>` },
	{ id: 'rowgroup-labeled', sprites: ['webos-group-labeled.png', 'webos-group-labeled-1.5.png'], width: 300, bg: '#d8d8d8',
		html: `<div class="onyx-rowgroup onyx-rowgroup-labeled"><div class="onyx-rowgroup-label">Label</div><div class="onyx-rowgroup-inner">${rows}</div></div>` },
];
