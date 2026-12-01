import { Link } from "react-router";
import { twMerge } from "tailwind-merge";
import { CircleCheck, CircleAlert, TriangleAlert, CircleX, Circle, Hourglass, RotateCcw, TrendingUp, CircleHelp } from "lucide-react";
import { TURMAS } from "../lib/domain.js";

export const cx = twMerge;

const TONS = {
  ok: "bg-ok-soft text-ok",
  danger: "bg-danger-soft text-danger",
  warn: "bg-warn-soft text-warn",
  signal: "bg-signal-soft text-signal",
  neutral: "bg-neutral-soft text-muted",
};

export function Badge({ tom = "neutral", icon: Icon, children, className }) {
  return (
    <span className={cx("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold leading-none whitespace-nowrap", TONS[tom], className)}>
      {Icon && <Icon className="size-3.5 shrink-0" aria-hidden="true" />}
      {children}
    </span>
  );
}

const NOTA = {
  aprovado: ["ok", CircleCheck, "Aprovado"],
  reprovado: ["danger", CircleX, "Reprovado"],
  recuperacao: ["warn", RotateCcw, "Recuperação"],
  risco: ["warn", TriangleAlert, "Em risco"],
  andamento: ["signal", TrendingUp, "Em andamento"],
  "sem-dados": ["neutral", Hourglass, "Sem notas"],
};
const FREQ = {
  reprovado: ["danger", CircleX, "Reprovado por falta"],
  critica: ["danger", CircleAlert, "Frequência crítica"],
  atencao: ["warn", TriangleAlert, "Atenção"],
  regular: ["ok", CircleCheck, "Regular"],
  "sem-dados": ["neutral", Hourglass, "Sem frequência"],
};
const SITUACAO = {
  "reprovado-falta": ["danger", CircleX, "Reprovado por falta"],
  reprovado: ["danger", CircleX, "Reprovado"],
  recuperacao: ["warn", RotateCcw, "Recuperação"],
  aprovado: ["ok", CircleCheck, "Aprovado"],
  andamento: ["signal", TrendingUp, "Em andamento"],
  "sem-dados": ["neutral", Circle, "Sem dados"],
};

export function BadgeNota({ status, className }) {
  const [t, i, l] = NOTA[status] || NOTA["sem-dados"];
  return <Badge tom={t} icon={i} className={className}>{l}</Badge>;
}
export function BadgeFreq({ status, className }) {
  const [t, i, l] = FREQ[status] || FREQ["sem-dados"];
  return <Badge tom={t} icon={i} className={className}>{l}</Badge>;
}
export function BadgeSituacao({ status, className }) {
  const [t, i, l] = SITUACAO[status] || SITUACAO["sem-dados"];
  return <Badge tom={t} icon={i} className={className}>{l}</Badge>;
}

export function Card({ className, children, as: Tag = "div", ...rest }) {
  return (
    <Tag className={cx("rounded-2xl border border-line bg-white p-5 shadow-xs", className)} {...rest}>
      {children}
    </Tag>
  );
}

export function PageHeader({ eyebrow, titulo, children, acoes }) {
  return (
    <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow && <p className="mb-1 text-xs font-bold tracking-[0.14em] text-signal uppercase">{eyebrow}</p>}
        <h1 className="text-3xl font-extrabold leading-tight text-balance sm:text-4xl">{titulo}</h1>
        {children && <p className="mt-2 text-base text-muted text-pretty">{children}</p>}
      </div>
      {acoes && <div className="flex flex-wrap gap-2">{acoes}</div>}
    </header>
  );
}

const BTN = {
  primario: "bg-ink text-white hover:bg-ink-2 border border-ink",
  sinal: "bg-signal text-white hover:bg-[#095a5a] border border-signal",
  claro: "bg-white text-ink hover:bg-neutral-soft border border-line",
  perigo: "bg-white text-danger hover:bg-danger-soft border border-danger",
};
export function botao(variante = "primario", extra) {
  return cx(
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50",
    BTN[variante],
    extra,
  );
}

export function Campo({ id, rotulo, children, dica, className }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{rotulo}</label>
      {children}
      {dica && <p className="mt-1 text-xs text-muted">{dica}</p>}
    </div>
  );
}

export const inputCls = "min-h-11 w-full rounded-xl border border-[#9a9380] bg-white px-3 py-2 text-base text-ink";

export function SeletorTurma({ id, valor, onChange, incluirTodas = false, rotuloTodas = "Todas as turmas", className }) {
  return (
    <select id={id} value={valor} onChange={(e) => onChange(e.target.value)} className={cx(inputCls, className)}>
      {incluirTodas && <option value="todas">{rotuloTodas}</option>}
      <optgroup label="1ª série">
        {TURMAS.filter((t) => t.serie === 1).map((t) => (
          <option key={t.codigo} value={t.codigo}>Turma {t.codigo}</option>
        ))}
      </optgroup>
      <optgroup label="2ª série">
        {TURMAS.filter((t) => t.serie === 2).map((t) => (
          <option key={t.codigo} value={t.codigo}>Turma {t.codigo}</option>
        ))}
      </optgroup>
    </select>
  );
}

export function Vazio({ icon: Icon, titulo, children, acao }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-[#b9b19b] bg-white/60 px-6 py-10 text-center">
      {Icon && <Icon className="mx-auto mb-3 size-9 text-signal" aria-hidden="true" />}
      <h2 className="text-xl font-bold">{titulo}</h2>
      {children && <p className="mx-auto mt-2 max-w-md text-muted">{children}</p>}
      {acao && <div className="mt-5 flex justify-center">{acao}</div>}
    </div>
  );
}

export function Barra({ pct, className }) {
  return (
    <div className={cx("h-3 w-full overflow-hidden rounded-full bg-neutral-soft", className)} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progresso">
      <div className="h-full rounded-full bg-signal transition-all" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Legenda({ className }) {
  const itens = [
    ["Aprovado", "ok", "A média projetada já alcança o mínimo para passar."],
    ["Em andamento", "signal", "Ainda faltam avaliações; a projeção mostra quanto o aluno precisa tirar."],
    ["Recuperação", "warn", "A média ficou abaixo do mínimo, mas dentro da faixa de recuperação."],
    ["Reprovado", "danger", "Mesmo com a nota máxima nas avaliações restantes, não alcança a média."],
    ["Reprovado por falta", "danger", "A frequência ficou abaixo do mínimo exigido, independentemente das notas."],
    ["Frequência crítica / Atenção", "warn", "A frequência está perto do limite: dá tempo de agir."],
  ];
  return (
    <details className={cx("group rounded-2xl border border-line bg-white", className)}>
      <summary className="flex min-h-11 cursor-pointer items-center gap-2 px-4 py-2 font-semibold text-ink">
        <CircleHelp className="size-5 text-signal" aria-hidden="true" /> O que significa cada situação?
      </summary>
      <ul className="grid gap-3 border-t border-line p-4 sm:grid-cols-2">
        {itens.map(([nome, tom, texto]) => (
          <li key={nome} className="flex flex-col items-start gap-1">
            <Badge tom={tom}>{nome}</Badge>
            <span className="text-sm text-muted">{texto}</span>
          </li>
        ))}
      </ul>
      <p className="px-4 pb-4 text-sm text-muted">Os limites (média, recuperação e frequência mínima) podem ser ajustados em <Link to="/criterios" className="font-semibold text-signal underline underline-offset-4">Critérios</Link>.</p>
    </details>
  );
}
