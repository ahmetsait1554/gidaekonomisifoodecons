import { PageHero } from '@/components/PageHero';
import { Mail, Clock, MessageCircle, Building2 } from 'lucide-react';

const SITE_ADI = 'GıdaEkonomisi';
const MAIL = 'gidaekonomisi@kladogram.com';

export default function Iletisim() {
  return (
    <div className="page-enter mx-auto max-w-7xl px-4 sm:px-6 py-8">
      <PageHero
        label="İletişim"
        title="İletişim"
        aciklama="Haber önerileri, düzeltme talepleri ve genel görüşler için bize ulaşın."
        icon={MessageCircle}
      />

      <div className="grid gap-6 lg:grid-cols-2 max-w-4xl mx-auto mb-8">
        <div className="bg-white rounded-lg border border-[#E2E8F0] p-6">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-navy-900 mb-4">
            <Mail className="h-4 w-4 text-brand" /> E-posta
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed mb-3">
            Genel sorular, haber önerileri ve yayın düzeltme talepleri için:
          </p>
          <a
            href={`mailto:${MAIL}`}
            className="inline-block rounded-md bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-700 transition-colors"
          >
            {MAIL}
          </a>
          <p className="text-xs text-slate-500 mt-4 leading-relaxed">
            Haber bültenimize abone olmak için sayfanın altındaki bülten formunu kullanabilirsiniz.
          </p>
        </div>

        <div className="bg-white rounded-lg border border-[#E2E8F0] p-6">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-navy-900 mb-4">
            <Clock className="h-4 w-4 text-brand" /> Yanıt Süresi
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed mb-3">
            Mesajlarınızı genellikle 1-3 iş günü içinde yanıtlıyoruz. Acil yayın düzeltme
            talepleri önceliklidir.
          </p>
          <p className="text-xs text-slate-500 leading-relaxed">
            Düzeltme talebi gönderirken haberin başlığını ve bağlantısını da eklemeniz
            işleminizi hızlandırır.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto bg-white rounded-lg border border-[#E2E8F0] p-6">
        <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-navy-900 mb-4">
          <Building2 className="h-4 w-4 text-brand" /> Kurumsal Bilgiler
        </h2>
        <p className="text-sm text-slate-700 leading-relaxed">
          {SITE_ADI}, Kladogram Teknoloji ve Habercilik bünyesinde yayımlanan bağımsız
          bir haber ve analiz platformudur. Kurumsal yapımız, yayın ilkelerimiz ve kullanım
          koşullarımız hakkında ayrıntılı bilgiye aşağıdaki bağlantılardan ulaşabilirsiniz.
        </p>
        <div className="flex flex-wrap gap-4 mt-4">
          <a href="#/kurumsal" className="text-sm font-semibold text-brand hover:text-brand-dark">
            Biz Kimiz →
          </a>
          <a href="#/kurumsal/yayin-ilkeleri" className="text-sm font-semibold text-brand hover:text-brand-dark">
            Yayın İlkeleri →
          </a>
          <a href="#/kunye" className="text-sm font-semibold text-brand hover:text-brand-dark">
            Künye →
          </a>
        </div>
      </div>
    </div>
  );
}
