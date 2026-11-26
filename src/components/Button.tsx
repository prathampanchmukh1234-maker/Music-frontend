import { forwardRef, type ButtonHTMLAttributes } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  iconOnly?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'theme-btn-primary hover:opacity-95',
  secondary:
    'bg-surface-alt text-ink border-[length:var(--border-width)] border-edge hover:bg-surface-active',
  ghost:
    'bg-transparent text-ink-muted border border-transparent hover:text-ink hover:bg-surface-alt',
  danger:
    'bg-danger text-danger-fg border-[length:var(--border-width)] border-edge hover:opacity-90',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[44px] sm:min-h-[36px] px-3 py-1.5 text-xs font-medium',
  md: 'min-h-[44px] px-4 py-2 text-sm font-medium',
  lg: 'min-h-[48px] px-5 py-2.5 text-base font-semibold',
};

const ICON_SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] p-1.5',
  md: 'min-h-[44px] min-w-[44px] p-2',
  lg: 'min-h-[48px] min-w-[48px] p-2.5',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'secondary',
      size = 'md',
      iconOnly = false,
      className = '',
      type = 'button',
      disabled,
      children,
      ...props
    },
    ref,
  ) => {
    const sizeClass = iconOnly ? ICON_SIZE_CLASSES[size] : SIZE_CLASSES[size];

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        className={[
          'inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0',
          'rounded-[var(--radius-control)] transition-[transform,opacity,background-color,color,box-shadow] duration-150',
          'theme-btn-press cursor-pointer select-none',
          'disabled:opacity-45 disabled:cursor-not-allowed disabled:transform-none',
          VARIANT_CLASSES[variant],
          sizeClass,
          className,
        ].join(' ')}
        {...props}
      >
        {children}
      </button>
    );
  },
);

Button.displayName = 'Button';
