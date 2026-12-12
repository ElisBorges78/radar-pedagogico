import { useMemo } from "react";
import Quiz from "./Quiz";
import Dumbbell from "icon:dumbbell";
import { bancoDoPlano, montarReforco } from "../lib/questoes";

const QTD = 10;

export default function Reforco({ disciplinas, exercicios, prog, treino: estado, aoIniciar, aoResponder }) {
  const banco = useMemo(() => bancoDoPlano(disciplinas), [disciplinas]);
  const ids = estado?.ids || [];
  const respostas = estado?.respostas || {};
  const rodada = estado?.rodada || 0;

  const questoes = useMemo(() => {
    const mapa = new Map(banco.map((q) => [q.id, q]));
    return ids.map((id) => mapa.get(id)).filter(Boolean);
  }, [banco, ids]);

  const feitas = questoes.filter((q) => respostas[q.id] !== undefined).length;
  const completa = questoes.length > 0 && feitas === questoes.length;
  const acertos = questoes.filter((q) => respostas[q.id] === q.r).length;
  const erradas = questoes.filter((q) => respostas[q.id] !== undefined && respostas[q.id] !== q.r);

  const iniciar = () => {
    const vistas = new Set(estado?.vistas || []);
    questoes.forEach((q) => {
      if (respostas[q.id] === q.r) vistas.add(q.id);
    });
    const { questoes: novas } = montarReforco(disciplinas, exercicios, prog, [...vistas], QTD, rodada + 1);
    aoIniciar(
      novas.map((q) => q.id),
      [...vistas],
    );
  };

  const topicosErrados = [...new Map(erradas.filter((q) => q.ti >= 0).map((q) => [`${q.di}-${q.ti}`, `${disciplinas[q.di].nome}: ${disciplinas[q.di].topicos[q.ti].titulo}`])).values()];

  if (banco.length === 0) {
    return (
      <section className="card p-4 sm:p-6">
        <h2 className="text-2xl font-extrabold">Treino de reforço</h2>
        <p className="mt-2 leading-relaxed">
          Ainda não temos questões prontas para as matérias deste plano. Em cada tópico do Cronograma você encontra links para resolver questões da banca.
        </p>
      </section>
    );
  }

  return (
    <section className="card p-4 sm:p-6">
      <h2 className="text-2xl font-extrabold">Treino de reforço</h2>
      <p className="mt-1 max-w-3xl leading-relaxed text-ink-soft">
        Rodadas de {QTD} questões escolhidas para você: primeiro o que você errou, depois os tópicos com acerto baixo e o que você estudou mas ainda não praticou. Cada resposta entra no seu desempenho.
      </p>

      {questoes.length === 0 ? (
        <button type="button" className="btn mt-4" onClick={iniciar}>
          <Dumbbell className="h-5 w-5" /> Começar treino de {QTD} questões
        </button>
      ) : (
        <div className="mt-5">
          <Quiz
            key={rodada}
            questoes={questoes}
            respostas={respostas}
            aoResponder={aoResponder}
            idPrefix={`ref${rodada}`}
            rotuloMateria={(q) => disciplinas[q.di]?.nome || ""}
          />
          {completa && (
            <div role="status" className="mt-6 rounded-xl border-2 border-ink bg-marker p-4">
              <p className="font-display text-2xl font-extrabold">
                Rodada {rodada} concluída: {acertos} de {questoes.length} ({Math.round((acertos / questoes.length) * 100)}%)
              </p>
              {topicosErrados.length > 0 ? (
                <>
                  <p className="mt-2 font-bold">Vale rever estes tópicos:</p>
                  <ul className="mt-1 list-disc pl-5">
                    {topicosErrados.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="mt-2 font-bold">Rodada sem erros. Continue assim!</p>
              )}
              <button type="button" className="btn mt-4" onClick={iniciar}>
                <Dumbbell className="h-5 w-5" /> Próxima rodada
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

