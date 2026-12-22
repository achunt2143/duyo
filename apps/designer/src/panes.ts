/** Pane visibility lives separately from splitter widths, so hiding a pane never resets its size. */
export interface PaneVisibility {
  files: boolean;
  inspector: boolean;
}

export function togglePane(visibility: PaneVisibility, pane: keyof PaneVisibility): PaneVisibility {
  return { ...visibility, [pane]: !visibility[pane] };
}
