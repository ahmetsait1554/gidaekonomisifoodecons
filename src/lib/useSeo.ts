import { useEffect } from 'react';

const SITE_URL = 'https://gidaekonomisi.com';

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export interface SeoBilgi {
  baslik: string;
  aciklama: string;
  yol: string;
}

/**
 * Hash tabanlı SPA'da her rota için canonical + title + description ayarlar.
 * URL'ler tarayıcı adres çubuğundaki hash biçimiyle (#/yol) üretilir.
 */
export function useSeo({ baslik, aciklama, yol }: SeoBilgi) {
  useEffect(() => {
    document.title = baslik;
    upsertMeta('name', 'description', aciklama);

    const canonicalHref = yol === '/' ? `${SITE_URL}/` : `${SITE_URL}/#${yol}`;
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = canonicalHref;

    upsertMeta('property', 'og:title', baslik);
    upsertMeta('property', 'og:description', aciklama);
    upsertMeta('property', 'og:url', canonicalHref);
  }, [baslik, aciklama, yol]);
}

export default useSeo;
