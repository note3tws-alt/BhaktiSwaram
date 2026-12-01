import { useLocale } from '../../context/LocaleContext';

interface Option { value: string; label: string }

export function FilterChips({ label, options, value, onChange }: { label: string; options: Option[]; value: string; onChange: (v: string) => void }) {
  const { t } = useLocale();
  return (
    <div role="group" aria-label={label} className="scroll-row !gap-2 -mx-4 px-4 md:mx-0 md:flex md:flex-wrap md:px-0">
      {[{ value: '', label: t('explore.all') }, ...options].map((o) => {
        const active = value === o.value;
        return (
          <button key={o.value || 'all'} onClick={() => onChange(o.value)} aria-pressed={active}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${active ? 'bg-maroon text-white shadow-card' : 'bg-ivory text-brown ring-1 ring-sand-dark hover:ring-gold'}`}>
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
