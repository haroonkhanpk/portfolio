import { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  title?: string;
  className?: string;
}

export function ResilientImage({ src, alt, title, className = '' }: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`w-full h-full bg-surface-container-high flex flex-col items-center justify-center gap-3 p-6 text-center ${className}`}
      >
        <div className="w-12 h-12 rounded-sm border border-outline bg-surface flex items-center justify-center text-primary">
          <ImageOff className="w-5 h-5" aria-hidden="true" />
        </div>
        {title && (
          <span className="font-title text-sm font-semibold uppercase tracking-wider text-on-surface">
            {title}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
