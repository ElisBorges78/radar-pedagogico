import { useEffect, useState } from "react";
import { MonitorDown } from "lucide-react";

// Oferece instalar o Radar como aplicativo (ícone na área de trabalho ou na tela do celular).
export default function InstalarApp() {
  const [evento, setEvento] = useState(null);
  const [instalado, setInstalado] = useState(() => typeof window !== "undefined" && window.matchMedia?.("(display-mode: standalone)").matches);
  const [dica, setDica] = useState(false);

  useEffect(() => {
    const antes = (e) => { e.preventDefault(); setEvento(e); };
    const depois = () => { setInstalado(true); setEvento(null); };
    window.addEventListener("beforeinstallprompt", antes);
    window.addEventListener("appinstalled", depois);
    return () => {
      window.removeEventListener("beforeinstallprompt", antes);
      window.removeEventListener("appinstalled", depois);
    };
  }, []);

  if (instalado) return null;

  async function instalar() {
    if (evento) {
      evento.prompt();
      await evento.userChoice;
      setEvento(null);
    } else {
      setDica((d) => !d);
    }
  }

  return (
    <div className="rounded-2xl border border-radar/30 bg-ink-2 p-4 text-sm">
      <button type="button" onClick={instalar} aria-expanded={evento ? undefined : dica} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-white px-3 font-semibold text-ink hover:bg-paper">
        <MonitorDown className="size-5" aria-hidden="true" /> Instalar como aplicativo
      </button>
      {dica && (
        <p className="mt-3 text-[#d5e0e5]">
          No computador, procure o ícone de instalar na barra de endereços ou, no menu do navegador, a opção &ldquo;Instalar&rdquo; ou &ldquo;Adicionar à tela inicial&rdquo;. No celular, use o menu do navegador e escolha &ldquo;Adicionar à tela inicial&rdquo;.
        </p>
      )}
    </div>
  );
}
