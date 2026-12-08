import { StrictMode, useEffect, useState, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

function StartupError({ message }: { message: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F4F6F9] px-6 text-center">
      <div className="max-w-md rounded-xl border border-[#E2E8F0] bg-white p-8 shadow-sm">
        <h1 className="text-xl font-extrabold text-navy-900">Sayfa yüklenemedi</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          Uygulama başlatılırken bir sorun oluştu. Önizlemeyi yenileyip tekrar deneyin.
        </p>
        {import.meta.env.DEV && <p className="mt-3 break-words text-xs text-loss">{message}</p>}
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-5 rounded-md bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-700"
        >
          Sayfayı Yenile
        </button>
      </div>
    </main>
  );
}

function Startup() {
  const [App, setApp] = useState<ComponentType | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    import('./App.tsx')
      .then((module) => setApp(() => module.default))
      .catch((reason: unknown) => {
        const message = reason instanceof Error ? reason.message : 'Bilinmeyen başlatma hatası';
        console.error('Uygulama yüklenemedi:', reason);
        setError(message);
      });
  }, []);

  if (error) return <StartupError message={error} />;
  if (!App) return <div className="min-h-screen bg-[#F4F6F9]" />;
  return <App />;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Startup />
  </StrictMode>,
);
