// Header, Divider, SlidingView shadow and grab button (webos.css, sliding.css).
export const notes = `
- header: a CSS linear-gradient border-image: the white top line, the white sheen fading over the grey through five points of the 1x sprite's per-row alpha (within 2/255), and the grey bottom line. It covers 1x and 1.5x, so the 1.5x sprite and its media query are gone.
- divider: the 1x cap is a 4px vertical CSS gradient (transparent, #4987c0, #5aa6ec, white at 21% alpha). The 1.5x sprite is 6 device rows with its rule two device rows lower, so it has its own gradient in a 1.5dppx block. At 1.5x the rule still differs by about one device row (3% of the crop).
- shadow: a horizontal gradient of 1px hard steps from the 1x profile (columns 6-19). The 1.5x ramp is slightly longer, so both scales use the 1x profile (shape 0%).
- grab button: three 6px bars at x 13, 20, 27, drawn as SVG (1px rounded outline at white 10%, dark edge and centre ramps measured per row). The 1.5x sprite spaces its bars 8px wide every 10 device px, not the 1x 7px period scaled, so at 1.5x the bars sit within about half a CSS px of it (shape under 1%). One drawing serves both scales.
`;
export const cases = [
	{ id: 'header-light', sprites: ['webos-header.png', 'webos-header-1.5.png'], width: 320,
		html: '<div class="onyx-header"><div class="onyx-header-inner">Header</div></div>' },
	{ id: 'divider-caption', sprites: ['webos-divider.png', 'webos-divider-1.5.png'], width: 320,
		html: '<div class="onyx-divider"><div class="onyx-divider-right-cap"></div><div class="onyx-divider-caption">Divider</div><div class="onyx-divider-left-cap"></div><div class="onyx-divider-client"></div></div>' },
	{ id: 'shadow-view', sprites: ['webos-sliding-shadow.png', 'webos-sliding-shadow-1.5.png'], width: 120,
		html: '<div style="position:relative;height:60px;width:100px;background:#d8d8d8;overflow:hidden"><div class="onyx-sliding-view-shadow" style="left:20px;top:0"></div></div>' },
	{ id: 'grab-bare', sprites: ['webos-grabbutton.png', 'webos-grabbutton-1.5.png'], width: 80,
		html: '<div style="position:relative;width:60px;height:60px;background:#d8d8d8"><div class="onyx-grabbutton" style="left:6px;top:3px"></div></div>' },
	{ id: 'grab-toolbar', sprites: ['webos-grabbutton.png', 'webos-grabbutton-1.5.png'], width: 320,
		html: '<div class="onyx-toolbar"><div class="onyx-grabbutton"></div></div>' },
];
