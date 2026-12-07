/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {css, CSSResultOrNative} from 'lit';
import {AriaFieldsetElement} from '../../../aria/menu/fieldset.js';

/**
 * A Material Design menu group component.
 *
 * @slot - Used to display the menu group's items.
 */
export class MenuGroupElement extends AriaFieldsetElement {
  /** @nocollapse */
  static override styles: CSSResultOrNative[] = [
    css`
      :host {
        display: contents;
      }
    `,
  ];
}
