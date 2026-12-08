import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Globe2, Target, HelpCircle, ArrowRight, ShieldCheck, Scale, FileText,
} from 'lucide-react';

const SUBSAYFALAR = [
  {
    to: '/kurumsal/yayin-ilkeleri',
    icon: Scale,
    baslik: 'Yayın İlkelerimiz',
    aciklama: 'Bağımsız gazetecilik taahhüdümüzü oluşturan altı temel ilke.',
  },
  {
    to: '/kurumsal/sikca-sorulan-sorular',
    icon: HelpCircle,
    baslik: 'Sıkça Sorulan Sorular',
    aciklama: 'Okuyucularımızın, çiftçilerimizin ve iş ortaklarımızın en sık sorduğu sorular.',
  },
  {
    to: '/kurumsal/kullanim-kosullari',
    icon: ShieldCheck,
    baslik: 'Kullanım Koşulları',
    aciklama: 'Siteyi ve bülteni kullanırken geçerli olan hukuki çerçeve.',
  },
];

function BolumBaslik({ icon: Icon, label, baslik, aciklama }: { icon: typeof Globe2; label: string; baslik: string; aciklama: string }) {
  return (
    <div className="mb-6">
      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </span>
      <h2 className="mt-1.5 text-xl lg:text-2xl font-extrabold text-navy-900 leading-tight">{baslik}</h2>
      <p className="mt-2 text-sm text-slate-500 leading-relaxed max-w-2xl">{aciklama}</p>
    </div>
  );
}

export default function Kurumsal() {

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="page-enter mx-auto max-w-7xl px-4 sm:px-6 py-8">
      {/* Sayfa başlığı */}
      <div className="mb-10 rounded-lg bg-navy-900 px-6 py-10 lg:px-12 lg:py-14 relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <span className="text-[11px] font-bold uppercase tracking-wider text-brand">Kurumsal</span>
          <h1 className="mt-2 text-2xl lg:text-4xl font-extrabold text-white leading-tight">
            Veriye dayalı, bağımsız gıda ekonomisi haberciliği
          </h1>
          <p className="mt-4 text-sm lg:text-base text-slate-300 leading-relaxed">
            GıdaEkonomisi, küresel gıda ve tarım ekonomisini her gün aynı titizlikle izleyen; fiyat verisini,
            politikayı ve iklimi aynı masada değerlendiren bir haber ağıdır. Türkiye'de GıdaEkonomisi olarak yayınız.
          </p>
        </div>
        <Globe2 className="absolute -right-6 -bottom-8 h-48 w-48 text-navy-700/60" />
      </div>

      <div className="grid gap-10 xl:grid-cols-12">
        <div className="xl:col-span-8 space-y-14">
          {/* Biz Kimiz */}
          <section id="biz-kimiz">
            <BolumBaslik
              icon={Globe2}
              label="Biz Kimiz"
              baslik="Gıdanın ekonomisini, veriyle anlatmak için kurulan bir yayın ağı"
              aciklama="Kuruluş hikâyemiz, vizyonumuz ve neden varız."
            />
            <div className="space-y-4 text-[15px] text-slate-700 leading-relaxed">
              <p>
                <strong className="text-navy-900">GıdaEkonomisi</strong>, dünyanın en eski mesleği olan tarımın en modern
                sorunuyla kurulan bir yayın ağıdır: gıda her yerde üretiliyor, ama fiyatının nasıl belirlendiği
                hiçbir yerde yeterince anlaşılmıyor. Bir buğday fiyatı Chicago'da oluşurken bir çiftçinin kazanına
                yansıyan bedel Konya'da belirleniyor; bu iki uc arasındaki hattı görünür kılmak için kurulduk.
              </p>
              <p>
                Borsa bültenlerini okuyan bir analistle, ekim öncesi kredi başvurusu yapan bir çiftçinin aynı
                bilgiye eşit erişmesi gerektiğine inanıyoruz. Bu yüzden haberlerimiz yalnızca uzmanlara değil;
                çiftçilere, gıda sanayicilerine, yatırımcılara, politika yapıcılara ve masasında gıdanın
                maliyetini hesaplayan herkese aynı netlikte sunuluyor.
              </p>
              <p>
                <strong className="text-navy-900">GıdaEkonomisi</strong>; gıda tedarik zincirini,
                emtia piyasalarını ve iklim krizinin üretim üzerindeki etkilerini veriyle izler. Türkiye
                yayınımızda <strong className="text-navy-900">GıdaEkonomisi</strong> ise bu küresel çerçeveyi
                yerel piyasaların gerçekleriyle buluşturur: Konya'dan Edirne'ye ticaret borsalarının günlük
                bültenlerini, tarım desteklerini ve ürün fiyatlarını aynı disiplinle okurun önüne koyar.
              </p>
              <p>
                Neden kurulduğumuzun kısa cevabı şudur: gıda ekonomisinde en pahalı şey, bilginin eşit
                dağılmamasıdır. Biz bu eşitsizliği daraltmak için varız.
              </p>
            </div>
          </section>

          {/* Misyon ve Vizyon */}
          <section id="misyon">
            <BolumBaslik
              icon={Target}
              label="Misyonumuz ve Vizyonumuz"
              baslik="Küresel gıda ekonomisinde referans noktası olmak"
              aciklama="Neleri taahhüt ediyoruz, nereye ilerliyoruz."
            />
            <div className="grid gap-6 md:grid-cols-2">
              <div className="bg-white rounded-lg border border-[#E2E8F0] p-6">
                <h3 className="text-xs font-bold uppercase tracking-wider text-brand mb-4">Misyonumuz</h3>
                <ul className="space-y-3 text-[13px] text-slate-700 leading-relaxed">
                  <li className="flex gap-2.5">
                    <span className="text-brand font-bold shrink-0">•</span>
                    Tarım ve gıda piyasalarını herkesin anlayacağı bir dille, veriye dayanarak anlatmak.
                  </li>
                  <li className="flex gap-2.5">
                    <span className="text-brand font-bold shrink-0">•</span>
                    Borsa bültenlerinden tarım desteklerine kadar birincil kaynakları her gün, ücretsiz ve şeffaf biçimde okurun erişimine sunmak.
                  </li>
                  <li className="flex gap-2.5">
                    <span className="text-brand font-bold shrink-0">•</span>
                    Üreticiden sanayiciye tüm paydaşların fiyat süreçlerinde eşit bilgiyle yer almasını sağlamak.
                  </li>
                  <li className="flex gap-2.5">
                    <span className="text-brand font-bold shrink-0">•</span>
                    İklim krizinin gıda üretimine etkisini söz değil veri üzerinden ölçmek ve yayımlamak.
                  </li>
                </ul>
              </div>
              <div className="bg-white rounded-lg border border-[#E2E8F0] p-6">
                <h3 className="text-xs font-bold uppercase tracking-wider text-brand mb-4">Vizyonumuz</h3>
                <ul className="space-y-3 text-[13px] text-slate-700 leading-relaxed">
                  <li className="flex gap-2.5">
                    <span className="text-brand font-bold shrink-0">•</span>
                    Türkiye'de gıda ve tarım ekonomisinde en güvenilir referans kaynağı olmak.
                  </li>
                  <li className="flex gap-2.5">
                    <span className="text-brand font-bold shrink-0">•</span>
                    Küresel gıda güvenliği gündeminde, çok dilli yayınıyla gelişmekte olan ülkelerin sesini de duyan bir analiz merkezi kurmak.
                  </li>
                  <li className="flex gap-2.5">
                    <span className="text-brand font-bold shrink-0">•</span>
                    Fiyat oluşumunu haber değilde veri değeri olarak konumlandıran yeni bir yayın geleneği tanımlamak.
                  </li>
                  <li className="flex gap-2.5">
                    <span className="text-brand font-bold shrink-0">•</span>
                    Gıda ekonomisinde bilgi eşitsizliğini daraltan, her ölçekte üreticinin güvendiği bir platforma dönüşmek.
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* Alt sayfalar */}
          <section id="alt-sayfalar">
            <BolumBaslik
              icon={FileText}
              label="Kurumsal Belgeler"
              baslik="Ayrıntılı kurumsal sayfalarımız"
              aciklama="Yayın ilkelerimiz, sık sorulan sorular ve kullanım koşulları için alt sayfalarımızı inceleyin."
            />
            <div className="grid gap-4 sm:grid-cols-3">
              {SUBSAYFALAR.map((s) => (
                <Link
                  key={s.to}
                  to={s.to}
                  className="group bg-white rounded-lg border border-[#E2E8F0] p-5 hover:border-brand/50 hover:shadow-md transition-all"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-md bg-brand/10 text-brand mb-3">
                    <s.icon className="h-5 w-5" />
                  </span>
                  <h3 className="text-sm font-bold text-navy-900 group-hover:text-brand transition-colors">{s.baslik}</h3>
                  <p className="text-[13px] text-slate-500 leading-relaxed mt-1.5">{s.aciklama}</p>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand mt-3">
                    Sayfaya git <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </div>

        {/* Kenar çubuğu */}
        <div className="xl:col-span-4">
          <div className="xl:sticky xl:top-6 space-y-6">
            <nav className="bg-white rounded-lg border border-[#E2E8F0] p-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Bu sayfada</h3>
              <ul className="space-y-2.5 text-[13px]">
                {[
                  { id: 'biz-kimiz', label: 'Biz Kimiz' },
                  { id: 'misyon', label: 'Misyonumuz ve Vizyonumuz' },
                  { id: 'alt-sayfalar', label: 'Kurumsal Belgeler' },
                ].map((b) => (
                  <li key={b.id}>
                    <a
                      href={`#${b.id}`}
                      className="text-slate-600 hover:text-brand transition-colors font-medium"
                      onClick={(e) => {
                        e.preventDefault();
                        document.getElementById(b.id)?.scrollIntoView({ behavior: 'smooth' });
                      }}
                    >
                      {b.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="bg-navy-900 rounded-lg p-6">
              <h3 className="text-sm font-bold uppercase tracking-wide text-white mb-2">Bültenimize katılın</h3>
              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                Her sabah küresel gıda ekonomisinin öne çıkan başlıkları ve piyasa verileri e-postanızda.
              </p>
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:text-brand-light"
              >
                Ana sayfadan abone olun <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
