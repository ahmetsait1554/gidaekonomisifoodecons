/**
 * Derleme sırasında çalışır: yayımlanmış haberleri veritabanından çeker ve
 * public/sitemap.xml dosyasını üretir. Veritabanına ulaşılamazsa yalnızca
 * statik sayfalarla site haritası üretilir; derleme asla bozulmaz.
 */
import { createClient } from '@supabase/supabase-js';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';

const kok = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SITE_URL = 'https://gidaekonomisi.com';

const ortamSatirlari = existsSync(resolve(kok, '.env'))
  ? readFileSync(resolve(kok, '.env'), 'utf-8')
  : '';
function envOku(anahtar) {
  const eslesme = ortamSatirlari.match(new RegExp(`^${anahtar}=(.*)$`, 'm'));
  if (eslesme) return eslesme[1].trim();
  if (process.env[anahtar]) return process.env[anahtar];
  return null;
}

const STATIK_SAYFALAR = [
  { yol: '/anasayfa', oncelik: '1.0', siklik: 'daily' },
  { yol: '/sektor-haberleri', oncelik: '0.9', siklik: 'hourly' },
  { yol: '/piyasa-verileri', oncelik: '0.9', siklik: 'hourly' },
  { yol: '/analiz', oncelik: '0.8', siklik: 'daily' },
  { yol: '/global', oncelik: '0.7', siklik: 'daily' },
  { yol: '/surdurulebilirlik', oncelik: '0.7', siklik: 'weekly' },
  { yol: '/tarim-takvimi', oncelik: '0.7', siklik: 'weekly' },
  { yol: '/kurumsal', oncelik: '0.5', siklik: 'monthly' },
  { yol: '/kurumsal/yayin-ilkeleri', oncelik: '0.4', siklik: 'monthly' },
  { yol: '/kurumsal/sikca-sorulan-sorular', oncelik: '0.4', siklik: 'monthly' },
  { yol: '/kurumsal/kullanim-kosullari', oncelik: '0.4', siklik: 'monthly' },
  { yol: '/kunye', oncelik: '0.3', siklik: 'yearly' },
  { yol: '/iletisim', oncelik: '0.3', siklik: 'yearly' },
];

function xmlKacis(metin) {
  return metin
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function girdi(yol, sonDegisiklik, siklik, oncelik) {
  return [
    '  <url>',
    `    <loc>${SITE_URL}/#${xmlKacis(yol)}</loc>`,
    sonDegisiklik ? `    <lastmod>${sonDegisiklik.slice(0, 10)}</lastmod>` : null,
    siklik ? `    <changefreq>${siklik}</changefreq>` : null,
    `    <priority>${oncelik}</priority>`,
    '  </url>',
  ]
    .filter(Boolean)
    .join('\n');
}

async function haberleriGetir() {
  const url = envOku('VITE_SUPABASE_URL');
  const anahtar = envOku('VITE_SUPABASE_ANON_KEY');
  if (!url || !anahtar) return [];
  try {
    const supabase = createClient(url, anahtar);
    const { data, error } = await supabase
      .from('articles')
      .select('id, section, updated_at')
      .eq('published', true)
      .order('updated_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  } catch (hata) {
    console.warn('sitemap: haberler alınamadı, yalnızca statik sayfalar dahil ediliyor —', hata.message);
    return [];
  }
}

const haberler = await haberleriGetir();

const haberGirdileri = haberler.map((h) => {
  const yol = h.section === 'analiz' ? `/haber-okuma/${h.id}` : `/haber-okuma/${h.id}`;
  return girdi(yol, h.updated_at, 'weekly', '0.6');
});

const statikGirdiler = STATIK_SAYFALAR.map((s) => girdi(s.yol, null, s.siklik, s.oncelik));

const simdi = new Date().toISOString().slice(0, 10);
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...statikGirdiler, ...haberGirdileri].join('\n')}
</urlset>
<!-- ${haberler.length} haber, ${STATIK_SAYFALAR.length} statik sayfa; üretim: ${simdi} -->`;

writeFileSync(resolve(kok, 'public/sitemap.xml'), xml, 'utf-8');
console.log(`sitemap.xml üretildi: ${STATIK_SAYFALAR.length} statik sayfa, ${haberler.length} haber.`);
