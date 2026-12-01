/**
 * Gera o Diário de Classe em PDF no modelo do Ibutumy/IEMA
 * - Diário de Frequência: grade com datas × alunos, marcação P/F/—
 * - Diário de Notas: colunas por avaliação, média final
 */

const PERIODOS = {
  "1": "1º Período — 1º Semestre",
  "2": "2º Período — 1º Semestre",
  "3": "3º Período — 2º Semestre",
  "4": "4º Período — 2º Semestre",
};

function agora() {
  return new Date().toLocaleString("pt-BR");
}

function headerHtml({ titulo, turma, disciplina, professor, periodo, unidade }) {
  return `
  <div class="diario-header">
    <div class="diario-header-left">
      <div class="inst-logo">
        <div class="brasao-svg">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
            <polygon points="24,2 44,13 44,35 24,46 4,35 4,13" fill="#1a4f7a" stroke="#0e3254" stroke-width="1.5"/>
            <polygon points="24,7 39,16 39,32 24,41 9,32 9,16" fill="#1e6aa6" stroke="none"/>
            <text x="24" y="29" text-anchor="middle" font-family="Arial" font-weight="bold" font-size="13" fill="#ffffff">I</text>
          </svg>
        </div>
        <div class="inst-info">
          <div class="inst-nome">IEMA — Instituto Estadual de Educação, Ciência e Tecnologia do Maranhão</div>
          <div class="inst-sub">Intranet IEMA &nbsp;|&nbsp; Diário de Classe</div>
        </div>
      </div>
    </div>
    <div class="diario-header-right">
      <div class="data-geracao">Emitido em: ${agora()}</div>
    </div>
  </div>

  <div class="diario-titulo-bloco">
    <h1 class="diario-titulo">${titulo}</h1>
  </div>

  <div class="diario-meta">
    <div class="meta-item"><label>TURMA</label><span>${turma || "—"}</span></div>
    <div class="meta-item"><label>DISCIPLINA</label><span>${disciplina || "—"}</span></div>
    <div class="meta-item"><label>PROFESSOR(A)</label><span>${professor || "—"}</span></div>
    <div class="meta-item"><label>PERÍODO</label><span>${PERIODOS[periodo] || periodo || "—"}</span></div>
    <div class="meta-item"><label>UNIDADE</label><span>${unidade || "Intranet IEMA"}</span></div>
  </div>`;
}

const estiloBase = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: Arial, sans-serif; font-size: 11px; color: #1a1a1a; background: #fff; padding: 20px 24px; }

  /* ── HEADER ── */
  .diario-header {
    display: flex; justify-content: space-between; align-items: flex-start;
    border-bottom: 3px solid #1a4f7a; padding-bottom: 10px; margin-bottom: 10px;
  }
  .diario-header-left { display: flex; align-items: center; gap: 10px; }
  .brasao-svg { flex-shrink: 0; }
  .inst-info { }
  .inst-nome { font-size: 11px; font-weight: 700; color: #1a4f7a; line-height: 1.3; }
  .inst-sub  { font-size: 10px; color: #4a6b8a; margin-top: 2px; }
  .data-geracao { font-size: 10px; color: #666; white-space: nowrap; margin-top: 4px; }

  /* ── TÍTULO ── */
  .diario-titulo-bloco {
    background: linear-gradient(90deg, #1a4f7a, #1e6aa6);
    color: #fff; padding: 8px 14px; margin-bottom: 10px; border-radius: 4px;
  }
  .diario-titulo { font-size: 14px; font-weight: 700; letter-spacing: .03em; }

  /* ── META ── */
  .diario-meta {
    display: flex; flex-wrap: wrap; gap: 6px 24px;
    background: #f0f6ff; border: 1px solid #c5d9f0; border-radius: 4px;
    padding: 8px 12px; margin-bottom: 14px;
  }
  .meta-item { display: flex; flex-direction: column; }
  .meta-item label { font-size: 9px; font-weight: 700; color: #1a4f7a; text-transform: uppercase; letter-spacing: .05em; }
  .meta-item span  { font-size: 11px; font-weight: 600; color: #1a1a1a; margin-top: 1px; }

  /* ── TABELA GERAL ── */
  table { width: 100%; border-collapse: collapse; font-size: 10px; }
  th {
    background: #1a4f7a; color: #fff; padding: 5px 6px;
    text-align: center; font-weight: 700; font-size: 9px;
    border: 1px solid #0e3254; white-space: nowrap;
  }
  th.col-aluno { text-align: left; min-width: 120px; width: 160px; }
  td { padding: 4px 6px; border: 1px solid #ccc; vertical-align: middle; }
  td.col-aluno { font-weight: 600; color: #1a1a1a; background: #f9fbff; }
  td.col-num { text-align: center; color: #555; width: 20px; }
  tbody tr:nth-child(even) td { background: #f4f8ff; }
  tbody tr:nth-child(even) td.col-aluno { background: #eaf2ff; }

  /* ── FREQUÊNCIA ── */
  td.freq-P { text-align: center; font-weight: 700; color: #166534; background: #dcfce7 !important; }
  td.freq-F { text-align: center; font-weight: 700; color: #991b1b; background: #fee2e2 !important; }
  td.freq-vazio { text-align: center; color: #ccc; }
  td.freq-total { text-align: center; font-weight: 700; background: #1a4f7a !important; color: #fff; }
  td.freq-faltas { text-align: center; font-weight: 700; background: #7f1d1d !important; color: #fff; }
  td.freq-perc  { text-align: center; font-weight: 700; }

  /* ── NOTAS ── */
  td.nota-val { text-align: center; font-weight: 700; }
  td.nota-media { text-align: center; font-weight: 700; font-size: 11px; }
  td.nota-aprov { text-align: center; font-weight: 700; }
  .nota-verde { color: #166534; }
  .nota-amarelo { color: #92400e; }
  .nota-vermelho { color: #991b1b; }

  /* ── SEÇÃO LEGENDA ── */
  .legenda { display: flex; gap: 16px; font-size: 9px; color: #555; margin-top: 10px; }
  .legenda span { display: flex; align-items: center; gap: 4px; }
  .leg-box { display: inline-block; width: 12px; height: 12px; border: 1px solid #999; border-radius: 2px; }

  /* ── ASSINATURAS ── */
  .assinaturas { display: flex; gap: 32px; margin-top: 28px; }
  .assinatura-campo { flex: 1; border-top: 1px solid #333; padding-top: 4px; font-size: 9px; color: #555; text-align: center; }

  /* ── RODAPÉ ── */
  .footer {
    margin-top: 20px; border-top: 1px solid #c5d9f0; padding-top: 8px;
    font-size: 9px; color: #888; display: flex; justify-content: space-between;
  }

  /* ── SEÇÃO ASSUNTOS ── */
  .secao-assuntos { margin-top: 18px; }
  .secao-titulo { font-size: 11px; font-weight: 700; color: #1a4f7a; border-bottom: 2px solid #1a4f7a; padding-bottom: 3px; margin-bottom: 8px; }
  .assunto-linha { display: flex; gap: 8px; border-bottom: 1px solid #e5e7eb; padding: 4px 0; font-size: 10px; }
  .assunto-data  { color: #1a4f7a; font-weight: 700; white-space: nowrap; min-width: 80px; }
  .assunto-texto { color: #1a1a1a; }

  @media print {
    body { padding: 10px 14px; }
    @page { size: A4 landscape; margin: 10mm; }
  }
`;

function abrirJanela(html) {
  const win = window.open("", "_blank", "width=1100,height=750");
  if (!win) { alert("Permita pop-ups para gerar o PDF."); return; }
  win.document.write(html);
  win.document.close();
}

/* ─────────────────────────────────────────────────────────────
   DIÁRIO DE FREQUÊNCIA
   registros: [{ aluno, turma, disciplina, professor, trimestre,
                 faltas, data_aula, assunto, observacao, sincronizado }]
────────────────────────────────────────────────────────────── */
export function gerarDiarioFrequencia(registros, meta = {}) {
  if (!registros || registros.length === 0) {
    alert("Nenhum registro de frequência para gerar o diário.");
    return;
  }

  // Agrupa por aluno e coleta datas únicas de aula
  const alunosMap = {};
  const datasSet = new Set();

  registros.forEach(r => {
    const dataKey = r.data_aula
      ? new Date(r.data_aula).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })
      : r.created
        ? new Date(r.created).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })
        : "—";
    datasSet.add(dataKey);
    if (!alunosMap[r.aluno]) alunosMap[r.aluno] = {};
    // Mais faltas = F, sem falta = P
    alunosMap[r.aluno][dataKey] = (r.faltas && Number(r.faltas) > 0) ? "F" : "P";
  });

  const alunos = Object.keys(alunosMap).sort();
  const datas = Array.from(datasSet).sort();

  // Se não há datas reais, cria colunas de data fictícias baseadas no período
  const colsDatas = datas.length > 0 ? datas : ["Aula 1", "Aula 2", "Aula 3", "Aula 4", "Aula 5"];

  const theadDatas = colsDatas.map(d => `<th>${d}</th>`).join("");
  const assuntosMap = {};
  registros.forEach(r => {
    if (r.assunto) {
      const dk = r.data_aula
        ? new Date(r.data_aula).toLocaleDateString("pt-BR")
        : r.created ? new Date(r.created).toLocaleDateString("pt-BR") : "—";
      assuntosMap[dk] = r.assunto;
    }
  });

  const linhas = alunos.map((aluno, i) => {
    const cells = colsDatas.map(d => {
      const v = alunosMap[aluno][d];
      if (!v) return `<td class="freq-vazio">—</td>`;
      return `<td class="freq-${v}">${v}</td>`;
    }).join("");

    const totalAulas = colsDatas.length;
    const faltas = colsDatas.filter(d => alunosMap[aluno][d] === "F").length;
    const presencas = totalAulas - faltas;
    const perc = totalAulas > 0 ? Math.round((presencas / totalAulas) * 100) : 0;
    const percClass = perc >= 75 ? "nota-verde" : perc >= 50 ? "nota-amarelo" : "nota-vermelho";

    return `
      <tr>
        <td class="col-num">${i + 1}</td>
        <td class="col-aluno">${aluno}</td>
        ${cells}
        <td class="freq-total">${presencas}</td>
        <td class="freq-faltas">${faltas}</td>
        <td class="freq-perc ${percClass}">${perc}%</td>
      </tr>`;
  }).join("");

  // Linha de totais (quantos P e F por data)
  const rodapéCells = colsDatas.map(d => {
    const ps = alunos.filter(a => alunosMap[a][d] === "P").length;
    const fs = alunos.filter(a => alunosMap[a][d] === "F").length;
    return `<td style="text-align:center;font-size:9px;background:#e0ecff"><b>${ps}P</b><br/><span style="color:#991b1b">${fs}F</span></td>`;
  }).join("");

  const assuntosHtml = Object.entries(assuntosMap).length > 0
    ? `<div class="secao-assuntos">
        <div class="secao-titulo">📚 Conteúdo / Assunto das Aulas</div>
        ${Object.entries(assuntosMap).map(([d, a]) =>
          `<div class="assunto-linha"><span class="assunto-data">${d}</span><span class="assunto-texto">${a}</span></div>`
        ).join("")}
      </div>`
    : "";

  const turma = meta.turma || registros[0]?.turma || "—";
  const disciplina = meta.disciplina || registros[0]?.disciplina || "—";
  const professor = meta.professor || registros[0]?.professor || "—";
  const periodo = meta.periodo || registros[0]?.trimestre || "—";

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="UTF-8"><title>Diário de Frequência — ${turma} — ${disciplina}</title>
<style>${estiloBase}</style></head>
<body>
  ${headerHtml({ titulo: "DIÁRIO DE FREQUÊNCIA", turma, disciplina, professor, periodo, unidade: "Intranet IEMA" })}

  <div style="overflow-x:auto">
    <table aria-label="Diário de frequência">
      <thead>
        <tr>
          <th style="width:24px">Nº</th>
          <th class="col-aluno">NOME DO(A) ALUNO(A)</th>
          ${theadDatas}
          <th style="background:#145a32">PRES.</th>
          <th style="background:#7f1d1d">FALT.</th>
          <th style="background:#4a5568">%</th>
        </tr>
      </thead>
      <tbody>
        ${linhas}
        <tr style="background:#dbeafe!important">
          <td colspan="2" style="font-weight:700;font-size:10px;text-align:right;background:#dbeafe;color:#1a4f7a">TOTAIS POR AULA →</td>
          ${rodapéCells}
          <td colspan="3" style="background:#dbeafe"></td>
        </tr>
      </tbody>
    </table>
  </div>

  <div class="legenda">
    <span><span class="leg-box" style="background:#dcfce7"></span> P = Presente</span>
    <span><span class="leg-box" style="background:#fee2e2"></span> F = Falta</span>
    <span><span class="leg-box" style="background:#f3f4f6"></span> — = Sem registro</span>
    <span>Frequência mínima exigida: <b>75%</b></span>
  </div>

  ${assuntosHtml}

  <div class="assinaturas">
    <div class="assinatura-campo">Professor(a)</div>
    <div class="assinatura-campo">Coordenador(a) Pedagógico(a)</div>
    <div class="assinatura-campo">Diretor(a)</div>
  </div>

  <div class="footer">
    <span>Intranet IEMA &nbsp;·&nbsp; Diário de Frequência</span>
    <span>Total de alunos: ${alunos.length} &nbsp;|&nbsp; Total de aulas: ${colsDatas.length}</span>
    <span>Gerado em: ${agora()}</span>
  </div>

  <script>window.onload = function(){ window.print(); };<\/script>
</body>
</html>`;

  abrirJanela(html);
}

/* ─────────────────────────────────────────────────────────────
   DIÁRIO DE NOTAS
   registros: [{ aluno, turma, disciplina, professor, trimestre,
                 valor_nota, assunto, tipo_avaliacao, observacao, sincronizado }]
────────────────────────────────────────────────────────────── */
export function gerarDiarioNotas(registros, meta = {}) {
  if (!registros || registros.length === 0) {
    alert("Nenhum registro de nota para gerar o diário.");
    return;
  }

  // Agrupa por aluno, cada registro = uma avaliação (coluna)
  const alunosMap = {};
  const avaliacoesSet = new Set();

  registros.forEach((r, idx) => {
    const avLabel = r.assunto
      ? r.assunto.substring(0, 20)
      : `Avaliação ${idx + 1}`;
    avaliacoesSet.add(avLabel);
    if (!alunosMap[r.aluno]) alunosMap[r.aluno] = {};
    alunosMap[r.aluno][avLabel] = r.valor_nota;
  });

  const alunos = Object.keys(alunosMap).sort();
  const avaliacoes = Array.from(avaliacoesSet);

  function corNota(n) {
    if (n == null || n === "") return "";
    const v = Number(n);
    if (v >= 7) return "nota-verde";
    if (v >= 5) return "nota-amarelo";
    return "nota-vermelho";
  }

  function media(notasArr) {
    const validos = notasArr.filter(v => v != null && v !== "");
    if (validos.length === 0) return null;
    return validos.reduce((s, v) => s + Number(v), 0) / validos.length;
  }

  const theadAvals = avaliacoes.map((av, i) =>
    `<th title="${av}">AV${i + 1}<br/><span style="font-size:8px;font-weight:400">${av.substring(0,10)}${av.length>10?"…":""}</span></th>`
  ).join("");

  const linhas = alunos.map((aluno, i) => {
    const cells = avaliacoes.map(av => {
      const nota = alunosMap[aluno][av];
      if (nota == null) return `<td class="nota-val" style="color:#ccc">—</td>`;
      const n = Number(nota);
      return `<td class="nota-val ${corNota(nota)}">${n.toFixed(1)}</td>`;
    }).join("");

    const notas = avaliacoes.map(av => alunosMap[aluno][av]);
    const med = media(notas);
    const medClass = med != null ? corNota(med) : "";
    const medStr = med != null ? med.toFixed(1) : "—";
    const situacao = med == null ? "—" : med >= 5 ? "APROVADO" : "REPROVADO";
    const sitClass = med == null ? "" : med >= 5 ? "nota-verde" : "nota-vermelho";

    return `
      <tr>
        <td class="col-num">${i + 1}</td>
        <td class="col-aluno">${aluno}</td>
        ${cells}
        <td class="nota-media ${medClass}" style="background:${med>=7?"#dcfce7":med>=5?"#fef9c3":"#fee2e2"}!important">${medStr}</td>
        <td class="nota-aprov ${sitClass}">${situacao}</td>
      </tr>`;
  }).join("");

  // Linha de médias por avaliação
  const medCells = avaliacoes.map(av => {
    const vals = alunos.map(a => alunosMap[a][av]).filter(v => v != null);
    if (vals.length === 0) return `<td style="text-align:center;color:#ccc">—</td>`;
    const m = vals.reduce((s, v) => s + Number(v), 0) / vals.length;
    return `<td style="text-align:center;font-weight:700;font-size:10px;background:#e0ecff;color:${m>=7?"#166534":m>=5?"#92400e":"#991b1b"}">${m.toFixed(1)}</td>`;
  }).join("");

  const turma = meta.turma || registros[0]?.turma || "—";
  const disciplina = meta.disciplina || registros[0]?.disciplina || "—";
  const professor = meta.professor || registros[0]?.professor || "—";
  const periodo = meta.periodo || registros[0]?.trimestre || "—";

  const aprovados = alunos.filter(aluno => {
    const notas = avaliacoes.map(av => alunosMap[aluno][av]);
    const med = media(notas);
    return med != null && med >= 5;
  }).length;

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="UTF-8"><title>Diário de Notas — ${turma} — ${disciplina}</title>
<style>${estiloBase}</style></head>
<body>
  ${headerHtml({ titulo: "DIÁRIO DE NOTAS", turma, disciplina, professor, periodo, unidade: "Intranet IEMA" })}

  <div style="overflow-x:auto">
    <table aria-label="Diário de notas">
      <thead>
        <tr>
          <th style="width:24px">Nº</th>
          <th class="col-aluno">NOME DO(A) ALUNO(A)</th>
          ${theadAvals}
          <th style="background:#145a32;min-width:44px">MÉDIA</th>
          <th style="background:#4a5568;min-width:60px">SITUAÇÃO</th>
        </tr>
      </thead>
      <tbody>
        ${linhas}
        <tr>
          <td colspan="2" style="font-weight:700;font-size:10px;text-align:right;background:#dbeafe;color:#1a4f7a">MÉDIA DA TURMA →</td>
          ${medCells}
          <td colspan="2" style="background:#dbeafe;font-size:9px;text-align:center;color:#1a4f7a;font-weight:700">${aprovados}/${alunos.length} aprovados</td>
        </tr>
      </tbody>
    </table>
  </div>

  <div class="legenda">
    <span><span class="leg-box" style="background:#dcfce7"></span> Nota ≥ 7,0 — Aprovado</span>
    <span><span class="leg-box" style="background:#fef9c3"></span> 5,0 ≤ Nota &lt; 7,0 — Recuperação</span>
    <span><span class="leg-box" style="background:#fee2e2"></span> Nota &lt; 5,0 — Reprovado</span>
    <span>Média mínima: <b>5,0</b></span>
  </div>

  <div class="assinaturas">
    <div class="assinatura-campo">Professor(a)</div>
    <div class="assinatura-campo">Coordenador(a) Pedagógico(a)</div>
    <div class="assinatura-campo">Diretor(a)</div>
  </div>

  <div class="footer">
    <span>Intranet IEMA &nbsp;·&nbsp; Diário de Notas</span>
    <span>Total de alunos: ${alunos.length} &nbsp;|&nbsp; Aprovados: ${aprovados} &nbsp;|&nbsp; Reprovados: ${alunos.length - aprovados}</span>
    <span>Gerado em: ${agora()}</span>
  </div>

  <script>window.onload = function(){ window.print(); };<\/script>
</body>
</html>`;

  abrirJanela(html);
}
