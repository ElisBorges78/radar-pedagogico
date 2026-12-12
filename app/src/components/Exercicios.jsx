import { useMemo, useState } from "react";
import External from "icon:external-link";
import Pencil from "icon:pencil-line";
import Quiz from "./Quiz";
import { questoesDoTopico } from "../lib/questoes";
import { linksExercicios, nivelEx, roteiroFixacao, statEx } from "../lib/plano";

export default function Exercicios({ disciplina, topico, detalhe, tkey, dados, banca, aoRegistrar, aoNota, aoZerar }) {
  const [feitas, setFeitas] = useState("");
  const [acertos, setAcertos] = useState("");
  const [erro, setErro] = useState("");
  const [nota, setNota] = useState(dados?.nota || "");
  const questoes = useMemo(() => questoesDoTopico(disciplina, { titulo: topico, detalhe }), [disciplina, topico, detalhe]);
  const [respostas, setRespostas] = useState({});
  const [rodada, setRodada] = useState(0);
  const st = statEx(dados);
  const nivel = nivelEx(st.pct);
  const links = linksExercicios(disciplina, topico, banca);
  const roteiro = roteiroFixacao(topico, banca);

  const registrar = (e) => {
    e.preventDefault();
    const f = Number(feitas);
    const a = Number(acertos);
    if (!Number.isInteger(f) || f < 1 || f > 500) return setErro("Informe quantas questões você fez (de 1 a 500).");
    if (!Number.isInteger(a) || a < 0 || a > f) return setErro("O número de acertos não pode passar do número de questões.");
    aoRegistrar(tkey, f, a);
    setFeitas("");
    setAcertos("");
    setErro("");
  };

  return (
    <details className="group mt-2 rounded-lg border-2 border-ink bg-paper">
      <summary className="flex min-h-11 cursor-pointer list-none flex-wrap items-center gap-2 px-3 py-2 font-bold [&::-webkit-details-marker]:hidden">
        <Pencil className="h-5 w-5 shrink-0" />
        <span>Exercícios para fixar</span>
        {st.feitas > 0 && (
          <span className={`chip ${nivel.cls}`}>
            {st.acertos}/{st.feitas} · {st.pct}% · {nivel.rotulo}
          </span>
        )}
        <span className="ml-auto text-sm font-semibold text-ink-soft group-open:hidden">abrir</span>
        <span className="ml-auto hidden text-sm font-semibold text-ink-soft group-open:inline">fechar</span>
      </summary>
      <div className="border-t-2 border-ink px-3 py-3">
        <section aria-labelledby={`qt-${tkey}`} className="mb-4 rounded-lg border-2 border-ink bg-card p-3">
          <h4 id={`qt-${tkey}`} className="font-sans text-sm font-extrabold uppercase tracking-wide text-ink-soft">
            Questões deste tópico
          </h4>
          {questoes.length === 0 ? (
            <p className="mt-1 text-sm leading-relaxed">
              Ainda não temos questões prontas só para este tópico. Use os atalhos abaixo para resolver questões da banca e faça o Simulado do edital para treinar a matéria.
            </p>
          ) : (
            <>
              <p className="mt-1 text-sm text-ink-soft">
                {questoes.length} {questoes.length === 1 ? "questão" : "questões"} sobre este conteúdo, com correção na hora. O resultado entra no seu desempenho.
              </p>
              <div className="mt-3">
                <Quiz
                  key={rodada}
                  questoes={questoes}
                  respostas={respostas}
                  idPrefix={`t${tkey}`}
                  aoResponder={(q, idx) => {
                    setRespostas((r) => ({ ...r, [q.id]: idx }));
                    aoRegistrar(tkey, 1, idx === q.r ? 1 : 0);
                  }}
                />
              </div>
              {Object.keys(respostas).length === questoes.length && (
                <button
                  type="button"
                  className="btn btn-sm btn-light mt-3"
                  onClick={() => {
                    setRespostas({});
                    setRodada((n) => n + 1);
                  }}
                >
                  Resolver de novo
                </button>
              )}
            </>
          )}
        </section>

        <ul className="grid gap-2 sm:grid-cols-3">
          {links.map((l) => (
            <li key={l.nome}>
              <a
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-full min-h-11 flex-col rounded-lg border-2 border-ink bg-card p-2.5 text-ink no-underline hover:bg-marker"
              >
                <span className="flex items-center gap-1.5 font-bold">
                  {l.nome} <External className="h-4 w-4" />
                  <span className="sr-only">(abre em nova aba)</span>
                </span>
                <span className="mt-0.5 text-sm text-ink-soft">{l.dica}</span>
              </a>
            </li>
          ))}
        </ul>

        <h4 className="mt-4 font-sans text-sm font-extrabold uppercase tracking-wide text-ink-soft">Roteiro de fixação</h4>
        <ol className="mt-1 grid list-decimal gap-1 pl-5 text-sm leading-relaxed">
          {roteiro.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ol>

        <form onSubmit={registrar} className="mt-4 grid gap-2 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <div>
            <label htmlFor={`ex-f-${tkey}`} className="mb-1 block text-sm font-bold">
              Questões que fiz agora
            </label>
            <input id={`ex-f-${tkey}`} type="number" inputMode="numeric" min="1" max="500" className="field min-h-10 py-1.5" value={feitas} onChange={(e) => setFeitas(e.target.value)} />
          </div>
          <div>
            <label htmlFor={`ex-a-${tkey}`} className="mb-1 block text-sm font-bold">
              Quantas acertei
            </label>
            <input id={`ex-a-${tkey}`} type="number" inputMode="numeric" min="0" max="500" className="field min-h-10 py-1.5" value={acertos} onChange={(e) => setAcertos(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-sm">
            Registrar resultado
          </button>
          {erro && (
            <p role="alert" className="text-sm font-bold text-red sm:col-span-3">
              {erro}
            </p>
          )}
        </form>
        {st.feitas > 0 && (
          <p className="mt-2 text-sm">
            Seu total neste tópico: <strong>{st.acertos} acertos em {st.feitas} questões ({st.pct}%)</strong>.{" "}
            <button type="button" className="font-bold underline" onClick={() => aoZerar(tkey)}>
              Zerar contagem
              <span className="sr-only"> do tópico {topico}</span>
            </button>
          </p>
        )}

        <div className="mt-4">
          <label htmlFor={`ex-n-${tkey}`} className="mb-1 block text-sm font-bold">
            Caderno de erros: o que você errou e por quê
          </label>
          <textarea
            id={`ex-n-${tkey}`}
            rows={3}
            className="field"
            value={nota}
            maxLength={1500}
            onChange={(e) => setNota(e.target.value)}
            onBlur={() => nota !== (dados?.nota || "") && aoNota(tkey, nota)}
          />
          <p className="mt-1 text-sm text-ink-soft">Salvo automaticamente ao sair do campo.</p>
        </div>
      </div>
    </details>
  );
}
