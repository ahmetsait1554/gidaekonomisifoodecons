import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Quote, Loader2, Newspaper, Eye, StickyNote } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import { SectionHeader, CategoryBadge } from '@/components/shared';
import { fetchPublished, fetchMarketNotes, DbArticle, DbMarketNote, bolumAdi } from '@/lib/supabase';

function tarih(t: string): string {
  return new Date(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
}

function BosBolum({ label }: { label: string }) {
  return (
    <div className="bg-white rounded-lg border border-dashed border-[#E2E8F0] p-8 text-center">
      <Newspaper className="h-6 w-6 text-slate-300 mx-auto mb-2" />
      <p className="text-sm text-slate-400">
        Bu bölümde henüz yayımlanmış haber bulunmuyor.
      </p>
    </div>
  );
}

export default function Home() {
  const [haberler, setHaberler] = useState<DbArticle[]>([]);
  const [notlar, setNotlar] = useState<DbMarketNote[]>([]);
  const [yukleniyor, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchPublished(), fetchMarketNotes().catch(() => [])])
      .then(([haberData, notData]) => {
        setHaberler(haberData);
        setNotlar(notData);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const manset = haberler.find((a) => a.section === 'manset');
  const gastro = haberler.find((a) => a.section === 'gastro');
  const gundem = haberler.filter((a) => a.section === 'gundem');
  const piyasalar = haberler.filter((a) => a.section === 'piyasalar');
  const analiz = haberler.filter((a) => a.section === 'analiz');
  const digerHaber = haberler.find((a) => a.section === 'global') ?? analiz[0] ?? gundem[0];

  if (yukleniyor) {
    return (
      <div className="flex items-center justify-center min-h-[40vh] text-slate-400">
        <Loader2 className="h-7 w-7 animate-spin" />
      </div>
    );
  }

  return (
    <div className="page-enter mx-auto max-w-7xl px-4 sm:px-6 py-8">
      <div className="grid gap-8 xl:grid-cols-12">
        <div className="xl:col-span-9">
          {/* Hero */}
          <div className="grid gap-6 lg:grid-cols-3 mb-10">
            <Link
              to={manset ? `/haber-okuma/${manset.id}` : '#'}
              className={`lg:col-span-2 group relative rounded-lg overflow-hidden min-h-[320px] lg:min-h-[440px] flex items-end ${!manset ? 'pointer-events-none' : ''}`}
            >
              <img
                src={manset?.image_url || '/hero-hasat.webp'}
                alt="Manşet"
                className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/60 to-transparent" />
              <div className="relative p-6 lg:p-8">
                <div className="flex items-center gap-3 mb-4">
                  <CategoryBadge>Manşet</CategoryBadge>
                  {manset && <span className="text-xs text-slate-300 nums">{tarih(manset.created_at)}</span>}
                </div>
                <h1 className="text-2xl lg:text-4xl font-extrabold text-white leading-tight max-w-2xl group-hover:text-brand-light transition-colors">
                  {manset?.title ?? 'Henüz manşet haberi yayımlanmadı'}
                </h1>
                {manset?.lede && (
                  <p className="mt-3 text-sm text-slate-300 max-w-xl leading-relaxed hidden md:block">
                    {manset.lede}
                  </p>
                )}
                {manset && (
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand">
                    Haberi Oku <ArrowRight className="h-4 w-4" />
                  </span>
                )}
              </div>
            </Link>

            <div className="grid gap-6 content-start">
              {gastro ? (
                <Link
                  to={`/haber-okuma/${gastro.id}`}
                  className="group bg-white rounded-lg border border-[#E2E8F0] overflow-hidden hover:shadow-lg transition-shadow flex flex-col"
                >
                  <div className="overflow-hidden aspect-[16/9] bg-slate-100">
                    {gastro.image_url && (
                      <img
                        src={gastro.image_url}
                        alt=""
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    )}
                  </div>
                  <div className="p-5 flex flex-col gap-2.5 flex-1">
                    <CategoryBadge>Gastro Ekonomi</CategoryBadge>
                    <h2 className="text-lg font-bold text-navy-900 leading-snug group-hover:text-brand transition-colors">
                      {gastro.title}
                    </h2>
                    <p className="text-sm text-slate-500 leading-relaxed flex-1">{gastro.lede}</p>
                  </div>
                </Link>
              ) : (
                <BosBolum label="Gastro Ekonomi" />
              )}

              <div className="bg-white rounded-lg border border-[#E2E8F0] p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Quote className="h-4 w-4 text-brand" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Piyasa Notu</h3>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed italic">
                  "Buğday fiyatındaki yatay seyir, sezonluk arz bolluğundan çok fon pozisyonlarının
                  dengelenmesinin izlerini taşıyor."
                </p>
              </div>
            </div>
          </div>

          {/* Alt grid */}
          <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
            <div>
              <SectionHeader title="Gündem" />
              {gundem.length ? (
                <div className="space-y-4">
                  {gundem.slice(0, 4).map((a) => (
                    <Link
                      key={a.id}
                      to={`/haber-okuma/${a.id}`}
                      className="group flex gap-4 bg-white rounded-lg border border-[#E2E8F0] p-3 hover:shadow-md transition-shadow"
                    >
                      {a.image_url && (
                        <div className="w-24 h-20 shrink-0 overflow-hidden rounded-md bg-slate-100">
                          <img
                            src={a.image_url}
                            alt=""
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      )}
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-brand">{a.category}</span>
                        <h3 className="text-sm font-bold leading-snug text-navy-900 group-hover:text-brand transition-colors line-clamp-2">
                          {a.title}
                        </h3>
                        <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">{a.lede}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <BosBolum label="Gündem" />
              )}
            </div>

            <div>
              <SectionHeader title="Piyasalar" />
              {piyasalar.length ? (
                <div className="grid gap-4">
                  {piyasalar.slice(0, 4).map((a) => (
                    <HaberKart key={a.id} a={a} />
                  ))}
                </div>
              ) : (
                <BosBolum label="Piyasalar" />
              )}
              {notlar.length > 0 && (
                <div className="mt-4 rounded-lg border border-[#E2E8F0] overflow-hidden">
                  <div className="flex items-center gap-2 px-4 py-2.5 bg-slate-50 border-b border-[#E2E8F0]">
                    <StickyNote className="h-3.5 w-3.5 text-brand" />
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Piyasa Notları</h3>
                  </div>
                  <ul className="divide-y divide-[#E2E8F0]">
                    {notlar.slice(0, 3).map((n) => (
                      <li key={n.id} className="px-4 py-2.5 text-[13px] text-slate-700 leading-relaxed flex gap-2">
                        <span className="text-brand font-bold shrink-0">•</span>
                        {n.note}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div>
              <SectionHeader title="Analiz" />
              {analiz.length ? (
                <div className="grid gap-4">
                  {analiz.slice(0, 3).map((a) => (
                    <HaberKart key={a.id} a={a} />
                  ))}
                </div>
              ) : (
                <BosBolum label="Analiz" />
              )}
              {digerHaber && (
                <Link to={`/haber-okuma/${digerHaber.id}`} className="group relative mt-4 rounded-lg overflow-hidden min-h-[150px] flex items-end">
                  <img
                    src={digerHaber.image_url || '/emtia-analysis.webp'}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-900 to-navy-900/30" />
                  <div className="relative p-5">
                    <CategoryBadge>{bolumAdi(digerHaber.section)}</CategoryBadge>
                    <h3 className="mt-2.5 text-base font-bold text-white leading-snug group-hover:text-brand-light transition-colors">
                      {digerHaber.title}
                    </h3>
                  </div>
                </Link>
              )}
            </div>
          </div>
        </div>

        <div className="xl:col-span-3">
          <Sidebar />
        </div>
      </div>
    </div>
  );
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
        <span className="text-[11px] font-bold uppercase tracking-wider text-brand">{a.category}</span>
        <h3 className="text-sm font-bold leading-snug text-navy-900 group-hover:text-brand transition-colors">
          {a.title}
        </h3>
        <p className="text-xs text-slate-500 leading-relaxed line-clamp-2 flex-1">{a.lede}</p>
        <div className="flex items-center gap-2 text-[11px] text-slate-400 pt-1">
          <span>{tarih(a.created_at)}</span>
          <span className="flex items-center gap-1">
            <Eye className="h-3 w-3" /> {a.views.toLocaleString('tr-TR')}
          </span>
        </div>
      </div>
    </Link>
  );
}
