/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

// import 'jasmine'; (google3-only)
import './md-gb-button.js';

import {html} from 'lit';
import {Environment} from '../../../../testing/environment.js';
import {adoptStyles} from '../../styles/adopt-styles.js';
import buttonStyles from './button.cssresult.js';

const SIZE_GAPS = [
  {size: 'xs', gap: '4px'},
  {size: 'sm', gap: '8px'},
  {size: 'md', gap: '8px'},
  {size: 'lg', gap: '12px'},
  {size: 'xl', gap: '16px'},
] as const;

describe('button styles', () => {
  const env = new Environment();

  describe('class API', () => {
    let previousStyleSheets: readonly CSSStyleSheet[] = [];

    beforeAll(() => {
      previousStyleSheets = [...document.adoptedStyleSheets];
      adoptStyles(document, [buttonStyles]);
    });

    afterAll(() => {
      document.adoptedStyleSheets = [...previousStyleSheets];
    });

    for (const {size, gap} of SIZE_GAPS) {
      it(`resolves gap to ${gap} on .btn.btn-${size}`, async () => {
        const root = env.render(
          html`<button class="btn btn-${size}">Label</button>`,
        );
        await env.waitForStability();

        const btn = root.querySelector('button')!;
        expect(getComputedStyle(btn).gap).toBe(gap);
      });
    }
  });

  describe('<md-gb-button>', () => {
    it('resolves gap to 8px for default size', async () => {
      const root = env.render(html`<md-gb-button>Default</md-gb-button>`);
      await env.waitForStability();

      const inner = root
        .querySelector('md-gb-button')!
        .shadowRoot!.querySelector('[part="btn"]')!;
      expect(getComputedStyle(inner).gap).toBe('8px');
    });

    for (const {size, gap} of SIZE_GAPS) {
      it(`resolves gap to ${gap} for size="${size}"`, async () => {
        const root = env.render(
          html`<md-gb-button size=${size}>Label</md-gb-button>`,
        );
        await env.waitForStability();

        const inner = root
          .querySelector('md-gb-button')!
          .shadowRoot!.querySelector('[part="btn"]')!;
        expect(getComputedStyle(inner).gap).toBe(gap);
      });
    }
  });
});
