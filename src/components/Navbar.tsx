import { Link, NavLink } from 'react-router-dom';
import { useState } from 'react';
import { Search, Menu, X } from 'lucide-react';
import SearchModal from '@/components/SearchModal';

const links = [
  { to: '/anasayfa', label: 'Ana Sayfa' },
  { to: '/sektor-haberleri', label: 'Sektör Haberleri' },
  { to: '/piyasa-verileri', label: 'Piyasa Verileri' },
  { to: '/analiz', label: 'Analiz' },
  { to: '/tarim-takvimi', label: 'Tarım' },
  { to: '/surdurulebilirlik', label: 'Gastro Ekonomi' },
  { to: '/global', label: 'Global' },
  { to: '/kurumsal', label: 'Kurumsal' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [aramaAcik, setAramaAcik] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-navy-900 text-white shadow-lg shadow-navy-900/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-md bg-white transition-transform group-hover:scale-105">
              <img src="/gidaekonomisi-icon.svg" alt="" className="h-full w-full object-cover" />
            </span>
            <span className="text-xl font-bold tracking-tight">
              Gıda<span className="text-brand">Ekonomisi</span>
            </span>
          </Link>

          <nav className="hidden xl:flex items-center gap-1">
            {links.map((l) => (
              <NavLink
                key={l.label}
                to={l.to}
                end={l.to === '/anasayfa'}
                className={({ isActive }) =>
                  `px-3 py-2 text-[13px] font-medium rounded-md transition-colors whitespace-nowrap ${
                    isActive
                      ? 'text-brand bg-white/5'
                      : 'text-slate-200 hover:text-white hover:bg-white/10'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <button
              onClick={() => setAramaAcik(true)}
              className="flex w-40 lg:w-52 items-center gap-2 rounded-md bg-white/10 border border-white/15 px-3 py-2 text-sm text-slate-400 hover:bg-white/15 hover:border-white/25 transition"
            >
              <Search className="h-4 w-4" />
              <span className="text-left">Haber ara...</span>
            </button>
          </div>

          <button
            className="xl:hidden p-2 rounded-md hover:bg-white/10"
            onClick={() => setOpen(!open)}
            aria-label="Menü"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="xl:hidden border-t border-white/10 bg-navy-900 px-4 pb-4">
          <nav className="flex flex-col gap-1 pt-3">
            {links.map((l) => (
              <NavLink
                key={l.label}
                to={l.to}
                end={l.to === '/anasayfa'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2.5 rounded-md text-sm font-medium ${
                    isActive ? 'text-brand bg-white/5' : 'text-slate-200 hover:bg-white/10'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
            <button
              onClick={() => {
                setOpen(false);
                setAramaAcik(true);
              }}
              className="flex w-full items-center gap-2 rounded-md bg-white/10 border border-white/15 px-3 py-2.5 text-sm text-slate-400 hover:bg-white/15 transition"
            >
              <Search className="h-4 w-4" />
              <span className="text-left">Haber ara...</span>
            </button>
          </nav>
        </div>
      )}

      {aramaAcik && <SearchModal onClose={() => setAramaAcik(false)} />}
    </header>
  );
}
