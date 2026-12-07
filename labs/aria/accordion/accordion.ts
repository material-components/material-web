/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {CSSResultOrNative, LitElement, css, html, nothing} from 'lit';
import {property} from 'lit/decorators.js';
import {
  afterDispatch,
  setupDispatchHooks,
} from '../../../internal/events/dispatch-hooks.js';
import {
  mixinCustomStateSet,
  toggleState,
} from '../../behaviors/custom-state-set.js';
import {mixinElementInternals} from '../../behaviors/element-internals.js';

const baseClass = mixinCustomStateSet(mixinElementInternals(LitElement));

/**
 * An expandable accordion item.
 *
 * @fires {ToggleEvent} toggle - Dispatched when the item is opened or closed by
 *     the user.
 * @csspart button - The button that opens the item. This button's `::before`
 *     produces the disclosure triangle.
 * @cssstate open - Set when the item is open.
 */
export class AriaAccordionElement extends baseClass {
  /** @nocollapse */
  static override styles: CSSResultOrNative[] = [
    css`
      :host {
        --icon: '\u25B6'; /* &rtrif; */

        display: flex;
        flex-direction: column;
        align-items: stretch;
      }

      :host(:state(open)) {
        --icon: '\u25BC'; /* &dtrif; */
      }

      #heading {
        display: contents;
      }

      button {
        all: unset;

        display: inline-flex;
        align-items: center;
        gap: 1ch;

        &:focus-visible {
          outline: 1px auto AccentColor;
        }

        &::before {
          content: var(--icon) / '';
          font-size: 0.75em;
        }
      }

      slot:not([name]) {
        display: none;

        :host(:state(open)) & {
          display: flex;
        }
      }
    `,
  ];

  /** True if the accordion is open. */
  @property({type: Boolean, reflect: true})
  get open(): boolean {
    return this.internalOpen;
  }
  set open(value: boolean) {
    if (this.setInternalOpen(value)) {
      this.ensureExclusivity(true);
    }
  }

  /**
   * Only one accordion in a root with the same, non-empty name may be at a
   * time.
   */
  @property({type: String, reflect: true})
  get name(): string | null {
    return this.internalName;
  }
  set name(value: string | null) {
    const oldValue = this.internalName;
    this.internalName = value;
    this.ensureExclusivity(false);
    this.requestUpdate('name', oldValue); // Remove when Lit 2 support is dropped.
  }

  /**
   * If set, the button is wrapped in a heading with this level, which should be
   * an integer greater than or equal to 1.
   */
  @property({type: Number, useDefault: true, attribute: 'heading-level'})
  headingLevel: number | null = null;

  private internalOpen = false;
  private internalName: string | null = null;

  constructor() {
    super();

    this[toggleState]('open', false);

    setupDispatchHooks(this, 'click');
  }

  /**
   * Sets the internal `open` state and returns true if the state was toggled
   * from false to true (i.e. when other accordions' `open` state may need to be
   * updated to maintain exclusivity).
   */
  private setInternalOpen(value: boolean): boolean {
    const oldValue = this.internalOpen;
    this.internalOpen = value;
    this[toggleState]('open', this.internalOpen);
    this.requestUpdate('open', oldValue); // Remove when Lit 2 support is dropped.
    return !oldValue && value;
  }

  private handleClick(event: Event) {
    const wasOpen = this.open;
    this.open = !wasOpen;
    afterDispatch(event, () => {
      if (event.defaultPrevented) {
        this.open = wasOpen;
        return;
      }

      this.dispatchEvent(
        new ToggleEvent('toggle', {
          oldState: wasOpen ? 'open' : 'closed',
          newState: wasOpen ? 'closed' : 'open',
        }),
      );
    });
  }

  override connectedCallback() {
    super.connectedCallback();
    this.ensureExclusivity(false);
  }

  /**
   * Implements both the "ensure details exclusivity by closing other elements
   * if needed" and "ensure details exclusivity by closing the given element if
   * needed" steps, switching based on the passed flag.
   */
  private ensureExclusivity(closeOthers: boolean) {
    // Do nothing if potentially closing this element and it is already closed.
    if (!closeOthers && !this.open) {
      return;
    }

    // Both `null` and the empty string imply that this element is not part of a
    // group.
    if (!this.name) {
      return;
    }

    const others = (this.getRootNode() as ParentNode).querySelectorAll(
      'md-aria-accordion',
    ) as NodeListOf<AriaAccordionElement>;
    for (const other of others) {
      if (other === this) {
        continue;
      }

      // Filter here instead of using an attribute selector in case it isn't
      // synced with the value.
      if (other.name !== this.name) {
        continue;
      }

      if (!other.internalOpen) {
        continue;
      }

      if (closeOthers) {
        other.setInternalOpen(false);
      } else {
        this.setInternalOpen(false);
        break;
      }
    }
  }

  protected override render() {
    const headingLevel =
      this.headingLevel !== null && this.headingLevel >= 1
        ? this.headingLevel
        : null;

    return html`
      <div
        id="heading"
        role="${headingLevel ? 'heading' : nothing}"
        aria-level="${headingLevel ?? nothing}">
        <button
          id="button"
          part="button"
          aria-expanded=${this.open}
          aria-controls="content"
          @click=${this.handleClick}>
          <slot name="header"></slot>
        </button>
      </div>
      <slot
        id="content"
        role=${headingLevel ? 'region' : nothing}
        aria-labelledby=${headingLevel ? 'button' : nothing}></slot>
    `;
  }
}
