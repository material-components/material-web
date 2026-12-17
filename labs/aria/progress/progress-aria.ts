/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  toggleState,
  type WithCustomStateSet,
} from '../../behaviors/custom-state-set.js';
import {
  internals,
  type WithElementInternals,
} from '../../behaviors/element-internals.js';

/**
 * Input values used to compute a progressbar's ARIA state.
 */
export interface ProgressStateInput {
  /** Current value, or `null`/`undefined` when indeterminate. */
  value?: number | null;
  /** Minimum value, defaults to `0`. */
  min?: number;
  /** Maximum value, defaults to `100`. Treated as `min` when less than `min`. */
  max?: number;
}

/**
 * Normalized progressbar state derived from `ProgressStateInput`.
 */
export interface ProgressState {
  readonly indeterminate: boolean;
  /** Minimum value, or `null` when indeterminate. */
  readonly min: number | null;
  /** Maximum value, or `null` when indeterminate. */
  readonly max: number | null;
  /** Current value clamped to `[min, max]`, or `null` when indeterminate. */
  readonly value: number | null;
  /** Normalized position in `[0, 1]`, or `null` when indeterminate. */
  readonly fraction: number | null;
}

/**
 * Host contract required by `AriaProgress`.
 */
export type AriaProgressTarget = WithElementInternals & WithCustomStateSet;

/**
 * A framework-agnostic ARIA progress pattern implementation.
 *
 * Projects `role="progressbar"`, `aria-value*`, and `:state(indeterminate)`
 * onto an `ElementInternals`-backed host via `WithElementInternals` and
 * `WithCustomStateSet`.
 */
export class AriaProgress {
  private internalState: ProgressState;

  constructor(private readonly target: AriaProgressTarget) {
    target[internals].role = 'progressbar';
    this.internalState = this.update({});
  }

  /** The current progress behavior state. */
  get state(): ProgressState {
    return this.internalState;
  }

  /** Updates the progress state and projects it onto `target`. */
  update(input: ProgressStateInput = {}): ProgressState {
    const rawMin = input.min ?? 0;
    const rawMax = input.max ?? 100;
    const rawValue = input.value ?? null;
    const indeterminate =
      rawValue === null ||
      !Number.isFinite(rawValue) ||
      !Number.isFinite(rawMin) ||
      !Number.isFinite(rawMax);

    let state: ProgressState;
    if (indeterminate) {
      state = {
        indeterminate: true,
        min: null,
        max: null,
        value: null,
        fraction: null,
      };
      this.target[internals].ariaValueMin = null;
      this.target[internals].ariaValueMax = null;
      this.target[internals].ariaValueNow = null;
    } else {
      const min = rawMin;
      const max = Math.max(min, rawMax);
      const value = Math.max(min, Math.min(max, rawValue));
      const range = max - min;
      const fraction = range === 0 ? 0 : (value - min) / range;
      state = {indeterminate: false, min, max, value, fraction};
      this.target[internals].ariaValueMin = String(min);
      this.target[internals].ariaValueMax = String(max);
      this.target[internals].ariaValueNow = String(value);
    }
    this.target[toggleState]('indeterminate', indeterminate);

    return (this.internalState = state);
  }
}
