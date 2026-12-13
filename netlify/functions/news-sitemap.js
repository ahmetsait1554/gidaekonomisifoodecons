/**
 * Netlify serverless function: son 48 saatte yayımlanan haberleri Google News
 * XML formatında döndürür. /news-sitemap.xml isteği netlify.toml ile buraya
 * yönlendirilir; Content-Type: application/xml ile cevap verir.
 */
import { createClient } from '@supabase/supabase-js';

const SITE_URL = 'https://gidaekonomisi.com';
const SON_48_SAAT_MS = 48 * 60 * 60 * 1000;

const jsonLdKacis = (metin) =>
  metin
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

export const handler = async () => {
  const headers = {
    'Content-Type': 'application/xml; charset=utf-8',
    'Cache-Control': 'public, max-age=300, s-maxage=300',
    'Access-Control-Allow-Origin': '*',
  };

  try {
    const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
    const anahtar = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;

    if (!url || !anahtar) {
      return {
        statusCode: 200,
        headers,
        body: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
</urlset>`,
      };
    }

    const supabase = createClient(url, anahtar);
    const simdi = Date.now();
    const son48 = simdi - SON_48_SAAT_MS;

    const { data, error } = await supabase
      .from('articles')
      .select('id, title, published_at, created_at')
      .eq('published', true)
      .gte('created_at', new Date(son48).toISOString())
      .order('created_at', { ascending: false });

    if (error) throw error;

    const gecerli = (data ?? []).filter((h) => {
      const efektif = new Date(h.published_at ?? h.created_at).getTime();
      return efektif >= son48 && efektif <= simdi;
    });

    const girdiler = gecerli.map((h) => {
      const yayin = new Date(h.published_at ?? h.created_at).toISOString();
      return [
        '  <url>',
        `    <loc>${SITE_URL}/#/haber-okuma/${h.id}</loc>`,
        '    <news:news>',
        '      <news:publication>',
        '        <news:name>GıdaEkonomisi</news:name>',
        '        <news:language>tr</news:language>',
        '      </news:publication>',
        `      <news:publication_date>${yayin}</news:publication_date>`,
        `      <news:title>${jsonLdKacis(h.title)}</news:title>`,
        '    </news:news>',
        '  </url>',
      ].join('\n');
    });

    const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${girdiler.join('\n')}
</urlset>`;

    return { statusCode: 200, headers, body };
  } catch (hata) {
    console.error('news-sitemap hatası:', hata.message);
    return {
      statusCode: 200,
      headers,
      body: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
</urlset>`,
    };
  }
};
