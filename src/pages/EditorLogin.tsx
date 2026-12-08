import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Wheat, Lock, Mail, AlertCircle, ArrowLeft } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function EditorLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [hata, setHata] = useState<string | null>(null);
  const [yukleniyor, setYukleniyor] = useState(false);
  const navigate = useNavigate();

  const giris = async (e: React.FormEvent) => {
    e.preventDefault();
    setHata(null);
    setYukleniyor(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setYukleniyor(false);
    if (error) {
      setHata('E-posta veya şifre hatalı. Lütfen tekrar deneyin.');
      return;
    }
    navigate('/editor');
  };

  return (
    <div className="page-enter min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <Link to="/" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-brand transition-colors mb-4">
          <ArrowLeft className="h-4 w-4" /> Ana Sayfaya Dön
        </Link>
        <div className="bg-white rounded-lg border border-[#E2E8F0] p-8">
          <div className="flex flex-col items-center text-center mb-8">
            <span className="flex h-14 w-14 items-center justify-center rounded-lg bg-navy-900 mb-4">
              <Wheat className="h-7 w-7 text-brand" />
            </span>
            <h1 className="text-2xl font-extrabold text-navy-900">Editör Girişi</h1>
            <p className="text-sm text-slate-500 mt-1">
              Haber ekleme ve yayınlama paneline erişmek için oturum açın.
            </p>
          </div>

          {hata && (
            <div className="flex items-center gap-2 rounded-md bg-red-50 border border-red-200 px-4 py-3 mb-4">
              <AlertCircle className="h-4 w-4 text-loss shrink-0" />
              <p className="text-sm text-loss">{hata}</p>
            </div>
          )}

          <form onSubmit={giris} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">E-posta</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="editor@foodecon.com.tr"
                  className="w-full rounded-md border border-[#E2E8F0] pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Şifre</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-md border border-[#E2E8F0] pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={yukleniyor}
              className="w-full rounded-md bg-navy-900 py-2.5 text-sm font-semibold text-white hover:bg-navy-700 transition-colors disabled:opacity-60"
            >
              {yukleniyor ? 'Giriş yapılıyor...' : 'Giriş Yap'}
            </button>
          </form>

          <p className="text-xs text-slate-400 text-center mt-6 leading-relaxed">
            Bu alan yalnızca FoodEcons(gıdaekonomisi) editörleri içindir.<br />
            Hesabınız yoksa sistem yöneticinizle iletişime geçin.
          </p>
        </div>
      </div>
    </div>
  );
}
