export function Equalizer({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex h-3.5 items-end gap-[2px] ${className}`} aria-label="Now playing" role="img">
      <span className="eq-bar h-full" />
      <span className="eq-bar h-full" />
      <span className="eq-bar h-full" />
    </span>
  );
}
