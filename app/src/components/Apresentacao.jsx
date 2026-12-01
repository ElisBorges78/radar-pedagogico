import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X, Maximize, Minimize } from "lucide-react";
import { SlideView } from "./SlideView.jsx";

// Modo apresentação: o slide ocupa a tela toda; setas, espaço, PageUp/PageDown, Home/End e Esc funcionam; toque e cliques também.
export default function Apresentacao({ slides, inicio = 0, assunto, estilo, aoFechar }) {
  const [i, setI] = useState(Math.min(Math.max(0, inicio), slides.length - 1));
  const [barra, setBarra] = useState(true);
  const [cheia, setCheia] = useState(false);
  const raiz = useRef(null);
  const ocioso = useRef(null);
  const toque = useRef(null);
  const total = slides.length;

  const ir = useCallback((n) => setI((v) => Math.min(total - 1, Math.max(0, typeof n === "function" ? n(v) : n))), [total]);

  const acordar = useCallback(() => {
    setBarra(true);
    clearTimeout(ocioso.current);
    ocioso.current = setTimeout(() => setBarra(false), 3000);
  }, []);

  const alternarTela = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await raiz.current?.requestFullscreen?.();
    } catch {
      /* alguns navegadores não permitem; a apresentação continua na janela */
    }
  }, []);

  useEffect(() => {
    const el = raiz.current;
    el?.focus();
    // Tenta a tela cheia logo ao abrir (o clique no botão "Apresentar" libera isso).
    el?.requestFullscreen?.()?.catch(() => {});
    const aoMudarTela = () => {
      setCheia(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", aoMudarTela);
    acordar();
    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("fullscreenchange", aoMudarTela);
      clearTimeout(ocioso.current);
      document.body.style.overflow = anterior;
      if (document.fullscreenElement) document.exitFullscreen?.()?.catch(() => {});
    };
  }, [acordar]);

  function aoTecla(e) {
    const t = e.target;
    const emBotao = t instanceof HTMLElement && t.tagName === "BUTTON";
    acordar();
    switch (e.key) {
      case "ArrowRight": case "ArrowDown": case "PageDown": e.preventDefault(); ir((v) => v + 1); break;
      case "ArrowLeft": case "ArrowUp": case "PageUp": e.preventDefault(); ir((v) => v - 1); break;
      case " ": case "Enter": if (!emBotao) { e.preventDefault(); ir((v) => v + 1); } break;
      case "Home": e.preventDefault(); ir(0); break;
      case "End": e.preventDefault(); ir(total - 1); break;
      case "f": case "F": e.preventDefault(); alternarTela(); break;
      case "Escape": e.preventDefault(); aoFechar(); break;
      default:
    }
  }

  const s = slides[i];
  const btn = "grid size-12 place-items-center rounded-full bg-white text-ink shadow-lg hover:bg-neutral-soft disabled:opacity-40";

  return (
    <div
      ref={raiz}
      role="dialog"
      aria-modal="true"
      aria-label={`Apresentação: ${assunto}`}
      tabIndex={-1}
      onKeyDown={aoTecla}
      onMouseMove={acordar}
      onTouchStart={(e) => { toque.current = e.touches[0].clientX; acordar(); }}
      onTouchEnd={(e) => {
        const x0 = toque.current;
        toque.current = null;
        if (x0 == null) return;
        const dx = e.changedTouches[0].clientX - x0;
        if (Math.abs(dx) > 50) ir((v) => v + (dx < 0 ? 1 : -1));
      }}
      className={`fixed inset-0 z-50 grid place-items-center bg-black outline-hidden ${barra ? "" : "cursor-none"}`}
    >
      <div
        className="grid w-full place-items-center"
        onClick={(e) => { if (e.target === e.currentTarget || e.target.closest("[data-palco]")) ir((v) => v + 1); }}
      >
        <div data-palco style={{ width: "min(100vw, calc(100vh * 16 / 9))" }}>
          <SlideView slide={s} idx={i} total={total} assunto={assunto} estilo={estilo} />
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite">Slide {i + 1} de {total}: {s.titulo}</p>

      <div
        className={`absolute inset-x-0 bottom-0 flex items-center justify-center gap-3 bg-linear-to-t from-black/80 to-transparent px-4 pt-10 pb-4 transition-opacity focus-within:opacity-100 ${barra ? "opacity-100" : "opacity-0"}`}
      >
        <button type="button" className={btn} onClick={() => ir((v) => v - 1)} disabled={i === 0}><ChevronLeft className="size-6" aria-hidden="true" /><span className="sr-only">Slide anterior</span></button>
        <span className="min-w-24 rounded-full bg-black/70 px-4 py-2 text-center text-base font-semibold text-white" aria-hidden="true">{i + 1} / {total}</span>
        <button type="button" className={btn} onClick={() => ir((v) => v + 1)} disabled={i === total - 1}><ChevronRight className="size-6" aria-hidden="true" /><span className="sr-only">Próximo slide</span></button>
        <button type="button" className={`${btn} ml-3`} onClick={alternarTela}>{cheia ? <Minimize className="size-5" aria-hidden="true" /> : <Maximize className="size-5" aria-hidden="true" />}<span className="sr-only">{cheia ? "Sair da tela cheia" : "Tela cheia"}</span></button>
        <button type="button" className={btn} onClick={aoFechar}><X className="size-6" aria-hidden="true" /><span className="sr-only">Encerrar apresentação</span></button>
      </div>
    </div>
  );
}
