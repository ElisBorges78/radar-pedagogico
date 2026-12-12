import { Routes, Route } from "react-router";
import { useState, useEffect } from "react";
import Nav from "./components/Nav.jsx";
import Footer from "./components/Footer.jsx";
import Home from "./pages/Home.jsx";
import MapaInterativo from "./pages/MapaInterativo.jsx";
import SaberesLocais from "./pages/SaberesLocais.jsx";
import Desafios from "./pages/Desafios.jsx";
import Sobre from "./pages/Sobre.jsx";
import Personagens from "./pages/Personagens.jsx";
import Galeria from "./pages/Galeria.jsx";
import Curadoria from "./pages/Curadoria.jsx";

function InstallBanner() {
  const [prompt, setPrompt] = useState(null);
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setPrompt(e);
      setVisible(true);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (!visible || dismissed) return null;

  const handleInstall = async () => {
    if (!prompt) return;
    prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (outcome === 'accepted') setVisible(false);
    setDismissed(true);
  };

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-sm">
      <div className="bg-[#1a3a2a] text-white rounded-xl shadow-lg px-4 py-3 flex items-center gap-3">
        <span className="text-2xl">📲</span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold leading-tight">Instalar Mapa das Vozes</p>
          <p className="text-xs text-[#f5edd8]/70 leading-tight mt-0.5">Acesse como app, direto do seu celular</p>
        </div>
        <button
          onClick={handleInstall}
          className="bg-[#f5c842] text-[#1a3a2a] text-xs font-bold px-3 py-1.5 rounded-lg shrink-0 hover:bg-[#e6b830] transition-colors"
        >
          Instalar
        </button>
        <button
          onClick={() => setDismissed(true)}
          aria-label="Fechar"
          className="text-white/50 hover:text-white text-lg leading-none shrink-0"
        >
          ×
        </button>
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center py-24 text-center px-4">
      <div className="text-6xl mb-4">🗺️</div>
      <h1 className="font-display text-3xl font-bold text-[#1a3a2a] mb-2">Página não encontrada</h1>
      <p className="text-gray-500 text-base mb-6">Esta rota não existe no Mapa das Vozes.</p>
      <a href="." className="bg-[#1a3a2a] text-white px-6 py-3 rounded-sm font-semibold hover:bg-[#2a5a3a] transition-colors">
        Voltar ao início
      </a>
    </main>
  );
}

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-[#fdfaf5]">
      <Nav />
      <InstallBanner />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/mapa" element={<MapaInterativo />} />
          <Route path="/saberes" element={<SaberesLocais />} />
          <Route path="/desafios" element={<Desafios />} />
          <Route path="/sobre" element={<Sobre />} />
          <Route path="/personagens" element={<Personagens />} />
          <Route path="/galeria" element={<Galeria />} />
          <Route path="/curadoria" element={<Curadoria />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
      <Footer />
    </div>
  );
}
