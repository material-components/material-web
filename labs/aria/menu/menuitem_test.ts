/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

// import 'jasmine'; (google3-only)

import './md-aria-fieldset.js';
import './md-aria-menuitem.js';
import './md-aria-menulist.js';

import {html} from 'lit';
import {customElement} from 'lit/decorators.js';
import {Environment} from '../../../testing/environment.js';
import {internals} from '../../behaviors/element-internals.js';
import {AriaFieldsetElement} from './fieldset.js';
import {AriaMenuitemElement} from './menuitem.js';
import {AriaMenulistElement} from './menulist.js';

@customElement('test-sub-menulist')
class TestSubMenulist extends AriaMenulistElement {}

@customElement('test-sub-fieldset')
class TestSubFieldset extends AriaFieldsetElement {}

@customElement('test-sub-menuitem')
class TestSubMenuitem extends AriaMenuitemElement {
  lastUsedChecked: boolean | null = null;
  lastUsedDisabled = false;

  protected override updateUsedValues() {
    super.updateUsedValues();
    this.lastUsedChecked = this.usedChecked;
    this.lastUsedDisabled = this.usedDisabled;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'test-late-menulist': AriaMenulistElement;
    'test-late-fieldset': AriaFieldsetElement;
  }
}

function expectEnabled(menuitem: AriaMenuitemElement) {
  expect(menuitem.disabled).toBeFalse();
  expect(menuitem[internals].ariaDisabled).toBe('false');
  expect(menuitem.hasAttribute('disabled')).toBeFalse();
  expect(menuitem.matches(':state(enabled)')).toBeTrue();
  expect(menuitem.matches(':state(disabled)')).toBeFalse();
}

function expectDisabled(menuitem: AriaMenuitemElement) {
  expect(menuitem.disabled).toBeTrue();
  expect(menuitem[internals].ariaDisabled).toBe('true');
  expect(menuitem.hasAttribute('disabled')).toBeTrue();
  expect(menuitem.matches(':state(enabled)')).toBeFalse();
  expect(menuitem.matches(':state(disabled)')).toBeTrue();
}

function expectChecked(menuitem: AriaMenuitemElement) {
  expect(menuitem.checked).toBeTrue();
  expect(menuitem[internals].ariaChecked).toBe('true');
  expect(menuitem.matches(':state(checked)')).toBeTrue();
}

function expectNotChecked(menuitem: AriaMenuitemElement) {
  expect(menuitem.checked).toBeFalse();
  expect(menuitem[internals].ariaChecked).toBe('false');
  expect(menuitem.matches(':state(checked)')).toBeFalse();
}

// TODO: An item that was checked before becoming non-checkable retains its
// checkedness, so `checked` is still true even though it is no longer used.
// Decide whether that's correct and, if so, drop the `checked` assertion here.
function expectNotCheckable(menuitem: AriaMenuitemElement) {
  expect(menuitem.checked).toBeFalse();
  expect(menuitem[internals].ariaChecked).toBe(null);
  expect(menuitem.matches(':state(checked)')).toBeFalse();
}

function getCheckmark(menuitem: AriaMenuitemElement) {
  return menuitem.shadowRoot!.querySelector<HTMLElement>('[part="checkmark"]')!;
}

describe('md-aria-menuitem', () => {
  const env = new Environment();

  async function setUpTest(
    template = html`<md-aria-menuitem>Menu Item</md-aria-menuitem>`,
  ) {
    const root = env.render(template);
    await env.waitForStability();
    const menuitem = root.querySelector('md-aria-menuitem')!;
    return {root, menuitem};
  }

  describe('ARIA roles and internals', () => {
    it('sets element role to "menuitem"', async () => {
      const {menuitem} = await setUpTest();

      await env.waitForStability();

      expect(menuitem[internals].role).toBe('menuitem');
    });

    it('sets initial custom state to enabled, not disabled, and not checkable', async () => {
      const {menuitem} = await setUpTest();

      await env.waitForStability();

      expectEnabled(menuitem);
      expectNotCheckable(menuitem);
    });
  });

  describe('Disabled state and property', () => {
    it('updates ariaDisabled and custom state when disabled property is set to true', async () => {
      const {menuitem} = await setUpTest();

      menuitem.disabled = true;
      await env.waitForStability();

      expectDisabled(menuitem);
    });

    it('restores enabled state when disabled property is set back to false', async () => {
      const {menuitem} = await setUpTest();
      menuitem.disabled = true;
      await env.waitForStability();

      menuitem.disabled = false;
      await env.waitForStability();

      expectEnabled(menuitem);
    });

    it('initializes correctly when disabled attribute is set in HTML', async () => {
      const {menuitem} = await setUpTest(
        html`<md-aria-menuitem disabled>Disabled Item</md-aria-menuitem>`,
      );

      expectDisabled(menuitem);
    });
  });

  describe('Click behavior and command invocation', () => {
    it('opens an associated popover when popovertarget action is show', async () => {
      const {root, menuitem} = await setUpTest(html`
        <md-aria-menuitem
          popovertarget="test-popover"
          popovertargetaction="show">
          Open popover
        </md-aria-menuitem>
        <div id="test-popover" popover="manual">Popover content</div>
      `);
      const popover = root.querySelector('#test-popover')!;
      expect(popover.matches(':popover-open')).toBeFalse();

      menuitem.click();
      await env.waitForStability();

      expect(popover.matches(':popover-open')).toBeTrue();
    });

    it('closes an associated popover when popovertarget action is hide', async () => {
      const {root, menuitem} = await setUpTest(html`
        <md-aria-menuitem
          popovertarget="test-popover"
          popovertargetaction="hide">
          Hide popover
        </md-aria-menuitem>
        <div id="test-popover" popover="manual">Popover content</div>
      `);
      const popover = root.querySelector('#test-popover') as HTMLElement;
      popover.showPopover();
      expect(popover.matches(':popover-open')).toBeTrue();

      menuitem.click();
      await env.waitForStability();

      expect(popover.matches(':popover-open')).toBeFalse();
    });

    it('invokes command on associated target using commandfor and command attributes', async () => {
      const {root, menuitem} = await setUpTest(html`
        <md-aria-menuitem commandfor="test-popover" command="show-popover">
          Show popover
        </md-aria-menuitem>
        <div id="test-popover" popover="manual">Popover content</div>
      `);
      const popover = root.querySelector('#test-popover')!;
      expect(popover.matches(':popover-open')).toBeFalse();

      menuitem.click();
      await env.waitForStability();

      expect(popover.matches(':popover-open')).toBeTrue();
    });

    it('does not execute command steps when click event default is prevented', async () => {
      const {root, menuitem} = await setUpTest(html`
        <md-aria-menuitem
          popovertarget="test-popover"
          popovertargetaction="show">
          Open popover
        </md-aria-menuitem>
        <div id="test-popover" popover="manual">Popover content</div>
      `);
      const popover = root.querySelector('#test-popover')!;
      menuitem.addEventListener('click', (event) => {
        event.preventDefault();
      });

      menuitem.click();
      await env.waitForStability();

      expect(popover.matches(':popover-open')).toBeFalse();
    });

    it('does not execute command steps when the item is disabled', async () => {
      const {root, menuitem} = await setUpTest(html`
        <md-aria-menuitem
          popovertarget="test-popover"
          popovertargetaction="show"
          disabled>
          Open popover
        </md-aria-menuitem>
        <div id="test-popover" popover="manual">Popover content</div>
      `);
      const popover = root.querySelector('#test-popover')!;

      menuitem.click();
      await env.waitForStability();

      expect(popover.matches(':popover-open')).toBeFalse();
    });

    it('closes containing menu when an enabled menuitem is clicked', async () => {
      const {root} = await setUpTest(html`
        <md-aria-menulist id="menu">
          <md-aria-menuitem id="item1">Item 1</md-aria-menuitem>
        </md-aria-menulist>
      `);
      const menulist = root.querySelector('#menu') as AriaMenulistElement;
      const menuitem = root.querySelector('#item1') as AriaMenuitemElement;
      menulist.showPopover();
      expect(menulist.matches(':popover-open')).toBeTrue();

      menuitem.click();
      await env.waitForStability();

      expect(menulist.matches(':popover-open')).toBeFalse();
    });

    it('does not close containing menu when a disabled menuitem is clicked', async () => {
      const {root} = await setUpTest(html`
        <md-aria-menulist id="menu">
          <md-aria-menuitem id="item1" disabled>Disabled Item</md-aria-menuitem>
        </md-aria-menulist>
      `);
      const menulist = root.querySelector('#menu') as AriaMenulistElement;
      const menuitem = root.querySelector('#item1') as AriaMenuitemElement;
      menulist.showPopover();
      expect(menulist.matches(':popover-open')).toBeTrue();

      menuitem.click();
      await env.waitForStability();

      expect(menulist.matches(':popover-open')).toBeTrue();
    });

    it('suppresses dispatched click propagation on disabled menuitems and their children', async () => {
      const {root, menuitem} = await setUpTest(html`
        <md-aria-menuitem disabled
          ><span id="child">Disabled Item</span></md-aria-menuitem
        >
      `);
      const child = root.querySelector('#child')!;
      const spy = jasmine.createSpy('click');
      menuitem.addEventListener('click', spy);
      root.addEventListener('click', spy);
      child.addEventListener('click', spy);

      child.dispatchEvent(
        new MouseEvent('click', {bubbles: true, composed: true}),
      );
      await env.waitForStability();

      expect(spy).not.toHaveBeenCalled();
    });

    it('activates and prevents default on Space keydown', async () => {
      const {menuitem} = await setUpTest();
      const clickSpy = jasmine.createSpy('click');
      menuitem.addEventListener('click', clickSpy);

      const event = new KeyboardEvent('keydown', {
        key: ' ',
        bubbles: true,
        cancelable: true,
      });
      menuitem.dispatchEvent(event);
      await env.waitForStability();

      expect(event.defaultPrevented).toBeTrue();
      expect(clickSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('Checkedness behavior', () => {
    // This is spelled out instead of using `CheckableState` because that type
    // includes `null`, which cannot be bound to an attribute.
    async function setUpCheckednessTest(
      checkable: 'single' | 'multiple' = 'multiple',
    ) {
      const {root} = await setUpTest(html`
        <md-aria-menulist>
          <md-aria-fieldset checkable="${checkable}">
            <md-aria-menuitem>Item 1</md-aria-menuitem>
          </md-aria-fieldset>
        </md-aria-menulist>
      `);
      const menulist = root.querySelector('md-aria-menulist')!;
      const fieldset = root.querySelector('md-aria-fieldset')!;
      const menuitem = root.querySelector('md-aria-menuitem')!;

      menulist.showPopover();
      await env.waitForStability();

      return {menulist, fieldset, menuitem};
    }

    it('has role "menuitemcheckbox" in multiple-checkable fieldsets', async () => {
      const {menuitem} = await setUpCheckednessTest();

      expect(menuitem[internals].role).toEqual('menuitemcheckbox');
    });

    it('has role "menuitemradio" in single-checkable fieldsets', async () => {
      const {fieldset, menuitem} = await setUpCheckednessTest();

      fieldset.checkable = 'single';
      await env.waitForStability();

      expect(menuitem[internals].role).toEqual('menuitemradio');
    });

    it('becomes checked when clicked', async () => {
      const {menuitem} = await setUpCheckednessTest();

      expectNotChecked(menuitem);

      menuitem.click();
      await env.waitForStability();

      expectChecked(menuitem);
    });

    it('does not become checked when clicked if disabled', async () => {
      const {menuitem} = await setUpCheckednessTest();

      expectNotChecked(menuitem);

      menuitem.disabled = true;
      await env.waitForStability();
      menuitem.click();
      await env.waitForStability();

      expectNotChecked(menuitem);
    });

    it('does not become checked when the fieldset is not checkable', async () => {
      const {fieldset, menuitem} = await setUpCheckednessTest();

      expectNotChecked(menuitem);

      fieldset.checkable = null;
      await env.waitForStability();

      expectNotCheckable(menuitem);

      menuitem.click();
      await env.waitForStability();

      expectNotCheckable(menuitem);
    });

    it('becomes checked when the checked property is set', async () => {
      const {menuitem} = await setUpCheckednessTest();

      expectNotChecked(menuitem);

      menuitem.checked = true;
      await env.waitForStability();

      expectChecked(menuitem);
    });

    it('does not become checked when the checked property is set if the fieldset is not checkable', async () => {
      const {fieldset, menuitem} = await setUpCheckednessTest();

      fieldset.checkable = null;
      await env.waitForStability();

      menuitem.checked = true;
      await env.waitForStability();

      expectNotCheckable(menuitem);

      // The rejected checkedness must not be retained and surface later, once
      // the item becomes checkable again.
      fieldset.checkable = 'multiple';
      await env.waitForStability();

      expectNotChecked(menuitem);
    });

    it('does not become checked when the checked property is set outside of a fieldset', async () => {
      const {menuitem} = await setUpTest();

      menuitem.checked = true;
      await env.waitForStability();

      expectNotCheckable(menuitem);
    });

    it('fires a "checked" event when the item is activated', async () => {
      const {menuitem} = await setUpCheckednessTest();
      const events: Event[] = [];
      menuitem.addEventListener('checked', (event) => {
        events.push(event);
      });

      menuitem.click();
      await env.waitForStability();

      expectChecked(menuitem);
      expect(events.length).toBe(1);
      expect(events[0].target).toBe(menuitem);
      expect(events[0].bubbles).toBeFalse();

      // Unchecking the item is also an activation.
      menuitem.click();
      await env.waitForStability();

      expectNotChecked(menuitem);
      expect(events.length).toBe(2);
    });

    it('does not fire a "checked" event when the checked property is set', async () => {
      const {menuitem} = await setUpCheckednessTest();
      const events: Event[] = [];
      menuitem.addEventListener('checked', (event) => {
        events.push(event);
      });

      menuitem.checked = true;
      await env.waitForStability();

      expectChecked(menuitem);
      expect(events.length).toBe(0);
    });

    it('does not propagate the "checked" event to the containing menulist', async () => {
      const {menulist, menuitem} = await setUpCheckednessTest();
      const events: Event[] = [];
      menulist.addEventListener('checked', (event) => {
        events.push(event);
      });

      menuitem.click();
      await env.waitForStability();

      expectChecked(menuitem);
      expect(events.length).toBe(0);
    });

    it('unchecks siblings before firing the "checked" event in single-checkable fieldsets', async () => {
      const {root} = await setUpTest(html`
        <md-aria-menulist>
          <md-aria-fieldset checkable="single">
            <md-aria-menuitem id="a" defaultchecked>A</md-aria-menuitem>
            <md-aria-menuitem id="b">B</md-aria-menuitem>
          </md-aria-fieldset>
        </md-aria-menulist>
      `);
      const itemA = root.querySelector('#a') as AriaMenuitemElement;
      const itemB = root.querySelector('#b') as AriaMenuitemElement;
      let siblingCheckedDuringEvent: boolean | undefined;
      itemB.addEventListener('checked', () => {
        siblingCheckedDuringEvent = itemA.checked;
      });

      itemB.click();
      await env.waitForStability();

      expect(siblingCheckedDuringEvent).toBeFalse();
    });

    it('items with `defaultchecked` are checked by default', async () => {
      const {root} = await setUpTest(html`
        <md-aria-menulist>
          <md-aria-fieldset checkable="single">
            <md-aria-menuitem defaultchecked
              >Default checked item</md-aria-menuitem
            >
            <md-aria-menuitem>Other item</md-aria-menuitem>
          </md-aria-fieldset>
        </md-aria-menulist>
      `);
      const menulist = root.querySelector('md-aria-menulist')!;
      const menuitems = Array.from(root.querySelectorAll('md-aria-menuitem')!);

      menulist.showPopover();
      await env.waitForStability();

      expect(menuitems.map((x) => x.checked)).toEqual([true, false]);
    });

    it('the last item in a single-checkable fieldset with `defaultchecked` is checked by default', async () => {
      const {root} = await setUpTest(html`
        <md-aria-menulist>
          <md-aria-fieldset checkable="single">
            <md-aria-menuitem defaultchecked>Item 1</md-aria-menuitem>
            <md-aria-menuitem defaultchecked>Item 2</md-aria-menuitem>
            <md-aria-menuitem defaultchecked>Item 3</md-aria-menuitem>
          </md-aria-fieldset>
        </md-aria-menulist>
      `);
      const menulist = root.querySelector('md-aria-menulist')!;
      const menuitems = Array.from(root.querySelectorAll('md-aria-menuitem')!);

      menulist.showPopover();
      await env.waitForStability();

      expect(menuitems.map((x) => x.checked)).toEqual([false, false, true]);
    });

    it('multiple items in a muliple-checkable fieldset with `defaultchecked` are checked by default', async () => {
      const {root} = await setUpTest(html`
        <md-aria-menulist>
          <md-aria-fieldset checkable="multiple">
            <md-aria-menuitem defaultchecked>Item 1</md-aria-menuitem>
            <md-aria-menuitem defaultchecked>Item 2</md-aria-menuitem>
            <md-aria-menuitem defaultchecked>Item 3</md-aria-menuitem>
          </md-aria-fieldset>
        </md-aria-menulist>
      `);
      const menulist = root.querySelector('md-aria-menulist')!;
      const menuitems = Array.from(root.querySelectorAll('md-aria-menuitem')!);

      menulist.showPopover();
      await env.waitForStability();

      expect(menuitems.map((x) => x.checked)).toEqual([true, true, true]);
    });

    for (const checkable of ['single', 'multiple'] as const) {
      describe(`the checkmark part in ${checkable}-checkable fieldsets`, () => {
        it('occupies space only when the item is checkable', async () => {
          const {fieldset, menuitem} = await setUpCheckednessTest(checkable);
          const checkmark = getCheckmark(menuitem);

          // `checkVisibility()` ignores the `visibility` property by default,
          // so it reports whether the checkmark generates a box at all. A
          // checkable item reserves space for the checkmark whether or not it
          // is currently checked, so that its content does not shift when
          // checked.
          expectNotChecked(menuitem);
          expect(checkmark.checkVisibility()).toBeTrue();

          menuitem.checked = true;
          await env.waitForStability();

          expectChecked(menuitem);
          expect(checkmark.checkVisibility()).toBeTrue();

          menuitem.checked = false;
          await env.waitForStability();
          fieldset.checkable = null;
          await env.waitForStability();

          expectNotCheckable(menuitem);
          expect(checkmark.checkVisibility()).toBeFalse();
        });

        it('is visible only when the item is checkable and checked', async () => {
          const {fieldset, menuitem} = await setUpCheckednessTest(checkable);
          const checkmark = getCheckmark(menuitem);

          expectNotChecked(menuitem);
          expect(
            checkmark.checkVisibility({visibilityProperty: true}),
          ).toBeFalse();

          menuitem.checked = true;
          await env.waitForStability();

          expectChecked(menuitem);
          expect(
            checkmark.checkVisibility({visibilityProperty: true}),
          ).toBeTrue();

          // The item is still checked, but its checkedness is no longer used,
          // so the checkmark is hidden.
          fieldset.checkable = null;
          await env.waitForStability();

          expect(menuitem[internals].ariaChecked).toBe(null);
          expect(menuitem.matches(':state(checked)')).toBeFalse();
          expect(
            checkmark.checkVisibility({visibilityProperty: true}),
          ).toBeFalse();
        });
      });
    }
  });

  describe('subclasses', () => {
    async function setUpSubclassTest() {
      const root = env.render(html`
        <test-sub-menulist>
          <test-sub-fieldset checkable="single">
            <test-sub-menuitem id="a" defaultchecked>A</test-sub-menuitem>
            <test-sub-menuitem id="b">B</test-sub-menuitem>
          </test-sub-fieldset>
        </test-sub-menulist>
      `);
      await env.waitForStability();

      const menulist = root.querySelector(
        'test-sub-menulist',
      ) as TestSubMenulist;
      const fieldset = root.querySelector(
        'test-sub-fieldset',
      ) as TestSubFieldset;
      const itemA = root.querySelector('#a') as TestSubMenuitem;
      const itemB = root.querySelector('#b') as TestSubMenuitem;

      return {menulist, fieldset, itemA, itemB};
    }

    it('applies defaultchecked on subclassed menuitems', async () => {
      const {itemA, itemB} = await setUpSubclassTest();

      expectChecked(itemA);
      expectNotChecked(itemB);
    });

    it('unchecks sibling subclassed menuitems in a single-checkable fieldset', async () => {
      const {itemA, itemB} = await setUpSubclassTest();

      itemB.click();
      await env.waitForStability();

      expectNotChecked(itemA);
      expectChecked(itemB);
    });

    it('closes subclassed menulist popover when a single-checkable item is clicked', async () => {
      const {menulist, itemB} = await setUpSubclassTest();

      menulist.showPopover();
      await env.waitForStability();
      expect(menulist.matches(':popover-open')).toBeTrue();

      itemB.click();
      await env.waitForStability();

      expect(menulist.matches(':popover-open')).toBeFalse();
    });

    it('propagates disabled state from a subclassed fieldset to its items', async () => {
      const {fieldset, itemA, itemB} = await setUpSubclassTest();

      fieldset.disabled = true;
      await env.waitForStability();

      // `expectDisabled` checks own `disabled`, not inherited fieldset state.
      expect(itemA.matches(':state(disabled)')).toBeTrue();
      expect(itemA.matches(':state(enabled)')).toBeFalse();
      expect(itemB.matches(':state(disabled)')).toBeTrue();
    });

    it('notifies subclasses via updateUsedValues with usedChecked and usedDisabled', async () => {
      const {fieldset, itemA, itemB} = await setUpSubclassTest();

      expect(itemA.lastUsedChecked).toBeTrue();
      expect(itemB.lastUsedChecked).toBeFalse();
      expect(itemA.lastUsedDisabled).toBeFalse();

      itemB.click();
      await env.waitForStability();
      expect(itemA.lastUsedChecked).toBeFalse();
      expect(itemB.lastUsedChecked).toBeTrue();

      fieldset.disabled = true;
      await env.waitForStability();
      expect(itemA.lastUsedDisabled).toBeTrue();
    });

    it('refreshes ancestor cache when menuitem upgrades before menulist and fieldset', async () => {
      const root = env.render(html`
        <test-late-menulist>
          <test-late-fieldset checkable="single">
            <test-sub-menuitem id="late-a" defaultchecked>A</test-sub-menuitem>
            <test-sub-menuitem id="late-b">B</test-sub-menuitem>
          </test-late-fieldset>
        </test-late-menulist>
      `);
      await env.waitForStability();

      const menulist = root.querySelector('test-late-menulist') as HTMLElement;
      const itemA = root.querySelector('#late-a') as TestSubMenuitem;
      const itemB = root.querySelector('#late-b') as TestSubMenuitem;
      expectNotCheckable(itemA);

      customElements.define(
        'test-late-menulist',
        class extends AriaMenulistElement {},
      );
      customElements.define(
        'test-late-fieldset',
        class extends AriaFieldsetElement {},
      );
      await env.waitForStability();

      expectChecked(itemA);
      expectNotChecked(itemB);

      (menulist as AriaMenulistElement).showPopover();
      await env.waitForStability();
      expect(menulist.matches(':popover-open')).toBeTrue();

      itemB.click();
      await env.waitForStability();
      expectNotChecked(itemA);
      expectChecked(itemB);
      expect(menulist.matches(':popover-open')).toBeFalse();
    });
  });
});
