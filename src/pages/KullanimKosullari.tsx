import { useEffect } from 'react';
import { ShieldCheck } from 'lucide-react';
import { PageHero } from '@/components/PageHero';

const KOSULLAR = [
  {
    baslik: '1. Hizmetin Kapsamı',
    metin: 'GıdaEkonomisi; küresel gıda ekonomisi, tarım piyasaları ve emtia verilerini haber ve analiz biçiminde sunan bir bülten ve internet içeriğidir. Sitede yer alan tüm metin, veri, grafik ve görseller telif hakkı koruması altındadır; kaynak gösterilmeden çoğaltılamaz, dağıtılamaz veya ticari amaçla kullanılamaz.',
  },
  {
    baslik: '2. Bilgi Niteliği ve Yatırım Danışmanlığı İlişkisi',
    metin: 'Sitede yayımlanan hiçbir içerik yatırım danışmanlığı, hukuki veya mali tavsiye niteliği taşımaz. Fiyat verileri, borsa bültenlerinden ve resmî kurum kayıtlarından derlenir; iletim sürecinde oluşabilecek gecikme, kesinti veya aktarım hatasından Sorumlu Tutulamaz. Yatırım ve üretim kararlarınızı yetkili danışmanlara danışarak almanız gerekir.',
  },
  {
    baslik: '3. Veri Doğruluğu',
    metin: 'Verileri birincil kaynaklardan en güncel hâliyle aktarmaya çalışırız; ancak kaynak borsaların veya kurumların geç yayımlanan, düzeltilen ya da geriye dönük değiştirilen bültenleri nedeniyle verilerde sapma olabilir. Bir veri yanlış saptandığında düzeltme, haberin kendisinde ve görünürlüğü en yüksek biçimde yayımlanır.',
  },
  {
    baslik: '4. Üyelik ve Hesap Güvenliği',
    metin: 'Sitede yorum yapabilmek veya bülten aboneliği gibi işlemler için verdiğiniz e-posta ve kimlik bilgileri, yalnızca ilgili hizmetin sunulması amacıyla işlenir; üçüncü taraflarla paylaşılmaz. Hesabınızın güvenliğini korumak şifrenizin gizliliğinden siz sorumlusunuz; şüpheli bir erişim gördüğünüzde bize bildirmeniz gerekir.',
  },
  {
    baslik: '5. Yorumlar ve Topluluk İçeriği',
    metin: 'Okur yorumları, kişilerin kendi görüşleridir; yayın çizgimizi temsil etmez. Kanuna aykırı, hakaret içeren, ticari reklam niteliği taşıyan veya kişisel veri paylaşan yorumlar önceden bildirim yapılmaksızın kaldırılabilir. Sürekli ihlalde bulunan hesapların yorum yetkisi askıya alınabilir.',
  },
  {
    baslik: '6. Bülten Aboneliği',
    metin: 'Bülten ücretsizdir; abonelikten tek tıkla veya iletişim kanallarımızdan çıkabilirsiniz. Bülten içeriği, sitede yayımlanan haberlerden derlenir; abonelere ek olarak site dışında ayrı bir ücretli hizmet sunulmaz.',
  },
  {
    baslik: '7. Sorumluluğun Sınırı',
    metin: 'Sitenin kesintisiz erişilebilirliği için makul özeni gösteririz; ancak teknik arızalar, bakım çalışmaları veya erişim engelleri nedeniyle oluşabilecek doğrudan veya dolaylı zararlardan sorumlu tutulamaz. Kullanım koşullarında değişiklik yapma hakkımız saklıdır; güncel hâli her zaman bu sayfada yayımlanır.',
  },
];

export default function KullanimKosullari() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="page-enter mx-auto max-w-5xl px-4 sm:px-6 py-8">
      <PageHero
        label="Kullanım Koşulları"
        title="Sitemizi kullanırken geçerli olan kurallar"
        aciklama="Bu koşullar, GıdaEkonomisi sitesini ve bültenini kullanan herkes için geçerlidir. Sitemizi ziyaret ettiğinizde bu koşulları kabul etmiş sayılırsınız."
        icon={ShieldCheck}
      />
      <div className="bg-white rounded-lg border border-[#E2E8F0] p-6 lg:p-8 space-y-6">
        {KOSULLAR.map((k) => (
          <section key={k.baslik}>
            <h2 className="text-sm font-bold text-navy-900 mb-2">{k.baslik}</h2>
            <p className="text-[13px] text-slate-600 leading-relaxed">{k.metin}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
