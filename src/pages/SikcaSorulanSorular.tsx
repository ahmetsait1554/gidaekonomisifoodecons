import { useEffect } from 'react';
import { HelpCircle, ChevronDown } from 'lucide-react';
import { PageHero } from '@/components/PageHero';
const SSS = [
  {
    s: 'FoodEcon(GıdaEkonomisi) hangi konularda yayın yapar?',
    a: 'Küresel gıda tedarik zinciri, tarım piyasaları, emtia fiyatları (tahıl, yağlı tohumlar, süt ve et ürünleri, şeker, lifli ürünler), iklim krizinin gıda üretimine etkileri, tarım destekleri ve kırsal kalkınma politikaları başlıca yayın alanlarımızdır. Türkiye piyasalarını GıdaEkonomisi markamızla izlersiniz.',
  },
  {
    s: 'Haberleriniz ve fiyat verileriniz hangi kaynaklara dayanır?',
    a: 'Birincil kaynaklarımız ticaret borsalarının resmî bültenleri, TÜİK ve uluslararası istatistik kurumlarının verileri, FAO ve benzeri çok taraflı kuruluşların endeksleri ile bakanlık duyurularıdır. Her veri tablosunda ve haberde kaynağı açıkça belirtiriz; borsa bültenlerimiz günlük olarak, doğrudan borsa kayıtlarından alınır.',
  },
  {
    s: 'Fiyat verileri her gün ne zaman güncellenir?',
    a: 'Borsa bültenleri kaynak borsalar tarafından gün içinde yayımlandıkça sistemimiz fiyatları otomatik olarak günceller. Bir veri güncellemesi yapıldığında sayfada son güncelleme saatini görebilirsiniz. Hafta sonu ve resmî tatillerde borsalar işlem yapmadığı için fiyatlar son işlem gününü gösterir.',
  },
  {
    s: 'Ücretsiz bülteninize nasıl abone olunur?',
    a: 'Sitemizin her sayfasındaki bülten formuna e-posta adresinizi yazmanız yeterlidir. Bültenimiz tamamen ücretsizdir; her sabah küresel gıda ekonomisinin öne çıkan başlıkları ve piyasa verilerini e-postanıza ulaştırır. Dilediğiniz zaman tek tıkla çıkabilirsiniz; e-posta adresiniz üçüncü taraflarla asla paylaşılmaz.',
  },
  {
    s: 'Kurumsal veri ve analiz iş birlikleri nasıl yapılır?',
    a: 'Gıda sanayicileri, kooperatifler, finans kuruluşları ve kamu kurumları için özel veri akışları, sektör raporları ve eğitim içerikleri üretiyoruz. Kurumsal iş birliği talepleri için iletişim bilgilerimizden bize ulaşabilirsiniz; talebinizi bir uzman ekibimiz en kısa sürede değerlendirir. Kurumsal iş birlikleri yayın çizgimizi etkilemez; bu ayrım yayın ilkelerimizde güvence altındadır.',
  },
  {
    s: 'Çok dilli yayın politikanız nedir?',
    a: 'GıdaEkonomisi küresel bir haber ağı standartındadır; temel içeriklerimiz Türkçe olarak sunulur. Türkiye deki yayınımızda GıdaEkonomisi markası altında Türkçe yapılır. Tüm dünyadan gelen verileri, aynı doğruluk ve aynı bağımsızlık standardı geçerlidir; dil yalnızca sunum farkıdır, içerik farkı değildir.',
  },
  {
    s: 'Çiftçi ve üreticilere yönelik özel içerikleriniz var mı?',
    a: 'Evet. Tarım takvimimiz ekim, hasat ve başvuru tarihlerini, destek programları rehberimizse çiftçilerin yararlanabileceği güncel destekleri derler. Borsa bültenlerindeki ürün bazlı fiyat aralıkları, üreticilerin satış zamanlaması kararlarında şeffaf bir referans noktası olarak tasarlandı.',
  },
  {
    s: 'Haberinizde hata bulursam nasıl bildirebilirim?',
    a: 'Doğruluğuna güvendiğimiz her haberi, okuyucularımızın denetimine de açıyoruz. Yanlış veya eksik gördüğünüz bir bilgiyi iletişim kanallarımızdan bildirebilirsiniz. Bildiriminiz editör ekibimizce incelenir; düzeltme gerekiyorsa en kısa sürede ve açık biçimde yapılır.',
  },
];

function SssSatir({ s, a, acik }: { s: string; a: string; acik: boolean }) {
  return (
    <div className="border-b border-[#E2E8F0] last:border-b-0">
      <details open={acik} className="group">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 hover:bg-slate-50 transition-colors">
          <span className="text-[13px] lg:text-sm font-semibold text-navy-900 leading-snug">{s}</span>
          <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 group-open:rotate-180 transition-transform" />
        </summary>
        <p className="px-5 pb-5 text-[13px] text-slate-600 leading-relaxed">{a}</p>
      </details>
    </div>
  );
}

export default function SikcaSorulanSorular() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="page-enter mx-auto max-w-5xl px-4 sm:px-6 py-8">
      <PageHero
        label="Sıkça Sorulan Sorular"
        title="En çok merak edilenler"
        aciklama="Okuyucularımızın, çiftçilerimizin ve kurumsal iş ortaklarımızın en sık sorduğu sorular."
        icon={HelpCircle}
      />
      <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
        {SSS.map((soru, i) => (
          <SssSatir key={i} s={soru.s} a={soru.a} acik={i === 0} />
        ))}
      </div>
    </div>
  );
}
