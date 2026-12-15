/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

// import 'jasmine'; (google3-only)

import {LitElement, html} from 'lit';
import {customElement, property} from 'lit/decorators.js';

import {Environment} from '../../../testing/environment.js';
import {mixinCustomStateSet} from '../../behaviors/custom-state-set.js';
import {
  internals,
  mixinElementInternals,
} from '../../behaviors/element-internals.js';
import {AriaProgressController} from './progress-controller.js';

const baseClass = mixinCustomStateSet(mixinElementInternals(LitElement));

@customElement('test-aria-progress-host')
class TestAriaProgressHost extends baseClass {
  @property({type: Number}) value: number | null = null;
  @property({type: Number}) min = 0;
  @property({type: Number}) max = 100;

  readonly progress = new AriaProgressController(this, () => ({
    value: this.value,
    min: this.min,
    max: this.max,
  }));
}

@customElement('test-indeterminate-progress-host')
class TestIndeterminateProgressHost extends baseClass {
  readonly progress = new AriaProgressController(this);
}

declare global {
  interface HTMLElementTagNameMap {
    'test-aria-progress-host': TestAriaProgressHost;
    'test-indeterminate-progress-host': TestIndeterminateProgressHost;
  }
}

describe('AriaProgressController', () => {
  const env = new Environment();

  it('configures indeterminate progressbar ARIA when getInput is omitted', async () => {
    const root = env.render(
      html`<test-indeterminate-progress-host></test-indeterminate-progress-host>`,
    );
    await env.waitForStability();
    const host = root.querySelector('test-indeterminate-progress-host')!;

    expect(host[internals].role).toBe('progressbar');
    expect(host[internals].ariaValueNow).toBeNull();
    expect(host.matches(':state(indeterminate)')).toBeTrue();
    expect(host.progress.state.indeterminate).toBeTrue();
  });

  it('syncs AriaProgress on host updates when reactive properties change', async () => {
    const root = env.render(
      html`<test-aria-progress-host
        .value=${25}
        .min=${0}
        .max=${50}></test-aria-progress-host>`,
    );
    await env.waitForStability();
    const host = root.querySelector('test-aria-progress-host')!;

    expect(host[internals].role).toBe('progressbar');
    expect(host[internals].ariaValueMin).toBe('0');
    expect(host[internals].ariaValueMax).toBe('50');
    expect(host[internals].ariaValueNow).toBe('25');
    expect(host.matches(':state(indeterminate)')).toBeFalse();
    expect(host.progress.state.fraction).toBe(0.5);

    host.value = null;
    await env.waitForStability();
    expect(host[internals].ariaValueNow).toBeNull();
    expect(host.matches(':state(indeterminate)')).toBeTrue();
  });
});
