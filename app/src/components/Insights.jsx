import { useMemo } from "react";
import { Link } from "react-router";
import { ArrowRight, Lightbulb, CircleAlert, TriangleAlert, CircleCheck, Info } from "lucide-react";
import { cx } from "./ui.jsx";
import { gerarInsights } from "../lib/insights.js";

const TONS = {
  danger: { caixa: "border-danger/40 bg-danger-soft", texto: "text-danger", Icone: CircleAlert, nome: "Urgente" },
  warn: { caixa: "border-[#d9b36a] bg-warn-soft", texto: "text-warn", Icone: TriangleAlert, nome: "Atenção" },
  ok: { caixa: "border-ok/40 bg-ok-soft", texto: "text-ok", Icone: CircleCheck, nome: "Boa notícia" },
  info: { caixa: "border-line bg-white", texto: "text-signal", Icone: Info, nome: "Para observar" },
};

export default function Insights({ alunos, criterios }) {
  const lista = useMemo(() => gerarInsights(alunos, criterios), [alunos, criterios]);
  if (!lista.length) return null;
  return (
    <section aria-labelledby="insights" className="mb-8">
      <h2 id="insights" className="flex items-center gap-2 text-2xl font-bold"><Lightbulb className="size-6 text-signal" aria-hidden="true" /> O que os números estão dizendo</h2>
      <p className="mb-3 text-sm text-muted">Leituras automáticas dos dados importados, em linguagem simples. Elas se atualizam a cada importação.</p>
      <ul className="grid gap-3 md:grid-cols-2">
        {lista.map((i) => {
          const t = TONS[i.tom];
          return (
            <li key={i.id} className={cx("flex flex-col rounded-2xl border p-4", t.caixa)}>
              <p className={cx("flex items-center gap-1.5 text-xs font-bold tracking-wide uppercase", t.texto)}>
                <t.Icone className="size-4" aria-hidden="true" /> {t.nome}
              </p>
              <h3 className="mt-1 text-lg leading-snug font-bold text-ink">{i.titulo}</h3>
              <p className="mt-1 text-[0.95rem] text-ink">{i.texto}</p>
              {i.to && (
                <Link to={i.to} className="mt-3 inline-flex min-h-11 items-center gap-1.5 self-start font-semibold text-ink underline underline-offset-4 hover:text-signal">
                  {i.acao} <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
