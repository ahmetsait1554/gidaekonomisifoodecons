import { HashRouter, Routes, Route, useLocation, Navigate, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { AuthProvider } from '@/lib/AuthContext';
import { useSeo } from '@/lib/useSeo';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Ticker from '@/components/Ticker';
import Home from '@/pages/Home';
import NewsDetail from '@/pages/NewsDetail';
import MarketData from '@/pages/MarketData';
import SektorHaberleri from '@/pages/SektorHaberleri';
import Global from '@/pages/Global';
import Analysis from '@/pages/Analysis';
import ExpertAnalysis from '@/pages/ExpertAnalysis';
import Sustainability from '@/pages/Sustainability';
import TarimTakvimi from '@/pages/TarimTakvimi';
import Kurumsal from '@/pages/Kurumsal';
import YayinIlkeleri from '@/pages/YayinIlkeleri';
import SikcaSorulanSorular from '@/pages/SikcaSorulanSorular';
import KullanimKosullari from '@/pages/KullanimKosullari';
import Kunye from '@/pages/Kunye';
import Iletisim from '@/pages/Iletisim';
import EditorLogin from '@/pages/EditorLogin';
import EditorPanel from '@/pages/EditorPanel';

const SITE_URL = 'https://gidaekonomisi.com';

function SayfaSeo() {
  const { pathname } = useLocation();
  const sabit = SAYFA_SEO[pathname];
  const bilgi = sabit
    ? { baslik: sabit.baslik, aciklama: sabit.aciklama, yol: pathname }
    : { baslik: 'GıdaEkonomisi | Tarım ve Gıda Ekonomisi Portalı', aciklama: 'Küresel gıda ekonomisi, tarım piyasaları ve emtia verilerini kurumsal bakışla sunan bağımsız haber ve analiz platformu.', yol: '/' };
  useSeo(bilgi);
  return null;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

// /anasayfa kök dizine kalıcı yönlendirme: iki ana sayfa kopyası olmasın.
function AnasayfaYonlendir() {
  const navigate = useNavigate();
  useEffect(() => {
    navigate('/', { replace: true });
  }, [navigate]);
  return null;
}

const SAYFA_SEO: Record<string, { baslik: string; aciklama: string }> = {
  '/sektor-haberleri': {
    baslik: 'Sektör Haberleri | GıdaEkonomisi',
    aciklama: 'Tarım ve finanstan teknolojiye, gıda ekonomisini etkileyen her sektörden güncel haberler.',
  },
  '/piyasa-verileri': {
    baslik: 'Piyasa Verileri | GıdaEkonomisi',
    aciklama: 'Borsa çiftlik fiyatları, emtia verileri, en çok kazananlar ve kaybedenler — güncel tarım piyasası tablosu.',
  },
  '/analiz': {
    baslik: 'Analiz | GıdaEkonomisi',
    aciklama: 'Tarım, gıda ve emtia ekonomisine dair derinlemesine analizler ve uzman değerlendirmeleri.',
  },
  '/uzman-analizi': {
    baslik: 'Uzman Analizi | GıdaEkonomisi',
    aciklama: 'Sektör uzmanlarının tarım ve gıda ekonomisi üzerine değerlendirmeleri.',
  },
  '/tarim-takvimi': {
    baslik: 'Tarım Takvimi | GıdaEkonomisi',
    aciklama: 'Tarım ve gıda ekonomisindeki kritik tarihler, başvuru dönemleri ve risk uyarıları.',
  },
  '/surdurulebilirlik': {
    baslik: 'İklim Adaptasyonu | GıdaEkonomisi',
    aciklama: 'İklim değişikliği, sürdürülebilir tarım ve adaptasyon stratejileri üzerine haberler ve analizler.',
  },
  '/kurumsal': {
    baslik: 'Kurumsal | GıdaEkonomisi',
    aciklama: 'GıdaEkonomisi hakkında: biz kimiz, misyonumuz, yayın ilkelerimiz ve kurumsal belgeler.',
  },
  '/kunye': {
    baslik: 'Künye | GıdaEkonomisi',
    aciklama: 'GıdaEkonomisi yayıncılık künyesi: editoryal ekip, iletişim ve etik yayın ilkeleri.',
  },
  '/iletisim': {
    baslik: 'İletişim | GıdaEkonomisi',
    aciklama: 'Haber önerileri, düzeltme talepleri ve genel görüşler için GıdaEkonomisi iletişim sayfası.',
  },
  '/kurumsal/sikca-sorulan-sorular': {
    baslik: 'Sıkça Sorulan Sorular | GıdaEkonomisi',
    aciklama: 'GıdaEkonomisi okurlarından gelen sıkça sorulan soruların yanıtları.',
  },
  '/kurumsal/yayin-ilkeleri': {
    baslik: 'Yayın İlkeleri | GıdaEkonomisi',
    aciklama: 'GıdaEkonomisi\'nin doğruluk, tarafsızlık ve bağımsızlığa dayanan yayın ilkeleri.',
  },
  '/kurumsal/kullanim-kosullari': {
    baslik: 'Kullanım Koşulları | GıdaEkonomisi',
    aciklama: 'GıdaEkonomisi internet sitesi kullanım koşulları ve yasal uyarılar.',
  },
  '/editor-giris': {
    baslik: 'Editör Girişi | GıdaEkonomisi',
    aciklama: 'GıdaEkonomisi editör paneli girişi.',
  },
};

function App() {
  return (
    <HashRouter>
      <AuthProvider>
        <ScrollToTop />
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <Ticker />
          <main className="flex-1">
            <Routes>
              <Route path="/anasayfa" element={<AnasayfaYonlendir />} />
              <Route path="/haber/:id" element={<NewsDetail />} />
              <Route path="/haber-okuma/:id" element={<NewsDetail />} />
              <Route path="/sektor-haberleri" element={<SektorHaberleri />} />
              <Route path="/piyasa-verileri" element={<MarketData />} />
              <Route path="/global" element={<Global />} />
              <Route path="/analiz" element={<Analysis />} />
              <Route path="/uzman-analizi" element={<ExpertAnalysis />} />
              <Route path="/surdurulebilirlik" element={<Sustainability />} />
              <Route path="/tarim-takvimi" element={<TarimTakvimi />} />
              <Route path="/kurumsal" element={<Kurumsal />} />
              <Route path="/kurumsal/yayin-ilkeleri" element={<YayinIlkeleri />} />
              <Route path="/kurumsal/sikca-sorulan-sorular" element={<SikcaSorulanSorular />} />
              <Route path="/kurumsal/kullanim-kosullari" element={<KullanimKosullari />} />
              <Route path="/kunye" element={<Kunye />} />
              <Route path="/iletisim" element={<Iletisim />} />
              <Route path="/editor-giris" element={<EditorLogin />} />
              <Route path="/editor" element={<EditorPanel />} />
              <Route path="*" element={<Home />} />
            </Routes>
          </main>
          <Footer />
          <SayfaSeo />
        </div>
      </AuthProvider>
    </HashRouter>
  );
}

export default App;
