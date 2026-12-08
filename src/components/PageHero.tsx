import { Link } from 'react-router-dom';
import { ChevronRight, HelpCircle, Newspaper } from 'lucide-react';

export interface HeroProps {
  label: string;
  title: string;
  aciklama: string;
  icon?: typeof HelpCircle;
}

export function PageHero({ label, title, aciklama, icon: Icon = Newspaper }: HeroProps) {
  return (
    <div className="mb-10 rounded-lg bg-navy-900 px-6 py-10 lg:px-12 lg:py-14 relative overflow-hidden">
      <div className="relative z-10 max-w-3xl">
        <Link to="/kurumsal" className="inline-flex items-center gap-1 text-xs font-semibold text-slate-300 hover:text-brand transition-colors mb-3">
          Kurumsal <ChevronRight className="h-3.5 w-3.5" /> {label}
        </Link>
        <h1 className="mt-1 text-2xl lg:text-4xl font-extrabold text-white leading-tight">{title}</h1>
        <p className="mt-4 text-sm lg:text-base text-slate-300 leading-relaxed">{aciklama}</p>
      </div>
      <Icon className="absolute -right-6 -bottom-8 h-48 w-48 text-navy-700/60" />
    </div>
  );
}
