import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Newspaper, Eye, ArrowRight } from 'lucide-react';
import { CategoryBadge, SectionHeader } from '@/components/shared';
import { fetchPublished, DbArticle, BOLUMLER, bolumAdi } from '@/lib/supabase';

function tarih(t: string): string {
  return new Date(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
}

function HaberKart({ a }: { a: DbArticle }) {
  return (
    <Link
      to={`/haber-okuma/${a.id}`}
      className="group bg-white rounded-lg border border-[#E2E8F0] overflow-hidden hover:shadow-lg hover:shadow-navy-900/5 transition-all duration-200 flex flex-col"
    >
      {a.image_url && (
        <div className="overflow-hidden aspect-[16/9] bg-slate-100">
          <img src={a.image_url} alt="" className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300" />
        </div>
      )}
      <div className="p-4 flex flex-col gap-2 flex-1">
        <span className="text-[11px] font-bold uppercase tracking-wider text-brand">{bolumAdi(a.section)}</span>
        <h3 className="text-sm font-bold leading-snug text-navy-900 group-hover:text-brand transition-colors">
          {a.title}
        </h3>
        <p className="text-xs text-slate-500 leading-relaxed line-clamp-2 flex-1">{a.lede}</p>
        <div className="flex items-center gap-2 text-[11px] text-slate-400 pt-1">
          <span>{a.author}</span>
          <span>·</span>
          <span>{tarih(a.created_at)}</span>
          <span className="flex items-center gap-1">
            <Eye className="h-3 w-3" /> {a.views.toLocaleString('tr-TR')}
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function SektorHaberleri() {
  const [haberler, setHaberler] = useState<DbArticle[] | null>(null);
  const [aktifBolum, setAktifBolum] = useState<string>('tumu');

  useEffect(() => {
    fetchPublished()
      .then(setHaberler)
      .catch(() => setHaberler([]));
  }, []);

  const gosterilenler = useMemo(() => {
    if (!haberler) return [];
    return aktifBolum === 'tumu' ? haberler : haberler.filter((h) => h.section === aktifBolum);
  }, [haberler, aktifBolum]);

  const bas = gosterilenler[0];
  const diger = gosterilenler.slice(1);

  return (
    <div className="page-enter mx-auto max-w-7xl px-4 sm:px-6 py-8">
      <h1 className="text-2xl lg:text-3xl font-extrabold text-navy-900 mb-2">Sektör Haberleri</h1>
      <p className="text-sm text-slate-500 mb-6 max-w-2xl">
        Tarım ve finanstan teknolojiye, gıda ekonomisini etkileyen her sektörden güncel gelişmeler.
      </p>

      {/* Bölüm filtreleri */}
      <div className="flex flex-wrap items-center gap-2 mb-8">
        <button
          onClick={() => setAktifBolum('tumu')}
          className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
            aktifBolum === 'tumu'
              ? 'bg-navy-900 text-white'
              : 'bg-white border border-[#E2E8F0] text-slate-600 hover:border-brand hover:text-brand'
          }`}
        >
          Tümü
        </button>
        {BOLUMLER.map((b) => (
          <button
            key={b.value}
            onClick={() => setAktifBolum(b.value)}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
              aktifBolum === b.value
                ? 'bg-navy-900 text-white'
                : 'bg-white border border-[#E2E8F0] text-slate-600 hover:border-brand hover:text-brand'
            }`}
          >
            {b.label}
          </button>
        ))}
      </div>

      {haberler === null ? (
        <div className="flex justify-center py-20 text-slate-300">
          <Loader2 className="h-7 w-7 animate-spin" />
        </div>
      ) : !bas ? (
        <div className="bg-white rounded-lg border border-dashed border-[#E2E8F0] p-12 text-center">
          <Newspaper className="h-8 w-8 text-slate-300 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-navy-900 mb-2">Bu bölümde henüz haber yok</h2>
          <p className="text-sm text-slate-500">
            Editörler yeni haber yayımladıkça burada listelenecek.
          </p>
        </div>
      ) : (
        <>
          {/* Baş haber */}
          <Link
            to={`/haber-okuma/${bas.id}`}
            className="group relative rounded-lg overflow-hidden min-h-[320px] lg:min-h-[400px] flex items-end mb-10"
          >
            <img
              src={bas.image_url || '/hero-hasat.webp'}
              alt=""
              className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/60 to-transparent" />
            <div className="relative p-6 lg:p-8">
              <CategoryBadge>Öne Çıkan · {bolumAdi(bas.section)}</CategoryBadge>
              <h2 className="mt-3 text-2xl lg:text-3xl font-extrabold text-white leading-tight max-w-3xl group-hover:text-brand-light transition-colors">
                {bas.title}
              </h2>
              {bas.lede && (
                <p className="mt-2 text-sm text-slate-300 max-w-2xl leading-relaxed hidden md:block">{bas.lede}</p>
              )}
              <p className="mt-3 text-xs text-slate-300">
                {bas.author} · {tarih(bas.created_at)} · {bas.read_minutes} dk okuma
              </p>
            </div>
          </Link>

          {/* Haber listesi */}
          {diger.length > 0 && <SectionHeader title="Tüm Sektör Haberleri" />}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {diger.map((a) => (
              <HaberKart key={a.id} a={a} />
            ))}
          </div>
          {diger.length === 0 && (
            <div className="mt-8 flex items-center justify-center gap-2 rounded-lg border border-dashed border-[#E2E8F0] p-8 text-sm text-slate-400">
              Bu bölümde şimdilik tek haber var.
              <Link to="/anasayfa" className="inline-flex items-center gap-1 font-semibold text-brand hover:text-brand-dark">
                Ana sayfaya dön <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
}
