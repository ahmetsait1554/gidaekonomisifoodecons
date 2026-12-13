import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Twitter, Linkedin, Youtube, Instagram, PenSquare, Loader2 } from 'lucide-react';
import NewsletterForm from '@/components/NewsletterForm';
import { fetchSocialLinks } from '@/lib/supabase';

export default function Footer() {
  const [linkler, setLinkler] = useState<Record<string, string> | null>(null);

  useEffect(() => {
    fetchSocialLinks()
      .then(setLinkler)
      .catch(() => setLinkler({}));
  }, []);

  const sosyal: { key: string; url: string; Icon: typeof Twitter; ad: string }[] = [
    { key: 'twitter', url: linkler?.twitter ?? '', Icon: Twitter, ad: 'Twitter (X)' },
    { key: 'linkedin', url: linkler?.linkedin ?? '', Icon: Linkedin, ad: 'LinkedIn' },
    { key: 'instagram', url: linkler?.instagram ?? '', Icon: Instagram, ad: 'Instagram' },
    { key: 'youtube', url: linkler?.youtube ?? '', Icon: Youtube, ad: 'YouTube' },
  ].filter((s) => s.url.trim());
  return (
    <footer className="bg-navy-900 text-slate-300 mt-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-md bg-white">
                <img src="/gidaekonomisi-icon.svg" alt="" className="h-full w-full object-cover" />
              </span>
              <span className="text-xl font-bold text-white">
                Gıda<span className="text-brand">Ekonomisi</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed max-w-md text-slate-400">
              Küresel gıda ekonomisi, tarım piyasaları ve emtia verilerini kurumsal bir bakışla
              sunan bağımsız haber ve analiz platformu. v1.9.1
            </p>
            <div className="flex gap-3 mt-5">
              {linkler === null ? (
                <Loader2 className="h-5 w-5 animate-spin text-slate-500" />
              ) : sosyal.length === 0 ? (
                <p className="text-xs text-slate-500">Henüz sosyal medya hesabımız eklenmedi.</p>
              ) : (
                sosyal.map(({ key, url, Icon, ad }) => (
                  <a
                    key={key}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={ad}
                    title={ad}
                    className="flex h-9 w-9 items-center justify-center rounded-md bg-white/10 hover:bg-brand transition-colors"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ))
              )}
            </div>
          </div>
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">Bölümler</h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { to: '/sektor-haberleri', label: 'Sektör Haberleri' },
                { to: '/piyasa-verileri', label: 'Piyasa Verileri' },
                { to: '/analiz', label: 'Analiz' },
                { to: '/tarim-takvimi', label: 'Tarım' },
                { to: '/global', label: 'Global' },
              ].map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="hover:text-brand transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">Kurumsal</h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { to: '/kunye', label: 'Künye' },
                { to: '/kurumsal/yayin-ilkeleri', label: 'Yayın İlkeleri' },
                { to: '/iletisim', label: 'İletişim' },
                { to: '/kurumsal/kullanim-kosullari', label: 'Kullanım Koşulları' },
                { to: '/kurumsal/sikca-sorulan-sorular', label: 'S.S.S.' },
              ].map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="hover:text-brand transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">İletişim</h4>
            <p className="flex items-center gap-2 text-sm">
              <Mail className="h-4 w-4 text-brand" />
              gidaekonomisi@kladogram.com
            </p>
            <p className="text-xs text-slate-400 mt-4 leading-relaxed">
              © 2026  Kladogram teknoloji ve habercilik. Tüm hakları saklıdır.
            </p>
            <Link
              to="/editor-giris"
              className="mt-5 inline-flex items-center gap-1.5 rounded-md bg-white/5 border border-white/10 px-3.5 py-2 text-xs font-semibold text-slate-400 hover:text-brand hover:border-brand transition-colors"
            >
              <PenSquare className="h-3.5 w-3.5" />
              Editör Paneli
            </Link>
          </div>
        </div>
        <div className="mt-10 pt-8 border-t border-white/10 grid gap-6 md:grid-cols-2 items-start">
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-2">Bülten Aboneliği</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Her sabah küresel gıda ekonomisinin öne çıkan başlıkları ve piyasa verileri e-postanızda.
            </p>
          </div>
          <div className="max-w-md w-full md:justify-self-end">
            <NewsletterForm dark />
          </div>
        </div>
      </div>
    </footer>
  );
}
