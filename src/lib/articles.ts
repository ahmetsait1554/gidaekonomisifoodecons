import { Article } from './article';

export const newsDetail: Article = {
  id: 'haber-1',
  title: 'Küresel Buğday Arzında Daralma: Tahıl Piyasaları Yeni Dengede',
  lede: 'Ana üretici ülkelerdeki kuraklık koşulları ve ihracat kısıtlamaları, dünya buğday arzını iki yılı aşkın sürenin en sıkı seviyesine taşıdı. Piyasalar, stok/yaklaşım oranının tarihsel ortalamanın altına indiği yeni bir döneme giriyor.',
  category: 'Tahıl Piyasaları',
  date: '17 Kasım 2026, 09:30',
  author: 'Mert Aydın',
  authorTitle: 'Kıdemli Emtia Analisti',
  readMinutes: 8,
  image: '/hero-hasat.webp',
  quote: {
    text: 'Dünya buğday stoklarının altı yıllık dipte seyretmesi, tek bir üretici bölgedeki aksaklığın bile fiyatları hızla yukarı kanıtlayabileceği anlamına geliyor.',
    source: 'FoodEcon Analiz Ekibi',
  },
  chart: [
    { label: 'Oca', value: 322 },
    { label: 'Şub', value: 318 },
    { label: 'Mar', value: 326 },
    { label: 'Nis', value: 331 },
    { label: 'May', value: 329 },
    { label: 'Haz', value: 335 },
    { label: 'Tem', value: 338 },
    { label: 'Ağu', value: 342 },
    { label: 'Eyl', value: 346 },
    { label: 'Eki', value: 349 },
    { label: 'Kas', value: 350.25 },
  ],
  body: [
    {
      heading: 'Arz görünümü sıkılaşıyor',
      paragraphs: [
        'Kuzey Yarımküre hasat sezonunun kapanmasıyla birlikte, dünya buğday üretim projeksiyonu sezon başındaki tahminlerin altında kaldı. Rusya Federasyonu\'ndaki verim kaybı ve Birleşik Devletler\'in ova bölgelerindeki kuraklık, toplam arz dengesini daraltan başlıca kalemler oldu.',
        'Uluslararası Tahıl Konseyi\'nin güncel raporu, dünya son stoklarının kullanım oranının yüzde 34,2 seviyesine gerilediğini gösteriyor. Bu oran, on yıllık ortalamanın belirgin biçimde altında kalıyor ve fiyatların arz şoklarına karşı daha duyarlı olmasına yol açıyor.',
      ],
    },
    {
      heading: 'Talep tarafında rekabet kızışıyor',
      paragraphs: [
        'Asya ve Kuzey Afrika\'daki temel tüketici ülkeler, alım programlarını öne çekerek stok güvenliğini önceliklendirdi. Mısır ve Endonezya\'nın ihalelarda rekabetçi davranması, spot yüklemelere prim getirdi.',
        'Ticarî un ihracatçıları arasında ham madde temebünde yaşanan sıkışma, marj baskısını artırdı. Türkiye\'nin un ihracatındaki avantajı, makul buğday temini sağlandığı ölçüde sürdürülebilir görünüyor.',
      ],
    },
    {
      heading: 'Piyasalarda fiyatlandırma: Volatilite yükselirken',
      paragraphs: [
        'CBOT buğday kontratlarında ancak ifade edilen volatilite, seçenek piyasalarında da yansımasını buldu. At-the-money vadelilerin implied volatilitesi son üç ayın en yüksek seviyesinde işlem görüyor.',
        'Analistler, kış ekim alanlarındaki gelişmenin önümüzdeki çeyrekte fiyat patikasını belirleyeceği görüşünde. Kurak koşulların ekim öncesi dönemde sürmesi halinde, 2027 mahsul sezonu kontratlarında ek prim beklentisi bulunuyor.',
      ],
    },
  ],
};

export interface ExpertArticle {
  id: string;
  title: string;
  lede: string;
  author: string;
  authorTitle: string;
  date: string;
  readMinutes: number;
  image: string;
  sections: { heading: string; paragraphs: string[] }[];
}

export const expertArticle: ExpertArticle = {
  id: 'uzman-1',
  title: 'Küresel Gıda Tedarik Zincirlerinde Kırılganlık ve Risk Analizi',
  lede: 'Gıda emtiasının küresel üretim haritası, tüketimin aksine çok daha dar bir coğrafyaya yoğunlaşıyor. Bu derleme raporu, tedarik zincirindeki yapısal kırılganlıkları jeopolitik risk, iklim ve lojistik eksenlerinde inceliyor.',
  author: 'Dr. Elif Kaya',
  authorTitle: 'Baş Emtia Stratejisti',
  date: '17 Kasım 2026',
  readMinutes: 14,
  image: '/global-ticaret.webp',
  sections: [
    {
      heading: 'Yönetici Özeti',
      paragraphs: [
        'Dünya gıda dış ticaretinin yarıya yakın kısmı, yalnızca beş ihraç ülkesinden geçiyor. Bu yoğunlaşma, üretim bölgelerindeki herhangi bir aksaklığın küresel fiyatlara yansıma hızını artıran temel yapısal faktör olarak öne çıkıyor.',
        'Raporumuz, üç kritik kırılganlık alanını ele alıyor: tahıl koridorlarının coğrafi darlığı, gübre hammaddelerindeki dışa bağımlılık ve iklim kaynaklı verim volatilitesinin artışı. Her bir alan, önümüzdeki üç sezonda fiyat patikasını doğrudan etkileyecek.',
      ],
    },
    {
      heading: 'Koridor Ekonomisi: Karadeniz ve Panamá',
      paragraphs: [
        'Karadeniz tahıl koridoru, dünya buğday ihracatının yaklaşık dörtte birini taşıyor. Koridor üzerindeki jeopolitik gerilim, navlun sigortası primlerini ve sevkiyat takvimlerini doğrudan etkiliyor. Alternatif hatların kapasite sınırları, stok maliyetini yükselten temel etken.',
        'Panamá Kanalı\'ndaki su seviyesi kısıtları, Güney Amerika \'dan Asya \'ya giden gıda yüklerinin rota maliyetini artırdı. Kısa vadeli çözüm olarak demir yolu ve kara yolu aktarma hatları değerlendiriliyor; ancak maliyet avantajı sınırlı kalıyor.',
      ],
    },
    {
      heading: 'Gübre ve Girdi Bağımlılığı',
      paragraphs: [
        'Azotlu gübre üretimi, doğalgaza duyulan yoğun bağımlılık nedeniyle enerji fiyatlarının doğrudan etkisinde. Potas arzında ise birkaç ülkenin pazar payı, fiyat oluşumunu yapısal olarak dar bir kapıya sıkıştırıyor.',
        'Girdi maliyetlerindeki her yüzde 10 artış, ortalama bir tahıl üreticisinin brüt marjında yaklaşık yüzde 3,5 ile 4 arasında bir daralma yaratıyor. Bu, nihai gıda enflasyonuna geçişte ikinci tur etkisinin temel taşı.',
      ],
    },
    {
      heading: 'İklim Volatilitesi ve Verim Riski',
      paragraphs: [
        'El Niño ve La Niña desenlerindeki artan genlik, mahsul verimlerinde yıllar arası dalgalanmayı güçlendiriyor. Asya pirinç üretimi ve Güney Amerika soya üretimi bu desenlerin en hassas olduğu alanlar.',
        'Uzun vadeli modelleme, ılıman kuşakta verim kaybı riskinin 2030\'lara kadar artarak sürmesini, toleranslı tohum çeşitlerinin ve sulama altyapısı yatırımlarının ise riskin bir kısmını emdiğini gösteriyor.',
      ],
    },
  ],
};
