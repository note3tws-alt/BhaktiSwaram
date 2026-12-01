import { useState } from 'react';

interface Props {
  src: string;
  alt: string;
  fallback?: string;
  className?: string;
  eager?: boolean;
  size?: number;
}

/** Lazy-loaded artwork with a graceful fallback (e.g. a missing YouTube thumbnail). */
export function Artwork({ src, alt, fallback = '/images/deities/others.svg', className = '', eager, size = 300 }: Props) {
  const [failed, setFailed] = useState(false);
  return (
    <img
      src={failed ? fallback : src}
      alt={alt}
      width={size}
      height={size}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      className={`object-cover bg-maroon-deep ${className}`}
    />
  );
}
