/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

// import 'jasmine'; (google3-only)

import './md-aria-accordion.js';

import {html} from 'lit';
import {Environment} from '../../../testing/environment.js';

import {AriaAccordionElement} from './accordion.js';

function getButton(element: AriaAccordionElement): HTMLButtonElement {
  return element.renderRoot.querySelector('button')!;
}

function getHeading(element: AriaAccordionElement): HTMLElement | null {
  return element.renderRoot.querySelector<HTMLElement>(
    'h1,h2,h3,h4,h5,h6,[role="heading"]',
  );
}

function getHeadingLevel(element: AriaAccordionElement): number | null {
  const heading = getHeading(element);
  if (!heading) {
    return null;
  }

  if (heading.getAttribute('role') === 'heading') {
    // `aria-level` defaults to 2 for the `heading` role.
    return Number(heading.getAttribute('aria-level') ?? 2);
  }

  return Number(heading.localName.slice(1));
}

function getContentSlot(element: AriaAccordionElement): HTMLSlotElement {
  return element.renderRoot.querySelector<HTMLSlotElement>('slot:not([name])')!;
}

function getContentLabelElements(element: AriaAccordionElement): Element[] {
  const ids = getContentSlot(element).getAttribute('aria-labelledby') ?? '';
  const root = element.renderRoot;
  return ids
    .split(/\s+/)
    .filter((id) => id)
    .map((id) => root.querySelector(`#${CSS.escape(id)}`))
    .filter((element): element is Element => element !== null);
}

function pressEnter(element: AriaAccordionElement) {
  const button = getButton(element);
  button.focus();
  button.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter'}));
  button.click();
  button.dispatchEvent(new KeyboardEvent('keyup', {key: 'Enter'}));
}

function pressSpace(element: AriaAccordionElement) {
  const button = getButton(element);
  button.focus();
  button.dispatchEvent(new KeyboardEvent('keydown', {key: ' '}));
  button.dispatchEvent(new KeyboardEvent('keyup', {key: ' '}));
  button.click();
}

describe('md-aria-accordion', () => {
  const env = new Environment();

  async function setUpTest(
    template = html`
      <md-aria-accordion>
        <span slot="header">Title</span>
        <div class="content">Content</div>
      </md-aria-accordion>
    `,
  ) {
    const root = env.render(template);
    await env.waitForStability();

    const accordions = Array.from(root.querySelectorAll('md-aria-accordion'));
    const headers = accordions.map(
      (accordion) => accordion.querySelector<HTMLElement>('[slot="header"]')!,
    );
    const contents = accordions.map(
      (accordion) => accordion.querySelector<HTMLElement>('.content')!,
    );
    return {
      root,
      accordions,
      accordion: accordions[0],
      headers,
      header: headers[0],
      contents,
      content: contents[0],
    };
  }

  function openStates(accordions: AriaAccordionElement[]): boolean[] {
    return accordions.map((accordion) => accordion.open);
  }

  describe('open', () => {
    it('is closed by default', async () => {
      const {accordion} = await setUpTest();

      expect(accordion.open).toBeFalse();
      expect(accordion.hasAttribute('open')).toBeFalse();
    });

    it('hides content when closed', async () => {
      const {content} = await setUpTest();

      expect(content.checkVisibility()).toBeFalse();
    });

    it('shows content when open', async () => {
      const {content} = await setUpTest(html`
        <md-aria-accordion open>
          <span slot="header">Title</span>
          <div class="content">Content</div>
        </md-aria-accordion>
      `);

      expect(content.checkVisibility()).toBeTrue();
    });

    it('toggles content visibility when the property changes', async () => {
      const {accordion, content} = await setUpTest();

      accordion.open = true;
      await accordion.updateComplete;
      expect(content.checkVisibility()).toBeTrue();

      accordion.open = false;
      await accordion.updateComplete;
      expect(content.checkVisibility()).toBeFalse();
    });

    // TODO: Use an accessibility testing tool to assert behavior.
    it('updates aria-expanded on the button', async () => {
      const {accordion} = await setUpTest();
      const button = getButton(accordion);

      expect(button.getAttribute('aria-expanded')).toBe('false');

      accordion.open = true;
      await accordion.updateComplete;
      expect(button.getAttribute('aria-expanded')).toBe('true');
    });

    it('toggles when the button is clicked', async () => {
      const {accordion, content} = await setUpTest();

      getButton(accordion).click();
      await accordion.updateComplete;
      expect(accordion.open).toBeTrue();
      expect(content.checkVisibility()).toBeTrue();

      getButton(accordion).click();
      await accordion.updateComplete;
      expect(accordion.open).toBeFalse();
      expect(content.checkVisibility()).toBeFalse();
    });

    it('toggles when the header is clicked', async () => {
      const {accordion, header} = await setUpTest();

      header.click();

      expect(accordion.open).toBeTrue();
    });

    it('does not toggle when the content is clicked', async () => {
      const {accordion, content} = await setUpTest(html`
        <md-aria-accordion open>
          <span slot="header">Title</span>
          <div class="content">Content</div>
        </md-aria-accordion>
      `);

      content.click();

      expect(accordion.open).toBeTrue();
    });

    it('does not toggle when the click is canceled on the accordion', async () => {
      const {accordion} = await setUpTest();
      accordion.addEventListener('click', (event) => {
        event.preventDefault();
      });

      getButton(accordion).click();
      await accordion.updateComplete;

      expect(accordion.open).toBeFalse();
      expect(accordion.hasAttribute('open')).toBeFalse();
    });

    it('does not toggle when the click is canceled by an ancestor', async () => {
      const {root, accordion} = await setUpTest();
      root.addEventListener('click', (event) => {
        event.preventDefault();
      });

      getButton(accordion).click();
      await accordion.updateComplete;

      expect(accordion.open).toBeFalse();
      expect(accordion.hasAttribute('open')).toBeFalse();
    });

    it('toggles when an ancestor stops propagation of the click', async () => {
      const {root, accordion} = await setUpTest();
      root.addEventListener('click', (event) => {
        event.stopPropagation();
      });

      getButton(accordion).click();

      expect(accordion.open).toBeTrue();
    });

    it('does not toggle an outer accordion when a nested accordion is clicked', async () => {
      const {accordions} = await setUpTest(html`
        <md-aria-accordion open>
          <span slot="header">Outer</span>
          <md-aria-accordion class="content">
            <span slot="header">Inner</span>
          </md-aria-accordion>
        </md-aria-accordion>
      `);
      const outerEvents: ToggleEvent[] = [];
      accordions[0].addEventListener('toggle', (event) => {
        outerEvents.push(event as ToggleEvent);
      });

      getButton(accordions[1]).click();

      expect(openStates(accordions)).toEqual([true, true]);
      expect(outerEvents).toEqual([]);
    });

    it('toggles immediately', async () => {
      const {root, accordion} = await setUpTest();
      const openDuringAncestorListener: boolean[] = [];
      root.addEventListener('click', () => {
        openDuringAncestorListener.push(accordion.open);
      });

      getButton(accordion).click();
      await accordion.updateComplete;

      expect(openDuringAncestorListener).toEqual([true]);
      expect(accordion.open).toBeTrue();
    });

    it('reverts immediately if the click event is cancelled', async () => {
      const {root, accordion} = await setUpTest();
      const openDuringAncestorListener: boolean[] = [];
      root.addEventListener('click', (e: Event) => {
        openDuringAncestorListener.push(accordion.open);
        e.preventDefault();
      });

      getButton(accordion).click();
      await accordion.updateComplete;

      expect(openDuringAncestorListener).toEqual([true]);
      expect(accordion.open).toBeFalse();
    });

    describe('reflection', () => {
      it('reflects the property to the attribute', async () => {
        const {accordion} = await setUpTest();

        accordion.open = true;
        await accordion.updateComplete;
        expect(accordion.hasAttribute('open')).toBeTrue();

        accordion.open = false;
        await accordion.updateComplete;
        expect(accordion.hasAttribute('open')).toBeFalse();
      });

      it('updates the property from the attribute', async () => {
        const {accordion, content} = await setUpTest();

        accordion.setAttribute('open', '');
        expect(accordion.open).toBeTrue();
        await accordion.updateComplete;
        expect(content.checkVisibility()).toBeTrue();

        accordion.removeAttribute('open');
        expect(accordion.open).toBeFalse();
        await accordion.updateComplete;
        expect(content.checkVisibility()).toBeFalse();
      });

      it('reflects user toggles to the attribute', async () => {
        const {accordion} = await setUpTest();

        getButton(accordion).click();
        await accordion.updateComplete;
        expect(accordion.hasAttribute('open')).toBeTrue();

        getButton(accordion).click();
        await accordion.updateComplete;
        expect(accordion.hasAttribute('open')).toBeFalse();
      });
    });
  });

  describe(':state(open)', () => {
    it('does not match when closed', async () => {
      const {accordion} = await setUpTest();

      expect(accordion.matches(':state(open)')).toBeFalse();
    });

    it('matches when initially open', async () => {
      const {accordion} = await setUpTest(html`
        <md-aria-accordion open></md-aria-accordion>
      `);

      expect(accordion.matches(':state(open)')).toBeTrue();
    });

    it('follows the open property', async () => {
      const {accordion} = await setUpTest();

      accordion.open = true;
      await accordion.updateComplete;
      expect(accordion.matches(':state(open)')).toBeTrue();

      accordion.open = false;
      await accordion.updateComplete;
      expect(accordion.matches(':state(open)')).toBeFalse();
    });

    it('follows user toggles', async () => {
      const {accordion} = await setUpTest();

      getButton(accordion).click();
      await accordion.updateComplete;
      expect(accordion.matches(':state(open)')).toBeTrue();

      getButton(accordion).click();
      await accordion.updateComplete;
      expect(accordion.matches(':state(open)')).toBeFalse();
    });

    it('is removed when closed by another accordion in the group', async () => {
      const {accordions} = await setUpTest(html`
        <md-aria-accordion name="group" open></md-aria-accordion>
        <md-aria-accordion name="group"></md-aria-accordion>
      `);

      accordions[1].open = true;
      await env.waitForStability();

      expect(accordions[0].matches(':state(open)')).toBeFalse();
      expect(accordions[1].matches(':state(open)')).toBeTrue();
    });
  });

  describe('name', () => {
    describe('ungrouped accordions', () => {
      it('accordions without a name may all be open', async () => {
        const {accordions} = await setUpTest(html`
          <md-aria-accordion></md-aria-accordion>
          <md-aria-accordion></md-aria-accordion>
          <md-aria-accordion></md-aria-accordion>
        `);

        for (const accordion of accordions) {
          accordion.open = true;
        }

        expect(openStates(accordions)).toEqual([true, true, true]);
      });

      it('accordions with an empty name may all be open', async () => {
        const {accordions} = await setUpTest(html`
          <md-aria-accordion name=""></md-aria-accordion>
          <md-aria-accordion name=""></md-aria-accordion>
          <md-aria-accordion name=""></md-aria-accordion>
        `);

        for (const accordion of accordions) {
          accordion.open = true;
        }

        expect(openStates(accordions)).toEqual([true, true, true]);
      });

      it('accordions without a name are unaffected by user toggles of others', async () => {
        const {accordions} = await setUpTest(html`
          <md-aria-accordion open></md-aria-accordion>
          <md-aria-accordion name=""></md-aria-accordion>
          <md-aria-accordion></md-aria-accordion>
        `);

        getButton(accordions[1]).click();
        getButton(accordions[2]).click();

        expect(openStates(accordions)).toEqual([true, true, true]);
      });

      it('accordions without a name are unaffected by a named group', async () => {
        const {accordions} = await setUpTest(html`
          <md-aria-accordion open></md-aria-accordion>
          <md-aria-accordion name="" open></md-aria-accordion>
          <md-aria-accordion name="group"></md-aria-accordion>
        `);

        accordions[2].open = true;

        expect(openStates(accordions)).toEqual([true, true, true]);
      });

      it('treats a missing name the same as an empty name', async () => {
        const {accordions} = await setUpTest(html`
          <md-aria-accordion></md-aria-accordion>
          <md-aria-accordion name=""></md-aria-accordion>
        `);

        accordions[0].open = true;
        accordions[1].open = true;
        expect(openStates(accordions)).toEqual([true, true]);

        // Changing a name from missing to empty, or empty to missing, does not
        // cause either to close.
        accordions[0].setAttribute('name', '');
        accordions[1].removeAttribute('name');
        expect(openStates(accordions)).toEqual([true, true]);
      });
    });

    describe('exclusivity', () => {
      function renderGroup() {
        return setUpTest(html`
          <md-aria-accordion name="group">
            <div class="content">Content 1</div>
          </md-aria-accordion>
          <md-aria-accordion name="group">
            <div class="content">Content 2</div>
          </md-aria-accordion>
          <md-aria-accordion name="group">
            <div class="content">Content 3</div>
          </md-aria-accordion>
          <md-aria-accordion name="other">
            <div class="content">Content 4</div>
          </md-aria-accordion>
        `);
      }

      it('closes others in the group when opened programmatically', async () => {
        const {accordions} = await renderGroup();

        accordions[0].open = true;
        expect(openStates(accordions)).toEqual([true, false, false, false]);

        accordions[1].open = true;
        expect(openStates(accordions)).toEqual([false, true, false, false]);

        accordions[2].open = true;
        expect(openStates(accordions)).toEqual([false, false, true, false]);
      });

      it('closes others in the group when opened via the attribute', async () => {
        const {accordions} = await renderGroup();

        accordions[0].setAttribute('open', '');
        await env.waitForStability();
        accordions[1].setAttribute('open', '');
        await env.waitForStability();

        expect(openStates(accordions)).toEqual([false, true, false, false]);
        expect(accordions[0].hasAttribute('open')).toBeFalse();
        expect(accordions[1].hasAttribute('open')).toBeTrue();
      });

      it('updates attributes and visibility of accordions closed by the group', async () => {
        const {accordions, contents} = await renderGroup();

        accordions[0].open = true;
        await env.waitForStability();
        accordions[1].open = true;
        await env.waitForStability();

        expect(accordions[0].hasAttribute('open')).toBeFalse();
        expect(contents[0].checkVisibility()).toBeFalse();
        expect(contents[1].checkVisibility()).toBeTrue();
        expect(getButton(accordions[0]).getAttribute('aria-expanded')).toBe(
          'false',
        );
      });

      it('closes others in the group when opened by the user', async () => {
        const {accordions} = await renderGroup();

        getButton(accordions[0]).click();
        expect(openStates(accordions)).toEqual([true, false, false, false]);

        getButton(accordions[1]).click();
        expect(openStates(accordions)).toEqual([false, true, false, false]);

        getButton(accordions[2]).click();
        expect(openStates(accordions)).toEqual([false, false, true, false]);
      });

      it('allows the user to close the open accordion in a group', async () => {
        const {accordions} = await renderGroup();

        getButton(accordions[0]).click();
        await env.waitForStability();
        getButton(accordions[0]).click();

        expect(openStates(accordions)).toEqual([false, false, false, false]);
      });

      it('does not affect accordions in a different group', async () => {
        const {accordions} = await renderGroup();

        accordions[3].open = true;
        await env.waitForStability();
        accordions[0].open = true;
        await env.waitForStability();
        getButton(accordions[1]).click();

        expect(openStates(accordions)).toEqual([false, true, false, true]);
      });

      it('closes an inserted open accordion if the group already has an open accordion', async () => {
        const {root, accordions} = await renderGroup();

        accordions[0].open = true;
        await env.waitForStability();

        const inserted = document.createElement('md-aria-accordion');
        inserted.setAttribute('name', 'group');
        inserted.setAttribute('open', '');
        root.appendChild(inserted);
        const all = [...accordions, inserted];
        await env.waitForStability();

        expect(openStates(all)).toEqual([true, false, false, false, false]);
        expect(inserted.hasAttribute('open')).toBeFalse();
        expect(inserted.matches(':state(open)')).toBeFalse();
      });

      it('keeps an inserted open accordion open if no other accordion in the group is open', async () => {
        const {root, accordions} = await renderGroup();

        const inserted = document.createElement('md-aria-accordion');
        inserted.setAttribute('name', 'group');
        inserted.setAttribute('open', '');
        root.appendChild(inserted);
        const all = [...accordions, inserted];

        expect(openStates(all)).toEqual([false, false, false, false, true]);
      });

      it('closes an open accordion when its name changes to that of a group with an open accordion', async () => {
        const {accordions} = await renderGroup();

        accordions[0].open = true;
        accordions[3].open = true;
        await env.waitForStability();

        accordions[3].setAttribute('name', 'group');

        expect(openStates(accordions)).toEqual([true, false, false, false]);
      });

      it('does not close others in the group when a closed accordion is set to closed', async () => {
        const {accordions} = await renderGroup();

        accordions[0].open = true;
        await env.waitForStability();

        accordions[1].open = false;

        expect(openStates(accordions)).toEqual([true, false, false, false]);
      });

      it('groups accordions whose name is set via the property', async () => {
        const {accordions} = await setUpTest(html`
          <md-aria-accordion></md-aria-accordion>
          <md-aria-accordion></md-aria-accordion>
        `);

        accordions[0].name = 'group';
        accordions[1].name = 'group';
        accordions[0].open = true;
        await env.waitForStability();
        accordions[1].open = true;

        expect(openStates(accordions)).toEqual([false, true]);
      });

      it('groups accordions whose name is set via the property before they update', async () => {
        const {accordions} = await setUpTest(html`
          <md-aria-accordion></md-aria-accordion>
          <md-aria-accordion></md-aria-accordion>
        `);

        accordions[0].name = 'group';
        accordions[1].name = 'group';
        accordions[0].open = true;
        accordions[1].open = true;

        expect(openStates(accordions)).toEqual([false, true]);
      });
    });
  });

  describe('toggle event', () => {
    const userActivations: Array<{
      name: string;
      activate: (element: AriaAccordionElement) => void;
    }> = [
      {name: 'click', activate: (element) => getButton(element).click()},
      {name: 'Enter key', activate: (element) => pressEnter(element)},
      {name: 'Space key', activate: (element) => pressSpace(element)},
    ];

    for (const {name, activate} of userActivations) {
      describe(`via ${name}`, () => {
        it('is dispatched with oldState "closed" and newState "open" when opened', async () => {
          const {accordion} = await setUpTest();
          const events: ToggleEvent[] = [];
          accordion.addEventListener('toggle', (event) => {
            events.push(event as ToggleEvent);
          });

          activate(accordion);

          expect(accordion.open).toBeTrue();
          expect(events).toEqual([jasmine.any(ToggleEvent)]);
          expect(events).toEqual([
            jasmine.objectContaining({
              oldState: 'closed',
              newState: 'open',
            }),
          ]);
        });

        it('is dispatched with oldState "open" and newState "closed" when closed', async () => {
          const {accordion} = await setUpTest(html`
            <md-aria-accordion open></md-aria-accordion>
          `);
          const events: ToggleEvent[] = [];
          accordion.addEventListener('toggle', (event) => {
            events.push(event as ToggleEvent);
          });

          activate(accordion);

          expect(accordion.open).toBeFalse();
          expect(events).toEqual([jasmine.any(ToggleEvent)]);
          expect(events).toEqual([
            jasmine.objectContaining({
              oldState: 'open',
              newState: 'closed',
            }),
          ]);
        });
      });
    }

    it('is dispatched after the open property has been updated', async () => {
      const {accordion} = await setUpTest();
      const openDuringEvent: boolean[] = [];
      accordion.addEventListener('toggle', () => {
        openDuringEvent.push(accordion.open);
      });

      getButton(accordion).click();
      getButton(accordion).click();

      expect(openDuringEvent).toEqual([true, false]);
    });

    it('is not dispatched when the click is canceled', async () => {
      const {root, accordion} = await setUpTest();
      const events: ToggleEvent[] = [];
      accordion.addEventListener('toggle', (event) => {
        events.push(event as ToggleEvent);
      });
      root.addEventListener('click', (event) => {
        event.preventDefault();
      });

      getButton(accordion).click();
      pressEnter(accordion);
      pressSpace(accordion);

      expect(events).toEqual([]);
      expect(accordion.open).toBeFalse();
    });

    it('is not dispatched when the open property is set', async () => {
      const {accordion} = await setUpTest();
      const events: ToggleEvent[] = [];
      accordion.addEventListener('toggle', (event) => {
        events.push(event as ToggleEvent);
      });

      accordion.open = true;
      await accordion.updateComplete;
      accordion.open = false;

      expect(events).toEqual([]);
    });

    it('is not dispatched when the open attribute is changed', async () => {
      const {accordion} = await setUpTest();
      const events: ToggleEvent[] = [];
      accordion.addEventListener('toggle', (event) => {
        events.push(event as ToggleEvent);
      });

      accordion.setAttribute('open', '');
      await accordion.updateComplete;
      accordion.removeAttribute('open');

      expect(events).toEqual([]);
    });

    it('is not dispatched on an accordion closed programmatically by its group', async () => {
      const {accordions} = await setUpTest(html`
        <md-aria-accordion name="group" open></md-aria-accordion>
        <md-aria-accordion name="group"></md-aria-accordion>
      `);
      const firstEvents: ToggleEvent[] = [];
      accordions[0].addEventListener('toggle', (event) => {
        firstEvents.push(event as ToggleEvent);
      });
      const secondEvents: ToggleEvent[] = [];
      accordions[1].addEventListener('toggle', (event) => {
        secondEvents.push(event as ToggleEvent);
      });

      accordions[1].open = true;

      expect(openStates(accordions)).toEqual([false, true]);
      expect(firstEvents).toEqual([]);
      expect(secondEvents).toEqual([]);
    });

    it('is only dispatched on the accordion the user toggled when it closes another in its group', async () => {
      const {accordions} = await setUpTest(html`
        <md-aria-accordion name="group" open></md-aria-accordion>
        <md-aria-accordion name="group"></md-aria-accordion>
      `);
      const firstEvents: ToggleEvent[] = [];
      accordions[0].addEventListener('toggle', (event) => {
        firstEvents.push(event as ToggleEvent);
      });
      const secondEvents: ToggleEvent[] = [];
      accordions[1].addEventListener('toggle', (event) => {
        secondEvents.push(event as ToggleEvent);
      });

      getButton(accordions[1]).click();

      expect(openStates(accordions)).toEqual([false, true]);
      expect(firstEvents).toEqual([]);
      expect(secondEvents).toEqual([
        jasmine.objectContaining({oldState: 'closed', newState: 'open'}),
      ]);
    });

    it('is not dispatched when an inserted accordion is closed by its group', async () => {
      const {root, accordions} = await setUpTest(html`
        <md-aria-accordion name="group" open></md-aria-accordion>
      `);
      const existingEvents: ToggleEvent[] = [];
      accordions[0].addEventListener('toggle', (event) => {
        existingEvents.push(event as ToggleEvent);
      });

      const inserted = document.createElement('md-aria-accordion');
      inserted.setAttribute('name', 'group');
      inserted.setAttribute('open', '');
      const insertedEvents: ToggleEvent[] = [];
      inserted.addEventListener('toggle', (event) => {
        insertedEvents.push(event as ToggleEvent);
      });
      root.appendChild(inserted);

      expect(inserted.open).toBeFalse();
      expect(existingEvents).toEqual([]);
      expect(insertedEvents).toEqual([]);
    });
  });

  describe('headingLevel', () => {
    it('does not wrap the button in a heading by default', async () => {
      const {accordion} = await setUpTest();

      expect(getHeading(accordion)).toBeNull();
    });

    it('does not set region semantics on the content by default', async () => {
      const {accordion} = await setUpTest();
      const slot = getContentSlot(accordion);

      expect(slot.hasAttribute('role')).toBeFalse();
      expect(slot.hasAttribute('aria-labelledby')).toBeFalse();
    });

    for (const level of [1, 6, 7, 10]) {
      describe(`set to ${level}`, () => {
        async function setUpHeadingTest() {
          return setUpTest(html`
            <md-aria-accordion .headingLevel=${level}>
              <span slot="header">Title</span>
              <div class="content">Content</div>
            </md-aria-accordion>
          `);
        }

        it(`wraps the button in a level ${level} heading`, async () => {
          const {accordion} = await setUpHeadingTest();

          expect(getHeadingLevel(accordion)).toBe(level);
          expect(
            getHeading(accordion)?.contains(getButton(accordion)),
          ).toBeTrue();
        });

        it('gives the content role="region" labelled by the button', async () => {
          const {accordion} = await setUpHeadingTest();

          expect(getContentSlot(accordion).getAttribute('role')).toBe('region');
          expect(getContentLabelElements(accordion)).toEqual([
            getButton(accordion),
          ]);
        });
      });
    }

    it('updates the heading when headingLevel changes', async () => {
      const {accordion} = await setUpTest();

      accordion.headingLevel = 2;
      await accordion.updateComplete;
      expect(getHeadingLevel(accordion)).toBe(2);
      expect(getHeading(accordion)?.contains(getButton(accordion))).toBeTrue();
      expect(getContentSlot(accordion).getAttribute('role')).toBe('region');

      accordion.headingLevel = 4;
      await accordion.updateComplete;
      expect(getHeadingLevel(accordion)).toBe(4);
      expect(getHeading(accordion)?.contains(getButton(accordion))).toBeTrue();

      accordion.headingLevel = null;
      await accordion.updateComplete;
      expect(getHeading(accordion)).toBeNull();
      expect(getContentSlot(accordion).hasAttribute('role')).toBeFalse();
      expect(
        getContentSlot(accordion).hasAttribute('aria-labelledby'),
      ).toBeFalse();
    });

    for (const level of [-1, 0]) {
      it(`does not set region semantics on the content when set to unsupported level ${level}`, async () => {
        const {accordion} = await setUpTest(html`
          <md-aria-accordion .headingLevel=${level}></md-aria-accordion>
        `);
        const slot = getContentSlot(accordion);

        expect(getHeading(accordion)).toBeNull();
        expect(slot.hasAttribute('role')).toBeFalse();
        expect(slot.hasAttribute('aria-labelledby')).toBeFalse();
      });
    }

    it('keeps the button focused when a heading is added', async () => {
      const {accordion} = await setUpTest();
      getButton(accordion).focus();

      accordion.headingLevel = 2;
      await accordion.updateComplete;

      expect(accordion.shadowRoot!.activeElement).toBe(getButton(accordion));
    });

    it('keeps the button focused when a heading is removed', async () => {
      const {accordion} = await setUpTest(html`
        <md-aria-accordion .headingLevel=${2}></md-aria-accordion>
      `);
      getButton(accordion).focus();

      accordion.headingLevel = null;
      await accordion.updateComplete;

      expect(accordion.shadowRoot!.activeElement).toBe(getButton(accordion));
    });

    it('wraps the button in a heading when set via the attribute', async () => {
      const {accordion} = await setUpTest(html`
        <md-aria-accordion heading-level="3"></md-aria-accordion>
      `);

      expect(getHeadingLevel(accordion)).toBe(3);
      expect(getHeading(accordion)?.contains(getButton(accordion))).toBeTrue();
      expect(getContentSlot(accordion).getAttribute('role')).toBe('region');
    });
  });
});
