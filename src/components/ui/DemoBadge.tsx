export function DemoBadge({ className = '' }: { className?: string }) {
  return (
    <span
      title="Placeholder demo audio created for BhaktiSwaram – not an actual devotional recording"
      className={`inline-flex items-center rounded-full border border-gold/50 bg-gold-pale/40 px-1.5 py-px text-[10px] font-bold uppercase tracking-wider text-brown ${className}`}
    >
      Demo
    </span>
  );
}
