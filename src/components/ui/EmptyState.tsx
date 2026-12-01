import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

export function EmptyState({ icon: Icon, title, children, action }: { icon: LucideIcon; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-sand-dark bg-ivory/70 px-6 py-12 text-center">
      <span className="mb-4 grid size-14 place-items-center rounded-full bg-sand text-maroon">
        <Icon size={26} aria-hidden />
      </span>
      <h3 className="font-display text-2xl font-bold text-maroon-deep">{title}</h3>
      {children && <div className="mt-2 max-w-md text-sm text-muted">{children}</div>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
