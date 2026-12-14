import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Leaf, Calculator, ArrowRight, Droplets, Recycle, Sprout, Loader2, X } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer, ComposedChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { fetchPublished, fetchIklimRiskBolgeleri, type DbArticle, type IklimRiskBolgesi, type IklimYilVerisi } from '@/lib/supabase';

const kpi = [
  { label: 'Karbon Ayak İzi Azalımı', deger: '-15%', aciklama: 'YTD', spark: [100, 98, 96, 93, 90, 87, 85], renk: '#16A34A' },
  { label: 'Yenilenebilir Enerji Kullanımı', deger: '%22', aciklama: 'Toplam tüketimde pay', spark: [14, 15, 17, 18, 20, 21, 22], renk: '#E67E22' },
  { label: 'Sürdürülebilir Tarım Yatırımları', deger: '+18%', aciklama: 'YTD', spark: [100, 103, 105, 109, 112, 115, 118], renk: '#132238' },
];

const haberler = [
  {
    baslik: 'Kuraklığa dayanıklı tohum çeşitleri yaygınlaşıyor',
    ozet: 'Yeni nesil tohumlar, su tüketimini yüzde 20 azaltarak verim kaybını sınırlıyor.',
    kategori: 'İklim Adaptasyonu',
  },
  {
    baslik: 'Sulama modernizasyonu projelerinde yeni dönem',
    ozet: 'Damla sulama altyapısına yapılan yatırımlar, tarımsal su verimliliğini artırıyor.',
    kategori: 'Su Yönetimi',
  },
  {
    baslik: 'Biyoçeşitlilik dostu tarım uygulamaları destekleniyor',
    ozet: 'Ekosistem temelli üretim modelleri için yeni hibe programları açıklandı.',
    kategori: 'Biyoçeşitlilik',
  },
];

function IklimHaberleri() {
  const [iklimHaberleri, setIklimHaberleri] = useState<DbArticle[] | null>(null);

  useEffect(() => {
    fetchPublished('iklim')
      .then(setIklimHaberleri)
      .catch(() => setIklimHaberleri([]));
  }, []);

  if (iklimHaberleri === null) {
    return (
      <div className="flex justify-center py-8 text-slate-300">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (iklimHaberleri.length === 0) {
    return (
      <ul className="space-y-4">
        {haberler.map((h) => (
          <li key={h.baslik} className="bg-white rounded-lg border border-[#E2E8F0] p-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-brand">{h.kategori}</span>
            <h3 className="text-sm font-bold leading-snug text-navy-900 mt-1">{h.baslik}</h3>
            <p className="text-xs text-slate-500 leading-relaxed mt-1">{h.ozet}</p>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className="space-y-4">
      {iklimHaberleri.map((a) => (
        <li key={a.id} className="group bg-white rounded-lg border border-[#E2E8F0] p-4 hover:shadow-md transition-shadow">
          <Link to={`/haber-okuma/${a.id}`} className="block">
            <span className="text-[10px] font-bold uppercase tracking-wider text-brand">{a.category}</span>
            <h3 className="text-sm font-bold leading-snug text-navy-900 group-hover:text-brand transition-colors mt-1">
              {a.title}
            </h3>
            {a.lede && <p className="text-xs text-slate-500 leading-relaxed mt-1">{a.lede}</p>}
            <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-brand">
              Devamını oku <ArrowRight className="h-3 w-3" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

const varsayilanHaritaBolgeleri = [
  { bolge: 'Akdeniz Kuşağı', puan: 82 },
  { bolge: 'Sahel', puan: 91 },
  { bolge: 'Güneydoğu Asya', puan: 64 },
  { bolge: 'Orta Avrupa', puan: 38 },
  { bolge: 'Kaliforniya', puan: 74 },
  { bolge: 'Pampa Ovası', puan: 42 },
];

function IklimRiskHaritasi() {
  const [bolgeler, setBolgeler] = useState<IklimRiskBolgesi[] | null>(null);

  useEffect(() => {
    fetchIklimRiskBolgeleri()
      .then((v) => setBolgeler(v))
      .catch(() => setBolgeler(null));
  }, []);

  if (bolgeler === null || bolgeler.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-[#E2E8F0] p-5">
        <h3 className="flex items-center gap-2 text-sm font-bold text-navy-900 uppercase tracking-wide mb-1">
          <Droplets className="h-4 w-4 text-brand" />
          İklim Riski ve Gıda Güvenliği Haritası
        </h3>
        <p className="text-xs text-slate-400 mb-4">Bölgesel risk endeksi (0-100)</p>
        <div className="grid grid-cols-2 gap-2.5">
          {varsayilanHaritaBolgeleri.map((b) => (
            <BolgeKarti key={b.bolge} bolge={b.bolge} puan={b.puan} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-[#E2E8F0] p-5">
      <h3 className="flex items-center gap-2 text-sm font-bold text-navy-900 uppercase tracking-wide mb-1">
        <Droplets className="h-4 w-4 text-brand" />
        İklim Riski ve Gıda Güvenliği Haritası
      </h3>
      <p className="text-xs text-slate-400 mb-4">Bölgesel risk endeksi (0-100)</p>
      <div className="grid grid-cols-2 gap-2.5">
        {bolgeler.map((b) => (
          <BolgeKarti key={b.bolge} bolge={b.bolge} puan={b.puan} analiz={b.analiz} iklimVerisi={b.iklimVerisi} />
        ))}
      </div>
    </div>
  );
}

function BolgeKarti({ bolge, puan, analiz, iklimVerisi }: { bolge: string; puan: number; analiz?: string; iklimVerisi?: IklimYilVerisi[] }) {
  const [detay, setDetay] = useState(false);
  return (
    <div
      onClick={() => analiz && setDetay(true)}
      className={`rounded-md border border-[#E2E8F0] p-3 ${analiz ? 'cursor-pointer hover:border-brand transition-colors' : ''}`}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-xs font-bold text-navy-900">{bolge}</span>
        <span
          className={`nums shrink-0 rounded px-1.5 py-0.5 text-[10px] font-extrabold ${
            puan >= 80 ? 'bg-loss text-white' : puan >= 60 ? 'bg-[#D35400] text-white' : puan >= 40 ? 'bg-amber-500 text-white' : 'bg-gain text-white'
          }`}
        >
          {puan}
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
        <div
          className={`h-full rounded-full ${puan >= 80 ? 'bg-loss' : puan >= 60 ? 'bg-[#D35400]' : puan >= 40 ? 'bg-amber-500' : 'bg-gain'}`}
          style={{ width: `${puan}%` }}
        />
      </div>
      <p className="nums mt-1.5 text-[10px] text-slate-400">Risk endeksi / 100</p>
      {analiz && detay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-navy-900/60" onClick={() => setDetay(false)} />
          <div className="relative w-full max-w-xl rounded-lg bg-white shadow-xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0] bg-navy-900 rounded-t-lg">
              <h3 className="text-sm font-bold uppercase tracking-wide text-white truncate">
                {bolge} · Tarım Analizi
              </h3>
              <button onClick={() => setDetay(false)} className="p-1.5 rounded hover:bg-white/10">
                <X className="h-5 w-5 text-white" />
              </button>
            </div>
            <div className="p-5">
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{analiz}</p>
              {iklimVerisi && iklimVerisi.length >= 2 && (
                <div className="mt-5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
                    Sıcaklık ve Yağış Değişimi (Yıllara Göre)
                  </p>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart
                        data={[...iklimVerisi].sort((a, b) => a.yil - b.yil).map((v) => ({ yil: v.yil, sicaklik: v.sicaklik, yagis: v.yagis }))}
                      >
                        <XAxis dataKey="yil" tick={{ fontSize: 11 }} stroke="#94A3B8" />
                        <YAxis yAxisId="sicaklik" tick={{ fontSize: 11 }} stroke="#94A3B8" unit="°C" />
                        <YAxis yAxisId="yagis" orientation="right" tick={{ fontSize: 11 }} stroke="#94A3B8" unit="mm" />
                        <Tooltip formatter={(deger) => `${deger}`} />
                        <Bar yAxisId="yagis" dataKey="yagis" name="Yağış" fill="#0EA5E9" radius={[3, 3, 0, 0]} />
                        <Line yAxisId="sicaklik" type="monotone" dataKey="sicaklik" name="Sıcaklık" stroke="#E67E22" strokeWidth={2.5} dot={{ r: 3 }} />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Çubuklar yıllık toplam yağışı (mm), çizgi yıllık ortalama sıcaklığı (°C) gösterir.
                  </p>
                </div>
              )}
              <div className="mt-4 flex items-center gap-3">
                <span
                  className={`nums rounded px-2 py-1 text-xs font-extrabold ${
                    puan >= 80 ? 'bg-loss text-white' : puan >= 60 ? 'bg-[#D35400] text-white' : puan >= 40 ? 'bg-amber-500 text-white' : 'bg-gain text-white'
                  }`}
                >
                  {puan}
                </span>
                <p className="text-[11px] text-slate-400">Risk endeksi / 100</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Sustainability() {
  const [hektar, setHektar] = useState(50);
  const [yakit, setYakit] = useState(120);
  const [gubre, setGubre] = useState(30);

  const karbon = Math.round(hektar * 1.8 + yakit * 2.3 + gubre * 0.9);
  const offset = Math.round(karbon * 0.15);

  return (
    <div className="page-enter mx-auto max-w-7xl px-4 sm:px-6 py-8">
      <h1 className="text-2xl lg:text-3xl font-extrabold text-navy-900 mb-2">Sürdürülebilirlik ve İklim</h1>
      <p className="text-sm text-slate-500 mb-6">
        İklim riski, gıda güvenliği ve yeşil ekonomi göstergelerinin birleşik görünümü.
      </p>

      {/* Üst Dashboard */}
      <div className="grid gap-6 lg:grid-cols-3 mb-10">
        {/* Sol görsel */}
        <div className="relative rounded-lg overflow-hidden min-h-[280px] flex items-end">
          <img src="/tarim-enerji.webp" alt="Tarım ve yenilenebilir enerji" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-900/90 via-navy-900/40 to-transparent" />
          <div className="relative p-6">
            <span className="inline-block bg-brand text-white text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded mb-3">
              Yeşil Dönüşüm
            </span>
            <h2 className="text-xl font-bold text-white leading-snug">
              Tarımda Yenilenebilir Enerjiye Geçiş Hızlanıyor
            </h2>
            <p className="mt-2 text-sm text-slate-200 leading-relaxed">
              Çiftlik ölçeğinde güneş ve rüzgar yatırımları, enerji maliyetlerini düşürürken
              karbon ayak izini küçültüyor.
            </p>
          </div>
        </div>

        {/* Orta: harita */}
        <IklimRiskHaritasi />

        {/* Sağ: KPI kartları */}
        <div className="flex flex-col gap-4">
          {kpi.map((k) => (
            <div key={k.label} className="bg-white rounded-lg border border-[#E2E8F0] p-4">
              <p className="text-xs font-semibold text-slate-500">{k.label}</p>
              <div className="flex items-end justify-between mt-1">
                <p className="nums text-2xl font-extrabold text-navy-900">
                  {k.deger}
                  <span className="ml-1.5 text-[11px] font-medium text-slate-400">{k.aciklama}</span>
                </p>
                <div className="h-10 w-24">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={k.spark.map((v, i) => ({ i, v }))}>
                      <Line type="monotone" dataKey="v" stroke={k.renk} strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Etkileşimli araç kartı */}
      <div className="grid gap-6 lg:grid-cols-3 mb-10">
        <div className="lg:col-span-2 bg-white rounded-lg border border-[#E2E8F0] p-6">
          <div className="flex items-center gap-2 mb-1">
            <Calculator className="h-5 w-5 text-brand" />
            <h2 className="text-lg font-bold text-navy-900">Karbon Ayak İzi Hesaplama</h2>
          </div>
          <p className="text-sm text-slate-500 mb-6">
            İşletmenizin yıllık karbon emisyonunu tahmin edin. Değerleri güncelleyin, sonuç anında hesaplanır.
          </p>
          <div className="grid gap-5 sm:grid-cols-3">
            <label className="block">
              <span className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-1.5">
                <span className="flex items-center gap-1"><Sprout className="h-3.5 w-3.5 text-brand" /> Ekili Alan</span>
                <span className="nums">{hektar} ha</span>
              </span>
              <input type="range" min={1} max={500} value={hektar} onChange={(e) => setHektar(+e.target.value)} className="w-full accent-[#E67E22]" />
            </label>
            <label className="block">
              <span className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-1.5">
                <span className="flex items-center gap-1"><Recycle className="h-3.5 w-3.5 text-brand" /> Yakıt Kullanımı</span>
                <span className="nums">{yakit} L/h</span>
              </span>
              <input type="range" min={10} max={400} value={yakit} onChange={(e) => setYakit(+e.target.value)} className="w-full accent-[#E67E22]" />
            </label>
            <label className="block">
              <span className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-1.5">
                <span className="flex items-center gap-1"><Leaf className="h-3.5 w-3.5 text-brand" /> Gübre Tüketimi</span>
                <span className="nums">{gubre} kg/ha</span>
              </span>
              <input type="range" min={5} max={120} value={gubre} onChange={(e) => setGubre(+e.target.value)} className="w-full accent-[#E67E22]" />
            </label>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-md bg-navy-900 px-4 py-3.5 flex items-center justify-between gap-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300 leading-snug">Tahmini Yıllık<br />Emisyon</p>
              <p className="nums text-xl font-extrabold text-white whitespace-nowrap">
                {karbon.toLocaleString('tr-TR')}
                <span className="ml-1 text-[11px] font-medium text-slate-300">ton CO₂</span>
              </p>
            </div>
            <div className="rounded-md bg-green-50 border border-green-200 px-4 py-3.5 flex items-center justify-between gap-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-gain leading-snug">Karbonsuzlaştırma<br />Potansiyeli</p>
              <p className="nums text-xl font-extrabold text-navy-900 whitespace-nowrap">
                {offset.toLocaleString('tr-TR')}
                <span className="ml-1 text-[11px] font-medium text-slate-500">ton CO₂</span>
              </p>
            </div>
          </div>
        </div>

        {/* İklim adaptasyonu haberleri */}
        <div>
          <div className="flex items-center gap-2 border-b-2 border-navy-900 pb-2.5 mb-5">
            <Droplets className="h-4 w-4 text-brand" />
            <h2 className="text-lg font-bold text-navy-900 uppercase tracking-tight">İklim Adaptasyonu</h2>
          </div>
          <IklimHaberleri />
        </div>
      </div>
    </div>
  );
}
