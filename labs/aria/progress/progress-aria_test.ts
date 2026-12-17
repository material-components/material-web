/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

// import 'jasmine'; (google3-only)

import {
  hasState,
  toggleState,
  type WithCustomStateSet,
} from '../../behaviors/custom-state-set.js';
import {
  internals,
  type WithElementInternals,
} from '../../behaviors/element-internals.js';
import {AriaProgress} from './progress-aria.js';

class TestVanillaProgressElement
  extends HTMLElement
  implements WithElementInternals, WithCustomStateSet
{
  readonly [internals] = this.attachInternals();
  readonly progress = new AriaProgress(this);

  [hasState](state: string): boolean {
    return this[internals].states.has(state);
  }

  [toggleState](state: string, isActive: boolean): void {
    if (isActive) {
      this[internals].states.add(state);
    } else {
      this[internals].states.delete(state);
    }
  }
}

customElements.define(
  'test-vanilla-aria-progress',
  TestVanillaProgressElement,
);

describe('AriaProgress', () => {
  it('sets role="progressbar", unsets ARIA values, and matches :state(indeterminate) by default', () => {
    const el = document.createElement(
      'test-vanilla-aria-progress',
    ) as TestVanillaProgressElement;

    expect(el[internals].role).toBe('progressbar');
    expect(el[internals].ariaValueMin).toBeNull();
    expect(el[internals].ariaValueMax).toBeNull();
    expect(el[internals].ariaValueNow).toBeNull();
    expect(el.matches(':state(indeterminate)')).toBeTrue();
    expect(el.progress.state).toEqual({
      indeterminate: true,
      min: null,
      max: null,
      value: null,
      fraction: null,
    });
  });

  it('sets ARIA properties, fraction, and clears :state(indeterminate) when determinate', () => {
    const el = document.createElement(
      'test-vanilla-aria-progress',
    ) as TestVanillaProgressElement;

    el.progress.update({value: 3, min: 1, max: 10});
    expect(el[internals].ariaValueMin).toBe('1');
    expect(el[internals].ariaValueMax).toBe('10');
    expect(el[internals].ariaValueNow).toBe('3');
    expect(el.matches(':state(indeterminate)')).toBeFalse();
    expect(el.progress.state).toEqual({
      indeterminate: false,
      min: 1,
      max: 10,
      value: 3,
      fraction: 2 / 9,
    });

    el.progress.update({value: 0});
    expect(el[internals].ariaValueNow).toBe('0');
    expect(el.matches(':state(indeterminate)')).toBeFalse();
    expect(el.progress.state.fraction).toBe(0);
  });

  it('clamps ariaValueNow to [min, max] and updates when min or max change', () => {
    const el = document.createElement(
      'test-vanilla-aria-progress',
    ) as TestVanillaProgressElement;

    el.progress.update({value: 20, max: 10});
    expect(el[internals].ariaValueNow).toBe('10');
    expect(el.progress.state.fraction).toBe(1);

    el.progress.update({value: 5, min: 10, max: 100});
    expect(el[internals].ariaValueNow).toBe('10');
    expect(el.progress.state.fraction).toBe(0);

    el.progress.update({value: 50, min: 0, max: 20});
    expect(el[internals].ariaValueNow).toBe('20');

    el.progress.update({value: 50, min: 60, max: 100});
    expect(el[internals].ariaValueNow).toBe('60');
  });

  it('raises max to min when max < min', () => {
    const el = document.createElement(
      'test-vanilla-aria-progress',
    ) as TestVanillaProgressElement;

    el.progress.update({value: 5, min: 10, max: 2});
    expect(el[internals].ariaValueMin).toBe('10');
    expect(el[internals].ariaValueMax).toBe('10');
    expect(el[internals].ariaValueNow).toBe('10');
    expect(el.progress.state).toEqual({
      indeterminate: false,
      min: 10,
      max: 10,
      value: 10,
      fraction: 0,
    });
  });

  it('clears ariaValueNow and restores :state(indeterminate) for null or non-finite inputs', () => {
    const el = document.createElement(
      'test-vanilla-aria-progress',
    ) as TestVanillaProgressElement;

    el.progress.update({value: 50});
    expect(el.matches(':state(indeterminate)')).toBeFalse();

    el.progress.update({value: null});
    expect(el[internals].ariaValueNow).toBeNull();
    expect(el.matches(':state(indeterminate)')).toBeTrue();
    expect(el.progress.state.indeterminate).toBeTrue();

    el.progress.update({value: Number.NaN});
    expect(el[internals].ariaValueNow).toBeNull();
    expect(el.matches(':state(indeterminate)')).toBeTrue();
    expect(el.progress.state.indeterminate).toBeTrue();

    el.progress.update({value: 50, min: Number.NaN});
    expect(el[internals].ariaValueMin).toBeNull();
    expect(el[internals].ariaValueMax).toBeNull();
    expect(el[internals].ariaValueNow).toBeNull();
    expect(el.matches(':state(indeterminate)')).toBeTrue();
    expect(el.progress.state).toEqual({
      indeterminate: true,
      min: null,
      max: null,
      value: null,
      fraction: null,
    });

    el.progress.update({value: 50, max: Number.POSITIVE_INFINITY});
    expect(el[internals].ariaValueMin).toBeNull();
    expect(el[internals].ariaValueMax).toBeNull();
    expect(el[internals].ariaValueNow).toBeNull();
    expect(el.matches(':state(indeterminate)')).toBeTrue();
    expect(el.progress.state).toEqual({
      indeterminate: true,
      min: null,
      max: null,
      value: null,
      fraction: null,
    });
  });
});
