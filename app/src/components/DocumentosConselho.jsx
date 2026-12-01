import { FileText } from "lucide-react";
import { Badge, Card } from "./ui.jsx";
import { resumoDoDocumento } from "../lib/documentos.js";
import { ehAtencao, ehUrgente, resumoAluno } from "../lib/domain.js";

// Situação do estudante nos dados já importados (para cruzar com o que o documento diz).
export function situacaoDoCitado(c, alunos, criterios) {
  const a = alunos.find((x) => x.id === c.id);
  if (!a) return null;
  const r = resumoAluno(a, criterios);
  if (r.situacao === "sem-dados" && r.freqStatus === "sem-dados") return { tom: "neutral", rotulo: "Sem notas importadas" };
  if (ehUrgente(r)) return { tom: "danger", rotulo: "Situação urgente" };
  if (ehAtencao(r)) return { tom: "warn", rotulo: "Atenção" };
  return { tom: "ok", rotulo: "Regular nos dados" };
}

export function CartaoDocumento({ doc, alunos, criterios, controle }) {
  return (
    <Card>
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="flex items-center gap-2 font-bold"><FileText className="size-5 shrink-0 text-signal" aria-hidden="true" /> <span className="truncate">{doc.nome}</span></p>
          <p className="text-sm text-muted">{resumoDoDocumento(doc)}</p>
        </div>
        {controle}
      </div>
      {doc.temas.length > 0 && (
        <ul className="grid gap-3 md:grid-cols-2">
          {doc.temas.slice(0, 4).map((t) => (
            <li key={t.id} className="rounded-xl border border-line bg-paper p-3">
              <p className="mb-1 flex items-center justify-between gap-2 text-sm font-bold">{t.titulo} <Badge tom="signal">{t.total} trecho(s)</Badge></p>
              <ul className="list-disc space-y-1 pl-5 text-sm">
                {t.frases.slice(0, 2).map((f) => <li key={f}>{f}</li>)}
              </ul>
            </li>
          ))}
        </ul>
      )}
      {doc.citados.length > 0 && (
        <div className="mt-3">
          <p className="mb-1 text-sm font-bold">Estudantes citados ({doc.citados.length})</p>
          <ul className="flex flex-wrap gap-2">
            {doc.citados.slice(0, 12).map((c) => {
              const s = situacaoDoCitado(c, alunos, criterios);
              return (
                <li key={c.id} className="flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 text-sm">
                  <span className="font-medium">{c.nome}</span>
                  <span className="text-muted">· {c.turma}</span>
                  {s && <Badge tom={s.tom}>{s.rotulo}</Badge>}
                </li>
              );
            })}
          </ul>
          {doc.citados.length > 12 && <p className="mt-1 text-xs text-muted">E mais {doc.citados.length - 12} na apresentação.</p>}
        </div>
      )}
    </Card>
  );
}

export function dataBR(iso) {
  const [a, m, d] = String(iso || "").split("-");
  return a && m && d ? `${d}/${m}/${a}` : "";
}
