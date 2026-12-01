// Imagens das questões: reduz o tamanho (a prova não fica pesada) e carrega o brasão do cabeçalho.
import logoUrl from "../assets/logo-prova.png";

export async function prepararImagem(blob, max = 900, corte) {
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise((ok, erro) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => erro(new Error("Não foi possível abrir esta imagem."));
      i.src = url;
    });
    const c0 = corte || { l: 0, t: 0, r: 0, b: 0 };
    const sx = Math.round(img.naturalWidth * c0.l);
    const sy = Math.round(img.naturalHeight * c0.t);
    const sw = Math.max(1, img.naturalWidth - sx - Math.round(img.naturalWidth * c0.r));
    const sh = Math.max(1, img.naturalHeight - sy - Math.round(img.naturalHeight * c0.b));
    const esc = Math.min(1, max / Math.max(sw, sh));
    const w = Math.max(1, Math.round(sw * esc));
    const h = Math.max(1, Math.round(sh * esc));
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
    return { dataUrl: c.toDataURL("image/jpeg", 0.85), w, h };
  } finally {
    URL.revokeObjectURL(url);
  }
}

let logo = null;
export async function carregarLogo() {
  if (logo) return logo;
  try {
    const resp = await fetch(logoUrl);
    if (!resp.ok || !/image/.test(resp.headers.get("content-type") || "")) return null;
    return await lerLogo(await resp.blob());
  } catch {
    return null; // sem o brasão a prova ainda sai
  }
}
async function lerLogo(blob) {
  const dataUrl = await new Promise((ok) => {
    const r = new FileReader();
    r.onload = () => ok(r.result);
    r.readAsDataURL(blob);
  });
  logo = { dataUrl, w: 720, h: 188 };
  return logo;
}

// Nota de 0 a 1 para saber se a figura serve numa prova impressa: descarta imagens escuras, chapadas
// (um fundo de uma cor só) ou finas demais; as mais claras e variadas ganham nota maior.
export async function avaliarImagem(blob) {
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise((ok, erro) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = erro;
      i.src = url;
    });
    const razao = img.naturalWidth / img.naturalHeight;
    if (img.naturalWidth < 160 || img.naturalHeight < 120 || razao > 3.2 || razao < 0.3) return 0;
    const L = 48;
    const c = document.createElement("canvas");
    c.width = L;
    c.height = Math.max(8, Math.round(L / razao));
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    const d = ctx.getImageData(0, 0, c.width, c.height).data;
    let soma = 0, soma2 = 0, escuros = 0, brancos = 0, n = 0;
    for (let k = 0; k < d.length; k += 4) {
      const y = 0.299 * d[k] + 0.587 * d[k + 1] + 0.114 * d[k + 2];
      soma += y;
      soma2 += y * y;
      if (y < 45) escuros++;
      if (y > 245) brancos++;
      n++;
    }
    const media = soma / n;
    const desvio = Math.sqrt(Math.max(0, soma2 / n - media * media));
    if (escuros / n > 0.35 || media < 80 || desvio < 14 || brancos / n > 0.97) return 0;
    return Math.min(1, desvio / 70) * 0.6 + Math.min(1, media / 200) * 0.4;
  } catch {
    return 0.3;
  } finally {
    URL.revokeObjectURL(url);
  }
}
