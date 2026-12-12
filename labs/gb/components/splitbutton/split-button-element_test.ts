/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

// import 'jasmine'; (google3-only)
import '../menu/md-gb-menu.js';
import '../menu/md-gb-menu-item.js';
import './md-gb-split-button.js';

import {html} from 'lit';
import {Environment} from '../../../../testing/environment.js';
import {adoptStyles} from '../../styles/adopt-styles.js';
import {styles as m3Styles} from '../../styles/m3.cssresult.js';
import {SplitButtonElement} from './split-button-element.js';
import {
  SPLIT_BUTTON_CLASSES,
  type SplitButtonColor,
  type SplitButtonSize,
} from './split-button.js';

describe('<md-gb-split-button>', () => {
  const env = new Environment();

  beforeAll(() => {
    adoptStyles(document, [m3Styles]);
  });

  async function setupTest(
    template = html`<md-gb-split-button>
      <button slot="leading">Action</button>
      <button slot="trailing" aria-label="More actions"></button>
    </md-gb-split-button>`,
  ) {
    const root = env.render(template);
    await env.waitForStability();
    const splitButton = root.querySelector(
      'md-gb-split-button',
    ) as SplitButtonElement;
    if (!splitButton) {
      throw new Error('Failed to query <md-gb-split-button>');
    }
    return {root, splitButton};
  }

  it('registers custom element md-gb-split-button', () => {
    const el = document.createElement('md-gb-split-button');
    expect(el).toBeInstanceOf(SplitButtonElement);
    expect(customElements.get('md-gb-split-button')).toBeDefined();
  });

  it('has expected default properties', async () => {
    const {splitButton} = await setupTest();
    expect(splitButton.color).toBe('filled');
    expect(splitButton.size).toBe('sm');
    expect(splitButton.selected).toBeFalse();
  });

  describe('color and size variants', () => {
    const colors: SplitButtonColor[] = [
      'filled',
      'elevated',
      'tonal',
      'outlined',
    ];
    const sizes: SplitButtonSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];

    colors.forEach((color) => {
      sizes.forEach((size) => {
        it(`applies color="${color}" and size="${size}" classes to slots`, async () => {
          const {splitButton} = await setupTest(html`
            <md-gb-split-button color=${color} size=${size}>
              <button slot="leading">Action</button>
              <button slot="trailing" aria-label="More"></button>
            </md-gb-split-button>
          `);
          const leadingSlot = splitButton.shadowRoot!.querySelector(
            'slot[name="leading"]',
          )!;
          const trailingSlot = splitButton.shadowRoot!.querySelector(
            'slot[name="trailing"]',
          )!;

          expect(leadingSlot.classList.contains(`btn-${color}`)).toBeTrue();
          expect(leadingSlot.classList.contains(`btn-${size}`)).toBeTrue();
          expect(trailingSlot.classList.contains(`btn-${color}`)).toBeTrue();
          expect(trailingSlot.classList.contains(`btn-${size}`)).toBeTrue();
        });
      });
    });
  });

  it('toggles selected class on inner container when selected changes', async () => {
    const {splitButton} = await setupTest();
    const container = splitButton.shadowRoot!.querySelector(
      '[part="split-btn"]',
    )!;

    expect(
      container.classList.contains(SPLIT_BUTTON_CLASSES.splitButtonSelected),
    ).toBeFalse();

    splitButton.selected = true;
    await env.waitForStability();

    expect(
      container.classList.contains(SPLIT_BUTTON_CLASSES.splitButtonSelected),
    ).toBeTrue();
  });

  it('syncs selected state when trailing button popover opens and closes', async () => {
    const {splitButton} = await setupTest(html`
      <md-gb-split-button>
        <button slot="leading">Action</button>
        <button
          slot="trailing"
          aria-label="More actions"
          popovertarget="test-menu"></button>
        <md-gb-menu id="test-menu">
          <md-gb-menu-item>Option 1</md-gb-menu-item>
        </md-gb-menu>
      </md-gb-split-button>
    `);

    const trailingBtn = splitButton.querySelector(
      'button[slot="trailing"]',
    ) as HTMLButtonElement;
    const menu = splitButton.querySelector('#test-menu') as HTMLElement;

    expect(splitButton.selected).toBeFalse();
    const openToggle = new Promise<void>((resolve) => {
      menu.addEventListener('toggle', () => resolve(), {once: true});
    });
    trailingBtn.click();
    await openToggle;
    await env.waitForStability();
    expect(splitButton.selected).toBeTrue();

    const closeToggle = new Promise<void>((resolve) => {
      menu.addEventListener('toggle', () => resolve(), {once: true});
    });
    trailingBtn.click();
    await closeToggle;
    await env.waitForStability();
    expect(splitButton.selected).toBeFalse();
  });

  it('cleans up popover toggle listener on disconnect', async () => {
    const {root, splitButton} = await setupTest(html`
      <md-gb-split-button>
        <button slot="leading">Action</button>
        <button
          slot="trailing"
          aria-label="More actions"
          popovertarget="external-popover"></button>
      </md-gb-split-button>
      <div id="external-popover" popover>Popover</div>
    `);

    const popover = root.querySelector('#external-popover') as HTMLElement;
    splitButton.remove();
    await env.waitForStability();

    const toggleFired = new Promise<void>((resolve) => {
      popover.addEventListener('toggle', () => resolve(), {once: true});
    });
    popover.showPopover();
    await toggleFired;
    await env.waitForStability();
    expect(splitButton.selected).toBeFalse();
  });
});
