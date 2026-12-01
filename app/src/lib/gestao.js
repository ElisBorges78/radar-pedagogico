// Consolida o que as áreas registraram (encaminhamentos, intervenções, avaliações e casos prioritários).
import { AREAS } from "./areas.js";

export const STATUS = ["Pendente", "Em andamento", "Resolvido"];

const vazia = (l, campos) => !campos.some((c) => (l?.[c] || "").trim());

export function chaveStatus(area, p, tipo, texto) {
  return `${area}|${p}|${tipo}|${(texto || "").trim().toLowerCase().slice(0, 60)}`;
}

export function consolidar(base) {
  const saida = { encaminhamentos: [], intervencoes: [], avaliacoes: [], prioritarios: [] };
  for (const a of AREAS) {
    const periodos = base?.areas?.[a.id]?.periodos || {};
    for (const [pk, dados] of Object.entries(periodos)) {
      const p = Number(pk);
      const meta = { area: a.id, areaNome: a.nome, p };
      (dados.gestao || []).filter((l) => !vazia(l, ["necessidade", "turma", "encaminhamento"])).forEach((l) => saida.encaminhamentos.push({ ...meta, ...l, chave: chaveStatus(a.id, p, "g", l.necessidade || l.encaminhamento) }));
      (dados.intervencoes || []).filter((l) => !vazia(l, ["acao", "objetivo"])).forEach((l) => saida.intervencoes.push({ ...meta, ...l, chave: chaveStatus(a.id, p, "i", l.acao || l.objetivo) }));
      (dados.avaliacao || []).filter((l) => !vazia(l, ["intervencao", "evidencias", "resultado"])).forEach((l) => saida.avaliacoes.push({ ...meta, ...l }));
      (dados.prioritarios || []).filter((l) => !vazia(l, ["nome"])).forEach((l) => saida.prioritarios.push({ ...meta, ...l }));
    }
  }
  const ordem = (x, y) => x.p - y.p || x.areaNome.localeCompare(y.areaNome, "pt-BR");
  for (const k of Object.keys(saida)) saida[k].sort(ordem);
  return saida;
}
