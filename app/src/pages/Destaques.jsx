import { useMemo, useState } from "react";
import { Link } from "react-router";
import { Trophy, Medal, FileUp } from "lucide-react";
import { Card, PageHeader, SeletorTurma, Campo, BadgeNota, BadgeFreq, Vazio, botao, cx } from "../components/ui.jsx";
import { useRadar } from "../lib/store.jsx";
import { COMPONENTES, componentesDaTurma, fmt1, listaComponentes, rankingComponente } from "../lib/domain.js";

function Quadro({ comp, ranking }) {
  const info = COMPONENTES[comp];
  const top = ranking.slice(0, 5);
  const atencao = [...ranking].reverse().filter((x) => x.notas.status !== "aprovado").slice(0, 5);
  return (
    <Card as="section" aria-labelledby={`d-${comp}`}>
      <h2 id={`d-${comp}`} className="mb-4 flex items-center gap-2 text-2xl font-bold">
        <span className="size-3.5 rounded-full" style={{ background: info.cor }} aria-hidden="true" /> {info.nome}
      </h2>
      {!ranking.length ? (
        <p className="rounded-xl bg-neutral-soft p-4 text-muted">Ainda não há notas lançadas neste componente.</p>
      ) : (
        <div className="space-y-6">
          <div>
            <h3 className="mb-2 flex items-center gap-2 font-bold"><Trophy className="size-5 text-warn" aria-hidden="true" /> Maiores médias</h3>
            <ol className="space-y-2">
              {top.map((x, i) => (
                <li key={x.aluno.id}>
                  <Link to={`/alunos/${x.aluno.id}`} className="flex min-h-11 items-center gap-3 rounded-xl border border-line px-3 py-2 hover:border-signal">
                    <span className={cx("grid size-7 shrink-0 place-items-center rounded-full text-sm font-bold", i === 0 ? "bg-amber text-ink" : "bg-neutral-soft text-ink")}>{i + 1}</span>
                    <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{x.aluno.nome}</span><span className="text-xs text-muted">Turma {x.aluno.turma} · freq. {x.freq.media === null ? "—" : `${fmt1(x.freq.media)}%`}</span></span>
                    <span className="font-display num text-xl font-extrabold">{fmt1(x.notas.media)}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h3 className="mb-2 flex items-center gap-2 font-bold"><Medal className="size-5 text-danger" aria-hidden="true" /> Precisam de apoio</h3>
            {atencao.length ? (
              <ul className="space-y-2">
                {atencao.map((x) => (
                  <li key={x.aluno.id}>
                    <Link to={`/alunos/${x.aluno.id}`} className="flex min-h-11 flex-wrap items-center gap-2 rounded-xl border border-line px-3 py-2 hover:border-signal">
                      <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{x.aluno.nome}</span><span className="text-xs text-muted">Turma {x.aluno.turma} · média {fmt1(x.notas.media)}</span></span>
                      <BadgeNota status={x.notas.status} /><BadgeFreq status={x.freq.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-xl bg-ok-soft p-3 font-medium text-ok">Todos os alunos estão aprovados neste componente.</p>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}

export default function Destaques() {
  const { alunos, criterios, carregando } = useRadar();
  const [turma, setTurma] = useState("todas");
  const comps = turma === "todas" ? listaComponentes() : componentesDaTurma(turma);
  const rankings = useMemo(
    () => Object.fromEntries(listaComponentes().map((k) => [k, rankingComponente(alunos, k, criterios, turma)])),
    [alunos, criterios, turma],
  );

  if (carregando) return <p className="py-20 text-center text-muted" role="status">Carregando…</p>;
  return (
    <>
      <PageHeader eyebrow="Acompanhar" titulo="Quem se destaca e quem precisa de apoio">
        Ranking por componente curricular. Robótica existe apenas nas turmas 100 a 103; a IA está em todas as turmas. Outros componentes aparecem quando você envia os PDFs deles.
      </PageHeader>
      {!alunos.length ? (
        <Vazio icon={Trophy} titulo="Os destaques aparecem depois da importação" acao={<Link to="/importar" className={botao("sinal")}><FileUp className="size-5" aria-hidden="true" /> Importar PDFs</Link>}>
          Assim que houver notas lançadas, você verá o ranking de cada componente.
        </Vazio>
      ) : (
        <>
          <Card className="mb-6 max-w-sm">
            <Campo id="d-turma" rotulo="Filtrar por turma"><SeletorTurma id="d-turma" valor={turma} incluirTodas onChange={setTurma} /></Campo>
          </Card>
          <div className={cx("grid gap-5", comps.length > 1 && "xl:grid-cols-2")}>
            {comps.map((k) => <Quadro key={k} comp={k} ranking={rankings[k] || []} />)}
          </div>
        </>
      )}
    </>
  );
}
