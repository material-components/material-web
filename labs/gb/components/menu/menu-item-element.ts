/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {css, CSSResultOrNative, html, nothing} from 'lit';
import {AriaMenuitemElement} from '../../../aria/menu/menuitem.js';
import {adoptStyles} from '../../styles/adopt-styles.js';
import {hasSlotted} from '../shared/has-slotted.js';

import iconStyles from '../../styles/icon/md-icon.css' with {type: 'css'}; // github-only
// import iconStyles from '../../styles/icon/md-icon.cssresult.js'; // google3-only
import focusRingStyles from '../focus/focus-ring.css' with {type: 'css'}; // github-only
// import focusRingStyles from '../focus/focus-ring.cssresult.js'; // google3-only
import rippleStyles from '../ripple/ripple.css' with {type: 'css'}; // github-only
// import rippleStyles from '../ripple/ripple.cssresult.js'; // google3-only
import menuStyles from './menu.css' with {type: 'css'}; // github-only
// import {styles as menuStyles} from './menu.cssresult.js'; // google3-only

import {menuItem} from './menu.js';

/**
 * A Material Design menu item component.
 *
 * @slot - Used to display the item's primary label.
 * @slot leading - Used to display icons and content before the item's main content.
 * @slot supporting-text - Used to display supporting text below the main label.
 * @slot trailing-text - Used to display metadata or text after the item's main content.
 * @slot trailing - Used to display icons and content after the item's main content.
 * @fires {Event} checked - Fired when a checkable menu item is checked or unchecked.
 * @csspart menu-item - The menu item's root element.
 * @cssprop --between-space
 * @cssprop --bottom-space
 * @cssprop --container-color
 * @cssprop --height
 * @cssprop --inner-corner-corner-size
 * @cssprop --label-text-color
 * @cssprop --label-text
 * @cssprop --label-text-axes
 * @cssprop --label-text-tracking
 * @cssprop --leading-icon-color
 * @cssprop --leading-icon-size
 * @cssprop --leading-space
 * @cssprop --shape
 * @cssprop --supporting-text-color
 * @cssprop --supporting-text
 * @cssprop --supporting-text-axes
 * @cssprop --supporting-text-tracking
 * @cssprop --top-space
 * @cssprop --trailing-icon-color
 * @cssprop --trailing-icon-size
 * @cssprop --trailing-space
 * @cssprop --trailing-supporting-text
 * @cssprop --trailing-supporting-text-axes
 * @cssprop --trailing-supporting-text-color
 * @cssprop --trailing-supporting-text-tracking
 */
export class MenuItemElement extends AriaMenuitemElement {
  /** @nocollapse */
  static override styles: CSSResultOrNative[] = [
    iconStyles,
    focusRingStyles,
    rippleStyles,
    menuStyles,
    css`
      :host {
        display: flex;
        outline: none;
      }
      .menu-item {
        flex: 1;
      }
      :is(.menu-item-leading, .menu-item-trailing):not(
        :has(.has-slotted, .md-icon)
      ) {
        display: none;
      }
      slot:not(.has-slotted) {
        display: contents;
      }
    `,
  ];

  override connectedCallback() {
    super.connectedCallback();
    // Adopt iconStyles onto ownerDocument so `@property --md-icon-*` rules
    // register globally; browsers ignore `@property` inside shadow roots.
    adoptStyles(this, iconStyles);
  }

  protected override updateUsedValues() {
    super.updateUsedValues();
    this.requestUpdate();
  }

  override render() {
    const checked = Boolean(this.usedChecked);
    const disabled = this.usedDisabled;
    return html`<div
      part="menu-item"
      class="${menuItem({
        checked,
        disabled,
      })} ripple-host focus-ring-host">
      ${this.renderContent(checked)}
    </div>`;
  }

  private renderContent(checked: boolean) {
    return html`
      <span class="menu-item-leading">
        <slot name="leading" ${hasSlotted()}>
          ${
            checked
              ? html`<span class="md-icon" aria-hidden="true">check</span>`
              : nothing
          }
        </slot>
      </span>
      <span class="menu-item-content">
        <slot></slot>
        <slot name="supporting-text" class="menu-item-supporting-text"></slot>
      </span>
      <span class="menu-item-trailing">
        <slot
          name="trailing-text"
          class="menu-item-trailing-text"
          ${hasSlotted()}></slot>
        <slot name="trailing" ${hasSlotted()}></slot>
      </span>
    `;
  }
}
