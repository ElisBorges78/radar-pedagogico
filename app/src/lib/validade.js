import { pb } from "./pb";

// Planos de acesso oferecidos. Os valores combinam com o proprietário, fora do site.
export const PLANOS_ACESSO = [
  { nome: "Mensal", dias: 30 },
  { nome: "Bimestral", dias: 60 },
  { nome: "Trimestral", dias: 90 },
  { nome: "Semestral", dias: 180 },
  { nome: "Anual", dias: 365 },
];

const DIA = 86400000;
const parse = (s) => (s ? new Date(String(s).replace(" ", "T")).getTime() : 0);

export function validade(expira) {
  if (!expira) return { sem: true, vencido: false, dias: null, data: "" };
  const t = parse(expira);
  const dias = Math.ceil((t - Date.now()) / DIA);
  return { sem: false, vencido: t <= Date.now(), dias, data: new Date(t).toLocaleDateString("pt-BR") };
}

export const dataExpira = (d) => new Date(Date.now() + d * DIA).toISOString().replace("T", " ");

export async function pedirRenovacao() {
  await pb.send("/api/pedir-renovacao", { method: "POST", body: {}, requestKey: null });
  await atualizarAcesso();
}

export async function atualizarAcesso() {
  await pb.collection("acessos").authRefresh({ requestKey: null });
}

export async function renovar(id, dias, plano) {
  return pb.send("/api/renovar", { method: "POST", body: { id, dias, plano }, requestKey: null });
}
