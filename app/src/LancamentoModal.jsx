import { useState } from "react";
import { pb } from "./lib/pb";
import { enfileirar } from "./lib/syncQueue";
import XIcon from "icon:x";
import CheckIcon from "icon:check";
import AlertCircleIcon from "icon:alert-circle";
import WifiOffIcon from "icon:wifi-off";

const TURMAS = ["100", "101", "102", "103", "200", "203", "204", "205", "300", "301", "302", "303"];
const DISCIPLINAS = [
  "Matemática", "Português", "Física", "Química", "Biologia",
  "História", "Geografia", "Filosofia", "Sociologia", "Inglês",
  "Educação Física", "Arte",
];
const TRIMESTRES = [
  { value: "1", label: "1º Período", semestre: "1" },
  { value: "2", label: "2º Período", semestre: "1" },
  { value: "3", label: "3º Período", semestre: "2" },
  { value: "4", label: "4º Período", semestre: "2" },
];

export default function LancamentoModal({ tipo, onClose, onSaved }) {
  const isNota = tipo === "nota";

  const [form, setForm] = useState({
    turma: "",
    disciplina: "",
    professor: "",
    trimestre: "",
    aluno: "",
    valor_nota: "",
    faltas: "",
    assunto: "",
    observacao: "",
  });
  const [erros, setErros] = useState({});
  const [salvando, setSalvando] = useState(false);
  const [sucesso, setSucesso] = useState(false);
  const [salvoOffline, setSalvoOffline] = useState(false);

  function set(field, value) {
    setForm(f => ({ ...f, [field]: value }));
    setErros(e => ({ ...e, [field]: undefined }));
  }

  function validar() {
    const e = {};
    if (!form.turma) e.turma = "Selecione a turma";
    if (!form.disciplina) e.disciplina = "Selecione a disciplina";
    if (!form.professor.trim()) e.professor = "Informe o nome do professor";
    if (!form.trimestre) e.trimestre = "Selecione o período";
    if (!form.aluno.trim()) e.aluno = "Informe o nome do aluno";
    if (isNota) {
      const n = parseFloat(form.valor_nota);
      if (form.valor_nota === "" || isNaN(n)) e.valor_nota = "Informe a nota";
      else if (n < 0 || n > 10) e.valor_nota = "Nota deve ser entre 0 e 10";
    } else {
      if (form.faltas !== "0" && form.faltas !== "1") e.faltas = "Marque Presente ou Ausente";
    }
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errosVal = validar();
    if (Object.keys(errosVal).length > 0) {
      setErros(errosVal);
      return;
    }
    setSalvando(true);
    const payload = {
      tipo,
      turma: form.turma,
      disciplina: form.disciplina,
      professor: form.professor.trim(),
      trimestre: form.trimestre,
      aluno: form.aluno.trim(),
      valor_nota: isNota ? parseFloat(form.valor_nota) : null,
      faltas: !isNota ? parseInt(form.faltas, 10) : null,
      assunto: form.assunto.trim() || null,
      observacao: form.observacao.trim() || null,
      sincronizado: false,
    };
    try {
      if (!navigator.onLine) throw new Error("offline");
      await pb.collection("lancamentos").create(payload);
      setSucesso(true);
      setTimeout(() => { onSaved?.(); onClose(); }, 1200);
    } catch (err) {
      // Se offline ou sem conexão, salva na fila local
      if (!navigator.onLine || !err?.status || err?.status === 0) {
        enfileirar("lancamentos", payload);
        setSalvoOffline(true);
        setTimeout(() => { onSaved?.(); onClose(); }, 2000);
      } else {
        setErros({ geral: "Não foi possível salvar. Tente novamente." });
      }
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-titulo"
    >
      <div className="relative w-full max-w-lg bg-white border border-gray-200 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 id="modal-titulo" className="font-display font-bold text-gray-800 text-base">
            {isNota ? "Lançamento de Nota" : "Lançamento de Frequência"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue"
            aria-label="Fechar"
          >
            <XIcon className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate>
          <div className="px-6 py-5 flex flex-col gap-4 max-h-[70vh] overflow-y-auto">

            {erros.geral && (
              <div role="alert" className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-iema-danger/15 border border-iema-danger/30 text-red-300 text-xs">
                <AlertCircleIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                {erros.geral}
              </div>
            )}

            {/* Turma */}
            <Field label="Turma" error={erros.turma} htmlFor="f-turma">
              <select
                id="f-turma"
                value={form.turma}
                onChange={e => set("turma", e.target.value)}
                className={selectCls(erros.turma)}
                aria-invalid={!!erros.turma}
                aria-describedby={erros.turma ? "err-turma" : undefined}
              >
                <option value="">Selecione...</option>
                {TURMAS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </Field>

            {/* Disciplina */}
            <Field label="Disciplina" error={erros.disciplina} htmlFor="f-disciplina">
              <select
                id="f-disciplina"
                value={form.disciplina}
                onChange={e => set("disciplina", e.target.value)}
                className={selectCls(erros.disciplina)}
                aria-invalid={!!erros.disciplina}
                aria-describedby={erros.disciplina ? "err-disciplina" : undefined}
              >
                <option value="">Selecione...</option>
                {DISCIPLINAS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </Field>

            {/* Professor */}
            <Field label="Professor(a)" error={erros.professor} htmlFor="f-professor">
              <input
                id="f-professor"
                type="text"
                value={form.professor}
                onChange={e => set("professor", e.target.value)}
                placeholder="Nome completo do professor"
                className={inputCls(erros.professor)}
                aria-invalid={!!erros.professor}
                aria-describedby={erros.professor ? "err-professor" : undefined}
              />
            </Field>

            {/* Período */}
            <Field label="Período" error={erros.trimestre} htmlFor="f-trimestre">
              <select
                id="f-trimestre"
                value={form.trimestre}
                onChange={e => set("trimestre", e.target.value)}
                className={selectCls(erros.trimestre)}
                aria-invalid={!!erros.trimestre}
                aria-describedby={erros.trimestre ? "err-trimestre" : undefined}
              >
                <option value="">Selecione...</option>
                <optgroup label="1º Semestre">
                  {TRIMESTRES.filter(t => t.semestre === "1").map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </optgroup>
                <optgroup label="2º Semestre">
                  {TRIMESTRES.filter(t => t.semestre === "2").map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </optgroup>
              </select>
            </Field>

            {/* Aluno */}
            <Field label="Aluno(a)" error={erros.aluno} htmlFor="f-aluno">
              <input
                id="f-aluno"
                type="text"
                value={form.aluno}
                onChange={e => set("aluno", e.target.value)}
                placeholder="Nome completo do aluno"
                className={inputCls(erros.aluno)}
                aria-invalid={!!erros.aluno}
                aria-describedby={erros.aluno ? "err-aluno" : undefined}
              />
            </Field>

            {/* Nota ou Faltas */}
            {isNota ? (
              <Field label="Nota (0 a 10)" error={erros.valor_nota} htmlFor="f-nota">
                <input
                  id="f-nota"
                  type="number"
                  min="0"
                  max="10"
                  step="0.1"
                  value={form.valor_nota}
                  onChange={e => set("valor_nota", e.target.value)}
                  placeholder="Ex: 8.5"
                  className={inputCls(erros.valor_nota)}
                  aria-invalid={!!erros.valor_nota}
                  aria-describedby={erros.valor_nota ? "err-valor_nota" : undefined}
                />
              </Field>
            ) : (
              <Field label="Situação na aula" error={erros.faltas} htmlFor="f-presenca">
                <div className="flex gap-3 mt-1" role="group" aria-label="Marcar presença ou ausência">
                  <button
                    type="button"
                    id="f-presenca"
                    onClick={() => set("faltas", "0")}
                    aria-pressed={form.faltas === "0"}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border-2 font-semibold text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                      form.faltas === "0"
                        ? "bg-emerald-500 border-emerald-500 text-white shadow-md"
                        : "bg-white border-gray-300 text-gray-600 hover:border-emerald-400 hover:bg-emerald-50"
                    }`}
                  >
                    <span className="text-lg" aria-hidden="true">{form.faltas === "0" ? "✅" : "☐"}</span>
                    Presente
                  </button>
                  <button
                    type="button"
                    onClick={() => set("faltas", "1")}
                    aria-pressed={form.faltas === "1"}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border-2 font-semibold text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                      form.faltas === "1"
                        ? "bg-red-500 border-red-500 text-white shadow-md"
                        : "bg-white border-gray-300 text-gray-600 hover:border-red-400 hover:bg-red-50"
                    }`}
                  >
                    <span className="text-lg" aria-hidden="true">{form.faltas === "1" ? "❌" : "☐"}</span>
                    Ausente
                  </button>
                </div>
                {erros.faltas && <p role="alert" id="err-faltas" className="text-xs text-red-500 mt-1">{erros.faltas}</p>}
              </Field>
            )}

            {/* Assunto da aula */}
            <Field label="Assunto da aula (opcional)" htmlFor="f-assunto">
              <input
                id="f-assunto"
                type="text"
                value={form.assunto}
                onChange={e => set("assunto", e.target.value)}
                placeholder="Ex: Equações do 2º grau, Fotossíntese..."
                className={inputCls(false)}
              />
            </Field>

            {/* Observação */}
            <Field label="Observação (opcional)" htmlFor="f-obs">
              <textarea
                id="f-obs"
                value={form.observacao}
                onChange={e => set("observacao", e.target.value)}
                placeholder="Alguma observação sobre este lançamento..."
                rows={2}
                className={inputCls(false) + " resize-none"}
              />
            </Field>

          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={salvando || sucesso || salvoOffline}
              className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue disabled:opacity-60 ${
                sucesso
                  ? "bg-iema-success text-white"
                  : salvoOffline
                  ? "bg-amber-500 text-white"
                  : "bg-iema-blue hover:bg-blue-700 text-white"
              }`}
            >
              {sucesso ? (
                <>
                  <CheckIcon className="w-4 h-4" aria-hidden="true" />
                  Salvo!
                </>
              ) : salvoOffline ? (
                <>
                  <WifiOffIcon className="w-4 h-4" aria-hidden="true" />
                  Salvo offline — será enviado em breve
                </>
              ) : salvando ? (
                <span className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 border-2 border-gray-200 border-t-white rounded-full animate-spin" aria-hidden="true" />
                  Salvando...
                </span>
              ) : (
                "Salvar Lançamento"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, error, htmlFor, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-xs font-semibold text-gray-500">
        {label}
      </label>
      {children}
      {error && (
        <p id={`err-${htmlFor?.replace("f-", "")}`} role="alert" className="text-xs text-red-400 flex items-center gap-1">
          <AlertCircleIcon className="w-3 h-3 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}

function inputCls(error) {
  return `w-full bg-gray-50 border ${error ? "border-iema-danger/60" : "border-gray-200"} rounded-lg px-3 py-2 text-sm text-gray-800 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-iema-blue focus:border-transparent transition-all`;
}

function selectCls(error) {
  return `w-full bg-gray-50 border ${error ? "border-iema-danger/60" : "border-gray-200"} rounded-lg px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-iema-blue focus:border-transparent transition-all`;
}
