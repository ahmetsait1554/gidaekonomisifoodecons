import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export function CategoryBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-block bg-brand text-white text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded">
      {children}
    </span>
  );
}

export function SectionHeader({ title, to }: { title: string; to?: string }) {
  return (
    <div className="flex items-center justify-between border-b-2 border-navy-900 pb-2.5 mb-5">
      <h2 className="text-lg font-bold text-navy-900 uppercase tracking-tight">
        {title}
      </h2>
      {to && (
        <Link to={to} className="flex items-center gap-0.5 text-xs font-semibold text-brand hover:text-brand-dark transition-colors">
          Tümü <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}


