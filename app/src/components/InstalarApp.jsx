import { useState, useEffect } from 'react';
import Download from 'icon:download';
import X from 'icon:x';

export default function InstalarApp() {
  const [prompt, setPrompt] = useState(null);
  const [visible, setVisible] = useState(false);
  const [instalado, setInstalado] = useState(false);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setPrompt(e);
      setVisible(true);
    };

    const instaladoHandler = () => {
      setInstalado(true);
      setVisible(false);
    };

    window.addEventListener('beforeinstallprompt', handler);
    window.addEventListener('appinstalled', instaladoHandler);

    // Verificar se já está instalado (modo standalone)
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setInstalado(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      window.removeEventListener('appinstalled', instaladoHandler);
    };
  }, []);

  const instalar = async () => {
    if (!prompt) return;
    prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (outcome === 'accepted') {
      setInstalado(true);
    }
    setVisible(false);
    setPrompt(null);
  };

  if (!visible || instalado) return null;

  return (
    <div
      role="banner"
      aria-label="Instalar Intranet IEMA como aplicativo"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 bg-white border border-[#0b4f6c] shadow-lg rounded-xl px-5 py-3 max-w-sm w-[calc(100%-2rem)]"
    >
      {/* Ícone */}
      <div className="w-10 h-10 rounded-lg bg-[#0b4f6c] flex items-center justify-center shrink-0">
        <Download className="w-5 h-5 text-white" />
      </div>

      {/* Texto */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-900 leading-tight">Instalar Intranet IEMA</p>
        <p className="text-xs text-gray-500 leading-tight mt-0.5">Acesse como app direto do computador</p>
      </div>

      {/* Botão instalar */}
      <button
        onClick={instalar}
        className="shrink-0 bg-[#0b4f6c] hover:bg-[#083d56] text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-[#0b4f6c] focus:ring-offset-2"
      >
        Instalar
      </button>

      {/* Fechar */}
      <button
        onClick={() => setVisible(false)}
        aria-label="Dispensar"
        className="shrink-0 text-gray-400 hover:text-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-400 rounded"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
