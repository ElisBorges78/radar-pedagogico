import { useEffect, useRef, useState } from "react";
import { estiloInfo, tamanhoLista, partirTermo, layoutConteudo, geometriaCartoes, decoracao } from "../lib/slides.js";

function Texto({ p }) {
  const [t, r] = partirTermo(p);
  return t ? <><strong>{t}: </strong>{r}</> : p;
}

// Desenha o slide em um palco de 1280 × 720 px (as mesmas medidas do arquivo .pptx: 1 polegada = 96 px)
// e o palco é reduzido ou ampliado para caber no espaço disponível.
const P = 96;
const pt = (n) => `${(n * 4) / 3}px`;
const FONTE = "Calibri, 'Segoe UI', 'Helvetica Neue', Arial, system-ui, sans-serif";

const caixa = (x, y, w, h, extra = {}) => ({ position: "absolute", left: x * P, top: y * P, width: w * P, height: h * P, ...extra });
const centro = { display: "flex", alignItems: "center" };
const zera = { margin: 0, padding: 0 };

function Circulos({ E }) {
  return (
    <>
      <div aria-hidden="true" style={caixa(9.6, -1.6, 6.4, 6.4, { borderRadius: "50%", border: `3px solid ${E.hex(E.destaque, 0.7)}` })} />
      <div aria-hidden="true" style={caixa(10.6, 4.1, 4.2, 4.2, { borderRadius: "50%", background: E.hex(E.destaque2, 0.22) })} />
    </>
  );
}

function Ornamentos({ tipo, E }) {
  return (
    <div aria-hidden="true">
      {decoracao(tipo, E).map((f, i) => (
        <div
          key={i}
          style={caixa(f.x, f.y, f.w, f.h, {
            background: `#${f.cor}`,
            borderRadius: f.geom === "roundRect" ? Math.round(f.h * P * (f.adj / 100000)) + 4 : 0,
            clipPath: f.geom === "triangle" ? (f.inv ? "polygon(0 0, 100% 0, 50% 100%)" : "polygon(50% 0, 100% 100%, 0 100%)") : undefined,
          })}
        />
      ))}
    </div>
  );
}

function Palco({ s, idx, total, assunto, estilo }) {
  const base = estiloInfo(estilo);
  const E = {
    ...base,
    hex: (c, a) => {
      const n = parseInt(c, 16);
      return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
    },
  };
  const c = (v) => `#${v}`;
  const tit = String(s.titulo || "").trim();
  const pontos = (s.pontos || []).map((p) => String(p).trim()).filter(Boolean);
  const fundo = ["capa", "fim", "destaque"].includes(s.tipo) ? E.escuro : E.claro;
  const raiz = { position: "relative", width: 1280, height: 720, overflow: "hidden", background: c(fundo), fontFamily: FONTE, color: c(fundo === E.escuro ? E.textoEscuro : E.textoClaro) };

  const orn = !!E.ornamento;
  const rodape = orn ? (
    <>
      <div style={caixa(0.9, 7.1, 9, 0.4, { ...centro, fontSize: pt(12), letterSpacing: "0.12em", textTransform: "uppercase", color: c(E.textoEscuro) })}>{assunto}</div>
      <div style={caixa(11.4, 7.1, 1.5, 0.4, { ...centro, justifyContent: "flex-end", fontSize: pt(12), color: c(E.textoEscuro) })}>{idx + 1} / {total}</div>
    </>
  ) : (
    <>
      <div style={caixa(0.9, 6.95, 8, 0.35, { ...centro, fontSize: pt(12), color: c(E.suave) })}>{assunto}</div>
      <div style={caixa(11.4, 6.95, 1.5, 0.35, { ...centro, justifyContent: "flex-end", fontSize: pt(12), color: c(E.suave) })}>{idx + 1} / {total}</div>
    </>
  );
  const cabeca = orn ? (
    <>
      <Ornamentos tipo={s.tipo} E={E} />
      <h2 style={{ ...zera, ...caixa(0.9, 0.5, 11.5, 1.0, { ...centro, justifyContent: "center", textAlign: "center", textTransform: "uppercase" }), fontSize: pt(tit.length > 48 ? 28 : 36), fontWeight: 700, lineHeight: 1.05, color: c(E.textoClaro) }}>{tit}</h2>
    </>
  ) : (
    <>
      <div aria-hidden="true" style={caixa(0, 0, 0.35, 7.5, { background: c(E.marca) })} />
      <h2 style={{ ...zera, ...caixa(0.9, 0.45, 11.6, 1.0, centro), fontSize: pt(tit.length > 48 ? 30 : 38), fontWeight: 700, lineHeight: 1.05 }}>{tit}</h2>
      <div aria-hidden="true" style={caixa(0.95, 1.5, 0.9, 0.07, { background: c(E.marca) })} />
    </>
  );

  if (s.tipo === "capa") {
    const n = tit.length;
    return (
      <div style={raiz}>
        {orn ? <Ornamentos tipo="capa" E={E} /> : <Circulos E={E} />}
        {orn && s.rotulo && <div aria-hidden="true" style={caixa(0.9, 0.85, 5.6, 0.62, { background: c(E.destaque), borderRadius: 10 })} />}
        {s.rotulo && <p style={{ ...zera, ...caixa(0.9, orn ? 0.85 : 1.3, orn ? 5.6 : 8, orn ? 0.62 : 0.5, { ...centro, justifyContent: orn ? "center" : "flex-start" }), fontSize: pt(20), fontWeight: 700, color: c(orn ? E.textoClaro : E.destaque), textTransform: "uppercase" }}>{s.rotulo}</p>}
        {!orn && <div aria-hidden="true" style={caixa(0.95, 1.95, 1.1, 0.09, { background: c(E.destaque) })} />}
        <h2 style={{ ...zera, ...caixa(0.9, orn ? 1.8 : 2.3, orn ? 11.5 : 8.4, orn ? 3.3 : 2.9, orn ? { display: "flex", alignItems: "center" } : {}), fontSize: pt(n <= 24 ? 60 : n <= 40 ? 50 : n <= 64 ? 42 : 34), fontWeight: 700, lineHeight: 0.98, textTransform: orn ? "uppercase" : undefined }}>{tit}</h2>
        {orn && s.subtitulo && <div aria-hidden="true" style={caixa(0.9, 5.3, 11.5, 1.0, { background: c(E.marca), borderRadius: 10 })} />}
        {s.subtitulo && <p style={{ ...zera, ...caixa(0.9, orn ? 5.3 : 5.45, orn ? 11.5 : 8.4, orn ? 1.0 : 0.9, orn ? { ...centro, justifyContent: "center", textAlign: "center" } : {}), fontSize: pt(22), fontWeight: orn ? 700 : 400 }}>{s.subtitulo}</p>}
      </div>
    );
  }

  if (s.tipo === "fim") {
    const extra = [s.subtitulo, ...pontos].filter(Boolean);
    return (
      <div style={raiz}>
        {orn ? <Ornamentos tipo="fim" E={E} /> : <Circulos E={E} />}
        <div aria-hidden="true" style={caixa(0.95, 2.2, 1.1, 0.09, { background: c(E.destaque) })} />
        <h2 style={{ ...zera, ...caixa(0.9, 2.5, 8.4, 1.7, centro), fontSize: pt(tit.length > 14 ? 54 : 80), fontWeight: 700 }}>{tit}</h2>
        <p style={{ ...zera, ...caixa(0.9, 4.4, 8.4, 0.7), fontSize: pt(28), fontWeight: 700, color: c(E.destaque) }}>Obrigado pela atenção!</p>
        {extra.length > 0 && <div style={caixa(0.9, 5.2, 8.4, 1.3, { fontSize: pt(22) })}>{extra.map((t) => <p key={t} style={{ ...zera, marginBottom: 4 }}>{t}</p>)}</div>}
      </div>
    );
  }

  if (s.tipo === "destaque") {
    const frase = pontos.join(" ");
    return (
      <div style={raiz}>
        {orn ? <Ornamentos tipo="destaque" E={E} /> : <div aria-hidden="true" style={caixa(10.2, 4.6, 5.2, 5.2, { borderRadius: "50%", border: `3px solid ${E.hex(E.destaque, 0.6)}` })} />}
        <p style={{ ...zera, ...caixa(1.2, 1.2, 8, 0.5, centro), fontSize: pt(20), fontWeight: 700, color: c(E.destaque), textTransform: "uppercase" }}>{tit}</p>
        <div aria-hidden="true" style={caixa(1.25, 1.8, 1.1, 0.09, { background: c(E.destaque) })} />
        <p style={{ ...zera, ...caixa(1.2, 2.3, 10.2, 3.8), fontSize: pt(frase.length <= 70 ? 44 : frase.length <= 120 ? 38 : 32), fontWeight: 700, lineHeight: 1.05 }}>{frase}</p>
      </div>
    );
  }

  if (s.tipo === "agenda") {
    const lista = pontos.slice(0, 8);
    const duas = lista.length > 4;
    const metade = Math.ceil(lista.length / 2);
    return (
      <div style={raiz}>
        {cabeca}
        <ol style={{ ...zera, listStyle: "none" }}>
          {lista.map((p, i) => {
            const col = duas ? (i < metade ? 0 : 1) : 0;
            const lin = duas ? (col ? i - metade : i) : i;
            const x = 0.95 + col * 6.1;
            const y = 2.0 + lin * 1.1;
            return (
              <li key={i} style={{ ...zera }}>
                <span aria-hidden="true" style={{ ...caixa(x, y, 0.7, 0.7, { ...centro, justifyContent: "center", borderRadius: "50%", background: c(E.marca), color: "#fff", fontWeight: 700, fontSize: pt(22) }) }}>{i + 1}</span>
                <span style={caixa(x + 0.9, y, (duas ? 5.8 : 11.6) - 1.0, 0.7, { ...centro, fontSize: pt(p.length > 34 ? 20 : 24) })}>{p}</span>
              </li>
            );
          })}
        </ol>
        {rodape}
      </div>
    );
  }

  if (s.tipo === "atividade") {
    return (
      <div style={raiz}>
        {cabeca}
        <ol style={{ ...zera, listStyle: "none" }}>
          {pontos.slice(0, 5).map((p, i) => {
            const y = 1.85 + i * 1.02;
            return (
              <li key={i} style={zera}>
                <span aria-hidden="true" style={caixa(0.95, y, 11.6, 0.88, { borderRadius: 12, background: c(E.cartao), border: `1px solid ${c(E.linha)}` })} />
                <span aria-hidden="true" style={caixa(1.15, y + 0.14, 0.6, 0.6, { ...centro, justifyContent: "center", borderRadius: "50%", background: c(E.marca), color: "#fff", fontWeight: 700, fontSize: pt(20) })}>{i + 1}</span>
                <span style={caixa(1.95, y + 0.04, 10.4, 0.8, { ...centro, fontSize: pt(p.length > 95 ? 18 : p.length > 70 ? 20 : 22) })}>{p}</span>
              </li>
            );
          })}
        </ol>
        {rodape}
      </div>
    );
  }

  if (s.tipo === "numeros") {
    const lista = (s.numeros || []).slice(0, 4);
    const w = (11.6 - 0.3 * (lista.length - 1)) / Math.max(lista.length, 1);
    return (
      <div style={raiz}>
        {cabeca}
        <ul style={{ ...zera, listStyle: "none" }}>
          {lista.map((n, i) => {
            const x = 0.95 + i * (w + 0.3);
            return (
              <li key={i} style={zera}>
                <span aria-hidden="true" style={caixa(x, 2.2, w, 3.7, { borderRadius: 16, background: c(i % 2 ? E.marca : E.escuro), boxSizing: "border-box" })} />
                <span style={caixa(x, 2.5, w, 1.6, { ...centro, justifyContent: "center", fontSize: pt(String(n.valor).length > 6 ? 40 : 54), fontWeight: 700, color: c(i % 2 ? "FFFFFF" : E.destaque) })}>{n.valor}</span>
                <span style={caixa(x + 0.2, 4.2, w - 0.4, 1.4, { display: "flex", alignItems: "flex-start", justifyContent: "center", textAlign: "center", fontSize: pt(22), color: "#FFFFFF" })}>{n.rotulo}</span>
              </li>
            );
          })}
        </ul>
        {rodape}
      </div>
    );
  }

  if (s.tipo === "tabela") {
    const cols = s.colunas || [];
    const lin = (s.linhas || []).slice(0, 7);
    const alt = Math.min(0.62, 4.7 / (lin.length + 1));
    const cw = [2.3, 11.6 - 2.3];
    return (
      <div style={raiz}>
        {cabeca}
        {cols.map((t, k) => (
          <div key={t} style={caixa(0.95 + (k ? cw[0] : 0), 1.85, cw[k], alt, { ...centro, justifyContent: "center", background: c(E.verde || E.marca), color: c(E.textoEscuro), fontWeight: 700, fontSize: pt(18), letterSpacing: "0.06em", textTransform: "uppercase" })}>{t}</div>
        ))}
        {lin.map((r, i) => (
          <div key={i}>
            <div style={caixa(0.95, 1.85 + alt * (i + 1), cw[0], alt, { ...centro, justifyContent: "center", background: c(E.marca), color: "#FFFFFF", fontWeight: 700, fontSize: pt(20), textAlign: "center" })}>{r[0]}</div>
            <div style={caixa(0.95 + cw[0], 1.85 + alt * (i + 1), cw[1], alt, { ...centro, background: c(i % 2 ? E.cartao : "F7DFA6"), color: c(E.textoClaro), fontSize: pt(String(r[1]).length > 90 ? 16 : 19), padding: "0 14px", boxSizing: "border-box", lineHeight: 1.05 })}>{r[1]}</div>
          </div>
        ))}
        {rodape}
      </div>
    );
  }

  if (s.tipo === "grafico") {
    return (
      <div style={raiz}>
        {cabeca}
        {s.imagem?.dataUrl && <img src={s.imagem.dataUrl} alt={s.alt || `Gráfico: ${tit}`} style={{ position: "absolute", left: 0.95 * P, top: 1.75 * P, width: 11.6 * P, height: 4.75 * P }} />}
        {s.legenda && <p style={{ ...zera, ...caixa(0.95, 6.5, 11.6, 0.4, centro), fontSize: pt(14), color: c(E.suave) }}>{s.legenda}</p>}
        {rodape}
      </div>
    );
  }

  const temImg = !!s.imagem?.dataUrl;
  const modo = s.tipo === "resumo" ? "lista" : layoutConteudo(pontos, temImg, idx);
  if (modo === "cartoes") {
    const g = geometriaCartoes(pontos);
    return (
      <div style={raiz}>
        {cabeca}
        <ul style={{ ...zera, listStyle: "none" }}>
          {pontos.map((p, i) => {
            const k = g.itens[i];
            return (
              <li key={i} style={zera}>
                <span aria-hidden="true" style={caixa(k.x, k.y, k.w, k.h, { borderRadius: 16, background: c(E.cartao), border: `1px solid ${c(E.linha)}`, boxSizing: "border-box" })} />
                <span aria-hidden="true" style={caixa(k.selo.x, k.selo.y, 0.6, 0.6, { ...centro, justifyContent: "center", borderRadius: "50%", background: c(E.marca), color: "#fff", fontWeight: 700, fontSize: pt(20) })}>{i + 1}</span>
                <span style={caixa(k.texto.x, k.texto.y, k.texto.w, k.texto.h, { display: "flex", alignItems: k.texto.anchor === "ctr" ? "center" : "flex-start", fontSize: pt(g.sz), lineHeight: 1.05 })}><span><Texto p={p} /></span></span>
              </li>
            );
          })}
        </ul>
        {rodape}
      </div>
    );
  }
  const larg = temImg ? 6.7 : 11.6;
  const sz = tamanhoLista(pontos, larg, 4.9);
  const cx = { l: 8.0, t: 1.85, w: 4.7, h: 4.7 };
  const r = temImg ? Math.min(cx.w / s.imagem.w, cx.h / s.imagem.h) : 1;
  return (
    <div style={raiz}>
      {cabeca}
      <ul style={{ ...zera, ...caixa(0.9, 1.85, larg, 4.9), listStyle: "none", fontSize: pt(sz) }}>
        {pontos.map((p, i) => (
          <li key={i} style={{ ...zera, position: "relative", paddingLeft: 0.38 * P, marginBottom: sz * 0.5 * (4 / 3) }}>
            <span aria-hidden="true" style={{ position: "absolute", left: 0, color: c(E.marca) }}>•</span>
            <Texto p={p} />
          </li>
        ))}
      </ul>
      {temImg && (
        <img
          src={s.imagem.dataUrl}
          alt={s.alt || `Imagem sobre ${tit}`}
          style={{ position: "absolute", left: (cx.l + (cx.w - s.imagem.w * r) / 2) * P, top: (cx.t + (cx.h - s.imagem.h * r) / 2) * P, width: s.imagem.w * r * P, height: s.imagem.h * r * P, borderRadius: 14, objectFit: "fill" }}
        />
      )}
      {temImg && s.imagem.credito && (
        <span style={caixa(8.0, 6.62, 4.7, 0.3, { fontSize: pt(9), textAlign: "right", color: c(E.suave), overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" })}>Imagem: {s.imagem.credito}</span>
      )}
      {rodape}
    </div>
  );
}

// Palco ajustado ao espaço: usa a largura do pai (ou, em tela cheia, o que couber na altura).
export function SlideView({ slide, idx, total, assunto, estilo, className = "", style }) {
  const ref = useRef(null);
  const [esc, setEsc] = useState(0.3);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const medir = () => setEsc(el.clientWidth / 1280);
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className={className} style={{ position: "relative", aspectRatio: "16 / 9", overflow: "hidden", ...style }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, transform: `scale(${esc})`, transformOrigin: "top left" }}>
        <Palco s={slide} idx={idx} total={total} assunto={assunto} estilo={estilo} />
      </div>
    </div>
  );
}
