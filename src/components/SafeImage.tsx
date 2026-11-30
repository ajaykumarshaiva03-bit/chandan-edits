import { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { sanitizeAssetUrl } from '../lib/utils';

interface SafeImageProps {
  src: string | null | undefined;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  loading?: 'lazy' | 'eager';
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
  loading = 'lazy',
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);
  const safeSrc = sanitizeAssetUrl(src);

  if (!safeSrc || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F8FAFC] text-[#64748B] p-6 text-center select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="h-10 w-10 rounded-xl bg-[#F1F5F9] border border-[#E2E8F0] flex items-center justify-center mb-2">
          <ImageIcon className="h-5 w-5 text-[#64748B]" aria-hidden="true" />
        </div>
        {fallbackLabel && (
          <span className="text-xs font-medium text-[#64748B] max-w-[180px] truncate">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
