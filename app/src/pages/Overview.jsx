import { useMemo, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, FileUp, OctagonAlert, Presentation, ShieldCheck, Radar, TriangleAlert, Trophy, Users } from "lucide-react";
import { Badge, Card, Legenda, Vazio, botao, cx } from "../components/ui.jsx";
import ProximoPasso from "../components/ProximoPasso.jsx";
import Insights from "../components/Insights.jsx";
import ComparativoTurmas from "../components/ComparativoTurmas.jsx";
import { useRadar } from "../lib/store.jsx";
import { TURMAS, COMPONENTES, ehAtencao, ehUrgente, fmt1, gerarAlertas, levantamento, resumoAluno } from "../lib/domain.js";

function ItemAlerta({ a, tom }) {
  return (
    <li>
      <Link
        to={`/alunos/${a.aluno.id}`}
        className={cx(
          "group flex min-h-11 items-start justify-between gap-3 rounded-xl border px-3 py-2.5 transition-colors",
          tom === "danger" ? "border-danger/30 bg-danger-soft hover:border-danger" : "border-[#d9b36a] bg-warn-soft hover:border-warn",
        )}
      >
        <span className="min-w-0">
          <span className="block font-semibold text-ink">
            {a.aluno.nome} <span className="font-normal text-muted">· Turma {a.aluno.turma}</span>
          </span>
          <span className={cx("block text-sm", tom === "danger" ? "text-danger" : "text-warn")}>{a.texto}</span>
        </span>
        <ArrowRight className="mt-1 size-4 shrink-0 text-ink opacity-60 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </Link>
    </li>
  );
}

function Atalho({ to, icon: Icon, titulo, texto, destaque }) {
  if (destaque) {
    return (
      <li>
        <Link to={to} className="flex h-full min-h-24 items-start gap-3 rounded-2xl border border-signal bg-signal p-4 text-white transition-colors hover:bg-ink">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-signal">
            <Icon className="size-6" aria-hidden="true" />
          </span>
          <span>
            <span className="font-display block text-lg font-bold leading-tight text-white">{titulo}</span>
            <span className="block text-sm text-white">{texto}</span>
          </span>
        </Link>
      </li>
    );
  }
  return (
    <li>
      <Link to={to} className="flex h-full min-h-24 items-start gap-3 rounded-2xl border border-line bg-white p-4 transition-colors hover:border-signal">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-signal-soft text-signal">
          <Icon className="size-6" aria-hidden="true" />
        </span>
        <span>
          <span className="font-display block text-lg font-bold leading-tight">{titulo}</span>
          <span className="block text-sm text-muted">{texto}</span>
        </span>
      </Link>
    </li>
  );
}

function Indicador({ rotulo, valor, tom, to, dica }) {
  return (
    <li>
      <Link to={to} className="block h-full rounded-2xl border border-line bg-white p-4 transition-colors hover:border-signal">
        <span className="block text-sm font-semibold text-muted">{rotulo}</span>
        <span className={cx("font-display num block text-4xl font-extrabold sm:text-5xl", tom)}>{valor}</span>
        <span className="mt-1 block text-xs text-muted">{dica}</span>
      </Link>
    </li>
  );
}

const SEGMENTOS = [
  ["aprovados", "Aprovados", "bg-ok"],
  ["andamento", "Em andamento", "bg-signal"],
  ["recup", "Recuperação", "bg-amber"],
  ["reprov", "Reprovados", "bg-danger"],
  ["semDados", "Sem dados", "bg-[#8f8872]"],
];

export default function Overview() {
  const { alunos, criterios, carregando, avisoUnificacao } = useRadar();
  const [turmaAlerta, setTurmaAlerta] = useState("todas");

  const analise = useMemo(() => {
    const { criticos, avisos } = gerarAlertas(alunos, criterios);
    const lev = levantamento(alunos, criterios);
    const resumos = alunos.map((a) => ({ a, r: resumoAluno(a, criterios) }));
    const porTurma = TURMAS.map((t) => {
      const l = resumos.filter(({ a }) => a.turma === t.codigo);
      const medias = l.map(({ r }) => r.mediaGeral).filter((m) => m !== null);
      const celulas = lev.linhas.filter((x) => x.turma === t.codigo).flatMap((x) => x.periodos).filter((c) => c.estado !== "fora");
      return {
        t,
        total: l.length,
        media: medias.length ? medias.reduce((x, y) => x + y, 0) / medias.length : null,
        urgentes: l.filter(({ r }) => ehUrgente(r)).length,
        atencao: l.filter(({ r }) => ehAtencao(r)).length,
        pct: celulas.length ? Math.round((celulas.filter((c) => c.estado === "completo").length / celulas.length) * 100) : 0,
      };
    });
    const conta = (f) => resumos.filter(({ r }) => f(r)).length;
    return {
      criticos,
      avisos,
      porTurma,
      lev,
      urgentes: conta(ehUrgente),
      atencao: conta(ehAtencao),
      dist: {
        aprovados: conta((r) => r.situacao === "aprovado"),
        andamento: conta((r) => r.situacao === "andamento"),
        recup: conta((r) => r.situacao === "recuperacao"),
        reprov: conta((r) => r.situacao === "reprovado" || r.situacao === "reprovado-falta"),
        semDados: conta((r) => r.situacao === "sem-dados"),
      },
    };
  }, [alunos, criterios]);

  const hoje = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });

  if (carregando) return <p className="py-20 text-center text-muted" role="status">Carregando seu painel…</p>;

  if (!alunos.length) {
    return (
      <>
        <header className="mb-6">
          <p className="mb-1 text-xs font-bold tracking-[0.14em] text-signal uppercase">Painel principal · {hoje}</p>
          <h1 className="text-3xl font-extrabold text-balance sm:text-4xl">Bem-vindo ao Radar Pedagógico</h1>
          <p className="mt-2 max-w-2xl text-base text-muted">Aqui você vai acompanhar notas, frequência e riscos de reprovação de todas as turmas.</p>
        </header>
        <Vazio
          icon={Radar}
          titulo="Comece importando os PDFs do diário"
          acao={
            <Link to="/importar" className={botao("sinal")}>
              <FileUp className="size-5" aria-hidden="true" /> Importar PDFs de notas e frequência
            </Link>
          }
        >
          Envie o PDF de notas e o de frequência juntos. O sistema reconhece a turma e direciona tudo sozinho. Também é possível cadastrar alunos um a um.
        </Vazio>
        <ol className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            ["1", "Importar", "Envie os PDFs de notas e de frequência."],
            ["2", "Conferir", "Veja a turma identificada e confirme a leitura."],
            ["3", "Acompanhar", "Receba alertas, gráficos e projeções por aluno."],
          ].map(([n, t, d]) => (
            <li key={n} className="rounded-2xl border border-line bg-white p-5">
              <span className="grid size-8 place-items-center rounded-full bg-amber font-bold text-ink">{n}</span>
              <h2 className="mt-3 text-lg font-bold">{t}</h2>
              <p className="text-muted">{d}</p>
            </li>
          ))}
        </ol>
      </>
    );
  }

  const doFiltro = (l) => (turmaAlerta === "todas" ? l : l.filter((x) => x.aluno.turma === turmaAlerta));
  const criticos = doFiltro(analise.criticos);
  const avisos = doFiltro(analise.avisos);
  const turmasComAlunos = analise.porTurma.filter((x) => x.total > 0);
  const totalDist = alunos.length;

  return (
    <>
      <header className="mb-6">
        <p className="mb-1 text-xs font-bold tracking-[0.14em] text-signal uppercase">Painel principal · {hoje}</p>
        <h1 className="text-3xl font-extrabold text-balance sm:text-4xl">Como estão suas turmas hoje</h1>
        <p className="mt-2 max-w-2xl text-base text-muted">
          {analise.urgentes > 0
            ? `${analise.urgentes} aluno(s) precisam de ação agora. Clique nos números, nas turmas ou nos alertas para ver os detalhes.`
            : "Nenhum aluno em situação urgente. Clique nos números, nas turmas ou nos alertas para ver os detalhes."}
        </p>
      </header>

      {avisoUnificacao > 0 && (
        <p role="status" className="mb-6 rounded-xl border border-signal/40 bg-signal-soft px-4 py-3 font-medium text-signal">
          {avisoUnificacao} cadastro(s) repetido(s) foram unificados automaticamente.
        </p>
      )}

      <ProximoPasso />

      <section aria-labelledby="numeros" className="mb-8">
        <h2 id="numeros" className="sr-only">Números principais</h2>
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Indicador rotulo="Alunos acompanhados" valor={alunos.length} to="/alunos" dica="Ver todos os alunos" />
          <Indicador rotulo="Precisam de ação" valor={analise.urgentes} tom={analise.urgentes ? "text-danger" : "text-ok"} to="/alunos?situacao=urgentes" dica="Risco de reprovar por nota ou falta" />
          <Indicador rotulo="Em atenção" valor={analise.atencao} tom={analise.atencao ? "text-warn" : "text-ok"} to="/alunos?situacao=atencao" dica="Recuperação ou frequência no limite" />
          <Indicador rotulo="Levantamento dos diários" valor={`${analise.lev.pct}%`} to="/levantamento" dica="Notas e frequência já importadas" />
        </ul>
        <div className="mt-4 rounded-2xl border border-line bg-white p-4">
          <p className="mb-2 text-sm font-semibold">Situação de todos os alunos</p>
          <div className="flex h-4 overflow-hidden rounded-full bg-neutral-soft" role="img" aria-label={SEGMENTOS.map(([k, n]) => `${n}: ${analise.dist[k]}`).join(", ")}>
            {SEGMENTOS.map(([k, , cor]) => analise.dist[k] > 0 && <div key={k} className={cor} style={{ width: `${(analise.dist[k] / totalDist) * 100}%` }} />)}
          </div>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
            {SEGMENTOS.map(([k, nome, cor]) => (
              <li key={k} className="flex items-center gap-2"><span className={cx("size-3 rounded-full", cor)} aria-hidden="true" /> {nome}: <span className="num font-bold">{analise.dist[k]}</span></li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="turmas" className="mb-8">
        <h2 id="turmas" className="mb-1 text-2xl font-bold">Suas turmas</h2>
        <p className="mb-3 text-sm text-muted">Clique em uma turma para ver os alunos, os gráficos e exportar o PDF.</p>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {analise.porTurma.map(({ t, total, media, urgentes, atencao, pct }) => (
            <li key={t.codigo}>
              <Link to={`/alunos?turma=${t.codigo}`} className="block h-full rounded-2xl border border-line bg-white p-4 transition-colors hover:border-signal">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-display text-3xl font-extrabold">{t.codigo}</span>
                  <span className="text-xs font-semibold text-muted">{t.serie}ª série</span>
                </div>
                <p className="text-xs text-muted">{t.componentes.map((k) => COMPONENTES[k].curto).join(" + ")}</p>
                <p className="mt-3 text-sm"><span className="num font-bold">{total}</span> aluno(s) · média <span className="num font-bold">{fmt1(media)}</span></p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {total === 0 ? <Badge>Sem alunos</Badge> : urgentes + atencao === 0 ? <Badge tom="ok">Sem riscos</Badge> : (
                    <>
                      {urgentes > 0 && <Badge tom="danger">{urgentes} urgente(s)</Badge>}
                      {atencao > 0 && <Badge tom="warn">{atencao} em atenção</Badge>}
                    </>
                  )}
                </div>
                {total > 0 && (
                  <div className="mt-3">
                    <div className="h-2 overflow-hidden rounded-full bg-neutral-soft"><div className="h-full rounded-full bg-signal" style={{ width: `${pct}%` }} /></div>
                    <p className="mt-1 text-xs text-muted">Diários importados: <span className="num font-semibold text-ink">{pct}%</span></p>
                  </div>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <Insights alunos={alunos} criterios={criterios} />

      <ComparativoTurmas alunos={alunos} criterios={criterios} />

      <section aria-labelledby="alertas" className="mb-8 scroll-mt-4">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="alertas" className="text-2xl font-bold">Painel de alertas</h2>
            <p className="text-sm text-muted">Clique em um alerta para abrir o painel do aluno.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="filtro-alertas" className="text-sm font-semibold">Mostrar turma</label>
            <select id="filtro-alertas" value={turmaAlerta} onChange={(e) => setTurmaAlerta(e.target.value)} className="min-h-11 rounded-xl border border-[#9a9380] bg-white px-3 text-base">
              <option value="todas">Todas</option>
              {turmasComAlunos.map(({ t }) => <option key={t.codigo} value={t.codigo}>Turma {t.codigo}</option>)}
            </select>
          </div>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="border-danger/40">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-lg font-bold text-danger"><OctagonAlert className="size-5" aria-hidden="true" /> Intervenção urgente</h3>
              <Badge tom="danger">{criticos.length}</Badge>
            </div>
            <p className="mb-3 text-sm text-muted">Reprovação por falta, frequência abaixo do mínimo ou reprovação por nota.</p>
            {criticos.length ? (
              <ul className="max-h-96 space-y-2 overflow-y-auto pr-1">{criticos.map((a, i) => <ItemAlerta key={i} a={a} tom="danger" />)}</ul>
            ) : (
              <p className="flex items-center gap-2 rounded-xl bg-ok-soft px-3 py-3 font-medium text-ok"><ShieldCheck className="size-5" aria-hidden="true" /> Nenhum caso crítico no momento.</p>
            )}
          </Card>
          <Card className="border-[#d9b36a]">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-lg font-bold text-warn"><TriangleAlert className="size-5" aria-hidden="true" /> Atenção</h3>
              <Badge tom="warn">{avisos.length}</Badge>
            </div>
            <p className="mb-3 text-sm text-muted">Notas abaixo da média, alunos em risco ou frequência chegando perto do mínimo.</p>
            {avisos.length ? (
              <ul className="max-h-96 space-y-2 overflow-y-auto pr-1">{avisos.map((a, i) => <ItemAlerta key={i} a={a} tom="warn" />)}</ul>
            ) : (
              <p className="flex items-center gap-2 rounded-xl bg-ok-soft px-3 py-3 font-medium text-ok"><ShieldCheck className="size-5" aria-hidden="true" /> Tudo em ordem por aqui.</p>
            )}
          </Card>
        </div>
      </section>

      <section aria-labelledby="atalhos" className="mb-8">
        <h2 id="atalhos" className="mb-3 text-2xl font-bold">Atalhos</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Atalho to="/importar" icon={FileUp} titulo="Importar PDFs" texto="Adicione notas e frequência de qualquer turma." destaque />
          <Atalho to="/alunos" icon={Users} titulo="Alunos e turmas" texto="Gráficos de evolução e PDF da turma." />
          <Atalho to="/destaques" icon={Trophy} titulo="Destaques" texto="Quem vai bem e quem precisa de apoio." />
          <Atalho to="/levantamento" icon={Presentation} titulo="Levantamento" texto="Veja, apresente ou imprima o andamento." />
        </ul>
      </section>

      <Legenda />
    </>
  );
}
