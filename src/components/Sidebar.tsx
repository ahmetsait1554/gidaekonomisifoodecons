import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, TrendingDown, Mail, ArrowRight, Loader2, BarChart3 } from 'lucide-react';
import { borsaVerileriniCek, borsaTickerVerisi, type BorsaTickerOge } from '@/lib/borsa';
import { pct, fmtTr } from '@/lib/format';
import { fetchMostRead, DbArticle, bolumAdi } from '@/lib/supabase';
import NewsletterForm from '@/components/NewsletterForm';

export default function Sidebar() {
  const [okunanlar, setOkunanlar] = useState<DbArticle[] | null>(null);
  const [canliPiyasa, setCanliPiyasa] = useState<BorsaTickerOge[] | null>(null);

  useEffect(() => {
    fetchMostRead(5)
      .then(setOkunanlar)
      .catch(() => setOkunanlar([]));
    borsaVerileriniCek()
      .then((v) => setCanliPiyasa(borsaTickerVerisi(v.kayitlar)))
      .catch(() => setCanliPiyasa([]));
  }, []);

  return (
    <aside className="space-y-6">
      <section className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-[#E2E8F0]">
          <BarChart3 className="h-4 w-4 text-brand" />
          <h3 className="text-sm font-bold uppercase tracking-wide text-navy-900">En Çok Okunanlar</h3>
        </div>
        {okunanlar === null ? (
          <div className="flex justify-center py-8 text-slate-300">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        ) : okunanlar.length === 0 ? (
          <p className="px-5 py-6 text-xs text-slate-400 text-center leading-relaxed">
            Henüz okuma verisi bulunmuyor. Yayımlanan haberler okundukça bu liste otomatik oluşur.
          </p>
        ) : (
          <ol className="divide-y divide-[#E2E8F0]">
            {okunanlar.map((a, i) => (
              <li key={a.id}>
                <Link to={`/haber-okuma/${a.id}`} className="flex gap-3 px-5 py-3.5 hover:bg-slate-50 transition-colors group">
                  <span className="nums text-2xl font-bold text-slate-300 group-hover:text-brand transition-colors leading-none pt-0.5">
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-brand">{bolumAdi(a.section)}</span>
                    <p className="text-[13px] font-medium leading-snug text-slate-700 group-hover:text-navy-900 line-clamp-2">
                      {a.title}
                    </p>
                    <p className="nums text-[11px] text-slate-400 mt-0.5">{a.views.toLocaleString('tr-TR')} görüntülenme</p>
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-[#E2E8F0] bg-navy-900">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-brand" />
          </span>
          <h3 className="text-sm font-bold uppercase tracking-wide text-white">Canlı Piyasalar</h3>
        </div>
        {canliPiyasa === null ? (
          <div className="flex justify-center py-8 text-slate-300">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        ) : canliPiyasa.length === 0 ? (
          <p className="px-5 py-6 text-xs text-slate-400 text-center leading-relaxed">
            Borsa verileri şu anda alınamıyor. Kısa süre sonra tekrar denenecek.
          </p>
        ) : (
          <ul className="divide-y divide-[#E2E8F0]">
            {canliPiyasa.map((m) => (
              <li key={m.anahtar} className="flex items-center justify-between px-5 py-3">
                <div>
                  <p className="text-[13px] font-semibold text-slate-800">{m.ad}</p>
                  <p className="nums text-xs text-slate-500">{fmtTr(m.fiyat)} {m.birim} · {m.il}</p>
                </div>
                {m.degisim != null ? (
                  <span
                    className={`nums flex items-center gap-1 text-xs font-bold px-2 py-1 rounded ${
                      m.degisim >= 0 ? 'text-gain bg-green-50' : 'text-loss bg-red-50'
                    }`}
                  >
                    {m.degisim >= 0 ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                    {pct(m.degisim)}
                  </span>
                ) : (
                  <span className="text-[11px] font-semibold text-slate-400 bg-slate-100 px-2 py-1 rounded">canlı</span>
                )}
              </li>
            ))}
          </ul>
        )}
        <div className="px-5 py-3 border-t border-[#E2E8F0]">
          <Link to="/piyasa-verileri" className="flex items-center gap-1 text-xs font-semibold text-brand hover:text-brand-dark">
            Tüm piyasa verileri <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      <section className="bg-navy-900 rounded-lg p-6">
        <div className="flex items-center gap-2 mb-2">
          <Mail className="h-4 w-4 text-brand" />
          <h3 className="text-sm font-bold uppercase tracking-wide text-white">Bülten Aboneliği</h3>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed mb-4">
          Her sabah küresel gıda ekonomisinin öne çıkan başlıkları ve piyasa verileri e-postanızda.
        </p>
        <NewsletterForm dark />
      </section>
    </aside>
  );
}
