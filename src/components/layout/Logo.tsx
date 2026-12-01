import { Link } from 'react-router-dom';

/**
 * Horizontal BhaktiSwaram logo (symbol + wordmark). The artwork lives in public/brand/
 * as pure SVG paths; `tone` picks the version made for light or dark backgrounds.
 * Width and height keep the 732×120 proportions so the logo never stretches.
 */
export function Logo({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  return (
    <Link to="/" className="flex shrink-0 items-center" aria-label="BhaktiSwaram home">
      <img
        src={`/brand/logo-horizontal-${tone}.svg`}
        alt="BhaktiSwaram"
        width={732}
        height={120}
        decoding="async"
        className="h-[30px] w-auto sm:h-[36px] md:h-[38px]"
      />
    </Link>
  );
}
