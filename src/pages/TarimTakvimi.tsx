import { useEffect, useState } from 'react';
import { X, CalendarDays, AlertTriangle, Sprout, Tractor, Droplets, Scissors, MapPin, Loader2 } from 'lucide-react';
import { fetchSupports, fetchCriticalDates, DbSupport, DbCriticalDate } from '@/lib/supabase';

type Faaliyet = 'ekim' | 'bakim' | 'hasat';

interface Row {
  urun: string;
  faaliyetler: Record<number, Faaliyet | undefined>;
}

const aylar = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

const takvim: Row[] = [
  {
    urun: 'Buğday',
    faaliyetler: { 9: 'ekim', 10: 'ekim', 0: 'bakim', 1: 'bakim', 2: 'bakim', 3: 'bakim', 4: 'bakim', 5:'hasat', 6: 'hasat' },
  },
  {
    urun: 'Mısır',
    faaliyetler: { 3: 'ekim', 4: 'ekim', 5: 'bakim', 6: 'bakim', 7: 'bakim', 8: 'hasat', 9: 'hasat' },
  },
  {
    urun: 'Ayçiçeği',
    faaliyetler: { 3: 'ekim', 4: 'ekim', 5: 'bakim', 6: 'bakim', 7: 'hasat', 8: 'hasat' },
  },
  {
    urun: 'Pamuk',
    faaliyetler: { 3: 'ekim', 4: 'ekim', 5: 'bakim', 6: 'bakim', 7: 'bakim', 8: 'hasat' },
  },
];

const faaliyetMeta: Record<Faaliyet, { label: string; renk: string; icon: typeof Sprout }> = {
  ekim: { label: 'Ekim', renk: 'bg-green-100 text-gain border-green-300', icon: Sprout },
  bakim: { label: 'Bakım', renk: 'bg-sky-100 text-sky-600 border-sky-300', icon: Droplets },
  hasat: { label: 'Hasat', renk: 'bg-orange-100 text-[#D35400] border-orange-300', icon: Scissors },
};

const bolgeler = [
  { ad: 'Trakya ve Marmara', notes: 'Buğday ve ayçiçeği ağırlıklı; hasat Temmuz başında başlar.' },
  { ad: 'İç Anadolu', notes: 'Buğday-arpa kuşağı; don riski Mart sonunda etkin.' },
  { ad: 'Ege', notes: 'Pamuk ve mısır; sulama kaynaklı bakım dönemi uzundur.' },
  { ad: 'Akdeniz ve Güneydoğu', notes: 'Erken ekim; pamuk hasadı Eylülde başlar.' },
  { ad: 'Karadeniz', notes: 'Mısır ve çay; yağış rejimi bakım takvimini belirler.' },
];

function tarihKisa(t: string | null): string {
  if (!t) return '';
  return new Date(t + 'T00:00:00').toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function tarihFormat(t: string | null): string {
  if (!t) return '';
  return new Date(t + 'T00:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
}

function FaaliyetHucresi({ f }: { f: Faaliyet | undefined }) {
  if (!f) return <td className="px-1 py-1.5" />;
  const m = faaliyetMeta[f];
  const Icon = m.icon;
  return (
    <td className="px-1 py-1.5">
      <div className={`flex items-center justify-center gap-1 rounded border text-[10px] font-semibold py-1.5 ${m.renk}`} title={m.label}>
        <Icon className="h-3 w-3 shrink-0" />
        <span className="hidden xl:inline">{m.label}</span>
      </div>
    </td>
  );
}

export default function TarimTakvimi() {
  const [popupAcik, setPopupAcik] = useState(false);
  const [destekler, setDestekler] = useState<DbSupport[] | null>(null);
  const [tarihler, setTarihler] = useState<DbCriticalDate[] | null>(null);

  useEffect(() => {
    fetchSupports().then(setDestekler).catch(() => setDestekler([]));
    fetchCriticalDates().then(setTarihler).catch(() => setTarihler([]));
  }, []);

  return (
    <div className="page-enter mx-auto max-w-7xl px-4 sm:px-6 py-8">
      <h1 className="text-2xl lg:text-3xl font-extrabold text-navy-900 mb-2">Tarım Takvimi ve Devlet Destekleri</h1>
      <p className="text-sm text-slate-500 mb-6">
        Ekim, bakım ve hasat dönemlerini izleyin; güncel destek programlarını ve son başvuru tarihlerini kaçırmayın.
      </p>

      <div className="grid gap-8 xl:grid-cols-12">
        {/* Sol panel */}
        <div className="xl:col-span-7 space-y-6">
          <section className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
            <div className="flex items-center gap-2 px-5 py-4 border-b border-[#E2E8F0] bg-navy-900">
              <Tractor className="h-4 w-4 text-brand" />
              <h2 className="text-sm font-bold uppercase tracking-wide text-white">Hasat ve Ekim Takvimi</h2>
            </div>
            <div className="overflow-x-auto p-5">
              <table className="w-full min-w-[820px]">
                <thead>
                  <tr>
                    <th className="text-left text-xs font-bold text-slate-500 uppercase pb-2 pr-4">Ürün</th>
                    {aylar.map((a) => (
                      <th key={a} className="text-center text-[11px] font-semibold text-slate-500 pb-2 px-1">{a}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {takvim.map((r) => (
                    <tr key={r.urun} className="border-t border-[#E2E8F0]">
                      <td className="pr-4 py-2 text-[13px] font-bold text-navy-900 whitespace-nowrap">{r.urun}</td>
                      {aylar.map((_, i) => (
                        <FaaliyetHucresi key={i} f={r.faaliyetler[i]} />
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex flex-wrap items-center gap-4 mt-4 text-[11px] text-slate-500">
                {Object.entries(faaliyetMeta).map(([k, m]) => {
                  const Icon = m.icon;
                  return (
                    <span key={k} className={`inline-flex items-center gap-1 rounded border px-2 py-1 font-semibold ${m.renk}`}>
                      <Icon className="h-3 w-3" /> {m.label}
                    </span>
                  );
                })}
              </div>
            </div>
            <div className="px-5 pb-5">
              <button
                onClick={() => setPopupAcik(true)}
                className="w-full rounded-md bg-navy-900 py-2.5 text-sm font-semibold text-white hover:bg-navy-700 transition-colors"
              >
                Türkiye Tarım Bölgeleri Haritasını Görüntüle
              </button>
            </div>
          </section>

          <section className="bg-white rounded-lg border border-[#E2E8F0] p-5">
            <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-navy-900 mb-4">
              <AlertTriangle className="h-4 w-4 text-brand" /> Yaklaşan Kritik Tarihler
            </h2>
            {tarihler === null ? (
              <div className="flex justify-center py-6 text-slate-300">
                <Loader2 className="h-5 w-5 animate-spin" />
              </div>
            ) : tarihler.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-4">Henüz kritik tarih eklenmemiş.</p>
            ) : (
              <ul className="space-y-3">
                {tarihler.map((k) => (
                  <li key={k.id} className={`flex gap-3 rounded-md border p-3.5 ${k.kind === 'risk' ? 'border-red-200 bg-red-50' : 'border-orange-200 bg-orange-50'}`}>
                    <AlertTriangle className={`h-4 w-4 shrink-0 mt-0.5 ${k.kind === 'risk' ? 'text-loss' : 'text-[#D35400]'}`} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-bold text-navy-900">{k.title}</p>
                        <span
                          className={`shrink-0 rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            k.kind === 'risk' ? 'bg-red-100 text-loss' : 'bg-orange-100 text-[#D35400]'
                          }`}
                        >
                          {k.kind === 'risk' ? 'Risk Uyarısı' : 'Son Başvuru'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed mt-0.5">{k.description}</p>
                      {k.due_date && (
                        <p className="nums text-xs font-semibold text-slate-500 mt-1.5">Tarih: {tarihKisa(k.due_date)}</p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Sağ panel */}
        <div className="xl:col-span-5">
          <div className="flex items-center gap-2 border-b-2 border-navy-900 pb-2.5 mb-5">
            <CalendarDays className="h-4 w-4 text-brand" />
            <h2 className="text-lg font-bold text-navy-900 uppercase tracking-tight">Güncel Devlet Destekleri ve Hibeleri</h2>
          </div>
          {destekler === null ? (
            <div className="flex justify-center py-10 text-slate-300">
              <Loader2 className="h-5 w-5 animate-spin" />
            </div>
          ) : destekler.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-6">Henüz destek programı eklenmemiş.</p>
          ) : (
            <div className="space-y-4">
              {destekler.map((d) => (
                <div key={d.id} className="bg-white rounded-lg border border-[#E2E8F0] p-5 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h3 className="text-sm font-bold text-navy-900 leading-snug">{d.title}</h3>
                    <span
                      className={`shrink-0 rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        d.status === 'Aktif' ? 'bg-green-100 text-gain' : 'bg-orange-100 text-[#D35400]'
                      }`}
                    >
                      {d.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">{d.description}</p>
                  {d.deadline && (
                    <p className="nums mt-3 text-xs font-semibold text-slate-600 flex items-center justify-between">
                      <span>Son Başvuru</span>
                      <span className="text-loss">{tarihKisa(d.deadline)}</span>
                    </p>
                  )}
                  <button className="mt-4 w-full rounded-md bg-navy-900 py-2.5 text-sm font-semibold text-white hover:bg-navy-700 transition-colors">
                    Detaylı Bilgi ve Başvuru
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Popup: Tarım bölgeleri */}
      {popupAcik && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-900/60" onClick={() => setPopupAcik(false)}>
          <div className="w-full max-w-2xl bg-white rounded-lg shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-4 bg-navy-900">
              <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-white">
                <MapPin className="h-4 w-4 text-brand" /> Türkiye Tarım Bölgeleri
              </h3>
              <button onClick={() => setPopupAcik(false)} className="p-1.5 rounded hover:bg-white/10" aria-label="Kapat">
                <X className="h-5 w-5 text-white" />
              </button>
            </div>
            <div className="p-5 grid gap-3 sm:grid-cols-2">
              {bolgeler.map((b) => (
                <div key={b.ad} className="rounded-md border border-[#E2E8F0] p-4 bg-[#F4F6F9]">
                  <p className="flex items-center gap-1.5 text-sm font-bold text-navy-900 mb-1">
                    <MapPin className="h-3.5 w-3.5 text-brand" /> {b.ad}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">{b.notes}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
