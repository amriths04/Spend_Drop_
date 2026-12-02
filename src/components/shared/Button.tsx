import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'glass' | 'accent';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  active?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const variantClasses = {
  primary:
    'bg-gradient-to-r from-indigo-600 via-indigo-500 to-indigo-600 hover:from-indigo-500 hover:via-indigo-600 hover:to-violet-600 text-white shadow-md shadow-indigo-500/25 hover:shadow-lg hover:shadow-indigo-500/35 border border-indigo-400/30 dark:border-indigo-300/20',
  secondary:
    'bg-white/80 dark:bg-white/[0.08] text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-white/[0.14] border border-black/5 dark:border-white/10 shadow-sm backdrop-blur-md hover:shadow-md hover:text-slate-900 dark:hover:text-white',
  danger:
    'bg-gradient-to-r from-rose-600 via-rose-500 to-red-600 hover:from-rose-500 hover:via-red-500 hover:to-rose-600 text-white shadow-md shadow-rose-500/25 hover:shadow-lg hover:shadow-rose-500/35 border border-rose-400/30 dark:border-rose-300/20',
  ghost:
    'bg-transparent text-slate-600 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white',
  accent:
    'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-500 text-white shadow-md shadow-amber-500/25 hover:shadow-lg hover:shadow-amber-500/35 border border-amber-400/30 dark:border-amber-300/20',
  glass:
    'text-[color:rgba(15,23,42,0.9)] dark:text-[color:rgba(255,255,255,0.92)] transition-colors',
};

const sizeClasses = {
  xs: 'px-2 py-0.5 text-[11px] leading-tight rounded-md',
  sm: 'px-3.5 py-1.5 text-sm rounded-xl',
  md: 'px-4 py-2 text-sm rounded-xl',
  lg: 'px-6 py-2.5 text-base rounded-xl',
};

export function Button({
  variant = 'primary',
  size = 'md',
  active = false,
  className = '',
  type = 'button',
  leftIcon,
  rightIcon,
  children,
  ...props
}: ButtonProps) {
  const glassClasses = active
    ? 'bg-black/10 dark:bg-white/20 text-slate-950 dark:text-white border border-black/10 dark:border-white/20 shadow-xs font-semibold'
    : 'border border-[color:rgba(0,0,0,0.08)] dark:border-[color:rgba(255,255,255,0.08)] hover:bg-[color:rgba(255,255,255,0.25)] dark:hover:bg-[color:rgba(255,255,255,0.08)]';

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-1.5 font-medium tracking-tight cursor-pointer select-none transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 ${variantClasses[variant]} ${sizeClasses[size]} ${variant === 'glass' ? glassClasses : ''} ${className}`}
      {...props}
    >
      {leftIcon && <span className="inline-flex shrink-0 items-center justify-center">{leftIcon}</span>}
      {children}
      {rightIcon && <span className="inline-flex shrink-0 items-center justify-center">{rightIcon}</span>}
    </button>
  );
}
