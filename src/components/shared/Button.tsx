interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'glass';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  active?: boolean;
}

const variantClasses = {
  primary: 'bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600',
  secondary: 'bg-gray-200 text-gray-800 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600',
  danger: 'bg-red-600 text-white hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600',
  ghost: 'bg-transparent text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800',
  glass: 'text-[color:rgba(15,23,42,0.9)] dark:text-[color:rgba(255,255,255,0.92)] transition-colors',
};

const sizeClasses = {
  xs: 'px-2 py-0.5 text-[11px] leading-none rounded-md',
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-base',
  lg: 'px-6 py-3 text-lg',
};

export function Button({ variant = 'primary', size = 'md', active = false, className = '', type = 'button', ...props }: ButtonProps & { type?: string }) {
  const glassClasses = active
    ? 'bg-[color:rgba(255,255,255,0.25)] dark:bg-[color:rgba(255,255,255,0.12)] border border-[color:rgba(255,255,255,0.4)] dark:border-[color:rgba(255,255,255,0.15)]'
    : 'border border-[color:rgba(0,0,0,0.08)] dark:border-[color:rgba(255,255,255,0.08)] hover:bg-[color:rgba(255,255,255,0.25)] dark:hover:bg-[color:rgba(255,255,255,0.08)]';

  return (
    <button
      type={type}
      className={`rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${variantClasses[variant]} ${sizeClasses[size]} ${variant === 'glass' ? glassClasses : ''} ${className}`}
      {...props}
    />
  );
}
