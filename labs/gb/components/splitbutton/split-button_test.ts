/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

// import 'jasmine'; (google3-only)
import {html} from 'lit';
import {Environment} from '../../../../testing/environment.js';
import {adoptStyles} from '../../styles/adopt-styles.js';
import {button} from '../button/button.js';
import buttonStyles from '../button/button.cssresult.js';
import {
  SPLIT_BUTTON_CLASSES,
  splitButton,
  splitButtonClasses,
} from './split-button.js';
import splitButtonStyles from './split-button.cssresult.js';

describe('SplitButton class API', () => {
  const env = new Environment();

  describe('class API styles', () => {
    beforeAll(() => {
      adoptStyles(document, [buttonStyles, splitButtonStyles]);
    });

    it('renders .split-btn as inline-flex', async () => {
      const root = env.render(html`
        <div style="display: block">
          <div class="${splitButton()}">
            <button class="${button({color: 'filled'})}">Action</button>
            <button
              class="${button({color: 'filled'})}"
              aria-label="More"></button>
          </div>
        </div>
      `);
      await env.waitForStability();

      const el = root.querySelector('.split-btn') as HTMLElement;
      expect(getComputedStyle(el).display).toBe('inline-flex');
    });
  });

  describe('constants', () => {
    it('defines expected class names', () => {
      expect(SPLIT_BUTTON_CLASSES.splitButton).toBe('split-btn');
      expect(SPLIT_BUTTON_CLASSES.splitButtonSelected).toBe(
        'split-btn-selected',
      );
    });
  });

  describe('splitButtonClasses()', () => {
    it('defaults to unselected', () => {
      const classes = splitButtonClasses();
      expect(classes[SPLIT_BUTTON_CLASSES.splitButton]).toBeTrue();
      expect(classes[SPLIT_BUTTON_CLASSES.splitButtonSelected]).toBeFalse();
    });

    it('applies selected class when selected is true', () => {
      const classes = splitButtonClasses({selected: true});
      expect(classes[SPLIT_BUTTON_CLASSES.splitButton]).toBeTrue();
      expect(classes[SPLIT_BUTTON_CLASSES.splitButtonSelected]).toBeTrue();
    });
  });

  describe('splitButton directive', () => {
    it('applies split-btn and split-btn-selected classes on host element', async () => {
      const root = env.render(html`
        <div id="unselected" class="${splitButton()}"></div>
        <div id="selected" class="${splitButton({selected: true})}"></div>
      `);
      await env.waitForStability();

      const unselected = root.querySelector('#unselected')!;
      const selected = root.querySelector('#selected')!;

      expect(unselected.classList.contains('split-btn')).toBeTrue();
      expect(unselected.classList.contains('split-btn-selected')).toBeFalse();
      expect(selected.classList.contains('split-btn')).toBeTrue();
      expect(selected.classList.contains('split-btn-selected')).toBeTrue();
    });
  });
});
