/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import '@material/web/labs/gb/components/button/md-gb-button.js';
import '@material/web/labs/gb/components/divider/md-gb-divider.js';
import '@material/web/labs/gb/components/fab/md-gb-fab.js';
import '@material/web/labs/gb/components/iconbutton/md-gb-icon-button.js';
import '@material/web/labs/gb/components/menu/md-gb-menu.js';
import '@material/web/labs/gb/components/menu/md-gb-menu-group.js';
import '@material/web/labs/gb/components/menu/md-gb-menu-item.js';
import '@material/web/labs/gb/components/toolbar/md-gb-toolbar.js';
import '@material/web/labs/gb/styles/icon/md-gb-icon.js';

import {type MaterialStoryInit} from './material-collection.js';
import {adoptStyles} from '@material/web/labs/gb/styles/adopt-styles.js';
import {styles as m3Styles} from '@material/web/labs/gb/styles/m3.css' with {type: 'css'}; // github-only
// import {styles as m3Styles} from '@material/web/labs/gb/styles/m3.cssresult.js'; // google3-only
import {css, html, nothing, type TemplateResult} from 'lit';
import {ref} from 'lit/directives/ref.js';
import {styleMap} from 'lit/directives/style-map.js';

/** Elevation knob values. */
export type ElevationOption =
  | 'default'
  | 'level0'
  | 'level1'
  | 'level2'
  | 'level3'
  | 'level4'
  | 'level5';

/**
 * Knob types for toolbar stories. Knob names are shown as labels in the knob
 * panel, so they use sentence case.
 */
export interface StoryKnobs {
  'Use vibrant colors': boolean;
  'Use vertical orientation': boolean;
  'Use docked layout': boolean;
  'Hide labels': boolean;
  'Elevation level'?: ElevationOption;
  'Disable undo': boolean;
  'Disable edit': boolean;
  'Disable share': boolean;
}

adoptStyles(document, [
  m3Styles,
  css`
    :root {
      --md-icon-font: 'Material Symbols Outlined';
    }
  `,
]);

const styles = css`
  .demo-container {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 32px;
    padding: 24px;
  }

  .demo-section {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  h3 {
    color: var(--md-sys-color-on-surface);
    font: var(--md-sys-typescale-title-sm);
    letter-spacing: var(--md-sys-typescale-title-sm-tracking);
    margin: 0;
  }

  .demo-hint {
    color: var(--md-sys-color-on-surface-variant);
    font: var(--md-sys-typescale-body-md);
    letter-spacing: var(--md-sys-typescale-body-md-tracking);
    margin: 0;
  }

  .static-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 32px 24px;
  }

  .example {
    display: flex;
    flex-direction: column;
    gap: 8px;
    max-inline-size: 100%;
  }

  /*
   * Resizable examples get their own row, so the grid doesn't reflow.
   * Inline-size containment keeps a stage dragged wider than the row from
   * widening the story and pushing the knobs panel off screen; the stage's
   * max-inline-size of 100% then stops it at the row's edge.
   */
  .example.full-row {
    contain: inline-size;
    flex-basis: 100%;
  }

  /* Same containment for the resizable Playground stage. */
  .stage-frame {
    contain: inline-size;
  }

  /*
   * A stage stands in for the bottom of a window or pane. It has a visible
   * border on three sides; the top edge, which the window continues past, is
   * transparent, so you can check that docked toolbars sit flush against the
   * bottom edge and floating toolbars keep their offset from the edges
   * (16px from the bottom, or 24px from the leading edge when vertical).
   */
  .stage {
    background-color: var(--md-sys-color-surface);
    block-size: 200px;
    border: 1px dashed var(--md-sys-color-outline-variant);
    border-block-start-color: transparent;
    box-sizing: border-box;
    inline-size: 360px;
    max-inline-size: 100%;
    overflow: hidden;
    position: relative;
  }

  .stage.vertical {
    block-size: 320px;
  }

  .stage.medium {
    inline-size: 720px;
  }

  .stage.resizable {
    min-inline-size: 200px;
    resize: horizontal;
  }

  /* A web page with the toolbar placed in the page layout. */
  .stage.document {
    block-size: 240px;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 8px;
    inline-size: 720px;
    padding-block: 16px;
  }

  .document-title {
    align-items: center;
    color: var(--md-sys-color-on-surface);
    display: flex;
    font: var(--md-sys-typescale-title-lg);
    gap: 12px;
    letter-spacing: var(--md-sys-typescale-title-lg-tracking);
    margin: 0;
    padding-inline: 16px;
  }

  .document-body {
    color: var(--md-sys-color-on-surface);
    font: var(--md-sys-typescale-body-lg);
    letter-spacing: var(--md-sys-typescale-body-lg-tracking);
    margin: 0;
    padding-inline: 96px;
  }

  /*
   * Rounded docked toolbar (web): a fully rounded, flat container placed in
   * the page layout with 16px side margins instead of pinned to the bottom
   * edge. Items start at the leading edge, and the container is only as wide
   * as its items (Carbon: "The container should only be as big as needed to
   * hold the items inside"), up to the 16px side margins. Docked hosts are
   * inline-size containers, which would collapse a fit-content width to zero,
   * so this host opts out of size containment.
   */
  md-gb-toolbar.docked-rounded {
    container-type: normal;
    margin-inline: 16px;
    max-inline-size: calc(100% - 32px);
    width: fit-content;
  }

  md-gb-toolbar.docked-rounded::part(toolbar) {
    --container-shape: 9999px;
    /* The 32px default docked spacing doesn't fit a full formatting toolbar. */
    --container-spacing: 8px;
    /*
     * 8px padding plus the 4px inset of the 40px button in its 48px slot puts
     * each end button 12px from the edge, concentric with the 32px corner.
     */
    --docked-container-leading-space: 8px;
    --docked-container-trailing-space: 8px;
    justify-content: flex-start;
    width: 100%;
  }

  .stage.large {
    block-size: 320px;
    inline-size: 720px;
  }

  .stage.playground {
    block-size: 360px;
    inline-size: 100%;
    border-width: 2px;
    min-inline-size: 320px;
    resize: horizontal;
  }

  /* Floating horizontal: centered, 16px above the bottom edge. */
  .stage > .floating-bottom {
    inline-size: fit-content;
    inset-block-end: 16px;
    inset-inline: 0;
    margin-inline: auto;
    position: absolute;
  }

  /*
   * Floating vertical: centered, aligned to the leading edge, 24px from it
   * (md.comp.toolbar.floating.vertical.container.external-space).
   */
  .stage > .floating-start {
    block-size: fit-content;
    inset-block: 0;
    inset-inline-start: 24px;
    margin-block: auto;
    position: absolute;
  }

  /* Docked: flush with the bottom and side edges. */
  .stage > .docked-bottom {
    inset-block-end: 0;
    inset-inline: 0;
    position: absolute;
  }

  .stage > .bottom-start {
    inset-block-end: 16px;
    inset-inline-start: 16px;
    position: absolute;
  }

  .stage > .bottom-end {
    inset-block-end: 16px;
    inset-inline-end: 16px;
    position: absolute;
  }

  /* Toolbar and FAB pair, 8px apart (md.comp.toolbar.floating.fab). */
  .with-fab {
    align-items: center;
    display: flex;
    gap: 8px;
  }

  md-gb-toolbar.elevation-override::part(toolbar) {
    --container-elevation: var(--demo-elevation);
  }

  /*
   * Extra small buttons in a 48px container, so the container and button
   * corners stay concentric (8px padding around the 32px buttons).
   */
  md-gb-toolbar.extra-small::part(toolbar) {
    --horizontal-container-height: 48px;
    --min-button-size: 32px;
  }

  md-gb-toolbar md-gb-divider[vertical] {
    block-size: 36px;
    min-height: 0;
  }

  /* A native input, since there is no text field component yet. */
  .demo-text-field {
    background-color: var(--md-sys-color-surface-container-highest);
    block-size: 40px;
    border: none;
    border-radius: 20px;
    box-sizing: border-box;
    color: var(--md-sys-color-on-surface);
    font: var(--md-sys-typescale-body-lg);
    inline-size: 180px;
    outline: none;
    padding-inline: 16px;
  }

  /* Match the labs focus ring instead of the browser's default ring. */
  .demo-text-field:focus-visible {
    outline: 3px solid var(--md-sys-color-secondary);
    outline-offset: 2px;
  }

  .demo-text-field::placeholder {
    color: var(--md-sys-color-on-surface-variant);
  }
`;

const ELEVATIONS: Record<ElevationOption, string | undefined> = {
  'default': undefined,
  'level0': 'var(--md-sys-elevation-shadow-0)',
  'level1': 'var(--md-sys-elevation-shadow-1)',
  'level2': 'var(--md-sys-elevation-shadow-2)',
  'level3': 'var(--md-sys-elevation-shadow-3)',
  'level4': 'var(--md-sys-elevation-shadow-4)',
  'level5': 'var(--md-sys-elevation-shadow-5)',
};

type Selectable = Element & {selected?: boolean};

/**
 * Makes the toggle buttons in a toolbar single-select, like tabs: selecting
 * one deselects the others, and the selected one stays selected.
 */
function selectOnly(event: Event) {
  const toolbar = event.currentTarget as Element;
  for (const item of Array.from(toolbar.children) as Selectable[]) {
    item.selected = item === event.target;
  }
}

interface PlaygroundAction {
  icon: string;
  label: string;
  slot?: string;
  toggle?: boolean;
  disabled: boolean;
}

/**
 * Renders a playground action as a labeled button, or as an icon button when
 * labels are hidden. The toolbar doesn't hide labels itself: apps swap
 * labeled buttons for icon buttons with an aria-label.
 */
function renderAction(action: PlaygroundAction, hideLabels: boolean) {
  const type = action.toggle ? 'toggle' : nothing;
  if (hideLabels) {
    return html`
      <md-gb-icon-button
        slot=${action.slot ?? nothing}
        type=${type}
        aria-label=${action.label}
        ?disabled=${action.disabled}>
        <md-gb-icon>${action.icon}</md-gb-icon>
      </md-gb-icon-button>
    `;
  }
  return html`
    <md-gb-button
      slot=${action.slot ?? nothing}
      type=${type}
      ?disabled=${action.disabled}>
      <md-gb-icon>${action.icon}</md-gb-icon>
      ${action.label}
    </md-gb-button>
  `;
}

const playground: MaterialStoryInit<StoryKnobs> = {
  name: 'Playground',
  styles,
  render(knobs) {
    const docked = Boolean(knobs['Use docked layout']);
    const vertical = !docked && Boolean(knobs['Use vertical orientation']);
    const elevation = ELEVATIONS[knobs['Elevation level'] ?? 'default'];
    const hideLabels = vertical || Boolean(knobs['Hide labels']);
    const actions: PlaygroundAction[] = [
      {
        icon: 'undo',
        label: 'Undo',
        slot: 'leading',
        disabled: Boolean(knobs['Disable undo']),
      },
      {
        icon: 'edit',
        label: 'Edit',
        toggle: true,
        disabled: Boolean(knobs['Disable edit']),
      },
      {
        icon: 'share',
        label: 'Share',
        slot: 'trailing',
        disabled: Boolean(knobs['Disable share']),
      },
    ];
    const position = docked
      ? 'docked-bottom'
      : vertical
        ? 'floating-start'
        : 'floating-bottom';

    return html`
      <div class="demo-container">
        <section class="demo-section">
          <p class="demo-hint">
            Drag the bottom corner to resize the stage. Docked toolbars sit
            flush with the bottom edge; floating toolbars stay 16px from the
            bottom edge, or 24px from the leading edge when vertical. Vertical
            toolbars and "Hide labels" use icon buttons instead of labeled
            buttons.
          </p>
          <div class="stage-frame">
            <div class="stage playground ${vertical ? 'vertical' : ''}">
              <md-gb-toolbar
                class="${position} ${elevation ? 'elevation-override' : ''}"
                style=${styleMap({'--demo-elevation': elevation})}
                color=${knobs['Use vibrant colors'] ? 'vibrant' : 'standard'}
                orientation=${vertical ? 'vertical' : 'horizontal'}
                ?docked=${docked}
                aria-label="Formatting toolbar">
                ${actions.map((action) => renderAction(action, hideLabels))}
              </md-gb-toolbar>
            </div>
          </div>
        </section>
      </div>
    `;
  },
};

interface StaticExample {
  title: string;
  /** Extra stage classes: `vertical`, `medium`, `large`, or `resizable`. */
  stage?: string;
  content: TemplateResult;
}

const formattingButtons = html`
  <md-gb-icon-button aria-label="Bold" type="toggle" selected>
    <md-gb-icon>format_bold</md-gb-icon>
  </md-gb-icon-button>
  <md-gb-icon-button aria-label="Italic" type="toggle">
    <md-gb-icon>format_italic</md-gb-icon>
  </md-gb-icon-button>
  <md-gb-icon-button aria-label="Underline" type="toggle">
    <md-gb-icon>format_underlined</md-gb-icon>
  </md-gb-icon-button>
  <md-gb-icon-button aria-label="Strikethrough" type="toggle">
    <md-gb-icon>format_strikethrough</md-gb-icon>
  </md-gb-icon-button>
`;

const shortFormattingButtons = html`
  <md-gb-icon-button aria-label="Bold" type="toggle">
    <md-gb-icon>format_bold</md-gb-icon>
  </md-gb-icon-button>
  <md-gb-icon-button aria-label="Italic" type="toggle">
    <md-gb-icon>format_italic</md-gb-icon>
  </md-gb-icon-button>
  <md-gb-icon-button aria-label="Underline" type="toggle">
    <md-gb-icon>format_underlined</md-gb-icon>
  </md-gb-icon-button>
`;

function sectionButtons(extra = false) {
  return html`
    <md-gb-icon-button aria-label="Home" type="toggle" selected>
      <md-gb-icon>home</md-gb-icon>
    </md-gb-icon-button>
    <md-gb-icon-button aria-label="Files" type="toggle">
      <md-gb-icon>folder</md-gb-icon>
    </md-gb-icon-button>
    <md-gb-icon-button aria-label="Images" type="toggle">
      <md-gb-icon>image</md-gb-icon>
    </md-gb-icon-button>
    ${extra
      ? html`
          <md-gb-icon-button aria-label="Settings" type="toggle">
            <md-gb-icon>settings</md-gb-icon>
          </md-gb-icon-button>
        `
      : nothing}
  `;
}

function disabledButtons() {
  return html`
    <md-gb-icon-button aria-label="Star" type="toggle" selected disabled>
      <md-gb-icon>star</md-gb-icon>
    </md-gb-icon-button>
    <md-gb-icon-button aria-label="Bookmark" type="toggle" selected disabled>
      <md-gb-icon>bookmark</md-gb-icon>
    </md-gb-icon-button>
    <md-gb-icon-button aria-label="Favorite" type="toggle" disabled>
      <md-gb-icon>favorite</md-gb-icon>
    </md-gb-icon-button>
    <md-gb-icon-button aria-label="Share" type="toggle">
      <md-gb-icon>share</md-gb-icon>
    </md-gb-icon-button>
  `;
}

interface OverflowAction {
  icon: string;
  label: string;
  /** Whether the action is a toggle that keeps its selected state. */
  toggle?: boolean;
}

const OVERFLOW_ACTIONS: OverflowAction[] = [
  {icon: 'undo', label: 'Undo'},
  {icon: 'redo', label: 'Redo'},
  {icon: 'format_bold', label: 'Bold', toggle: true},
  {icon: 'format_italic', label: 'Italic', toggle: true},
  {icon: 'format_underlined', label: 'Underline', toggle: true},
  {icon: 'link', label: 'Insert link'},
  {icon: 'add_comment', label: 'Add comment'},
  {icon: 'image', label: 'Insert image'},
];

/** Minimum space between a floating toolbar and the edge of its window. */
const FLOATING_EDGE_MARGIN = 16;

const observedOverflowStages = new WeakSet<Element>();

/**
 * Demo-only overflow behavior: actions at the trailing edge that don't fit
 * within the stage (minus the 16px edge margins) collapse into the trailing
 * "More options" menu, and reappear as the stage grows.
 */
function layoutOverflow(stage: HTMLElement) {
  const toolbar = stage.querySelector('md-gb-toolbar');
  const more = stage.querySelector<HTMLElement>('.overflow-more');
  const menu = stage.querySelector<HTMLElement>('md-gb-menu');
  if (!toolbar || !more || !menu) return;
  const actions = Array.from(
    toolbar.querySelectorAll<HTMLElement>('.overflow-action'),
  );
  const menuItems = Array.from(
    menu.querySelectorAll<HTMLElement>('md-gb-menu-item'),
  );
  const available = stage.clientWidth - 2 * FLOATING_EDGE_MARGIN;
  const show = (count: number) => {
    actions.forEach((action, i) => {
      action.style.display = i < count ? '' : 'none';
    });
    menuItems.forEach((item, i) => {
      item.style.display = i < count ? 'none' : '';
      item.toggleAttribute('autofocus', i === count);
    });
    more.style.display = count < actions.length ? '' : 'none';
  };

  let count = actions.length;
  show(count);
  while (count > 0 && toolbar.getBoundingClientRect().width > available) {
    count--;
    show(count);
  }
  if (count === actions.length && menu.matches(':popover-open')) {
    menu.hidePopover();
  }
}

function observeOverflowStage(element?: Element) {
  if (!element || observedOverflowStages.has(element)) return;
  observedOverflowStages.add(element);
  const stage = element as HTMLElement;
  new ResizeObserver(() => {
    layoutOverflow(stage);
  }).observe(stage);
}

let lastMenuClose = 0;

function toggleOverflowMenu(event: Event) {
  const trigger = event.currentTarget as HTMLElement;
  const menu = trigger
    .closest('.stage')
    ?.querySelector<HTMLElement>('md-gb-menu');
  if (!menu) return;
  // A click on the trigger first light-dismisses the open menu; don't reopen
  // it right away.
  if (performance.now() - lastMenuClose < 300) return;
  syncOverflowMenu(trigger.closest<HTMLElement>('.stage')!);
  menu.showPopover({source: trigger} as ShowPopoverOptions);
}

type Checkable = HTMLElement & {checked?: boolean};

/**
 * Copies each toggle action's selected state onto its overflow menu item, so
 * a toggle keeps its state when it collapses into the menu.
 */
function syncOverflowMenu(stage: HTMLElement) {
  const actions = stage.querySelectorAll<Selectable & HTMLElement>(
    '.overflow-action',
  );
  const menuItems = stage.querySelectorAll<Checkable>('md-gb-menu-item');
  actions.forEach((action, i) => {
    if (action.getAttribute('type') === 'toggle' && menuItems[i]) {
      menuItems[i].checked = Boolean(action.selected);
    }
  });
}

/** Copies a checked overflow menu item's state back onto its toggle action. */
function onOverflowMenuChange(event: Event) {
  const item = event.target as Checkable;
  const stage = item.closest<HTMLElement>('.stage');
  if (!stage) return;
  const menuItems = Array.from(
    stage.querySelectorAll<Checkable>('md-gb-menu-item'),
  );
  const action = stage.querySelectorAll<Selectable & HTMLElement>(
    '.overflow-action',
  )[menuItems.indexOf(item)];
  if (action) {
    action.selected = Boolean(item.checked);
  }
}

function recordMenuClose(event: Event) {
  if ((event as ToggleEvent).newState === 'closed') {
    lastMenuClose = performance.now();
  }
}

interface ShowPopoverOptions {
  source?: HTMLElement;
}

const overflowExample = html`
  <md-gb-toolbar class="floating-bottom" aria-label="Formatting">
    ${OVERFLOW_ACTIONS.map(
      ({icon, label, toggle}) => html`
        <md-gb-icon-button
          class="overflow-action"
          type=${toggle ? 'toggle' : nothing}
          aria-label=${label}>
          <md-gb-icon>${icon}</md-gb-icon>
        </md-gb-icon-button>
      `,
    )}
    <md-gb-icon-button
      class="overflow-more"
      slot="trailing"
      aria-label="More options"
      aria-haspopup="menu"
      @click=${toggleOverflowMenu}>
      <md-gb-icon>more_vert</md-gb-icon>
    </md-gb-icon-button>
  </md-gb-toolbar>
  <md-gb-menu aria-label="More options" @toggle=${recordMenuClose}>
    ${OVERFLOW_ACTIONS.map(({icon, label, toggle}) => {
      const item = html`
        <md-gb-menu-item @checked=${onOverflowMenuChange}>
          <md-gb-icon slot="leading">${icon}</md-gb-icon>
          ${label}
        </md-gb-menu-item>
      `;
      // Toggle actions become checkable menu items.
      return toggle
        ? html`<md-gb-menu-group checkable="multiple"
            >${item}</md-gb-menu-group
          >`
        : item;
    })}
  </md-gb-menu>
`;

const staticExamples: StaticExample[] = [
  {
    title: 'Floating, standard colors',
    content: html`
      <md-gb-toolbar class="floating-bottom" aria-label="Formatting">
        ${formattingButtons}
      </md-gb-toolbar>
    `,
  },
  {
    title: 'Floating, vibrant colors',
    content: html`
      <md-gb-toolbar
        class="floating-bottom"
        color="vibrant"
        aria-label="Formatting">
        ${formattingButtons}
      </md-gb-toolbar>
    `,
  },
  {
    title: 'Horizontal with labeled buttons',
    content: html`
      <md-gb-toolbar class="floating-bottom" aria-label="History">
        <md-gb-button>
          <md-gb-icon>undo</md-gb-icon>
          Undo
        </md-gb-button>
        <md-gb-button>
          <md-gb-icon>redo</md-gb-icon>
          Redo
        </md-gb-button>
      </md-gb-toolbar>
    `,
  },
  {
    title: 'Vertical, standard colors',
    stage: 'vertical',
    content: html`
      <md-gb-toolbar
        class="floating-start"
        orientation="vertical"
        aria-label="Formatting">
        ${formattingButtons}
      </md-gb-toolbar>
    `,
  },
  {
    title: 'Vertical, vibrant colors',
    stage: 'vertical',
    content: html`
      <md-gb-toolbar
        class="floating-start"
        color="vibrant"
        orientation="vertical"
        aria-label="Formatting">
        ${formattingButtons}
      </md-gb-toolbar>
    `,
  },
  {
    title: 'Docked, single-select',
    content: html`
      <md-gb-toolbar
        class="docked-bottom"
        docked
        aria-label="Sections"
        @change=${selectOnly}>
        ${sectionButtons()}
      </md-gb-toolbar>
    `,
  },
  {
    title: 'Adjacent to FAB, standard colors',
    content: html`
      <div class="floating-bottom with-fab">
        <md-gb-toolbar aria-label="Formatting">
          ${shortFormattingButtons}
        </md-gb-toolbar>
        <md-gb-fab color="secondary-container" aria-label="Add">
          <md-gb-icon>add</md-gb-icon>
        </md-gb-fab>
      </div>
    `,
  },
  {
    title: 'Adjacent to FAB, vibrant colors',
    content: html`
      <div class="floating-bottom with-fab">
        <md-gb-toolbar color="vibrant" aria-label="Formatting">
          ${shortFormattingButtons}
        </md-gb-toolbar>
        <md-gb-fab color="tertiary-container" aria-label="Add">
          <md-gb-icon>add</md-gb-icon>
        </md-gb-fab>
      </div>
    `,
  },
  {
    title: 'With text field',
    content: html`
      <md-gb-toolbar class="floating-bottom" aria-label="Compose message">
        <md-gb-icon-button slot="leading" aria-label="Attach">
          <md-gb-icon>attach_file</md-gb-icon>
        </md-gb-icon-button>
        <input
          class="demo-text-field"
          type="text"
          placeholder="Message"
          aria-label="Message" />
        <md-gb-icon-button slot="trailing" aria-label="Send">
          <md-gb-icon>send</md-gb-icon>
        </md-gb-icon-button>
      </md-gb-toolbar>
    `,
  },
  {
    title: 'With extra small buttons',
    content: html`
      <md-gb-toolbar
        class="floating-bottom extra-small"
        aria-label="Formatting">
        <md-gb-icon-button aria-label="Bold" type="toggle" size="xs" selected>
          <md-gb-icon>format_bold</md-gb-icon>
        </md-gb-icon-button>
        <md-gb-icon-button aria-label="Italic" type="toggle" size="xs">
          <md-gb-icon>format_italic</md-gb-icon>
        </md-gb-icon-button>
        <md-gb-icon-button aria-label="Underline" type="toggle" size="xs">
          <md-gb-icon>format_underlined</md-gb-icon>
        </md-gb-icon-button>
        <md-gb-icon-button aria-label="Strikethrough" type="toggle" size="xs">
          <md-gb-icon>format_strikethrough</md-gb-icon>
        </md-gb-icon-button>
      </md-gb-toolbar>
    `,
  },
  {
    title: 'With overflow menu (drag the corner to resize)',
    stage: 'resizable',
    content: overflowExample,
  },
  {
    title: 'With dividers',
    content: html`
      <md-gb-toolbar class="floating-bottom" aria-label="Formatting">
        <md-gb-icon-button aria-label="Undo">
          <md-gb-icon>undo</md-gb-icon>
        </md-gb-icon-button>
        <md-gb-icon-button aria-label="Redo">
          <md-gb-icon>redo</md-gb-icon>
        </md-gb-icon-button>
        <md-gb-divider vertical></md-gb-divider>
        <md-gb-icon-button aria-label="Bold" type="toggle">
          <md-gb-icon>format_bold</md-gb-icon>
        </md-gb-icon-button>
        <md-gb-icon-button aria-label="Italic" type="toggle">
          <md-gb-icon>format_italic</md-gb-icon>
        </md-gb-icon-button>
        <md-gb-divider vertical></md-gb-divider>
        <md-gb-icon-button aria-label="Insert link">
          <md-gb-icon>link</md-gb-icon>
        </md-gb-icon-button>
      </md-gb-toolbar>
    `,
  },
  {
    title: 'Disabled buttons, standard colors',
    content: html`
      <md-gb-toolbar class="floating-bottom" aria-label="Message actions">
        ${disabledButtons()}
      </md-gb-toolbar>
    `,
  },
  {
    title: 'Disabled buttons, vibrant colors',
    content: html`
      <md-gb-toolbar
        class="floating-bottom"
        color="vibrant"
        aria-label="Message actions">
        ${disabledButtons()}
      </md-gb-toolbar>
    `,
  },
  {
    title: 'Docked at a medium breakpoint (720px)',
    stage: 'medium',
    content: html`
      <md-gb-toolbar
        class="docked-bottom"
        docked
        aria-label="Sections"
        @change=${selectOnly}>
        ${sectionButtons(true)}
      </md-gb-toolbar>
    `,
  },
  {
    title: 'Docked, rounded (web)',
    stage: 'document',
    content: html`
      <p class="document-title">
        <md-gb-icon aria-hidden="true">menu</md-gb-icon>
        Initial strategy launch
      </p>
      <md-gb-toolbar class="docked-rounded" docked aria-label="Formatting">
        <md-gb-icon-button aria-label="Undo">
          <md-gb-icon>undo</md-gb-icon>
        </md-gb-icon-button>
        <md-gb-icon-button aria-label="Redo">
          <md-gb-icon>redo</md-gb-icon>
        </md-gb-icon-button>
        <md-gb-divider vertical></md-gb-divider>
        <md-gb-icon-button aria-label="Bold" type="toggle">
          <md-gb-icon>format_bold</md-gb-icon>
        </md-gb-icon-button>
        <md-gb-icon-button aria-label="Italic" type="toggle">
          <md-gb-icon>format_italic</md-gb-icon>
        </md-gb-icon-button>
        <md-gb-icon-button aria-label="Underline" type="toggle">
          <md-gb-icon>format_underlined</md-gb-icon>
        </md-gb-icon-button>
        <md-gb-divider vertical></md-gb-divider>
        <md-gb-icon-button aria-label="Insert link">
          <md-gb-icon>link</md-gb-icon>
        </md-gb-icon-button>
        <md-gb-icon-button aria-label="Add comment">
          <md-gb-icon>add_comment</md-gb-icon>
        </md-gb-icon-button>
        <md-gb-icon-button aria-label="Insert image">
          <md-gb-icon>image</md-gb-icon>
        </md-gb-icon-button>
      </md-gb-toolbar>
      <p class="document-body">
        Our initial strategy launch aims to establish a clear and actionable
        plan for achieving our key objectives.
      </p>
    `,
  },
  {
    title: 'Floating at a medium breakpoint (720px)',
    stage: 'medium',
    content: html`
      <md-gb-toolbar
        class="floating-bottom"
        color="vibrant"
        aria-label="Message actions">
        <md-gb-button type="toggle" selected>
          <md-gb-icon>auto_awesome</md-gb-icon>
          Generate
        </md-gb-button>
        <md-gb-button type="toggle">
          <md-gb-icon>palette</md-gb-icon>
          Theme
        </md-gb-button>
        <md-gb-button type="toggle">
          <md-gb-icon>bookmark</md-gb-icon>
          Bookmark
        </md-gb-button>
      </md-gb-toolbar>
    `,
  },
  {
    title: 'Separate undo/redo and edit toolbars in a large container',
    stage: 'large',
    content: html`
      <md-gb-toolbar class="bottom-start" aria-label="History">
        <md-gb-icon-button aria-label="Undo">
          <md-gb-icon>undo</md-gb-icon>
        </md-gb-icon-button>
        <md-gb-icon-button aria-label="Redo">
          <md-gb-icon>redo</md-gb-icon>
        </md-gb-icon-button>
      </md-gb-toolbar>
      <md-gb-toolbar class="bottom-end" aria-label="Edit" @change=${selectOnly}>
        <md-gb-icon-button aria-label="Draw" type="toggle" selected>
          <md-gb-icon>draw</md-gb-icon>
        </md-gb-icon-button>
        <md-gb-icon-button aria-label="Highlight" type="toggle">
          <md-gb-icon>ink_highlighter</md-gb-icon>
        </md-gb-icon-button>
        <md-gb-icon-button aria-label="Erase" type="toggle">
          <md-gb-icon>ink_eraser</md-gb-icon>
        </md-gb-icon-button>
        <md-gb-icon-button aria-label="Add text" type="toggle">
          <md-gb-icon>title</md-gb-icon>
        </md-gb-icon-button>
      </md-gb-toolbar>
    `,
  },
];

const staticStory: MaterialStoryInit<StoryKnobs> = {
  name: 'Static examples',
  styles,
  render() {
    return html`
      <div class="demo-container">
        <div class="static-grid">
          ${staticExamples.map(
            ({title, stage = '', content}) => html`
              <div
                class="example ${stage.includes('resizable')
                  ? 'full-row'
                  : ''}">
                <h3>${title}</h3>
                <div
                  class="stage ${stage}"
                  ${stage.includes('resizable')
                    ? ref(observeOverflowStage)
                    : nothing}>
                  ${content}
                </div>
              </div>
            `,
          )}
        </div>
      </div>
    `;
  },
};

/** Toolbar stories. */
export const stories = [playground, staticStory];
