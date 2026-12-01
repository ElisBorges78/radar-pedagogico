/**
 * Gera um PDF de lançamentos usando apenas a API nativa do navegador (window.print).
 * Abre uma janela de impressão/PDF sem dependências externas.
 */

const PERIODOS = { "1": "1º Período", "2": "2º Período", "3": "3º Período", "4": "4º Período" };

function corNota(nota) {
  if (nota === null || nota === undefined) return "#94a3b8";
  if (nota >= 7) return "#10b981";
  if (nota >= 5) return "#f59e0b";
  return "#ef4444";
}

function dataFormatada(str) {
  if (!str) return "—";
  return new Date(str).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function gerarPdfLancamentos(registros, filtros = {}) {
  const titulo = filtros.tipo === "nota" ? "Relatório de Notas" : filtros.tipo === "frequencia" ? "Relatório de Frequências" : "Relatório de Lançamentos";
  const agora = new Date().toLocaleString("pt-BR");

  // Agrupa por turma > disciplina > período
  const grupos = {};
  registros.forEach(r => {
    const chave = `${r.turma} — ${r.disciplina} — ${PERIODOS[r.trimestre] || r.trimestre}`;
    if (!grupos[chave]) grupos[chave] = [];
    grupos[chave].push(r);
  });

  const isNota = filtros.tipo === "nota";
  const isFreq = filtros.tipo === "frequencia";

  const gruposHTML = Object.entries(grupos).map(([chave, items]) => {
    const linhas = items.map(r => {
      const notaCell = isNota
        ? `<td style="text-align:center;font-weight:700;color:${corNota(r.valor_nota)}">${r.valor_nota ?? "—"}</td>`
        : "";
      const faltaCell = isFreq
        ? `<td style="text-align:center">${r.faltas ?? "—"}</td>`
        : "";
      const assuntoCell = r.assunto
        ? `<td style="color:#475569">${r.assunto}</td>`
        : `<td style="color:#94a3b8">—</td>`;
      const obsCell = r.observacao
        ? `<td style="color:#475569">${r.observacao}</td>`
        : `<td></td>`;

      return `
        <tr>
          <td>${r.aluno || "—"}</td>
          ${notaCell}
          ${faltaCell}
          <td>${assuntoCell.replace(/<td[^>]*>/,"").replace("</td>","")}</td>
          <td>${obsCell.replace(/<td[^>]*>/,"").replace("</td>","")}</td>
          <td style="color:#94a3b8;font-size:11px">${r.sincronizado ? "✓ Sincronizado" : "Pendente"}</td>
        </tr>`;
    }).join("");

    const prof = items[0]?.professor || "—";
    const notaHeader = isNota ? "<th>Nota</th>" : "";
    const faltaHeader = isFreq ? "<th>Faltas</th>" : "";

    return `
      <div class="grupo">
        <div class="grupo-titulo">${chave}</div>
        <div class="grupo-prof">Prof.: ${prof}</div>
        <table>
          <thead>
            <tr>
              <th>Aluno</th>
              ${notaHeader}
              ${faltaHeader}
              <th>Assunto da Aula</th>
              <th>Observação</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>${linhas}</tbody>
        </table>
      </div>`;
  }).join("");

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<title>${titulo} — Intranet IEMA</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: Arial, sans-serif; font-size: 13px; color: #1e293b; background: #fff; padding: 24px; }
  .header { border-bottom: 3px solid #1d4ed8; padding-bottom: 12px; margin-bottom: 20px; }
  .header h1 { font-size: 20px; color: #1d4ed8; font-weight: 700; }
  .header p { font-size: 11px; color: #64748b; margin-top: 4px; }
  .meta { display: flex; gap: 32px; margin-bottom: 20px; font-size: 11px; color: #475569; }
  .meta span { display: flex; flex-direction: column; }
  .meta strong { color: #1e293b; font-size: 12px; }
  .grupo { margin-bottom: 28px; page-break-inside: avoid; }
  .grupo-titulo { font-size: 14px; font-weight: 700; color: #1d4ed8; background: #eff6ff; padding: 6px 10px; border-radius: 4px; margin-bottom: 2px; }
  .grupo-prof { font-size: 11px; color: #64748b; padding: 2px 10px 8px; }
  table { width: 100%; border-collapse: collapse; font-size: 12px; }
  th { background: #1e293b; color: #fff; padding: 7px 10px; text-align: left; font-weight: 600; }
  td { padding: 6px 10px; border-bottom: 1px solid #e2e8f0; }
  tr:nth-child(even) td { background: #f8fafc; }
  .footer { margin-top: 32px; border-top: 1px solid #e2e8f0; padding-top: 10px; font-size: 10px; color: #94a3b8; text-align: center; }
  @media print {
    body { padding: 12px; }
    .no-print { display: none !important; }
  }
</style>
</head>
<body>
  <div class="header">
    <h1>🏫 ${titulo}</h1>
    <p>Intranet IEMA &nbsp;|&nbsp; Gerado em ${agora}</p>
  </div>
  <div class="meta">
    <span><strong>Total de registros</strong>${registros.length}</span>
    ${filtros.turma ? `<span><strong>Turma</strong>${filtros.turma}</span>` : ""}
    ${filtros.disciplina ? `<span><strong>Disciplina</strong>${filtros.disciplina}</span>` : ""}
    ${filtros.trimestre ? `<span><strong>Período</strong>${PERIODOS[filtros.trimestre] || filtros.trimestre}</span>` : ""}
  </div>
  ${gruposHTML || "<p style='color:#94a3b8'>Nenhum registro encontrado.</p>"}
  <div class="footer">
    Intranet IEMA &nbsp;·&nbsp; Documento gerado automaticamente · ${agora}
  </div>
  <script>window.onload = function(){ window.print(); };<\/script>
</body>
</html>`;

  const janela = window.open("", "_blank", "width=900,height=700");
  if (!janela) {
    alert("Permita pop-ups para gerar o PDF.");
    return;
  }
  janela.document.write(html);
  janela.document.close();
}
