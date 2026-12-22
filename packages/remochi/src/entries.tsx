/** @jsxRuntime automatic @jsxImportSource react */
import type { Component, KindDefinition } from '@duyo/core';
import { adapt, type AdaptContext, type BindingProps, type PackEntry } from '@duyo/react';
import { useEffect, type ReactNode } from 'react';
import * as R from 'remochi';

/**
 * Every Remochi component as a Duyo kind, each one `adapt()` over the component, using
 * only the public `@duyo/react` API: the same surface anyone porting another library has.
 *
 * Published defaults mirror Remochi's own, so an unconfigured kind looks exactly like the
 * plain component.
 *
 * Conventions, borrowed from Enyo's Onyx and Mochi widgets:
 *  - a control with a value raises `onChange` with `{ value }` (`doChange()`);
 *  - text fields raise the DOM-style `oninput` / `onchange`;
 *  - every control gets `ontap`;
 *  - Remochi props that would collide with Duyo's are renamed: `type` -> `variant`,
 *    a panel's `style` -> `look`, `isOpen` -> `open`, `isActive` -> `active`;
 *  - anything that is a React node or a ref in Remochi is expressed as Duyo children or
 *    as the name of another component, so definitions stay plain data.
 */

type Props = Record<string, unknown>;

/** The Duyo `content` if set, otherwise whatever child components the user nested. */
const label = (node: Component, ctx: AdaptContext) =>
  node.get('content') !== '' ? node.get('content') : ctx.childNodes.length > 0 ? ctx.children : undefined;

/** The panel a stack's `upcoming` names: a child `Repanel` kept out of the stack until it is opened. */
const upcomingPanel = (stack: Component, panels: readonly Component[]): Component | undefined => {
  const name = stack.get('upcoming');
  return typeof name === 'string' && name !== '' ? panels.find((panel) => panel.name === name) : undefined;
};

/** A real `Repanel` for a panel component: the stack inspects and decorates its children. */
const repanelElement = (panel: Component, ctx: AdaptContext) => (
  <R.Repanel
    key={panel.id}
    data-duyo-id={panel.id}
    {...repanelProps(panel)}
    className={String(panel.get('classes') ?? '') || undefined}
  >
    {panelChildren(panel, ctx)}
  </R.Repanel>
);

/** The `Header` props a `remochi.Header` node maps to. */
const headerProps = (node: Component, children?: unknown): Props => ({
  content: node.content,
  size: node.size,
  customClasses: node.customClasses || undefined,
  // Nested components sit on the Header's baseline beside the `content` nameplate.
  children: node.children.length > 0 ? children : undefined,
});

/**
 * A panel's children, with its first `Header` as a direct `R.Header` element. While a
 * panel is a door (the right peek or the left sliver) Remochi renders only a direct
 * `Header` child, and it cannot recognise one inside Duyo's per-component wrapper.
 */
const panelChildren = (panel: Component, ctx: AdaptContext) => {
  const first = panel.children.find((child) => child.kind === 'remochi.Header');
  return panel.children.map((child) =>
    child === first ? <R.Header key={child.id} data-duyo-id={child.id} {...headerProps(child, child.children.map((grand) => ctx.renderNode(grand)))} /> : ctx.renderNode(child),
  );
};

/** The stack's `upcoming` element, or null when no panel is named. */
const upcomingElement = (stack: Component, ctx: AdaptContext) => {
  const panel = upcomingPanel(stack, ctx.childNodes);
  return panel ? repanelElement(panel, ctx) : null;
};

/** Panels rendered by `RepanelStack`, omitting hidden ones (`showing: false`) and the `upcoming` one. */
const visiblePanels = (panels: readonly Component[], stack?: Component): readonly Component[] => {
  const upcoming = stack ? upcomingPanel(stack, panels) : undefined;
  return panels.filter((panel) => panel.get('showing') !== false && panel !== upcoming);
};

/** The peek's name for a panel: its `peekLabel`, else its first `Header`'s content (Remochi cannot see through Duyo's wrappers). */
const peekName = (panel: Component): string | undefined => {
  const header = panel.children.find((child) => child.kind === 'remochi.Header');
  return String(panel.get('peekLabel') || (header ? header.get('content') : '') || '') || undefined;
};

/** The `Repanel` props a panel's published properties map to (not `handle`: a stack decides that itself). */
const repanelProps = (panel: Component): Props => ({
  width: panel.get('width'),
  style: panel.get('look'),
  hint: panel.get('hint') || undefined,
  sequence: panel.get('sequence'),
  peekLabel: peekName(panel),
});

/**
 * Closes an overlay locally (delivering `onClose` on the overlay itself without bubbling
 * to an app root's `onClose` handler) and bubbles `onDismiss` up the tree.
 */
const dismissOverlay = (node: Component): void => {
  node.set('open', false);
  node.dispatchEvent('onClose', { originator: node }, node);
  node.bubble('onDismiss', {});
};

/** A component owned by the same kind instance, found by name: `anchor: 'moreButton'`. */
const sibling = (node: Component, name: unknown): Component | undefined =>
  typeof name === 'string' && name !== '' ? (node.owner ?? node).$[name] : undefined;

/** The DOM element a Duyo component was drawn as, for libraries that take refs. */
const elementOf = (target: Component | undefined) => ({
  get current(): HTMLElement | null {
    return target ? document.querySelector<HTMLElement>(`[data-duyo-id="${target.id}"]`) : null;
  },
});

const VARIANTS = ['normal', 'warning', 'affirmative', 'blue'] as const;
const LOOKS = ['default', 'shadow'] as const;
const ORIENTATIONS = ['horizontal', 'vertical'] as const;
const EDGES = ['left', 'right', 'top', 'bottom'] as const;

/** `{ label, action?, type? }` in Duyo data -> Remochi's `{ label, onClick, type }`. */
const withActions = (node: Component, actions: unknown) =>
  (Array.isArray(actions) ? actions : []).map((action: { label: string; action?: string; type?: string }) => ({
    label: action.label,
    type: action.type,
    onClick: () => node.doAction({ action: action.action ?? action.label, label: action.label }),
  }));

/** Raises `onChange` with `{ value }` after writing `property`. */
const change = (node: Component, property: string) => (value: unknown) => {
  node.set(property, value);
  node.doChange({ value });
};

// ---------------------------------------------------------------------------
// Buttons and toggles
// ---------------------------------------------------------------------------

export const buttons: PackEntry[] = [
  adapt({
    name: 'remochi.Button',
    component: R.Button,
    forwardAriaLabel: true,
    published: {
      variant: { default: 'normal', allowed: [...VARIANTS, 'dropdown'] },
      expanded: undefined,
      htmlType: { default: 'button', allowed: ['button', 'submit', 'reset'] },
      appearance: { default: 'caps', allowed: ['caps', 'drop'] },
      disabled: false,
    },
    hostStyle: { display: 'inline-block' },
    props: (node, ctx): Props => ({
      type: node.variant,
      htmlType: node.htmlType,
      'aria-expanded': node.expanded,
      appearance: node.appearance,
      disabled: node.disabled,
      children: label(node, ctx),
    }),
  }),

  adapt({
    name: 'remochi.FilterButton',
    component: R.FilterButton,
    host: 'props',
    published: { active: false, count: undefined, appearance: { default: 'soft', allowed: ['soft', 'line'] }, disabled: false },
    props: (node, ctx): Props => ({
      active: node.active, count: node.count, appearance: node.appearance,
      disabled: node.disabled, children: label(node, ctx),
    }),
  }),
  adapt({
    name: 'remochi.TileButton',
    component: R.TileButton,
    host: 'props',
    published: { size: undefined, caption: undefined, disabled: false },
    props: (node, ctx): Props => ({
      size: node.size, caption: node.caption, disabled: node.disabled, children: label(node, ctx),
    }),
  }),
  adapt({
    name: 'remochi.ToolButton',
    component: R.ToolButton,
    host: 'props',
    published: { size: 30, disabled: false },
    props: (node, ctx): Props => ({ size: node.size, disabled: node.disabled, children: label(node, ctx) }),
  }),
  adapt({
    name: 'remochi.Breadcrumb',
    component: R.Breadcrumb,
    host: 'props',
    published: { first: false, current: false, disabled: false },
    props: (node, ctx): Props => ({
      first: node.first, current: node.current, disabled: node.disabled, children: label(node, ctx),
    }),
  }),
  adapt({
    name: 'remochi.IndexBar',
    component: R.IndexBar,
    published: { items: [] },
    events: { onSelect: '' },
    props: (node): Props => ({ items: node.items, onSelect: (value: string) => node.doSelect({ value }) }),
  }),

  adapt({
    name: 'remochi.ViewSelectButton',
    component: R.ViewSelectButton,
    published: {
      items: [],
      selected: 0,
      variant: { default: 'normal', allowed: VARIANTS },
      decoratorLeft: '(',
      decoratorRight: ')',
      barClasses: '',
      decoratorClasses: '',
    },
    events: { onSelect: '' },
    hostStyle: { display: 'inline-block' },
    props: (node): Props => ({
      variant: node.variant,
      decoratorLeft: node.decoratorLeft,
      decoratorRight: node.decoratorRight,
      barClasses: node.barClasses,
      decoratorClasses: node.decoratorClasses,
      items: (node.items as Array<{ content: string; disabled?: boolean }>).map((item, index) => ({
        ...item,
        active: index === node.selected,
      })),
      // `direction` is 'forward', 'back' or null (the same segment), so content can enter from that side.
      onSelect: (item: { value?: unknown }, index: number, detail?: { direction: string | null; from: number; to: number }) => {
        node.setSelected(index);
        node.doSelect({ index, item, value: item.value, direction: detail?.direction ?? null, from: detail?.from, to: detail?.to });
      },
    }),
  }),

  adapt({
    name: 'remochi.Toggle',
    component: R.Toggle,
    forwardAriaLabel: true,
    published: {
      value: false,
      disabled: false,
      canAnimate: true,
      colorActive: undefined,
      colorInactive: undefined,
      // Remochi's onContent / offContent: an `on…` property is an event delegate in Duyo.
      labelOn: 'On',
      labelOff: 'Off',
    },
    events: { onChange: '' },
    hostStyle: { display: 'inline-block' },
    props: (node): Props => ({
      value: node.value,
      disabled: node.disabled,
      canAnimate: node.canAnimate,
      colorActive: node.colorActive,
      colorInactive: node.colorInactive,
      onContent: node.labelOn,
      offContent: node.labelOff,
      onChange: (event: { value: boolean }) => change(node, 'value')(event.value),
    }),
  }),

  adapt({
    name: 'remochi.Checkbox',
    component: R.Checkbox,
    forwardAriaLabel: true,
    published: {
      checked: false,
      disabled: false,
      canAnimate: true,
      colorActive: undefined,
      colorInactive: undefined,
      colorActiveDisabled: undefined,
      colorInactiveDisabled: undefined,
    },
    events: { onChange: '' },
    hostStyle: { display: 'inline-block' },
    props: (node): Props => ({
      checked: node.checked,
      disabled: node.disabled,
      canAnimate: node.canAnimate,
      colorActive: node.colorActive,
      colorInactive: node.colorInactive,
      colorActiveDisabled: node.colorActiveDisabled,
      colorInactiveDisabled: node.colorInactiveDisabled,
      onChange: (event: { checked: boolean }) => change(node, 'checked')(event.checked),
    }),
  }),

  adapt({
    name: 'remochi.Radio',
    component: R.Radio,
    // `name` is the Duyo component's own identity, so the radio group is `group`.
    published: { group: '', value: '', checked: false, disabled: false, controlled: false },
    events: { onChange: '' },
    // Radio forwards host attributes to its label, making the entire target clickable.
    host: 'props',
    props: (node, ctx): Props => ({
      name: node.group || undefined,
      value: node.value,
      checked: node.checked,
      disabled: node.disabled,
      children: label(node, ctx),
      onChange: () => {
        // A controlled group waits for its owner to accept the requested value.
        if (!node.controlled) node.setChecked(true);
        node.doChange({ value: node.value, checked: true });
      },
    }),
  }),
];

// ---------------------------------------------------------------------------
// Fields
// ---------------------------------------------------------------------------

/** Text fields: `oninput` per keystroke, `onchange` when the user is done. */
const textEvents = (node: Component, read: (event: any) => string): Props => ({
  onChange: (event: unknown) => {
    const value = read(event);
    node.setValue(value);
    node.bubble('oninput', { type: 'input', value });
  },
  onFocus: () => node.bubble('onfocus', { type: 'focus' }),
  onBlur: () => node.bubble('onchange', { type: 'change', value: node.value }),
});

export const fields: PackEntry[] = [
  adapt({
    name: 'remochi.Input',
    component: R.Input,
    // Remochi draws the field at a fixed width; `width` (any CSS width, '100%' to fill) overrides it.
    published: { value: '', placeholder: '', type: 'text', disabled: false, readOnly: false, maxLength: undefined, width: '' },
    events: { onenter: '' },
    host: 'props',
    props: (node): Props => ({
      ...(node.width ? { style: { width: node.width } } : {}),
      value: node.value,
      placeholder: node.placeholder,
      type: node.type,
      disabled: node.disabled,
      readOnly: node.readOnly,
      maxLength: node.maxLength,
      ...textEvents(node, (event) => event.target.value),
      onKeyDown: (event: { key: string }) => {
        if (event.key === 'Enter') {
          node.bubble('onchange', { type: 'change', value: node.value });
          node.doEnter({ type: 'enter', value: node.value });
        }
      },
    }),
  }),

  adapt({
    name: 'remochi.TextArea',
    component: R.TextArea,
    forwardAriaLabel: true,
    published: { value: '', placeholder: '', disabled: false, defaultFocus: false, minHeight: 50, rows: 4 },
    props: (node): Props => ({
      value: node.value,
      placeholder: node.placeholder,
      disabled: node.disabled,
      defaultFocus: node.defaultFocus,
      minHeight: node.minHeight,
      rows: node.rows,
      ...textEvents(node, (event) => event.target.value),
    }),
  }),

  adapt({
    name: 'remochi.RichText',
    component: R.RichText,
    published: {
      value: '',
      placeholder: '',
      disabled: false,
      defaultFocus: false,
      width: '100%',
      minHeight: 50,
      allowFormatting: true,
    },
    props: (node): Props => ({
      value: node.value,
      placeholder: node.placeholder,
      disabled: node.disabled,
      defaultFocus: node.defaultFocus,
      width: node.width,
      minHeight: node.minHeight,
      allowFormatting: node.allowFormatting,
      // RichText reports its HTML directly rather than an event.
      ...textEvents(node, (html) => html),
    }),
  }),

  adapt({
    name: 'remochi.Dropdown',
    component: R.Dropdown,
    forwardAriaLabel: true,
    published: {
      options: [],
      value: undefined,
      label: undefined,
      placeholder: 'Select an option',
      disabled: false,
      maxHeight: 200,
    },
    events: { onChange: '' },
    hostStyle: { display: 'inline-block' },
    props: (node): Props => ({
      options: node.options,
      value: node.value,
      label: node.label,
      placeholder: node.placeholder,
      disabled: node.disabled,
      maxHeight: node.maxHeight,
      onChange: change(node, 'value'),
    }),
  }),

  adapt({
    name: 'remochi.NumberInput',
    component: R.NumberInput,
    published: {
      value: 0,
      min: undefined,
      max: undefined,
      step: 1,
      label: undefined,
      unit: undefined,
      disabled: false,
      showControls: true,
    },
    events: { onChange: '' },
    hostStyle: { display: 'inline-block' },
    props: (node): Props => ({
      value: node.value,
      min: node.min,
      max: node.max,
      step: node.step,
      label: node.label,
      unit: node.unit,
      disabled: node.disabled,
      showControls: node.showControls,
      onChange: change(node, 'value'),
    }),
  }),

  adapt({
    name: 'remochi.Slider',
    component: R.Slider,
    forwardAriaLabel: true,
    published: { value: 50, min: 0, max: 100, step: 1, compact: false, color: undefined, width: '320px' },
    events: { onChange: '' },
    props: (node): Props => ({
      value: node.value,
      min: node.min,
      max: node.max,
      step: node.step,
      compact: node.compact,
      color: node.color,
      width: node.width,
      onChange: change(node, 'value'),
    }),
  }),

  adapt({
    name: 'remochi.DateInput',
    component: R.DateInput,
    forwardAriaLabel: true,
    published: {
      value: undefined,
      label: undefined,
      placeholder: 'Select date…',
      minDate: undefined,
      maxDate: undefined,
      disabled: false,
    },
    events: { onChange: '' },
    hostStyle: { display: 'inline-block' },
    // DateInput reads `value` at mount, so a value set from code needs a fresh instance.
    key: (node) => String(node.get('value')),
    props: (node): Props => ({
      value: node.value,
      label: node.label,
      placeholder: node.placeholder,
      minDate: node.minDate,
      maxDate: node.maxDate,
      disabled: node.disabled,
      onChange: change(node, 'value'),
    }),
  }),
];

// ---------------------------------------------------------------------------
// Display
// ---------------------------------------------------------------------------

export const display: PackEntry[] = [
  adapt({
    name: 'remochi.ProgressBar',
    component: R.ProgressBar,
    published: { value: 0, color: 'blue', width: undefined, height: undefined },
    props: (node): Props => ({ value: node.value, color: node.color, width: node.width, height: node.height }),
  }),

  adapt({
    name: 'remochi.Spinner',
    component: R.Spinner,
    published: {
      active: true,
      styleType: { default: 'light', allowed: ['light', 'dark'] },
      size: { default: 'normal', allowed: ['normal', 'large'] },
      alt: 'Loading...',
    },
    hostStyle: { display: 'inline-block' },
    props: (node): Props => ({ active: node.active, styleType: node.styleType, size: node.size, alt: node.alt }),
  }),

  adapt({
    name: 'remochi.Badge',
    component: R.Badge,
    published: {
      variant: { default: 'default', allowed: ['default', 'success', 'warning', 'error', 'danger', 'info'] },
      count: undefined,
      background: undefined,
      // Let the theme pair badge ink with its fill unless the app chooses both.
      color: '',
    },
    hostStyle: { display: 'inline-block' },
    props: (node, ctx): Props => ({
      content: node.content !== '' ? node.content : undefined,
      children: ctx.childNodes.length > 0 ? ctx.children : undefined,
      variant: node.variant,
      count: node.count,
      background: node.background,
      color: node.color || undefined,
    }),
  }),

  adapt({
    name: 'remochi.Avatar',
    component: R.Avatar,
    // Remochi's `name` is the Duyo component's own identity, so the initials and accessible name are the
    // `content`; an `icon` is a Duyo child, drawn when there is no image and no `content`.
    published: { src: '', alt: '', initials: undefined, pixels: undefined, size: { default: 'md', allowed: ['sm', 'md', 'lg', 'xl'] } },
    host: 'props',
    props: (node, ctx): Props => ({
      initials: node.initials,
      src: node.src || undefined,
      alt: node.alt || undefined,
      name: node.content !== '' ? node.content : undefined,
      icon: ctx.childNodes.length > 0 ? ctx.children : undefined,
      size: node.pixels ?? node.size,
    }),
  }),

  adapt({
    name: 'remochi.Header',
    component: R.Header,
    published: { size: { default: 'header', allowed: ['header', 'display'] }, customClasses: '' },
    props: (node, ctx): Props => headerProps(node, ctx.children),
  }),

  adapt({
    name: 'remochi.Label',
    component: R.Label,
    published: { as: '', level: 3 },
    props: (node, ctx): Props => ({
      content: node.content !== '' ? node.content : undefined,
      as: node.as || undefined,
      level: node.level,
      children: label(node, ctx),
    }),
  }),

  adapt({
    name: 'remochi.Subheader',
    component: R.Subheader,
    props: (node): Props => ({ content: node.content }),
  }),

  adapt({
    name: 'remochi.Divider',
    component: R.Divider,
    published: { orientation: { default: 'horizontal', allowed: ORIENTATIONS }, thickness: 4 },
    host: 'props',
    props: (node): Props => ({ orientation: node.orientation, thickness: node.thickness }),
  }),

  adapt({
    name: 'remochi.WordDivider',
    component: R.WordDivider,
    host: 'props',
    props: (node): Props => ({ content: node.content }),
  }),

  adapt({
    name: 'remochi.NubbinDivider',
    component: R.NubbinDivider,
    published: {
      nubbin: {
        default: 'up',
        allowed: [
          'up', 'down', 'left', 'right',
          'top-left-up', 'top-right-up', 'top-left-left', 'top-right-right',
          'bottom-left-down', 'bottom-right-down', 'bottom-left-left', 'bottom-right-right',
        ],
      },
      nubbinOffset: '50%',
      orientation: { default: 'horizontal', allowed: ORIENTATIONS },
      thickness: 2,
    },
    host: 'props',
    props: (node): Props => ({
      nubbin: node.nubbin,
      nubbinOffset: node.nubbinOffset,
      orientation: node.orientation,
      thickness: node.thickness,
    }),
  }),
];

// ---------------------------------------------------------------------------
// Lists and data
// ---------------------------------------------------------------------------

export const lists: PackEntry[] = [
  adapt({
    name: 'remochi.Item',
    component: R.Item,
    // A passive item can contain independent actions. Only an explicitly
    // interactive row should receive the tap and keyboard focus itself.
    host: (node) => node.interactive ? 'props' : 'wrap',
    published: {
      interactive: false,
      childrenPlacement: { default: 'body', allowed: ['body', 'right'] },
      title: undefined,
      subtitle: undefined,
      iconLabel: undefined,
      icon: undefined,
      rightContent: undefined,
      selected: false,
      disabled: false,
      hoverable: true,
      variant: { default: 'default', allowed: ['default', 'compact', 'detailed', 'plain'] },
    },
    events: { onIconTap: '' },
    props: (node, ctx): Props => ({
      children: node.childrenPlacement === 'right' ? undefined : label(node, ctx),
      title: node.title,
      subtitle: node.subtitle,
      icon: node.icon,
      rightContent: node.childrenPlacement === 'right' ? ctx.children : node.rightContent,
      selected: node.selected,
      disabled: node.disabled,
      hoverable: node.hoverable,
      variant: node.variant,
      iconLabel: node.iconLabel,
      onIconClick: node.handles('onIconTap') ? (event: { stopPropagation?: () => void }) => {
        // The icon has its own event; it is not also a tap on the item.
        event.stopPropagation?.();
        node.doIconTap({});
      } : undefined,
    }),
  }),

  adapt({
    name: 'remochi.List',
    component: R.List,
    events: { onScrollStart: '', onScrollStop: '' },
    props: (node): Props => ({
      onScrollStart: () => node.doScrollStart({}),
      onScrollStop: () => node.doScrollStop({}),
    }),
  }),

  adapt({
    name: 'remochi.ListHeader',
    component: R.ListHeader,
    props: (node): Props => ({ content: node.content }),
  }),

  adapt({
    name: 'remochi.ListItem',
    component: R.ListItem,
    published: { tapHighlight: true },
    events: { onSelect: '' },
    host: 'props',
    props: (node, ctx): Props => ({
      children: label(node, ctx),
      tapHighlight: node.tapHighlight,
      onSelect: (highlighted: boolean) => node.doSelect({ highlighted }),
    }),
  }),

  adapt({
    name: 'remochi.GridList',
    component: R.GridList,
    published: { columns: 3, gap: 12 },
    props: (node): Props => ({ columns: node.columns, gap: node.gap }),
  }),

  adapt({
    name: 'remochi.GridListImageItem',
    component: R.GridListImageItem,
    published: { src: undefined, caption: undefined, selected: false },
    events: { onSelect: '' },
    props: (node): Props => ({
      src: node.src,
      caption: node.caption,
      selected: node.selected,
      onSelect: (selected: boolean) => {
        node.setSelected(selected);
        node.doSelect({ value: selected });
      },
    }),
  }),

  adapt({
    name: 'remochi.Table',
    component: R.Table,
    published: {
      columns: [],
      rows: undefined,
      data: undefined,
      sortable: true,
      hoverable: true,
      striped: false,
    },
    events: { onRowTap: '' },
    props: (node): Props => ({
      columns: node.columns,
      rows: node.rows,
      data: node.data,
      sortable: node.sortable,
      hoverable: node.hoverable,
      striped: node.striped,
      onRowClick: (row: unknown) => node.doRowTap({ row }),
    }),
  }),

  adapt({
    name: 'remochi.Pagination',
    component: R.Pagination,
    published: { currentPage: 1, totalPages: 1, showFirstLast: true, showPrevNext: true, maxVisible: 7 },
    events: { onChange: '' },
    props: (node): Props => ({
      currentPage: node.currentPage,
      totalPages: node.totalPages,
      showFirstLast: node.showFirstLast,
      showPrevNext: node.showPrevNext,
      maxVisible: node.maxVisible,
      onPageChange: change(node, 'currentPage'),
    }),
  }),
];

// ---------------------------------------------------------------------------
// Panels and disclosure
// ---------------------------------------------------------------------------

export const panels: PackEntry[] = [
  adapt({
    name: 'remochi.Repanel',
    component: R.Repanel,
    published: {
      width: 100,
      look: { default: 'default', allowed: LOOKS },
      handle: false,
      // What a `RepanelStack` shows while this panel is its `upcoming` peek.
      hint: '',
      sequence: undefined,
      peekLabel: '',
    },
    // Remochi's `style` is the variant, so Duyo's style goes on a wrapper.
    hostStyle: { height: '100%' },
    props: (node, ctx): Props => ({ ...repanelProps(node), handle: node.handle, children: label(node, ctx) }),
  }),

  adapt({
    name: 'remochi.FloatingPanel',
    component: R.FloatingPanel,
    published: { look: { default: 'default', allowed: LOOKS }, shape: { default: 'round', allowed: ['round', 'drop'] }, fullBleed: false },
    props: (node, ctx): Props => ({ style: node.look, shape: node.shape, fullBleed: node.fullBleed, children: label(node, ctx) }),
  }),

  adapt({
    name: 'remochi.RepanelStack',
    component: R.RepanelStack,
    published: {
      activeIndex: undefined,
      reveal: undefined,
      snapPoints: [1, 2, 3],
      maxVisiblePanels: 3,
      overlap: 1,
      peek: 320,
      grabber: true,
      wrap: false,
      animate: true,
      narrowFit: true,
      narrowFitWidth: 768,
      narrowBehavior: { default: 'single', allowed: ['single', 'stack', 'overlay'] },
      keepPast: true,
      // The name of a child `Repanel` that waits as a peek at the right edge; opening it adds it to the stack.
      upcoming: '',
    },
    events: { onActiveIndexChange: '', onRevealChange: '', onUpcomingOpen: '' },
    hostStyle: { height: '100%' },
    members: {
      /** Moves the front panel forward one, as Enyo's Panels `next()`. */
      next() {
        const last = visiblePanels(this.children, this).length - 1;
        if (last < 0) return;
        this.setActiveIndex(Math.min((this.activeIndex ?? last) + 1, last));
      },
      previous() {
        const last = visiblePanels(this.children, this).length - 1;
        if (last < 0) return;
        this.setActiveIndex(Math.min(Math.max((this.activeIndex ?? last) - 1, 0), last));
      },
    },
    props: (node, ctx): Props => ({
      activeIndex: node.activeIndex,
      reveal: node.reveal,
      snapPoints: node.snapPoints,
      maxVisiblePanels: node.maxVisiblePanels,
      overlap: node.overlap,
      peek: node.peek,
      grabber: node.grabber,
      wrap: node.wrap,
      animate: node.animate,
      narrowFit: node.narrowFit,
      narrowFitWidth: node.narrowFitWidth,
      narrowBehavior: node.narrowBehavior,
      keepPast: node.keepPast,
      // Remochi takes the peek as one keyed `Repanel` element, so it is built from the named child.
      upcoming: upcomingElement(node, ctx),
      onUpcomingOpen: ({ upcoming: _element, ...detail }: { upcoming: unknown }) => {
        const opened = upcomingPanel(node, ctx.childNodes);
        if (!opened) return;
        // The panel joins the stack and the peek is spent; a handler can name the next one.
        opened.set('showing', true);
        node.set('upcoming', '');
        node.setActiveIndex(visiblePanels(ctx.childNodes, node).length - 1);
        node.doUpcomingOpen({ upcoming: opened.name, ...detail });
      },
      onActiveIndexChange: (index: number, detail: object) => {
        node.setActiveIndex(index);
        node.doActiveIndexChange({ index, ...detail });
      },
      onRevealChange: (reveal: number, detail: object) => {
        node.setReveal(reveal);
        node.doRevealChange({ reveal, ...detail });
      },
      // The stack inspects its children and decorates `Repanel`s, so it must receive
      // real `Repanel` elements rather than Duyo's per-component wrappers.
      children: visiblePanels(ctx.childNodes, node).map((panel) => repanelElement(panel, ctx)),
    }),
  }),

  adapt({
    name: 'remochi.Collapsable',
    component: R.Collapsable,
    published: { title: undefined, expanded: false, headerless: false },
    events: { onToggle: '' },
    props: (node): Props => ({
      title: node.title,
      isOpen: node.expanded,
      headerless: node.headerless,
      onToggle: (expanded: boolean) => {
        node.setExpanded(expanded);
        node.doToggle({ expanded });
      },
    }),
  }),

  adapt({
    name: 'remochi.CollapsableHeader',
    component: R.CollapsableHeader,
    props: (node, ctx): Props => ({ children: label(node, ctx) }),
  }),
  adapt({
    name: 'remochi.CollapsableItem',
    component: R.CollapsableItem,
    props: (node, ctx): Props => ({ children: label(node, ctx) }),
  }),
  adapt({ name: 'remochi.CollapsableFooter', component: R.CollapsableFooter }),
];

// ---------------------------------------------------------------------------
// Sliding menu
// ---------------------------------------------------------------------------

export const menus: PackEntry[] = [
  adapt({
    name: 'remochi.SlidingMenu',
    component: R.SlidingMenu,
    published: {
      open: false,
      position: { default: 'left', allowed: EDGES },
      title: undefined,
      subtitle: undefined,
      showCloseButton: false,
      duration: 300,
      closeOnEscape: true,
      closeOnBackdropClick: true,
      backdropColor: undefined,
      showBackdrop: true,
    },
    events: { onOpenChange: '' },
    host: 'props',
    members: {
      toggle() {
        this.setOpen(!this.open);
      },
    },
    props: (node): Props => ({
      isOpen: node.open,
      position: node.position,
      title: node.title,
      subtitle: node.subtitle,
      showCloseButton: node.showCloseButton,
      duration: node.duration,
      closeOnEscape: node.closeOnEscape,
      closeOnBackdropClick: node.closeOnBackdropClick,
      backdropColor: node.backdropColor,
      showBackdrop: node.showBackdrop,
      onOpenChange: (open: boolean) => {
        node.setOpen(open);
        node.doOpenChange({ value: open });
      },
    }),
  }),

  adapt({
    name: 'remochi.SlidingMenuContentShifter',
    component: R.SlidingMenuContentShifter,
    // `menu` names the remochi.SlidingMenu this content moves aside for. Its position and
    // timing are used unless set here.
    published: {
      menu: undefined,
      position: { default: undefined, allowed: [undefined, ...EDGES] },
      menuWidth: '280px',
      menuHeight: 'auto',
      duration: undefined,
    },
    host: 'props',
    props: (node): Props => {
      const menu = sibling(node, node.menu);
      return {
        isMenuOpen: menu?.get('open') === true,
        position: node.position ?? menu?.get('position') ?? 'left',
        duration: node.duration ?? menu?.get('duration') ?? 300,
        menuWidth: node.menuWidth,
        menuHeight: node.menuHeight,
      };
    },
  }),

  adapt({
    name: 'remochi.SlidingMenuItem',
    component: R.SlidingMenuItem,
    published: {
      icon: undefined,
      href: undefined,
      active: false,
      badge: undefined,
      disabled: false,
      variant: { default: 'default', allowed: ['default', 'danger', 'success'] },
    },
    host: 'props',
    props: (node, ctx): Props => ({
      icon: node.icon,
      href: node.href,
      isActive: node.active,
      badge: node.badge,
      disabled: node.disabled,
      variant: node.variant,
      children: label(node, ctx),
    }),
  }),

  adapt({
    name: 'remochi.SlidingMenuItemGroup',
    component: R.SlidingMenuItemGroup,
    published: { label: undefined, divider: false },
    host: 'props',
    props: (node): Props => ({ label: node.label, divider: node.divider }),
  }),
];

// ---------------------------------------------------------------------------
// Overlays
// ---------------------------------------------------------------------------

export const overlays: PackEntry[] = [
  adapt({
    name: 'remochi.DialogSurface',
    component: R.DialogSurface,
    host: 'props',
    published: { title: '', size: { default: 'default', allowed: ['small', 'default', 'large'] }, tone: { default: 'normal', allowed: ['normal', 'warning', 'error'] } },
    props: (node, ctx): Props => ({ title: node.title, tone: node.tone, size: node.size, children: label(node, ctx) }),
  }),
  adapt({
    name: 'remochi.Dialog',
    component: R.Dialog,
    published: {
      open: false,
      title: undefined,
      dialogType: { default: 'default', allowed: ['default', 'alert', 'confirm', 'prompt'] },
      confirmText: 'OK',
      cancelText: 'Cancel',
      confirmType: { default: 'affirmative', allowed: [...VARIANTS, 'dropdown'] },
      showCloseButton: false,
      size: { default: 'medium', allowed: ['small', 'medium', 'large'] },
      tone: { default: 'normal', allowed: ['normal', 'warning', 'error'] },
      actions: undefined,
      promptValue: '',
    },
    events: { onClose: '', onDismiss: '', onConfirm: '', onCancel: '', onAction: '', onPromptChange: '' },
    host: 'none',
    props: (node): Props => ({
      isOpen: node.open,
      title: node.title,
      type: node.dialogType,
      confirmText: node.confirmText,
      cancelText: node.cancelText,
      confirmType: node.confirmType,
      showCloseButton: node.showCloseButton,
      size: node.size,
      tone: node.tone,
      actions: node.actions ? withActions(node, node.actions) : undefined,
      promptValue: node.promptValue,
      // Any way out of a dialog closes it; a handler can open it again.
      onClose: () => dismissOverlay(node),
      onConfirm: (value: boolean | string) => {
        node.setOpen(false);
        node.doConfirm({ value });
      },
      onCancel: () => {
        node.setOpen(false);
        node.doCancel({});
      },
      onPromptChange: (value: string) => {
        node.setPromptValue(value);
        node.doPromptChange({ value });
      },
    }),
  }),

  adapt({
    name: 'remochi.PopupPanel',
    component: R.PopupPanel,
    // `anchor` names the component the popup points at, e.g. the button that opened it.
    published: { open: false, title: undefined, actions: [], anchor: undefined, anchorRect: undefined },
    events: { onClose: '', onDismiss: '', onAction: '' },
    host: 'none',
    props: (node): Props => ({
      isOpen: node.open,
      title: node.title,
      anchorEl: node.anchor ? elementOf(sibling(node, node.anchor)) : undefined,
      anchorRect: node.anchorRect,
      actions: withActions(node, node.actions),
      onClose: () => dismissOverlay(node),
    }),
  }),
];

// ---------------------------------------------------------------------------
// Media
// ---------------------------------------------------------------------------

export const media: PackEntry[] = [
  adapt({
    name: 'remochi.Video',
    component: R.Video,
    published: { src: undefined, poster: undefined, autoPlay: false, loop: false, muted: false, controls: true },
    events: { onPlay: '', onPause: '', onEnded: '', onTimeUpdate: '' },
    props: (node): Props => ({
      src: node.src,
      poster: node.poster,
      autoPlay: node.autoPlay,
      loop: node.loop,
      muted: node.muted,
      controls: node.controls,
      onPlay: () => node.doPlay({ type: 'play' }),
      onPause: () => node.doPause({ type: 'pause' }),
      onEnded: () => node.doEnded({ type: 'ended' }),
      onTimeUpdate: (currentTime: number) => node.doTimeUpdate({ type: 'timeupdate', currentTime }),
    }),
  }),
];

// ---------------------------------------------------------------------------
// Wizard
// ---------------------------------------------------------------------------

/**
 * A wizard step. Its children are the step's content. `onNext` runs when the user presses
 * Next on this step; a handler that returns `true` stops the wizard moving on, as a truthy
 * return stops any Duyo event.
 */
export const wizardStepKind: KindDefinition = {
  name: 'remochi.WizardStep',
  kind: 'duyo.Control',
  published: { label: '', title: undefined, description: undefined, skippable: false },
  events: { onNext: '' },
};

/**
 * Remochi's Wizard reads `steps[0]` unconditionally, so it throws with no steps. Steps are
 * Duyo children and may arrive after creation, so draw nothing until there is one.
 */
function withSteps(entry: PackEntry): PackEntry {
  const Draw = entry.binding.component;
  const WhenStepped = (props: BindingProps) => (props.childNodes.length > 0 ? <Draw {...props} /> : null);
  WhenStepped.displayName = 'WhenStepped(remochi.Wizard)';
  return { ...entry, binding: { ...entry.binding, component: WhenStepped } };
}

export const flow: PackEntry[] = [
  adapt({
    name: 'remochi.WizardText',
    component: R.WizardText,
    host: 'props',
    published: { part: { default: 'title', allowed: ['title', 'description'] } },
    props: (node, ctx): Props => ({ part: node.part, children: label(node, ctx) }),
  }),
  withSteps(adapt({
    name: 'remochi.Wizard',
    component: R.Wizard,
    published: {
      showStepNumbers: true, allowSkip: false, completedSteps: undefined, step: 0,
      finishLabel: 'Finish',
      finishVariant: { default: 'normal', allowed: ['normal', 'warning', 'affirmative', 'blue'] },
    },
    events: { onComplete: '', onCancel: '', onStepChange: '', onCompletedStepsChange: '' },
    props: (node, ctx): Props => ({
      showStepNumbers: node.showStepNumbers,
      finishLabel: node.finishLabel,
      finishVariant: node.finishVariant,
      allowSkip: node.allowSkip,
      completedSteps: node.completedSteps,
      step: node.step,
      steps: ctx.childNodes.map((step, index) => ({
        label: step.get('label') || step.name || `Step ${index + 1}`,
        title: step.get('title'),
        description: step.get('description'),
        skippable: step.get('skippable'),
        content: ctx.renderNode(step),
        onNext: () => !step.bubble('onNext', { index }),
      })),
      onComplete: () => node.doComplete({}),
      onCancel: () => node.doCancel({}),
      onStepChange: (step: number, detail: object) => {
        node.setStep(step);
        node.doStepChange({ step, ...detail });
      },
      onCompletedStepsChange: (completedSteps: number[], detail: object) => {
        // Only a wizard whose completion is set from outside keeps it in step.
        if (node.completedSteps !== undefined) node.setCompletedSteps(completedSteps);
        node.doCompletedStepsChange({ completedSteps, ...detail });
      },
    }),
  })),
];

// ---------------------------------------------------------------------------
// Theme
// ---------------------------------------------------------------------------

/** Mirrors the theme Remochi resolved ('system' -> 'dark' or 'light') onto the component. */
function ThemeProbe({ node, children }: { node: Component; children: ReactNode }) {
  const { resolvedTheme } = R.useTheme();
  useEffect(() => {
    if (!node.destroyed && node.get('resolvedTheme') !== resolvedTheme) node.set('resolvedTheme', resolvedTheme);
  }, [node, resolvedTheme]);
  return <>{children}</>;
}

export const theme: PackEntry[] = [
  adapt({
    name: 'remochi.ThemeWrapper',
    component: R.ThemeWrapper,
    published: {
      theme: { default: undefined, allowed: [undefined, 'dark', 'light', 'system'] },
      defaultTheme: { default: undefined, allowed: [undefined, 'dark', 'light', 'system'] },
      storageKey: null,
      syncHtml: undefined,
      fontFamily: 'Prelude',
      motion: { default: 'system', allowed: ['system', 'full', 'reduced', 'off'] },
      contrast: { default: 'system', allowed: ['system', 'standard', 'more'] },
      transparency: { default: 'system', allowed: ['system', 'standard', 'reduced'] },
      ground: { default: 'plain', allowed: ['plain', 'vignette'] },
      tokens: {},
      /** Read-only: what `theme` resolved to. */
      resolvedTheme: undefined,
    },
    events: { onThemeChange: '' },
    host: 'props',
    members: {
      toggleTheme() {
        this.setTheme(this.resolvedTheme === 'dark' ? 'light' : 'dark');
      },
    },
    props: (node, ctx): Props => ({
      theme: node.theme,
      defaultTheme: node.defaultTheme,
      storageKey: node.storageKey,
      syncHtml: node.syncHtml,
      fontFamily: node.fontFamily,
      motion: node.motion,
      contrast: node.contrast,
      transparency: node.transparency,
      ground: node.ground,
      tokens: node.tokens,
      onThemeChange: (value: string, resolved: string) => {
        node.setTheme(value);
        node.set('resolvedTheme', resolved);
        node.doThemeChange({ value, resolvedTheme: resolved });
      },
      children: <ThemeProbe node={node}>{ctx.children}</ThemeProbe>,
    }),
  }),
];

export const remochiEntries: readonly PackEntry[] = [
  ...buttons,
  ...fields,
  ...display,
  ...lists,
  ...panels,
  ...menus,
  ...overlays,
  ...media,
  ...flow,
  ...theme,
];
