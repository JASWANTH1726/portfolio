import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
  className?: string;
}

type NativeButtonProps = BaseProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

type AnchorButtonProps = BaseProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  };

export type ButtonProps = NativeButtonProps | AnchorButtonProps;

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#c91425] text-[#f7f7f7] border border-[#c91425] hover:bg-[#ff3030] hover:border-[#ff3030] shadow-[0_8px_24px_rgba(201,20,37,0.3)]',
  secondary:
    'bg-white/5 text-[#f7f7f7] border border-white/20 hover:border-[#ff3030]/75 hover:bg-white/10',
  ghost:
    'bg-transparent text-white/80 border border-transparent hover:text-white hover:bg-white/8',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-9 px-3.5 py-1.5 text-xs tracking-[0.12em]',
  md: 'min-h-11 px-5 py-2.5 text-xs tracking-[0.12em]',
  lg: 'min-h-12 px-6 py-3 text-sm tracking-[0.1em]',
};

export function Button(props: ButtonProps) {
  const {
    variant = 'secondary',
    size = 'md',
    className = '',
    children,
    ...rest
  } = props;

  const classes = [
    'inline-flex items-center justify-center gap-2 rounded-full font-semibold uppercase transition-all duration-200 cursor-pointer select-none',
    'hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:pointer-events-none',
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  if (typeof props.href === 'string') {
    const anchorProps = rest as AnchorHTMLAttributes<HTMLAnchorElement>;
    return (
      <a className={classes} {...anchorProps}>
        {children}
      </a>
    );
  }

  const buttonProps = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button type={buttonProps.type ?? 'button'} className={classes} {...buttonProps}>
      {children}
    </button>
  );
}
