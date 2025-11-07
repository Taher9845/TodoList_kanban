import React, { useState } from 'react';
import { getInitials } from '../../utils/task.utils';

interface AvatarProps {
  name: string;
  src?: string;
  size?: 'sm' | 'md' | 'lg';
  color?: string;
  variant?: 'solid' | 'soft';
  className?: string;
}

const Avatar: React.FC<AvatarProps> = ({
  name,
  src,
  size = 'md',
  color,
  variant = 'solid',
  className = '',
}) => {
  const [imageFailed, setImageFailed] = useState(false);

  const fallbackColor = color || '#3b82f6';
  const textStyle =
    variant === 'solid'
      ? 'text-white'
      : 'text-neutral-800 border border-neutral-300';

  const sizeClasses = {
    sm: 'w-6 h-6 text-xs',
    md: 'w-8 h-8 text-sm',
    lg: 'w-10 h-10 text-base',
  };

  return (
    <div
      role="img"
      aria-label={`Avatar for ${name}`}
      className={`relative inline-flex items-center justify-center rounded-full font-semibold ${sizeClasses[size]} ${textStyle} ${className}`}
      style={{
        backgroundColor: variant === 'solid' ? fallbackColor : `${fallbackColor}20`,
      }}
    >
      {src && !imageFailed ? (
        <img
          src={src}
          alt={`Avatar of ${name}`}
          onError={() => setImageFailed(true)}
          className="absolute inset-0 w-full h-full object-cover rounded-full"
        />
      ) : (
        getInitials(name)
      )}
    </div>
  );
};

export default Avatar;
