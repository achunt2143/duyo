// webOS parts: Toolbar, Divider, DividerDrawer arrow, ConfirmPrompt (webos-parts.css).
export const notes = `- **DividerDrawer arrow** (webos-divider-arrow*.png): one 50x160 SVG with the sprite's four frames at the same offsets (circle, ring, disc, triangle and the line stubs), so background-position still picks the frame and the 1.5x image is gone. The ring and disc are hand-fitted shapes and gradients with edges within a pixel; shape mismatch is about 0.6-0.7% per arrow at 1x (the four-frame case is denser, so it scores higher).
- **AlphaDivider rule**: a four-row gradient, exact at 1x. At 1.5x the old sprite was drawn half a device pixel off the grid and so blurred over three rows; the drawn rule is the same 1x gradient at 1.5x.
- **Toolbar (dark header)** and **ConfirmPrompt scrim** grain is generated, not copied: an SVG feTurbulence tile, mapped by feComponentTransfer to the sprite's own distribution of dark speckles (one pixel in two is clear, the rest from faint to strong), laid over drawn gradients; it is per device pixel at every density. Edges and gradients are exact (the toolbar's top and bottom lines are drawn for 1x and 1.5x). Luminance statistics over a clear area (toolbar 150x42 CSS px, scrim 58x30), sprite vs drawn: toolbar 1x mean 68.75 vs 68.73, std 1.07 vs 1.11, autocorrelation at 1 px across -0.02 vs -0.07, at 2 px -0.04 vs 0.02; toolbar 1.5x mean 68.2 vs 68.7, std 0.92 vs 1.13 (the 1.5x sprite is a resampled copy of the 1x grain, autocorrelation 0.46 at 1 px, so softer); scrim 1x mean 86.19 vs 86.35, std 3.56 vs 3.57, autocorrelation across -0.02 vs -0.07, down 0.02 vs 0.02.
- **ConfirmPrompt scrim at 1.5x and 2x**: the old CSS stretched the 1.5x sprite across the width, smearing its grain into horizontal streaks (std 2.1, autocorrelation 0.95 at 1 px); the drawn scrim has the 1x sprite's fine grain at every density (std 3.5). It no longer needs the border and border-image of the old scrim.
`;
const drawer = (open) => `<div class="onyx-divider-drawer"><div class="onyx-divider" role="button"><div class="onyx-divider-right-cap"></div><div class="onyx-divider-caption">Caption</div><div class="onyx-divider-left-cap"></div><div class="onyx-divider-client"><div class="onyx-collapsible-arrow${open ? '' : ' onyx-collapsible-arrow-switched'}"></div></div></div></div>`;
const arrowFrame = (pos) => `<div class="onyx-collapsible-arrow" style="background-position:center ${pos}px"></div>`;
export const cases = [
	{ id: 'parts-divider-alpha', sprites: ['webos-divider.png', 'webos-divider-1.5.png'], width: 320,
		html: '<div class="onyx-divider-alpha"><div class="onyx-divider-alpha-caption">A</div></div>' },
	{ id: 'parts-dividerdrawer-open', sprites: ['webos-divider-arrow.png', 'webos-divider-arrow-1.5.png'], width: 320,
		html: drawer(true) },
	{ id: 'parts-dividerdrawer-closed', sprites: ['webos-divider-arrow.png', 'webos-divider-arrow-1.5.png'], width: 320,
		html: drawer(false) },
	{ id: 'parts-arrow-frames', sprites: ['webos-divider-arrow.png', 'webos-divider-arrow-1.5.png'], width: 320, bg: '#fff',
		html: `<div style="display:flex;gap:4px">${[0, -40, -80, -120].map(arrowFrame).join('')}</div>` },
	{ id: 'parts-toolbar', sprites: ['webos-toolbar.png', 'webos-toolbar-1.5.png'], width: 320, texture: true,
		html: '<div class="onyx-header onyx-header-dark"><div class="onyx-header-inner">Toolbar</div></div>' },
	{ id: 'parts-toolbar-controls', sprites: ['webos-toolbar.png', 'webos-toolbar-1.5.png'], width: 320, bg: '#d8d8d8', texture: true,
		html: '<div style="height:24px"></div><div class="onyx-header onyx-header-dark"><div class="onyx-header-inner"><button type="button" class="onyx-button">Back</button><span style="flex:1;text-align:center">Title</span><button type="button" class="onyx-button">Done</button></div></div><div style="height:24px"></div>' },
	{ id: 'parts-confirmprompt', sprites: ['webos-confirmprompt-background.png', 'webos-confirmprompt-background-1.5.png'], width: 320, texture: true,
		html: '<div style="position:relative;height:90px;background:#fff"><div class="onyx-confirmprompt onyx-confirmprompt-fit"><div class="onyx-confirmprompt-fit onyx-confirmprompt-scrim"></div><div class="onyx-confirmprompt onyx-confirmprompt-fit"><button type="button" class="onyx-button">Cancel</button><div class="onyx-confirmprompt-spacer"></div><button type="button" class="onyx-button onyx-negative">Delete</button></div></div></div>' },
	{ id: 'parts-confirmprompt-item', sprites: ['webos-confirmprompt-background.png', 'webos-confirmprompt-background-1.5.png'], width: 320, texture: true, bg: '#f2f2f2',
		html: '<div class="onyx-swipeableitem" style="position:relative;height:60px;box-sizing:border-box">Swiped item<div class="onyx-confirmprompt onyx-confirmprompt-fit"><div class="onyx-confirmprompt-fit onyx-confirmprompt-scrim"></div><div class="onyx-confirmprompt onyx-confirmprompt-fit"><button type="button" class="onyx-button">Cancel</button><div class="onyx-confirmprompt-spacer"></div><button type="button" class="onyx-button onyx-negative">Delete</button></div></div></div>' },
];
