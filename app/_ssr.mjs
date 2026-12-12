import { createServer } from "/usr/local/lib/node_modules/vite/dist/node/index.js";
import { createRequire } from "node:module";
import fs from "node:fs";
const require = createRequire("/usr/local/lib/node_modules/");
const React = require("react");
const { renderToString } = require("react-dom/server");
const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: "custom", logLevel: "error" });
const j = JSON.parse(fs.readFileSync("/tmp/p.json"));
const lista = Array.isArray(j) ? j : j.items;
try {
  const Sim = (await server.ssrLoadModule("/src/components/Simulado.jsx")).default;
  const Ex = (await server.ssrLoadModule("/src/components/Exercicios.jsx")).default;
  for (const r of lista) {
    const html = renderToString(React.createElement(Sim, { disciplinas: r.disciplinas, titulo: r.titulo, sim: undefined, aoResponder() {}, aoRefazer() {} }));
    console.log(r.cargo, "simulado html", html.length, /Questão 1 de (\d+)/.exec(html)?.[0]);
    const t = r.disciplinas[r.cargo.startsWith("API") ? 4 : 9].topicos[0];
    const h2 = renderToString(React.createElement(Ex, { disciplina: r.disciplinas[r.cargo.startsWith("API") ? 4 : 9].nome, topico: t.titulo, detalhe: t.detalhe, tkey: "x", dados: undefined, banca: "FGV", aoRegistrar() {}, aoNota() {}, aoZerar() {} }));
    console.log(" topico html", h2.length, /(\d+) questões? sobre/.exec(h2)?.[0] || "sem questoes");
  }
} catch (e) { console.log("ERRO", e.message); }
await server.close();
