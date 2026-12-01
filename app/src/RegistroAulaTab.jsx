import { useState, useEffect } from "react";
import { pb } from "./lib/pb";
import PlusIcon from "icon:plus";
import RefreshCwIcon from "icon:refresh-cw";
import BookOpenIcon from "icon:book-open";
import CheckCircleIcon from "icon:check-circle";
import TrashIcon from "icon:trash";
import ChevronDownIcon from "icon:chevron-down";
import ChevronUpIcon from "icon:chevron-up";
import { enfileirar } from "./lib/syncQueue";

const TURMAS = ["100","101","102","103","200","203","204","205","300","301","302","303"];

const PERIODOS = [
  { grupo: "1º Semestre", options: [
    { value: "1", label: "1º Período" },
    { value: "2", label: "2º Período" },
  ]},
  { grupo: "2º Semestre", options: [
    { value: "3", label: "3º Período" },
    { value: "4", label: "4º Período" },
  ]},
];

const METODOLOGIAS = [
  "Aula expositiva",
  "Aula dialogada",
  "Trabalho em grupo",
  "Resolução de exercícios",
  "Pesquisa orientada",
  "Laboratório / Prática",
  "Seminário / Apresentação",
  "Leitura e interpretação",
  "Videoaula / Multimídia",
  "Outros",
];

const RECURSOS = [
  "Quadro branco",
  "Livro didático",
  "Projetor / Datashow",
  "Computador",
  "Material impresso",
  "Vídeo / Áudio",
  "Laboratório",
  "Apostila",
];

const FORM_VAZIO = {
  turma: "", disciplina: "", professor: "", data_aula: "",
  periodo: "", numero_aula: "", conteudo: "", habilidades: "",
  metodologia: "", recursos: [], observacoes: "",
};

function inputCls(err) {
  return `w-full px-3 py-2.5 rounded-lg border text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-[#1a7a6e] transition-colors ${err ? "border-red-400" : "border-gray-300 hover:border-gray-400"}`;
}

function Field({ label, children, error, htmlFor, required }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={htmlFor} className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {error && <p role="alert" className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

function RegistroCard({ reg, onDelete }) {
  const [aberto, setAberto] = useState(false);
  const periodoLabel = PERIODOS.flatMap(g => g.options).find(o => o.value === reg.periodo)?.label || reg.periodo;

  return (
    <div className={`bg-white border rounded-xl overflow-hidden transition-all ${reg.sincronizado ? "border-emerald-200" : "border-gray-200"}`}>
      <button
        type="button"
        onClick={() => setAberto(v => !v)}
        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a7a6e]"
        aria-expanded={aberto}
      >
        <span className="w-9 h-9 rounded-lg bg-[#1a7a6e]/10 flex items-center justify-center shrink-0">
          <BookOpenIcon className="w-4 h-4 text-[#1a7a6e]" aria-hidden="true" />
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-800 truncate">{reg.conteudo}</p>
          <p className="text-xs text-gray-500">{reg.turma} · {reg.disciplina} · {periodoLabel} · {reg.data_aula}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {reg.sincronizado
            ? <span className="text-xs bg-emerald-100 text-emerald-700 font-semibold px-2 py-0.5 rounded-full">Sincronizado</span>
            : <span className="text-xs bg-amber-100 text-amber-700 font-semibold px-2 py-0.5 rounded-full">Pendente</span>
          }
          {aberto ? <ChevronUpIcon className="w-4 h-4 text-gray-400" aria-hidden="true" /> : <ChevronDownIcon className="w-4 h-4 text-gray-400" aria-hidden="true" />}
        </div>
      </button>

      {aberto && (
        <div className="border-t border-gray-100 px-4 py-4 bg-gray-50 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div><span className="font-semibold text-gray-600">Professor:</span> <span className="text-gray-800">{reg.professor}</span></div>
          <div><span className="font-semibold text-gray-600">Nº da aula:</span> <span className="text-gray-800">{reg.numero_aula || "—"}</span></div>
          {reg.habilidades && <div className="sm:col-span-2"><span className="font-semibold text-gray-600">Habilidades/Objetivos:</span><p className="text-gray-700 mt-0.5">{reg.habilidades}</p></div>}
          {reg.metodologia && <div><span className="font-semibold text-gray-600">Metodologia:</span> <span className="text-gray-800">{reg.metodologia}</span></div>}
          {reg.recursos && <div><span className="font-semibold text-gray-600">Recursos:</span> <span className="text-gray-800">{reg.recursos}</span></div>}
          {reg.observacoes && <div className="sm:col-span-2"><span className="font-semibold text-gray-600">Observações:</span><p className="text-gray-700 mt-0.5">{reg.observacoes}</p></div>}
          <div className="sm:col-span-2 flex justify-end pt-1">
            <button
              type="button"
              onClick={() => onDelete(reg.id)}
              className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
            >
              <TrashIcon className="w-3.5 h-3.5" aria-hidden="true" />
              Excluir
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function RegistroAulaTab() {
  const [form, setForm] = useState(FORM_VAZIO);
  const [erros, setErros] = useState({});
  const [salvando, setSalvando] = useState(false);
  const [sucesso, setSucesso] = useState(false);
  const [offlineMsg, setOfflineMsg] = useState(false);
  const [registros, setRegistros] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [mostrarForm, setMostrarForm] = useState(false);

  function set(campo, valor) {
    setForm(f => ({ ...f, [campo]: valor }));
    setErros(e => ({ ...e, [campo]: undefined }));
  }

  function toggleRecurso(r) {
    setForm(f => {
      const lista = f.recursos.includes(r) ? f.recursos.filter(x => x !== r) : [...f.recursos, r];
      return { ...f, recursos: lista };
    });
  }

  function validar() {
    const e = {};
    if (!form.turma) e.turma = "Selecione a turma";
    if (!form.disciplina.trim()) e.disciplina = "Informe a disciplina";
    if (!form.professor.trim()) e.professor = "Informe o professor";
    if (!form.data_aula) e.data_aula = "Informe a data";
    if (!form.periodo) e.periodo = "Selecione o período";
    if (!form.conteudo.trim()) e.conteudo = "Descreva o conteúdo da aula";
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const e2 = validar();
    if (Object.keys(e2).length) { setErros(e2); return; }
    setSalvando(true);
    const payload = {
      turma: form.turma,
      disciplina: form.disciplina.trim(),
      professor: form.professor.trim(),
      data_aula: form.data_aula,
      periodo: form.periodo,
      numero_aula: form.numero_aula ? parseInt(form.numero_aula, 10) : null,
      conteudo: form.conteudo.trim(),
      habilidades: form.habilidades.trim() || null,
      metodologia: form.metodologia || null,
      recursos: form.recursos.join(", ") || null,
      observacoes: form.observacoes.trim() || null,
      sincronizado: false,
    };
    try {
      if (!navigator.onLine) throw new Error("offline");
      await pb.collection("registro_aulas").create(payload);
      setSucesso(true);
      setForm(FORM_VAZIO);
      setMostrarForm(false);
      setRefresh(r => r + 1);
      setTimeout(() => setSucesso(false), 3000);
    } catch {
      enfileirar("registro_aulas", payload);
      setOfflineMsg(true);
      setForm(FORM_VAZIO);
      setMostrarForm(false);
      setTimeout(() => setOfflineMsg(false), 4000);
    } finally {
      setSalvando(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    setCarregando(true);
    pb.collection("registro_aulas")
      .getList(1, 100, { sort: "-created", signal: controller.signal })
      .then(r => setRegistros(r.items))
      .catch(err => { if (!err?.isAbort && err?.name !== "AbortError") console.error(err); })
      .finally(() => setCarregando(false));
    return () => controller.abort();
  }, [refresh]);

  async function handleDelete(id) {
    if (!confirm("Excluir este registro?")) return;
    try { await pb.collection("registro_aulas").delete(id); setRefresh(r => r + 1); }
    catch (err) { console.error(err); }
  }

  return (
    <div className="flex flex-col gap-5 px-4 py-5 max-w-4xl mx-auto">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <BookOpenIcon className="w-5 h-5 text-[#1a7a6e]" aria-hidden="true" />
            Registro de Aulas
          </h2>
          <p className="text-sm text-gray-500 mt-0.5">Registre o conteúdo e andamento das aulas ministradas</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setRefresh(r => r + 1)}
            className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a7a6e]"
            aria-label="Atualizar lista"
          >
            <RefreshCwIcon className={`w-4 h-4 ${carregando ? "animate-spin" : ""}`} aria-hidden="true" />
            Atualizar
          </button>
          <button
            type="button"
            onClick={() => setMostrarForm(v => !v)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white rounded-lg transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a7a6e]"
            style={{ background: "linear-gradient(135deg,#0d5c52,#1a7a6e)" }}
          >
            <PlusIcon className="w-4 h-4" aria-hidden="true" />
            {mostrarForm ? "Cancelar" : "Nova Aula"}
          </button>
        </div>
      </div>

      {/* Mensagens de feedback */}
      {sucesso && (
        <div role="alert" className="flex items-center gap-2 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-sm font-semibold">
          <CheckCircleIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
          Aula registrada com sucesso!
        </div>
      )}
      {offlineMsg && (
        <div role="alert" className="flex items-center gap-2 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-700 text-sm font-semibold">
          Sem internet — registro salvo localmente e será enviado quando reconectar.
        </div>
      )}

      {/* Formulário */}
      {mostrarForm && (
        <form onSubmit={handleSubmit} noValidate className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
          <h3 className="text-base font-bold text-gray-800 border-b border-gray-100 pb-3">Dados da Aula</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Turma */}
            <Field label="Turma" htmlFor="ra-turma" required error={erros.turma}>
              <select id="ra-turma" value={form.turma} onChange={e => set("turma", e.target.value)} className={inputCls(erros.turma)}>
                <option value="">Selecione a turma</option>
                {TURMAS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </Field>

            {/* Disciplina */}
            <Field label="Disciplina" htmlFor="ra-disciplina" required error={erros.disciplina}>
              <input id="ra-disciplina" type="text" value={form.disciplina} onChange={e => set("disciplina", e.target.value)} placeholder="Ex: Matemática, Português..." className={inputCls(erros.disciplina)} />
            </Field>

            {/* Professor */}
            <Field label="Professor(a)" htmlFor="ra-professor" required error={erros.professor}>
              <input id="ra-professor" type="text" value={form.professor} onChange={e => set("professor", e.target.value)} placeholder="Nome do professor(a)" className={inputCls(erros.professor)} />
            </Field>

            {/* Data */}
            <Field label="Data da Aula" htmlFor="ra-data" required error={erros.data_aula}>
              <input id="ra-data" type="date" value={form.data_aula} onChange={e => set("data_aula", e.target.value)} className={inputCls(erros.data_aula)} />
            </Field>

            {/* Período */}
            <Field label="Período" htmlFor="ra-periodo" required error={erros.periodo}>
              <select id="ra-periodo" value={form.periodo} onChange={e => set("periodo", e.target.value)} className={inputCls(erros.periodo)}>
                <option value="">Selecione o período</option>
                {PERIODOS.map(g => (
                  <optgroup key={g.grupo} label={g.grupo}>
                    {g.options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </optgroup>
                ))}
              </select>
            </Field>

            {/* Número da aula */}
            <Field label="Nº da Aula (opcional)" htmlFor="ra-numero">
              <input id="ra-numero" type="number" min="1" value={form.numero_aula} onChange={e => set("numero_aula", e.target.value)} placeholder="Ex: 12" className={inputCls(false)} />
            </Field>
          </div>

          {/* Conteúdo */}
          <Field label="Conteúdo Ministrado" htmlFor="ra-conteudo" required error={erros.conteudo}>
            <textarea id="ra-conteudo" rows={3} value={form.conteudo} onChange={e => set("conteudo", e.target.value)} placeholder="Descreva o conteúdo trabalhado na aula..." className={inputCls(erros.conteudo) + " resize-none"} />
          </Field>

          {/* Habilidades / Objetivos */}
          <Field label="Habilidades / Objetivos (opcional)" htmlFor="ra-habilidades">
            <textarea id="ra-habilidades" rows={2} value={form.habilidades} onChange={e => set("habilidades", e.target.value)} placeholder="Ex: Desenvolver o raciocínio lógico, Interpretar textos..." className={inputCls(false) + " resize-none"} />
          </Field>

          {/* Metodologia */}
          <Field label="Metodologia Utilizada (opcional)" htmlFor="ra-metodologia">
            <select id="ra-metodologia" value={form.metodologia} onChange={e => set("metodologia", e.target.value)} className={inputCls(false)}>
              <option value="">Selecione a metodologia</option>
              {METODOLOGIAS.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </Field>

          {/* Recursos */}
          <fieldset>
            <legend className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Recursos Utilizados (opcional)</legend>
            <div className="flex flex-wrap gap-2">
              {RECURSOS.map(r => (
                <button
                  key={r}
                  type="button"
                  onClick={() => toggleRecurso(r)}
                  aria-pressed={form.recursos.includes(r)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a7a6e] ${
                    form.recursos.includes(r)
                      ? "bg-[#1a7a6e] border-[#1a7a6e] text-white"
                      : "bg-white border-gray-300 text-gray-600 hover:border-[#1a7a6e]/50 hover:bg-[#1a7a6e]/5"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Observações */}
          <Field label="Observações (opcional)" htmlFor="ra-obs">
            <textarea id="ra-obs" rows={2} value={form.observacoes} onChange={e => set("observacoes", e.target.value)} placeholder="Ex: Dificuldades encontradas, ausências, recados para a coordenação..." className={inputCls(false) + " resize-none"} />
          </Field>

          {/* Botões */}
          <div className="flex gap-3 pt-2 border-t border-gray-100">
            <button
              type="button"
              onClick={() => { setMostrarForm(false); setForm(FORM_VAZIO); setErros({}); }}
              className="flex-1 sm:flex-none px-5 py-2.5 text-sm font-semibold border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={salvando}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-bold text-white rounded-lg transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a7a6e] disabled:opacity-60"
              style={{ background: "linear-gradient(135deg,#0d5c52,#1a7a6e)" }}
            >
              {salvando ? <RefreshCwIcon className="w-4 h-4 animate-spin" aria-hidden="true" /> : <CheckCircleIcon className="w-4 h-4" aria-hidden="true" />}
              {salvando ? "Salvando..." : "Salvar Registro"}
            </button>
          </div>
        </form>
      )}

      {/* Lista de registros */}
      <div className="flex flex-col gap-2">
        {carregando && (
          <div className="text-center py-8 text-gray-400 text-sm">Carregando registros...</div>
        )}
        {!carregando && registros.length === 0 && (
          <div className="text-center py-12 bg-white border border-dashed border-gray-200 rounded-2xl">
            <BookOpenIcon className="w-10 h-10 text-gray-300 mx-auto mb-3" aria-hidden="true" />
            <p className="text-gray-500 font-semibold">Nenhum registro ainda</p>
            <p className="text-gray-400 text-sm mt-1">Clique em "Nova Aula" para registrar a primeira aula.</p>
          </div>
        )}
        {registros.map(reg => (
          <RegistroCard key={reg.id} reg={reg} onDelete={handleDelete} />
        ))}
      </div>
    </div>
  );
}
