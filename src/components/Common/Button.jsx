import { memo } from 'react';
import { cx } from '../../utils/helpers';

/**
 * variant: primary | secondary | ghost | danger
 * size: sm | md | lg
 */
export const Button = memo(function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}) {
  return (
    <button type="button" className={cx('btn', `btn--${variant}`, `btn--${size}`, className)} {...props}>
      {children}
    </button>
  );
});
