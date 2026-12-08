import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, X, Loader2, FileText, ArrowRight } from 'lucide-react';
import { fetchPublished, bolumAdi, type DbArticle } from '@/lib/supabase';

function puanla(haber: DbArticle, terimler: string[]): number {
  const title = haber.title.toLocaleLowerCase('tr');
  const lede = haber.lede.toLocaleLowerCase('tr');
  const kategori = haber.category.toLocaleLowerCase('tr');
  let puan = 0;
  for (const t of terimler) {
    if (title.includes(t)) puan += 3;
    if (kategori.includes(t)) puan += 2;
    if (lede.includes(t)) puan += 1;
  }
  return puan;
}

export default function SearchModal({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState('');
  const [haberler, setHaberler] = useState<DbArticle[] | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);

  useEffect(() => {
    fetchPublished()
      .then(setHaberler)
      .catch(() => setHaberler([]));
  }, []);

  const sonuclar = useMemo(() => {
    if (!haberler) return [];
    const terimler = q.trim().toLocaleLowerCase('tr').split(/\s+/).filter(Boolean);
    if (terimler.length === 0) return [];
    return haberler
      .map((h) => ({ h, p: puanla(h, terimler) }))
      .filter((x) => x.p > 0)
      .sort((a, b) => b.p - a.p || +new Date(b.h.created_at) - +new Date(a.h.created_at))
      .slice(0, 8)
      .map((x) => x.h);
  }, [haberler, q]);

  const aramaAktif = q.trim().length > 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-navy-900/60 backdrop-blur-sm"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="mx-auto mt-[8vh] w-[92%] max-w-2xl overflow-hidden rounded-xl bg-white shadow-2xl page-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[#E2E8F0] px-5 py-4">
          <Search className="h-5 w-5 shrink-0 text-brand" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Haber, ürün, kategori ara... (örn: buğday, faiz, kuraklık)"
            className="flex-1 border-0 bg-transparent text-[15px] text-navy-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            onClick={onClose}
            aria-label="Kapat"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-navy-900 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto">
          {haberler === null ? (
            <div className="flex justify-center py-10 text-slate-300">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : !aramaAktif ? (
            <div className="px-5 py-8 text-center">
              <Search className="mx-auto h-8 w-8 text-slate-200 mb-3" />
              <p className="text-sm font-semibold text-navy-900">Haberlerde arama yapın</p>
              <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                Başlık, özet veya kategoriye göre arama yapabilirsiniz.
              </p>
            </div>
          ) : sonuclar.length === 0 ? (
            <div className="px-5 py-8 text-center">
              <FileText className="mx-auto h-8 w-8 text-slate-200 mb-3" />
              <p className="text-sm font-semibold text-navy-900">Sonuç bulunamadı</p>
              <p className="mt-1 text-xs text-slate-400">
                Farklı bir kelimeyle tekrar deneyin.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#E2E8F0]">
              {sonuclar.map((h) => (
                <li key={h.id}>
                  <Link
                    to={`/haber-okuma/${h.id}`}
                    onClick={onClose}
                    className="group flex items-start gap-3 px-5 py-3.5 hover:bg-slate-50 transition-colors"
                  >
                    {h.image_url ? (
                      <img src={h.image_url} alt="" className="h-12 w-16 shrink-0 rounded-md object-cover" />
                    ) : (
                      <span className="flex h-12 w-16 shrink-0 items-center justify-center rounded-md bg-slate-100">
                        <FileText className="h-5 w-5 text-slate-300" />
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-brand">
                        {bolumAdi(h.section)} · {h.category}
                      </span>
                      <span className="block text-sm font-bold leading-snug text-navy-900 group-hover:text-brand transition-colors">
                        {h.title}
                      </span>
                      <span className="nums mt-0.5 block text-[11px] text-slate-400">
                        {new Date(h.created_at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </span>
                    </span>
                    <ArrowRight className="mt-3 h-4 w-4 shrink-0 text-slate-300 group-hover:text-brand transition-colors" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {aramaAktif && sonuclar.length > 0 && (
          <div className="border-t border-[#E2E8F0] bg-slate-50 px-5 py-2.5">
            <p className="text-[11px] text-slate-400 nums">
              {sonuclar.length} sonuç gösteriliyor{haberler && sonuclar.length === haberler.length ? '' : ' — daha spesifik arayın'} · Kapatmak için Esc
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
