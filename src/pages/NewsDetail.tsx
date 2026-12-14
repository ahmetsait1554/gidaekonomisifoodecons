import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Clock, ChevronLeft, Twitter, Facebook, Linkedin, Link2,
  MessageSquare, Quote as QuoteIcon, LineChart as LineChartIcon, Loader2, Trash2, Eye,
  StickyNote,
} from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Sidebar from '@/components/Sidebar';
import { CategoryBadge } from '@/components/shared';
import {
  supabase, DbArticle, DbComment, DbMarketNote, DbPlacementBlock, fetchArticleById, fetchComments, postComment,
  deleteComment, incrementView, bolumAdi, fetchPublished, fetchMarketNotes, fetchActivePlacementBlocks,
} from '@/lib/supabase';
import { useAuth } from '@/lib/AuthContext';
import { useSeo } from '@/lib/useSeo';

const SITE_ADI = 'GıdaEkonomisi';
const SITE_URL = 'https://gidaekonomisi.com';

function haberUrl(id: string): string {
  return `${SITE_URL}/#/haber-okuma/${id}`;
}

function isoTarih(t?: string | null): string | undefined {
  if (!t) return undefined;
  const d = new Date(t);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
}

function newsArticleJsonLd(a: DbArticle): string {
  const sonGuncelleme = isoTarih(a.updated_at) ?? isoTarih(a.published_at) ?? isoTarih(a.created_at);
  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: a.title.slice(0, 110),
    description: a.lede || undefined,
    image: a.image_url ? [a.image_url] : undefined,
    datePublished: isoTarih(a.published_at) ?? isoTarih(a.created_at),
    dateModified: sonGuncelleme,
    inLanguage: 'tr-TR',
    author: { '@type': 'Person', name: a.author },
    publisher: {
      '@type': 'NewsMediaOrganization',
      name: SITE_ADI,
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/favicon.png`,
      },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': haberUrl(a.id) },
  };
  return JSON.stringify(jsonLd);
}

const eksenEtiket = (v: string) => (v.length > 12 ? v.slice(0, 11) + '…' : v);

const PIE_COLORS = ['#E67E22', '#132238', '#16A34A', '#D35400', '#64748b', '#94A3B8', '#F59E0B', '#0EA5E9'];

function yorumZamani(t: string): string {
  return new Date(t).toLocaleString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

const YOUTUBE_DESEN = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/;

function youtubeGomUrl(url: string): string {
  const m = url.match(YOUTUBE_DESEN);
  return m ? `https://www.youtube.com/embed/${m[1]}` : url;
}

function blokYayindaMi(b: DbPlacementBlock, simdi = Date.now()): boolean {
  if (!b.active) return false;
  if (b.starts_at && new Date(b.starts_at).getTime() > simdi) return false;
  if (b.ends_at && new Date(b.ends_at).getTime() < simdi) return false;
  return true;
}

function BlokGovde({ blok }: { blok: DbPlacementBlock }) {
  const icerik = blok.kind === 'video' ? (
    <div className="aspect-video w-full overflow-hidden rounded-lg bg-navy-900">
      <iframe
        src={youtubeGomUrl(blok.media_url)}
        title={blok.title || 'Video'}
        className="h-full w-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        loading="lazy"
      />
    </div>
  ) : (
    <img src={blok.media_url} alt={blok.title || ''} className="w-full rounded-lg object-cover" loading="lazy" />
  );

  const tiklanabilir = blok.kind === 'gorsel' && blok.link_url;
  return (
    <figure className="my-6">
      {tiklanabilir ? (
        <a href={blok.link_url} target="_blank" rel="noopener noreferrer">
          {icerik}
        </a>
      ) : (
        icerik
      )}
      {blok.title && (
        <figcaption className="mt-2 text-xs text-slate-400 text-center">{blok.title}</figcaption>
      )}
    </figure>
  );
}

function HaberBloklari({ konum, bolum }: { konum: 'haber-ustu' | 'haber-ortasi' | 'haber-sonu' | 'kenar'; bolum: string }) {
  const [bloklar, setBloklar] = useState<DbPlacementBlock[]>([]);

  useEffect(() => {
    fetchActivePlacementBlocks()
      .then((bs) => setBloklar(bs.filter((b) => blokYayindaMi(b) && b.placement === konum && (!b.section_filter || b.section_filter === bolum))))
      .catch(() => setBloklar([]));
  }, [konum, bolum]);

  if (bloklar.length === 0) return null;
  return (
    <>
      {bloklar.map((b) => (
        <BlokGovde key={b.id} blok={b} />
      ))}
    </>
  );
}

export default function NewsDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then((s) => setUserId(s.data.session?.user.id ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setUserId(session?.user.id ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);
  const [haber, setHaber] = useState<DbArticle | null>(null);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [bulunamadi, setBulunamadi] = useState(false);

  useEffect(() => {
    if (!id) {
      setBulunamadi(true);
      setYukleniyor(false);
      return;
    }
    setYukleniyor(true);
    fetchArticleById(id)
      .then((a) => {
        if (a) {
          setHaber(a);
          incrementView(a.id);
        } else {
          setBulunamadi(true);
        }
      })
      .catch(() => setBulunamadi(true))
      .finally(() => setYukleniyor(false));
  }, [id]);

  if (yukleniyor) {
    return (
      <div className="flex items-center justify-center min-h-[40vh] text-slate-400">
        <Loader2 className="h-7 w-7 animate-spin" />
      </div>
    );
  }

  if (bulunamadi || !haber) {
    return (
      <div className="page-enter mx-auto max-w-7xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-navy-900 mb-2">Haber bulunamadı</h1>
        <p className="text-sm text-slate-500 mb-6">Aradığınız haber kaldırılmış veya hiç yayımlanmamış olabilir.</p>
        <Link to="/" className="inline-block rounded-md bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark">
          Ana Sayfaya Dön
        </Link>
      </div>
    );
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: newsArticleJsonLd(haber) }} />
      <HaberIcerik haber={haber} editormu={profile?.role === 'editor'} userId={userId} onSil={() => navigate('/')} />
    </>
  );
}

function HaberIcerik({
  haber: a, editormu, userId, onSil,
}: {
  haber: DbArticle;
  editormu: boolean;
  userId: string | null;
  onSil: () => void;
}) {
  const [yorumlar, setYorumlar] = useState<DbComment[]>([]);
  const [yorumYukleniyor, setYorumYukleniyor] = useState(true);
  const [ilgili, setIlgili] = useState<DbArticle[]>([]);
  const [notlar, setNotlar] = useState<DbMarketNote[]>([]);
  const [ad, setAd] = useState('');
  const [mesaj, setMesaj] = useState('');
  const [gonderiliyor, setGonderiliyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);
  const [kopyalandi, setKopyalandi] = useState(false);

  const yorumlariYukle = useCallback(() => {
    fetchComments(a.id)
      .then(setYorumlar)
      .catch(() => {})
      .finally(() => setYorumYukleniyor(false));
  }, [a.id]);

  useEffect(() => {
    yorumlariYukle();
    fetchPublished(a.section)
      .then((hs) => setIlgili(hs.filter((h) => h.id !== a.id).slice(0, 4)))
      .catch(() => setIlgili([]));
    fetchMarketNotes().then((ns) => setNotlar(ns.slice(0, 3))).catch(() => setNotlar([]));
  }, [yorumlariYukle, a.id, a.section]);

  const yorumGonder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mesaj.trim()) return;
    setGonderiliyor(true);
    setHata(null);
    try {
      await postComment(a.id, ad, mesaj);
      setMesaj('');
      yorumlariYukle();
    } catch {
      setHata('Yorumunuz gönderilemedi. Lütfen tekrar deneyin.');
    } finally {
      setGonderiliyor(false);
    }
  };

  const yorumSil = async (cid: string) => {
    try {
      await deleteComment(cid);
      setYorumlar((ys) => ys.filter((y) => y.id !== cid));
    } catch {
      setHata('Yorum silinemedi.');
    }
  };

  const linkKopyala = () => {
    navigator.clipboard.writeText(window.location.href).catch(() => {});
    setKopyalandi(true);
    setTimeout(() => setKopyalandi(false), 2000);
  };

  const buyuk = a.font_size === 'buyuk';
  const paragrafBoyutu = buyuk ? 'text-[17px]' : 'text-[15px]';

  useSeo({
    baslik: `${a.title} | GıdaEkonomisi`,
    aciklama: (a.lede || a.title).slice(0, 155),
    yol: `/haber-okuma/${a.id}`,
  });

  return (
    <div className="page-enter bg-[#F4F6F9]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
        <Link to="/" className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-brand transition-colors mb-6">
          <ChevronLeft className="h-4 w-4" /> Ana Sayfaya Dön
        </Link>

        <div className="grid gap-8 lg:grid-cols-3">
          <article className="lg:col-span-2 min-w-0">
            <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
              <div className="p-6 lg:p-8 pb-0">
                <div className="flex items-center gap-3 mb-4 flex-wrap">
                  <CategoryBadge>{bolumAdi(a.section)}</CategoryBadge>
                  <span className="text-xs text-slate-400">{a.category}</span>
                  <span className="flex items-center gap-1.5 text-xs text-slate-400 nums">
                    <Clock className="h-3.5 w-3.5" /> {a.read_minutes} dk okuma
                  </span>
                  <span className="flex items-center gap-1.5 text-xs text-slate-400 nums">
                    <Eye className="h-3.5 w-3.5" /> {a.views.toLocaleString('tr-TR')} görüntülenme
                  </span>
                </div>
                <h1 className="text-2xl lg:text-4xl font-extrabold text-navy-900 leading-tight">
                  {a.title}
                </h1>
                <div className="flex items-center gap-3 mt-4 pb-6 border-b border-[#E2E8F0]">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy-900 text-white text-sm font-bold">
                    {a.author.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-navy-900">{a.author}</p>
                    <p className="text-xs text-slate-400 nums">
                      {new Date(a.created_at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                  {editormu && (
                    <button
                      onClick={() => {
                        if (window.confirm('Bu haberi kalıcı olarak silmek istediğinize emin misiniz?')) {
                          supabase.from('articles').delete().eq('id', a.id).then(onSil);
                        }
                      }}
                      className="ml-auto flex items-center gap-1.5 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-loss hover:bg-red-100 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Haberi Sil
                    </button>
                  )}
                </div>
              </div>

              <div className="p-6 lg:p-8">
                {a.image_url && (
                  <img src={a.image_url} alt="" className="w-full aspect-[16/8] object-cover rounded-lg mb-6" />
                )}

                {a.lede && (
                  <p className="text-base lg:text-lg text-slate-700 leading-relaxed font-medium border-l-4 border-brand pl-4 mb-8">
                    {a.lede}
                  </p>
                )}

                <HaberBloklari konum="haber-ustu" bolum={a.section} />

                {a.body.map((s, i) => (
                  <section key={i} className="mb-8">
                    {s.heading && (
                      <h2 className="text-xl font-bold text-navy-900 mb-3 flex items-center gap-2">
                        <span className="h-5 w-1 rounded bg-brand" />
                        {s.heading}
                      </h2>
                    )}
                    {s.paragraphs.map((p, j) => (
                      <p key={j} className={`${paragrafBoyutu} text-slate-700 leading-[1.8] mb-4`}>
                        {p}
                      </p>
                    ))}

                    {i === 0 && a.chart && a.chart.length >= 2 && (
                      <div className="bg-slate-50 rounded-lg border border-[#E2E8F0] p-5 my-6">
                        <div className="flex items-center gap-2 mb-4">
                          <LineChartIcon className="h-4 w-4 text-brand" />
                          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">Veri Grafiği</h3>
                        </div>
                        <div className="h-56">
                          <ResponsiveContainer width="100%" height="100%">
                            {(a.chart_type ?? 'alan') === 'alan' ? (
                              <AreaChart data={a.chart}>
                                <defs>
                                  <linearGradient id="haberGrafik" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#E67E22" stopOpacity={0.35} />
                                    <stop offset="100%" stopColor="#E67E22" stopOpacity={0} />
                                  </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                                <XAxis
                                  dataKey="label"
                                  tickFormatter={eksenEtiket}
                                  tick={{ fontSize: 10, fill: '#64748b' }}
                                  angle={-35}
                                  textAnchor="end"
                                  height={70}
                                  interval={0}
                                  axisLine={false}
                                  tickLine={false}
                                />
                                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} domain={['auto', 'auto']} width={45} />
                                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }} />
                                <Area type="monotone" dataKey="value" stroke="#D35400" strokeWidth={2.5} fill="url(#haberGrafik)" />
                              </AreaChart>
                            ) : a.chart_type === 'dikey' ? (
                              <BarChart data={a.chart}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                                <XAxis
                                  dataKey="label"
                                  tickFormatter={eksenEtiket}
                                  tick={{ fontSize: 10, fill: '#64748b' }}
                                  angle={-35}
                                  textAnchor="end"
                                  height={70}
                                  interval={0}
                                  axisLine={false}
                                  tickLine={false}
                                />
                                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} domain={['auto', 'auto']} width={45} />
                                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }} />
                                <Bar dataKey="value" fill="#E67E22" radius={[4, 4, 0, 0]} />
                              </BarChart>
                            ) : a.chart_type === 'yatay' ? (
                              <BarChart data={a.chart} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                                <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                                <YAxis type="category" dataKey="label" width={80} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }} />
                                <Bar dataKey="value" fill="#D35400" radius={[0, 4, 4, 0]} />
                              </BarChart>
                            ) : (
                              <PieChart>
                                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }} />
                                <Pie data={a.chart} dataKey="value" nameKey="label" innerRadius={40} outerRadius={80} paddingAngle={2}>
                                  {a.chart.map((_, i) => (
                                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                                  ))}
                                </Pie>
                              </PieChart>
                            )}
                          </ResponsiveContainer>
                        </div>
                      </div>
                    )}

                    {i === 1 && a.quote?.text && (
                      <blockquote className="relative bg-navy-900 rounded-lg p-6 my-6">
                        <QuoteIcon className="h-8 w-8 text-brand mb-3" />
                        <p className="text-base lg:text-lg text-white leading-relaxed font-medium italic">
                          {a.quote.text}
                        </p>
                        <footer className="mt-3 text-xs font-semibold text-brand uppercase tracking-wider">
                          — {a.quote.source}
                        </footer>
                      </blockquote>
                    )}

                    {i === Math.floor((a.body.length - 1) / 2) && (
                      <HaberBloklari konum="haber-ortasi" bolum={a.section} />
                    )}
                  </section>
                ))}

                <HaberBloklari konum="haber-sonu" bolum={a.section} />

                {/* Paylaşım */}
                <div className="flex items-center gap-2 py-5 border-t border-[#E2E8F0]">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mr-2">Paylaş</span>
                  <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(a.title)}`} target="_blank" rel="noreferrer" className="flex h-9 w-9 items-center justify-center rounded-md bg-slate-100 text-slate-600 hover:bg-brand hover:text-white transition-colors">
                    <Twitter className="h-4 w-4" />
                  </a>
                  <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`} target="_blank" rel="noreferrer" className="flex h-9 w-9 items-center justify-center rounded-md bg-slate-100 text-slate-600 hover:bg-brand hover:text-white transition-colors">
                    <Facebook className="h-4 w-4" />
                  </a>
                  <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`} target="_blank" rel="noreferrer" className="flex h-9 w-9 items-center justify-center rounded-md bg-slate-100 text-slate-600 hover:bg-brand hover:text-white transition-colors">
                    <Linkedin className="h-4 w-4" />
                  </a>
                  <button onClick={linkKopyala} className="flex h-9 items-center gap-1.5 rounded-md bg-slate-100 text-slate-600 px-3 hover:bg-brand hover:text-white transition-colors">
                    <Link2 className="h-4 w-4" />
                    <span className="text-xs font-semibold">{kopyalandi ? 'Kopyalandı' : 'Bağlantı'}</span>
                  </button>
                </div>

                {/* Yorumlar */}
                <section className="mt-4">
                  <h2 className="flex items-center gap-2 text-lg font-bold text-navy-900 mb-5">
                    <MessageSquare className="h-5 w-5 text-brand" />
                    Yorumlar ({yorumlar.length})
                  </h2>
                  <form onSubmit={yorumGonder} className="bg-slate-50 rounded-lg border border-[#E2E8F0] p-5 mb-6 space-y-3">
                    <input
                      value={ad}
                      onChange={(e) => setAd(e.target.value)}
                      maxLength={80}
                      placeholder="Adınız (isteğe bağlı)"
                      className="w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
                    />
                    <textarea
                      rows={3}
                      value={mesaj}
                      onChange={(e) => setMesaj(e.target.value)}
                      maxLength={2000}
                      placeholder="Görüşünüzü yazın..."
                      className="w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
                    />
                    {hata && <p className="text-sm text-loss">{hata}</p>}
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={gonderiliyor || !mesaj.trim()}
                        className="rounded-md bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-700 transition-colors disabled:opacity-60"
                      >
                        {gonderiliyor ? 'Gönderiliyor...' : 'Yorum Gönder'}
                      </button>
                    </div>
                  </form>

                  {yorumYukleniyor ? (
                    <div className="flex justify-center py-6 text-slate-400">
                      <Loader2 className="h-5 w-5 animate-spin" />
                    </div>
                  ) : yorumlar.length === 0 ? (
                    <p className="text-sm text-slate-400 text-center py-4">
                      İlk yorumu siz yapın.
                    </p>
                  ) : (
                    <ul className="space-y-4">
                      {yorumlar.map((y) => (
                        <li key={y.id} className="flex gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-100 text-navy-800 text-xs font-bold">
                            {y.author_name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()}
                          </span>
                          <div className="bg-white rounded-lg border border-[#E2E8F0] px-4 py-3 flex-1">
                            <p className="text-sm font-semibold text-navy-900">
                              {y.author_name}
                              <span className="ml-2 text-xs font-normal text-slate-400 nums">
                                {yorumZamani(y.created_at)}
                              </span>
                              {(editormu || (userId && y.user_id === userId)) && (
                                <button
                                  onClick={() => yorumSil(y.id)}
                                  className="float-right text-slate-300 hover:text-loss transition-colors"
                                  title="Yorumu sil"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              )}
                            </p>
                            <p className="text-sm text-slate-600 mt-1 leading-relaxed whitespace-pre-wrap">{y.content}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>
            </div>
          </article>

          <div className="xl:col-span-3">
            <div className="xl:sticky xl:top-24 space-y-6 max-h-[calc(100vh-7rem)] overflow-y-auto">
              <Sidebar />
              <HaberBloklari konum="kenar" bolum={a.section} />
              {notlar.length > 0 && (
                <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
                  <div className="flex items-center gap-2 px-5 py-4 border-b border-[#E2E8F0]">
                    <StickyNote className="h-4 w-4 text-brand" />
                    <h3 className="text-sm font-bold uppercase tracking-wide text-navy-900">Piyasa Notları</h3>
                  </div>
                  <ul className="divide-y divide-[#E2E8F0]">
                    {notlar.map((n) => (
                      <li key={n.id} className="px-5 py-3 text-[13px] text-slate-700 leading-relaxed flex gap-2">
                        <span className="text-brand font-bold shrink-0">•</span>
                        {n.note}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {ilgili.length > 0 && (
                <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0]">
                    <h3 className="text-sm font-bold uppercase tracking-wide text-navy-900">İlgili Haberler</h3>
                    <Link to="/" className="text-xs font-semibold text-brand hover:text-brand-dark">Tümü</Link>
                  </div>
                  <ul className="divide-y divide-[#E2E8F0]">
                    {ilgili.map((h) => (
                      <li key={h.id}>
                        <Link to={`/haber-okuma/${h.id}`} className="block px-5 py-3.5 hover:bg-slate-50 transition-colors">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-brand">{bolumAdi(h.section)}</span>
                          <p className="text-[13px] font-medium leading-snug text-slate-700 line-clamp-2">{h.title}</p>
                          <p className="nums text-[11px] text-slate-400 mt-0.5">
                            {new Date(h.created_at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}
                          </p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
