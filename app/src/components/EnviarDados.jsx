import { useState } from "react";
import { FileUp, ChevronDown } from "lucide-react";
import { Card, cx } from "./ui.jsx";
import Importador from "./Importador.jsx";
import { useRadar } from "../lib/store.jsx";

// Painel para enviar PDFs do diário direto de uma página de acompanhamento; os indicadores da página se atualizam sozinhos.
export default function EnviarDados({ id, titulo = "Enviar arquivos com dados", ajuda, padrao = "outros" }) {
  const { alunos } = useRadar();
  const [modo, setModo] = useState(padrao);
  const [aberto, setAberto] = useState(alunos.length === 0);
  const opcoes = [
    ["outros", "Outro componente", "Matemática, Língua Portuguesa, História…"],
    ["originais", "Robótica ou IA", "Os componentes do curso"],
  ];
  return (
    <Card as="section" aria-labelledby={`${id}-t`} className="nao-imprimir print:hidden">
      <h2 id={`${id}-t`} className="m-0">
        <button type="button" aria-expanded={aberto} aria-controls={`${id}-corpo`} onClick={() => setAberto((a) => !a)} className="flex min-h-11 w-full items-center gap-3 text-left">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-radar"><FileUp className="size-5" aria-hidden="true" /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-xl font-extrabold">{titulo}</span>
            <span className="block text-sm font-normal text-muted">{aberto ? "Os números desta página usam as notas e frequências já enviadas." : "Toque para abrir e enviar PDFs de notas ou frequência."}</span>
          </span>
          <ChevronDown className={cx("size-5 shrink-0 transition-transform", aberto && "rotate-180")} aria-hidden="true" />
        </button>
      </h2>
      <div id={`${id}-corpo`} hidden={!aberto} className="mt-4 border-t border-line pt-4">
        {ajuda && <p className="mb-4 text-sm text-muted">{ajuda}</p>}
        <fieldset className="mb-4">
          <legend className="mb-2 text-sm font-semibold">O que você está enviando?</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {opcoes.map(([v, t, d]) => (
              <label key={v} htmlFor={`${id}-modo-${v}`} className={cx("flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border p-3", modo === v ? "border-signal bg-signal-soft" : "border-line bg-white")}>
                <input id={`${id}-modo-${v}`} type="radio" name={`${id}-modo`} className="mt-1 size-5 shrink-0 accent-[#0b6e6e]" checked={modo === v} onChange={() => setModo(v)} />
                <span><span className="block font-bold">{t}</span><span className="block text-sm text-muted">{d}</span></span>
              </label>
            ))}
          </div>
        </fieldset>
        <Importador key={modo} outros={modo === "outros"} compacto />
      </div>
    </Card>
  );
}
