// Relatório PDF da turma: tabela-resumo + gráficos de evolução de cada aluno.
import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";
import { COMPONENTES, componentesDaTurma, resumoAluno, fmt1, rotuloPeriodo, TURMAS } from "./domain.js";

const TXT = {
  "reprovado-falta": "Reprovado por falta",
  reprovado: "Reprovado",
  recuperacao: "Recuperacao",
  aprovado: "Aprovado",
  andamento: "Em andamento",
  "sem-dados": "Sem dados",
};
const FREQ_TXT = { reprovado: "Reprovado por falta", critica: "Critica", atencao: "Atencao", regular: "Regular", "sem-dados": "-" };
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

function grafico(doc, { x, y, w, h, titulo, series, rotulos, min, max, ref, refRotulo, sufixo }) {
  doc.setFont("helvetica", "bold").setFontSize(8).setTextColor(12, 31, 44);
  doc.text(titulo, x, y - 2);
  const ex = x + 9;
  const ew = w - 11;
  doc.setDrawColor(221, 214, 198).setLineWidth(0.15);
  doc.setFont("helvetica", "normal").setFontSize(6.5).setTextColor(71, 89, 99);
  for (let i = 0; i <= 4; i++) {
    const v = min + ((max - min) * i) / 4;
    const yy = y + h - (h * i) / 4;
    doc.line(ex, yy, ex + ew, yy);
    doc.text(`${Math.round(v)}${sufixo}`, ex - 1.5, yy + 1, { align: "right" });
  }
  const px = (i) => (rotulos.length === 1 ? ex + ew / 2 : ex + (ew * i) / (rotulos.length - 1));
  const py = (v) => y + h - ((Math.max(min, Math.min(max, v)) - min) / (max - min)) * h;
  rotulos.forEach((r, i) => doc.text(r, px(i), y + h + 4, { align: "center" }));
  if (ref !== undefined) {
    doc.setDrawColor(168, 35, 27).setLineDash([1.5, 1]).setLineWidth(0.3);
    doc.line(ex, py(ref), ex + ew, py(ref));
    doc.setLineDash([]);
    doc.setTextColor(168, 35, 27).setFontSize(6);
    doc.text(refRotulo, ex + ew, py(ref) - 0.8, { align: "right" });
  }
  let temAlgo = false;
  for (const s of series) {
    const [r, g, b] = hex(s.cor);
    doc.setDrawColor(r, g, b).setFillColor(r, g, b).setLineWidth(0.7);
    let ant = null;
    s.valores.forEach((v, i) => {
      if (v === null || v === undefined) return;
      temAlgo = true;
      const cur = [px(i), py(v)];
      if (ant) doc.line(ant[0], ant[1], cur[0], cur[1]);
      ant = cur;
    });
    s.valores.forEach((v, i) => {
      if (v === null || v === undefined) return;
      doc.circle(px(i), py(v), 0.9, "F");
    });
  }
  if (!temAlgo) {
    doc.setTextColor(71, 89, 99).setFontSize(7);
    doc.text("Sem dados lancados", ex + ew / 2, y + h / 2, { align: "center" });
  }
}

function cabecalho(doc, titulo, sub) {
  const W = doc.internal.pageSize.getWidth();
  doc.setFillColor(12, 31, 44).rect(0, 0, W, 22, "F");
  doc.setFillColor(242, 179, 61).circle(14, 11, 3, "F");
  doc.setDrawColor(127, 209, 199).setLineWidth(0.5).circle(14, 11, 6);
  doc.setTextColor(255, 255, 255).setFont("helvetica", "bold").setFontSize(14).text(titulo, 24, 11);
  doc.setFont("helvetica", "normal").setFontSize(8.5).setTextColor(200, 214, 220).text(sub, 24, 17);
}

export function gerarRelatorioTurma({ alunos, criterios: c, turmas }) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const data = new Date().toLocaleDateString("pt-BR");
  const lista = TURMAS.filter((t) => turmas.includes(t.codigo));
  let primeira = true;

  for (const t of lista) {
    const doTurma = alunos.filter((a) => a.turma === t.codigo).sort((a, b) => a.nome.localeCompare(b.nome));
    if (!doTurma.length) continue;
    if (!primeira) doc.addPage();
    primeira = false;
    const comps = componentesDaTurma(t.codigo);
    cabecalho(doc, `Radar Pedagógico - Turma ${t.codigo}`, `${t.serie}a serie | ${comps.map((k) => COMPONENTES[k].nome).join(" e ")} | emitido em ${data}`);

    const resumos = doTurma.map((a) => ({ a, r: resumoAluno(a, c) }));
    const cont = (f) => resumos.filter(f).length;
    doc.setTextColor(12, 31, 44).setFont("helvetica", "normal").setFontSize(9);
    doc.text(
      `${doTurma.length} alunos | Aprovados: ${cont((x) => x.r.situacao === "aprovado")} | Recuperacao: ${cont((x) => x.r.situacao === "recuperacao")} | Reprovados por nota: ${cont((x) => x.r.situacao === "reprovado")} | Reprovados por falta: ${cont((x) => x.r.situacao === "reprovado-falta")}`,
      14,
      29,
    );
    doc.setFontSize(7.5).setTextColor(71, 89, 99).text(`Criterios: media ${c.media} | recuperacao a partir de ${c.minRecuperacao} | frequencia minima ${c.freqMin}% | * media final parcial (ainda ha bimestres a lancar)`, 14, 34);

    const head = ["Aluno", ...comps.map((k) => `Media ${COMPONENTES[k].curto}`), "Media final", "% faltas", "Freq. %", "Faltas", "Situacao", "Frequencia"];
    const body = resumos.map(({ a, r }) => {
      const faltas = comps.map((k) => r.porComp[k].freq.faltasTotal).filter((v) => v !== null);
      return [
        a.nome,
        ...comps.map((k) => fmt1(r.porComp[k].notas.media)),
        r.mediaGeral === null ? "-" : fmt1(r.mediaGeral) + (r.mediaFinalFechada ? "" : "*"),
        r.faltasPctGeral === null ? "-" : r.faltasPctGeral.toFixed(1).replace(".", ","),
        r.freqGeral === null ? "-" : r.freqGeral.toFixed(1).replace(".", ","),
        faltas.length ? String(faltas.reduce((x, y) => x + y, 0)) : "-",
        TXT[r.situacao],
        FREQ_TXT[r.freqStatus],
      ];
    });
    autoTable(doc, {
      startY: 38,
      head: [head],
      body,
      theme: "grid",
      styles: { fontSize: 8, cellPadding: 1.6, textColor: [12, 31, 44], lineColor: [221, 214, 198] },
      headStyles: { fillColor: [11, 110, 110], textColor: 255 },
      alternateRowStyles: { fillColor: [248, 246, 240] },
      margin: { left: 14, right: 14, bottom: 14 },
      didParseCell: (d) => {
        if (d.section !== "body") return;
        const txt = String(d.cell.raw);
        if (/^Reprovado/.test(txt) || txt === "Critica") d.cell.styles.textColor = [168, 35, 27];
        else if (txt === "Recuperacao" || txt === "Atencao") d.cell.styles.textColor = [138, 75, 0];
        else if (txt === "Aprovado" || txt === "Regular") d.cell.styles.textColor = [23, 106, 64];
      },
    });

    // Gráficos individuais
    doc.addPage();
    cabecalho(doc, `Evolucao individual - Turma ${t.codigo}`, `Notas e frequencia por ${c.nomePeriodo.toLowerCase()} | linha vermelha = limite de aprovacao`);
    let y = 32;
    const bloco = 58;
    const rotulos = Array.from({ length: c.periodos }, (_, i) => rotuloPeriodo(i + 1, c, true));
    for (const { a, r } of resumos) {
      if (y + bloco > H - 12) {
        doc.addPage();
        cabecalho(doc, `Evolucao individual - Turma ${t.codigo}`, `Notas e frequencia por ${c.nomePeriodo.toLowerCase()} | linha vermelha = limite de aprovacao`);
        y = 32;
      }
      doc.setDrawColor(221, 214, 198).setLineWidth(0.2).roundedRect(12, y - 4, W - 24, bloco - 4, 2, 2);
      doc.setFont("helvetica", "bold").setFontSize(10).setTextColor(12, 31, 44).text(a.nome, 16, y + 1);
      doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(71, 89, 99);
      doc.text(`${TXT[r.situacao]} | Frequencia: ${FREQ_TXT[r.freqStatus]}`, W - 16, y + 1, { align: "right" });
      const gy = y + 10;
      const gw = (W - 24 - 12) / 2;
      grafico(doc, {
        x: 16, y: gy, w: gw, h: 28, titulo: "Notas", min: 0, max: 10, ref: c.media, refRotulo: `media ${c.media}`, sufixo: "", rotulos,
        series: comps.map((k) => ({ cor: COMPONENTES[k].cor, valores: r.porComp[k].notas.arr })),
      });
      grafico(doc, {
        x: 16 + gw + 4, y: gy, w: gw, h: 28, titulo: "Frequencia (%)", min: 0, max: 100, ref: c.freqMin, refRotulo: `minimo ${c.freqMin}%`, sufixo: "", rotulos,
        series: comps.map((k) => ({ cor: COMPONENTES[k].cor, valores: r.porComp[k].freq.arr })),
      });
      doc.setFontSize(6.5).setTextColor(71, 89, 99);
      comps.forEach((k, i) => {
        const [rr, gg, bb] = hex(COMPONENTES[k].cor);
        doc.setFillColor(rr, gg, bb).circle(17 + i * 42, y + bloco - 9.2, 1, "F");
        doc.text(COMPONENTES[k].nome, 19.5 + i * 42, y + bloco - 8.4);
      });
      y += bloco;
    }
  }

  if (primeira) {
    cabecalho(doc, "Radar Pedagógico", `emitido em ${data}`);
    doc.setTextColor(12, 31, 44).setFontSize(11).text("Ainda nao ha alunos nesta turma.", 14, 36);
  }
  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal").setFontSize(7.5).setTextColor(71, 89, 99);
    doc.text(`Radar Pedagógico | pagina ${i} de ${total}`, W / 2, H - 6, { align: "center" });
  }
  const nome = turmas.length === 1 ? `radar-turma-${turmas[0]}` : "radar-turmas";
  doc.save(`${nome}.pdf`);
}
