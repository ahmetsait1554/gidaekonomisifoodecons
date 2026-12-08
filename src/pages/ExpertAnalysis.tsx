import { Link } from 'react-router-dom';
import { Clock, ChevronLeft, LineChart as LineChartIcon, MapPin, TrendingUp, TrendingDown } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import Sidebar from '@/components/Sidebar';
import { expertArticle } from '@/lib/articles';
import { CategoryBadge } from '@/components/shared';
import { pct } from '@/lib/format';

const bugdayEndeks = [
  { donem: 'Oca', bugday: 100, misir: 100 },
  { donem: 'Şub', bugday: 102.4, misir: 99.1 },
  { donem: 'Mar', bugday: 105.8, misir: 101.3 },
  { donem: 'Nis', bugday: 109.2, misir: 104.6 },
  { donem: 'May', bugday: 112.9, misir: 106.2 },
  { donem: 'Haz', bugday: 116.5, misir: 108.9 },
  { donem: 'Tem', bugday: 118.2, misir: 107.4 },
  { donem: 'Ağu', bugday: 121.6, misir: 109.8 },
];

const ulkeRisk = [
  { ulke: 'Ukrayna', puan: 88, seviye: 'Kritik' },
  { ulke: 'Rusya', puan: 76, seviye: 'Yüksek' },
  { ulke: 'Arjantin', puan: 52, seviye: 'Orta' },
  { ulke: 'Brezilya', puan: 30, seviye: 'Düşük' },
  { ulke: 'ABD', puan: 24, seviye: 'Düşük' },
  { ulke: 'Hindistan', puan: 56, seviye: 'Orta' },
  { ulke: 'Sudan', puan: 94, seviye: 'Kritik' },
  { ulke: 'Avustralya', puan: 20, seviye: 'Düşük' },
];

function riskBarRengi(puan: number): string {
  if (puan >= 80) return 'bg-loss';
  if (puan >= 60) return 'bg-[#D35400]';
  if (puan >= 40) return 'bg-amber-500';
  return 'bg-gain';
}

export default function ExpertAnalysis() {
  const a = expertArticle;
  return (
    <div className="page-enter bg-[#F4F6F9]">
      {/* Üst banner */}
      <div className="relative min-h-[300px] lg:min-h-[380px] flex items-end overflow-hidden">
        <img src={a.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/70 to-navy-900/20" />
        <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 pb-8 pt-24">
          <Link to="/analiz" className="inline-flex items-center gap-1 text-sm text-slate-300 hover:text-brand transition-colors mb-4">
            <ChevronLeft className="h-4 w-4" /> Analize Dön
          </Link>
          <div className="flex items-center gap-3 mb-3">
            <CategoryBadge>Uzman Analizi</CategoryBadge>
            <span className="flex items-center gap-1.5 text-xs text-slate-300 nums">
              <Clock className="h-3.5 w-3.5" /> {a.readMinutes} dk okuma
            </span>
          </div>
          <h1 className="max-w-3xl text-2xl lg:text-4xl font-extrabold text-white leading-tight">
            {a.title}
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            {a.author} · {a.authorTitle} · {a.date}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
        <div className="grid gap-8 xl:grid-cols-12">
          {/* Rapor metni */}
          <article className="xl:col-span-8 bg-white rounded-lg border border-[#E2E8F0] p-6 lg:p-8">
            <p className="text-base lg:text-lg text-slate-700 leading-relaxed font-medium border-l-4 border-brand pl-4 mb-8">
              {a.lede}
            </p>
            {a.sections.map((s, i) => (
              <section key={i} className="mb-8">
                <h2 className="text-xl font-bold text-navy-900 mb-3 flex items-center gap-2">
                  <span className="h-5 w-1 rounded bg-brand" />
                  {s.heading}
                </h2>
                {s.paragraphs.map((p, j) => (
                  <p key={j} className="text-[15px] text-slate-700 leading-[1.8] mb-4">{p}</p>
                ))}
              </section>
            ))}

            {/* Alıntı kutusu */}
            <blockquote className="relative bg-navy-900 rounded-lg p-6 mt-6">
              <p className="text-base lg:text-lg text-white leading-relaxed font-medium italic">
                "Tedarik zincirindeki yoğunlaşma, üretici bölgedeki her aksaklığı küresel fiyata
                dönüşen bir sistemik risk haline getiriyor. Çeşitlendirme artık bir tercih değil,
                zorunluluk."
              </p>
              <footer className="mt-3 text-xs font-semibold text-brand uppercase tracking-wider">
                — {a.author}, {a.authorTitle}
              </footer>
            </blockquote>
          </article>

          {/* Sağ kenar çubuğu: mini grafikler + ülke ısı haritası */}
          <aside className="xl:col-span-4 space-y-6">
            <div className="bg-white rounded-lg border border-[#E2E8F0] p-5">
              <div className="flex items-center justify-between mb-1">
                <h3 className="flex items-center gap-2 text-sm font-bold text-navy-900 uppercase tracking-wide">
                  <LineChartIcon className="h-4 w-4 text-brand" /> Fiyat Endeksleri
                </h3>
                <div className="flex gap-1.5 text-[11px] font-bold nums">
                  <span className="flex items-center gap-0.5 text-gain">
                    <TrendingUp className="h-3 w-3" /> {pct(21.6)}
                  </span>
                  <span className="flex items-center gap-0.5 text-loss">
                    <TrendingDown className="h-3 w-3" /> {pct(-9.8)}
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-400 mb-4">Buğday ve Mısır karşılaştırması (Ocak = 100)</p>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={bugdayEndeks}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="donem" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} domain={[90, 125]} />
                    <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Line type="monotone" dataKey="bugday" name="Buğday" stroke="#D35400" strokeWidth={2.5} dot={false} />
                    <Line type="monotone" dataKey="misir" name="Mısır" stroke="#132238" strokeWidth={2.5} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-[#E2E8F0] p-5">
              <h3 className="flex items-center gap-2 text-sm font-bold text-navy-900 uppercase tracking-wide mb-1">
                <MapPin className="h-4 w-4 text-brand" /> Ülke Risk Isı Haritası
              </h3>
              <p className="text-xs text-slate-400 mb-4">Tedarik zinciri risk puanı (0-100)</p>
              <div className="grid grid-cols-2 gap-2.5">
                {ulkeRisk.map((u) => (
                  <div key={u.ulke} className="rounded-md border border-[#E2E8F0] p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-navy-900">{u.ulke}</span>
                      <span
                        className={`h-3 w-3 rounded-sm ${riskBarRengi(u.puan)}`}
                        title={u.seviye}
                      />
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div className={`h-full rounded-full ${riskBarRengi(u.puan)}`} style={{ width: `${u.puan}%` }} />
                    </div>
                    <p className="nums mt-1.5 text-[11px] text-slate-500">{u.puan}/100 · {u.seviye}</p>
                  </div>
                ))}
              </div>
            </div>

            <Sidebar />
          </aside>
        </div>
      </div>
    </div>
  );
}
