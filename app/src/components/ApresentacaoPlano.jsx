import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Download, Loader, Maximize } from "lucide-react";
import { cx } from "./ui.jsx";
import { SlideView } from "./SlideView.jsx";
import Apresentacao from "./Apresentacao.jsx";
import { ESTILOS } from "../lib/slides.js";
import { baixarPptx } from "../lib/slidesExport.js";
import { montarSlidesPla } from "../lib/planoSlides.js";

export { PERGUNTAS } from "../lib/planoSlides.js";

function useSlidesPla(plano) {
  return useMemo(() => montarSlidesPla({ docs: plano?.docs, titulo: plano?.titulo, opcoes: plano?.opcoes, topicos: plano?.topicos }), [plano?.docs, plano?.titulo, plano?.opcoes, plano?.topicos]); // eslint-disable-line react-hooks/exhaustive-deps
}

const nomeApresentacao = (plano) => (plano?.titulo || "").trim() || "PLA coletivo";

// Prévia no formato de slides de aula: palco 16:9, tiras de miniaturas, troca de estilo e download em PowerPoint.
export function PreviaSlidesPlano({ plano, aoApresentar }) {
  const slides = useSlidesPla(plano);
  const [i, setI] = useState(0);
  const [estilo, setEstilo] = useState("iema");
  const [baixando, setBaixando] = useState(false);
  const [erro, setErro] = useState("");
  const total = slides.length;
  const atual = Math.min(i, total - 1);
  const assunto = nomeApresentacao(plano);
  const tira = useRef(null);

  useEffect(() => {
    tira.current?.querySelector('[aria-current="true"]')?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }, [atual]);

  async function baixar() {
    setBaixando(true);
    setErro("");
    try {
      await baixarPptx({ slides, assunto, estilo, professor: "" });
    } catch (e) {
      console.error("Falha ao gerar o arquivo", e);
      setErro("Não foi possível gerar o arquivo agora. Tente de novo em instantes.");
    } finally {
      setBaixando(false);
    }
  }

  const b = "inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-white px-3 text-sm font-semibold hover:bg-neutral-soft disabled:cursor-not-allowed disabled:opacity-40";
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="font-display text-base font-bold" aria-live="polite">Slide {atual + 1} de {total}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={b} onClick={() => setI(Math.max(atual - 1, 0))} disabled={atual === 0}><ArrowLeft className="size-4" aria-hidden="true" /> Anterior</button>
          <button type="button" className={b} onClick={() => setI(Math.min(atual + 1, total - 1))} disabled={atual === total - 1}>Próximo <ArrowRight className="size-4" aria-hidden="true" /></button>
          <button type="button" className={cx(b, "border-ink bg-ink text-white hover:bg-ink/90")} onClick={() => aoApresentar(atual, estilo)}><Maximize className="size-4" aria-hidden="true" /> Apresentar</button>
          <button type="button" className={b} onClick={baixar} disabled={baixando}>
            {baixando ? <Loader className="size-4 animate-spin" aria-hidden="true" /> : <Download className="size-4" aria-hidden="true" />} Baixar em PowerPoint
          </button>
        </div>
      </div>
      {erro && <p className="mb-3 rounded-xl bg-warn-soft p-3 text-sm font-medium text-warn" role="alert">{erro}</p>}

      <div className="overflow-hidden rounded-2xl border border-line shadow-sm">
        <SlideView slide={slides[atual]} idx={atual} total={total} assunto={assunto} estilo={estilo} className="w-full" />
      </div>

      <ul ref={tira} className="mt-3 flex gap-2 overflow-x-auto pb-2" aria-label="Todos os slides">
        {slides.map((s, k) => (
          <li key={s.id} className="shrink-0">
            <button
              type="button"
              onClick={() => setI(k)}
              aria-current={k === atual ? "true" : undefined}
              aria-label={`Ir ao slide ${k + 1}: ${s.titulo}`}
              className={cx("block w-36 overflow-hidden rounded-lg border-2 bg-white", k === atual ? "border-signal" : "border-line hover:border-muted")}
            >
              <SlideView slide={s} idx={k} total={total} assunto={assunto} estilo={estilo} className="w-full pointer-events-none" />
            </button>
          </li>
        ))}
      </ul>

      <fieldset className="mt-4">
        <legend className="mb-2 text-sm font-bold">Cores da apresentação</legend>
        <div className="flex flex-wrap gap-2">
          {ESTILOS.map((e) => {
            const id = `pc-estilo-${e.id}`;
            return (
              <label key={e.id} htmlFor={id} className={cx("flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 text-sm font-semibold", estilo === e.id ? "border-signal bg-signal-soft" : "border-line bg-white hover:bg-paper")}>
                <input id={id} type="radio" name="pc-estilo" className="size-4" checked={estilo === e.id} onChange={() => setEstilo(e.id)} />
                <span aria-hidden="true" className="size-4 rounded-full border border-line" style={{ background: `#${e.escuro}` }} />
                {e.nome}
              </label>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}

// Tela cheia, igual aos slides de aula (setas, espaço, toque e Esc).
export default function ApresentacaoPlano({ plano, modo, aoFechar }) {
  const slides = useSlidesPla(plano);
  return <Apresentacao slides={slides} inicio={modo?.inicio || 0} assunto={nomeApresentacao(plano)} estilo={modo?.estilo || "iema"} aoFechar={aoFechar} />;
}
