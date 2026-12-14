import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Plus, Pencil, Trash2, Eye, EyeOff, LogOut, Newspaper,
  Loader2, ImagePlus, BarChart3, Quote as QuoteIcon, Type, Check, X,
  CalendarDays, AlertTriangle, Save, StickyNote, TrendingUp, Share2, Settings, RefreshCw,
  Megaphone, Film, ImageIcon, Bookmark, FlaskConical, Droplets, FileText,
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import {
  supabase, DbArticle, DbSupport, DbCriticalDate, DbMarketNote, DbMarketDipnot, DbPlacementBlock, DbBlockTemplate, BlokTuru, BlokKonumu, GorselDogrulamaHatasi, IklimRiskBolgesi, IklimYilVerisi, fetchAllArticles, fetchSupports, fetchCriticalDates, fetchMarketNotes, addMarketNote, deleteMarketNote, fetchMarketDipnots, addMarketDipnot, deleteMarketDipnot, fetchPlacementBlocks, fetchBlockTemplates, saveBlockTemplate, deleteBlockTemplate, uploadNewsImage, fetchSocialLinks, saveSocialLinks, deleteSocialLink, fetchBuildHookUrl, saveBuildHookUrl, tetikleNetlifyBuild, fetchIklimRiskBolgeleri, saveIklimRiskBolgeleri,
} from '@/lib/supabase';
import { useAuth } from '@/lib/AuthContext';

const bolumler = [
  { value: 'manset', label: 'Manşet' },
  { value: 'gundem', label: 'Gündem' },
  { value: 'piyasalar', label: 'Piyasalar' },
  { value: 'analiz', label: 'Analiz' },
  { value: 'gastro', label: 'Gastro Ekonomi' },
  { value: 'global', label: 'Global' },
  { value: 'iklim', label: 'İklim Adaptasyonu' },
];

const bolumAdi = (v: string) => bolumler.find((b) => b.value === v)?.label ?? v;

interface GrafikSatiri {
  label: string;
  value: string;
}

type GrafikTuru = 'alan' | 'dikey' | 'yatay' | 'daire';

const grafikTurleri: { value: GrafikTuru; label: string }[] = [
  { value: 'alan', label: 'Alan (Eğilim)' },
  { value: 'dikey', label: 'Dikey Sütun' },
  { value: 'yatay', label: 'Yatay Sütun' },
  { value: 'daire', label: 'Daire (Paylar)' },
];

interface FormState {
  title: string;
  lede: string;
  section: string;
  category: string;
  author: string;
  font_size: 'normal' | 'buyuk';
  read_minutes: number;
  image_url: string;
  published: boolean;
  chart: GrafikSatiri[];
  chart_type: GrafikTuru;
  quoteText: string;
  quoteSource: string;
  body: { heading: string; paragraphs: string }[];
}

const bosForm: FormState = {
  title: '',
  lede: '',
  section: 'gundem',
  category: 'Haber',
  author: '',
  font_size: 'normal',
  read_minutes: 3,
  image_url: '',
  published: false,
  chart: [],
  chart_type: 'alan',
  quoteText: '',
  quoteSource: '',
  body: [{ heading: '', paragraphs: '' }],
};

function haberiFormaCevir(a: DbArticle): FormState {
  return {
    title: a.title,
    lede: a.lede,
    section: a.section,
    category: a.category,
    author: a.author,
    font_size: a.font_size,
    read_minutes: a.read_minutes,
    image_url: a.image_url ?? '',
    published: a.published,
    chart: (a.chart ?? []).map((c) => ({ label: c.label, value: String(c.value) })),
    chart_type: (a.chart_type ?? 'alan') as GrafikTuru,
    quoteText: a.quote?.text ?? '',
    quoteSource: a.quote?.source ?? '',
    body: a.body.length
      ? a.body.map((s) => ({ heading: s.heading, paragraphs: s.paragraphs.join('\n\n') }))
      : [{ heading: '', paragraphs: '' }],
  };
}

const PIE_COLORS = ['#E67E22', '#132238', '#16A34A', '#D35400', '#64748b', '#94A3B8', '#F59E0B', '#0EA5E9'];

function inputCls(extra = '') {
  return `w-full rounded-md border border-[#E2E8F0] px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand ${extra}`;
}

function Label({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <label className={`block text-xs font-semibold text-slate-600 mb-1.5 ${className}`}>{children}</label>;
}

// Yayın/udüşen değişiklik sonrası arka planda Netlify yeniden derlemesi tetikler;
// hata panel akışını bozmaz.
async function tetikleNetlifyBuildDenetimli() {
  try {
    const hookUrl = await fetchBuildHookUrl();
    if (hookUrl) await tetikleNetlifyBuild(hookUrl);
  } catch (e) {
    console.warn('Netlify yeniden derleme tetiklenemedi:', e);
  }
}

export default function EditorPanel() {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();
  const [sekme, setSekme] = useState<'haberler' | 'destekler' | 'tarihler' | 'notlar' | 'dipnot' | 'sosyal' | 'bloklar' | 'ayarlar'>('haberler');
  const [haberler, setHaberler] = useState<DbArticle[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [hata, setHata] = useState<string | null>(null);
  const [duzenlenen, setDuzenlenen] = useState<DbArticle | 'yeni' | null>(null);
  const [kaydediliyor, setKaydediliyor] = useState(false);

  const yukle = useCallback(async () => {
    try {
      setYukleniyor(true);
      setHata(null);
      const data = await fetchAllArticles();
      setHaberler(data);
    } catch {
      setHata('Haberler yüklenemedi. Editör yetkiniz olmayabilir.');
    } finally {
      setYukleniyor(false);
    }
  }, []);

  useEffect(() => {
    if (!loading && profile?.role === 'editor') yukle();
  }, [loading, profile?.role, yukle]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] text-slate-400">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="page-enter mx-auto max-w-7xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-navy-900 mb-3">Bu alana erişmek için giriş yapmalısınız</h1>
        <Link to="/editor-giris" className="inline-block rounded-md bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark">
          Editör Girişi
        </Link>
      </div>
    );
  }

  if (profile?.role !== 'editor') {
    return (
      <div className="page-enter mx-auto max-w-7xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-navy-900 mb-2">Editör yetkiniz bulunmuyor</h1>
        <p className="text-sm text-slate-500">
          Haber ekleme ve yayınlama yalnızca editör rolündeki hesaplar tarafından yapılabilir.
        </p>
        <button
          onClick={async () => {
            await supabase.auth.signOut();
            navigate('/');
          }}
          className="mt-6 inline-block rounded-md border border-[#E2E8F0] px-6 py-2.5 text-sm font-semibold text-slate-600 hover:bg-white"
        >
          Çıkış Yap
        </button>
      </div>
    );
  }

  const yayinla = async (a: DbArticle) => {
    await supabase.from('articles').update({ published: !a.published }).eq('id', a.id);
    yukle();
    tetikleNetlifyBuildDenetimli();
  };

  const sil = async (a: DbArticle) => {
    if (!window.confirm(`"${a.title}" başlıklı haber kalıcı olarak silinecek. Onaylıyor musunuz?`)) return;
    await supabase.from('articles').delete().eq('id', a.id);
    yukle();
    tetikleNetlifyBuildDenetimli();
  };

  const cikis = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  return (
    <div className="page-enter mx-auto max-w-7xl px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <Link to="/" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-brand transition-colors mb-2">
            <ArrowLeft className="h-4 w-4" /> Ana Sayfaya Dön
          </Link>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-navy-900">Editör Paneli</h1>
          <p className="text-sm text-slate-500 mt-1">
            {profile?.display_name ?? user.email} · Editör
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setDuzenlenen('yeni')}
            className="flex items-center gap-2 rounded-md bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark transition-colors"
          >
            <Plus className="h-4 w-4" /> Yeni Haber
          </button>
          <button
            onClick={cikis}
            className="flex items-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            <LogOut className="h-4 w-4" /> Çıkış
          </button>
        </div>
      </div>

      {duzenlenen ? (
        <HaberForm
          mevcut={duzenlenen === 'yeni' ? null : duzenlenen}
          onKaydet={() => {
            setDuzenlenen(null);
            yukle();
          }}
          onIptal={() => setDuzenlenen(null)}
          kaydediliyor={kaydediliyor}
          setKaydediliyor={setKaydediliyor}
        />
      ) : (
        <>
          {/* Sekmeler */}
          <div className="flex gap-2 mb-5">
            {([
              { k: 'haberler', label: 'Haberler', icon: Newspaper },
              { k: 'destekler', label: 'Devlet Destekleri', icon: CalendarDays },
              { k: 'tarihler', label: 'Kritik Tarihler', icon: AlertTriangle },
              { k: 'notlar', label: 'Piyasalar Notları', icon: StickyNote },
              { k: 'dipnot', label: 'Kazananlar/Kaybedenler Dipnotu', icon: TrendingUp },
              { k: 'sosyal', label: 'Sosyal Medya Ayarları', icon: Share2 },
              { k: 'bloklar', label: 'Haber İçi Bloklar', icon: Megaphone },
              { k: 'ayarlar', label: 'Ayarlar', icon: Settings },
            ] as const).map((t) => (
              <button
                key={t.k}
                onClick={() => setSekme(t.k)}
                className={`flex items-center gap-2 rounded-md px-4 py-2.5 text-sm font-semibold transition-colors ${
                  sekme === t.k
                    ? 'bg-navy-900 text-white'
                    : 'bg-white border border-[#E2E8F0] text-slate-600 hover:border-brand hover:text-brand'
                }`}
              >
                <t.icon className="h-4 w-4" />
                {t.label}
              </button>
            ))}
          </div>

          {sekme === 'haberler' && (
          <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-[#E2E8F0] bg-navy-900">
            <Newspaper className="h-4 w-4 text-brand" />
            <h2 className="text-sm font-bold uppercase tracking-wide text-white">Haberler</h2>
          </div>
          {yukleniyor ? (
            <div className="flex items-center justify-center py-16 text-slate-400">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : hata ? (
            <div className="px-5 py-10 text-center text-sm text-loss">{hata}</div>
          ) : haberler.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-slate-400">
              Henüz haber eklenmemiş. "Yeni Haber" butonuyla başlayın.
            </div>
          ) : (
            <ul className="divide-y divide-[#E2E8F0]">
              {haberler.map((a) => (
                <li key={a.id} className="flex items-center gap-4 px-5 py-4">
                  <div className="w-16 h-12 shrink-0 rounded-md overflow-hidden bg-slate-100">
                    {a.image_url && <img src={a.image_url} alt="" className="h-full w-full object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-brand">{bolumAdi(a.section)}</span>
                      <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${a.published ? 'bg-green-100 text-gain' : 'bg-slate-100 text-slate-500'}`}>
                        {a.published ? 'Yayında' : 'Taslak'}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-navy-900 leading-snug truncate">{a.title}</p>
                    <p className="text-xs text-slate-400 nums">
                      {a.category} · {new Date(a.created_at).toLocaleDateString('tr-TR')}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => yayinla(a)}
                      title={a.published ? 'Yayından kaldır' : 'Yayınla'}
                      className={`flex h-9 w-9 items-center justify-center rounded-md transition-colors ${
                        a.published ? 'bg-green-50 text-gain hover:bg-green-100' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                      }`}
                    >
                      {a.published ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                    </button>
                    <button
                      onClick={() => setDuzenlenen(a)}
                      title="Düzenle"
                      className="flex h-9 w-9 items-center justify-center rounded-md bg-slate-100 text-slate-600 hover:bg-navy-900 hover:text-white transition-colors"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => sil(a)}
                      title="Sil"
                      className="flex h-9 w-9 items-center justify-center rounded-md bg-slate-100 text-slate-600 hover:bg-loss hover:text-white transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          </div>
          )}

          {sekme === 'destekler' && <DesteklerYonetim />}
          {sekme === 'tarihler' && <TarihlerYonetim />}
          {sekme === 'notlar' && <NotlarYonetim />}
          {sekme === 'dipnot' && <DipnotYonetim />}
          {sekme === 'sosyal' && <SosyalMedyaYonetim />}
          {sekme === 'bloklar' && <BloklarYonetim />}
          {sekme === 'ayarlar' && <AyarlarYonetim />}
        </>
      )}
    </div>
  );
}

function HaberForm({
  mevcut,
  onKaydet,
  onIptal,
  kaydediliyor,
  setKaydediliyor,
}: {
  mevcut: DbArticle | null;
  onKaydet: () => void;
  onIptal: () => void;
  kaydediliyor: boolean;
  setKaydediliyor: (v: boolean) => void;
}) {
  const [form, setForm] = useState<FormState>(mevcut ? haberiFormaCevir(mevcut) : bosForm);
  const [gorselYukleniyor, setGorselYukleniyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const gorselYukle = async (file: File) => {
    setGorselYukleniyor(true);
    setHata(null);
    try {
      const url = await uploadNewsImage(file);
      set('image_url', url);
    } catch (e) {
      if (e instanceof GorselDogrulamaHatasi) {
        setHata(e.message);
      } else {
        console.error('Görsel yükleme hatası:', e);
        setHata('Görsel yüklenemedi. Lütfen tekrar deneyin.');
      }
    } finally {
      setGorselYukleniyor(false);
    }
  };

  const grafikGecerliMi =
    form.chart.length >= 2 && form.chart.every((c) => c.label.trim() && !isNaN(Number(c.value)));

  const kaydet = async (yayinla: boolean) => {
    setHata(null);
    if (!form.title.trim()) {
      setHata('Haber başlığı zorunludur.');
      return;
    }
    if (form.chart.length > 0 && !grafikGecerliMi) {
      setHata('Grafik verilerinde tüm satırların etiketi ve sayısal değeri dolu olmalıdır.');
      return;
    }
    setKaydediliyor(true);
    const kayit = {
      title: form.title.trim(),
      lede: form.lede.trim(),
      section: form.section,
      category: form.category.trim() || 'Haber',
      author: form.author.trim() || 'FoodEcon Editörü',
      font_size: form.font_size,
      read_minutes: Math.max(1, Number(form.read_minutes) || 3),
      image_url: form.image_url || null,
      published: form.published || yayinla,
      chart: form.chart.length && grafikGecerliMi
        ? form.chart.map((c) => ({ label: c.label.trim(), value: Number(c.value) }))
        : null,
      chart_type: form.chart_type,
      quote: form.quoteText.trim()
        ? { text: form.quoteText.trim(), source: form.quoteSource.trim() || 'GıdaEkonomisi' }
        : null,
      body: form.body
        .filter((s) => s.heading.trim() || s.paragraphs.trim())
        .map((s) => ({
          heading: s.heading.trim(),
          paragraphs: s.paragraphs.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean),
        })),
    };
    const { error } = mevcut
      ? await supabase.from('articles').update(kayit).eq('id', mevcut.id)
      : await supabase.from('articles').insert(kayit);
    setKaydediliyor(false);
    if (error) {
      console.error('Haber kaydedilemedi:', error);
      setHata('Haber kaydedilemedi. Lütfen alanları kontrol edip tekrar deneyin.');
      return;
    }
    if (kayit.published) {
      tetikleNetlifyBuildDenetimli();
    }
    onKaydet();
  };

  const grafikOnizleme = grafikGecerliMi
    ? form.chart.map((c) => ({ label: c.label, value: Number(c.value) }))
    : null;

  return (
    <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0] bg-navy-900">
        <h2 className="text-sm font-bold uppercase tracking-wide text-white">
          {mevcut ? 'Haberi Düzenle' : 'Yeni Haber'}
        </h2>
        <button onClick={onIptal} className="p-1.5 rounded hover:bg-white/10">
          <X className="h-5 w-5 text-white" />
        </button>
      </div>

      <div className="p-5 lg:p-6 space-y-6">
        {hata && (
          <div className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-loss">{hata}</div>
        )}

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="lg:col-span-2">
            <Label>Haber Başlığı *</Label>
            <input value={form.title} onChange={(e) => set('title', e.target.value)} className={inputCls()} placeholder="Örn: Küresel buğday arzında daralma" />
          </div>

          <div className="lg:col-span-2">
            <Label>Spot / Özet Metin</Label>
            <textarea rows={2} value={form.lede} onChange={(e) => set('lede', e.target.value)} className={inputCls()} placeholder="Haberi bir-iki cümlede özetleyin" />
          </div>

          <div>
            <Label>Bulunacağı Alan (Bölüm)</Label>
            <select value={form.section} onChange={(e) => set('section', e.target.value)} className={inputCls()}>
              {bolumler.map((b) => (
                <option key={b.value} value={b.value}>{b.label}</option>
              ))}
            </select>
          </div>

          <div>
            <Label>Kategori Etiketi</Label>
            <input value={form.category} onChange={(e) => set('category', e.target.value)} className={inputCls()} placeholder="Örn: Tahıl Piyasaları" />
          </div>

          <div>
            <Label>Yazar</Label>
            <input value={form.author} onChange={(e) => set('author', e.target.value)} className={inputCls()} placeholder="FoodEcon Editörü" />
          </div>

          <div>
            <Label>Okuma Süresi (dakika)</Label>
            <input type="number" min={1} value={form.read_minutes} onChange={(e) => set('read_minutes', Number(e.target.value))} className={inputCls()} />
          </div>

          <div>
            <Label>
              <span className="flex items-center gap-1.5">
                <Type className="h-3.5 w-3.5 text-brand" /> Yazı Boyutu
              </span>
            </Label>
            <div className="flex gap-2">
              {(['normal', 'buyuk'] as const).map((b) => (
                <button
                  key={b}
                  onClick={() => set('font_size', b)}
                  className={`flex-1 rounded-md border px-3 py-2.5 text-sm font-semibold transition-colors ${
                    form.font_size === b
                      ? 'border-brand bg-orange-50 text-brand-dark'
                      : 'border-[#E2E8F0] text-slate-600 hover:border-brand'
                  }`}
                >
                  {b === 'normal' ? 'Normal' : 'Büyük'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label>Kapak Görseli</Label>
            {form.image_url ? (
              <div className="relative rounded-md overflow-hidden border border-[#E2E8F0] aspect-video mb-2 group">
                <img src={form.image_url} alt="" className="h-full w-full object-cover" />
                <button
                  onClick={() => set('image_url', '')}
                  className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-md bg-navy-900/80 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Görseli kaldır"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed border-[#E2E8F0] py-8 cursor-pointer hover:border-brand hover:bg-orange-50/40 transition-colors">
                {gorselYukleniyor ? (
                  <Loader2 className="h-6 w-6 animate-spin text-brand" />
                ) : (
                  <>
                    <ImagePlus className="h-6 w-6 text-slate-400" />
                    <span className="text-xs text-slate-500">Görsel yüklemek için tıklayın</span>
                  </>
                )}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && gorselYukle(e.target.files[0])} />
              </label>
            )}
          </div>

          <div className="flex flex-col justify-end">
            <Label>Yayın Durumu</Label>
            <div className="flex gap-2">
              <button
                onClick={() => set('published', !form.published)}
                className={`flex-1 flex items-center justify-center gap-2 rounded-md border px-3 py-2.5 text-sm font-semibold transition-colors ${
                  form.published
                    ? 'border-green-300 bg-green-50 text-gain'
                    : 'border-[#E2E8F0] text-slate-600 hover:border-brand'
                }`}
              >
                {form.published ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                {form.published ? 'Yayında' : 'Taslak'}
              </button>
            </div>
            <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
              Taslak haberleri yalnızca editörler görür; "Yayınla" dediğinizde herkes görebilir.
            </p>
          </div>
        </div>

        {/* Grafik bölümü */}
        <div className="rounded-lg border border-[#E2E8F0] p-4 bg-slate-50">
          <div className="flex items-center justify-between mb-3">
            <h3 className="flex items-center gap-2 text-sm font-bold text-navy-900">
              <BarChart3 className="h-4 w-4 text-brand" /> Veri Grafiği (Opsiyonel)
            </h3>
            <div className="flex gap-2">
              {form.chart.length > 0 && (
                <button
                  onClick={() => set('chart', [])}
                  className="rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Kaldır
                </button>
              )}
              <button
                onClick={() => set('chart', [...form.chart, { label: '', value: '' }])}
                className="rounded-md bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-700"
              >
                Satır Ekle
              </button>
            </div>
          </div>
          {form.chart.length > 0 && (
            <>
              <div className="mb-4">
                <Label>Grafik Türü</Label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {grafikTurleri.map((t) => (
                    <button
                      key={t.value}
                      onClick={() => set('chart_type', t.value)}
                      className={`rounded-md border px-3 py-2 text-xs font-semibold transition-colors ${
                        form.chart_type === t.value
                          ? 'border-brand bg-orange-50 text-brand-dark'
                          : 'border-[#E2E8F0] bg-white text-slate-600 hover:border-brand'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2 mb-4">
                {form.chart.map((c, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input
                      value={c.label}
                      onChange={(e) => {
                        const yeni = [...form.chart];
                        yeni[i] = { ...c, label: e.target.value };
                        set('chart', yeni);
                      }}
                      placeholder="Etiket (örn: Oca)"
                      className={inputCls()}
                    />
                    <input
                      value={c.value}
                      onChange={(e) => {
                        const yeni = [...form.chart];
                        yeni[i] = { ...c, value: e.target.value };
                        set('chart', yeni);
                      }}
                      placeholder="Değer (sayı)"
                      className={inputCls()}
                      inputMode="decimal"
                    />
                    <button
                      onClick={() => set('chart', form.chart.filter((_, j) => j !== i))}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-loss"
                      title="Satırı sil"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
              {grafikOnizleme && (
                <div className="h-44 rounded-md bg-white border border-[#E2E8F0] p-3">
                  <ResponsiveContainer width="100%" height="100%">
                    {form.chart_type === 'alan' ? (
                      <AreaChart data={grafikOnizleme}>
                        <defs>
                          <linearGradient id="editoGrafikGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#E67E22" stopOpacity={0.35} />
                            <stop offset="100%" stopColor="#E67E22" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                        <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }} />
                        <Area type="monotone" dataKey="value" stroke="#D35400" strokeWidth={2.5} fill="url(#editoGrafikGrad)" />
                      </AreaChart>
                    ) : form.chart_type === 'dikey' ? (
                      <BarChart data={grafikOnizleme}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                        <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }} />
                        <Bar dataKey="value" fill="#E67E22" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    ) : form.chart_type === 'yatay' ? (
                      <BarChart data={grafikOnizleme} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                        <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                        <YAxis type="category" dataKey="label" width={80} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }} />
                        <Bar dataKey="value" fill="#D35400" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    ) : (
                      <PieChart>
                        <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }} />
                        <Pie data={grafikOnizleme} dataKey="value" nameKey="label" innerRadius={30} outerRadius={65} paddingAngle={2}>
                          {grafikOnizleme.map((_, i) => (
                            <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                      </PieChart>
                    )}
                  </ResponsiveContainer>
                </div>
              )}
            </>
          )}
        </div>

        {/* Alıntı */}
        <div className="rounded-lg border border-[#E2E8F0] p-4 bg-slate-50">
          <h3 className="flex items-center gap-2 text-sm font-bold text-navy-900 mb-3">
            <QuoteIcon className="h-4 w-4 text-brand" /> Öne Çıkarılmış Alıntı (Opsiyonel)
          </h3>
          <div className="grid gap-3 lg:grid-cols-2">
            <textarea
              rows={2}
              value={form.quoteText}
              onChange={(e) => set('quoteText', e.target.value)}
              placeholder="Alıntı metni"
              className={inputCls()}
            />
            <input
              value={form.quoteSource}
              onChange={(e) => set('quoteSource', e.target.value)}
              placeholder="Kaynak (örn: FoodEcon Analiz Ekibi)"
              className={inputCls()}
            />
          </div>
        </div>

        {/* Makale bölümleri */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="flex items-center gap-2 text-sm font-bold text-navy-900">
              <Newspaper className="h-4 w-4 text-brand" /> Makale Bölümleri
            </h3>
            <button
              onClick={() => set('body', [...form.body, { heading: '', paragraphs: '' }])}
              className="rounded-md bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-700"
            >
              Bölüm Ekle
            </button>
          </div>
          <div className="space-y-4">
            {form.body.map((s, i) => (
              <div key={i} className="rounded-lg border border-[#E2E8F0] p-4">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Bölüm {i + 1}</span>
                  {form.body.length > 1 && (
                    <button
                      onClick={() => set('body', form.body.filter((_, j) => j !== i))}
                      className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-loss"
                      title="Bölümü sil"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <input
                  value={s.heading}
                  onChange={(e) => {
                    const yeni = [...form.body];
                    yeni[i] = { ...s, heading: e.target.value };
                    set('body', yeni);
                  }}
                  placeholder="Alt başlık"
                  className={inputCls('mb-2.5 font-semibold')}
                />
                <textarea
                  rows={5}
                  value={s.paragraphs}
                  onChange={(e) => {
                    const yeni = [...form.body];
                    yeni[i] = { ...s, paragraphs: e.target.value };
                    set('body', yeni);
                  }}
                  placeholder="Paragraflar... (paragraflar arasında boş bir satır bırakın)"
                  className={inputCls()}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Aksiyonlar */}
        <div className="flex items-center gap-3 border-t border-[#E2E8F0] pt-5">
          <button
            onClick={() => kaydet(false)}
            disabled={kaydediliyor}
            className="flex items-center gap-2 rounded-md border border-[#E2E8F0] px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-60"
          >
            {kaydediliyor && <Loader2 className="h-4 w-4 animate-spin" />}
            {form.published ? <><Check className="h-4 w-4" /> Güncelle</> : 'Taslak Kaydet'}
          </button>
          <button
            onClick={() => kaydet(true)}
            disabled={kaydediliyor}
            className="flex items-center gap-2 rounded-md bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
          >
            {kaydediliyor && <Loader2 className="h-4 w-4 animate-spin" />}
            <Check className="h-4 w-4" /> {mevcut ? 'Kaydet ve Yayınla' : 'Yayınla'}
          </button>
          <button onClick={onIptal} className="ml-auto text-sm font-medium text-slate-500 hover:text-navy-900">
            Vazgeç
          </button>
        </div>
      </div>
    </div>
  );
}

function NotlarYonetim() {
  const [notlar, setNotlar] = useState<DbMarketNote[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [yeniNot, setYeniNot] = useState('');
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);

  const yukle = useCallback(async () => {
    setYukleniyor(true);
    const data = await fetchMarketNotes().catch(() => []);
    setNotlar(data);
    setYukleniyor(false);
  }, []);

  useEffect(() => {
    yukle();
  }, [yukle]);

  const ekle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!yeniNot.trim()) return;
    setKaydediliyor(true);
    setHata(null);
    try {
      await addMarketNote(yeniNot);
      setYeniNot('');
      await yukle();
    } catch {
      setHata('Not eklenemedi. En fazla 200 karakter olabilir.');
    } finally {
      setKaydediliyor(false);
    }
  };

  const sil = async (n: DbMarketNote) => {
    await deleteMarketNote(n.id);
    yukle();
  };

  return (
    <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
      <div className="flex items-center gap-2 px-5 py-4 border-b border-[#E2E8F0] bg-navy-900">
        <StickyNote className="h-4 w-4 text-brand" />
        <h2 className="text-sm font-bold uppercase tracking-wide text-white">Piyasalar Notları</h2>
      </div>
      <div className="p-5 space-y-4">
        <p className="text-xs text-slate-500 leading-relaxed">
          Ana sayfadaki Piyasalar bölümünün altında okurlara kısa piyasa notları olarak gösterilir.
        </p>
        <form onSubmit={ekle} className="flex items-start gap-2">
          <div className="flex-1">
            <textarea
              rows={2}
              value={yeniNot}
              onChange={(e) => setYeniNot(e.target.value)}
              maxLength={200}
              placeholder="Örn: CBOT buğday vadeli işlemlerinde haftalık +%1,2'lik yükseliş..."
              className={inputCls()}
            />
            <p className="text-[11px] text-slate-400 mt-1 nums">{yeniNot.length}/200</p>
          </div>
          <button
            type="submit"
            disabled={kaydediliyor || !yeniNot.trim()}
            className="flex items-center gap-1.5 rounded-md bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
          >
            {kaydediliyor ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Not Ekle
          </button>
        </form>
        {hata && <div className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-loss">{hata}</div>}
        {yukleniyor ? (
          <div className="flex justify-center py-8 text-slate-300">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : notlar.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-400">Henüz not eklenmemiş.</p>
        ) : (
          <ul className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-md">
            {notlar.map((n) => (
              <li key={n.id} className="flex items-start gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-navy-900 leading-relaxed">{n.note}</p>
                  <p className="text-[11px] text-slate-400 nums mt-1">
                    {new Date(n.created_at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </p>
                </div>
                <button
                  onClick={() => sil(n)}
                  title="Notu sil"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-loss"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function DipnotYonetim() {
  const [dipnotlar, setDipnotlar] = useState<DbMarketDipnot[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [yeniDipnot, setYeniDipnot] = useState('');
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);

  const yukle = useCallback(async () => {
    setYukleniyor(true);
    const data = await fetchMarketDipnots().catch(() => []);
    setDipnotlar(data);
    setYukleniyor(false);
  }, []);

  useEffect(() => {
    yukle();
  }, [yukle]);

  const ekle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!yeniDipnot.trim()) return;
    setKaydediliyor(true);
    setHata(null);
    try {
      await addMarketDipnot(yeniDipnot);
      setYeniDipnot('');
      await yukle();
    } catch {
      setHata('Dipnot eklenemedi. En fazla 300 karakter olabilir.');
    } finally {
      setKaydediliyor(false);
    }
  };

  const sil = async (d: DbMarketDipnot) => {
    if (!window.confirm('Dipnot kalıcı olarak silinecek. Onaylıyor musunuz?')) return;
    await deleteMarketDipnot(d.id);
    yukle();
  };

  return (
    <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
      <div className="flex items-center gap-2 px-5 py-4 border-b border-[#E2E8F0] bg-navy-900">
        <TrendingUp className="h-4 w-4 text-brand" />
        <h2 className="text-sm font-bold uppercase tracking-wide text-white">Kazananlar/Kaybedenler Dipnotu</h2>
      </div>
      <div className="p-5 space-y-4">
        <p className="text-xs text-slate-500 leading-relaxed">
          Piyasa Verileri sayfasındaki "En Çok Kazananlar ve Kaybedenler" listesinin altında, tarım
          ürünlerinde fiyatı en çok yükselen ve düşen ürünlerle ilgili okur dipnotu olarak gösterilir.
          En yeni dipnot öne çıkar.
        </p>
        <form onSubmit={ekle} className="flex items-start gap-2">
          <div className="flex-1">
            <textarea
              rows={2}
              value={yeniDipnot}
              onChange={(e) => setYeniDipnot(e.target.value)}
              maxLength={300}
              placeholder="Örn: Kahve ve şekerde kuraklık kaynaklı arz daralması yükselişleri sürdürüyor; mısırda hasat baskısı düşüşleri derinleştiriyor..."
              className={inputCls()}
            />
            <p className="text-[11px] text-slate-400 mt-1 nums">{yeniDipnot.length}/300</p>
          </div>
          <button
            type="submit"
            disabled={kaydediliyor || !yeniDipnot.trim()}
            className="flex items-center gap-1.5 rounded-md bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
          >
            {kaydediliyor ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Dipnot Ekle
          </button>
        </form>
        {hata && <div className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-loss">{hata}</div>}
        {yukleniyor ? (
          <div className="flex justify-center py-8 text-slate-300">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : dipnotlar.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-400">Henüz dipnot eklenmemiş.</p>
        ) : (
          <ul className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-md">
            {dipnotlar.map((d, i) => (
              <li key={d.id} className="flex items-start gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-navy-900 leading-relaxed">{d.dipnot}</p>
                  <p className="text-[11px] text-slate-400 nums mt-1">
                    {new Date(d.created_at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}
                    {i === 0 && <span className="ml-2 rounded bg-green-100 text-gain px-1.5 py-0.5 font-bold uppercase">Görünen</span>}
                  </p>
                </div>
                <button
                  onClick={() => sil(d)}
                  title="Dipnotu sil"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-loss"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

interface SosyalMedyaFormu {
  twitter: string;
  linkedin: string;
  instagram: string;
  youtube: string;
}

function SosyalMedyaYonetim() {
  const [form, setForm] = useState<SosyalMedyaFormu | null>(null);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [mesaj, setMesaj] = useState<'ok' | null>(null);
  const [hata, setHata] = useState<string | null>(null);

  useEffect(() => {
    fetchSocialLinks()
      .then((links) => setForm(links))
      .catch(() => {
        setForm({ twitter: '', linkedin: '', instagram: '', youtube: '' });
        setHata('Mevcut sosyal medya linkleri yüklenemedi.');
      });
  }, []);

  if (!form) {
    return (
      <div className="flex justify-center py-12 text-slate-300">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  const kaydet = async (e: React.FormEvent) => {
    e.preventDefault();
    setKaydediliyor(true);
    setHata(null);
    setMesaj(null);
    try {
      await saveSocialLinks(form);
      setMesaj('ok');
    } catch {
      setHata('Linkler kaydedilemedi. Lütfen tekrar deneyin.');
    } finally {
      setKaydediliyor(false);
    }
  };

  const ALANLAR: { platform: keyof SosyalMedyaFormu; etiket: string; yerTutucu: string }[] = [
    { platform: 'twitter', etiket: 'Twitter (X)', yerTutucu: 'https://x.com/kullaniciadi' },
    { platform: 'linkedin', etiket: 'LinkedIn', yerTutucu: 'https://www.linkedin.com/company/kullaniciadi' },
    { platform: 'instagram', etiket: 'Instagram', yerTutucu: 'https://www.instagram.com/kullaniciadi' },
    { platform: 'youtube', etiket: 'YouTube', yerTutucu: 'https://www.youtube.com/@kullaniciadi' },
  ];

  return (
    <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
      <div className="flex items-center gap-2 px-5 py-4 border-b border-[#E2E8F0] bg-navy-900">
        <Share2 className="h-4 w-4 text-brand" />
        <h2 className="text-sm font-bold uppercase tracking-wide text-white">Sosyal Medya Ayarları</h2>
      </div>
      <form onSubmit={kaydet} className="p-5 space-y-4">
        <p className="text-xs text-slate-500 leading-relaxed">
          Footer (alt bilgi) bölümündeki sosyal medya ikonları bu linklere bağlanır.
          Boş bıraktığınız platformun ikonu sitede görünmez; link girdiğiniz anda otomatik olarak görünür.
        </p>
        {ALANLAR.map((a) => (
          <div key={a.platform}>
            <Label>{a.etiket}</Label>
            <input
              value={form[a.platform]}
              onChange={(e) => setForm({ ...form, [a.platform]: e.target.value })}
              placeholder={a.yerTutucu}
              className={inputCls()}
              type="url"
            />
          </div>
        ))}
        {hata && <div className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-loss">{hata}</div>}
        {mesaj && (
          <div className="rounded-md bg-green-50 border border-green-200 px-4 py-3 text-sm text-gain flex items-center gap-2">
            <Check className="h-4 w-4" /> Sosyal medya linkleri kaydedildi.
          </div>
        )}
        <button
          type="submit"
          disabled={kaydediliyor}
          className="flex items-center gap-2 rounded-md bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {kaydediliyor ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Kaydet
        </button>
      </form>
    </div>
  );
}

function AyarlarYonetim() {
  return (
    <div className="space-y-6">
      <BuildHookAyarlari />
      <IklimHaritasiAyarlari />
    </div>
  );
}

const varsayilanIklimBolgeleri: IklimRiskBolgesi[] = [
  { bolge: 'Akdeniz Kuşağı', puan: 82 },
  { bolge: 'Sahel', puan: 91 },
  { bolge: 'Güneydoğu Asya', puan: 64 },
  { bolge: 'Orta Avrupa', puan: 38 },
  { bolge: 'Kaliforniya', puan: 74 },
  { bolge: 'Pampa Ovası', puan: 42 },
];

function BuildHookAyarlari() {
  const [hookUrl, setHookUrl] = useState<string | null>(null);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [tetikleniyor, setTetikleniyor] = useState(false);
  const [mesaj, setMesaj] = useState<'ok' | 'tetik' | null>(null);
  const [hata, setHata] = useState<string | null>(null);

  useEffect(() => {
    fetchBuildHookUrl()
      .then((url) => setHookUrl(url))
      .catch(() => {
        setHookUrl('');
        setHata('Mevcut ayarlar yüklenemedi.');
      });
  }, []);

  if (hookUrl === null) {
    return (
      <div className="flex justify-center py-12 text-slate-300">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  const kaydet = async (e: React.FormEvent) => {
    e.preventDefault();
    setKaydediliyor(true);
    setHata(null);
    setMesaj(null);
    try {
      await saveBuildHookUrl(hookUrl);
      setMesaj('ok');
    } catch {
      setHata('Ayar kaydedilemedi. Lütfen tekrar deneyin.');
    } finally {
      setKaydediliyor(false);
    }
  };

  const simdiTetikle = async () => {
    setTetikleniyor(true);
    setHata(null);
    setMesaj(null);
    try {
      await tetikleNetlifyBuild(hookUrl);
      setMesaj('tetik');
    } catch {
      setHata('Site yeniden derleme tetiklenemedi. Build Hook adresini kontrol edin.');
    } finally {
      setTetikleniyor(false);
    }
  };

  return (
    <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
      <div className="flex items-center gap-2 px-5 py-4 border-b border-[#E2E8F0] bg-navy-900">
        <Settings className="h-4 w-4 text-brand" />
        <h2 className="text-sm font-bold uppercase tracking-wide text-white">Ayarlar</h2>
      </div>
      <form onSubmit={kaydet} className="p-5 space-y-4">
        <p className="text-xs text-slate-500 leading-relaxed">
          Yeni bir haber yayınlandığında veya güncellendiğinde site otomatik olarak yeniden derlenir
          ve news-sitemap.xml güncellenir. Bunun için Netlify panelinizde bir Build Hook oluşturup
          adresini buraya yapıştırın. Boş bırakırsanız otomatik yeniden derleme yapılmaz.
        </p>
        <div>
          <Label>Netlify Build Hook URL</Label>
          <input
            value={hookUrl}
            onChange={(e) => setHookUrl(e.target.value)}
            placeholder="https://api.netlify.com/build_hooks/..."
            className={inputCls()}
            type="url"
          />
        </div>
        {hata && <div className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-loss">{hata}</div>}
        {mesaj === 'ok' && (
          <div className="rounded-md bg-green-50 border border-green-200 px-4 py-3 text-sm text-gain flex items-center gap-2">
            <Check className="h-4 w-4" /> Build Hook adresi kaydedildi.
          </div>
        )}
        {mesaj === 'tetik' && (
          <div className="rounded-md bg-green-50 border border-green-200 px-4 py-3 text-sm text-gain flex items-center gap-2">
            <Check className="h-4 w-4" /> Yeniden derleme tetiklendi; birkaç dakika içinde tamamlanır.
          </div>
        )}
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={kaydediliyor}
            className="flex items-center gap-2 rounded-md bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
          >
            {kaydediliyor ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Kaydet
          </button>
          <button
            type="button"
            onClick={simdiTetikle}
            disabled={tetikleniyor || !hookUrl.trim()}
            className="flex items-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 hover:border-brand hover:text-brand disabled:opacity-60"
          >
            {tetikleniyor ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            Şimdi Yeniden Derle
          </button>
        </div>
      </form>
    </div>
  );
}

function IklimHaritasiAyarlari() {
  const [bolgeler, setBolgeler] = useState<IklimRiskBolgesi[] | null>(null);
  const [detayIdx, setDetayIdx] = useState<number | null>(null);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [mesaj, setMesaj] = useState(false);
  const [hata, setHata] = useState<string | null>(null);

  useEffect(() => {
    fetchIklimRiskBolgeleri()
      .then((v) => setBolgeler(v ?? varsayilanIklimBolgeleri))
      .catch(() => {
        setBolgeler(varsayilanIklimBolgeleri);
        setHata('Mevcut harita verisi yüklenemedi.');
      });
  }, []);

  if (bolgeler === null) {
    return (
      <div className="flex justify-center py-12 text-slate-300">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  const degistir = (i: number, alan: 'bolge' | 'puan' | 'analiz', deger: string) => {
    setBolgeler((bs) => {
      if (!bs) return bs;
      const kopya = [...bs];
      if (alan === 'bolge') kopya[i] = { ...kopya[i], bolge: deger };
      else if (alan === 'analiz') kopya[i] = { ...kopya[i], analiz: deger };
      else {
        const n = Number(deger);
        kopya[i] = { ...kopya[i], puan: Number.isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : 0 };
      }
      return kopya;
    });
  };

  const kaydet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bolgeler.some((b) => b.bolge.trim())) {
      setHata('En az bir bölge adı dolu olmalıdır.');
      return;
    }
    setKaydediliyor(true);
    setHata(null);
    setMesaj(false);
    try {
      await saveIklimRiskBolgeleri(
        bolgeler
          .map((b) => ({
            bolge: b.bolge.trim(),
            puan: Math.max(0, Math.min(100, Math.round(b.puan))),
            analiz: (b.analiz ?? '').trim(),
          }))
          .filter((b) => b.bolge),
      );
      setMesaj(true);
    } catch {
      setHata('Harita verisi kaydedilemedi. Lütfen tekrar deneyin.');
    } finally {
      setKaydediliyor(false);
    }
  };

  return (
    <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
      <div className="flex items-center gap-2 px-5 py-4 border-b border-[#E2E8F0] bg-navy-900">
        <Droplets className="h-4 w-4 text-brand" />
        <h2 className="text-sm font-bold uppercase tracking-wide text-white">İklim Riski ve Gıda Güvenliği Haritası</h2>
      </div>
      <form onSubmit={kaydet} className="p-5 space-y-4">
        <p className="text-xs text-slate-500 leading-relaxed">
          Sürdürülebilirlik sayfasındaki haritada görünen bölge adı ve risk puanlarını (0-100) buradan düzenleyin.
          Puan rengi otomatik belirlenir: 80+ kırmızı, 60-79 turuncu, 40-59 amber, 40 altı yeşil.
        </p>
        {bolgeler.map((b, i) => (
          <div key={i} className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDetayIdx(i)}
              title="Detaylı analiz ve risk açıklaması"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-600 hover:bg-navy-900 hover:text-white transition-colors"
            >
              <FileText className="h-4 w-4" />
            </button>
            <input
              value={b.bolge}
              onChange={(e) => degistir(i, 'bolge', e.target.value)}
              placeholder="Bölge adı"
              className={inputCls()}
              maxLength={60}
            />
            <input
              type="number"
              min={0}
              max={100}
              value={b.puan}
              onChange={(e) => degistir(i, 'puan', e.target.value)}
              className={inputCls('w-24 shrink-0')}
              aria-label="Risk puanı"
            />
            <button
              type="button"
              onClick={() => {
                if (window.confirm(`"${b.bolge || 'İsimsiz bölge'}" haritadan kaldırılacak. Onaylıyor musunuz?`)) {
                  setBolgeler((bs) => (bs ? bs.filter((_, j) => j !== i) : bs));
                }
              }}
              title="Bölgeyi kaldır"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-600 hover:bg-loss hover:text-white transition-colors"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => setBolgeler((bs) => (bs ? [...bs, { bolge: '', puan: 50 }] : bs))}
          className="flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:border-brand hover:text-brand"
        >
          <Plus className="h-3.5 w-3.5" /> Bölge Ekle
        </button>
        {hata && <div className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-loss">{hata}</div>}
        {mesaj && (
          <div className="rounded-md bg-green-50 border border-green-200 px-4 py-3 text-sm text-gain flex items-center gap-2">
            <Check className="h-4 w-4" /> Harita verisi kaydedildi.
          </div>
        )}
        <button
          type="submit"
          disabled={kaydediliyor}
          className="flex items-center gap-2 rounded-md bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {kaydediliyor ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Kaydet
        </button>
      </form>
      {detayIdx !== null && bolgeler[detayIdx] && (
        <BolgeDetayModali
          bolge={bolgeler[detayIdx]}
          onAnalizDegistir={(metin) => degistir(detayIdx, 'analiz', metin)}
          onIklimVeriDegistir={(veri) =>
            setBolgeler((bs) => {
              if (!bs) return bs;
              const kopya = [...bs];
              kopya[detayIdx] = { ...kopya[detayIdx], iklimVerisi: veri };
              return kopya;
            })
          }
          onKapat={() => setDetayIdx(null)}
        />
      )}
    </div>
  );
}

function BolgeDetayModali({
  bolge, onAnalizDegistir, onIklimVeriDegistir, onKapat,
}: {
  bolge: IklimRiskBolgesi;
  onAnalizDegistir: (metin: string) => void;
  onIklimVeriDegistir: (veri: IklimYilVerisi[]) => void;
  onKapat: () => void;
}) {
  const veri = bolge.iklimVerisi ?? [];

  const veriDegistir = (i: number, alan: 'yil' | 'sicaklik' | 'yagis', deger: string) => {
    const n = Number(deger);
    const guncel = [...veri];
    guncel[i] = { ...guncel[i], [alan]: Number.isFinite(n) ? n : 0 };
    onIklimVeriDegistir(guncel);
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-navy-900/60" onClick={onKapat} />
      <div className="relative w-full max-w-xl rounded-lg bg-white shadow-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0] bg-navy-900 rounded-t-lg">
          <h3 className="text-sm font-bold uppercase tracking-wide text-white truncate">
            {bolge.bolge || 'İsimsiz Bölge'} · Detaylı Analiz
          </h3>
          <button onClick={onKapat} className="p-1.5 rounded hover:bg-white/10">
            <X className="h-5 w-5 text-white" />
          </button>
        </div>
        <div className="p-5 space-y-4">
          <div className="flex items-center gap-3">
            <span
              className={`nums rounded px-2 py-1 text-xs font-extrabold ${
                bolge.puan >= 80 ? 'bg-loss text-white' : bolge.puan >= 60 ? 'bg-[#D35400] text-white' : bolge.puan >= 40 ? 'bg-amber-500 text-white' : 'bg-gain text-white'
              }`}
            >
              {bolge.puan}
            </span>
            <p className="text-xs text-slate-500 leading-relaxed">
              Bu bölge için detaylı tarım analizi ve risk açıklaması girin. Metin, haritadaki bölge kartına
              tıklandığında ziyaretçilere gösterilir.
            </p>
          </div>
          <textarea
            rows={8}
            value={bolge.analiz ?? ''}
            onChange={(e) => onAnalizDegistir(e.target.value)}
            placeholder="Örn: Bölgede sürekli kuraklık nedeniyle buğday verimi son üç yılda %12 azaldı. Sulama altyapısı yatırımları..."
            className={inputCls()}
            maxLength={4000}
          />
          <div className="border-t border-[#E2E8F0] pt-4">
            <Label>
              <span className="flex items-center gap-1.5">
                <TrendingUp className="h-3.5 w-3.5 text-brand" /> Geçmiş Yıllara Ait Sıcaklık ve Yağış Verisi
              </span>
            </Label>
            <p className="text-[11px] text-slate-400 mb-2 leading-relaxed">
              Yıllık ortalama sıcaklık (°C) ve yıllık toplam yağış (mm) değerlerini girin; grafik modalda otomatik çizilir.
            </p>
            <div className="space-y-2">
              {veri.map((v, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    type="number"
                    value={v.yil}
                    onChange={(e) => veriDegistir(i, 'yil', e.target.value)}
                    placeholder="Yıl"
                    className={inputCls('w-24 shrink-0')}
                    aria-label="Yıl"
                  />
                  <input
                    type="number"
                    step="0.1"
                    value={v.sicaklik}
                    onChange={(e) => veriDegistir(i, 'sicaklik', e.target.value)}
                    placeholder="Sıcaklık °C"
                    className={inputCls()}
                    aria-label="Sıcaklık °C"
                  />
                  <input
                    type="number"
                    value={v.yagis}
                    onChange={(e) => veriDegistir(i, 'yagis', e.target.value)}
                    placeholder="Yağış mm"
                    className={inputCls()}
                    aria-label="Yağış mm"
                  />
                  <button
                    type="button"
                    onClick={() => onIklimVeriDegistir(veri.filter((_, j) => j !== i))}
                    title="Yılı kaldır"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-600 hover:bg-loss hover:text-white transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() =>
                onIklimVeriDegistir([
                  ...veri,
                  { yil: new Date().getFullYear(), sicaklik: 0, yagis: 0 },
                ])
              }
              className="mt-2 flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:border-brand hover:text-brand"
            >
              <Plus className="h-3.5 w-3.5" /> Yıl Ekle
            </button>
          </div>
          <p className="text-[11px] text-slate-400">
            Değişiklikler sayfanın altındaki "Kaydet" düğmesiyle kalıcı hale gelir.
          </p>
        </div>
      </div>
    </div>
  );
}

function destekTarihFormat(t: string | null): string {
  if (!t) return '';
  return new Date(t + 'T00:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
}

function DesteklerYonetim() {
  const [destekler, setDestekler] = useState<DbSupport[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [duzenlenen, setDuzenlenen] = useState<DbSupport | 'yeni' | null>(null);

  const yukle = useCallback(async () => {
    setYukleniyor(true);
    const data = await fetchSupports().catch(() => []);
    setDestekler(data);
    setYukleniyor(false);
  }, []);

  useEffect(() => {
    yukle();
  }, [yukle]);

  const sil = async (d: DbSupport) => {
    if (!window.confirm(`"${d.title}" destek kaydı silinecek. Onaylıyor musunuz?`)) return;
    await supabase.from('supports').delete().eq('id', d.id);
    yukle();
  };

  return duzenlenen ? (
    <DestekForm
      mevcut={duzenlenen === 'yeni' ? null : duzenlenen}
      onKaydet={() => {
        setDuzenlenen(null);
        yukle();
      }}
      onIptal={() => setDuzenlenen(null)}
    />
  ) : (
    <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0] bg-navy-900">
        <h2 className="text-sm font-bold uppercase tracking-wide text-white">Devlet Destekleri ve Hibeleri</h2>
        <button
          onClick={() => setDuzenlenen('yeni')}
          className="flex items-center gap-1.5 rounded-md bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-dark"
        >
          <Plus className="h-3.5 w-3.5" /> Yeni Destek
        </button>
      </div>
      {yukleniyor ? (
        <div className="flex justify-center py-12 text-slate-300">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : destekler.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-slate-400">Henüz destek kaydı yok.</p>
      ) : (
        <ul className="divide-y divide-[#E2E8F0]">
          {destekler.map((d) => (
            <li key={d.id} className="flex items-center gap-4 px-5 py-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${d.status === 'Aktif' ? 'bg-green-100 text-gain' : 'bg-orange-100 text-[#D35400]'}`}>
                    {d.status}
                  </span>
                  {d.deadline && (
                    <span className="nums text-[11px] text-slate-400">Son başvuru: {destekTarihFormat(d.deadline)}</span>
                  )}
                </div>
                <p className="text-sm font-bold text-navy-900 leading-snug">{d.title}</p>
                <p className="text-xs text-slate-500 line-clamp-1">{d.description}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => setDuzenlenen(d)}
                  title="Düzenle"
                  className="flex h-9 w-9 items-center justify-center rounded-md bg-slate-100 text-slate-600 hover:bg-navy-900 hover:text-white transition-colors"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => sil(d)}
                  title="Sil"
                  className="flex h-9 w-9 items-center justify-center rounded-md bg-slate-100 text-slate-600 hover:bg-loss hover:text-white transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function DestekForm({
  mevcut, onKaydet, onIptal,
}: {
  mevcut: DbSupport | null;
  onKaydet: () => void;
  onIptal: () => void;
}) {
  const [form, setForm] = useState({
    title: mevcut?.title ?? '',
    description: mevcut?.description ?? '',
    status: mevcut?.status ?? 'Aktif',
    deadline: mevcut?.deadline ?? '',
  });
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);

  const kaydet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setHata('Destek başlığı zorunludur.');
      return;
    }
    setKaydediliyor(true);
    const kayit = {
      title: form.title.trim(),
      description: form.description.trim(),
      status: form.status,
      deadline: form.deadline || null,
    };
    const { error } = mevcut
      ? await supabase.from('supports').update(kayit).eq('id', mevcut.id)
      : await supabase.from('supports').insert(kayit);
    setKaydediliyor(false);
    if (error) {
      console.error('Destek kaydı kaydedilemedi:', error);
      setHata('Kaydedilemedi. Lütfen alanları kontrol edip tekrar deneyin.');
      return;
    }
    onKaydet();
  };

  return (
    <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0] bg-navy-900">
        <h2 className="text-sm font-bold uppercase tracking-wide text-white">
          {mevcut ? 'Destek Kaydını Düzenle' : 'Yeni Destek Kaydı'}
        </h2>
        <button onClick={onIptal} className="p-1.5 rounded hover:bg-white/10">
          <X className="h-5 w-5 text-white" />
        </button>
      </div>
      <form onSubmit={kaydet} className="p-5 lg:p-6 space-y-5">
        {hata && <div className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-loss">{hata}</div>}
        <div>
          <Label className="!text-[11px] !uppercase !tracking-wider !text-navy-900">Başlık *</Label>
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls()} placeholder="Örn: Mazot ve Gübre Desteği" />
        </div>
        <div>
          <Label className="!text-[11px] !uppercase !tracking-wider !text-navy-900">Açıklama</Label>
          <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls()} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label className="!text-[11px] !uppercase !tracking-wider !text-navy-900">Durum</Label>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as 'Aktif' | 'Açık' })} className={inputCls()}>
              <option value="Aktif">Aktif</option>
              <option value="Açık">Açık</option>
            </select>
          </div>
          <div>
            <Label className="!text-[11px] !uppercase !tracking-wider !text-navy-900">Son Başvuru Tarihi</Label>
            <input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} className={inputCls()} />
          </div>
        </div>
        <div className="flex items-center gap-3 border-t border-[#E2E8F0] pt-4">
          <button type="submit" disabled={kaydediliyor} className="flex items-center gap-2 rounded-md bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60">
            {kaydediliyor ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Kaydet
          </button>
          <button type="button" onClick={onIptal} className="text-sm font-medium text-slate-500 hover:text-navy-900">
            Vazgeç
          </button>
        </div>
      </form>
    </div>
  );
}

function TarihlerYonetim() {
  const [tarihler, setTarihler] = useState<DbCriticalDate[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [duzenlenen, setDuzenlenen] = useState<DbCriticalDate | 'yeni' | null>(null);

  const yukle = useCallback(async () => {
    setYukleniyor(true);
    const data = await fetchCriticalDates().catch(() => []);
    setTarihler(data);
    setYukleniyor(false);
  }, []);

  useEffect(() => {
    yukle();
  }, [yukle]);

  const sil = async (k: DbCriticalDate) => {
    if (!window.confirm(`"${k.title}" kritik tarih kaydı silinecek. Onaylıyor musunuz?`)) return;
    await supabase.from('critical_dates').delete().eq('id', k.id);
    yukle();
  };

  return duzenlenen ? (
    <TarihForm
      mevcut={duzenlenen === 'yeni' ? null : duzenlenen}
      onKaydet={() => {
        setDuzenlenen(null);
        yukle();
      }}
      onIptal={() => setDuzenlenen(null)}
    />
  ) : (
    <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0] bg-navy-900">
        <h2 className="text-sm font-bold uppercase tracking-wide text-white">Yaklaşan Kritik Tarihler</h2>
        <button
          onClick={() => setDuzenlenen('yeni')}
          className="flex items-center gap-1.5 rounded-md bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-dark"
        >
          <Plus className="h-3.5 w-3.5" /> Yeni Tarih
        </button>
      </div>
      {yukleniyor ? (
        <div className="flex justify-center py-12 text-slate-300">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : tarihler.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-slate-400">Henüz kritik tarih kaydı yok.</p>
      ) : (
        <ul className="divide-y divide-[#E2E8F0]">
          {tarihler.map((k) => (
            <li key={k.id} className="flex items-center gap-4 px-5 py-4">
              <div className="min-w-0 flex-1">
                <span className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${k.kind === 'risk' ? 'bg-red-100 text-loss' : 'bg-orange-100 text-[#D35400]'}`}>
                  {k.kind === 'risk' ? 'Risk Uyarısı' : 'Son Başvuru'}
                </span>
                <p className="text-sm font-bold text-navy-900 leading-snug mt-1">{k.title}</p>
                <p className="text-xs text-slate-500 line-clamp-1">{k.description}</p>
                {k.due_date && (
                  <p className="nums text-[11px] text-slate-400 mt-0.5">Tarih: {destekTarihFormat(k.due_date)}</p>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => setDuzenlenen(k)}
                  title="Düzenle"
                  className="flex h-9 w-9 items-center justify-center rounded-md bg-slate-100 text-slate-600 hover:bg-navy-900 hover:text-white transition-colors"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => sil(k)}
                  title="Sil"
                  className="flex h-9 w-9 items-center justify-center rounded-md bg-slate-100 text-slate-600 hover:bg-loss hover:text-white transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function TarihForm({
  mevcut, onKaydet, onIptal,
}: {
  mevcut: DbCriticalDate | null;
  onKaydet: () => void;
  onIptal: () => void;
}) {
  const [form, setForm] = useState({
    title: mevcut?.title ?? '',
    description: mevcut?.description ?? '',
    kind: mevcut?.kind ?? 'basvuru',
    due_date: mevcut?.due_date ?? '',
  });
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);

  const kaydet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setHata('Başlık zorunludur.');
      return;
    }
    setKaydediliyor(true);
    const kayit = {
      title: form.title.trim(),
      description: form.description.trim(),
      kind: form.kind,
      due_date: form.due_date || null,
    };
    const { error } = mevcut
      ? await supabase.from('critical_dates').update(kayit).eq('id', mevcut.id)
      : await supabase.from('critical_dates').insert(kayit);
    setKaydediliyor(false);
    if (error) {
      console.error('Kritik tarih kaydedilemedi:', error);
      setHata('Kaydedilemedi. Lütfen alanları kontrol edip tekrar deneyin.');
      return;
    }
    onKaydet();
  };

  return (
    <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0] bg-navy-900">
        <h2 className="text-sm font-bold uppercase tracking-wide text-white">
          {mevcut ? 'Kritik Tarihi Düzenle' : 'Yeni Kritik Tarih'}
        </h2>
        <button onClick={onIptal} className="p-1.5 rounded hover:bg-white/10">
          <X className="h-5 w-5 text-white" />
        </button>
      </div>
      <form onSubmit={kaydet} className="p-5 lg:p-6 space-y-5">
        {hata && <div className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-loss">{hata}</div>}
        <div>
          <Label className="!text-[11px] !uppercase !tracking-wider !text-navy-900">Başlık *</Label>
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls()} placeholder="Örn: Don riski uyarısı: İç Anadolu" />
        </div>
        <div>
          <Label className="!text-[11px] !uppercase !tracking-wider !text-navy-900">Açıklama</Label>
          <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls()} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label className="!text-[11px] !uppercase !tracking-wider !text-navy-900">Tür</Label>
            <select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as 'risk' | 'basvuru' })} className={inputCls()}>
              <option value="basvuru">Son Başvuru</option>
              <option value="risk">Risk Uyarısı</option>
            </select>
          </div>
          <div>
            <Label className="!text-[11px] !uppercase !tracking-wider !text-navy-900">Tarih</Label>
            <input type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} className={inputCls()} />
          </div>
        </div>
        <div className="flex items-center gap-3 border-t border-[#E2E8F0] pt-4">
          <button type="submit" disabled={kaydediliyor} className="flex items-center gap-2 rounded-md bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60">
            {kaydediliyor ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Kaydet
          </button>
          <button type="button" onClick={onIptal} className="text-sm font-medium text-slate-500 hover:text-navy-900">
            Vazgeç
          </button>
        </div>
      </form>
    </div>
  );
}

const BLOK_KONUMLARI: { value: BlokKonumu; label: string }[] = [
  { value: 'haber-ustu', label: 'Haberin Üstü' },
  { value: 'haber-ortasi', label: 'Haberin Ortası' },
  { value: 'haber-sonu', label: 'Haberin Sonu' },
  { value: 'kenar', label: 'Sağ Kenar (Liste Altı)' },
];

function blokBolumEtiketi(filtre: string): string {
  if (!filtre) return 'Tüm Bültenler';
  return bolumAdi(filtre);
}

function blokYayindaMi(b: DbPlacementBlock, simdi = Date.now()): boolean {
  if (!b.active) return false;
  if (b.starts_at && new Date(b.starts_at).getTime() > simdi) return false;
  if (b.ends_at && new Date(b.ends_at).getTime() < simdi) return false;
  return true;
}

function tarihSaatYerelDeger(t: string | null): string {
  if (!t) return '';
  const d = new Date(t);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const YOUTUBE_DESEN = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/;

function youtubeGomUrl(url: string): string {
  const m = url.match(YOUTUBE_DESEN);
  return m ? `https://www.youtube.com/embed/${m[1]}` : url;
}

function BloklarYonetim() {
  const [bloklar, setBloklar] = useState<DbPlacementBlock[]>([]);
  const [sablonlar, setSablonlar] = useState<DbBlockTemplate[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [duzenlenen, setDuzenlenen] = useState<DbPlacementBlock | 'yeni' | null>(null);
  const [onizleme, setOnizleme] = useState(false);

  const yukle = useCallback(async () => {
    setYukleniyor(true);
    const [data, sablonData] = await Promise.all([
      fetchPlacementBlocks().catch(() => []),
      fetchBlockTemplates().catch(() => []),
    ]);
    setBloklar(data);
    setSablonlar(sablonData);
    setYukleniyor(false);
  }, []);

  useEffect(() => {
    yukle();
  }, [yukle]);

  const aktiflikTasi = async (b: DbPlacementBlock) => {
    await supabase.from('placement_blocks').update({ active: !b.active }).eq('id', b.id);
    yukle();
  };

  const sil = async (b: DbPlacementBlock) => {
    if (!window.confirm(`"${b.title || 'İsimsiz blok'}" kalıcı olarak silinecek. Onaylıyor musunuz?`)) return;
    await supabase.from('placement_blocks').delete().eq('id', b.id);
    yukle();
  };

  const sablonSil = async (s: DbBlockTemplate) => {
    if (!window.confirm(`"${s.name}" şablonu silinecek. Onaylıyor musunuz?`)) return;
    await deleteBlockTemplate(s.id);
    yukle();
  };

  const [bastanSablon, setBastanSablon] = useState<DbBlockTemplate | null>(null);

  return duzenlenen ? (
    <BlokForm
      mevcut={duzenlenen === 'yeni' ? null : duzenlenen}
      sablonlar={sablonlar}
      bastanSablon={bastanSablon}
      onSablonKaydet={() => yukle()}
      onKaydet={() => {
        setDuzenlenen(null);
        yukle();
      }}
      onIptal={() => setDuzenlenen(null)}
    />
  ) : (
    <div className="space-y-5">
      {onizleme ? (
        <BlokOnizleme bloklar={bloklar} kapat={() => setOnizleme(false)} />
      ) : (
    <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0] bg-navy-900">
        <div className="flex items-center gap-2">
          <Megaphone className="h-4 w-4 text-brand" />
          <h2 className="text-sm font-bold uppercase tracking-wide text-white">Haber İçi Bloklar</h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setOnizleme(true)}
            className="flex items-center gap-1.5 rounded-md border border-white/30 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/10"
          >
            <FlaskConical className="h-3.5 w-3.5" /> Önizleme
          </button>
          <button
            onClick={() => {
              setBastanSablon(null);
              setDuzenlenen('yeni');
            }}
            className="flex items-center gap-1.5 rounded-md bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-dark"
          >
            <Plus className="h-3.5 w-3.5" /> Yeni Blok
          </button>
        </div>
      </div>
      <p className="px-5 py-3 text-xs text-slate-500 leading-relaxed border-b border-[#E2E8F0] bg-slate-50">
        Görsel veya video blokları haber okuma sayfasında seçtiğiniz konumda görünür.
        Linke yönlendirme adresi girerseniz blok, o adrese tıklanabilir bir kutu gibi davranır.
      </p>
      {yukleniyor ? (
        <div className="flex justify-center py-12 text-slate-300">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : bloklar.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-slate-400">
          Henüz blok yok. "Yeni Blok" ile bir görsel veya video ekleyin.
        </p>
      ) : (
        <ul className="divide-y divide-[#E2E8F0]">
          {bloklar.map((b) => (
            <li key={b.id} className="flex items-center gap-4 px-5 py-4">
              <div className="w-20 h-12 shrink-0 rounded-md overflow-hidden bg-slate-100 flex items-center justify-center">
                {b.kind === 'gorsel' ? (
                  <img src={b.media_url} alt="" className="h-full w-full object-cover" />
                ) : (
                  <Film className="h-5 w-5 text-slate-400" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="rounded px-1.5 py-0.5 text-[10px] font-bold uppercase bg-navy-100 text-navy-800">
                    {b.kind === 'gorsel' ? 'Görsel' : 'Video'}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-brand">
                    {BLOK_KONUMLARI.find((k) => k.value === b.placement)?.label ?? b.placement}
                  </span>
                  <span className="rounded px-1.5 py-0.5 text-[10px] font-bold uppercase bg-slate-100 text-slate-600">
                    {blokBolumEtiketi(b.section_filter)}
                  </span>
                  <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${b.active ? 'bg-green-100 text-gain' : 'bg-slate-100 text-slate-500'}`}>
                    {b.active ? 'Aktif' : 'Kapalı'}
                  </span>
                  {b.active && blokYayindaMi(b) && (b.starts_at || b.ends_at) && (
                    <span className="nums text-[10px] font-semibold text-slate-400">
                      {b.starts_at ? new Date(b.starts_at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }) : '…'}
                      {' – '}
                      {b.ends_at ? new Date(b.ends_at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }) : '…'}
                    </span>
                  )}
                </div>
                <p className="text-sm font-bold text-navy-900 leading-snug truncate">
                  {b.title || 'İsimsiz blok'}
                </p>
                {b.link_url && <p className="text-xs text-slate-400 truncate nums">{b.link_url}</p>}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => aktiflikTasi(b)}
                  title={b.active ? 'Kapat' : 'Aktifleştir'}
                  className={`flex h-9 w-9 items-center justify-center rounded-md transition-colors ${
                    b.active ? 'bg-green-50 text-gain hover:bg-green-100' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                  }`}
                >
                  {b.active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </button>
                <button
                  onClick={() => setDuzenlenen(b)}
                  title="Düzenle"
                  className="flex h-9 w-9 items-center justify-center rounded-md bg-slate-100 text-slate-600 hover:bg-navy-900 hover:text-white transition-colors"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => sil(b)}
                  title="Sil"
                  className="flex h-9 w-9 items-center justify-center rounded-md bg-slate-100 text-slate-600 hover:bg-loss hover:text-white transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
      )}

      {sablonlar.length > 0 && !onizleme && (
        <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-[#E2E8F0] bg-slate-50">
            <Bookmark className="h-4 w-4 text-brand" />
            <h3 className="text-sm font-bold uppercase tracking-wide text-navy-900">Kayıtlı Şablonlar</h3>
            <span className="text-xs text-slate-400">({sablonlar.length})</span>
          </div>
          <ul className="divide-y divide-[#E2E8F0]">
            {sablonlar.map((s) => (
              <li key={s.id} className="flex items-center gap-3 px-5 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-navy-900 truncate">{s.name}</p>
                  <p className="text-xs text-slate-400 truncate">
                    {s.data.kind === 'gorsel' ? 'Görsel' : 'Video'} · {BLOK_KONUMLARI.find((k) => k.value === s.data.placement)?.label ?? s.data.placement} · {blokBolumEtiketi(s.data.section_filter)}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setBastanSablon(s);
                    setDuzenlenen('yeni');
                  }}
                  className="flex items-center gap-1.5 rounded-md bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-700"
                >
                  <Plus className="h-3.5 w-3.5" /> Bu Şablonla Oluştur
                </button>
                <button
                  onClick={() => sablonSil(s)}
                  title="Şablonu sil"
                  className="flex h-8 w-8 items-center justify-center rounded-md text-slate-300 hover:bg-red-50 hover:text-loss transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function BlokOnizleme({ bloklar, kapat }: { bloklar: DbPlacementBlock[]; kapat: () => void }) {
  const [bolum, setBolum] = useState('gundem');
  const [tarih, setTarih] = useState(() => {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  });
  const [simdilik, setSimdilik] = useState<DbPlacementBlock[]>([]);

  useEffect(() => {
    const an = new Date(tarih).getTime();
    const gosterilen = bloklar.filter((b) =>
      blokYayindaMi(b, an) &&
      (!b.section_filter || b.section_filter === bolum),
    );
    setSimdilik(gosterilen);
  }, [bloklar, bolum, tarih]);

  const konumlar: BlokKonumu[] = ['haber-ustu', 'haber-ortasi', 'haber-sonu', 'kenar'];
  const sim = new Date(tarih).toLocaleString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  return (
    <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0] bg-navy-900">
        <div className="flex items-center gap-2">
          <FlaskConical className="h-4 w-4 text-brand" />
          <h2 className="text-sm font-bold uppercase tracking-wide text-white">Blok Önizleme</h2>
        </div>
        <button onClick={kapat} className="p-1.5 rounded hover:bg-white/10">
          <X className="h-5 w-5 text-white" />
        </button>
      </div>
      <div className="p-5 space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label>Bülten (Haber Bölümü)</Label>
            <select value={bolum} onChange={(e) => setBolum(e.target.value)} className={inputCls()}>
              {bolumler.map((b) => (
                <option key={b.value} value={b.value}>{b.label}</option>
              ))}
            </select>
          </div>
          <div>
            <Label>Anlık Zaman</Label>
            <input type="datetime-local" value={tarih} onChange={(e) => setTarih(e.target.value)} className={inputCls()} />
            <p className="text-[11px] text-slate-400 mt-1.5">Blokların bu anda görünür olup olmadığı test edilir.</p>
          </div>
        </div>
        <div className="rounded-md border border-[#E2E8F0] bg-slate-50 px-4 py-3 text-xs text-slate-600">
          <span className="font-semibold">{bolumAdi(bolum)}</span> bölümünde, <span className="nums font-semibold">{sim}</span> itibarıyla{' '}
          <span className="font-bold text-brand">{simdilik.length}</span> blok görünür olur.
        </div>
        {konumlar.map((konum) => {
          const konumdakiler = simdilik.filter((b) => b.placement === konum).sort((a, b) => a.sort_order - b.sort_order);
          return (
            <div key={konum}>
              <div className="flex items-center gap-2 mb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-navy-900">
                  {BLOK_KONUMLARI.find((k) => k.value === konum)?.label}
                </h3>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">{konumdakiler.length}</span>
              </div>
              {konumdakiler.length === 0 ? (
                <p className="text-xs text-slate-400 px-1">Bu konumda görünecek blok yok.</p>
              ) : (
                <ul className="grid gap-3 sm:grid-cols-2">
                  {konumdakiler.map((b) => (
                    <li key={b.id} className="flex items-center gap-3 rounded-md border border-[#E2E8F0] p-2.5">
                      <div className="w-16 h-10 shrink-0 rounded overflow-hidden bg-slate-100 flex items-center justify-center">
                        {b.kind === 'gorsel' ? (
                          <img src={b.media_url} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <Film className="h-4 w-4 text-slate-400" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-navy-900 truncate">{b.title || 'İsimsiz blok'}</p>
                        <p className="text-[11px] text-slate-400 nums">Sıra: {b.sort_order}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function BlokForm({
  mevcut, sablonlar, bastanSablon, onSablonKaydet, onKaydet, onIptal,
}: {
  mevcut: DbPlacementBlock | null;
  sablonlar: DbBlockTemplate[];
  bastanSablon: DbBlockTemplate | null;
  onSablonKaydet: () => void;
  onKaydet: () => void;
  onIptal: () => void;
}) {
  const [form, setForm] = useState<{
    kind: BlokTuru;
    title: string;
    media_url: string;
    link_url: string;
    placement: BlokKonumu;
    section_filter: string;
    sort_order: number;
    active: boolean;
    starts_at: string;
    ends_at: string;
  }>({
    kind: mevcut?.kind ?? 'gorsel',
    title: mevcut?.title ?? '',
    media_url: mevcut?.media_url ?? '',
    link_url: mevcut?.link_url ?? '',
    placement: mevcut?.placement ?? 'haber-ortasi',
    section_filter: mevcut?.section_filter ?? '',
    sort_order: mevcut?.sort_order ?? 0,
    active: mevcut?.active ?? true,
    starts_at: tarihSaatYerelDeger(mevcut?.starts_at ?? null),
    ends_at: tarihSaatYerelDeger(mevcut?.ends_at ?? null),
  });
  const [gorselYukleniyor, setGorselYukleniyor] = useState(false);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);
  const [sablonAdi, setSablonAdi] = useState('');
  const [sablonKaydediliyor, setSablonKaydediliyor] = useState(false);

  useEffect(() => {
    if (!mevcut && bastanSablon) {
      setForm((f) => ({
        ...f,
        kind: bastanSablon.data.kind,
        title: bastanSablon.data.title,
        media_url: bastanSablon.data.media_url,
        link_url: bastanSablon.data.link_url,
        placement: bastanSablon.data.placement,
        section_filter: bastanSablon.data.section_filter,
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sablonYukle = (sablonId: string) => {
    const s = sablonlar.find((x) => x.id === sablonId);
    if (!s) return;
    setForm((f) => ({
      ...f,
      kind: s.data.kind,
      title: s.data.title,
      media_url: s.data.media_url,
      link_url: s.data.link_url,
      placement: s.data.placement,
      section_filter: s.data.section_filter,
    }));
  };

  const gorselYukle = async (file: File) => {
    setGorselYukleniyor(true);
    setHata(null);
    try {
      const url = await uploadNewsImage(file);
      setForm((f) => ({ ...f, media_url: url }));
    } catch (e) {
      if (e instanceof GorselDogrulamaHatasi) {
        setHata(e.message);
      } else {
        console.error('Görsel yükleme hatası:', e);
        setHata('Görsel yüklenemedi. Lütfen tekrar deneyin.');
      }
    } finally {
      setGorselYukleniyor(false);
    }
  };

  const kaydet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.media_url.trim()) {
      setHata(form.kind === 'gorsel' ? 'Görsel yükleyin veya görsel adresi girin.' : 'Video adresi girin.');
      return;
    }
    setKaydediliyor(true);
    const kayit = {
      kind: form.kind,
      title: form.title.trim(),
      media_url: form.media_url.trim(),
      link_url: form.link_url.trim(),
      placement: form.placement,
      section_filter: form.section_filter,
      sort_order: Number(form.sort_order) || 0,
      active: form.active,
      starts_at: form.starts_at ? new Date(form.starts_at).toISOString() : null,
      ends_at: form.ends_at ? new Date(form.ends_at).toISOString() : null,
    };
    const { error } = mevcut
      ? await supabase.from('placement_blocks').update(kayit).eq('id', mevcut.id)
      : await supabase.from('placement_blocks').insert(kayit);
    setKaydediliyor(false);
    if (error) {
      console.error('Blok kaydedilemedi:', error);
      setHata('Blok kaydedilemedi. Lütfen alanları kontrol edip tekrar deneyin.');
      return;
    }
    onKaydet();
  };

  const sablonOlarakKaydet = async () => {
    if (!form.media_url.trim()) {
      setHata('Şablon olarak kaydetmeden önce görsel/video alanını doldurun.');
      return;
    }
    if (!sablonAdi.trim()) return;
    setSablonKaydediliyor(true);
    setHata(null);
    try {
      await saveBlockTemplate(sablonAdi, {
        kind: form.kind,
        title: form.title.trim(),
        media_url: form.media_url.trim(),
        link_url: form.link_url.trim(),
        placement: form.placement,
        section_filter: form.section_filter,
      });
      onSablonKaydet();
      setSablonAdi('');
    } catch {
      setHata('Şablon kaydedilemedi. Lütfen tekrar deneyin.');
    } finally {
      setSablonKaydediliyor(false);
    }
  };

  return (
    <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0] bg-navy-900">
        <h2 className="text-sm font-bold uppercase tracking-wide text-white">
          {mevcut ? 'Bloku Düzenle' : 'Yeni Blok'}
        </h2>
        <button onClick={onIptal} className="p-1.5 rounded hover:bg-white/10">
          <X className="h-5 w-5 text-white" />
        </button>
      </div>
      <form onSubmit={kaydet} className="p-5 lg:p-6 space-y-5">
        {hata && <div className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-loss">{hata}</div>}
        {!mevcut && sablonlar.length > 0 && (
          <div className="rounded-md border border-[#E2E8F0] bg-slate-50 p-4">
            <Label>
              <span className="flex items-center gap-1.5">
                <Bookmark className="h-3.5 w-3.5 text-brand" /> Şablondan Hızlı Doldur
              </span>
            </Label>
            <select
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) sablonYukle(e.target.value);
                e.target.value = '';
              }}
              className={inputCls()}
            >
              <option value="">Şablon seçin (alanlar doldurulur)</option>
              {sablonlar.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
        )}
        <div>
          <Label>Blok Türü</Label>
          <div className="grid grid-cols-2 gap-2">
            {([
              { v: 'gorsel', label: 'Görsel', icon: ImageIcon },
              { v: 'video', label: 'Video', icon: Film },
            ] as const).map((t) => (
              <button
                key={t.v}
                type="button"
                onClick={() => setForm((f) => ({ ...f, kind: t.v, media_url: '' }))}
                className={`flex items-center justify-center gap-2 rounded-md border px-3 py-2.5 text-sm font-semibold transition-colors ${
                  form.kind === t.v
                    ? 'border-brand bg-orange-50 text-brand-dark'
                    : 'border-[#E2E8F0] text-slate-600 hover:border-brand'
                }`}
              >
                <t.icon className="h-4 w-4" /> {t.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <Label>
            {form.kind === 'gorsel' ? 'Görsel' : 'Video Adresi (YouTube linki veya doğrudan video URL’si)'} *
          </Label>
          {form.kind === 'gorsel' ? (
            form.media_url ? (
              <div className="relative rounded-md overflow-hidden border border-[#E2E8F0] aspect-video mb-2 group">
                <img src={form.media_url} alt="" className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, media_url: '' }))}
                  className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-md bg-navy-900/80 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Görseli kaldır"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed border-[#E2E8F0] py-8 cursor-pointer hover:border-brand hover:bg-orange-50/40 transition-colors">
                {gorselYukleniyor ? (
                  <Loader2 className="h-6 w-6 animate-spin text-brand" />
                ) : (
                  <>
                    <ImagePlus className="h-6 w-6 text-slate-400" />
                    <span className="text-xs text-slate-500">Görsel yüklemek için tıklayın</span>
                  </>
                )}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && gorselYukle(e.target.files[0])} />
              </label>
            )
          ) : (
            <input
              value={form.media_url}
              onChange={(e) => setForm((f) => ({ ...f, media_url: e.target.value }))}
              placeholder="https://www.youtube.com/watch?v=..."
              className={inputCls()}
              type="url"
            />
          )}
        </div>
        <div>
          <Label>Başlık / Alt Yazı</Label>
          <input
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            placeholder="Blok altında gösterilecek kısa yazı (isteğe bağlı)"
            className={inputCls()}
            maxLength={200}
          />
        </div>
        <div>
          <Label>Linke Yönlendirme Adresi</Label>
          <input
            value={form.link_url}
            onChange={(e) => setForm((f) => ({ ...f, link_url: e.target.value }))}
            placeholder="https://... (boş bırakırsanız tıklanamaz)"
            className={inputCls()}
            type="url"
          />
          <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">
            Görsel bloklarda bu adres girilirse görselin tamamı tıklanabilir hale gelir.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <Label>Konumu</Label>
            <select
              value={form.placement}
              onChange={(e) => setForm((f) => ({ ...f, placement: e.target.value as BlokKonumu }))}
              className={inputCls()}
            >
              {BLOK_KONUMLARI.map((k) => (
                <option key={k.value} value={k.value}>{k.label}</option>
              ))}
            </select>
          </div>
          <div>
            <Label>Görüneceği Bülten</Label>
            <select
              value={form.section_filter}
              onChange={(e) => setForm((f) => ({ ...f, section_filter: e.target.value }))}
              className={inputCls()}
            >
              <option value="">Tüm bültenler</option>
              {bolumler.map((b) => (
                <option key={b.value} value={b.value}>{b.label}</option>
              ))}
            </select>
          </div>
          <div>
            <Label>Sıra</Label>
            <input
              type="number"
              value={form.sort_order}
              onChange={(e) => setForm((f) => ({ ...f, sort_order: Number(e.target.value) || 0 }))}
              className={inputCls()}
            />
          </div>
        </div>
        <div>
          <Label>Yayın Tarihi Aralığı</Label>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <p className="text-[11px] font-medium text-slate-400 mb-1">Başlangıç</p>
              <input
                type="datetime-local"
                value={form.starts_at}
                onChange={(e) => setForm((f) => ({ ...f, starts_at: e.target.value }))}
                className={inputCls()}
              />
            </div>
            <div>
              <p className="text-[11px] font-medium text-slate-400 mb-1">Bitiş</p>
              <input
                type="datetime-local"
                value={form.ends_at}
                onChange={(e) => setForm((f) => ({ ...f, ends_at: e.target.value }))}
                className={inputCls()}
              />
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">
            Boş bırakılırsa sınır uygulanmaz: başlangıç boş = hemen başlar, bitiş boş = süresiz.
            Tarih aralığı dışında kalan blok, aktif olsa bile sitede görünmez.
          </p>
        </div>
        <div>
          <Label>Durum</Label>
          <button
            type="button"
            onClick={() => setForm((f) => ({ ...f, active: !f.active }))}
            className={`flex w-full items-center justify-center gap-2 rounded-md border px-3 py-2.5 text-sm font-semibold transition-colors ${
              form.active
                ? 'border-green-300 bg-green-50 text-gain'
                : 'border-[#E2E8F0] text-slate-600 hover:border-brand'
            }`}
          >
            {form.active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            {form.active ? 'Aktif (sitede görünür)' : 'Kapalı (gizli)'}
          </button>
        </div>
        {!mevcut && form.media_url.trim() && (
          <div className="rounded-md border border-[#E2E8F0] bg-slate-50 p-4">
            <Label>
              <span className="flex items-center gap-1.5">
                <Bookmark className="h-3.5 w-3.5 text-brand" /> Bu Ayarları Şablon Olarak Kaydet
              </span>
            </Label>
            <div className="flex gap-2">
              <input
                value={sablonAdi}
                onChange={(e) => setSablonAdi(e.target.value)}
                placeholder="Şablon adı (örn: Bülten üstü banner)"
                className={inputCls()}
                maxLength={100}
              />
              <button
                type="button"
                onClick={sablonOlarakKaydet}
                disabled={sablonKaydediliyor || !sablonAdi.trim()}
                className="flex shrink-0 items-center gap-1.5 rounded-md bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-700 disabled:opacity-50"
              >
                {sablonKaydediliyor ? <Loader2 className="h-4 w-4 animate-spin" /> : <Bookmark className="h-4 w-4" />}
                Şablon Kaydet
              </button>
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">
              Blok türü, görsel/video, başlık, konum ve bülten seçimi kaydedilir; tarih aralığı şablona dahil edilmez.
            </p>
          </div>
        )}
        <div className="flex items-center gap-3 border-t border-[#E2E8F0] pt-4">
          <button type="submit" disabled={kaydediliyor} className="flex items-center gap-2 rounded-md bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60">
            {kaydediliyor ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Kaydet
          </button>
          <button type="button" onClick={onIptal} className="text-sm font-medium text-slate-500 hover:text-navy-900">
            Vazgeç
          </button>
        </div>
      </form>
    </div>
  );
}
