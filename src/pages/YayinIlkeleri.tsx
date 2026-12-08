import { useEffect } from 'react';
import { Scale } from 'lucide-react';
import { PageHero } from '@/components/PageHero';

const ILKELER = [
  {
    baslik: 'Tarafsızlık',
    metin: 'Haberlerimizi hiçbir siyasi görüş, ticari çıkar veya sermaye grubu yönlendirmaz. Fiyat yükselişi de düşüşü de aynı titizlikle, aynı ölçekte, aynı dilde aktarılır. Herhangi bir sektör temsilcisi, kooperatif veya şirketin bültenlerimiz üzerinde nüfusu vardır; bu nüfus yalnızca yayınlanan veridir.',
  },
  {
    baslik: 'Doğruluk',
    metin: 'Yayınlanan her sayı, en az iki bağımsız resmî veya borsaya dayalı kaynaktan doğrulanır. Hatalı bilgi tespit edildiğinde, hatayı kaynaklandığı yerde ve görünürlüğün en yüksek olduğu biçimde düzeltiriz. Düzeltme geçmişi haber kaydından silinmez.',
  },
  {
    baslik: 'Kaynak Şeffaflığı',
    metin: 'Tüm borsa verileri, üretim tabloları ve fiyat serileri hangi resmî kurum veya borsadan alındıysa okuyucuyla paylaşılır. Kapalı kaynaklara dayanan analizler ya belirgin biçimde etiketlenir ya da yayımlanmaz.',
  },
  {
    baslik: 'Veri Odaklılık',
    metin: 'Bir fiyat ne yükseldiğinde neden sorusunun cevabı veriyledir: işlem miktarı, arz-talep dengesi, hava koşulları, ticaret akışları. Söylentiye, spekülasyona ve duygu tahminine dayanan yorumları yayımlamayız.',
  },
  {
    baslik: 'Kıtalararası Erişilebilirlik',
    metin: 'Gıda güvenliği küresel bir meseledir; habercilik de öyle olmalıdır. İçeriğimiz ulusal olduğu için birden Türkçe dilde, aynı doğruluk standardıyla sunulur. Kladogram markamızın ürünü GıdaEkonomisi ile Türkiye de hizmet vererek okuruna Türkçe hizmet verir.',
  },
  {
    baslik: 'Çıkar Çatışması Bildirimi',
    metin: 'Editörlerimiz sahip oldukları ticari emtia pozisyonlarını, üyeliklerini ve danışmanlık ilişkilerini yönetime bildirmekle yükümlüdür. İlgili haberin kapsamına giren bir çıkar varsa, editör o haberden çekilir ve gerektiğinde bu durum okuyucuya duyurulur.',
  },
];

export default function YayinIlkeleri() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="page-enter mx-auto max-w-5xl px-4 sm:px-6 py-8">
      <PageHero
        label="Yayın İlkelerimiz"
        title="Bağımsız gazetecilik taahhüdümüz"
        aciklama="Editoryal kararlarımızı yönlendiren altı ilke. Bu ilkeler, ticari iş birliklerimizden bağımsızdır ve yayın çizgimizi asla etkilemez."
        icon={Scale}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {ILKELER.map((ilke) => (
          <div key={ilke.baslik} className="bg-white rounded-lg border border-[#E2E8F0] p-5 hover:border-brand/40 transition-colors">
            <h3 className="text-sm font-bold text-navy-900 mb-2.5">{ilke.baslik}</h3>
            <p className="text-[13px] text-slate-600 leading-relaxed">{ilke.metin}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
