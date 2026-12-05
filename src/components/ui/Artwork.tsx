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
  // Small slots get YouTube's 320×180 thumbnail instead of the 480×360 one (about a third of the bytes).
  const url = size <= 200 ? src.replace('/hqdefault.jpg', '/mqdefault.jpg') : src;
  return (
    <img
      src={failed ? fallback : url}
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
