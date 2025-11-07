import React, { useId } from 'react';

interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  error?: string;
  inputSize?: 'sm' | 'md' | 'lg';
  variant?: 'outline' | 'filled';
}

const Input: React.FC<InputProps> = ({
  label,
  error,
  inputSize = 'md',
  variant = 'outline',
  className = '',
  id,
  ...props
}) => {
  const generatedId = useId();
  const inputId = id || generatedId;

  const sizeClass = {
    sm: 'text-sm px-2 py-1.5',
    md: 'text-sm px-3 py-2',
    lg: 'text-base px-4 py-2.5',
  }[inputSize];

  const variantClass =
    variant === 'filled'
      ? 'bg-neutral-100 border-transparent focus:bg-white'
      : 'bg-white border border-neutral-300';

  const focusRing = error
    ? 'border-red-500 focus:ring-2 focus:ring-red-500'
    : 'focus:ring-0';

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="block mb-1 text-sm font-medium text-neutral-700"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        {...props}
        className={[
          'w-full rounded-lg outline-none',
          sizeClass,
          variantClass,
          focusRing,
          className,
        ].join(' ')}
      />
      {error && (
        <p className="mt-1 text-xs text-red-600 font-medium">{error}</p>
      )}
    </div>
  );
};

export default Input;
