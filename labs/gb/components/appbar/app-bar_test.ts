/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

// import 'jasmine'; (google3-only)

import './md-gb-app-bar.js';

import {html, nothing, type TemplateResult} from 'lit';
import {Environment} from '../../../../testing/environment.js';
import {adoptStyles} from '../../styles/adopt-styles.js';
import {
  APP_BAR_CLASSES,
  appBarClasses,
  type AppBarClassesState,
  type AppBarSize,
} from './app-bar.js';
import {type AppBarElement} from './app-bar-element.js';

import m3Styles from '../../styles/m3.css' with {type: 'css'}; // github-only
// import {styles as m3Styles} from '../../styles/m3.cssresult.js'; // google3-only
import appBarStyles from './app-bar.css' with {type: 'css'}; // github-only
// import {styles as appBarStyles} from './app-bar.cssresult.js'; // google3-only

describe('<md-gb-app-bar>', () => {
  const env = new Environment();

  beforeAll(() => {
    adoptStyles(document, [m3Styles, appBarStyles]);
  });

  async function flushAppBar(element: AppBarElement) {
    await env.waitForStability();
    await element.updateComplete;
    for (const animation of element.shadowRoot?.getAnimations() ?? []) {
      animation.finish();
    }
  }

  async function setupAppBar(template: TemplateResult) {
    const root = env.render(template);
    const element = root.querySelector<AppBarElement>('md-gb-app-bar')!;
    await flushAppBar(element);
    const container =
      element.shadowRoot!.querySelector<HTMLElement>('.app-bar')!;
    return {root, element, container};
  }

  describe('small size with subtitle', () => {
    it('renders slotted subtitle visibly inside .app-bar-title-wrapper', async () => {
      const {element} = await setupAppBar(html`
        <md-gb-app-bar size="sm">
          Title
          <span slot="subtitle">Compact subtitle</span>
        </md-gb-app-bar>
      `);
      const slottedSubtitle = element.querySelector('[slot="subtitle"]')!;
      const titleWrapper = element.shadowRoot!.querySelector(
        '.app-bar-title-wrapper',
      );
      const subtitleContainer =
        titleWrapper?.querySelector<HTMLElement>('.app-bar-subtitle') ?? null;
      const subtitleSlot =
        subtitleContainer?.querySelector<HTMLSlotElement>(
          'slot[name="subtitle"]',
        ) ?? null;

      expect(subtitleContainer).not.toBeNull();
      expect(getComputedStyle(subtitleContainer!).display).not.toBe('none');
      expect(subtitleSlot?.assignedNodes({flatten: true})).toContain(
        slottedSubtitle,
      );
    });

    it('applies .app-bar-with-subtitle when subtitle is slotted', async () => {
      const {container} = await setupAppBar(html`
        <md-gb-app-bar size="sm">
          Title
          <span slot="subtitle">Compact subtitle</span>
        </md-gb-app-bar>
      `);

      expect(container.classList.contains(APP_BAR_CLASSES.appBarSm)).toBeTrue();
      expect(
        container.classList.contains(APP_BAR_CLASSES.appBarWithSubtitle),
      ).toBeTrue();
    });

    it('preserves 64px minHeight and rendered height when subtitle is slotted', async () => {
      const {container} = await setupAppBar(html`
        <md-gb-app-bar size="sm">
          Title
          <span slot="subtitle">Compact subtitle</span>
        </md-gb-app-bar>
      `);

      expect(getComputedStyle(container).minHeight).toBe('64px');
      expect(Math.round(container.getBoundingClientRect().height)).toBe(64);
    });
  });

  describe('small size without subtitle', () => {
    it('hides .app-bar-subtitle when no subtitle is slotted', async () => {
      const {element} = await setupAppBar(html`
        <md-gb-app-bar size="sm">Title</md-gb-app-bar>
      `);
      const subtitleContainer =
        element.shadowRoot!.querySelector<HTMLElement>('.app-bar-subtitle');

      expect(subtitleContainer).not.toBeNull();
      expect(getComputedStyle(subtitleContainer!).display).toBe('none');
    });

    it('omits .app-bar-with-subtitle when no subtitle is slotted', async () => {
      const {container} = await setupAppBar(html`
        <md-gb-app-bar size="sm">Title</md-gb-app-bar>
      `);

      expect(container.classList.contains(APP_BAR_CLASSES.appBarSm)).toBeTrue();
      expect(
        container.classList.contains(APP_BAR_CLASSES.appBarWithSubtitle),
      ).toBeFalse();
    });

    it('preserves 64px minHeight and rendered height without subtitle', async () => {
      const {container} = await setupAppBar(html`
        <md-gb-app-bar size="sm">Title</md-gb-app-bar>
      `);

      expect(getComputedStyle(container).minHeight).toBe('64px');
      expect(Math.round(container.getBoundingClientRect().height)).toBe(64);
    });
  });

  describe('dynamic subtitle mutations on small size', () => {
    it('shows subtitle and applies .app-bar-with-subtitle while keeping 64px height when subtitle is added', async () => {
      const {element} = await setupAppBar(html`
        <md-gb-app-bar size="sm">Title</md-gb-app-bar>
      `);
      const subtitle = document.createElement('span');
      subtitle.slot = 'subtitle';
      subtitle.textContent = 'Added subtitle';

      element.appendChild(subtitle);
      await flushAppBar(element);

      const container =
        element.shadowRoot!.querySelector<HTMLElement>('.app-bar')!;
      const subtitleContainer =
        element.shadowRoot!.querySelector<HTMLElement>('.app-bar-subtitle');

      expect(subtitleContainer).not.toBeNull();
      expect(getComputedStyle(subtitleContainer!).display).not.toBe('none');
      expect(
        container.classList.contains(APP_BAR_CLASSES.appBarWithSubtitle),
      ).toBeTrue();
      expect(getComputedStyle(container).minHeight).toBe('64px');
      expect(Math.round(container.getBoundingClientRect().height)).toBe(64);
    });

    it('hides subtitle and removes .app-bar-with-subtitle while keeping 64px height when subtitle is removed', async () => {
      const {element} = await setupAppBar(html`
        <md-gb-app-bar size="sm">
          Title
          <span slot="subtitle">Removable subtitle</span>
        </md-gb-app-bar>
      `);
      const subtitle = element.querySelector('[slot="subtitle"]')!;

      subtitle.remove();
      await flushAppBar(element);

      const container =
        element.shadowRoot!.querySelector<HTMLElement>('.app-bar')!;
      const subtitleContainer =
        element.shadowRoot!.querySelector<HTMLElement>('.app-bar-subtitle');

      expect(subtitleContainer).not.toBeNull();
      expect(getComputedStyle(subtitleContainer!).display).toBe('none');
      expect(
        container.classList.contains(APP_BAR_CLASSES.appBarWithSubtitle),
      ).toBeFalse();
      expect(getComputedStyle(container).minHeight).toBe('64px');
      expect(Math.round(container.getBoundingClientRect().height)).toBe(64);
    });
  });

  describe('medium and large size heights', () => {
    const sizeHeightCases: ReadonlyArray<{
      size: AppBarSize;
      subtitle: string | null;
      expectedMinHeight: string;
    }> = [
      {size: 'md', subtitle: null, expectedMinHeight: '112px'},
      {size: 'md', subtitle: 'Medium subtitle', expectedMinHeight: '136px'},
      {size: 'lg', subtitle: null, expectedMinHeight: '120px'},
      {size: 'lg', subtitle: 'Large subtitle', expectedMinHeight: '152px'},
    ];

    for (const {size, subtitle, expectedMinHeight} of sizeHeightCases) {
      const label = subtitle ? 'with subtitle' : 'without subtitle';
      it(`computes ${expectedMinHeight} minHeight on size="${size}" ${label}`, async () => {
        const {container} = await setupAppBar(html`
          <md-gb-app-bar size=${size}>
            Title
            ${subtitle ? html`<span slot="subtitle">${subtitle}</span>` : nothing}
          </md-gb-app-bar>
        `);

        expect(
          container.classList.contains(APP_BAR_CLASSES.appBarWithSubtitle),
        ).toBe(subtitle !== null);
        expect(getComputedStyle(container).minHeight).toBe(expectedMinHeight);
      });
    }
  });

  describe('variant switching', () => {
    it('omits .app-bar-with-subtitle when switching to search variant', async () => {
      const {element} = await setupAppBar(html`
        <md-gb-app-bar size="sm">
          Title
          <span slot="subtitle">Subtitle</span>
        </md-gb-app-bar>
      `);

      element.variant = 'search';
      await flushAppBar(element);
      const container =
        element.shadowRoot!.querySelector<HTMLElement>('.app-bar')!;

      expect(
        container.classList.contains(APP_BAR_CLASSES.appBarSearch),
      ).toBeTrue();
      expect(
        container.classList.contains(APP_BAR_CLASSES.appBarWithSubtitle),
      ).toBeFalse();
    });

    it('clears stale subtitle state when subtitle is removed during search variant before returning to standard', async () => {
      const {element} = await setupAppBar(html`
        <md-gb-app-bar size="sm">
          Title
          <span slot="subtitle">Subtitle</span>
        </md-gb-app-bar>
      `);

      element.variant = 'search';
      await flushAppBar(element);
      element.querySelector('[slot="subtitle"]')!.remove();
      element.variant = 'standard';
      await flushAppBar(element);
      const container =
        element.shadowRoot!.querySelector<HTMLElement>('.app-bar')!;
      const subtitleContainer =
        element.shadowRoot!.querySelector<HTMLElement>('.app-bar-subtitle');

      expect(
        container.classList.contains(APP_BAR_CLASSES.appBarWithSubtitle),
      ).toBeFalse();
      expect(subtitleContainer).not.toBeNull();
      expect(getComputedStyle(subtitleContainer!).display).toBe('none');
    });

    it('restores subtitle visibility when returning to standard variant with subtitle still slotted', async () => {
      const {element} = await setupAppBar(html`
        <md-gb-app-bar size="sm">
          Title
          <span slot="subtitle">Persistent subtitle</span>
        </md-gb-app-bar>
      `);

      element.variant = 'search';
      await flushAppBar(element);
      element.variant = 'standard';
      await flushAppBar(element);
      const container =
        element.shadowRoot!.querySelector<HTMLElement>('.app-bar')!;
      const subtitleContainer =
        element.shadowRoot!.querySelector<HTMLElement>('.app-bar-subtitle');

      expect(
        container.classList.contains(APP_BAR_CLASSES.appBarWithSubtitle),
      ).toBeTrue();
      expect(subtitleContainer).not.toBeNull();
      expect(getComputedStyle(subtitleContainer!).display).not.toBe('none');
      expect(getComputedStyle(container).minHeight).toBe('64px');
    });
  });

  describe('light DOM utility classes', () => {
    const lightDomCases: ReadonlyArray<{
      sizeClass: string;
      twoRow: boolean;
      expectedMinHeight: string;
    }> = [
      {
        sizeClass: APP_BAR_CLASSES.appBarSm,
        twoRow: false,
        expectedMinHeight: '64px',
      },
      {
        sizeClass: APP_BAR_CLASSES.appBarMd,
        twoRow: true,
        expectedMinHeight: '136px',
      },
      {
        sizeClass: APP_BAR_CLASSES.appBarLg,
        twoRow: true,
        expectedMinHeight: '152px',
      },
    ];

    for (const {sizeClass, twoRow, expectedMinHeight} of lightDomCases) {
      it(`computes ${expectedMinHeight} minHeight for .app-bar.${sizeClass}.app-bar-with-subtitle`, async () => {
        const titleWrapper = html`
          <div class="app-bar-title-wrapper">
            <div class="app-bar-title">Title</div>
            <div class="app-bar-subtitle">Subtitle</div>
          </div>
        `;
        const root = env.render(html`
          <div class="app-bar ${sizeClass} app-bar-with-subtitle">
            ${twoRow
              ? html`<div class="app-bar-bottom-row">${titleWrapper}</div>`
              : titleWrapper}
          </div>
        `);
        await env.waitForStability();
        const bar = root.querySelector<HTMLElement>('.app-bar')!;

        expect(getComputedStyle(bar).minHeight).toBe(expectedMinHeight);
      });
    }
  });

  describe('appBarClasses()', () => {
    it('returns default small standard unscrolled classes when called with no arguments', () => {
      expect(appBarClasses()).toEqual({
        [APP_BAR_CLASSES.appBar]: true,
        [APP_BAR_CLASSES.appBarSm]: true,
        [APP_BAR_CLASSES.appBarMd]: false,
        [APP_BAR_CLASSES.appBarLg]: false,
        [APP_BAR_CLASSES.appBarWithSubtitle]: false,
        [APP_BAR_CLASSES.appBarSearch]: false,
        [APP_BAR_CLASSES.appBarScrolled]: false,
      });
    });

    const singleOptionCases: ReadonlyArray<{
      name: string;
      state: AppBarClassesState;
      expected: Record<string, boolean>;
    }> = [
      {
        name: 'maps medium size to .app-bar-md',
        state: {size: 'md'},
        expected: {
          [APP_BAR_CLASSES.appBarSm]: false,
          [APP_BAR_CLASSES.appBarMd]: true,
          [APP_BAR_CLASSES.appBarLg]: false,
        },
      },
      {
        name: 'maps large size to .app-bar-lg',
        state: {size: 'lg'},
        expected: {
          [APP_BAR_CLASSES.appBarSm]: false,
          [APP_BAR_CLASSES.appBarMd]: false,
          [APP_BAR_CLASSES.appBarLg]: true,
        },
      },
      {
        name: 'maps withSubtitle to .app-bar-with-subtitle',
        state: {size: 'sm', withSubtitle: true},
        expected: {
          [APP_BAR_CLASSES.appBarSm]: true,
          [APP_BAR_CLASSES.appBarWithSubtitle]: true,
        },
      },
      {
        name: 'maps search variant to .app-bar-search',
        state: {variant: 'search'},
        expected: {
          [APP_BAR_CLASSES.appBarSearch]: true,
        },
      },
      {
        name: 'maps scrolled state to .app-bar-scrolled',
        state: {scrolled: true},
        expected: {
          [APP_BAR_CLASSES.appBarScrolled]: true,
        },
      },
    ];

    for (const {name, state, expected} of singleOptionCases) {
      it(name, () => {
        expect(appBarClasses(state)).toEqual(jasmine.objectContaining(expected));
      });
    }

    it('maps combined size, subtitle, variant, and scrolled states', () => {
      expect(
        appBarClasses({
          size: 'lg',
          withSubtitle: true,
          variant: 'search',
          scrolled: true,
        }),
      ).toEqual({
        [APP_BAR_CLASSES.appBar]: true,
        [APP_BAR_CLASSES.appBarSm]: false,
        [APP_BAR_CLASSES.appBarMd]: false,
        [APP_BAR_CLASSES.appBarLg]: true,
        [APP_BAR_CLASSES.appBarWithSubtitle]: true,
        [APP_BAR_CLASSES.appBarSearch]: true,
        [APP_BAR_CLASSES.appBarScrolled]: true,
      });
    });
  });
});
