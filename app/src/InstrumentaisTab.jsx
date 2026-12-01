import { useState, useEffect } from "react";
import { pb } from "./lib/pb";
import PlusIcon from "icon:plus";
import RefreshCwIcon from "icon:refresh-cw";
import FileDownIcon from "icon:file-down";
import RefreshCcwIcon from "icon:refresh-ccw";
import ChevronDownIcon from "icon:chevron-down";
import ChevronUpIcon from "icon:chevron-up";
import EditIcon from "icon:pencil";
import TrashIcon from "icon:trash-2";
import CheckCircleIcon from "icon:check-circle";
import ClockIcon from "icon:clock";

const TURMAS = ["100","101","102","103","200","203","204","205","300","301","302","303"];

const PERIODOS = [
  { value: "1", label: "1º Período", semestre: "1º Semestre" },
  { value: "2", label: "2º Período", semestre: "1º Semestre" },
  { value: "3", label: "3º Período", semestre: "2º Semestre" },
  { value: "4", label: "4º Período", semestre: "2º Semestre" },
];

const TIPOS = [
  "Prova",
  "Simulado",
  "Trabalho",
  "Projeto",
  "Seminário",
  "Lista de Exercícios",
  "Atividade Avaliativa",
  "Recuperação",
  "Diagnóstica",
  "Portfólio",
];

const STATUS_LABEL = {
  rascunho: "Rascunho",
  aplicado: "Aplicado",
  corrigido: "Corrigido",
  sincronizado: "Sincronizado",
};

const STATUS_COLOR = {
  rascunho: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
  aplicado: "text-blue-400 bg-blue-400/10 border-blue-400/20",
  corrigido: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
  sincronizado: "text-purple-400 bg-purple-400/10 border-purple-400/20",
};

function gerarPdfInstrumental(instrumental) {
  const win = window.open("", "_blank");
  if (!win) return;
  const periodo = PERIODOS.find(p => p.value === String(instrumental.periodo));
  const alunos = Array.isArray(instrumental.alunos) ? instrumental.alunos : [];
  const itens = Array.isArray(instrumental.itens) ? instrumental.itens : [];

  win.document.write(`<!DOCTYPE html><html lang="pt-BR"><head>
  <meta charset="UTF-8">
  <title>Instrumental — ${instrumental.titulo}</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:Arial,sans-serif;font-size:12px;color:#111;padding:24px;max-width:800px;margin:0 auto}
    .header{text-align:center;border-bottom:2px solid #1e3a5f;padding-bottom:12px;margin-bottom:16px}
    .header h1{font-size:16px;color:#1e3a5f}
    .header h2{font-size:13px;color:#444;font-weight:normal;margin-top:4px}
    .info-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px 16px;margin-bottom:16px;padding:10px;background:#f8f9fa;border:1px solid #dee2e6;border-radius:4px}
    .info-item label{font-size:10px;color:#666;text-transform:uppercase;font-weight:bold}
    .info-item span{display:block;font-size:12px;color:#111;font-weight:600}
    .section-title{font-size:11px;font-weight:bold;color:#1e3a5f;text-transform:uppercase;letter-spacing:.05em;margin:16px 0 6px;border-bottom:1px solid #dee2e6;padding-bottom:4px}
    table{width:100%;border-collapse:collapse;margin-bottom:16px}
    th{background:#1e3a5f;color:#fff;font-size:11px;padding:6px 8px;text-align:left}
    td{border:1px solid #dee2e6;padding:6px 8px;font-size:12px}
    tr:nth-child(even) td{background:#f8f9fa}
    .nota-blank{border-bottom:1px solid #333;min-width:40px;display:inline-block;width:50px}
    .footer{margin-top:24px;padding-top:12px;border-top:1px solid #dee2e6;display:flex;justify-content:space-between;font-size:10px;color:#666}
    @media print{body{padding:12px}}
  </style>
  </head><body>
  <div class="header">
    <h1>Intranet IEMA</h1>
    <h2>${instrumental.tipo_instrumental} — ${instrumental.titulo}</h2>
  </div>
  <div class="info-grid">
    <div class="info-item"><label>Turma</label><span>${instrumental.turma}</span></div>
    <div class="info-item"><label>Disciplina</label><span>${instrumental.disciplina}</span></div>
    <div class="info-item"><label>Professor(a)</label><span>${instrumental.professor}</span></div>
    <div class="info-item"><label>Período</label><span>${periodo ? periodo.label + " — " + periodo.semestre : instrumental.periodo}</span></div>
    <div class="info-item"><label>Data de Aplicação</label><span>${instrumental.data_aplicacao || "—"}</span></div>
    <div class="info-item"><label>Valor Total</label><span>${instrumental.valor_total ? instrumental.valor_total + " pontos" : "—"}</span></div>
  </div>
  ${instrumental.descricao ? `<div class="section-title">Descrição / Orientações</div><p style="font-size:12px;line-height:1.6;margin-bottom:12px">${instrumental.descricao}</p>` : ""}
  ${itens.length > 0 ? `
  <div class="section-title">Questões / Itens</div>
  <table><thead><tr><th style="width:40px">Nº</th><th>Enunciado</th><th style="width:80px">Pontos</th></tr></thead><tbody>
  ${itens.map((it, i) => `<tr><td>${i + 1}</td><td>${it.enunciado || ""}</td><td>${it.pontos || "—"}</td></tr>`).join("")}
  </tbody></table>` : ""}
  ${alunos.length > 0 ? `
  <div class="section-title">Gabarito de Notas</div>
  <table><thead><tr><th>Aluno(a)</th><th style="width:100px">Nota</th><th>Observação</th></tr></thead><tbody>
  ${alunos.map(a => `<tr><td>${a.nome || ""}</td><td><span class="nota-blank">${a.nota !== undefined && a.nota !== "" ? a.nota : ""}</span></td><td>${a.obs || ""}</td></tr>`).join("")}
  </tbody></table>` : `
  <div class="section-title">Espaço para Notas</div>
  <table><thead><tr><th>Nº</th><th>Aluno(a)</th><th style="width:100px">Nota</th></tr></thead><tbody>
  ${Array.from({length: 20}, (_, i) => `<tr><td>${i+1}</td><td></td><td></td></tr>`).join("")}
  </tbody></table>`}
  ${instrumental.observacoes ? `<div class="section-title">Observações</div><p style="font-size:12px">${instrumental.observacoes}</p>` : ""}
  <div class="footer">
    <span>Intranet IEMA — Gerado em ${new Date().toLocaleString("pt-BR")}</span>
    <span>Status: ${STATUS_LABEL[instrumental.status] || instrumental.status}</span>
  </div>
  <script>window.onload=()=>window.print()</script>
  </body></html>`);
  win.document.close();
}

// ─── Modal de criação/edição ───────────────────────────────────────────────
function InstrumentalModal({ instrumental, onClose, onSaved }) {
  const vazio = {
    turma: "", disciplina: "", professor: "", periodo: "",
    tipo_instrumental: "", titulo: "", descricao: "",
    data_aplicacao: "", valor_total: "", itens: [], alunos: [], status: "rascunho", observacoes: "",
  };
  const [form, setForm] = useState(instrumental ? {
    ...instrumental,
    valor_total: instrumental.valor_total ?? "",
    itens: Array.isArray(instrumental.itens) ? instrumental.itens : [],
    alunos: Array.isArray(instrumental.alunos) ? instrumental.alunos : [],
  } : vazio);
  const [erros, setErros] = useState({});
  const [enviando, setEnviando] = useState(false);

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); setErros(e => ({ ...e, [k]: "" })); }

  // Itens (questões)
  function addItem() { setForm(f => ({ ...f, itens: [...f.itens, { enunciado: "", pontos: "" }] })); }
  function setItem(i, k, v) { setForm(f => { const it = [...f.itens]; it[i] = { ...it[i], [k]: v }; return { ...f, itens: it }; }); }
  function removeItem(i) { setForm(f => ({ ...f, itens: f.itens.filter((_, idx) => idx !== i) })); }

  // Alunos
  function addAluno() { setForm(f => ({ ...f, alunos: [...f.alunos, { nome: "", nota: "", obs: "" }] })); }
  function setAluno(i, k, v) { setForm(f => { const al = [...f.alunos]; al[i] = { ...al[i], [k]: v }; return { ...f, alunos: al }; }); }
  function removeAluno(i) { setForm(f => ({ ...f, alunos: f.alunos.filter((_, idx) => idx !== i) })); }

  async function handleSubmit(e) {
    e.preventDefault();
    const err = {};
    if (!form.turma) err.turma = "Selecione a turma";
    if (!form.disciplina.trim()) err.disciplina = "Informe a disciplina";
    if (!form.professor.trim()) err.professor = "Informe o professor";
    if (!form.periodo) err.periodo = "Selecione o período";
    if (!form.tipo_instrumental) err.tipo_instrumental = "Selecione o tipo";
    if (!form.titulo.trim()) err.titulo = "Informe o título";
    if (Object.keys(err).length) { setErros(err); return; }

    setEnviando(true);
    try {
      const payload = {
        ...form,
        valor_total: form.valor_total === "" ? 0 : Number(form.valor_total),
        itens: form.itens.filter(it => it.enunciado?.trim()),
        alunos: form.alunos.filter(a => a.nome?.trim()),
      };
      if (instrumental?.id) {
        await pb.collection("instrumentais").update(instrumental.id, payload);
      } else {
        await pb.collection("instrumentais").create(payload);
      }
      onSaved();
      onClose();
    } catch (err) {
      console.error(err);
      setErros({ geral: "Erro ao salvar. Tente novamente." });
    } finally {
      setEnviando(false);
    }
  }

  const inp = (k) => `w-full px-3 py-2 bg-gray-50 border ${erros[k] ? "border-red-400/60" : "border-gray-200"} rounded-xl text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-iema-blue transition-colors`;
  const sel = (k) => `w-full px-3 py-2 bg-gray-50 border ${erros[k] ? "border-red-400/60" : "border-gray-200"} rounded-xl text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-iema-blue transition-colors`;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="titulo-modal-instr">
      <div className="bg-white border border-gray-200 rounded-2xl w-full max-w-2xl shadow-2xl my-8">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 id="titulo-modal-instr" className="font-semibold text-gray-800 text-base">
            {instrumental ? "Editar Instrumental" : "Novo Instrumental"}
          </h2>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-800 hover:bg-gray-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue" aria-label="Fechar">✕</button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="px-6 py-5 flex flex-col gap-4">
          {/* Linha 1 */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="i-turma" className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Turma</label>
              <select id="i-turma" value={form.turma} onChange={e => set("turma", e.target.value)} className={sel("turma")}>
                <option value="">Selecione...</option>
                {TURMAS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              {erros.turma && <p className="text-xs text-red-400 mt-1">{erros.turma}</p>}
            </div>
            <div>
              <label htmlFor="i-periodo" className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Período</label>
              <select id="i-periodo" value={form.periodo} onChange={e => set("periodo", e.target.value)} className={sel("periodo")}>
                <option value="">Selecione...</option>
                <optgroup label="1º Semestre">
                  {PERIODOS.filter(p => p.semestre === "1º Semestre").map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                </optgroup>
                <optgroup label="2º Semestre">
                  {PERIODOS.filter(p => p.semestre === "2º Semestre").map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                </optgroup>
              </select>
              {erros.periodo && <p className="text-xs text-red-400 mt-1">{erros.periodo}</p>}
            </div>
          </div>

          {/* Linha 2 */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="i-disciplina" className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Disciplina</label>
              <input id="i-disciplina" type="text" value={form.disciplina} onChange={e => set("disciplina", e.target.value)} placeholder="Ex: Matemática" className={inp("disciplina")} />
              {erros.disciplina && <p className="text-xs text-red-400 mt-1">{erros.disciplina}</p>}
            </div>
            <div>
              <label htmlFor="i-professor" className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Professor(a)</label>
              <input id="i-professor" type="text" value={form.professor} onChange={e => set("professor", e.target.value)} placeholder="Nome do professor" className={inp("professor")} />
              {erros.professor && <p className="text-xs text-red-400 mt-1">{erros.professor}</p>}
            </div>
          </div>

          {/* Linha 3 */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="i-tipo" className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Tipo de Instrumental</label>
              <select id="i-tipo" value={form.tipo_instrumental} onChange={e => set("tipo_instrumental", e.target.value)} className={sel("tipo_instrumental")}>
                <option value="">Selecione...</option>
                {TIPOS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              {erros.tipo_instrumental && <p className="text-xs text-red-400 mt-1">{erros.tipo_instrumental}</p>}
            </div>
            <div>
              <label htmlFor="i-status" className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Status</label>
              <select id="i-status" value={form.status} onChange={e => set("status", e.target.value)} className={sel("status")}>
                <option value="rascunho">Rascunho</option>
                <option value="aplicado">Aplicado</option>
                <option value="corrigido">Corrigido</option>
                <option value="sincronizado">Sincronizado</option>
              </select>
            </div>
          </div>

          {/* Título e data */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="i-titulo" className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Título</label>
              <input id="i-titulo" type="text" value={form.titulo} onChange={e => set("titulo", e.target.value)} placeholder="Ex: Prova 1º Período" className={inp("titulo")} />
              {erros.titulo && <p className="text-xs text-red-400 mt-1">{erros.titulo}</p>}
            </div>
            <div>
              <label htmlFor="i-data" className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Data de Aplicação</label>
              <input id="i-data" type="date" value={form.data_aplicacao} onChange={e => set("data_aplicacao", e.target.value)} className={inp("data_aplicacao")} />
            </div>
          </div>

          {/* Valor total e descrição */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="i-valor" className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Valor Total (pontos)</label>
              <input id="i-valor" type="number" min="0" value={form.valor_total} onChange={e => set("valor_total", e.target.value)} placeholder="10" className={inp("valor_total")} />
            </div>
            <div className="col-span-2">
              <label htmlFor="i-descricao" className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Descrição / Orientações</label>
              <input id="i-descricao" type="text" value={form.descricao} onChange={e => set("descricao", e.target.value)} placeholder="Orientações gerais..." className={inp("descricao")} />
            </div>
          </div>

          {/* Questões/Itens */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Questões / Itens</span>
              <button type="button" onClick={addItem} className="flex items-center gap-1 px-2 py-1 rounded-lg bg-iema-blue/20 hover:bg-iema-blue/40 text-blue-300 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue">
                <PlusIcon className="w-3 h-3" aria-hidden="true" /> Adicionar questão
              </button>
            </div>
            {form.itens.length === 0 && (
              <p className="text-xs text-gray-300 italic px-2">Sem questões cadastradas — opcional.</p>
            )}
            {form.itens.map((it, i) => (
              <div key={i} className="flex gap-2 mb-2">
                <input type="text" value={it.enunciado} onChange={e => setItem(i, "enunciado", e.target.value)} placeholder={`Questão ${i + 1}`} className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-iema-blue" />
                <input type="number" min="0" value={it.pontos} onChange={e => setItem(i, "pontos", e.target.value)} placeholder="Pts" className="w-20 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-iema-blue" />
                <button type="button" onClick={() => removeItem(i)} className="p-2 rounded-xl text-red-400/50 hover:text-red-400 hover:bg-red-400/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400" aria-label="Remover questão">
                  <TrashIcon className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>

          {/* Alunos com notas */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Alunos e Notas</span>
              <button type="button" onClick={addAluno} className="flex items-center gap-1 px-2 py-1 rounded-lg bg-iema-blue/20 hover:bg-iema-blue/40 text-blue-300 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue">
                <PlusIcon className="w-3 h-3" aria-hidden="true" /> Adicionar aluno
              </button>
            </div>
            {form.alunos.length === 0 && (
              <p className="text-xs text-gray-300 italic px-2">Sem alunos ainda — adicione para registrar notas.</p>
            )}
            {form.alunos.map((a, i) => (
              <div key={i} className="flex gap-2 mb-2">
                <input type="text" value={a.nome} onChange={e => setAluno(i, "nome", e.target.value)} placeholder={`Nome do aluno ${i + 1}`} className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-iema-blue" />
                <input type="number" min="0" step="0.1" value={a.nota} onChange={e => setAluno(i, "nota", e.target.value)} placeholder="Nota" className="w-24 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-iema-blue" />
                <input type="text" value={a.obs} onChange={e => setAluno(i, "obs", e.target.value)} placeholder="Obs." className="w-32 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-iema-blue" />
                <button type="button" onClick={() => removeAluno(i)} className="p-2 rounded-xl text-red-400/50 hover:text-red-400 hover:bg-red-400/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400" aria-label="Remover aluno">
                  <TrashIcon className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>

          {/* Observações */}
          <div>
            <label htmlFor="i-obs" className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Observações Gerais</label>
            <textarea id="i-obs" value={form.observacoes} onChange={e => set("observacoes", e.target.value)} placeholder="Observações adicionais..." rows={2} className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-iema-blue transition-colors resize-none" />
          </div>

          {erros.geral && <p className="text-sm text-red-400">{erros.geral}</p>}

          <div className="flex justify-end gap-2 pt-2 border-t border-gray-200">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-gray-200 text-gray-500 hover:text-gray-800 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue">Cancelar</button>
            <button type="submit" disabled={enviando} className="px-5 py-2 rounded-xl bg-iema-blue hover:bg-blue-600 disabled:opacity-50 text-gray-800 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue">
              {enviando ? "Salvando..." : (instrumental ? "Salvar alterações" : "Criar instrumental")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Card de instrumental ──────────────────────────────────────────────────
function InstrumentalCard({ item, onEdit, onDelete, onSincronizar }) {
  const [expandido, setExpandido] = useState(false);
  const periodo = PERIODOS.find(p => p.value === String(item.periodo));
  const alunos = Array.isArray(item.alunos) ? item.alunos.filter(a => a.nome?.trim()) : [];
  const itens = Array.isArray(item.itens) ? item.itens.filter(it => it.enunciado?.trim()) : [];

  return (
    <article className="bg-white border border-gray-200 rounded-2xl overflow-hidden hover:border-iema-blue/30 hover:shadow-md transition-all">
      <div className="flex items-start gap-3 p-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${STATUS_COLOR[item.status] || "text-blue-400 bg-blue-400/10 border-blue-400/20"}`}>
              {STATUS_LABEL[item.status] || item.status}
            </span>
            <span className="text-[10px] text-gray-400">{item.tipo_instrumental}</span>
            <span className="text-[10px] text-gray-400">·</span>
            <span className="text-[10px] text-gray-400">Turma {item.turma}</span>
            <span className="text-[10px] text-gray-400">·</span>
            <span className="text-[10px] text-gray-400">{periodo ? periodo.label : `Período ${item.periodo}`}</span>
          </div>
          <h3 className="text-sm font-semibold text-gray-800 truncate">{item.titulo}</h3>
          <p className="text-xs text-gray-500 mt-0.5">{item.disciplina} — {item.professor}</p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => gerarPdfInstrumental(item)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-emerald-400 hover:bg-emerald-400/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue"
            aria-label="Gerar PDF"
            title="Gerar PDF"
          >
            <FileDownIcon className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          {item.status !== "sincronizado" && (
            <button
              type="button"
              onClick={() => onSincronizar(item)}
              className="p-1.5 rounded-lg text-gray-400 hover:text-purple-400 hover:bg-purple-400/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue"
              aria-label="Marcar como sincronizado"
              title="Sincronizar com Ibutumy"
            >
              <RefreshCcwIcon className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onEdit(item)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-800 hover:bg-gray-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue"
            aria-label="Editar"
            title="Editar"
          >
            <EditIcon className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(item.id)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-400/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue"
            aria-label="Excluir"
            title="Excluir"
          >
            <TrashIcon className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setExpandido(e => !e)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-800 hover:bg-gray-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue"
            aria-expanded={expandido}
            aria-label={expandido ? "Recolher" : "Expandir"}
          >
            {expandido ? <ChevronUpIcon className="w-3.5 h-3.5" aria-hidden="true" /> : <ChevronDownIcon className="w-3.5 h-3.5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {expandido && (
        <div className="px-4 pb-4 border-t border-gray-100 pt-3 flex flex-col gap-3">
          <div className="grid grid-cols-3 gap-3 text-xs">
            <div><span className="text-gray-400">Valor total</span><p className="text-gray-800 font-semibold">{item.valor_total ? item.valor_total + " pts" : "—"}</p></div>
            <div><span className="text-gray-400">Data</span><p className="text-gray-800 font-semibold">{item.data_aplicacao || "—"}</p></div>
            <div><span className="text-gray-400">Questões</span><p className="text-gray-800 font-semibold">{itens.length}</p></div>
          </div>
          {item.descricao && <p className="text-xs text-gray-500 leading-relaxed">{item.descricao}</p>}
          {alunos.length > 0 && (
            <div>
              <p className="text-[10px] text-gray-400 uppercase font-semibold mb-1.5">Alunos ({alunos.length})</p>
              <div className="overflow-x-auto rounded-xl border border-gray-200">
                <table className="w-full text-xs">
                  <thead><tr className="border-b border-gray-200 bg-gray-50"><th className="text-left px-3 py-2 text-gray-400 font-medium">Aluno</th><th className="text-left px-3 py-2 text-gray-400 font-medium">Nota</th><th className="text-left px-3 py-2 text-gray-400 font-medium">Obs.</th></tr></thead>
                  <tbody>{alunos.map((a, i) => {
                    const nota = parseFloat(a.nota);
                    const cor = isNaN(nota) ? "text-gray-500" : nota >= 7 ? "text-emerald-600" : nota >= 5 ? "text-amber-600" : "text-red-600";
                    return (
                      <tr key={i} className="border-b border-gray-100 last:border-0">
                        <td className="px-3 py-2 text-gray-800">{a.nome}</td>
                        <td className={`px-3 py-2 font-bold ${cor}`}>{a.nota !== "" ? a.nota : "—"}</td>
                        <td className="px-3 py-2 text-gray-400">{a.obs || "—"}</td>
                      </tr>
                    );
                  })}</tbody>
                </table>
              </div>
            </div>
          )}
          {item.observacoes && <p className="text-xs text-gray-400 italic">{item.observacoes}</p>}
        </div>
      )}
    </article>
  );
}

// ─── Principal ─────────────────────────────────────────────────────────────
export default function InstrumentaisTab() {
  const [instrumentais, setInstrumentais] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [modal, setModal] = useState(null); // null | "novo" | { item }
  const [refresh, setRefresh] = useState(0);
  const [filtroTurma, setFiltroTurma] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("");
  const [sinc, setSinc] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    setCarregando(true);
    pb.collection("instrumentais")
      .getList(1, 200, { sort: "-created", signal: controller.signal })
      .then(r => setInstrumentais(r.items))
      .catch(err => { if (!err?.isAbort && err?.name !== "AbortError") console.error(err); })
      .finally(() => setCarregando(false));
    return () => controller.abort();
  }, [refresh]);

  function aoSalvar() { setRefresh(r => r + 1); }

  async function excluir(id) {
    if (!window.confirm("Excluir este instrumental?")) return;
    try { await pb.collection("instrumentais").delete(id); aoSalvar(); } catch (e) { console.error(e); }
  }

  async function sincronizar(item) {
    try {
      await pb.collection("instrumentais").update(item.id, { status: "sincronizado" });
      setSinc(item.titulo);
      setTimeout(() => setSinc(null), 3000);
      aoSalvar();
    } catch (e) { console.error(e); }
  }

  const lista = instrumentais.filter(i =>
    (!filtroTurma || i.turma === filtroTurma) &&
    (!filtroStatus || i.status === filtroStatus)
  );

  const resumo = {
    total: instrumentais.length,
    rascunho: instrumentais.filter(i => i.status === "rascunho").length,
    aplicado: instrumentais.filter(i => i.status === "aplicado").length,
    corrigido: instrumentais.filter(i => i.status === "corrigido").length,
    sincronizado: instrumentais.filter(i => i.status === "sincronizado").length,
  };

  return (
    <section aria-labelledby="titulo-instrumentais" className="flex flex-col gap-6 p-6">
      {/* Aviso de sincronizado */}
      {sinc && (
        <div role="alert" aria-live="polite" className="flex items-center gap-2 px-4 py-2.5 bg-purple-50 border border-purple-200 rounded-xl text-sm text-purple-700">
          <CheckCircleIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span><strong>{sinc}</strong> marcado como sincronizado com o Ibutumy.</span>
        </div>
      )}

      {/* Cabeçalho */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h2 id="titulo-instrumentais" className="font-bold text-xl text-gray-800 flex items-center gap-2">
          <ClockIcon className="w-4 h-4 text-iema-blue" aria-hidden="true" />
          Instrumentais Avaliativos
        </h2>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setRefresh(r => r + 1)} disabled={carregando} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-800 hover:bg-gray-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue disabled:opacity-40" aria-label="Atualizar">
            <RefreshCwIcon className={`w-3.5 h-3.5 ${carregando ? "animate-spin" : ""}`} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => setModal("novo")} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-iema-blue hover:bg-blue-700 text-white text-sm font-semibold transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue">
            <PlusIcon className="w-3.5 h-3.5" aria-hidden="true" />
            Novo instrumental
          </button>
        </div>
      </div>

      {/* Cards de resumo */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total", value: resumo.total, cor: "text-gray-800", bg: "bg-gray-50 border-gray-200" },
          { label: "Aplicados", value: resumo.aplicado, cor: "text-blue-600", bg: "bg-blue-50 border-blue-200" },
          { label: "Corrigidos", value: resumo.corrigido, cor: "text-emerald-600", bg: "bg-emerald-50 border-emerald-200" },
          { label: "Sincronizados", value: resumo.sincronizado, cor: "text-purple-600", bg: "bg-purple-50 border-purple-200" },
        ].map(c => (
          <div key={c.label} className={`${c.bg} border rounded-2xl px-4 py-4 text-center shadow-sm`}>
            <p className={`text-3xl font-bold ${c.cor}`}>{c.value}</p>
            <p className="text-xs text-gray-500 uppercase font-semibold mt-1">{c.label}</p>
          </div>
        ))}
      </div>

      {/* Filtros */}
      <div className="flex gap-2 flex-wrap">
        <select value={filtroTurma} onChange={e => setFiltroTurma(e.target.value)} className="px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-iema-blue">
          <option value="">Todas as turmas</option>
          {TURMAS.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <select value={filtroStatus} onChange={e => setFiltroStatus(e.target.value)} className="px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-iema-blue">
          <option value="">Todos os status</option>
          <option value="rascunho">Rascunho</option>
          <option value="aplicado">Aplicado</option>
          <option value="corrigido">Corrigido</option>
          <option value="sincronizado">Sincronizado</option>
        </select>
        {(filtroTurma || filtroStatus) && (
          <button type="button" onClick={() => { setFiltroTurma(""); setFiltroStatus(""); }} className="px-3 py-1.5 rounded-xl border border-gray-200 text-gray-500 hover:text-gray-800 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue">
            Limpar filtros
          </button>
        )}
      </div>

      {/* Lista */}
      {carregando ? (
        <div className="flex items-center justify-center py-12 gap-2 text-gray-400 text-sm">
          <span className="w-4 h-4 border-2 border-gray-200 border-t-iema-blue rounded-full animate-spin" aria-hidden="true" />
          Carregando instrumentais...
        </div>
      ) : lista.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3 border border-gray-200 rounded-2xl bg-gray-50">
          <ClockIcon className="w-10 h-10 text-gray-300" aria-hidden="true" />
          <p className="text-gray-500 text-sm">Nenhum instrumental encontrado.</p>
          <button type="button" onClick={() => setModal("novo")} className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-iema-blue text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue">
            <PlusIcon className="w-3.5 h-3.5" aria-hidden="true" />
            Criar o primeiro instrumental
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {lista.map(item => (
            <InstrumentalCard
              key={item.id}
              item={item}
              onEdit={setModal}
              onDelete={excluir}
              onSincronizar={sincronizar}
            />
          ))}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <InstrumentalModal
          instrumental={modal === "novo" ? null : modal}
          onClose={() => setModal(null)}
          onSaved={aoSalvar}
        />
      )}
    </section>
  );
}
