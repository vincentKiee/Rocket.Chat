import { useContext } from 'react';

import { IconButton, type IconButtonProps } from '../Button';
import { StepperContext } from './StepperContext';

export type StepperButtonProps = Omit<
	IconButtonProps,
	'variant' | 'size' | 'pressed' | 'is' | 'external' | 'color' | 'badge' | 'badgePosition' | 'aria-label' | 'aria-labelledby' | 'onClick'
> &
	({ 'aria-label': string } | { 'aria-labelledby': string });

/**
 * A secondary-button segment of a `Stepper` that moves its value one step.
 *
 * A disabled button keeps the focus when pressing it reaches the limit: it is announced as unavailable and ignores
 * presses until it is enabled again. See docs/proposals/focusable-disabled-controls.md.
 */
function StepperButton({ disabled, className, 'aria-describedby': describedBy, ...props }: StepperButtonProps) {
	const { size, valueId } = useContext(StepperContext);

	return (
		<IconButton
			{...props}
			// A disabled button drops its fill and blends into the value
			variant={disabled ? undefined : 'secondary'}
			size={size}
			aria-disabled={disabled || undefined}
			aria-describedby={describedBy ?? valueId}
			className={['rcx-stepper__button', className].filter(Boolean).join(' ')}
		/>
	);
}

export default StepperButton;
