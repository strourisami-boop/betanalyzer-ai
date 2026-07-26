import { Link } from 'react-router-dom';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
type Size = 'sm' | 'md' | 'lg';

interface BaseProps {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
  className?: string;
}

const variantClasses: Record<Variant, string> = {
  primary: 'bg-brand-primary text-white hover:bg-blue-600 shadow-glow',
  secondary: 'bg-brand-secondary text-white hover:bg-emerald-600',
  ghost: 'bg-white/5 text-slate-200 hover:bg-white/10 border border-white/10',
  danger: 'bg-brand-danger text-white hover:bg-red-600',
  outline: 'border border-brand-primary/50 text-brand-primary hover:bg-brand-primary/10',
};

const sizeClasses: Record<Size, string> = {
  sm: 'px-3.5 py-2 text-sm',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-7 py-3.5 text-base',
};

const base = 'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]';

interface ButtonProps extends Omit<BaseProps, 'children'>, ButtonHTMLAttributes<HTMLButtonElement> {}

export function Button({ variant = 'primary', size = 'md', className, children, ...props }: ButtonProps) {
  return (
    <button className={cn(base, variantClasses[variant], sizeClasses[size], className)} {...props}>
      {children}
    </button>
  );
}

interface LinkButtonProps extends BaseProps {
  to: string;
}

export function LinkButton({ variant = 'primary', size = 'md', className, children, to }: LinkButtonProps) {
  return (
    <Link to={to} className={cn(base, variantClasses[variant], sizeClasses[size], className)}>
      {children}
    </Link>
  );
}
