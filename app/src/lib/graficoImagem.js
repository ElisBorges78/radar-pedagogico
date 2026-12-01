// Desenha gráficos simples em imagem (PNG), para entrarem nos slides e no arquivo .pptx.
// Medida lógica 1160 × 475, a mesma proporção da área de gráfico do slide.
export const GW = 1160;
export const GH = 475;
export const CORES = ["#0b6e6e", "#c2570c", "#5b3fa0", "#1f5fa8", "#a3265b", "#4d6f12", "#8a5a00", "#006b8f"];
const TEXTO = "#0c1f2c";
const SUAVE = "#475963";
const GRADE = "#e3ded0";
const FAMILIA = 'Calibri, "Segoe UI", "Helvetica Neue", Arial, sans-serif';

const fonte = (c, px, peso = 600) => { c.font = `${peso} ${px}px ${FAMILIA}`; };

function cortar(c, t, larg) {
  let s = String(t);
  if (c.measureText(s).width <= larg) return s;
  while (s.length > 1 && c.measureText(`${s}…`).width > larg) s = s.slice(0, -1);
  return `${s.trimEnd()}…`;
}

function arredondado(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function novaTela() {
  const esc = 2;
  const cv = document.createElement("canvas");
  cv.width = GW * esc;
  cv.height = GH * esc;
  const c = cv.getContext("2d");
  c.scale(esc, esc);
  c.fillStyle = "#ffffff";
  arredondado(c, 1, 1, GW - 2, GH - 2, 18);
  c.fill();
  c.strokeStyle = "#ddd6c6";
  c.lineWidth = 2;
  c.stroke();
  c.textBaseline = "middle";
  return { cv, c };
}

const fim = (cv) => ({ dataUrl: cv.toDataURL("image/png"), w: GW, h: GH });

export function barrasHorizontais(itens, { cor = CORES[0], unidade = "" } = {}) {
  const { cv, c } = novaTela();
  const lista = itens.slice(0, 8);
  const x0 = 30, rotuloW = 330, xBarra = x0 + rotuloW + 14, xFim = GW - 110;
  const topo = 28, base = GH - 28;
  const h = Math.min(54, (base - topo) / Math.max(lista.length, 1));
  const max = Math.max(...lista.map((d) => d.valor), 1);
  lista.forEach((d, i) => {
    const y = topo + i * h + h / 2;
    fonte(c, 21, 600);
    c.fillStyle = TEXTO;
    c.textAlign = "left";
    c.fillText(cortar(c, d.nome, rotuloW), x0, y);
    const larg = Math.max(6, ((xFim - xBarra) * d.valor) / max);
    c.fillStyle = cor;
    arredondado(c, xBarra, y - h * 0.3, larg, h * 0.6, 8);
    c.fill();
    fonte(c, 22, 800);
    c.fillStyle = TEXTO;
    c.fillText(`${Number(d.valor).toLocaleString("pt-BR")}${unidade}`, xBarra + larg + 12, y);
  });
  return fim(cv);
}

export function barrasEmpilhadas(itens, series) {
  const { cv, c } = novaTela();
  const lista = itens.slice(0, 7);
  const x0 = 30, rotuloW = 250, xBarra = x0 + rotuloW + 14, xFim = GW - 40;
  const topo = 24, base = GH - 70;
  const h = Math.min(54, (base - topo) / Math.max(lista.length, 1));
  const max = Math.max(...lista.map((d) => series.reduce((a, s) => a + (d[s.id] || 0), 0)), 1);
  lista.forEach((d, i) => {
    const y = topo + i * h + h / 2;
    fonte(c, 21, 600);
    c.fillStyle = TEXTO;
    c.textAlign = "left";
    c.fillText(cortar(c, d.nome, rotuloW), x0, y);
    let x = xBarra;
    for (const s of series) {
      const v = d[s.id] || 0;
      if (!v) continue;
      const w = ((xFim - xBarra) * v) / max;
      c.fillStyle = s.cor;
      c.fillRect(x, y - h * 0.3, w, h * 0.6);
      if (w > 26) {
        fonte(c, 18, 800);
        c.fillStyle = "#ffffff";
        c.textAlign = "center";
        c.fillText(String(v), x + w / 2, y);
      }
      x += w;
    }
  });
  // legenda
  fonte(c, 18, 600);
  c.textAlign = "left";
  let lx = 30;
  const ly = GH - 32;
  for (const s of series) {
    const rot = cortar(c, s.nome, 200);
    const w = c.measureText(rot).width + 36;
    if (lx + w > GW - 20) break;
    c.fillStyle = s.cor;
    c.fillRect(lx, ly - 9, 18, 18);
    c.fillStyle = TEXTO;
    c.fillText(rot, lx + 26, ly);
    lx += w + 18;
  }
  return fim(cv);
}

export function rosca(itens, centroValor, centroRotulo) {
  const { cv, c } = novaTela();
  const total = itens.reduce((a, d) => a + d.valor, 0) || 1;
  const cx = 280, cy = GH / 2, R = 190, r = 112;
  let ang = -Math.PI / 2;
  for (const d of itens) {
    const fatia = (d.valor / total) * Math.PI * 2;
    c.beginPath();
    c.arc(cx, cy, R, ang, ang + fatia);
    c.arc(cx, cy, r, ang + fatia, ang, true);
    c.closePath();
    c.fillStyle = d.cor;
    c.fill();
    c.strokeStyle = "#ffffff";
    c.lineWidth = 3;
    c.stroke();
    ang += fatia;
  }
  c.textAlign = "center";
  fonte(c, 58, 800);
  c.fillStyle = TEXTO;
  c.fillText(String(centroValor), cx, cy - 14);
  fonte(c, 19, 600);
  c.fillStyle = SUAVE;
  c.fillText(centroRotulo, cx, cy + 32);
  const h = 92;
  const y0 = GH / 2 - ((itens.length - 1) * h) / 2;
  itens.forEach((d, i) => {
    const y = y0 + i * h;
    c.fillStyle = d.cor;
    arredondado(c, 560, y - 17, 34, 34, 8);
    c.fill();
    c.textAlign = "left";
    fonte(c, 28, 700);
    c.fillStyle = TEXTO;
    c.fillText(d.nome, 614, y - 14);
    fonte(c, 22, 600);
    c.fillStyle = SUAVE;
    c.fillText(`${d.valor} estudante(s) · ${Math.round((d.valor / total) * 100)}%`, 614, y + 18);
  });
  return fim(cv);
}

function colunas(c, itens, { x, w, titulo, max, ref, rotuloRef, unidade = "" }) {
  const topo = 78, base = GH - 56;
  fonte(c, 24, 800);
  c.fillStyle = TEXTO;
  c.textAlign = "left";
  c.fillText(titulo, x, 36);
  c.strokeStyle = GRADE;
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(x, base);
  c.lineTo(x + w, base);
  c.stroke();
  const n = Math.max(itens.length, 1);
  const slot = w / n;
  const largBarra = Math.min(slot * 0.6, 90);
  const y = (v) => base - ((base - topo) * Math.min(v, max)) / max;
  itens.forEach((d, i) => {
    const cxBarra = x + slot * i + slot / 2;
    const yv = y(d.valor);
    c.fillStyle = CORES[i % CORES.length];
    arredondado(c, cxBarra - largBarra / 2, yv, largBarra, base - yv, 6);
    c.fill();
    c.textAlign = "center";
    fonte(c, 21, 800);
    c.fillStyle = TEXTO;
    c.fillText(`${String(d.valor.toFixed(1)).replace(".", ",")}${unidade}`, cxBarra, yv - 14);
    fonte(c, 20, 600);
    c.fillText(d.nome, cxBarra, base + 26);
  });
  if (ref != null) {
    const yr = y(ref);
    c.strokeStyle = "#a8231b";
    c.lineWidth = 2.5;
    c.setLineDash([10, 7]);
    c.beginPath();
    c.moveTo(x, yr);
    c.lineTo(x + w, yr);
    c.stroke();
    c.setLineDash([]);
    fonte(c, 17, 700);
    c.fillStyle = "#a8231b";
    c.textAlign = "right";
    c.fillText(rotuloRef, x + w, yr - 12);
  }
}

// Um ou dois painéis de colunas lado a lado.
export function colunasPaineis(paineis) {
  const { cv, c } = novaTela();
  const n = paineis.length;
  const total = GW - 60;
  const gap = 50;
  const w = (total - gap * (n - 1)) / n;
  paineis.forEach((p, i) => colunas(c, p.itens, { ...p, x: 30 + i * (w + gap), w }));
  return fim(cv);
}
