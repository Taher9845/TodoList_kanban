import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  iconOnly?: boolean;
}

const Button: React.FC<ButtonProps> = ({
  children,
  loading = false,
  variant = 'primary',
  size = 'md',
  iconOnly = false,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center rounded-lg font-medium transition-all duration-150 focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed';

  const variants: Record<string, string> = {
    primary: 'bg-primary-600 text-white hover:bg-primary-700',
    secondary: 'bg-neutral-200 text-neutral-800 hover:bg-neutral-300',
    outline: 'border border-neutral-300 text-neutral-700 hover:bg-neutral-100 bg-transparent',
    danger: 'bg-red-600 text-white hover:bg-red-700',
  };

  const sizes: Record<string, string> = {
    sm: 'text-sm px-2.5 py-1.5',
    md: 'text-sm px-4 py-2',
    lg: 'text-base px-5 py-2.5',
  };

  return (
    <button
      type="button"
      disabled={disabled || loading}
      aria-busy={loading}
      aria-disabled={disabled || loading}
      className={[
        baseStyles,
        variants[variant],
        sizes[size],
        iconOnly ? 'aspect-square p-2' : '',
        loading ? 'cursor-wait opacity-75' : '',
        className,
      ].join(' ')}
      {...props}
    >
      {loading && (
        <Loader2
          size={18}
          className={children ? 'animate-spin mr-2' : 'animate-spin'}
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
};

export default Button;
