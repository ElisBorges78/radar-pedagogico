import External from "icon:external-link";
import { linksExercicios, nivelEx, statEx } from "../lib/plano";

function Numero({ rotulo, valor }) {
  return (
    <div className="rounded-xl border-2 border-ink bg-card p-3 sm:p-4">
      <p className="text-sm font-bold text-ink-soft">{rotulo}</p>
      <p className="font-display text-2xl font-extrabold leading-tight sm:text-3xl">{valor}</p>
    </div>
  );
}

function Treinar({ disciplina, topico, banca }) {
  const l = linksExercicios(disciplina, topico, banca)[0];
  return (
    <a href={l.url} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-light shrink-0">
      Treinar <External className="h-4 w-4" />
      <span className="sr-only">
        {topico} (abre em nova aba)
      </span>
    </a>
  );
}

export default function Desempenho({ disciplinas, prog, exercicios, aulas, banca }) {
  const linhas = disciplinas.map((d, di) => {
    const itens = d.topicos.map((t, ti) => ({ t, ti, id: `${di}-${ti}`, st: statEx(exercicios[`${di}-${ti}`]) }));
    const feitas = itens.reduce((s, i) => s + i.st.feitas, 0);
    const acertos = itens.reduce((s, i) => s + i.st.acertos, 0);
    return { d, di, itens, feitas, acertos, pct: feitas ? Math.round((acertos / feitas) * 100) : null };
  });

  const totalFeitas = linhas.reduce((s, l) => s + l.feitas, 0);
  const totalAcertos = linhas.reduce((s, l) => s + l.acertos, 0);
  const pctGeral = totalFeitas ? Math.round((totalAcertos / totalFeitas) * 100) : null;
  const aulasVistas = Object.values(aulas).reduce((s, l) => s + (Array.isArray(l) ? l.filter((a) => a.visto).length : 0), 0);

  const reforcar = linhas
    .flatMap((l) => l.itens.filter((i) => i.st.feitas >= 5 && i.st.pct < 70).map((i) => ({ ...i, disciplina: l.d.nome })))
    .sort((a, b) => a.st.pct - b.st.pct)
    .slice(0, 8);
  const semPratica = linhas
    .flatMap((l) => l.itens.filter((i) => prog[i.id] && i.st.feitas === 0).map((i) => ({ ...i, disciplina: l.d.nome })))
    .slice(0, 8);

  return (
    <div className="grid gap-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Numero rotulo="Questões resolvidas" valor={totalFeitas} />
        <Numero rotulo="Taxa de acerto" valor={pctGeral === null ? "—" : `${pctGeral}%`} />
        <Numero rotulo="Aulas assistidas" valor={aulasVistas} />
      </div>

      {totalFeitas === 0 && (
        <p className="card p-4 font-bold">
          Ainda não há exercícios registrados. Abra qualquer tópico no Cronograma, vá em “Exercícios para fixar”, resolva questões e registre o resultado: aqui você vê onde está forte e onde precisa reforçar.
        </p>
      )}

      <section className="card p-4 sm:p-5">
        <h2 className="text-2xl font-extrabold">Desempenho por matéria</h2>
        <ul className="mt-4 grid gap-4">
          {linhas.map((l) => {
            const n = nivelEx(l.pct);
            return (
              <li key={`${l.d.nome}-${l.di}`}>
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h3 className="min-w-0 flex-1 font-sans text-base font-extrabold">{l.d.nome}</h3>
                  {n ? (
                    <span className={`chip ${n.cls}`}>
                      {l.acertos}/{l.feitas} · {l.pct}% · {n.rotulo}
                    </span>
                  ) : (
                    <span className="text-sm text-ink-soft">Sem exercícios ainda</span>
                  )}
                </div>
                <div className="mt-1.5 h-3 overflow-hidden rounded-full border-2 border-ink bg-paper" aria-hidden="true">
                  <div className="h-full bg-green" style={{ width: `${l.pct ?? 0}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-4 sm:p-5">
          <h2 className="text-xl font-extrabold">Para reforçar agora</h2>
          <p className="mt-1 text-sm text-ink-soft">Tópicos com 5 ou mais questões e menos de 70% de acerto.</p>
          {reforcar.length === 0 ? (
            <p className="mt-3 font-bold">Nada para reforçar por enquanto.</p>
          ) : (
            <ul className="mt-3 grid gap-2">
              {reforcar.map((i) => (
                <li key={i.id} className="flex items-center gap-2 rounded-lg border-2 border-red bg-card p-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-bold leading-snug">{i.t.titulo}</p>
                    <p className="text-sm text-ink-soft">
                      {i.disciplina} · {i.st.pct}% de acerto
                    </p>
                  </div>
                  <Treinar disciplina={i.disciplina} topico={i.t.titulo} banca={banca} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card p-4 sm:p-5">
          <h2 className="text-xl font-extrabold">Estudou, mas ainda não praticou</h2>
          <p className="mt-1 text-sm text-ink-soft">Tópicos concluídos sem nenhuma questão registrada.</p>
          {semPratica.length === 0 ? (
            <p className="mt-3 font-bold">Tudo o que você concluiu já tem prática.</p>
          ) : (
            <ul className="mt-3 grid gap-2">
              {semPratica.map((i) => (
                <li key={i.id} className="flex items-center gap-2 rounded-lg border-2 border-ink bg-card p-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-bold leading-snug">{i.t.titulo}</p>
                    <p className="text-sm text-ink-soft">{i.disciplina}</p>
                  </div>
                  <Treinar disciplina={i.disciplina} topico={i.t.titulo} banca={banca} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
