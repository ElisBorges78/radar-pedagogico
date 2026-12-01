import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { COMPONENTES, componentesDaTurma, inicioDe, analisarFreq, analisarNotas, rotuloPeriodo } from "../lib/domain.js";

function montarDados(aluno, c) {
  const comps = componentesDaTurma(aluno.turma);
  const inicio = Math.min(...comps.map((k) => inicioDe(aluno.turma, k, c)));
  return Array.from({ length: c.periodos - inicio + 1 }, (_, j) => {
    const i = j + inicio - 1;
    const linha = { periodo: rotuloPeriodo(i + 1, c, true) };
    for (const k of comps) {
      linha[`nota_${k}`] = analisarNotas(aluno, k, c).arr[i];
      linha[`freq_${k}`] = analisarFreq(aluno, k, c).arr[i];
    }
    return linha;
  });
}

const fmt = (v) => (typeof v === "number" ? v.toFixed(1).replace(".", ",") : "—");

function Grafico({ titulo, descricao, dados, comps, prefixo, dominio, referencia, sufixo }) {
  const tem = dados.some((d) => comps.some((k) => d[`${prefixo}_${k}`] !== null && d[`${prefixo}_${k}`] !== undefined));
  return (
    <figure className="rounded-2xl border border-line bg-white p-4 sm:p-5">
      <figcaption className="mb-3">
        <span className="font-display block text-lg font-bold">{titulo}</span>
        <span className="block text-sm text-muted">{descricao}</span>
      </figcaption>
      {tem ? (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={dados} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
              <CartesianGrid stroke="#e6e0d2" strokeDasharray="3 3" />
              <XAxis dataKey="periodo" tick={{ fill: "#475963", fontSize: 12 }} />
              <YAxis domain={dominio} tick={{ fill: "#475963", fontSize: 12 }} unit={sufixo} />
              <Tooltip formatter={(v, n) => [`${fmt(v)}${sufixo}`, n]} contentStyle={{ borderRadius: 12, border: "1px solid #ddd6c6" }} />
              <Legend wrapperStyle={{ fontSize: 13 }} />
              <ReferenceLine y={referencia.valor} stroke="#a8231b" strokeDasharray="6 4" label={{ value: referencia.rotulo, fill: "#a8231b", fontSize: 12, position: "insideTopRight" }} />
              {comps.map((k) => (
                <Line
                  key={k}
                  type="monotone"
                  dataKey={`${prefixo}_${k}`}
                  name={COMPONENTES[k].nome}
                  stroke={COMPONENTES[k].cor}
                  strokeWidth={3}
                  dot={{ r: 5 }}
                  activeDot={{ r: 7 }}
                  connectNulls
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p className="grid h-40 place-items-center rounded-xl bg-neutral-soft px-4 text-center text-sm text-muted">
          Ainda não há dados para desenhar este gráfico. Importe o PDF correspondente ou lance os valores abaixo.
        </p>
      )}
    </figure>
  );
}

export default function EvolucaoAluno({ aluno, criterios }) {
  const dados = montarDados(aluno, criterios);
  const comps = componentesDaTurma(aluno.turma);
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Grafico
        titulo="Evolução das notas"
        descricao={`Nota por ${criterios.nomePeriodo.toLowerCase()}. A linha tracejada é a média para aprovação.`}
        dados={dados}
        comps={comps}
        prefixo="nota"
        dominio={[0, 10]}
        referencia={{ valor: criterios.media, rotulo: `Média ${criterios.media}` }}
        sufixo=""
      />
      <Grafico
        titulo="Evolução da frequência"
        descricao="Percentual de presença. A linha tracejada é o mínimo exigido."
        dados={dados}
        comps={comps}
        prefixo="freq"
        dominio={[0, 100]}
        referencia={{ valor: criterios.freqMin, rotulo: `Mínimo ${criterios.freqMin}%` }}
        sufixo="%"
      />
    </div>
  );
}
