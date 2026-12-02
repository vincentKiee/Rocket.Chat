# Proposal: controls that disable themselves while focused

A disabled control uses the native `disabled` attribute, unless pressing it can be what disables it: a stepper button
that reaches its limit, a toolbar or menu item. Such a control uses `aria-disabled='true'` instead and stays focusable.

- **Why.** A native `disabled` control loses the focus, and the browser drops it to the page. Pressing "Zoom out" until it
  disables would leave a keyboard or screen reader user nowhere. With `aria-disabled`, the control keeps the focus,
  stays in the tab order, and is announced as unavailable.
- **The component blocks activation.** `aria-disabled` changes only what assistive technology reports; the control still
  receives clicks and key presses. Don't call the handler while it is set.
- **It looks disabled.** Style `[aria-disabled='true']` the way the native disabled state looks, keep the focus ring,
  and use `GrayText` in forced colors.
- **Not a default.** A control that cannot disable itself while it has the focus, such as a form's submit button, keeps
  native `disabled`. Many steppers elsewhere use native `disabled` too; this rule is about keeping the focus, not about
  the kind of control.

## Where it is implemented: `Stepper`

`StepperButton`, in Fuselage's `Stepper`, is the first component that follows this rule. Its `disabled` prop sets
`aria-disabled` and keeps the button in the tab order. `IconButton` treats a button with `aria-disabled` as disabled
apart from the focus: it paints it disabled, keeps its focus ring, and ignores its presses, without submitting a form
or following a link. The stepper styles this state itself only in high-contrast mode (below).

It matters most for a stepper because the button that disables is the one being pressed:

- **Pressing reaches the limit.** Someone pressing "Zoom out" over and over has the focus on that button when it hits
  50%. With native `disabled`, focus would land on the page at that moment, and the next Tab would start again from the
  top of the page instead of moving to "Zoom in".
- **The limit is explained.** The value describes every button of the stepper, so the focused disabled button reads as
  "Zoom out, button, unavailable, 50%": the user hears that the button stopped working and why.
- **The way back is one Tab away.** The opposite button is the next tab stop, so the user can reverse without hunting for
  the control again.

The behavior is covered by the `Stepper` unit spec ("keeps the focus on a button that reaches its limit", "ignores
presses on a disabled button") and the `DisabledKeepsFocus` characterization story.

Other Fuselage controls still use native `disabled`. Adopting the rule for toolbars and menus is the open part of this
proposal.

## High-contrast mode

In Windows high-contrast mode (`forced-colors: active`) the browser replaces the page's colors with the few the user
picked. Two states of a control disabled through `aria-disabled` need a CSS system color there, which the browser maps
to the user's own choice. Both rules go inside `@media (forced-colors: active)`.

- **Disabled: `GrayText`.** The browser greys out a native `disabled` control in forced colors on its own. It doesn't
  treat `aria-disabled` as disabled, so without a rule the control looks exactly like an enabled one. `GrayText` is the
  system color for disabled text, and puts back what native `disabled` would have shown.
- **Focus: `Highlight`.** Fuselage draws the focus ring as a `box-shadow`. Forced colors remove `box-shadow`, and the
  border gets the same color in every state, so a focused button looks like an unfocused one. An `outline` survives,
  and `Highlight` is the system color for focus and selection. A control that keeps the focus while it is disabled
  needs the ring most, since that is where the user is.

`Stepper.styles.scss` sets both on `.rcx-stepper__button`. `Item.styles.scss` uses `Highlight` the same way for its drop
line and drop target, whose backgrounds forced colors remove.

This is not a Fuselage convention yet: the other buttons don't handle forced colors, so their focus ring disappears in
high-contrast mode too. Making `IconButton` and `Button` draw the outline themselves would remove the stepper's rules.

## References

- [WAI-ARIA Authoring Practices: focusability of disabled controls](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#focusabilityofdisabledcontrols)
  recommends keeping some disabled controls focusable, toolbar and menu items among them.
- [WAI-ARIA 1.2: `aria-disabled`](https://www.w3.org/TR/wai-aria-1.2/#aria-disabled) defines it for an element that is
  perceivable but not operable.
- [MDN: `aria-disabled`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-disabled)
  compares it with `disabled` and notes that the author has to block activation.
- [CSS-Tricks: making disabled buttons more inclusive](https://css-tricks.com/making-disabled-buttons-more-inclusive/)
  makes the case for focusable disabled buttons.
