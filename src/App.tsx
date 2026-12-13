import { HashRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { AuthProvider } from '@/lib/AuthContext';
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

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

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
              <Route path="/anasayfa" element={<Home />} />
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
        </div>
      </AuthProvider>
    </HashRouter>
  );
}

export default App;
