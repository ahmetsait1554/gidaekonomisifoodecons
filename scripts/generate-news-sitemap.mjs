/**
 * Derleme sırasında çalışır: son 48 saatte yayımlanan haberleri Google News
 * XML standartlarına uygun news tag'li site haritası olarak üretir
 * (public/news-sitemap.xml). Veritabanına ulaşılamazsa dosya üretilmez.
 */
import { createClient } from '@supabase/supabase-js';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';

const kok = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SITE_URL = 'https://gidaekonomisi.com';
const SON_48_SAAT_MS = 48 * 60 * 60 * 1000;

const ortamSatirlari = existsSync(resolve(kok, '.env'))
  ? readFileSync(resolve(kok, '.env'), 'utf-8')
  : '';
function envOku(anahtar) {
  const eslesme = ortamSatirlari.match(new RegExp(`^${anahtar}=(.*)$`, 'm'));
  if (eslesme) return eslesme[1].trim();
  if (process.env[anahtar]) return process.env[anahtar];
  return null;
}

function xmlKacis(metin) {
  return metin
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function sonHaberler() {
  const url = envOku('VITE_SUPABASE_URL');
  const anahtar = envOku('VITE_SUPABASE_ANON_KEY');
  if (!url || !anahtar) return [];
  try {
    const supabase = createClient(url, anahtar);
    const simdi = Date.now();
    const son48 = simdi - SON_48_SAAT_MS;
    const { data, error } = await supabase
      .from('articles')
      .select('id, title, published_at, created_at, updated_at')
      .eq('published', true)
      .gte('created_at', new Date(son48).toISOString())
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []).filter((h) => {
      const efektifYayin = new Date(h.published_at ?? h.created_at).getTime();
      return efektifYayin >= son48 && efektifYayin <= simdi;
    });
  } catch (hata) {
    console.warn('news-sitemap: haberler alınamadı —', hata.message);
    return [];
  }
}

const haberler = await sonHaberler();

const girdiler = haberler.map((h) => {
  const yayin = h.published_at ?? h.created_at;
  return [
    '  <url>',
    `    <loc>${SITE_URL}/#/haber-okuma/${h.id}</loc>`,
    '    <news:news>',
    '      <news:publication>',
    `      <news:name>GıdaEkonomisi</news:name>`,
    `      <news:language>tr</news:language>`,
    '      </news:publication>',
    '      <news:publication_date>',
    `      ${new Date(yayin).toISOString()}`,
    '      </news:publication_date>',
    `      <news:title>${xmlKacis(h.title)}</news:title>`,
    '      </news:news>',
    '  </url>',
  ].join('\n');
});

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${girdiler.join('\n')}
</urlset>
<!-- ${haberler.length} haber; üretim: ${new Date().toISOString()} -->`;

if (haberler.length > 0) {
  writeFileSync(resolve(kok, 'public/news-sitemap.xml'), xml, 'utf-8');
  console.log(`news-sitemap.xml üretildi: ${haberler.length} haber (son 48 saat).`);
} else {
  console.log('news-sitemap: son 48 saatte yayımlanan haber yok, dosya üretilmedi.');
}
