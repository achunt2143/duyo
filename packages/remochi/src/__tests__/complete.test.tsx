import { KindRegistry, createRuntime, type Component, type ComponentDefinition } from '@duyo/core';
import { RuntimeView, basePack, createRenderer, installPack, type KindPack } from '@duyo/react';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { createRemochiPack, remochiPack } from '../index.js';

afterEach(cleanup);

/** Mounts `App.Screen`, an app kind owning `components` and the given handler methods. */
function screenWith(
  components: ComponentDefinition[],
  handlers: Record<string, unknown> & ThisType<Component> = {},
  pack: KindPack = remochiPack,
) {
  const registry = new KindRegistry();
  const packs = [basePack, pack];
  for (const p of packs) installPack(registry, p);
  registry.register({ name: 'App.Screen', kind: 'duyo.Control', components, ...handlers });
  const runtime = createRuntime({ registry });
  const root = runtime.create({ kind: 'App.Screen' });
  const view = render(<RuntimeView root={root} renderer={createRenderer(packs)} />);
  return { root, runtime, ...view };
}

describe('controls whose Remochi API grew', () => {
  it('Collapsable can now be opened from code as well as by the user', () => {
    const toggled = vi.fn();
    const { root } = screenWith(
      [{ kind: 'remochi.Collapsable', name: 'more', title: 'More', onToggle: 'toggled', components: [{ content: 'details' }] }],
      { toggled },
    );
    const body = () => screen.getByText('details').closest('[aria-hidden]')!;
    expect(body().getAttribute('aria-hidden')).toBe('true');
    act(() => root.$.more!.setExpanded(true));
    expect(body().getAttribute('aria-hidden')).toBe('false');
    fireEvent.click(screen.getByText('More'));
    expect(root.$.more!.expanded).toBe(false);
    expect(toggled.mock.calls[0]![1]).toMatchObject({ expanded: false });
  });

  it('Radio puts `group` on the input and keeps `name` as the Duyo identity', () => {
    const { root, container } = screenWith([
      { kind: 'remochi.Radio', name: 'small', group: 'size', value: 's', content: 'Small' },
      { kind: 'remochi.Radio', name: 'large', group: 'size', value: 'l', content: 'Large' },
    ]);
    const inputs = Array.from(container.querySelectorAll<HTMLInputElement>('input[type="radio"]'));
    expect(inputs.map((i) => i.name)).toEqual(['size', 'size']);
    expect(root.$.small).toBeDefined();
    expect(root.$.large).toBeDefined();
  });

  it('keeps a controlled Radio on the saved value until its owner accepts a change', () => {
    const picked = vi.fn();
    const { root } = screenWith([
      { kind: 'remochi.Radio', name: 'first', group: 'theme', controlled: true, checked: true, content: 'Light' },
      { kind: 'remochi.Radio', name: 'second', group: 'theme', controlled: true, content: 'Dark', onChange: 'picked' },
    ], { picked });
    const light = screen.getByRole('radio', { name: 'Light' }) as HTMLInputElement;
    const dark = screen.getByRole('radio', { name: 'Dark' }) as HTMLInputElement;
    fireEvent.click(screen.getByText('Dark'));
    expect(picked).toHaveBeenCalledTimes(1);
    expect(light.checked).toBe(true);
    expect(dark.checked).toBe(false);
    act(() => { root.$.first.setChecked(false); root.$.second.setChecked(true); });
    expect(dark.checked).toBe(true);
    expect(light.checked).toBe(false);
  });

  it('Button passes htmlType through now that Remochi supports it', () => {
    const { container } = screenWith([{ kind: 'remochi.Button', content: 'Send', htmlType: 'submit' }]);
    expect(container.querySelector('button')!.getAttribute('type')).toBe('submit');
  });

  it('leaves badge ink to the theme and honours explicit overrides', () => {
    const { container } = screenWith([
      { kind: 'remochi.Badge', content: '7' },
      { kind: 'remochi.Badge', content: '3', color: 'navy' },
    ]);
    const [automatic, custom] = container.querySelectorAll<HTMLElement>('.mochi-badge-inner');
    expect(automatic!.style.color).toContain('--mochi-primary-text');
    expect(custom!.style.color).toBe('navy');
  });

  it('Badge shows a count', () => {
    screenWith([{ kind: 'remochi.Badge', content: 'Inbox', count: 7, variant: 'info' }]);
    expect(screen.getByText('7')).toBeTruthy();
    expect(screen.getByText('Inbox')).toBeTruthy();
  });
});

describe('lists and data', () => {
  it('GridListImageItem toggles its own selection', () => {
    const selected = vi.fn();
    const { root } = screenWith(
      [{ kind: 'remochi.GridList', columns: 2, components: [{ kind: 'remochi.GridListImageItem', name: 'pic', src: 'a.png', caption: 'Beach', onSelect: 'selected' }] }],
      { selected },
    );
    fireEvent.click(screen.getByRole('button', { name: /Beach/ }));
    expect(root.$.pic!.selected).toBe(true);
    expect(selected.mock.calls[0]![1]).toMatchObject({ value: true });
    fireEvent.click(screen.getByRole('button', { name: /Beach/ }));
    expect(root.$.pic!.selected).toBe(false);
  });

  it('Table draws rows from plain data and raises onRowTap with the row', () => {
    const tapped = vi.fn();
    screenWith(
      [
        {
          kind: 'remochi.Table',
          columns: [{ key: 'name', label: 'Name' }, { key: 'age', label: 'Age' }],
          rows: [{ name: 'Ada', age: 36 }, { name: 'Grace', age: 85 }],
          onRowTap: 'tapped',
        },
      ],
      { tapped },
    );
    fireEvent.click(screen.getByText('Grace'));
    expect(tapped.mock.calls[0]![1]).toMatchObject({ row: { name: 'Grace', age: 85 } });
  });

  it('ListItem forwards ontap through its own onClick (host: props)', () => {
    const tapped = vi.fn();
    screenWith([{ kind: 'remochi.List', components: [{ kind: 'remochi.ListItem', content: 'Row', ontap: 'tapped' }] }], { tapped });
    fireEvent.click(screen.getByText('Row'));
    expect(tapped).toHaveBeenCalledTimes(1);
  });
});

describe('sliding menu', () => {
  const menu = (extra: Record<string, unknown> = {}): ComponentDefinition[] => [
    {
      kind: 'remochi.SlidingMenu',
      name: 'nav',
      onOpenChange: 'opened',
      components: [
        {
          kind: 'remochi.SlidingMenuItemGroup',
          label: 'Places',
          components: [
            { kind: 'remochi.SlidingMenuItem', name: 'home', content: 'Home', active: true, ontap: 'go' },
            { kind: 'remochi.SlidingMenuItem', name: 'mail', content: 'Mail', badge: 3, ontap: 'go' },
          ],
        },
      ],
      ...extra,
    },
    { kind: 'remochi.SlidingMenuContentShifter', name: 'page', menu: 'nav', components: [{ content: 'Main content' }] },
  ];

  it('opens and closes from code, and the content shifter follows the menu it names', () => {
    const { root, container } = screenWith(menu(), { opened: vi.fn(), go: vi.fn() });
    const nav = () => container.ownerDocument.querySelector<HTMLElement>('.mochi-sliding-menu')!;
    const shifter = () => screen.getByText('Main content').parentElement!;
    const closedShifter = shifter().getAttribute('style');
    expect(nav().getAttribute('aria-hidden')).toBe('true');

    act(() => root.$.nav!.toggle());
    expect(root.$.nav!.open).toBe(true);
    expect(nav().getAttribute('aria-hidden')).toBe('false');
    expect(shifter().getAttribute('style')).not.toBe(closedShifter);

    act(() => root.$.nav!.setOpen(false));
    expect(nav().getAttribute('aria-hidden')).toBe('true');
  });

  it('menu items tap with Duyo identity', () => {
    const go = vi.fn();
    const { root } = screenWith(menu(), { opened: vi.fn(), go });
    act(() => root.$.nav!.setOpen(true));
    fireEvent.click(screen.getByText('Mail'));
    expect(go).toHaveBeenCalledTimes(1);
    expect(go.mock.calls[0]![0]).toBe(root.$.mail);
  });

  it('publishes title, subtitle and showCloseButton, and the close button closes it', () => {
    const opened = vi.fn();
    const { root } = screenWith(menu({ open: true, title: 'Mailbox', subtitle: 'ann@example.com', showCloseButton: true }), { opened, go: vi.fn() });
    expect(screen.getByText('Mailbox')).toBeTruthy();
    expect(screen.getByText('ann@example.com')).toBeTruthy();
    expect(root.$.nav!.title).toBe('Mailbox');
    expect(root.$.nav!.subtitle).toBe('ann@example.com');
    expect(root.$.nav!.showCloseButton).toBe(true);
    act(() => root.$.nav!.setTitle('Inbox'));
    expect(screen.getByText('Inbox')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /close/i }));
    expect(root.$.nav!.open).toBe(false);
    expect(opened.mock.calls.at(-1)![1]).toMatchObject({ value: false });
  });

  it('Escape closes it and reports through onOpenChange', () => {
    const opened = vi.fn();
    const { root } = screenWith(menu({ open: true }), { opened, go: vi.fn() });
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(root.$.nav!.open).toBe(false);
    expect(opened.mock.calls.at(-1)![1]).toMatchObject({ value: false });
  });
});

describe('wizard', () => {
  const steps = (): ComponentDefinition[] => [
    {
      kind: 'remochi.Wizard',
      name: 'setup',
      onStepChange: 'stepped',
      onComplete: 'done',
      components: [
        { kind: 'remochi.WizardStep', name: 'account', label: 'Account', title: 'Your account', onNext: 'checkAccount', components: [{ content: 'Account form' }] },
        { kind: 'remochi.WizardStep', name: 'wrapUp', label: 'Wrap up', title: 'All set', components: [{ content: 'Done screen' }] },
      ],
    },
  ];

  it('builds steps from WizardStep children and draws the first one', () => {
    screenWith(steps(), { stepped: vi.fn(), done: vi.fn(), checkAccount: vi.fn() });
    expect(screen.getByText('Your account')).toBeTruthy();
    expect(screen.getByText('Account form')).toBeTruthy();
  });

  // Remochi awaits a step's onNext (it may be async), so moving on is asynchronous.
  it('a step handler returning true holds the wizard on that step', async () => {
    let ok = false;
    const stepped = vi.fn();
    const { root } = screenWith(steps(), { stepped, done: vi.fn(), checkAccount: () => !ok });
    await act(async () => { fireEvent.click(screen.getByText('Next')); });
    expect(screen.getByText('Account form')).toBeTruthy();
    expect(stepped).not.toHaveBeenCalled();

    ok = true;
    await act(async () => { fireEvent.click(screen.getByText('Next')); });
    expect(await screen.findByText('Done screen')).toBeTruthy();
    expect(root.$.setup!.step).toBe(1);
    expect(stepped.mock.calls[0]![1]).toMatchObject({ step: 1, reason: 'next' });
  });

  it('finishing raises onComplete', async () => {
    const done = vi.fn();
    screenWith(steps(), { stepped: vi.fn(), done, checkAccount: () => false });
    await act(async () => { fireEvent.click(screen.getByText('Next')); });
    await act(async () => { fireEvent.click(await screen.findByText('Finish')); });
    await waitFor(() => expect(done).toHaveBeenCalledTimes(1));
  });

  it('draws nothing, rather than crashing, until it has a step', () => {
    const { root, container } = screenWith([{ kind: 'remochi.Wizard', name: 'empty' }]);
    expect(container.querySelector('[data-duyo-kind="remochi.Wizard"]')).toBeNull();
    act(() => {
      root.$.empty!.createComponent({ kind: 'remochi.WizardStep', label: 'Late', title: 'Arrived later' });
    });
    expect(screen.getByText('Arrived later')).toBeTruthy();
  });

  it('keeps step controlled so initial step and setStep() jump/reset work', () => {
    const { root } = screenWith(
      [{ ...steps()[0], step: 1 }],
      { stepped: vi.fn(), done: vi.fn(), checkAccount: () => false },
    );
    expect(screen.getByText('Done screen')).toBeTruthy();
    act(() => root.$.setup!.setStep(0));
    expect(screen.getByText('Account form')).toBeTruthy();
    expect(root.$.setup!.step).toBe(0);
  });
});

describe('theme', () => {
  it('remochi.ThemeWrapper is controllable from Duyo: toggleTheme(), resolvedTheme, tokens, and style', () => {
    const changed = vi.fn();
    const { root, container } = screenWith(
      [{
        kind: 'remochi.ThemeWrapper',
        name: 'theme',
        theme: 'dark',
        syncHtml: true,
        tokens: { '--mochi-accent': '#12ab34' },
        style: '--mochi-corner: 4px',
        onThemeChange: 'changed',
        components: [{ kind: 'remochi.Toggle' }],
      }],
      { changed },
      createRemochiPack({ theme: false }),
    );
    const theme = root.$.theme!;
    const wrapper = container.querySelector<HTMLElement>('.mochi-theme-wrapper')!;
    expect(theme.resolvedTheme).toBe('dark');
    expect(document.documentElement.getAttribute('data-mochi-theme')).toBe('dark');
    expect(document.documentElement.style.getPropertyValue('--mochi-accent')).toBe('#12ab34');
    expect(wrapper.style.getPropertyValue('--mochi-corner')).toBe('4px');

    act(() => theme.setTokens({ '--mochi-accent': '#654321' }));
    expect(document.documentElement.style.getPropertyValue('--mochi-accent')).toBe('#654321');
    expect(wrapper.style.getPropertyValue('--mochi-accent')).toBe('#654321');

    act(() => theme.toggleTheme());
    expect(theme.theme).toBe('light');
    expect(theme.resolvedTheme).toBe('light');
    expect(document.documentElement.getAttribute('data-mochi-theme')).toBe('light');
  });

  it('the pack-level wrapper takes ThemeWrapper options, or can be turned off', () => {
    screenWith([{ kind: 'remochi.Badge', content: 'x' }], {}, createRemochiPack({ theme: { theme: 'light', syncHtml: true } }));
    expect(document.documentElement.getAttribute('data-mochi-theme')).toBe('light');
    cleanup();
    const off = createRemochiPack({ theme: false });
    expect(off.wrapper).toBeUndefined();
  });
});

describe('overlays, media and rich text', () => {
  it('PopupPanel anchors to a component named by `anchor`', () => {
    const { root } = screenWith([
      { kind: 'remochi.Button', name: 'more', content: 'More', ontap: 'openMenu' },
      { kind: 'remochi.PopupPanel', name: 'menu', anchor: 'more', title: 'Options', actions: [{ label: 'Rename', action: 'rename' }] },
    ], { openMenu() { this.$.menu!.setOpen(true); } });
    fireEvent.click(screen.getByRole('button', { name: /More/ }));
    expect(root.$.menu!.open).toBe(true);
    expect(screen.getByText('Options')).toBeTruthy();
    expect(screen.getByText('Rename')).toBeTruthy();
  });

  it('Video raises onPlay / onPause / onEnded from the media element', () => {
    const played = vi.fn();
    const ended = vi.fn();
    const { container } = screenWith([{ kind: 'remochi.Video', src: 'clip.mp4', onPlay: 'played', onEnded: 'ended' }], { played, ended });
    const video = container.querySelector('video')!;
    fireEvent.play(video);
    fireEvent.ended(video);
    expect(played).toHaveBeenCalledTimes(1);
    expect(ended).toHaveBeenCalledTimes(1);
  });

  it('RichText writes its HTML to value and bubbles oninput', () => {
    const typed = vi.fn();
    const { root, container } = screenWith([{ kind: 'remochi.RichText', name: 'notes', oninput: 'typed' }], { typed });
    const editor = container.querySelector<HTMLElement>('[contenteditable]')!;
    editor.innerHTML = '<b>hi</b>';
    fireEvent.input(editor);
    expect(root.$.notes!.value).toBe('<b>hi</b>');
    expect(typed.mock.calls[0]![1]).toMatchObject({ value: '<b>hi</b>' });
  });
});

describe('Remochi action hosts', () => {
  it('activates interactive rows once and keeps accessory controls independent', () => {
    const picked = vi.fn();
    const { container } = screenWith([
      { kind: 'remochi.Item', interactive: true, variant: 'plain', content: 'Entry', ontap: 'picked' },
      { kind: 'remochi.Item', interactive: true, disabled: true, title: 'Offline', ontap: 'picked' },
      { kind: 'remochi.Item', title: 'Sound', childrenPlacement: 'right', components: [{ kind: 'remochi.Toggle' }] },
    ], { picked });
    const entry = screen.getByRole('button', { name: 'Entry' });
    fireEvent.keyDown(entry, { key: 'Enter' });
    expect(picked).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByText('Offline'));
    expect(picked).toHaveBeenCalledTimes(1);
    const accessory = container.querySelector('.mochi-item-right')!;
    expect(accessory.firstElementChild).toBeTruthy();
    expect(accessory.closest('[role="button"]')).toBeNull();
  });

  it('keeps filter counts, path state and disabled targets on the real controls', () => {
    const picked = vi.fn();
    screenWith([
      { kind: 'remochi.FilterButton', content: 'Today', active: true, count: 0 },
      { kind: 'remochi.Breadcrumb', content: 'Home', current: true },
      { kind: 'remochi.ToolButton', content: 'Clear', disabled: true, ontap: 'picked' },
      { kind: 'remochi.IndexBar', items: [{ value: 'A', disabled: true }, { value: 'B' }], onSelect: 'picked' },
    ], { picked });
    expect(screen.getByRole('button', { name: 'Today 0' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: 'Home' }).getAttribute('aria-current')).toBe('page');
    fireEvent.click(screen.getByText('Clear'));
    fireEvent.click(screen.getByText('A'));
    expect(picked).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText('B'));
    expect(picked.mock.calls[0]![1]).toMatchObject({ value: 'B' });
  });
});

it('places a single live accessible name on each wrapped control', () => {
  const { root, container } = screenWith([
    { kind: 'remochi.Button', name: 'remove', content: 'Remove', attributes: { 'aria-label': 'Remove app' } },
    { kind: 'remochi.Toggle', attributes: { 'aria-label': 'Startup sound' } },
    { kind: 'remochi.Dropdown', attributes: { 'aria-label': 'Lock after' } },
    { kind: 'remochi.Slider', compact: true, attributes: { 'aria-label': 'Volume' } },
  ]);
  expect(screen.getByRole('switch', { name: 'Startup sound' })).toBeTruthy();
  expect(screen.getByRole('combobox', { name: 'Lock after' })).toBeTruthy();
  expect(screen.getByRole('slider', { name: 'Volume' }).querySelector('canvas')).toBeNull();
  const button = screen.getByRole('button', { name: 'Remove app' });
  act(() => root.$.remove!.setAttributes({ 'aria-label': 'Remove Notes' }));
  expect(screen.getByRole('button', { name: 'Remove Notes' })).toBe(button);
  expect(container.querySelectorAll('[aria-label="Remove Notes"]')).toHaveLength(1);
});
