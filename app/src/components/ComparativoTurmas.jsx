import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BarChart3 } from "lucide-react";
import { cx } from "./ui.jsx";
import { COMPONENTES, TURMAS, analisarFreq, analisarNotas, componentesDaTurma, fmt1, listaComponentes } from "../lib/domain.js";

const media = (l) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : null);

const METRICAS = {
  notas: { rotulo: "Média das notas", sufixo: "", dominio: [0, 10], desc: "Média de notas de cada turma, por componente." },
  freq: { rotulo: "Frequência", sufixo: "%", dominio: [0, 100], desc: "Frequência média de cada turma, por componente." },
};

export default function ComparativoTurmas({ alunos, criterios }) {
  const [metrica, setMetrica] = useState("notas");
  const m = METRICAS[metrica];

  const { dados, tem } = useMemo(() => {
    const linhas = TURMAS.filter((t) => alunos.some((a) => a.turma === t.codigo)).map((t) => {
      const lista = alunos.filter((a) => a.turma === t.codigo);
      const linha = { turma: `Turma ${t.codigo}`, alunos: lista.length };
      for (const k of componentesDaTurma(t.codigo)) {
        const vals = lista
          .map((a) => (metrica === "notas" ? analisarNotas(a, k, criterios).media : analisarFreq(a, k, criterios).media))
          .filter((v) => typeof v === "number" && Number.isFinite(v));
        const v = media(vals);
        linha[k] = v === null ? null : Math.round(v * 10) / 10;
      }
      return linha;
    });
    return { dados: linhas, tem: linhas.some((l) => listaComponentes().some((k) => l[k] != null)) };
  }, [alunos, criterios, metrica]);

  if (!dados.length) return null;
  const referencia = metrica === "notas" ? { valor: criterios.media, rotulo: `Média mínima ${criterios.media}` } : { valor: criterios.freqMin, rotulo: `Mínimo ${criterios.freqMin}%` };
  const comps = listaComponentes().filter((k) => dados.some((d) => d[k] != null));

  return (
    <section aria-labelledby="comparativo" className="mb-8">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="comparativo" className="flex items-center gap-2 text-2xl font-bold"><BarChart3 className="size-6 text-signal" aria-hidden="true" /> Comparativo entre turmas</h2>
          <p className="text-sm text-muted">{m.desc} A linha vermelha é o mínimo para passar.</p>
        </div>
        <div role="group" aria-label="O que comparar" className="flex gap-2">
          {Object.entries(METRICAS).map(([id, x]) => (
            <button
              key={id}
              type="button"
              aria-pressed={metrica === id}
              onClick={() => setMetrica(id)}
              className={cx(
                "inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold transition-colors",
                metrica === id ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-signal",
              )}
            >
              {x.rotulo}
            </button>
          ))}
        </div>
      </div>

      <figure className="rounded-2xl border border-line bg-white p-4 sm:p-5">
        <figcaption className="sr-only">{m.rotulo} por turma e componente</figcaption>
        {tem ? (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dados} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
                <CartesianGrid stroke="#e6e0d2" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="turma" tick={{ fill: "#475963", fontSize: 12 }} />
                <YAxis domain={m.dominio} tick={{ fill: "#475963", fontSize: 12 }} unit={m.sufixo} />
                <Tooltip formatter={(v, n) => [`${fmt1(v)}${m.sufixo}`, n]} contentStyle={{ borderRadius: 12, border: "1px solid #ddd6c6" }} />
                <Legend wrapperStyle={{ fontSize: 13 }} />
                <ReferenceLine y={referencia.valor} stroke="#a8231b" strokeDasharray="6 4" label={{ value: referencia.rotulo, fill: "#a8231b", fontSize: 12, position: "insideTopRight" }} />
                {comps.map((k) => (
                  <Bar key={k} dataKey={k} name={COMPONENTES[k].nome} fill={COMPONENTES[k].cor} radius={[6, 6, 0, 0]} isAnimationActive={false} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="grid h-40 place-items-center rounded-xl bg-neutral-soft px-4 text-center text-sm text-muted">
            Ainda não há {metrica === "notas" ? "notas" : "frequências"} importadas para comparar. Importe os PDFs das turmas.
          </p>
        )}
        <details className="mt-4">
          <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold text-signal">Ver os valores em tabela</summary>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">{m.rotulo} por turma</caption>
              <thead className="bg-neutral-soft text-xs font-bold tracking-wide uppercase">
                <tr>
                  <th scope="col" className="px-3 py-2">Turma</th>
                  <th scope="col" className="px-3 py-2">Alunos</th>
                  {comps.map((k) => <th key={k} scope="col" className="px-3 py-2">{COMPONENTES[k].nome}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {dados.map((d) => (
                  <tr key={d.turma}>
                    <th scope="row" className="px-3 py-2 font-semibold">{d.turma}</th>
                    <td className="num px-3 py-2">{d.alunos}</td>
                    {comps.map((k) => <td key={k} className="num px-3 py-2">{d[k] == null ? "—" : `${fmt1(d[k])}${m.sufixo}`}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </figure>
    </section>
  );
}
