/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

// import 'jasmine'; (google3-only)

import './md-gb-checkbox.js';

import {html} from 'lit';
import {Environment} from '../../../../testing/environment.js';
import {Harness} from '../../../../testing/harness.js';
import {CheckboxElement} from './checkbox-element.js';

/** Test harness targeting the internal native checkbox input. */
class CheckboxHarness extends Harness<CheckboxElement> {
  protected override async getInteractiveElement(): Promise<HTMLInputElement> {
    await this.element.updateComplete;
    return this.element.shadowRoot!.querySelector('input')!;
  }
}

describe('CheckboxElement (<md-gb-checkbox>)', () => {
  const env = new Environment();

  async function renderTemplate(template: ReturnType<typeof html>) {
    const root = env.render(template);
    await env.waitForStability();
    const checkbox = root.querySelector<CheckboxElement>('md-gb-checkbox')!;
    const input = checkbox.shadowRoot!.querySelector<HTMLInputElement>(
      'input[type="checkbox"]',
    )!;
    return {root, checkbox, input};
  }

  describe('label activation', () => {
    it('checks the checkbox when clicking text inside a wrapping label', async () => {
      const {root, checkbox, input} = await renderTemplate(html`
        <label>
          <md-gb-checkbox></md-gb-checkbox>
          <span>Milk</span>
        </label>
      `);
      const labelText = root.querySelector<HTMLElement>('span')!;

      await new Harness(labelText).clickWithMouse();
      await env.waitForStability();

      expect(checkbox.checked).toBeTrue();
      expect(input.checked).toBeTrue();
    });

    it('unchecks a checked checkbox when clicking a wrapping label', async () => {
      const {root, checkbox, input} = await renderTemplate(html`
        <label>
          <md-gb-checkbox checked></md-gb-checkbox>
          <span>Milk</span>
        </label>
      `);
      const label = root.querySelector<HTMLLabelElement>('label')!;

      await new Harness(label).clickWithMouse();
      await env.waitForStability();

      expect(checkbox.checked).toBeFalse();
      expect(input.checked).toBeFalse();
    });

    it('toggles checked state on and off across repeated wrapping label clicks', async () => {
      const {root, checkbox, input} = await renderTemplate(html`
        <label>
          <md-gb-checkbox></md-gb-checkbox>
          <span>Milk</span>
        </label>
      `);
      const labelTextHarness = new Harness(
        root.querySelector<HTMLElement>('span')!,
      );

      await labelTextHarness.clickWithMouse();
      await env.waitForStability();
      const checkedAfterFirstClick = checkbox.checked;

      await labelTextHarness.clickWithMouse();
      await env.waitForStability();

      expect(checkedAfterFirstClick).toBeTrue();
      expect(checkbox.checked).toBeFalse();
      expect(input.checked).toBeFalse();
    });

    it('delegates focus to the shadow input when clicking a wrapping label', async () => {
      const {root, checkbox, input} = await renderTemplate(html`
        <button type="button" id="other">Other</button>
        <label>
          <md-gb-checkbox></md-gb-checkbox>
          <span>Milk</span>
        </label>
      `);
      const otherButton = root.querySelector<HTMLButtonElement>('#other')!;
      otherButton.focus();
      const labelText = root.querySelector<HTMLElement>('span')!;

      await new Harness(labelText).clickWithMouse();
      await env.waitForStability();

      expect(document.activeElement).toBe(checkbox);
      expect(checkbox.shadowRoot!.activeElement).toBe(input);
    });

    it('toggles the checkbox when clicking a label associated via the for attribute', async () => {
      const {root, checkbox, input} = await renderTemplate(html`
        <md-gb-checkbox id="milk-checkbox"></md-gb-checkbox>
        <label for="milk-checkbox">Milk</label>
      `);
      const label = root.querySelector<HTMLLabelElement>('label')!;

      await new Harness(label).clickWithMouse();
      await env.waitForStability();

      expect(checkbox.checked).toBeTrue();
      expect(input.checked).toBeTrue();
    });

    it('delivers a single host click event on label activation', async () => {
      const {root, checkbox} = await renderTemplate(html`
        <label>
          <md-gb-checkbox></md-gb-checkbox>
          <span>Milk</span>
        </label>
      `);
      const labelText = root.querySelector<HTMLElement>('span')!;
      const clickListener = jasmine.createSpy('clickListener');
      checkbox.addEventListener('click', clickListener);

      await new Harness(labelText).clickWithMouse();
      await env.waitForStability();

      expect(clickListener).toHaveBeenCalledTimes(1);
    });

    it('dispatches one bubbling composed input event with updated checked state on label activation', async () => {
      const {root, checkbox} = await renderTemplate(html`
        <label>
          <md-gb-checkbox></md-gb-checkbox>
          <span>Milk</span>
        </label>
      `);
      const labelText = root.querySelector<HTMLElement>('span')!;
      const observedEvents: Array<{
        bubbles: boolean;
        composed: boolean;
        checked: boolean;
      }> = [];
      const inputListener = jasmine
        .createSpy<(event: Event) => void>('inputListener')
        .and.callFake((event: Event) => {
          observedEvents.push({
            bubbles: event.bubbles,
            composed: event.composed,
            checked: checkbox.checked,
          });
        });
      checkbox.addEventListener('input', inputListener);

      await new Harness(labelText).clickWithMouse();
      await env.waitForStability();

      expect(inputListener).toHaveBeenCalledTimes(1);
      expect(observedEvents).toEqual([
        {
          bubbles: true,
          composed: true,
          checked: true,
        },
      ]);
    });

    it('dispatches one bubbling change event with updated checked state on label activation', async () => {
      const {root, checkbox} = await renderTemplate(html`
        <label>
          <md-gb-checkbox></md-gb-checkbox>
          <span>Milk</span>
        </label>
      `);
      const labelText = root.querySelector<HTMLElement>('span')!;
      const observedEvents: Array<{
        bubbles: boolean;
        checked: boolean;
      }> = [];
      const changeListener = jasmine
        .createSpy<(event: Event) => void>('changeListener')
        .and.callFake((event: Event) => {
          observedEvents.push({
            bubbles: event.bubbles,
            checked: checkbox.checked,
          });
        });
      checkbox.addEventListener('change', changeListener);

      await new Harness(labelText).clickWithMouse();
      await env.waitForStability();

      expect(changeListener).toHaveBeenCalledTimes(1);
      expect(observedEvents).toEqual([
        {
          bubbles: true,
          checked: true,
        },
      ]);
    });

    it('clears indeterminate state on label activation', async () => {
      const {root, checkbox, input} = await renderTemplate(html`
        <label>
          <md-gb-checkbox indeterminate></md-gb-checkbox>
          <span>Milk</span>
        </label>
      `);
      const labelText = root.querySelector<HTMLElement>('span')!;

      await new Harness(labelText).clickWithMouse();
      await env.waitForStability();

      expect(checkbox.indeterminate).toBeFalse();
      expect(input.indeterminate).toBeFalse();
      expect(checkbox.checked).toBeTrue();
    });

    it('ignores subsequent checked attribute changes after label activation', async () => {
      const {root, checkbox} = await renderTemplate(html`
        <form>
          <label>
            <md-gb-checkbox checked></md-gb-checkbox>
            <span>Milk</span>
          </label>
        </form>
      `);
      const labelText = root.querySelector<HTMLElement>('span')!;

      await new Harness(labelText).clickWithMouse();
      await env.waitForStability();
      checkbox.removeAttribute('checked');
      checkbox.setAttribute('checked', '');
      await env.waitForStability();

      expect(checkbox.checked).toBeFalse();
    });

    it('restores checked attribute reactivity after form reset following label activation', async () => {
      const {root, checkbox} = await renderTemplate(html`
        <form>
          <label>
            <md-gb-checkbox></md-gb-checkbox>
            <span>Milk</span>
          </label>
        </form>
      `);
      const form = root.querySelector<HTMLFormElement>('form')!;
      const labelText = root.querySelector<HTMLElement>('span')!;

      await new Harness(labelText).clickWithMouse();
      await env.waitForStability();
      const checkedAfterActivation = checkbox.checked;
      form.reset();
      await env.waitForStability();
      const checkedAfterReset = checkbox.checked;
      checkbox.setAttribute('checked', '');
      await env.waitForStability();

      expect(checkedAfterActivation).toBeTrue();
      expect(checkedAfterReset).toBeFalse();
      expect(checkbox.checked).toBeTrue();
    });

    it('cancels label activation without calling focus when a host click listener calls preventDefault', async () => {
      const {root, checkbox, input} = await renderTemplate(html`
        <label>
          <md-gb-checkbox></md-gb-checkbox>
          <span>Milk</span>
        </label>
      `);
      const labelText = root.querySelector<HTMLElement>('span')!;
      const focusSpy = spyOn(checkbox, 'focus').and.callThrough();
      const inputListener = jasmine.createSpy('inputListener');
      const changeListener = jasmine.createSpy('changeListener');
      checkbox.addEventListener('click', (event) => {
        event.preventDefault();
      });
      checkbox.addEventListener('input', inputListener);
      checkbox.addEventListener('change', changeListener);

      await new Harness(labelText).clickWithMouse();
      await env.waitForStability();

      expect(checkbox.checked).toBeFalse();
      expect(input.checked).toBeFalse();
      expect(focusSpy).not.toHaveBeenCalled();
      expect(inputListener).not.toHaveBeenCalled();
      expect(changeListener).not.toHaveBeenCalled();
    });

    it('cancels label activation without calling focus when an ancestor click listener calls preventDefault', async () => {
      const {root, checkbox, input} = await renderTemplate(html`
        <div id="container">
          <md-gb-checkbox id="milk-checkbox"></md-gb-checkbox>
        </div>
        <label for="milk-checkbox">Milk</label>
      `);
      const container = root.querySelector<HTMLDivElement>('#container')!;
      const label = root.querySelector<HTMLLabelElement>('label')!;
      const focusSpy = spyOn(checkbox, 'focus').and.callThrough();
      const inputListener = jasmine.createSpy('inputListener');
      const changeListener = jasmine.createSpy('changeListener');
      container.addEventListener('click', (event) => {
        event.preventDefault();
      });
      checkbox.addEventListener('input', inputListener);
      checkbox.addEventListener('change', changeListener);

      await new Harness(label).clickWithMouse();
      await env.waitForStability();

      expect(checkbox.checked).toBeFalse();
      expect(input.checked).toBeFalse();
      expect(focusSpy).not.toHaveBeenCalled();
      expect(inputListener).not.toHaveBeenCalled();
      expect(changeListener).not.toHaveBeenCalled();
    });

    it('cancels label activation without calling focus when a host click listener disables the checkbox during dispatch', async () => {
      const {root, checkbox, input} = await renderTemplate(html`
        <label>
          <md-gb-checkbox></md-gb-checkbox>
          <span>Milk</span>
        </label>
      `);
      const labelText = root.querySelector<HTMLElement>('span')!;
      const focusSpy = spyOn(checkbox, 'focus').and.callThrough();
      const inputListener = jasmine.createSpy('inputListener');
      const changeListener = jasmine.createSpy('changeListener');
      checkbox.addEventListener('click', () => {
        checkbox.disabled = true;
      });
      checkbox.addEventListener('input', inputListener);
      checkbox.addEventListener('change', changeListener);

      await new Harness(labelText).clickWithMouse();
      await env.waitForStability();

      expect(checkbox.checked).toBeFalse();
      expect(input.checked).toBeFalse();
      expect(focusSpy).not.toHaveBeenCalled();
      expect(inputListener).not.toHaveBeenCalled();
      expect(changeListener).not.toHaveBeenCalled();
    });
  });

  describe('host activation', () => {
    it('toggles checked on a host activation click', async () => {
      const {checkbox, input} = await renderTemplate(
        html`<md-gb-checkbox></md-gb-checkbox>`,
      );

      await new Harness(checkbox).clickWithMouse();
      await env.waitForStability();

      expect(checkbox.checked).toBeTrue();
      expect(input.checked).toBeTrue();
    });

    it('delegates focus to the shadow input on a host activation click', async () => {
      const {root, checkbox, input} = await renderTemplate(html`
        <button type="button" id="other">Other</button>
        <md-gb-checkbox></md-gb-checkbox>
      `);
      const otherButton = root.querySelector<HTMLButtonElement>('#other')!;
      otherButton.focus();

      await new Harness(checkbox).clickWithMouse();
      await env.waitForStability();

      expect(document.activeElement).toBe(checkbox);
      expect(checkbox.shadowRoot!.activeElement).toBe(input);
    });

    it('cancels host activation without moving focus when a host click listener calls preventDefault', async () => {
      const {root, checkbox, input} = await renderTemplate(html`
        <button type="button" id="other">Other</button>
        <md-gb-checkbox></md-gb-checkbox>
      `);
      const otherButton = root.querySelector<HTMLButtonElement>('#other')!;
      otherButton.focus();
      const inputListener = jasmine.createSpy('inputListener');
      const changeListener = jasmine.createSpy('changeListener');
      checkbox.addEventListener('click', (event) => {
        event.preventDefault();
      });
      checkbox.addEventListener('input', inputListener);
      checkbox.addEventListener('change', changeListener);

      await new Harness(checkbox).clickWithMouse();
      await env.waitForStability();

      expect(checkbox.checked).toBeFalse();
      expect(input.checked).toBeFalse();
      expect(document.activeElement).toBe(otherButton);
      expect(inputListener).not.toHaveBeenCalled();
      expect(changeListener).not.toHaveBeenCalled();
    });

    it('cancels host activation when a focus listener disables the checkbox', async () => {
      const {root, checkbox, input} = await renderTemplate(html`
        <button type="button" id="other">Other</button>
        <md-gb-checkbox></md-gb-checkbox>
      `);
      const otherButton = root.querySelector<HTMLButtonElement>('#other')!;
      otherButton.focus();
      const inputListener = jasmine.createSpy('inputListener');
      const changeListener = jasmine.createSpy('changeListener');
      checkbox.addEventListener('click', () => {
        checkbox.addEventListener(
          'focus',
          () => {
            checkbox.disabled = true;
          },
          {once: true},
        );
      });
      checkbox.addEventListener('input', inputListener);
      checkbox.addEventListener('change', changeListener);

      await new Harness(checkbox).clickWithMouse();
      await env.waitForStability();

      expect(checkbox.disabled).toBeTrue();
      expect(checkbox.checked).toBeFalse();
      expect(input.checked).toBeFalse();
      expect(inputListener).not.toHaveBeenCalled();
      expect(changeListener).not.toHaveBeenCalled();
    });
  });

  describe('direct shadow input click', () => {
    it('toggles checked once when clicking the shadow input on a standalone checkbox', async () => {
      const {checkbox, input} = await renderTemplate(
        html`<md-gb-checkbox></md-gb-checkbox>`,
      );
      const inputListener = jasmine.createSpy('inputListener');
      const changeListener = jasmine.createSpy('changeListener');
      checkbox.addEventListener('input', inputListener);
      checkbox.addEventListener('change', changeListener);

      await new CheckboxHarness(checkbox).clickWithMouse();
      await env.waitForStability();

      expect(checkbox.checked).toBeTrue();
      expect(input.checked).toBeTrue();
      expect(inputListener).toHaveBeenCalledTimes(1);
      expect(changeListener).toHaveBeenCalledTimes(1);
    });

    it('toggles checked once without double-toggling when clicking the shadow input inside a wrapping label', async () => {
      const {checkbox, input} = await renderTemplate(html`
        <label>
          <md-gb-checkbox></md-gb-checkbox>
          <span>Milk</span>
        </label>
      `);
      const inputListener = jasmine.createSpy('inputListener');
      const changeListener = jasmine.createSpy('changeListener');
      checkbox.addEventListener('input', inputListener);
      checkbox.addEventListener('change', changeListener);

      await new CheckboxHarness(checkbox).clickWithMouse();
      await env.waitForStability();

      expect(checkbox.checked).toBeTrue();
      expect(input.checked).toBeTrue();
      expect(inputListener).toHaveBeenCalledTimes(1);
      expect(changeListener).toHaveBeenCalledTimes(1);
    });
  });

  describe('disabled state', () => {
    const disabledCases = [
      {
        name: 'a wrapping label on a disabled checkbox',
        targetSelector: 'span',
        template: html`
          <label>
            <md-gb-checkbox disabled></md-gb-checkbox>
            <span>Milk</span>
          </label>
        `,
      },
      {
        name: 'a disabled checkbox',
        targetSelector: null,
        template: html`<md-gb-checkbox disabled></md-gb-checkbox>`,
      },
      {
        name: 'a label inside a disabled fieldset',
        targetSelector: 'span',
        template: html`
          <fieldset disabled>
            <label>
              <md-gb-checkbox></md-gb-checkbox>
              <span>Milk</span>
            </label>
          </fieldset>
        `,
      },
      {
        name: 'a checkbox inside a disabled fieldset',
        targetSelector: null,
        template: html`
          <fieldset disabled>
            <md-gb-checkbox></md-gb-checkbox>
          </fieldset>
        `,
      },
    ];

    for (const {name, targetSelector, template} of disabledCases) {
      it(`does not toggle or dispatch events when clicking ${name}`, async () => {
        const {root, checkbox, input} = await renderTemplate(template);
        const target = targetSelector
          ? root.querySelector<HTMLElement>(targetSelector)!
          : checkbox;
        const inputListener = jasmine.createSpy('inputListener');
        const changeListener = jasmine.createSpy('changeListener');
        checkbox.addEventListener('input', inputListener);
        checkbox.addEventListener('change', changeListener);

        await new Harness(target).clickWithMouse();
        await env.waitForStability();

        expect(checkbox.disabled).toBeTrue();
        expect(input.disabled).toBeTrue();
        expect(checkbox.checked).toBeFalse();
        expect(input.checked).toBeFalse();
        expect(inputListener).not.toHaveBeenCalled();
        expect(changeListener).not.toHaveBeenCalled();
      });
    }
  });
});
