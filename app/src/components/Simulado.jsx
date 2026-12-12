import { useMemo, useState } from "react";
import Quiz from "./Quiz";
import Refresh from "icon:rotate-ccw";
import { montarSimulado } from "../lib/questoes";
import External from "icon:external-link";
import { fmtDia, linksSimulado } from "../lib/plano";

const LETRAS = ["A", "B", "C", "D", "E"];

export default function Simulado({ disciplinas, titulo, banca, sim, aoResponder, aoRefazer }) {
  const montagem = useMemo(() => montarSimulado(disciplinas, titulo, 60), [disciplinas, titulo]);
  const { questoes, distribuicao } = montagem;
  const respostas = sim?.respostas || {};
  const hist = sim?.hist || [];
  const feitas = questoes.filter((q) => respostas[q.id] !== undefined).length;
  const completo = questoes.length > 0 && feitas === questoes.length;
  const [revisando, setRevisando] = useState(false);
  const [confirma, setConfirma] = useState(false);
  const externos = linksSimulado(titulo, banca);
  const painelExterno = (
    <section className="card p-4 sm:p-6" aria-labelledby="sim-externo">
      <h2 id="sim-externo" className="text-xl font-extrabold">Treine também com provas reais e aulas do Gran e do PCI</h2>
      <p className="mt-1 text-sm leading-relaxed text-ink-soft">
        Os atalhos abrem os sites parceiros em outra aba, já com a busca deste concurso. O conteúdo é deles, e parte pode pedir cadastro gratuito.
      </p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {externos.map((l) => (
          <li key={l.nome}>
            <a href={l.url} target="_blank" rel="noopener noreferrer" className="flex h-full min-h-11 flex-col rounded-lg border-2 border-ink bg-paper p-2.5 text-ink no-underline hover:bg-marker">
              <span className="flex items-center gap-1.5 font-bold">
                {l.nome} <External className="h-4 w-4" />
                <span className="sr-only">(abre em nova aba)</span>
              </span>
              <span className="mt-0.5 text-sm text-ink-soft">{l.dica}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );

  const nomeMateria = (q) => disciplinas[q.di]?.nome || "";
  const acertos = questoes.filter((q) => respostas[q.id] === q.r).length;
  const pct = questoes.length ? Math.round((acertos / questoes.length) * 100) : 0;

  const porMateria = distribuicao.map((d) => {
    const qs = questoes.filter((q) => q.di === d.di);
    const ok = qs.filter((q) => respostas[q.id] === q.r).length;
    const resp = qs.filter((q) => respostas[q.id] !== undefined).length;
    return { ...d, ok, resp, pct: resp ? Math.round((ok / resp) * 100) : null };
  });
  const erradas = questoes.filter((q) => respostas[q.id] !== undefined && respostas[q.id] !== q.r);

  const refazer = () => {
    aoRefazer(completo ? { data: new Date().toISOString().slice(0, 10), total: questoes.length, acertos } : null);
    setConfirma(false);
    setRevisando(false);
  };

  if (!questoes.length) {
    return (
      <div className="card p-4 sm:p-6">
        <h2 className="text-2xl font-extrabold">Simulado do edital</h2>
        <p className="mt-2 leading-relaxed">
          Ainda não temos questões prontas para as matérias deste edital. Em cada tópico do Cronograma você encontra links para resolver questões da banca.
        </p>
        <div className="mt-4">{painelExterno}</div>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <section className="card p-4 sm:p-6">
        <h2 className="text-2xl font-extrabold">Simulado do edital: {questoes.length} questões</h2>
        <p className="mt-1 leading-relaxed text-ink-soft">{montagem.rotulo}</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[20rem] border-collapse text-left">
            <caption className="sr-only">Quantidade de questões por matéria no simulado</caption>
            <thead>
              <tr className="border-b-2 border-ink">
                <th scope="col" className="py-2 pr-3 font-extrabold">Matéria</th>
                <th scope="col" className="py-2 pr-3 text-right font-extrabold">Questões</th>
                <th scope="col" className="py-2 text-right font-extrabold">Seu acerto</th>
              </tr>
            </thead>
            <tbody>
              {porMateria.map((m) => (
                <tr key={m.di} className="border-b border-line">
                  <th scope="row" className="py-2 pr-3 font-bold">{m.nome}</th>
                  <td className="py-2 pr-3 text-right">{m.n}</td>
                  <td className="py-2 text-right">{m.pct === null ? "—" : `${m.ok}/${m.resp} · ${m.pct}%`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {montagem.semBanco.length > 0 && (
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            Sem questões prontas neste simulado: {montagem.semBanco.join(", ")}. Para essas matérias, use os links de questões dentro de cada tópico.
          </p>
        )}
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          As questões foram escritas para treino, de acordo com o conteúdo do edital. Não são provas oficiais: confira sempre o texto da lei e do regulamento.
        </p>
      </section>

      {completo && !revisando ? (
        <section className="card p-4 sm:p-6" aria-labelledby="sim-resultado">
          <h2 id="sim-resultado" className="text-2xl font-extrabold">Resultado do simulado</h2>
          <p className="mt-2 font-display text-4xl font-extrabold">
            {acertos} de {questoes.length} <span className="text-2xl">({pct}%)</span>
          </p>
          <p className="mt-1 font-bold">
            {pct >= 80 ? "Ótimo desempenho. Mantenha as revisões." : pct >= 60 ? "Bom caminho. Reforce as matérias com menos acertos." : "Vale reforçar o conteúdo antes de refazer."}
          </p>

          {erradas.length > 0 && (
            <div className="mt-5">
              <h3 className="text-xl font-extrabold">Questões para rever ({erradas.length})</h3>
              <ul className="mt-3 grid gap-3">
                {erradas.map((q) => (
                  <li key={q.id}>
                    <details className="rounded-lg border-2 border-ink bg-paper">
                      <summary className="min-h-11 cursor-pointer px-3 py-2 font-bold leading-snug">
                        <span className="chip mr-2 bg-marker">{nomeMateria(q)}</span>
                        {q.q}
                      </summary>
                      <div className="border-t-2 border-ink px-3 py-3 leading-relaxed">
                        <p>
                          <strong>Você marcou:</strong> {LETRAS[respostas[q.id]]}) {q.o[respostas[q.id]]}
                        </p>
                        <p className="mt-1">
                          <strong>Correta:</strong> {LETRAS[q.r]}) {q.o[q.r]}
                        </p>
                        <p className="mt-2">{q.e}</p>
                      </div>
                    </details>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" className="btn btn-sm btn-light" onClick={() => setRevisando(true)}>
              Rever todas as questões
            </button>
            <button type="button" className="btn btn-sm" onClick={() => setConfirma(true)}>
              <Refresh className="h-4 w-4" /> Refazer o simulado
            </button>
          </div>
        </section>
      ) : (
        <section className="card p-4 sm:p-6" aria-label="Questões do simulado">
          <Quiz
            questoes={questoes}
            respostas={respostas}
            aoResponder={aoResponder}
            rotuloMateria={nomeMateria}
            idPrefix="sim"
            aoTerminar={() => setRevisando(false)}
          />
          {completo && (
            <button type="button" className="btn btn-sm btn-light mt-4" onClick={() => setRevisando(false)}>
              Voltar ao resultado
            </button>
          )}
        </section>
      )}

      {confirma && (
        <div role="alertdialog" aria-labelledby="sim-refazer" className="card border-red p-4">
          <p id="sim-refazer" className="font-bold">
            Refazer apaga as respostas deste simulado e guarda o resultado no seu histórico. Continuar?
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="btn btn-sm" onClick={refazer}>
              Sim, refazer
            </button>
            <button type="button" className="btn btn-sm btn-light" onClick={() => setConfirma(false)}>
              Cancelar
            </button>
          </div>
        </div>
      )}

      {!completo && feitas > 0 && (
        <p className="text-sm text-ink-soft">
          Suas respostas ficam salvas: você pode fechar a página e continuar depois de onde parou.{" "}
          <button type="button" className="font-bold underline" onClick={() => setConfirma(true)}>
            Recomeçar do zero
          </button>
        </p>
      )}

      {hist.length > 0 && (
        <section className="card p-4 sm:p-6">
          <h3 className="text-xl font-extrabold">Seus simulados anteriores</h3>
          <ul className="mt-3 grid gap-1.5">
            {[...hist].reverse().map((h, i) => (
              <li key={i} className="flex flex-wrap justify-between gap-2 border-b border-line pb-1.5">
                <span>{fmtDia(h.data)}</span>
                <strong>
                  {h.acertos}/{h.total} · {Math.round((h.acertos / h.total) * 100)}%
                </strong>
              </li>
            ))}
          </ul>
        </section>
      )}

      {painelExterno}
    </div>
  );
}
