import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LineChart as LineChartIcon, TrendingUp, TrendingDown, Loader2, Newspaper } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { SectionHeader } from '@/components/shared';
import { fetchPublished, DbArticle, bolumAdi } from '@/lib/supabase';

const korelasyon = [
  { ay: 'Haz', gida: 119.8, petrol: 78.4 },
  { ay: 'Tem', gida: 121.4, petrol: 80.1 },
  { ay: 'Ağu', gida: 120.1, petrol: 76.9 },
  { ay: 'Eyl', gida: 122.7, petrol: 79.5 },
  { ay: 'Eki', gida: 124.3, petrol: 82.2 },
  { ay: 'Kas', gida: 126.5, petrol: 84.0 },
];

function tarih(t: string): string {
  return new Date(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
}

export default function Analysis() {
  const [analizler, setAnalizler] = useState<DbArticle[] | null>(null);

  useEffect(() => {
    fetchPublished('analiz')
      .then(setAnalizler)
      .catch(() => setAnalizler([]));
  }, []);

  const bas = analizler?.[0];
  const diger = analizler?.slice(1) ?? [];

  return (
    <div className="page-enter mx-auto max-w-7xl px-4 sm:px-6 py-8">
      <h1 className="text-2xl lg:text-3xl font-extrabold text-navy-900 mb-6">Analiz ve Yorum</h1>

      {analizler === null ? (
        <div className="flex justify-center py-20 text-slate-300">
          <Loader2 className="h-7 w-7 animate-spin" />
        </div>
      ) : !bas ? (
        <div className="bg-white rounded-lg border border-dashed border-[#E2E8F0] p-12 text-center mb-10">
          <Newspaper className="h-8 w-8 text-slate-300 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-navy-900 mb-2">Henüz yayımlanmış analiz bulunmuyor</h2>
          <p className="text-sm text-slate-500">
            Editörler "Analiz" bölümünde yayımladığı analizler bu sayfada listelenecek.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3 mb-10">
          {/* Baş analiz */}
          <Link to={`/haber-okuma/${bas.id}`} className="group relative rounded-lg overflow-hidden min-h-[360px] flex items-end">
            <img
              src={bas.image_url || '/emtia-analysis.webp'}
              alt=""
              className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/60 to-transparent" />
            <div className="relative p-6">
              <span className="inline-block bg-brand text-white text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded">
                Baş Analiz
              </span>
              <h2 className="mt-3 text-2xl font-extrabold text-white leading-tight group-hover:text-brand-light transition-colors">
                {bas.title}
              </h2>
              <p className="mt-2 text-xs text-slate-300">
                {bas.author} · {tarih(bas.created_at)} · {bas.read_minutes} dk
              </p>
            </div>
          </Link>

          {/* Diğer analiz listesi */}
          <div className="flex flex-col gap-4">
            {diger.length === 0 && (
              <div className="bg-white rounded-lg border border-dashed border-[#E2E8F0] p-6 flex-1 flex items-center justify-center">
                <p className="text-sm text-slate-400 text-center">
                  Editör panelinden "Analiz" bölümünde yeni haber yayımladıkça burada listelenir.
                </p>
              </div>
            )}
            {diger.slice(0, 4).map((a) => (
              <Link
                key={a.id}
                to={`/haber-okuma/${a.id}`}
                className="group bg-white rounded-lg border border-[#E2E8F0] p-4 flex-1 hover:shadow-md transition-shadow"
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-brand">{bolumAdi(a.section)}</span>
                <h3 className="text-sm font-bold text-navy-900 leading-snug mt-1 group-hover:text-brand transition-colors">
                  {a.title}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed mt-1 line-clamp-2">{a.lede}</p>
                <p className="text-[11px] text-slate-400 mt-2">{a.author} · {tarih(a.created_at)}</p>
              </Link>
            ))}
          </div>

          {/* Veri odaklı analiz */}
          <div className="bg-white rounded-lg border border-[#E2E8F0] p-5">
            <div className="flex items-center gap-2 mb-1">
              <LineChartIcon className="h-4 w-4 text-brand" />
              <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wide">Veri Odaklı Analiz</h3>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              FAO Gıda Fiyat Endeksi ile Brent Petrol korelasyonu (son 6 ay)
            </p>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={korelasyon}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="ay" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis yAxisId="l" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} domain={[110, 135]} />
                  <YAxis yAxisId="r" orientation="right" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} domain={[60, 100]} />
                  <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line yAxisId="l" type="monotone" dataKey="gida" name="FAO Gıda Endeksi" stroke="#132238" strokeWidth={2.5} dot={false} />
                  <Line yAxisId="r" type="monotone" dataKey="petrol" name="Brent Petrol ($)" stroke="#E67E22" strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-md bg-green-50 p-3">
                <p className="flex items-center gap-1 text-[11px] font-bold text-gain uppercase">
                  <TrendingUp className="h-3.5 w-3.5" /> Pozitif Korelasyon
                </p>
                <p className="nums text-lg font-extrabold text-navy-900 mt-0.5">0,78</p>
              </div>
              <div className="rounded-md bg-slate-50 p-3">
                <p className="flex items-center gap-1 text-[11px] font-bold text-slate-500 uppercase">
                  <TrendingDown className="h-3.5 w-3.5" /> 6 Aylık Değişim
                </p>
                <p className="nums text-lg font-extrabold text-navy-900 mt-0.5">+5,6%</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tüm analizler */}
      <SectionHeader title="Tüm Analizler" />
      {analizler && analizler.length > 3 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {analizler.slice(1).map((a) => (
            <Link
              key={a.id}
              to={`/haber-okuma/${a.id}`}
              className="group bg-white rounded-lg border border-[#E2E8F0] overflow-hidden hover:shadow-lg transition-all flex flex-col"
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
                <p className="text-[11px] text-slate-400">{tarih(a.created_at)}</p>
              </div>
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}
