/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import '@material/web/labs/gb/components/checkbox/md-gb-checkbox.js';

import {
  labelStyles,
  type MaterialStoryInit,
} from './material-collection.js';
import {adoptStyles} from '@material/web/labs/gb/styles/adopt-styles.js';
import {css, html, nothing} from 'lit';

import {styles as m3Styles} from '@material/web/labs/gb/styles/m3.css' with {type: 'css'}; // github-only
// import {styles as m3Styles} from '@material/web/labs/gb/styles/m3.cssresult.js'; // google3-only

/** Knob types for checkbox stories. */
export interface StoryKnobs {
  label: string;
  checked: boolean;
  indeterminate: boolean;
  error: boolean;
  disabled: boolean;
}

adoptStyles(document, [
  m3Styles,
  css`
    :root {
      --md-icon-font: 'Material Symbols Outlined';
    }
  `,
]);

const playground: MaterialStoryInit<StoryKnobs> = {
  name: 'Playground',
  styles: [
    labelStyles,
    css`
      label {
        gap: 0;
        cursor: pointer;
      }

      label:has(md-gb-checkbox[disabled]) {
        cursor: default;
      }
    `,
  ],
  render(knobs) {
    return html`
      <label>
        <md-gb-checkbox
          data-playground
          .checked=${knobs.checked}
          .indeterminate=${knobs.indeterminate}
          .error=${knobs.error}
          ?disabled=${knobs.disabled}></md-gb-checkbox>
        ${knobs.label ? html`<span>${knobs.label}</span>` : nothing}
      </label>
    `;
  },
};

const withLabels: MaterialStoryInit<StoryKnobs> = {
  name: 'With labels',
  styles: [
    labelStyles,
    css`
      .label-examples {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      ol {
        all: unset;
        display: flex;
        flex-direction: column;
      }

      li {
        all: unset;
      }

      label {
        gap: 0;
        cursor: pointer;
      }

      label:has(md-gb-checkbox[disabled]),
      .for-label-row:has(md-gb-checkbox[disabled]) label {
        cursor: default;
      }

      .for-label-row {
        display: inline-flex;
        align-items: center;
      }
    `,
  ],
  render(knobs) {
    return html`
      <div class="label-examples">
        <ol aria-label="Wrapping labels">
          <li>
            <label>
              <md-gb-checkbox ?disabled=${knobs.disabled}></md-gb-checkbox>
              <span>Unchecked (wrapping label)</span>
            </label>
          </li>
          <li>
            <label>
              <md-gb-checkbox
                checked
                ?disabled=${knobs.disabled}></md-gb-checkbox>
              <span>Checked (wrapping label)</span>
            </label>
          </li>
          <li>
            <label>
              <md-gb-checkbox
                indeterminate
                ?disabled=${knobs.disabled}></md-gb-checkbox>
              <span>Indeterminate (wrapping label)</span>
            </label>
          </li>
          <li>
            <label>
              <md-gb-checkbox disabled></md-gb-checkbox>
              <span>Disabled (wrapping label)</span>
            </label>
          </li>
        </ol>
        <div class="for-label-row">
          <md-gb-checkbox
            id="checkbox-label-for"
            ?disabled=${knobs.disabled}></md-gb-checkbox>
          <label for="checkbox-label-for">Associated via label[for]</label>
        </div>
      </div>
    `;
  },
};

/** Checkbox stories. */
export const stories = [playground, withLabels];
