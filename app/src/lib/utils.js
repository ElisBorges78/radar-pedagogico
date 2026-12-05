const pad = (n) => String(n).padStart(2, "0");

export const hojeISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const soData = (v) => (v ? String(v).slice(0, 10) : "");

export const toPbDate = (s) => (s ? `${s} 00:00:00.000Z` : "");

export const fmtData = (v) => {
  const s = soData(v);
  if (!s) return "—";
  const [y, m, d] = s.split("-");
  return `${d}/${m}/${y}`;
};

export const fmtDataHora = (v) => {
  if (!v) return "—";
  const d = new Date(String(v).replace(" ", "T"));
  if (Number.isNaN(d.getTime())) return fmtData(v);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const diasAte = (v) => {
  const s = soData(v);
  if (!s) return null;
  const [y, m, d] = s.split("-").map(Number);
  const [hy, hm, hd] = hojeISO().split("-").map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(hy, hm - 1, hd)) / 86400000);
};

export const addMeses = (iso, meses) => {
  if (!iso || !meses) return "";
  const [y, m, d] = iso.split("-").map(Number);
  const ultimoDia = new Date(Date.UTC(y, m - 1 + meses + 1, 0)).getUTCDate();
  const dt = new Date(Date.UTC(y, m - 1 + meses, Math.min(d, ultimoDia)));
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
};

export const fmtNum = (n) => Number(n || 0).toLocaleString("pt-BR");
export const fmtKm = (n) => `${fmtNum(n)} km`;
export const fmtMoeda = (n) =>
  Number(n || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const plural = (n, s, p) => `${n} ${n === 1 ? s : p}`;

export function statusRevisao(veiculo, ultima) {
  if (!ultima || (!ultima.proxima_data && !ultima.proxima_km)) {
    return { nivel: "sem", texto: "Nenhuma revisão agendada", ordem: 3, dias: null, kmRest: null };
  }
  const dias = ultima.proxima_data ? diasAte(ultima.proxima_data) : null;
  const kmRest = ultima.proxima_km ? ultima.proxima_km - (veiculo.km_atual || 0) : null;
  let nivel = "ok";
  if ((dias !== null && dias < 0) || (kmRest !== null && kmRest <= 0)) nivel = "atrasada";
  else if ((dias !== null && dias <= 30) || (kmRest !== null && kmRest <= 1000)) nivel = "proxima";

  const partes = [];
  if (dias !== null) {
    if (dias < 0) partes.push(`venceu há ${plural(-dias, "dia", "dias")}`);
    else if (dias === 0) partes.push("vence hoje");
    else partes.push(`em ${plural(dias, "dia", "dias")}`);
  }
  if (kmRest !== null) {
    if (kmRest <= 0) partes.push(`passou ${fmtKm(-kmRest)}`);
    else partes.push(`faltam ${fmtKm(kmRest)}`);
  }
  const texto = partes.join(" · ");
  return {
    nivel,
    texto: texto.charAt(0).toUpperCase() + texto.slice(1),
    ordem: { atrasada: 0, proxima: 1, ok: 2 }[nivel],
    dias: dias ?? 99999,
    kmRest,
  };
}

export const precisaRepor = (p) => (p.estoque_minimo || 0) > 0 && (p.quantidade || 0) <= p.estoque_minimo;

export const nivelEstoque = (p) => {
  const q = p.quantidade || 0;
  if (q <= 0) return "zerado";
  return precisaRepor(p) ? "baixo" : "ok";
};

// Cada pedido de compra é sempre de 15 unidades por peça.
export const LOTE_PEDIDO = 15;

export const quantidadeAComprar = () => LOTE_PEDIDO;
