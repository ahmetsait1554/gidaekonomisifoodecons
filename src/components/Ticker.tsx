import { useEffect, useState } from 'react';
import { liveMarket } from '@/lib/market';
import { pct, fmtTr } from '@/lib/format';
import { borsaVerileriniCek, borsaTickerVerisi } from '@/lib/borsa';

interface TickerOge {
  ad: string;
  fiyat: number;
  birim: string;
  il?: string;
  degisim: number | null;
}

export default function Ticker() {
  const [canliOge, setCanliOge] = useState<TickerOge[]>([]);

  useEffect(() => {
    let gecerli = true;
    borsaVerileriniCek()
      .then((v) => {
        if (gecerli) setCanliOge(borsaTickerVerisi(v.kayitlar));
      })
      .catch(() => {});
    return () => { gecerli = false; };
  }, []);

  const statik: TickerOge[] = liveMarket.slice(0, 6).map((m) => ({
    ad: m.name,
    fiyat: m.price,
    birim: m.unit,
    degisim: m.changePct,
  }));
  const items = [...canliOge, ...statik, ...canliOge, ...statik];

  return (
    <div className="bg-navy-900 border-y border-navy-700 overflow-hidden">
      <div className="flex items-center">
        <span className="relative z-10 shrink-0 bg-brand text-white text-[11px] font-bold uppercase tracking-wider px-4 py-2.5">
          Piyasa
        </span>
        <div className="relative flex-1 overflow-hidden ticker-kenar">
          <div className="flex w-max whitespace-nowrap animate-ticker py-2.5">
            {items.map((m, i) => (
              <span key={`${m.ad}-${i}`} className="inline-flex shrink-0 items-center gap-2 px-5 text-[13px]">
                <span className="font-semibold text-white">{m.ad}:</span>
                <span className="nums text-slate-200">
                  {fmtTr(m.fiyat)} {m.birim}
                  {m.il && <span className="ml-1 text-[10px] text-navy-400 uppercase">{m.il}</span>}
                </span>
                <span className={`nums font-bold ${
                  m.degisim != null
                    ? m.degisim >= 0 ? 'text-green-400' : 'text-red-400'
                    : 'text-navy-400'
                }`}>
                  {m.degisim != null ? `(${pct(m.degisim)})` : '(canlı borsa)'}
                </span>
                <span className="ml-3 text-navy-400">|</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
