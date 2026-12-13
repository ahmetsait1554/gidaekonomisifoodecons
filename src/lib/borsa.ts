export interface BorsaKayit {
  id: string;
  il: string;
  borsa: string;
  urunAdi: string;
  urunGrubu: string;
  satisSekli: string;
  ortalama: number | null;
  enDusuk: number | null;
  enYuksek: number | null;
  birim: string;
  miktar: number | null;
  miktarBirimi: string;
  islemSayisi: number | null;
  degisimYuzde: number | null;
  tarih: string;
}

export interface BorsaVeri {
  kayitlar: BorsaKayit[];
  sonGuncelleme: Date | null;
  basariliIlceler: string[];
  basarisizIller: string[];
  karsilastirmaTarihi: string | null;
}

interface BorsaKaynak {
  il: string;
  url: string;
}

const KAYNAKLAR: BorsaKaynak[] = [
  { il: 'Konya', url: 'https://raw.githubusercontent.com/jetoyuncu15-ops/tarim-verileri/main/konya_borsa.json' },
  { il: 'Antalya', url: 'https://raw.githubusercontent.com/jetoyuncu15-ops/tarim-verileri/main/borsalar/antalya_borsa.json' },
  { il: 'Samsun', url: 'https://raw.githubusercontent.com/jetoyuncu15-ops/tarim-verileri/main/borsalar/samsun_borsa.json' },
  { il: 'Bursa', url: 'https://raw.githubusercontent.com/jetoyuncu15-ops/tarim-verileri/main/borsalar/bursa_borsa.json' },
  { il: 'Adana', url: 'https://raw.githubusercontent.com/jetoyuncu15-ops/tarim-verileri/main/borsalar/adana_borsa.json' },
  { il: 'Şanlıurfa', url: 'https://raw.githubusercontent.com/jetoyuncu15-ops/tarim-verileri/main/borsalar/sanliurfa_borsa.json' },
  { il: 'Edirne', url: 'https://raw.githubusercontent.com/jetoyuncu15-ops/tarim-verileri/main/borsalar/edirne_borsa.json' },
];

const IL_SLUG: Record<string, string> = {
  Konya: 'konya',
  Antalya: 'antalya',
  Samsun: 'samsun',
  Bursa: 'bursa',
  Adana: 'adana',
  'Şanlıurfa': 'sanliurfa',
  Edirne: 'edirne',
};

const ARSIV_LISTE_URL =
  'https://api.github.com/repos/jetoyuncu15-ops/tarim-verileri/contents/borsalar/arsiv';

const CACHE_SURESI_MS = 10 * 60 * 1000;

let kayitlarindex = 0;
let cache: { veri: BorsaVeri; zaman: number } | null = null;
let devamIstegi: Promise<BorsaVeri> | null = null;

const sayiyaCevir = (v: unknown): number | null => {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string') {
    const temiz = v.replace(/\s|TL|₺/gi, '').trim();
    if (!temiz) return null;
    // Türkçe biçim: 14.600,50 → nokta binlik, virgül ondalık
    if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(temiz)) {
      const n = parseFloat(temiz.replace(/\./g, '').replace(',', '.'));
      if (Number.isFinite(n)) return n;
    }
    // US biçimi: 14,600 veya 14,600.50 → virgül binlik
    if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(temiz)) {
      const n = parseFloat(temiz.replace(/,/g, ''));
      if (Number.isFinite(n)) return n;
    }
    const n = parseFloat(temiz.replace(',', '.').replace(/[^\d.\-]/g, ''));
    if (Number.isFinite(n)) return n;
  }
  return null;
};

const metin = (v: unknown, fallback = '-'): string =>
  typeof v === 'string' && v.trim() ? v.trim() : fallback;

// Samsun dosyası depoda henüz yok (404) — tek URL isteği düzgünce başarısız olmalı, diğerlerini etkilememeli.

function tarihCikar(kayit: Record<string, unknown>): string {
  const dizi = kayit.tarih;
  if (Array.isArray(dizi) && dizi.length > 0) return metin(dizi[0]);
  const iso = kayit.bulten_tarihi_iso;
  if (typeof iso === 'string' && iso.trim()) return iso.trim();
  return metin(kayit.tarih);
}

function kayitlariCikar(json: unknown): Record<string, unknown>[] {
  if (Array.isArray(json)) return json as Record<string, unknown>[];
  if (json && typeof json === 'object') {
    const obj = json as Record<string, unknown>;
    for (const anahtar of ['items', 'data', 'fiyatlar', 'urunler', 'records', 'rows', 'results']) {
      const aday = obj[anahtar];
      if (Array.isArray(aday)) return aday as Record<string, unknown>[];
    }
  }
  return [];
}

const normalizeBirim = (b: string): string => {
  const temiz = b.trim().toLowerCase();
  if (temiz === 'kğ' || temiz === 'kg') return 'TL/kg';
  if (temiz === 'tl/kg') return 'TL/kg';
  if (temiz === 'ton') return 'TL/ton';
  if (temiz === 'adet') return 'TL/adet';
  return b.trim();
};

function normalizeEt(kayit: Record<string, unknown>, il: string): BorsaKayit | null {
  const urunAdi = metin(kayit.urun_adi ?? kayit.urun ?? kayit.product ?? kayit.name ?? kayit.title);
  if (!urunAdi || urunAdi === 'Ürün Adı' || urunAdi === '-') return null;

  const ortalama = sayiyaCevir(kayit.ortalama_fiyat_tl ?? kayit.ortalama_fiyat ?? kayit.ortalama ?? kayit.avg_price);
  const enDusuk = sayiyaCevir(kayit.en_dusuk_fiyat_tl ?? kayit.en_dusuk_fiyat ?? kayit.min_deger ?? kayit.min_price ?? kayit.en_dusuk);
  const enYuksek = sayiyaCevir(kayit.en_yuksek_fiyat_tl ?? kayit.en_yuksek_fiyat ?? kayit.max_deger ?? kayit.max_price ?? kayit.en_yuksek);

  const fiyatYok = (ortalama ?? enYuksek ?? enDusuk) === null || (ortalama ?? enDusuk ?? enYuksek) === 0;
  if (fiyatYok) return null;

  const miktar =
    sayiyaCevir(kayit.toplam_miktar_kg ?? kayit.miktar_kg ?? kayit.miktar ?? kayit.volume) ?? null;
  const islemSayisi =
    sayiyaCevir(kayit.islem_sayisi ?? kayit.muamele_sayisi ?? kayit.islem_adedi ?? kayit.yanit_sayisi ?? kayit.trade_count) ?? null;

  const degisim = sayiyaCevir(kayit.degisim_yuzdesi ?? kayit.degisim ?? kayit.change_pct ?? kayit.change);

  const anaGrup = metin(kayit.ana_grup ?? kayit.kategori ?? kayit.group ?? '');
  const urunGrubu = metin(kayit.urun_grubu ?? kayit.urun_sinifi ?? kayit.subgroup ?? '', anaGrup);
  const birimHam = metin(kayit.birim ?? kayit.unit ?? '', '').toLowerCase();
  const birim = birimHam ? normalizeBirim(birimHam) : 'TL/kg';

  return {
    id: `${il}-${urunAdi}-${metin(kayit.satis_sekli)}-${kayitlarindex++}`,
    il,
    borsa: metin(kayit.borsa, `${il} Ticaret Borsası`),
    urunAdi,
    urunGrubu: urunGrubu === '-' ? 'Diğer' : urunGrubu,
    satisSekli: metin(kayit.satis_sekli),
    ortalama,
    enDusuk,
    enYuksek,
    birim,
    miktar,
    miktarBirimi: birimHam.includes('ton') ? 'ton' : 'kg',
    islemSayisi,
    degisimYuzde: degisim,
    tarih: tarihCikar(kayit),
  };
}

async function tekKaynakCek(kaynak: BorsaKaynak): Promise<BorsaKayit[]> {
  try {
    const res = await fetch(kaynak.url, { cache: 'no-store' });
    if (!res.ok) return [];
    const json = await res.json();
    return kayitlariCikar(json)
      .map((k) => normalizeEt(k, kaynak.il))
      .filter((k): k is BorsaKayit => k !== null);
  } catch {
    return [];
  }
}

interface ArsivDosya { name: string; il: string; tarih: string; }

async function arsivDosyalariCek(): Promise<ArsivDosya[]> {
  try {
    const res = await fetch(ARSIV_LISTE_URL, { cache: 'no-store' });
    if (!res.ok) return [];
    const liste = (await res.json()) as { name?: string }[];
    if (!Array.isArray(liste)) return [];
    const dosyalar: ArsivDosya[] = [];
    for (const o of liste) {
      const m = typeof o.name === 'string' && o.name.match(/^(\w+)_borsa_(\d{4}-\d{2}-\d{2})\.json$/);
      if (!m) continue;
      const il = Object.entries(IL_SLUG).find(([, slug]) => slug === m[1])?.[0];
      if (il) dosyalar.push({ name: o.name as string, il, tarih: m[2] as string });
    }
    return dosyalar;
  } catch {
    return [];
  }
}

function eskiKayitEsi(k: BorsaKayit): string {
  return `${k.il}|${k.urunAdi.toLocaleLowerCase('tr')}|${k.satisSekli}`;
}

function degisimHesapla(
  kayitlar: BorsaKayit[],
  arsivKayitlari: BorsaKayit[],
): number {
  const eski = new Map<string, number>();
  for (const e of arsivKayitlari) {
    const fiyat = e.ortalama ?? (e.enDusuk != null && e.enYuksek != null ? (e.enDusuk + e.enYuksek) / 2 : e.enYuksek ?? e.enDusuk);
    if (fiyat != null) eski.set(eskiKayitEsi(e), fiyat);
  }
  let sayi = 0;
  for (const k of kayitlar) {
    const eskiFiyat = eski.get(eskiKayitEsi(k));
    const yeniFiyat = k.ortalama ?? (k.enDusuk != null && k.enYuksek != null ? (k.enDusuk + k.enYuksek) / 2 : k.enYuksek ?? k.enDusuk);
    if (eskiFiyat != null && yeniFiyat != null && eskiFiyat > 0) {
      k.degisimYuzde = ((yeniFiyat - eskiFiyat) / eskiFiyat) * 100;
      sayi++;
    }
  }
  return sayi;
}

async function oncekiGunFiyatlari(): Promise<{ kayitlar: BorsaKayit[]; tarih: string | null }> {
  const dosyalar = await arsivDosyalariCek();
  if (dosyalar.length === 0) return { kayitlar: [], tarih: null };

  const ilBasiYeni = new Map<string, string>();
  for (const d of dosyalar) {
    const mevcut = ilBasiYeni.get(d.il);
    if (!mevcut || d.tarih > mevcut) ilBasiYeni.set(d.il, d.tarih);
  }

  const secilen = [...ilBasiYeni.entries()].map(([il, tarih]) => {
    const d = dosyalar.find((x) => x.il === il && x.tarih === tarih)!;
    return { il, tarih, name: d.name };
  });

  const sonuclar = await Promise.allSettled(
    secilen.map(async (s) => {
      const res = await fetch(
        `https://raw.githubusercontent.com/jetoyuncu15-ops/tarim-verileri/main/borsalar/arsiv/${s.name}`,
        { cache: 'no-store' },
      );
      if (!res.ok) return [];
      const json = await res.json();
      return kayitlariCikar(json)
        .map((k) => normalizeEt(k, s.il))
        .filter((k): k is BorsaKayit => k !== null);
    }),
  );

  const kayitlar = sonuclar.flatMap((s) => (s.status === 'fulfilled' ? s.value : []));
  const tarihler = secilen.map((s) => s.tarih);
  const enYeni = tarihler.length ? tarihler.reduce((a, b) => (a > b ? a : b)) : null;
  return { kayitlar, tarih: enYeni };
}

export interface BorsaTickerOge {
  anahtar: string;
  ad: string;
  fiyat: number;
  birim: string;
  il: string;
  degisim: number | null;
}

interface TickerEslesme {
  anahtar: string;
  ad: string;
  kelimeler: string[];
  haric?: string[];
  birimOverride?: string;
}

const TICKER_ESLESME: TickerEslesme[] = [
  { anahtar: 'bugday', ad: 'Buğday', kelimeler: ['buğday'], haric: ['yemlik', 'makarnalık', 'cbot', 'mgex'] },
  { anahtar: 'arpa', ad: 'Arpa', kelimeler: ['arpa'], haric: ['grup', 'derece'] },
  { anahtar: 'misir', ad: 'Mısır', kelimeler: ['mısır'], haric: ['slajı', 'taze', 'cbot', 'özü'] },
  { anahtar: 'soya', ad: 'Soya', kelimeler: ['soya', 'fasulyesi'], haric: ['cbot', 'yağı'] },
  { anahtar: 'sut', ad: 'Süt', kelimeler: ['süt'], haric: ['kuzusu', 'dana', 'kuzu'], birimOverride: 'TL/lt' },
  { anahtar: 'seker', ad: 'Şeker', kelimeler: ['şeker'], haric: ['pancar'] },
  { anahtar: 'aycicegi', ad: 'Ayçiçeği', kelimeler: ['ayçiçeği'], haric: ['yağı', 'çiğit'] },
  { anahtar: 'dana-karkas', ad: 'Dana Karkas', kelimeler: ['dana', 'karkas'] },
  { anahtar: 'kuzu-karkas', ad: 'Kuzu Karkas', kelimeler: ['kuzu'], haric: ['canlı', 'damızlık', 'et', 'sütsüz', 'süt'] },
];

export function borsaTickerVerisi(kayitlar: BorsaKayit[]): BorsaTickerOge[] {
  const ogeler: BorsaTickerOge[] = [];
  for (const es of TICKER_ESLESME) {
    const adaylar = kayitlar.filter((k) => {
      // Ticker yalnızca TL/kilo bazlı gerçek borsa kapanışlarını gösterir;
      // adet/ton başı canlı hayvan kayıtları ve dolar bazlı vadeli işlemler hariçtir.
      if (k.birim !== 'TL/kg' && k.birim !== 'TL/ton') return false;
      if (es.anahtar === 'bugday' || es.anahtar === 'arpa' || es.anahtar === 'misir') {
        if (k.birim !== 'TL/kg') return false;
      }
      const ad = k.urunAdi.toLocaleLowerCase('tr');
      if (!es.kelimeler.every((w) => ad.includes(w))) return false;
      if (es.haric?.some((w) => ad.includes(w))) return false;
      return k.ortalama != null || k.enDusuk != null || k.enYuksek != null;
    });
    if (adaylar.length === 0) continue;
    adaylar.sort((a, b) => {
      const ao = a.ortalama != null ? 1 : 0;
      const bo = b.ortalama != null ? 1 : 0;
      if (ao !== bo) return bo - ao;
      return (b.islemSayisi ?? 0) - (a.islemSayisi ?? 0);
    });
    const secilen = adaylar[0];
    const fiyat = secilen.ortalama ?? (secilen.enDusuk != null && secilen.enYuksek != null
      ? (secilen.enDusuk + secilen.enYuksek) / 2
      : secilen.enYuksek ?? secilen.enDusuk);
    if (fiyat == null) continue;
    ogeler.push({
      anahtar: es.anahtar,
      ad: es.ad,
      fiyat,
      birim: es.birimOverride ?? secilen.birim,
      il: secilen.il,
      degisim: secilen.degisimYuzde,
    });
  }
  return ogeler;
}

export async function borsaVerileriniCek(yenile = false): Promise<BorsaVeri> {
  if (!yenile && cache && Date.now() - cache.zaman < CACHE_SURESI_MS) {
    return cache.veri;
  }
  if (devamIstegi) return devamIstegi;

  devamIstegi = (async () => {
    const [sonuclar, onceki] = await Promise.all([
      Promise.allSettled(KAYNAKLAR.map((k) => tekKaynakCek(k))),
      oncekiGunFiyatlari(),
    ]);
    const kayitlar: BorsaKayit[] = [];
    const basariliIlceler: string[] = [];
    const basarisizIller: string[] = [];

    sonuclar.forEach((s, i) => {
      const il = KAYNAKLAR[i].il;
      if (s.status === 'fulfilled' && s.value.length > 0) {
        kayitlar.push(...s.value);
        basariliIlceler.push(il);
      } else {
        basarisizIller.push(il);
      }
    });

    if (onceki.kayitlar.length > 0) {
      degisimHesapla(kayitlar, onceki.kayitlar);
    }

    kayitlar.sort((a, b) => a.urunAdi.localeCompare(b.urunAdi, 'tr'));

    const veri: BorsaVeri = {
      kayitlar,
      sonGuncelleme: kayitlar.length > 0 ? new Date() : null,
      basariliIlceler,
      basarisizIller,
      karsilastirmaTarihi: onceki.tarih,
    };
    cache = { veri, zaman: Date.now() };
    return veri;
  })();

  try {
    return await devamIstegi;
  } finally {
    devamIstegi = null;
  }
}
