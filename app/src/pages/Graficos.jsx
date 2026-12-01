import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Bar, BarChart, CartesianGrid, Legend, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartColumn, FileUp, Trophy, Users } from "lucide-react";
import { Campo, PageHeader, Vazio, botao, cx, inputCls } from "../components/ui.jsx";
import { SeletorTurma } from "../components/ui.jsx";
import { useRadar } from "../lib/store.jsx";
import { COMPONENTES, TURMAS, analisarFreq, analisarNotas, componentesDaTurma, formatarNome, fmt1, listaComponentes, rankingComponente } from "../lib/domain.js";

const SITUACOES = [
  { id: "aprovado", rotulo: "Aprovados", cor: "#176a40" },
  { id: "andamento", rotulo: "Em andamento", cor: "#0b6e6e" },
  { id: "risco", rotulo: "Em risco", cor: "#a8610a" },
  { id: "recuperacao", rotulo: "Recuperação", cor: "#c2570c" },
  { id: "reprovado", rotulo: "Reprovados", cor: "#a8231b" },
];
const EIXO = { fill: "#475963", fontSize: 12 };
const TIP = { borderRadius: 12, border: "1px solid #ddd6c6" };
const media = (l) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : null);
const r1 = (v) => (v === null ? null : Math.round(v * 10) / 10);
const primeiroNome = (n) => formatarNome(n);

function quebrar(texto, max) {
  const linhas = [];
  let atual = "";
  for (const palavra of String(texto).split(" ")) {
    if (atual && (atual + " " + palavra).length > max) {
      linhas.push(atual);
      atual = palavra;
    } else atual = atual ? atual + " " + palavra : palavra;
  }
  if (atual) linhas.push(atual);
  return linhas;
}

function useEstreito() {
  const [e, setE] = useState(() => typeof window !== "undefined" && window.innerWidth < 640);
  useEffect(() => {
    const f = () => setE(window.innerWidth < 640);
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);
  return e;
}

function NomeEixo({ x, y, payload, max }) {
  const linhas = quebrar(payload.value, max);
  return (
    <text x={x - 6} y={y} textAnchor="end" fill={EIXO.fill} fontSize={EIXO.fontSize}>
      {linhas.map((l, i) => <tspan key={i} x={x - 6} dy={i === 0 ? `${-(linhas.length - 1) * 0.55 + 0.35}em` : "1.1em"}>{l}</tspan>)}
    </text>
  );
}

function Quadro({ id, titulo, desc, icon: Icon, children, tabela }) {
  return (
    <figure className="rounded-2xl border border-line bg-white p-4 sm:p-5" aria-labelledby={id}>
      <h2 id={id} className="flex items-center gap-2 text-xl font-bold">{Icon && <Icon className="size-5 text-signal" aria-hidden="true" />} {titulo}</h2>
      {desc && <p className="mb-3 text-sm text-muted">{desc}</p>}
      {children}
      {tabela}
    </figure>
  );
}

function TabelaSimples({ legenda, colunas, linhas }) {
  return (
    <details className="mt-3">
      <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold text-signal">Ver os valores em tabela</summary>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{legenda}</caption>
          <thead className="bg-neutral-soft text-xs font-bold tracking-wide uppercase">
            <tr>{colunas.map((c) => <th key={c} scope="col" className="px-3 py-2">{c}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-line">
            {linhas.map((l, i) => (
              <tr key={i}>{l.map((v, j) => (j === 0 ? <th key={j} scope="row" className="px-3 py-2 font-semibold">{v}</th> : <td key={j} className="num px-3 py-2">{v}</td>))}</tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

function RankingChart({ dados, cor, metrica, referencia }) {
  const sufixo = metrica === "freq" ? "%" : "";
  const dominio = metrica === "freq" ? [0, 100] : [0, 10];
  const estreito = useEstreito();
  const largura = estreito ? 124 : 210;
  const max = estreito ? 18 : 32;
  return (
    <div style={{ height: Math.max(180, dados.length * (estreito ? 56 : 44) + 50) }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={dados} layout="vertical" margin={{ top: 4, right: 28, bottom: 0, left: 0 }}>
          <CartesianGrid stroke="#e6e0d2" strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" domain={dominio} tick={EIXO} unit={sufixo} />
          <YAxis type="category" dataKey="nome" width={largura} tick={<NomeEixo max={max} />} interval={0} />
          <Tooltip formatter={(v) => [`${fmt1(v)}${sufixo}`, metrica === "freq" ? "Frequência" : "Média"]} labelFormatter={(_, p) => p?.[0]?.payload?.completo || ""} contentStyle={TIP} />
          <ReferenceLine x={referencia.valor} stroke="#a8231b" strokeDasharray="6 4" />
          <Bar dataKey="valor" fill={cor} radius={[0, 6, 6, 0]} isAnimationActive={false} label={{ position: "right", fill: "#0c1f2c", fontSize: 12, formatter: (v) => fmt1(v) }} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function SituacaoChart({ dados }) {
  return (
    <div style={{ height: Math.max(200, dados.length * 46 + 70) }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={dados} layout="vertical" margin={{ top: 4, right: 16, bottom: 0, left: 0 }}>
          <CartesianGrid stroke="#e6e0d2" strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" allowDecimals={false} tick={EIXO} />
          <YAxis type="category" dataKey="nome" width={104} tick={EIXO} interval={0} />
          <Tooltip contentStyle={TIP} />
          <Legend wrapperStyle={{ fontSize: 13 }} />
          {SITUACOES.map((s) => <Bar key={s.id} dataKey={s.id} name={s.rotulo} stackId="a" fill={s.cor} isAnimationActive={false} />)}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

const contarSituacoes = (alunos, comp, c) => {
  const cont = Object.fromEntries(SITUACOES.map((s) => [s.id, 0]));
  for (const a of alunos) {
    const st = analisarNotas(a, comp, c).status;
    if (st in cont) cont[st]++;
  }
  return cont;
};

function topLista(alunos, comp, c, turma, metrica, comTurma) {
  if (metrica === "notas") {
    return rankingComponente(alunos, comp, c, turma).slice(0, 10).map((x) => ({ nome: comTurma ? `${primeiroNome(x.aluno.nome)} · ${x.aluno.turma}` : primeiroNome(x.aluno.nome), completo: `${formatarNome(x.aluno.nome)} — turma ${x.aluno.turma}`, valor: r1(x.notas.media) }));
  }
  return alunos
    .filter((a) => (turma === "todas" || a.turma === turma) && componentesDaTurma(a.turma).includes(comp))
    .map((a) => ({ a, f: analisarFreq(a, comp, c).media }))
    .filter((x) => x.f !== null)
    .sort((x, y) => y.f - x.f)
    .slice(0, 10)
    .map((x) => ({ nome: comTurma ? `${primeiroNome(x.a.nome)} · ${x.a.turma}` : primeiroNome(x.a.nome), completo: `${formatarNome(x.a.nome)} — turma ${x.a.turma}`, valor: r1(x.f) }));
}

/* ----- Por turma ----- */
function PorTurma({ alunos, c, turma, metrica }) {
  const comps = componentesDaTurma(turma);
  const lista = alunos.filter((a) => a.turma === turma);
  if (!lista.length) return <Vazio icon={Users} titulo={`A turma ${turma} ainda não tem alunos`} acao={<Link to="/importar" className={botao("sinal")}><FileUp className="size-5" aria-hidden="true" /> Importar PDFs</Link>}>Importe os PDFs desta turma para ver os gráficos.</Vazio>;
  const ref = metrica === "freq" ? { valor: c.freqMin } : { valor: c.media };
  const situ = comps.map((k) => ({ nome: COMPONENTES[k].curto, ...contarSituacoes(lista, k, c) })).filter((d) => SITUACOES.some((s) => d[s.id] > 0));
  return (
    <div className="grid gap-5 xl:grid-cols-2">
      {comps.map((k) => {
        const dados = topLista(lista, k, c, turma, metrica, false);
        return (
          <Quadro key={k} id={`t-${k}`} icon={Trophy} titulo={`${COMPONENTES[k].nome}: ${metrica === "freq" ? "maiores frequências" : "maiores médias"}`} desc={`Até 10 alunos da turma ${turma}, com o nome completo. A linha vermelha é o mínimo para passar.`} tabela={dados.length ? <TabelaSimples legenda={`Ranking de ${COMPONENTES[k].nome} na turma ${turma}`} colunas={["Aluno", metrica === "freq" ? "Frequência (%)" : "Média"]} linhas={dados.map((d) => [d.completo, fmt1(d.valor)])} /> : null}>
            {dados.length ? <RankingChart dados={dados} cor={COMPONENTES[k].cor} metrica={metrica} referencia={ref} /> : <p className="rounded-xl bg-neutral-soft p-4 text-center text-sm text-muted">Ainda não há {metrica === "freq" ? "frequências" : "notas"} neste componente.</p>}
          </Quadro>
        );
      })}
      {situ.length > 0 && (
        <div className="xl:col-span-2">
          <Quadro id="t-situ" icon={ChartColumn} titulo={`Situação dos alunos — turma ${turma}`} desc="Quantos alunos estão em cada situação de notas, por componente." tabela={<TabelaSimples legenda="Situação dos alunos por componente" colunas={["Componente", ...SITUACOES.map((s) => s.rotulo)]} linhas={situ.map((d) => [d.nome, ...SITUACOES.map((s) => d[s.id])])} />}>
            <SituacaoChart dados={situ} />
          </Quadro>
        </div>
      )}
    </div>
  );
}

/* ----- Por curso (componente) ----- */
function PorCurso({ alunos, c, comp, metrica }) {
  const turmas = TURMAS.filter((t) => t.componentes.includes(comp) && alunos.some((a) => a.turma === t.codigo));
  if (!turmas.length) return <Vazio icon={ChartColumn} titulo={`Ainda não há dados de ${COMPONENTES[comp].nome}`} acao={<Link to="/importar" className={botao("sinal")}><FileUp className="size-5" aria-hidden="true" /> Importar PDFs</Link>}>Importe os PDFs deste componente para ver os gráficos.</Vazio>;
  const ref = metrica === "freq" ? { valor: c.freqMin } : { valor: c.media };
  const dadosTop = topLista(alunos, comp, c, "todas", metrica, true);
  const porTurma = turmas.map((t) => {
    const l = alunos.filter((a) => a.turma === t.codigo);
    const vals = l.map((a) => (metrica === "freq" ? analisarFreq(a, comp, c).media : analisarNotas(a, comp, c).media)).filter((v) => v !== null);
    return { nome: `Turma ${t.codigo}`, valor: r1(media(vals)), alunos: l.length };
  });
  const situ = turmas.map((t) => ({ nome: `Turma ${t.codigo}`, ...contarSituacoes(alunos.filter((a) => a.turma === t.codigo), comp, c) }));
  const sufixo = metrica === "freq" ? "%" : "";
  const rotuloMetrica = metrica === "freq" ? "Frequência média" : "Média das notas";
  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <Quadro id="c-top" icon={Trophy} titulo={metrica === "freq" ? "Maiores frequências do curso" : "Maiores médias do curso"} desc="Os 10 melhores entre todas as turmas. O número depois do nome é a turma." tabela={dadosTop.length ? <TabelaSimples legenda="Ranking do curso" colunas={["Aluno", metrica === "freq" ? "Frequência (%)" : "Média"]} linhas={dadosTop.map((d) => [d.completo, fmt1(d.valor)])} /> : null}>
        {dadosTop.length ? <RankingChart dados={dadosTop} cor={COMPONENTES[comp].cor} metrica={metrica} referencia={ref} /> : <p className="rounded-xl bg-neutral-soft p-4 text-center text-sm text-muted">Ainda não há {metrica === "freq" ? "frequências" : "notas"} neste componente.</p>}
      </Quadro>
      <Quadro id="c-turmas" icon={ChartColumn} titulo={`${rotuloMetrica} por turma`} desc="Compara as turmas que cursam este componente." tabela={<TabelaSimples legenda={`${rotuloMetrica} por turma`} colunas={["Turma", "Alunos", rotuloMetrica]} linhas={porTurma.map((d) => [d.nome, d.alunos, d.valor === null ? "—" : `${fmt1(d.valor)}${sufixo}`])} />}>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={porTurma} margin={{ top: 16, right: 12, bottom: 0, left: -12 }}>
              <CartesianGrid stroke="#e6e0d2" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="nome" tick={EIXO} />
              <YAxis domain={metrica === "freq" ? [0, 100] : [0, 10]} tick={EIXO} unit={sufixo} />
              <Tooltip formatter={(v) => [`${fmt1(v)}${sufixo}`, rotuloMetrica]} contentStyle={TIP} />
              <ReferenceLine y={ref.valor} stroke="#a8231b" strokeDasharray="6 4" />
              <Bar dataKey="valor" name={rotuloMetrica} fill={COMPONENTES[comp].cor} radius={[6, 6, 0, 0]} isAnimationActive={false} label={{ position: "top", fill: "#0c1f2c", fontSize: 12, formatter: (v) => fmt1(v) }} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Quadro>
      <div className="xl:col-span-2">
        <Quadro id="c-situ" icon={Users} titulo="Situação dos alunos por turma" desc="Quantos alunos estão em cada situação de notas neste componente." tabela={<TabelaSimples legenda="Situação dos alunos por turma" colunas={["Turma", ...SITUACOES.map((s) => s.rotulo)]} linhas={situ.map((d) => [d.nome, ...SITUACOES.map((s) => d[s.id])])} />}>
          <SituacaoChart dados={situ} />
        </Quadro>
      </div>
    </div>
  );
}

export default function Graficos() {
  const { alunos, criterios, carregando } = useRadar();
  const [sp, setSp] = useSearchParams();
  const comps = listaComponentes();
  const visao = sp.get("visao") === "curso" ? "curso" : "turma";
  const metrica = sp.get("metrica") === "freq" ? "freq" : "notas";
  const turmasComDados = useMemo(() => TURMAS.filter((t) => alunos.some((a) => a.turma === t.codigo)).map((t) => t.codigo), [alunos]);
  const turma = TURMAS.some((t) => t.codigo === sp.get("turma")) ? sp.get("turma") : turmasComDados[0] || "100";
  const curso = comps.includes(sp.get("curso")) ? sp.get("curso") : "ia";
  const mudar = (k, v) => setSp((p) => { const n = new URLSearchParams(p); n.set(k, v); return n; }, { replace: true });

  if (carregando) return <p className="py-20 text-center text-muted" role="status">Carregando…</p>;

  return (
    <>
      <PageHeader eyebrow="Acompanhar" titulo="Gráficos dos destaques">
        Veja os melhores resultados e a situação dos alunos em gráficos, por turma ou por curso (componente).
      </PageHeader>

      <div className="mb-6 grid gap-4 rounded-2xl border border-line bg-white p-4 sm:p-5 md:grid-cols-[auto_1fr_auto] md:items-end">
        <div role="group" aria-label="Ver gráficos por" className="flex flex-wrap gap-2">
          {[["turma", "Por turma"], ["curso", "Por curso"]].map(([id, r]) => (
            <button key={id} type="button" aria-pressed={visao === id} onClick={() => mudar("visao", id)} className={cx("inline-flex min-h-11 items-center rounded-full border px-5 text-sm font-semibold transition-colors", visao === id ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-signal")}>{r}</button>
          ))}
        </div>
        {visao === "turma" ? (
          <Campo id="g-turma" rotulo="Turma"><SeletorTurma id="g-turma" valor={turma} onChange={(v) => mudar("turma", v)} /></Campo>
        ) : (
          <Campo id="g-curso" rotulo="Curso (componente)">
            <select id="g-curso" className={inputCls} value={curso} onChange={(e) => mudar("curso", e.target.value)}>
              {comps.map((k) => <option key={k} value={k}>{COMPONENTES[k].nome}</option>)}
            </select>
          </Campo>
        )}
        <div role="group" aria-label="O que mostrar" className="flex flex-wrap gap-2">
          {[["notas", "Notas"], ["freq", "Frequência"]].map(([id, r]) => (
            <button key={id} type="button" aria-pressed={metrica === id} onClick={() => mudar("metrica", id)} className={cx("inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold transition-colors", metrica === id ? "border-signal bg-signal text-white" : "border-line bg-white text-ink hover:border-signal")}>{r}</button>
          ))}
        </div>
      </div>

      {visao === "turma" ? <PorTurma alunos={alunos} c={criterios} turma={turma} metrica={metrica} /> : <PorCurso alunos={alunos} c={criterios} comp={curso} metrica={metrica} />}
    </>
  );
}
