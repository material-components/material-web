/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {type ReactiveController, type ReactiveControllerHost} from 'lit';
import {type WithCustomStateSet} from '../../behaviors/custom-state-set.js';
import {type WithElementInternals} from '../../behaviors/element-internals.js';
import {
  AriaProgress,
  type ProgressState,
  type ProgressStateInput,
} from './progress-aria.js';

export {type ProgressState, type ProgressStateInput} from './progress-aria.js';

/**
 * Host contract required by `AriaProgressController`.
 */
export interface AriaProgressHost
  extends ReactiveControllerHost,
    WithElementInternals,
    WithCustomStateSet {}

/**
 * Reactive controller that manages `role="progressbar"`, `aria-value*`, and
 * `:state(indeterminate)` on its host element via `ElementInternals`.
 *
 * Omit `getInput` for always-indeterminate progress indicators.
 */
export class AriaProgressController implements ReactiveController {
  private readonly progress: AriaProgress;

  constructor(
    host: AriaProgressHost,
    private readonly getInput: () => ProgressStateInput = () => ({}),
  ) {
    host.addController(this);
    this.progress = new AriaProgress(host);
  }

  /** The most recently computed progress state. */
  get state(): ProgressState {
    return this.progress.state;
  }

  hostUpdate(): void {
    this.progress.update(this.getInput());
  }
}
