import { useState } from 'react';
import { Globe2, AlertTriangle, Ship, MapPin } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

const bolgeler = ['Tüm Bölgeler', 'Kuzey Amerika', 'Güney Amerika', 'Avrupa', 'Afrika', 'Asya'];
const emtialar = ['Tüm Emtialar', 'Buğday', 'Mısır', 'Soya', 'Pirinç'];
const trendler = ['Tüm Trendler', 'Yükseliş', 'Düşüş', 'Kararsız'];

// Isı haritası hücre verisi: bölge x emtia fiyat baskısı (0-100)
const heat: { bolge: string; emtia: string; deger: number }[] = [
  { bolge: 'Kuzey Amerika', emtia: 'Buğday', deger: 72 }, { bolge: 'Kuzey Amerika', emtia: 'Mısır', deger: 55 }, { bolge: 'Kuzey Amerika', emtia: 'Soya', deger: 48 }, { bolge: 'Kuzey Amerika', emtia: 'Pirinç', deger: 30 },
  { bolge: 'Güney Amerika', emtia: 'Buğday', deger: 40 }, { bolge: 'Güney Amerika', emtia: 'Mısır', deger: 66 }, { bolge: 'Güney Amerika', emtia: 'Soya', deger: 81 }, { bolge: 'Güney Amerika', emtia: 'Pirinç', deger: 35 },
  { bolge: 'Avrupa', emtia: 'Buğday', deger: 58 }, { bolge: 'Avrupa', emtia: 'Mısır', deger: 44 }, { bolge: 'Avrupa', emtia: 'Soya', deger: 38 }, { bolge: 'Avrupa', emtia: 'Pirinç', deger: 25 },
  { bolge: 'Afrika', emtia: 'Buğday', deger: 78 }, { bolge: 'Afrika', emtia: 'Mısır', deger: 62 }, { bolge: 'Afrika', emtia: 'Soya', deger: 33 }, { bolge: 'Afrika', emtia: 'Pirinç', deger: 69 },
  { bolge: 'Asya', emtia: 'Buğday', deger: 47 }, { bolge: 'Asya', emtia: 'Mısır', deger: 52 }, { bolge: 'Asya', emtia: 'Soya', deger: 60 }, { bolge: 'Asya', emtia: 'Pirinç', deger: 85 },
];

const heatColor = (v: number): string => {
  if (v >= 75) return 'bg-[#D35400] text-white';
  if (v >= 60) return 'bg-[#E67E22] text-white';
  if (v >= 45) return 'bg-[#F5C08A] text-navy-900';
  if (v >= 30) return 'bg-[#FBE3CC] text-navy-900';
  return 'bg-[#F4F6F9] text-slate-500';
};

const heatCssColor = (v: number): string => {
  if (v >= 75) return '#D35400';
  if (v >= 60) return '#E67E22';
  if (v >= 45) return '#F5C08A';
  if (v >= 30) return '#FBE3CC';
  return '#F4F6F9';
};

const bolgeselEndeks = [
  { bolge: 'Avrupa', bucekide: 118, misir: 104, diger: 96 },
  { bolge: 'K. Amerika', bucekide: 124, misir: 98, diger: 102 },
  { bolge: 'G. Amerika', bucekide: 108, misir: 122, diger: 115 },
  { bolge: 'Asya', bucekide: 112, misir: 108, diger: 126 },
  { bolge: 'Afrika', bucekide: 132, misir: 118, diger: 108 },
];

const riskler = [
  { ulke: 'Ukrayna', seviye: 'Yüksek', aciklama: 'Koridor güvenliği ve liman erişimi riskleri sürüyor.', puan: 88 },
  { ulke: 'Sudan', seviye: 'Çok Yüksek', aciklama: 'İç çatışma gıda yardımı hatlarını kesintiye uğratıyor.', puan: 94 },
  { ulke: 'Arjantin', seviye: 'Orta', aciklama: 'İhracat vergisi politikaları ve kur dalgalanması izleniyor.', puan: 52 },
  { ulke: 'Endonezya', seviye: 'Orta', aciklama: 'Palm yağı ihracat kotaları pazarlarda fiyat etkisi yaratıyor.', puan: 48 },
  { ulke: 'Hindistan', seviye: 'Orta', aciklama: 'Pirinç ihracat kısıtlamaları ve muson belirsizliği gözetimde.', puan: 56 },
  { ulke: 'Brezilya', seviye: 'Düşük', aciklama: 'Rekolte projeksiyonları güçlü; lojistik darboğazı sınırlı.', puan: 30 },
];

function riskRenk(seviye: string): string {
  if (seviye === 'Çok Yüksek') return 'bg-red-50 text-loss border-loss';
  if (seviye === 'Yüksek') return 'bg-orange-50 text-[#D35400] border-[#D35400]';
  if (seviye === 'Orta') return 'bg-amber-50 text-amber-600 border-amber-500';
  return 'bg-green-50 text-gain border-gain';
}

const noktaRenk = (v: number) => (v >= 75 ? '#DC2626' : v >= 60 ? '#E67E22' : v >= 45 ? '#F5C08A' : '#4ADE80');

function DunyaHaritasi({ data }: { data: { bolge: string; emtia: string; deger: number }[] }) {
  const genelOrtalama =
    data.length > 0 ? Math.round(data.reduce((s, r) => s + r.deger, 0) / data.length) : null;

  return (
    <div className="xl:w-[340px] shrink-0 flex flex-col">
      <div className="relative flex-1 min-h-[280px] rounded-lg border border-white/10 overflow-hidden">
        <img src="/world-map.webp" alt="Dünya fiyat baskısı haritası" className="absolute inset-0 h-full w-full object-cover" />
        {genelOrtalama !== null && (
          <div className="absolute top-3 right-3 rounded-md bg-navy-900/70 border border-white/15 backdrop-blur px-3 py-2 text-right">
            <p className="text-[9px] font-bold uppercase tracking-wider text-slate-300">Küresel Baskı</p>
            <p className="nums text-xl font-extrabold leading-none" style={{ color: noktaRenk(genelOrtalama) }}>
              {genelOrtalama}
              <span className="text-[10px] text-slate-400 font-semibold">/100</span>
            </p>
          </div>
        )}
        <div className="absolute bottom-0 left-0 right-0 bg-navy-900/85 border-t border-white/10 px-3 py-2">
          <div className="flex items-center gap-2 text-[10px] text-slate-300">
            <span>Baskı:</span>
            {[30, 45, 60, 75].map((e) => (
              <span key={e} className="h-2.5 w-6 rounded-sm" style={{ backgroundColor: heatCssColor(e) }} />
            ))}
            <span>100</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Global() {
  const [bolge, setBolge] = useState('Tüm Bölgeler');
  const [emtia, setEmtia] = useState('Tüm Emtialar');
  const [trend, setTrend] = useState('Tüm Trendler');

  const rows = heat.filter(
    (h) =>
      (bolge === 'Tüm Bölgeler' || h.bolge === bolge) &&
      (emtia === 'Tüm Emtialar' || h.emtia === emtia) &&
      (trend === 'Tüm Trendler' ||
        (trend === 'Yükseliş' && h.deger >= 60) ||
        (trend === 'Düşüş' && h.deger < 40) ||
        (trend === 'Kararsız' && h.deger >= 40 && h.deger < 60))
  );
  const shownBolgeler = [...new Set(rows.map((r) => r.bolge))];

  return (
    <div className="page-enter mx-auto max-w-7xl px-4 sm:px-6 py-8">
      <h1 className="text-2xl lg:text-3xl font-extrabold text-navy-900 mb-2">Global Gıda Ekonomisi</h1>
      <p className="text-sm text-slate-500 mb-6">
        Bölgesel fiyat baskısı, tedarik zinciri akışları ve jeopolitik risklere ilişkin etkileşimli görünüm.
      </p>

      {/* Isı haritası */}
      <section className="bg-navy-900 rounded-lg p-6 lg:p-8 mb-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-white">
            <Globe2 className="h-5 w-5 text-brand" />
            Dünya Fiyat Baskısı Isı Haritası
          </h2>
          <div className="flex flex-wrap gap-2">
            {[
              { val: bolge, set: setBolge, opts: bolgeler },
              { val: emtia, set: setEmtia, opts: emtialar },
              { val: trend, set: setTrend, opts: trendler },
            ].map((s, i) => (
              <select
                key={i}
                value={s.val}
                onChange={(e) => s.set(e.target.value)}
                className="appearance-none rounded-md bg-white/10 border border-white/20 px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:ring-2 focus:ring-brand [&>option]:text-navy-900"
              >
                {s.opts.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            ))}
          </div>
        </div>

        <div className="flex flex-col xl:flex-row gap-8">
          <div className="w-full xl:w-auto xl:flex-none xl:max-w-[52%]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] border-separate border-spacing-1.5">
                <thead>
                  <tr>
                    <th className="text-left text-xs font-semibold text-slate-400 pb-1"></th>
                    {['Buğday', 'Mısır', 'Soya', 'Pirinç'].map((e) => (
                      <th key={e} className="text-center text-xs font-semibold text-slate-300 pb-1">{e}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {shownBolgeler.map((b) => (
                    <tr key={b}>
                      <td className="pr-3 text-right text-xs font-semibold text-slate-200 whitespace-nowrap">{b}</td>
                      {['Buğday', 'Mısır', 'Soya', 'Pirinç'].map((e) => {
                        const cell = rows.find((r) => r.bolge === b && r.emtia === e);
                        return (
                          <td key={e} className="p-0">
                            <div
                              className={`h-11 rounded flex items-center justify-center nums text-xs font-bold transition-all duration-200 ${cell ? heatColor(cell.deger) : 'bg-white/5 text-slate-600'}`}
                              title={cell ? `${b} - ${e}: ${cell.deger}/100 baskı endeksi` : 'Veri yok'}
                            >
                              {cell ? cell.deger : '—'}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center gap-3 mt-4 text-[11px] text-slate-400">
              <span>Fiyat baskısı:</span>
              <span className="h-3 w-8 rounded bg-[#F4F6F9]" /> Düşük
              <span className="h-3 w-8 rounded bg-[#FBE3CC]" />
              <span className="h-3 w-8 rounded bg-[#F5C08A]" />
              <span className="h-3 w-8 rounded bg-[#E67E22]" />
              <span className="h-3 w-8 rounded bg-[#D35400]" /> Yüksek
            </div>
          </div>

          <DunyaHaritasi data={rows} />
        </div>
      </section>

      {/* 3'lü panel */}
      <div className="grid gap-6 lg:grid-cols-3 auto-rows-fr">
        {/* Bölgesel endeksler */}
        <div className="bg-white rounded-lg border border-[#E2E8F0] p-5 flex flex-col">
          <h3 className="text-sm font-extrabold text-navy-900 uppercase tracking-wide mb-0.5">Bölgesel Fiyat Endeksleri</h3>
          <p className="text-[11px] text-slate-400 mb-4">2020 = 100 baz yılı, yığılmış görünüm</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bolgeselEndeks} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis dataKey="bolge" type="category" tick={{ fontSize: 11, fill: '#334155' }} axisLine={false} tickLine={false} width={80} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="bucekide" name="Buğday" stackId="a" fill="#132238" />
                <Bar dataKey="misir" name="Mısır" stackId="a" fill="#E67E22" />
                <Bar dataKey="diger" name="Diğer" stackId="a" fill="#94a3b8" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sankey benzeri akış */}
        <div className="bg-white rounded-lg border border-[#E2E8F0] p-5 flex flex-col">
          <h3 className="flex items-center gap-2 text-sm font-extrabold text-navy-900 uppercase tracking-wide mb-0.5">
            <Ship className="h-4 w-4 text-brand" /> Kritik Tedarik Zincirleri
          </h3>
          <p className="text-[11px] text-slate-400 mb-4">İhraç ülkesinden tüketici bölgesine tahıl akışı</p>
          <div className="space-y-5">
            {[
              { kaynak: 'Ukrayna', hedefler: [['Afrika', 70], ['Asya', 45], ['Avrupa', 30]] as [string, number][] , renk: '#E67E22' },
              { kaynak: 'Brezilya', hedefler: [['Asya', 85], ['Afrika', 40], ['Avrupa', 35]] as [string, number][], renk: '#16A34A' },
              { kaynak: 'ABD', hedefler: [['Asya', 75], ['Afrika', 50], ['Avrupa', 45]] as [string, number][], renk: '#132238' },
            ].map((kaynak) => (
              <div key={kaynak.kaynak}>
                <p className="text-xs font-bold text-navy-900 mb-1.5">{kaynak.kaynak}</p>
                <div className="space-y-1.5">
                  {kaynak.hedefler.map(([hedef, genislik]) => (
                    <div key={hedef} className="flex items-center gap-2">
                      <div className="h-3 flex-1 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${genislik}%`, backgroundColor: kaynak.renk }}
                        />
                      </div>
                      <span className="w-14 text-[11px] text-slate-500">{hedef}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Jeopolitik risk */}
        <div className="bg-white rounded-lg border border-[#E2E8F0] p-5 flex flex-col">
          <h3 className="flex items-center gap-2 text-sm font-extrabold text-navy-900 uppercase tracking-wide mb-0.5">
            <AlertTriangle className="h-4 w-4 text-brand" /> Jeopolitik Risk Haritası
          </h3>
          <p className="text-[11px] text-slate-400 mb-4">Gıda tedarikini etkileyen ülke bazlı risk puanları</p>
          <ul className="space-y-3">
            {riskler.map((r) => (
              <li key={r.ulke} className={`rounded-md border p-3 ${riskRenk(r.seviye).split(' ')[0]}`}>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="flex items-center gap-1.5 text-sm font-bold text-navy-900">
                    <MapPin className="h-3.5 w-3.5" /> {r.ulke}
                  </span>
                  <span className={`nums rounded border px-1.5 py-0.5 text-[10px] font-extrabold ${riskRenk(r.seviye)}`}>
                    {r.puan} · {r.seviye}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-snug mb-2">{r.aciklama}</p>
                <div className="h-1.5 rounded-full bg-white/70 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${r.puan >= 80 ? 'bg-loss' : r.puan >= 50 ? 'bg-[#D35400]' : 'bg-gain'}`}
                    style={{ width: `${r.puan}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
