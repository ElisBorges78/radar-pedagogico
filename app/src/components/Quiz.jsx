import { useEffect, useRef, useState } from "react";
import Check from "icon:circle-check";
import Cross from "icon:circle-x";
import ArrowRight from "icon:arrow-right";
import ArrowLeft from "icon:arrow-left";

const LETRAS = ["A", "B", "C", "D", "E"];

/**
 * Resolve uma lista de questões, uma por vez, com correção na hora e explicação.
 * `respostas` guarda { [idDaQuestao]: indiceEscolhido } das questões já respondidas.
 */
export default function Quiz({ questoes, respostas, aoResponder, rotuloMateria, idPrefix = "quiz", aoTerminar }) {
  const primeira = Math.max(0, questoes.findIndex((q) => respostas[q.id] === undefined));
  const [atual, setAtual] = useState(questoes.every((q) => respostas[q.id] !== undefined) ? 0 : primeira);
  const [escolha, setEscolha] = useState(null);
  const topo = useRef(null);

  useEffect(() => {
    setEscolha(null);
  }, [atual]);

  const total = questoes.length;
  const q = questoes[Math.min(atual, total - 1)];
  if (!q) return null;
  const respondida = respostas[q.id] !== undefined;
  const marcada = respondida ? respostas[q.id] : escolha;
  const feitas = questoes.filter((x) => respostas[x.id] !== undefined).length;
  const acertos = questoes.filter((x) => respostas[x.id] === x.r).length;
  const nomeGrupo = `${idPrefix}-${q.id}`;

  const ir = (i) => {
    setAtual(i);
    topo.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };

  const confirmar = (e) => {
    e.preventDefault();
    if (escolha === null || respondida) return;
    aoResponder(q, escolha);
  };

  const ultima = atual >= total - 1;

  return (
    <div ref={topo} className="scroll-mt-24">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold">
        <span>
          Questão {atual + 1} de {total}
        </span>
        <span className="text-ink-soft">
          {feitas} respondidas · {acertos} {acertos === 1 ? "acerto" : "acertos"}
        </span>
      </div>
      <div className="mt-1.5 h-2.5 overflow-hidden rounded-full border-2 border-ink bg-card" role="presentation">
        <div className="h-full bg-ink" style={{ width: `${(feitas / total) * 100}%` }} />
      </div>

      <form onSubmit={confirmar} className="mt-4">
        <fieldset>
          <legend className="mb-3 w-full">
            {rotuloMateria && <span className="chip mb-2 bg-marker">{rotuloMateria(q)}</span>}
            <span className="block text-lg font-bold leading-snug">{q.q}</span>
          </legend>
          <div className="grid gap-2">
            {q.o.map((texto, i) => {
              const certa = respondida && i === q.r;
              const errada = respondida && i === respostas[q.id] && i !== q.r;
              return (
                <label
                  key={i}
                  className={`flex min-h-12 cursor-pointer items-start gap-3 rounded-lg border-2 p-3 leading-snug ${
                    certa ? "border-ink bg-green-soft" : errada ? "border-red bg-card text-red" : marcada === i ? "border-ink bg-marker" : "border-ink bg-card hover:bg-marker"
                  } ${respondida ? "cursor-default" : ""}`}
                >
                  <input
                    type="radio"
                    name={nomeGrupo}
                    value={i}
                    checked={marcada === i}
                    disabled={respondida}
                    onChange={() => setEscolha(i)}
                    className="mt-1 h-5 w-5 shrink-0 accent-[#1a1a1a]"
                  />
                  <span className="min-w-0 flex-1">
                    <strong>{LETRAS[i]})</strong> {texto}
                    {certa && (
                      <span className="mt-1 flex items-center gap-1 font-extrabold">
                        <Check className="h-5 w-5" /> Resposta correta
                      </span>
                    )}
                    {errada && (
                      <span className="mt-1 flex items-center gap-1 font-extrabold">
                        <Cross className="h-5 w-5" /> Sua resposta
                      </span>
                    )}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {!respondida && (
          <button type="submit" className="btn mt-4" disabled={escolha === null}>
            Responder
          </button>
        )}
      </form>

      {respondida && (
        <div role="status" className="mt-4 rounded-lg border-2 border-ink bg-card p-3">
          <p className="font-extrabold">{respostas[q.id] === q.r ? "Você acertou." : `Você errou. A correta é a ${LETRAS[q.r]}.`}</p>
          <p className="mt-1 leading-relaxed">{q.e}</p>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="btn btn-sm btn-light" disabled={atual === 0} onClick={() => ir(atual - 1)}>
          <ArrowLeft className="h-4 w-4" /> Anterior
        </button>
        {!ultima && (
          <button type="button" className="btn btn-sm btn-light" onClick={() => ir(atual + 1)}>
            {respondida ? "Próxima" : "Pular"} <ArrowRight className="h-4 w-4" />
          </button>
        )}
        {ultima && aoTerminar && feitas === total && (
          <button type="button" className="btn btn-sm" onClick={aoTerminar}>
            Ver resultado
          </button>
        )}
      </div>

      {total > 1 && (
        <ol className="mt-4 flex flex-wrap gap-1.5" aria-label="Ir para a questão">
          {questoes.map((x, i) => {
            const r = respostas[x.id];
            const cls = r === undefined ? "bg-card" : r === x.r ? "bg-green-soft" : "bg-card text-red border-red";
            return (
              <li key={x.id}>
                <button
                  type="button"
                  onClick={() => ir(i)}
                  aria-current={i === atual ? "step" : undefined}
                  className={`h-9 min-w-9 rounded-md border-2 border-ink px-1 text-sm font-bold ${cls} ${i === atual ? "outline-2 outline-offset-2 outline-ink" : ""}`}
                >
                  {i + 1}
                  <span className="sr-only">{r === undefined ? ", não respondida" : r === x.r ? ", certa" : ", errada"}</span>
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
