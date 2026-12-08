import { useState } from 'react';
import { Mail, User, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { subscribeNewsletter } from '@/lib/supabase';

export default function NewsletterForm({ dark }: { dark?: boolean }) {
  const [ad, setAd] = useState('');
  const [eposta, setEposta] = useState('');
  const [durum, setDurum] = useState<'idle' | 'gonderiliyor' | 'basarili' | 'hata'>('idle');
  const [mesaj, setMesaj] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eposta.trim()) return;
    setDurum('gonderiliyor');
    setMesaj('');
    try {
      const msg = await subscribeNewsletter(eposta.trim(), ad.trim());
      setDurum('basarili');
      setMesaj(msg);
      setAd('');
      setEposta('');
    } catch (err) {
      console.error('Bülten aboneliği hatası:', err);
      setDurum('hata');
      setMesaj('Abonelik alınamadı. Lütfen e-posta adresinizi kontrol edip tekrar deneyin.');
    }
  };

  if (durum === 'basarili') {
    return (
      <div className={`flex items-start gap-3 rounded-md p-4 ${dark ? 'bg-white/10' : 'bg-green-50 border border-green-200'}`}>
        <CheckCircle2 className={`h-5 w-5 shrink-0 mt-0.5 ${dark ? 'text-brand' : 'text-gain'}`} />
        <div>
          <p className={`text-sm font-semibold ${dark ? 'text-white' : 'text-navy-900'}`}>Aboneliğiniz alındı</p>
          <p className={`text-xs mt-1 leading-relaxed ${dark ? 'text-slate-300' : 'text-slate-600'}`}>{mesaj}</p>
          <button
            onClick={() => setDurum('idle')}
            className="mt-2 text-xs font-semibold text-brand hover:text-brand-dark transition-colors"
          >
            Yeni abonelik ekle
          </button>
        </div>
      </div>
    );
  }

  const inputCls = `w-full rounded-md border py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand transition ${
    dark
      ? 'bg-white/10 border-white/15 text-white placeholder:text-slate-400 pl-9 pr-3'
      : 'bg-white border-[#E2E8F0] text-navy-900 placeholder:text-slate-400 pl-9 pr-3'
  }`;

  return (
    <form className="space-y-3" onSubmit={submit}>
      <div className="relative">
        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={ad}
          onChange={(e) => setAd(e.target.value)}
          placeholder="Ad Soyad"
          maxLength={80}
          className={inputCls}
        />
      </div>
      <div className="relative">
        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          type="email"
          required
          value={eposta}
          onChange={(e) => setEposta(e.target.value)}
          placeholder="E-posta adresiniz"
          className={inputCls}
        />
      </div>
      <button
        type="submit"
        disabled={durum === 'gonderiliyor'}
        className="w-full rounded-md bg-brand py-2.5 text-sm font-semibold text-white hover:bg-brand-dark transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {durum === 'gonderiliyor' && <Loader2 className="h-4 w-4 animate-spin" />}
        {durum === 'gonderiliyor' ? 'Kaydediliyor...' : 'Abone Ol'}
      </button>
      {durum === 'hata' && (
        <p className="flex items-start gap-1.5 text-xs text-red-300 leading-relaxed">
          <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" /> {mesaj}
        </p>
      )}
    </form>
  );
}
