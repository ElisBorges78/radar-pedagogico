import { useMemo } from "react";
import { Link } from "react-router";
import { ArrowRight, Compass } from "lucide-react";
import { botao } from "./ui.jsx";
import { useRadar } from "../lib/store.jsx";
import { COMPONENTES, gerarAlertas, levantamento } from "../lib/domain.js";

// Descobre sozinho qual é o próximo passo mais útil, conforme os dados já enviados.
export function calcularProximoPasso(alunos, criterios) {
  if (!alunos.length) {
    return { titulo: "Envie os primeiros PDFs do diário", texto: "Comece pelo relatório de avaliação (notas) e pelo controle de frequência — pode enviar os dois juntos.", to: "/importar", acao: "Importar PDFs" };
  }
  const lev = levantamento(alunos, criterios);
  const turmasComAlunos = new Set(alunos.map((a) => a.turma));
  for (const l of lev.linhas) {
    if (!turmasComAlunos.has(l.turma)) continue;
    const tem = l.periodos.some((p) => p.com > 0);
    if (tem) continue;
    const oposto = lev.linhas.find((x) => x.turma === l.turma && x.comp === l.comp && x.tipo !== l.tipo);
    if (oposto && oposto.periodos.some((p) => p.com > 0)) {
      return {
        titulo: `Turma ${l.turma}: falta ${l.tipo === "notas" ? "o relatório de notas" : "o controle de frequência"} de ${COMPONENTES[l.comp].nome}`,
        texto: "Sem os dois, a projeção de aprovação fica incompleta. Envie o PDF que falta e ela se atualiza sozinha.",
        to: "/importar",
        acao: "Importar o que falta",
      };
    }
  }
  const { criticos } = gerarAlertas(alunos, criterios);
  if (criticos.length) {
    return {
      titulo: `${criticos.length} situação(ões) pedem ação urgente`,
      texto: "Veja quem está perto de reprovar por falta ou por nota e abra o painel do aluno para entender o motivo.",
      to: "#alertas",
      acao: "Ver alertas urgentes",
    };
  }
  if (lev.pct < 100) {
    return {
      titulo: "Complete o levantamento dos diários",
      texto: `${lev.completas} de ${lev.total} combinações de turma, componente e período já estão completas. Veja o que ainda falta importar.`,
      to: "/levantamento",
      acao: "Ver o que falta",
    };
  }
  return { titulo: "Tudo em dia", texto: "Todos os diários estão completos e não há casos urgentes. Exporte o PDF de uma turma para compartilhar.", to: "/alunos", acao: "Ir para os alunos" };
}

export default function ProximoPasso({ compacto = false }) {
  const { alunos, criterios, carregando } = useRadar();
  const passo = useMemo(() => (carregando ? null : calcularProximoPasso(alunos, criterios)), [alunos, criterios, carregando]);
  if (!passo) return null;
  const ancora = passo.to.startsWith("#");
  const Acao = ancora ? "a" : Link;
  const props = ancora ? { href: passo.to } : { to: passo.to };

  if (compacto) {
    return (
      <div className="rounded-2xl border border-radar/30 bg-ink-2 p-4 text-sm text-[#e9eef0]">
        <p className="flex items-center gap-2 font-semibold text-white"><Compass className="size-4" aria-hidden="true" /> Próximo passo</p>
        <p className="mt-1 text-[#c9d6dc]">{passo.titulo}</p>
        <Acao {...props} className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-radar underline underline-offset-4">
          {passo.acao} <ArrowRight className="size-4" aria-hidden="true" />
        </Acao>
      </div>
    );
  }

  return (
    <section aria-labelledby="proximo" className="mb-8 flex flex-col gap-4 rounded-2xl bg-ink p-5 text-white sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div className="max-w-2xl">
        <p className="flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-radar uppercase"><Compass className="size-4" aria-hidden="true" /> Seu próximo passo</p>
        <h2 id="proximo" className="mt-1 text-xl font-bold text-white sm:text-2xl">{passo.titulo}</h2>
        <p className="mt-1 text-[#d5e0e5]">{passo.texto}</p>
      </div>
      <Acao {...props} className={botao("claro", "shrink-0")}>
        {passo.acao} <ArrowRight className="size-5" aria-hidden="true" />
      </Acao>
    </section>
  );
}
