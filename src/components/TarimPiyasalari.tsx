import { useEffect, useMemo, useState } from 'react';
import { RefreshCw, Search, Leaf, Warehouse, Clock } from 'lucide-react';
import { SectionHeader } from '@/components/shared';
import { borsaVerileriniCek, type BorsaKayit, type BorsaVeri } from '@/lib/borsa';
import { fmtTr } from '@/lib/format';

const ILLER = ['Konya', 'Antalya', 'Samsun', 'Bursa', 'Adana', 'Şanlıurfa', 'Edirne'];

function fiyatMetni(k: BorsaKayit): string {
  if (k.ortalama != null) return fmtTr(k.ortalama);
  if (k.enDusuk != null && k.enYuksek != null) return `${fmtTr(k.enDusuk)} – ${fmtTr(k.enYuksek)}`;
  if (k.enYuksek != null) return fmtTr(k.enYuksek);
  if (k.enDusuk != null) return fmtTr(k.enDusuk);
  return '-';
}

function miktarMetni(k: BorsaKayit): string {
  if (k.miktar == null) return '-';
  return `${fmtTr(k.miktar, 0, 0)} ${k.miktarBirimi}`;
}

function tarihMetni(k: BorsaKayit): string {
  const t = k.tarih;
  const m = t.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return `${m[3]}.${m[2]}.${m[1]}`;
  return t;
}

const ONIZLEME_SAYISI = 10;

export default function TarimPiyasalari() {
  const [veri, setVeri] = useState<BorsaVeri | null>(null);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [yenileniyor, setYenileniyor] = useState(false);
  const [il, setIl] = useState('Tümü');
  const [arama, setArama] = useState('');
  const [tumuGoster, setTumuGoster] = useState(false);

  const yukle = async (yenile = false) => {
    if (yenile) setYenileniyor(true);
    const v = await borsaVerileriniCek(yenile);
    setVeri(v);
    setYukleniyor(false);
    setYenileniyor(false);
  };

  useEffect(() => {
    yukle();
  }, []);

  useEffect(() => {
    setTumuGoster(false);
  }, [il, arama]);

  const filtreli = useMemo(() => {
    if (!veri) return [];
    const aranan = arama.trim().toLocaleLowerCase('tr');
    return veri.kayitlar.filter((k) => {
      if (il !== 'Tümü' && k.il !== il) return false;
      if (aranan && !k.urunAdi.toLocaleLowerCase('tr').includes(aranan)) return false;
      return true;
    });
  }, [veri, il, arama]);

  const gosterilenIller = ILLER.filter(
    (i) => !veri || i === 'Samsun' || veri.basariliIlceler.includes(i) || i === il,
  );

  const sinirli = !tumuGoster && il === 'Tümü' && !arama.trim();
  const tabloya = sinirli ? filtreli.slice(0, ONIZLEME_SAYISI) : filtreli;

  return (
    <section className="mt-8">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
        <div>
          <SectionHeader title="Tarım Piyasaları — Borsa Bültenleri" />
          <p className="text-xs text-slate-500 -mt-1">
            7 ilin ticaret borsalarından canlı günlük ürün fiyatları.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {veri?.sonGuncelleme && (
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-slate-400 nums">
              <Clock className="h-3.5 w-3.5" />
              Son güncelleme:{' '}
              {veri.sonGuncelleme.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
          <button
            onClick={() => yukle(true)}
            disabled={yenileniyor}
            className="inline-flex items-center gap-1.5 rounded-md bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-navy-800 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${yenileniyor ? 'animate-spin' : ''}`} />
            Verileri Yenile
          </button>
        </div>
      </div>

      {/* Filtreler */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <div className="flex flex-wrap gap-1.5">
          {['Tümü', ...gosterilenIller].map((i) => (
            <button
              key={i}
              onClick={() => setIl(i)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                il === i
                  ? 'bg-brand text-white'
                  : 'bg-white border border-[#E2E8F0] text-slate-600 hover:border-brand hover:text-brand'
              }`}
            >
              {i}
            </button>
          ))}
        </div>
        <div className="relative ml-auto w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            value={arama}
            onChange={(e) => setArama(e.target.value)}
            placeholder="Ürün ara (buğday, domates...)"
            className="w-full rounded-md border border-[#E2E8F0] bg-white py-2 pl-9 pr-3 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand"
          />
        </div>
      </div>

      {veri && veri.basarisizIller.length > 0 && veri.kayitlar.length > 0 && (
        <p className="mb-3 text-[11px] text-amber-600">
          {veri.basarisizIller.join(', ')} verisi şu anda alınamadı; diğer borsalar normal çalışıyor.
        </p>
      )}

      {/* Tablo */}
      <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-navy-900 text-white text-left">
                <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider">Ürün</th>
                <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider">Borsa</th>
                <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-right">Fiyat (TL/kg)</th>
                <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-right hidden md:table-cell">Miktar</th>
                <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-right hidden md:table-cell">İşlem</th>
                <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-right hidden sm:table-cell">Tarih</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {yukleniyor &&
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}>
                    <td className="px-5 py-4"><div className="h-4 w-40 animate-pulse rounded bg-slate-200" /></td>
                    <td className="px-5 py-4"><div className="h-4 w-16 animate-pulse rounded bg-slate-200" /></td>
                    <td className="px-5 py-4"><div className="ml-auto h-4 w-20 animate-pulse rounded bg-slate-200" /></td>
                    <td className="px-5 py-4 hidden md:table-cell"><div className="ml-auto h-4 w-16 animate-pulse rounded bg-slate-200" /></td>
                    <td className="px-5 py-4 hidden md:table-cell"><div className="ml-auto h-4 w-10 animate-pulse rounded bg-slate-200" /></td>
                    <td className="px-5 py-4 hidden sm:table-cell"><div className="ml-auto h-4 w-20 animate-pulse rounded bg-slate-200" /></td>
                  </tr>
                ))}
              {!yukleniyor && filtreli.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center">
                    <Leaf className="mx-auto h-8 w-8 text-slate-300 mb-2" />
                    <p className="text-sm font-semibold text-navy-900">Kayıt bulunamadı</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {il !== 'Tümü'
                        ? `${il} borsasından şu anda veri alınamıyor. Başka bir il seçmeyi deneyin.`
                        : 'Aramanızla eşleşen ürün yok veya borsa verileri şu anda erişilemiyor.'}
                    </p>
                  </td>
                </tr>
              )}
              {!yukleniyor &&
                tabloya.map((k) => (
                  <tr key={k.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-navy-900 text-[13px]">{k.urunAdi}</p>
                      {k.satisSekli !== '-' && (
                        <p className="text-[11px] text-slate-400">{k.satisSekli}</p>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-600">
                        <Warehouse className="h-3 w-3" />
                        {k.il}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <span className="nums font-bold text-navy-900">{fiyatMetni(k)}</span>
                    </td>
                    <td className="px-5 py-3.5 text-right hidden md:table-cell">
                      <span className="nums text-slate-600 text-xs">{miktarMetni(k)}</span>
                    </td>
                    <td className="px-5 py-3.5 text-right hidden md:table-cell">
                      <span className="nums text-slate-600 text-xs">
                        {k.islemSayisi != null ? fmtTr(k.islemSayisi, 0, 0) : '-'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right hidden sm:table-cell">
                      <span className="nums text-[11px] text-slate-400">{tarihMetni(k)}</span>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
      {!yukleniyor && filtreli.length > 0 && (
        <p className="mt-2 text-[11px] text-slate-400">
          {sinirli
            ? `İlk ${ONIZLEME_SAYISI} ürün gösteriliyor. Tüm illeri ve ürünleri görmek için bir ticaret borsası seçin.`
            : `${fmtTr(filtreli.length, 0, 0)} kayıt gösteriliyor${il !== 'Tümü' ? ` — ${il}` : ''}.`}
        </p>
      )}
    </section>
  );
}
