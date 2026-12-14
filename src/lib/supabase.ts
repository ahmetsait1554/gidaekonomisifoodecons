import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const BOLUMLER = [
  { value: 'manset', label: 'Manşet' },
  { value: 'gundem', label: 'Gündem' },
  { value: 'piyasalar', label: 'Piyasalar' },
  { value: 'analiz', label: 'Analiz' },
  { value: 'gastro', label: 'Gastro Ekonomi' },
  { value: 'global', label: 'Global' },
  { value: 'iklim', label: 'İklim Adaptasyonu' },
] as const;

export const bolumAdi = (v: string) => BOLUMLER.find((b) => b.value === v)?.label ?? v;

export interface DbArticle {
  id: string;
  title: string;
  lede: string;
  section: string;
  category: string;
  author: string;
  image_url: string | null;
  font_size: 'normal' | 'buyuk';
  read_minutes: number;
  views: number;
  chart: { label: string; value: number }[] | null;
  chart_type: 'alan' | 'dikey' | 'yatay' | 'daire';
  quote: { text: string; source: string } | null;
  body: { heading: string; paragraphs: string[] }[];
  published: boolean;
  created_at: string;
  updated_at?: string;
  published_at?: string | null;
}

export interface DbComment {
  id: string;
  article_id: string;
  author_name: string;
  content: string;
  user_id: string | null;
  created_at: string;
}

export interface DbSupport {
  id: string;
  title: string;
  description: string;
  status: 'Aktif' | 'Açık';
  deadline: string | null;
  sort_order: number;
}

export interface DbCriticalDate {
  id: string;
  title: string;
  description: string;
  kind: 'risk' | 'basvuru';
  due_date: string | null;
  sort_order: number;
}

export interface DbMarketNote {
  id: string;
  note: string;
  created_at: string;
}

export interface DbMarketDipnot {
  id: string;
  dipnot: string;
  created_at: string;
}

export interface Profile {
  id: string;
  role: 'editor' | 'reader';
  display_name: string | null;
}

export async function getProfile(): Promise<Profile | null> {
  const { data: sessionData } = await supabase.auth.getSession();
  const uid = sessionData.session?.user.id;
  if (!uid) return null;
  const { data } = await supabase
    .from('profiles')
    .select('id, role, display_name')
    .eq('id', uid)
    .maybeSingle();
  return (data as Profile) ?? null;
}

export async function fetchPublished(section?: string): Promise<DbArticle[]> {
  let query = supabase
    .from('articles')
    .select('*')
    .eq('published', true)
    .order('created_at', { ascending: false });
  if (section) query = query.eq('section', section);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as DbArticle[];
}

export async function fetchArticleById(id: string): Promise<DbArticle | null> {
  const { data, error } = await supabase
    .from('articles')
    .select('*')
    .eq('id', id)
    .eq('published', true)
    .maybeSingle();
  if (error) throw error;
  return (data as DbArticle) ?? null;
}

export async function fetchMostRead(limit = 5): Promise<DbArticle[]> {
  const { data, error } = await supabase
    .from('articles')
    .select('*')
    .eq('published', true)
    .order('views', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as DbArticle[];
}

export async function incrementView(id: string): Promise<void> {
  const { error } = await supabase.rpc('increment_article_view', { p_article_id: id });
  if (error) console.warn('Okuma sayacı güncellenemedi:', error.message);
}

export async function fetchComments(articleId: string): Promise<DbComment[]> {
  const { data, error } = await supabase
    .from('comments')
    .select('*')
    .eq('article_id', articleId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as DbComment[];
}

export async function postComment(articleId: string, authorName: string, content: string): Promise<void> {
  const { data: sessionData } = await supabase.auth.getSession();
  const { error } = await supabase.from('comments').insert({
    article_id: articleId,
    author_name: authorName.trim() || 'Okur',
    content: content.trim(),
    ...(sessionData.session?.user.id ? { user_id: sessionData.session.user.id } : {}),
  });
  if (error) throw error;
}

export async function deleteComment(id: string): Promise<void> {
  const { error } = await supabase.from('comments').delete().eq('id', id);
  if (error) throw error;
}

export async function fetchAllArticles(): Promise<DbArticle[]> {
  const { data, error } = await supabase
    .from('articles')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as DbArticle[];
}

export async function fetchSupports(): Promise<DbSupport[]> {
  const { data, error } = await supabase
    .from('supports')
    .select('*')
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return (data ?? []) as DbSupport[];
}

export async function fetchCriticalDates(): Promise<DbCriticalDate[]> {
  const { data, error } = await supabase
    .from('critical_dates')
    .select('*')
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return (data ?? []) as DbCriticalDate[];
}

export async function fetchMarketNotes(): Promise<DbMarketNote[]> {
  const { data, error } = await supabase
    .from('market_notes')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as DbMarketNote[];
}

export async function addMarketNote(note: string): Promise<void> {
  const { error } = await supabase.from('market_notes').insert({ note: note.trim() });
  if (error) throw error;
}

export async function deleteMarketNote(id: string): Promise<void> {
  const { error } = await supabase.from('market_notes').delete().eq('id', id);
  if (error) throw error;
}

export async function fetchMarketDipnots(): Promise<DbMarketDipnot[]> {
  const { data, error } = await supabase
    .from('market_dipnots')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as DbMarketDipnot[];
}

export async function addMarketDipnot(dipnot: string): Promise<void> {
  const { error } = await supabase.from('market_dipnots').insert({ dipnot: dipnot.trim() });
  if (error) throw error;
}

export async function deleteMarketDipnot(id: string): Promise<void> {
  const { error } = await supabase.from('market_dipnots').delete().eq('id', id);
  if (error) throw error;
}

const IZINLI_GORSEL_TURLERI: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
};

const GORSEL_BOYUT_SINIRI = 5 * 1024 * 1024;

export class GorselDogrulamaHatasi extends Error {}

export async function uploadNewsImage(file: File): Promise<string> {
  const ext = IZINLI_GORSEL_TURLERI[file.type];
  if (!ext) {
    throw new GorselDogrulamaHatasi('Yalnızca JPG, PNG, WEBP, GIF veya AVIF görseller yüklenebilir.');
  }
  if (file.size > GORSEL_BOYUT_SINIRI) {
    throw new GorselDogrulamaHatasi('Görsel en fazla 5 MB olabilir.');
  }
  const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const { error } = await supabase.storage.from('news-images').upload(path, file, {
    cacheControl: '3600',
    contentType: file.type,
    upsert: false,
  });
  if (error) throw error;
  return supabase.storage.from('news-images').getPublicUrl(path).data.publicUrl;
}

export interface DbSocialLink {
  platform: 'twitter' | 'linkedin' | 'instagram' | 'youtube';
  url: string;
}

export async function fetchSocialLinks(): Promise<Record<DbSocialLink['platform'], string>> {
  const { data, error } = await supabase.from('social_links').select('platform, url');
  if (error) throw error;
  const links: Record<DbSocialLink['platform'], string> = {
    twitter: '',
    linkedin: '',
    instagram: '',
    youtube: '',
  };
  for (const row of (data ?? []) as DbSocialLink[]) {
    if (row.platform in links) links[row.platform] = row.url;
  }
  return links;
}

export async function saveSocialLinks(
  links: Record<DbSocialLink['platform'], string>,
): Promise<void> {
  const satirlar = (Object.entries(links) as [DbSocialLink['platform'], string][])
    .filter(([, url]) => url.trim())
    .map(([platform, url]) => ({ platform, url: url.trim() }));
  const { error } = await supabase
    .from('social_links')
    .upsert(satirlar, { onConflict: 'platform' });
  if (error) throw error;
}

export async function deleteSocialLink(platform: DbSocialLink['platform']): Promise<void> {
  const { error } = await supabase.from('social_links').delete().eq('platform', platform);
  if (error) throw error;
}

export async function subscribeNewsletter(email: string, name: string): Promise<string> {
  const { data, error } = await supabase.functions.invoke('newsletter-subscribe', {
    body: { email, name },
  });
  if (error) throw error;
  return data?.message ?? 'Aboneliğiniz alındı.';
}

export const BUILD_HOOK_AYAR_ANAHTARI = 'netlify_build_hook_url';

export async function fetchBuildHookUrl(): Promise<string> {
  const { data, error } = await supabase
    .from('site_settings')
    .select('value')
    .eq('key', BUILD_HOOK_AYAR_ANAHTARI)
    .maybeSingle();
  if (error) throw error;
  return (data?.value as string | undefined) ?? '';
}

export async function saveBuildHookUrl(url: string): Promise<void> {
  const temiz = url.trim();
  if (!temiz) {
    const { error } = await supabase
      .from('site_settings')
      .delete()
      .eq('key', BUILD_HOOK_AYAR_ANAHTARI);
    if (error) throw error;
    return;
  }
  const { error } = await supabase
    .from('site_settings')
    .upsert({ key: BUILD_HOOK_AYAR_ANAHTARI, value: temiz }, { onConflict: 'key' });
  if (error) throw error;
}

export async function tetikleNetlifyBuild(hookUrl: string): Promise<void> {
  if (!hookUrl.trim()) return;
  const res = await fetch(hookUrl.trim(), { method: 'POST' });
  if (!res.ok) throw new Error(`Netlify build hook ${res.status} döndürdü.`);
}

export type BlokTuru = 'gorsel' | 'video';
export type BlokKonumu = 'haber-ustu' | 'haber-ortasi' | 'haber-sonu' | 'kenar';

export interface DbPlacementBlock {
  id: string;
  kind: BlokTuru;
  title: string;
  media_url: string;
  link_url: string;
  placement: BlokKonumu;
  section_filter: string;
  sort_order: number;
  active: boolean;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
}

export async function fetchPlacementBlocks(): Promise<DbPlacementBlock[]> {
  const { data, error } = await supabase
    .from('placement_blocks')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []) as DbPlacementBlock[];
}

export async function fetchActivePlacementBlocks(): Promise<DbPlacementBlock[]> {
  const { data, error } = await supabase
    .from('placement_blocks')
    .select('*')
    .eq('active', true)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []) as DbPlacementBlock[];
}

export interface BlokSablonVerisi {
  kind: BlokTuru;
  title: string;
  media_url: string;
  link_url: string;
  placement: BlokKonumu;
  section_filter: string;
}

export interface DbBlockTemplate {
  id: string;
  name: string;
  data: BlokSablonVerisi;
  created_at: string;
}

export async function fetchBlockTemplates(): Promise<DbBlockTemplate[]> {
  const { data, error } = await supabase
    .from('block_templates')
    .select('*')
    .order('name', { ascending: true });
  if (error) throw error;
  return (data ?? []) as DbBlockTemplate[];
}

export async function saveBlockTemplate(name: string, data: BlokSablonVerisi): Promise<void> {
  const { error } = await supabase.from('block_templates').insert({ name: name.trim(), data });
  if (error) throw error;
}

export async function deleteBlockTemplate(id: string): Promise<void> {
  const { error } = await supabase.from('block_templates').delete().eq('id', id);
  if (error) throw error;
}

export const IKLIM_HARITA_AYAR_ANAHTARI = 'iklim_riski_haritasi';

export interface IklimYilVerisi {
  yil: number;
  sicaklik: number;
  yagis: number;
}

export interface IklimRiskBolgesi {
  bolge: string;
  puan: number;
  analiz?: string;
  iklimVerisi?: IklimYilVerisi[];
}

export async function fetchIklimRiskBolgeleri(): Promise<IklimRiskBolgesi[] | null> {
  const { data, error } = await supabase
    .from('site_settings')
    .select('value')
    .eq('key', IKLIM_HARITA_AYAR_ANAHTARI)
    .maybeSingle();
  if (error) throw error;
  if (!data?.value) return null;
  try {
    const parsed: unknown = JSON.parse(data.value);
    if (!Array.isArray(parsed)) return null;
    return parsed
      .map((p) => {
        const o = p as Record<string, unknown>;
        const hamVeri = Array.isArray(o.iklimVerisi) ? o.iklimVerisi : [];
        return {
          bolge: String(o.bolge ?? '').trim(),
          puan: Number(o.puan),
          analiz: typeof o.analiz === 'string' ? o.analiz : '',
          iklimVerisi: hamVeri
            .map((v) => {
              const r = v as Record<string, unknown>;
              return { yil: Number(r.yil), sicaklik: Number(r.sicaklik), yagis: Number(r.yagis) };
            })
            .filter((v) => Number.isFinite(v.yil) && Number.isFinite(v.sicaklik) && Number.isFinite(v.yagis)),
        };
      })
      .filter((b) => b.bolge && Number.isFinite(b.puan));
  } catch {
    return null;
  }
}

export async function saveIklimRiskBolgeleri(bolgeler: IklimRiskBolgesi[]): Promise<void> {
  const { error } = await supabase
    .from('site_settings')
    .upsert(
      { key: IKLIM_HARITA_AYAR_ANAHTARI, value: JSON.stringify(bolgeler) },
      { onConflict: 'key' },
    );
  if (error) throw error;
}
