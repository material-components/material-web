/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {LitElement, css, html} from 'lit';
import {property} from 'lit/decorators.js';
import {StyleInfo, styleMap} from 'lit/directives/style-map.js';
import {mixinCustomStateSet} from '../../behaviors/custom-state-set.js';
import {mixinElementInternals} from '../../behaviors/element-internals.js';
import {AriaProgressController} from './progress-controller.js';

const baseClass = mixinCustomStateSet(mixinElementInternals(LitElement));

/**
 * An ARIA progress element.
 *
 * NOTE: The `--progress-*` CSS properties described below are outputs, managed
 * by the component itself, that inherit into slotted content. They can be used
 * to style slotted content with `var(...)`, but should not be set externally.
 *
 * Server-side rendering (SSR) is not supported.
 *
 * @cssstate indeterminate - True when the progress has no `value`.
 * @slot - Replaces the default content of this component.
 * @cssprop --progress-value - The current value, clamped to
 *     [`--progress-min`, `--progress-max`].
 * @cssprop --progress-min - The minimum value.
 * @cssprop --progress-max - The maximum value, or `--progress-min` if `max` is
 *     less than `min`.
 * @cssprop --progress - The current position, from 0 to 1, or `indeterminate`.
 */
export class AriaProgressElement extends baseClass {
  /** @nocollapse */
  static override styles = css`
    @keyframes --_indeterminate {
      from {
        inset-inline-start: 0%;
      }
      to {
        inset-inline-start: 80%;
      }
    }

    :host {
      display: inline-flex;
      position: relative;
      block-size: 1em;
      inline-size: 10em;
      vertical-align: -0.2em;
      overflow: hidden;
    }

    slot {
      /* Defaults until overridden by inline styles; --progress-value is
         not set inline when indeterminate. */
      --progress-value: 0;
      --progress-min: 0;
      --progress-max: 100;
      --progress: indeterminate;

      :host(:not(:state(indeterminate))) & {
        --progress: progress(
          var(--progress-value),
          var(--progress-min),
          var(--progress-max)
        );
      }
    }

    #track,
    #bar {
      display: block;
      position: absolute;

      inset: 0.25em 0;
      border-radius: 50cqmin;
    }

    #track {
      border: 1px solid currentColor;
    }

    #bar {
      forced-color-adjust: preserve-parent-color;
      background: currentColor;

      :host(:state(indeterminate)) & {
        inset-inline: unset;
        inline-size: 20%;
        animation: --_indeterminate 2s ease-in-out infinite alternate;
      }

      :host(:not(:state(indeterminate))) & {
        inline-size: calc(100% * var(--progress));
      }
    }
  `;

  /**
   * The current value, or `null` if indeterminate. Clamped to [`min`, `max`]
   * when used.
   */
  @property({type: Number, reflect: true, useDefault: true})
  value: number | null = null;

  /** The minimum value. */
  @property({type: Number, reflect: true, useDefault: true})
  min = 0;

  /** The maximum value. Treated as `min` when less than `min`. */
  @property({type: Number, reflect: true, useDefault: true})
  max = 100;

  private readonly progress = new AriaProgressController(this, () => ({
    value: this.value,
    min: this.min,
    max: this.max,
  }));

  /**
   * Returns a `StyleInfo` containing computed `--progress-*` properties to be
   * applied to this element's `<slot>`.
   */
  protected getProgressStyles(): StyleInfo {
    const {indeterminate, min, max, value} = this.progress.state;
    const styles: StyleInfo = {};
    if (min !== null) {
      styles['--progress-min'] = String(min);
    }
    if (max !== null) {
      styles['--progress-max'] = String(max);
    }
    if (!indeterminate) {
      styles['--progress-value'] = String(value);
    }
    return styles;
  }

  protected override render() {
    return html`
      <slot style="${styleMap(this.getProgressStyles())}">
        <div id="track"></div>
        <div id="bar"></div>
      </slot>
    `;
  }
}
