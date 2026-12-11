/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {css, CSSResultOrNative, html} from 'lit';
import {property} from 'lit/decorators.js';
import {AriaMenulistElement} from '../../../aria/menu/menulist.js';

import menuStyles from './menu.css' with {type: 'css'}; // github-only
// import {styles as menuStyles} from './menu.cssresult.js'; // google3-only

import {menu, MENU_COLORS, type MenuColor} from './menu.js';

/**
 * A Material Design menu component.
 *
 * @slot - Used to display the menu's items.
 * @csspart menu - The menu's root element.
 * @cssprop --container-color
 * @cssprop --container-elevation
 * @cssprop --container-shape
 * @cssprop --gap
 * @cssprop --group-padding
 * @cssprop --group-shape
 * @cssprop --section-label-text-color
 */
export class MenuElement extends AriaMenulistElement {
  /** @nocollapse */
  static override styles: CSSResultOrNative[] = [menuStyles, css``];

  @property() color: MenuColor = MENU_COLORS.standard;

  override render() {
    return html`<div part="menu" class="${menu({color: this.color})} menu-host">
      <slot></slot>
    </div>`;
  }
}
