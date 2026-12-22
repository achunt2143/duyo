import { describe, expect, it } from 'vitest';

import { togglePane } from '../panes.js';

describe('narrow Designer panes', () => {
  it('toggles Files independently and restores it without changing inspector visibility', () => {
    const initial = { files: true, inspector: true };
    const hidden = togglePane(initial, 'files');
    expect(hidden).toEqual({ files: false, inspector: true });
    expect(togglePane(hidden, 'files')).toEqual(initial);
  });

  it('toggles Inspector independently and restores it without changing Files visibility', () => {
    const initial = { files: true, inspector: true };
    const hidden = togglePane(initial, 'inspector');
    expect(hidden).toEqual({ files: true, inspector: false });
    expect(togglePane(hidden, 'inspector')).toEqual(initial);
  });

  it('does not mutate the stored visibility state', () => {
    const initial = { files: true, inspector: false };
    togglePane(initial, 'files');
    expect(initial).toEqual({ files: true, inspector: false });
  });
});
