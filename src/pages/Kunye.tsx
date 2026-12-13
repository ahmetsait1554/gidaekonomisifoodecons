import { Link } from 'react-router-dom';
import { PageHero } from '@/components/PageHero';
import { Building2, Mail, MapPin, Scale, Users, Landmark } from 'lucide-react';

const SITE_ADI = 'GıdaEkonomisi';

const kunyeVerisi = {
  unvan: 'Kladogram Teknoloji ve Habercilik',
  yayinAdi: SITE_ADI,
  sorumluMudur: 'Kladogram Yayıncılık Ekibi',
  mail: 'gidaekonomisi@kladogram.com',
  adres: 'Türkiye',
  kurulusTuru: 'Dijital haber ve analiz platformu',
};

const yayınIlkeleri = [
  'Haberlerimizi doğruluk, tarafsızlık ve bağımsızlık ilkeleriyle üretiriz.',
  'Her habere kaynak gösterilir; doğrulanamayan iddialar yayımlanmaz.',
  'Analiz ve haber ayrımı açıkça belirtilir; görüş içerikli metinler "Analiz" etiketiyle sunulur.',
  'Yayın hatalarını hızla düzeltir ve düzeltmeyi okurğa şeffaf biçimde duyururuz.',
  'Reklam ve sponsorluk içerikleri editoryal içerikten net biçimde ayrılır.',
  'Kişisel verileri yalnızca yasal sınırlar içinde işler, üçüncü taraflarla paylaşmayız.',
  'Yayın ilkelerimizin tamamına /kurumsal/yayin-ilkeleri adresinden ulaşabilirsiniz.',
];

const etikIlkeler = [
  'Editör kadromuz, finansal çıkarı olan şirketler hakkında haber üretirken çıkar çatışı beyan eder.',
  'Kaynaklarımıza güvence sunar, gerektiğinde kimliklerini koruruz.',
  'Üçüncü taraf içerikler (ajans, fotoğraf, veri) lisans koşullarına uygun kullanılır.',
];

export default function Kunye() {
  return (
    <div className="page-enter mx-auto max-w-7xl px-4 sm:px-6 py-8">
      <PageHero
        label="Künye"
        title="Künye"
        aciklama={`${SITE_ADI} yayıncılık künyesi; editoryal ekip, iletişim ve yayın ilkeleri özeti.`}
        icon={Building2}
      />

      <div className="grid gap-6 lg:grid-cols-3 mb-8">
        <div className="bg-white rounded-lg border border-[#E2E8F0] p-6">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-navy-900 mb-4">
            <Landmark className="h-4 w-4 text-brand" /> Yayıncı
          </h2>
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-xs font-semibold text-slate-500">Yayın Adı</dt>
              <dd className="font-semibold text-navy-900">{kunyeVerisi.yayinAdi}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500">Ünvan</dt>
              <dd className="text-slate-700">{kunyeVerisi.unvan}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500">Kuruluş Türü</dt>
              <dd className="text-slate-700">{kunyeVerisi.kurulusTuru}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500">Sorumlu Müdür</dt>
              <dd className="text-slate-700">{kunyeVerisi.sorumluMudur}</dd>
            </div>
          </dl>
        </div>

        <div className="bg-white rounded-lg border border-[#E2E8F0] p-6">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-navy-900 mb-4">
            <Users className="h-4 w-4 text-brand" /> Editoryal Ekip
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed mb-4">
            {kunyeVerisi.yayinAdi} bünyesinde haber ve analiz üretimini editör rolündeki
            yetkili kadro yürütür; tüm içerikler yayın öncesi editoryal kontrolden geçer.
          </p>
          <Link
            to="/kurumsal"
            className="text-sm font-semibold text-brand hover:text-brand-dark"
          >
            Biz kimiz? →
          </Link>
        </div>

        <div className="bg-white rounded-lg border border-[#E2E8F0] p-6">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-navy-900 mb-4">
            <Mail className="h-4 w-4 text-brand" /> İletişim
          </h2>
          <p className="flex items-start gap-2 text-sm text-slate-700 mb-3">
            <Mail className="h-4 w-4 text-brand shrink-0 mt-0.5" />
            <a href={`mailto:${kunyeVerisi.mail}`} className="hover:text-brand transition-colors break-all">
              {kunyeVerisi.mail}
            </a>
          </p>
          <p className="flex items-start gap-2 text-sm text-slate-700">
            <MapPin className="h-4 w-4 text-brand shrink-0 mt-0.5" />
            {kunyeVerisi.adres}
          </p>
          <Link
            to="/iletisim"
            className="mt-4 inline-block text-sm font-semibold text-brand hover:text-brand-dark"
          >
            İletişim sayfası →
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="bg-white rounded-lg border border-[#E2E8F0] p-6">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-navy-900 mb-4">
            <Scale className="h-4 w-4 text-brand" /> Yayın İlkeleri Özeti
          </h2>
          <ul className="space-y-2.5 text-sm text-slate-700">
            {yayınIlkeleri.map((p, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-brand font-bold shrink-0">•</span>
                <span className="leading-relaxed">{p}</span>
              </li>
            ))}
          </ul>
          <Link
            to="/kurumsal/yayin-ilkeleri"
            className="mt-4 inline-block text-sm font-semibold text-brand hover:text-brand-dark"
          >
            Tam yayın ilkeleri →
          </Link>
        </div>

        <div className="bg-white rounded-lg border border-[#E2E8F0] p-6">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-navy-900 mb-4">
            <Scale className="h-4 w-4 text-brand" /> Etik İlkeler
          </h2>
          <ul className="space-y-2.5 text-sm text-slate-700">
            {etikIlkeler.map((p, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-brand font-bold shrink-0">•</span>
                <span className="leading-relaxed">{p}</span>
              </li>
            ))}
          </ul>
          <Link
            to="/kurumsal/kullanim-kosullari"
            className="mt-4 inline-block text-sm font-semibold text-brand hover:text-brand-dark"
          >
            Kullanım koşulları →
          </Link>
        </div>
      </div>
    </div>
  );
}
