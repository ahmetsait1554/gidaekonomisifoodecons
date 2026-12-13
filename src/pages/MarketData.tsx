import { useState, useEffect } from 'react';
import {
  TrendingUp, TrendingDown, Sparkles, CalendarRange, CalendarDays, CalendarClock, MapPin, Info,
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, ReferenceLine,
} from 'recharts';
import Sidebar from '@/components/Sidebar';
import TarimPiyasalari from '@/components/TarimPiyasalari';
import { SectionHeader } from '@/components/shared';
import { faoIndex } from '@/lib/market';
import { fetchMarketDipnots, type DbMarketDipnot } from '@/lib/supabase';
import {
  borsaVerileriniCek, borsaTickerVerisi,
  type BorsaKayit, type BorsaVeri, type BorsaTickerOge,
} from '@/lib/borsa';
import { pct, fmtTr } from '@/lib/format';
import { useSeo } from '@/lib/useSeo';

const SITE_URL = 'https://gidaekonomisi.com';

const tablar = [
  { label: 'Gıda Emtiaları', icon: Sparkles },
  { label: 'Son 7 Gün', icon: CalendarDays },
  { label: 'Son 30 Gün', icon: CalendarRange },
  { label: 'Özel Tarih', icon: CalendarClock },
];

const bolgeler = ['Küresel', 'Avrupa', 'Karadeniz', 'Kuzey Amerika', 'Güney Amerika', 'Asya-Pasifik', 'Türkiye'];

function Spark({ data, color }: { data: number[]; color: string }) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const pad = (max - min) * 0.3 || Math.abs(max) * 0.005 || 0.5;
  const chartData = data.map((v, i) => ({ i, v }));
  return (
    <div className="h-8 w-24">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 4, bottom: 4, left: 0, right: 0 }}>
          <YAxis hide domain={[min - pad, max + pad]} />
          <Line type="monotone" dataKey="v" stroke={color} strokeWidth={1.8} dot={false} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

interface EmtiaSatiri {
  oge: BorsaTickerOge;
  spark: number[];
}

interface JsonLdRecord {
  [key: string]: unknown;
}

function piyasaDatasetJsonLd(satirlar: EmtiaSatiri[], karsilastirmaTarihi?: string): JsonLdRecord {
  const variableMeasured = satirlar.map(({ oge }) => ({
    '@type': 'PropertyValue',
    name: oge.ad,
    value: oge.fiyat,
    unitText: oge.birim,
  }));
  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: 'GıdaEkonomisi Piyasa Verileri — Gıda ve Tarım Emtia Fiyatları',
    description:
      'Türkiye tarım borsalarından derlenen canlı gıda emtia fiyatları: buğday, arpa, mısır, soya, süt, şeker, ayçiçeği, dana ve kuzu karkas fiyatları, günlük değişim oranları ve en çok yükselen/düşen ürünler.',
    url: `${SITE_URL}/#/piyasa-verileri`,
    keywords: ['gıda emtiaları', 'tarım borsası', 'emtia fiyatları', 'piyasa verileri', 'tarımsal fiyatlar'],
    creator: {
      '@type': 'NewsMediaOrganization',
      name: 'GıdaEkonomisi',
      url: SITE_URL,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/favicon.png` },
    },
    isAccessibleForFree: true,
    ...(karsilastirmaTarihi ? { temporalCoverage: karsilastirmaTarihi } : {}),
    variableMeasured,
  };
}

function piyasaWebPageJsonLd(): JsonLdRecord {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Piyasa Verileri',
    description: 'Küresel gıda emtialarının anlık fiyatları, değişim oranları ve işlem hacimleri.',
    url: `${SITE_URL}/#/piyasa-verileri`,
    isPartOf: {
      '@type': 'WebSite',
      name: 'GıdaEkonomisi',
      url: SITE_URL,
    },
  };
}

function JsonLd({ veri }: { veri: JsonLdRecord }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(veri) }} />;
}

export default function MarketData() {
  const [aktifTab, setAktifTab] = useState(0);
  const [bolge, setBolge] = useState('Küresel');
  const [veri, setVeri] = useState<BorsaVeri | null>(null);
  const [emtiaSatirlari, setEmtiaSatirlari] = useState<EmtiaSatiri[]>([]);
  const [kazananlar, setKazananlar] = useState<BorsaKayit[]>([]);
  const [kaybedenler, setKaybedenler] = useState<BorsaKayit[]>([]);
  const [dipnotlar, setDipnotlar] = useState<DbMarketDipnot[]>([]);

  useSeo({
    baslik: 'Piyasa Verileri | GıdaEkonomisi',
    aciklama: 'Küresel gıda emtialarının anlık fiyatları, değişim oranları ve işlem hacimleri — canlı tarım borsası verileri.',
    yol: '/piyasa-verileri',
  });

  useEffect(() => {
    let gecerli = true;
    fetchMarketDipnots()
      .then((d) => {
        if (!gecerli) return;
        setDipnotlar(d);
      })
      .catch(() => {});
    return () => { gecerli = false; };
  }, []);

  useEffect(() => {
    let gecerli = true;
    borsaVerileriniCek()
      .then((v) => {
        if (!gecerli) return;
        setVeri(v);

        const eslesenler = borsaTickerVerisi(v.kayitlar);
        const satirlar: EmtiaSatiri[] = eslesenler.map((oge) => {
          const ayniUrun = v.kayitlar.filter((k) => {
            const ad = k.urunAdi.toLocaleLowerCase('tr');
            return (oge.ad === 'Buğday' && ad.includes('buğday')) ||
              (oge.ad === 'Arpa' && ad.includes('arpa') && !ad.includes('grup') && !ad.includes('derece')) ||
              (oge.ad === 'Mısır' && ad.includes('mısır') && !ad.includes('slajı') && !ad.includes('taze')) ||
              (oge.ad === 'Soya' && ad.includes('soya')) ||
              (oge.ad === 'Süt' && ad.includes('süt') && !ad.includes('kuzusu')) ||
              (oge.ad === 'Şeker' && ad.includes('şeker')) ||
              (oge.ad === 'Ayçiçeği' && ad.includes('ayçiçeği') && !ad.includes('yağı')) ||
              (oge.ad === 'Dana Karkas' && ad.includes('dana')) ||
              (oge.ad === 'Kuzu Karkas' && ad.includes('kuzu'));
          });
          const benzersiz = new Map<string, number>();
          for (const k of ayniUrun) {
            const f = k.ortalama ?? ((k.enDusuk != null && k.enYuksek != null) ? (k.enDusuk + k.enYuksek) / 2 : k.enYuksek ?? k.enDusuk);
            if (f != null) benzersiz.set(`${k.il}|${k.urunAdi}`, f);
          }
          return { oge, spark: Array.from(benzersiz.values()).slice(0, 7) };
        });
        setEmtiaSatirlari(satirlar.filter((s) => s.spark.length > 0));

        const degisenler = v.kayitlar.filter((k) => k.degisimYuzde != null);
        const yukselen = [...degisenler].filter((k) => (k.degisimYuzde ?? 0) > 0).sort((a, b) => (b.degisimYuzde ?? 0) - (a.degisimYuzde ?? 0));
        const dusen = [...degisenler].filter((k) => (k.degisimYuzde ?? 0) < 0).sort((a, b) => (a.degisimYuzde ?? 0) - (b.degisimYuzde ?? 0));
        setKazananlar(yukselen.slice(0, 5));
        setKaybedenler(dusen.slice(0, 5));
      })
      .catch(() => {});
    return () => { gecerli = false; };
  }, []);

  return (
    <>
      <JsonLd veri={piyasaWebPageJsonLd()} />
      {emtiaSatirlari.length > 0 && (
        <JsonLd veri={piyasaDatasetJsonLd(emtiaSatirlari, veri?.karsilastirmaTarihi ?? undefined)} />
      )}
    <div className="page-enter mx-auto max-w-7xl px-4 sm:px-6 py-8">
      <div className="grid gap-8 xl:grid-cols-12">
        <div className="xl:col-span-9">
          <h1 className="text-2xl lg:text-3xl font-extrabold text-navy-900 mb-2">Piyasa Verileri</h1>
          <p className="text-sm text-slate-500 mb-6">
            Küresel gıda emtialarının anlık fiyatları, değişim oranları ve işlem hacimleri.
          </p>

          {/* Filtre sekmeleri */}
          <div className="flex flex-wrap items-center gap-2 mb-6">
            {tablar.map((t, i) => (
              <button
                key={t.label}
                onClick={() => setAktifTab(i)}
                className={`flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
                  aktifTab === i
                    ? 'bg-navy-900 text-white'
                    : 'bg-white border border-[#E2E8F0] text-slate-600 hover:border-brand hover:text-brand'
                }`}
              >
                <t.icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            ))}
            <div className="relative ml-auto">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <select
                value={bolge}
                onChange={(e) => setBolge(e.target.value)}
                className="appearance-none rounded-md border border-[#E2E8F0] bg-white pl-9 pr-8 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand"
              >
                {bolgeler.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Canlı borsa bültenleri */}
          <TarimPiyasalari />

          {/* Emtia tablosu — canlı borsa verisi */}
          <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden mb-8">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-navy-900 text-white text-left">
                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider">Emtia</th>
                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-right">Fiyat</th>
                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-right">Değişim</th>
                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider hidden md:table-cell">Piyasa Trendi</th>
                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-right">Kaynak</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {veri === null &&
                    Array.from({ length: 6 }).map((_, i) => (
                      <tr key={i}>
                        <td className="px-5 py-4"><div className="h-4 w-32 animate-pulse rounded bg-slate-200" /></td>
                        <td className="px-5 py-4"><div className="ml-auto h-4 w-20 animate-pulse rounded bg-slate-200" /></td>
                        <td className="px-5 py-4"><div className="ml-auto h-4 w-14 animate-pulse rounded bg-slate-200" /></td>
                        <td className="px-5 py-4 hidden md:table-cell"><div className="h-8 w-24 animate-pulse rounded bg-slate-100" /></td>
                        <td className="px-5 py-4"><div className="ml-auto h-4 w-20 animate-pulse rounded bg-slate-200" /></td>
                      </tr>
                    ))}
                  {veri !== null && emtiaSatirlari.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-5 py-8 text-center text-sm text-slate-400">
                        Borsa verileri şu anda alınamıyor.
                      </td>
                    </tr>
                  )}
                  {emtiaSatirlari.map(({ oge, spark }) => {
                    const up = (oge.degisim ?? 0) >= 0;
                    const sonFiyat = spark[spark.length - 1] ?? oge.fiyat;
                    return (
                      <tr key={oge.anahtar} className="hover:bg-slate-50 transition-colors">
                        <td className="px-5 py-4">
                          <span className="font-semibold text-navy-900">{oge.ad}</span>
                        </td>
                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <span className="nums font-bold text-navy-900">{fmtTr(sonFiyat)}</span>
                          <span className="text-[11px] text-slate-400 ml-1.5 nums">{oge.birim}</span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          {oge.degisim != null ? (
                            <span className={`nums inline-flex items-center gap-1 text-xs font-bold ${up ? 'text-gain' : 'text-loss'}`}>
                              {up ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                              {pct(oge.degisim)}
                            </span>
                          ) : (
                            <span className="nums text-xs font-semibold text-slate-400">-</span>
                          )}
                        </td>
                        <td className="px-5 py-4 hidden md:table-cell">
                          {spark.length >= 2 ? (
                            <Spark data={spark} color={up ? '#16A34A' : '#DC2626'} />
                          ) : (
                            <span className="text-xs text-slate-400">-</span>
                          )}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <span className="inline-block rounded bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600">
                            {oge.il} Borsası
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {veri?.karsilastirmaTarihi && emtiaSatirlari.length > 0 && (
              <p className="px-5 py-2.5 text-[11px] text-slate-400 border-t border-[#E2E8F0]">
                Değişimler, {veri.karsilastirmaTarihi} tarihli borsa bülteni ile karşılaştırılarak hesaplanmıştır.
              </p>
            )}
          </div>

          {/* Alt bölüm */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div>
              <SectionHeader title="En Çok Kazananlar ve Kaybedenler" />
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="bg-white rounded-lg border border-[#E2E8F0] p-4">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gain mb-3">
                    <TrendingUp className="h-4 w-4" /> Yükselenler
                  </h3>
                  <ul className="divide-y divide-[#E2E8F0]">
                    {kazananlar.map((w) => (
                      <li key={w.id} className="flex items-center justify-between py-2.5">
                        <div>
                          <p className="text-[13px] font-semibold text-navy-900">{w.urunAdi}</p>
                          <p className="nums text-[11px] text-slate-400 text-right">{w.il} · {fmtTr(w.ortalama ?? w.enYuksek ?? w.enDusuk ?? 0)} {w.birim}</p>
                        </div>
                        <span className="nums text-xs font-bold text-gain w-14 text-right">{pct(w.degisimYuzde ?? 0)}</span>
                      </li>
                    ))}
                    {kazananlar.length === 0 && (
                      <li className="py-4 text-xs text-slate-400 text-center">Henüz değişim verisi oluşmadı.</li>
                    )}
                  </ul>
                </div>
                <div className="bg-white rounded-lg border border-[#E2E8F0] p-4">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-loss mb-3">
                    <TrendingDown className="h-4 w-4" /> Düşenler
                  </h3>
                  <ul className="divide-y divide-[#E2E8F0]">
                    {kaybedenler.map((l) => (
                      <li key={l.id} className="flex items-center justify-between py-2.5">
                        <div>
                          <p className="text-[13px] font-semibold text-navy-900">{l.urunAdi}</p>
                          <p className="nums text-[11px] text-slate-400 text-right">{l.il} · {fmtTr(l.ortalama ?? l.enYuksek ?? l.enDusuk ?? 0)} {l.birim}</p>
                        </div>
                        <span className="nums text-xs font-bold text-loss w-14 text-right">{pct(l.degisimYuzde ?? 0)}</span>
                      </li>
                    ))}
                    {kaybedenler.length === 0 && (
                      <li className="py-4 text-xs text-slate-400 text-center">Henüz değişim verisi oluşmadı.</li>
                    )}
                  </ul>
                </div>
              </div>
              {dipnotlar.length > 0 && (
                <div className="mt-3 flex items-start gap-2 rounded-md border border-[#E2E8F0] bg-amber-50/60 px-4 py-3">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">Editör Dipnotu</p>
                    <p className="text-xs text-navy-900 leading-relaxed mt-0.5">{dipnotlar[0].dipnot}</p>
                    <p className="text-[11px] text-slate-400 nums mt-1">
                      {new Date(dipnotlar[0].created_at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div>
              <SectionHeader title="Dünya Gıda Endeksleri (FAO)" />
              <div className="bg-white rounded-lg border border-[#E2E8F0] p-5 h-[320px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={faoIndex}>
                    <defs>
                      <linearGradient id="faoGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#132238" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="#132238" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#CBD5E1" vertical />
                    <XAxis dataKey="ay" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={{ stroke: '#94A3B8' }} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} domain={[110, 130]} width={40} />
                    <Tooltip
                      formatter={(v) => [`${v} puan`, 'FAO Endeksi']}
                      contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }}
                    />
                    <ReferenceLine y={124.3} stroke="#D35400" strokeDasharray="4 4" label={{ value: 'Güncel', position: 'insideTopRight', fontSize: 10, fill: '#D35400' }} />
                    <Area
                      type="monotone"
                      dataKey="deger"
                      stroke="#132238"
                      strokeWidth={2.5}
                      fill="url(#faoGrad)"
                      dot={{ r: 3.5, fill: '#132238', strokeWidth: 2, stroke: '#FFFFFF' }}
                      activeDot={{ r: 5, fill: '#E67E22', stroke: '#FFFFFF', strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        <div className="xl:col-span-3">
          <Sidebar />
        </div>
      </div>
    </div>
    </>
  );
}
