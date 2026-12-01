import { useState } from "react";
import { pb } from "./lib/pb";
import { enfileirar } from "./lib/syncQueue";
import XIcon from "icon:x";
import CheckIcon from "icon:check";
import AlertCircleIcon from "icon:alert-circle";
import PlusIcon from "icon:plus";
import TrashIcon from "icon:trash-2";
import UsersIcon from "icon:users";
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

function linhaVazia(id) {
  return { id, aluno: "", valor_nota: "", faltas: "", assunto: "", observacao: "" };
}

export default function LancamentoTurmaModal({ tipo, onClose, onSaved }) {
  const isNota = tipo === "nota";

  const [cabecalho, setCabecalho] = useState({
    turma: "", disciplina: "", professor: "", trimestre: "", assunto: "",
  });
  const [alunos, setAlunos] = useState([linhaVazia(1), linhaVazia(2), linhaVazia(3)]);
  const [proximoId, setProximoId] = useState(4);
  const [errosCab, setErrosCab] = useState({});
  const [errosAlunos, setErrosAlunos] = useState({});
  const [salvando, setSalvando] = useState(false);
  const [progresso, setProgresso] = useState(null); // {feitos, total}
  const [concluido, setConcluido] = useState(false);
  const [erroGeral, setErroGeral] = useState(null);

  function setCab(campo, valor) {
    setCabecalho(c => ({ ...c, [campo]: valor }));
    setErrosCab(e => ({ ...e, [campo]: undefined }));
  }

  function setAluno(id, campo, valor) {
    setAlunos(list => list.map(a => a.id === id ? { ...a, [campo]: valor } : a));
    setErrosAlunos(e => ({ ...e, [`${id}_${campo}`]: undefined }));
  }

  function adicionarLinha() {
    setAlunos(list => [...list, linhaVazia(proximoId)]);
    setProximoId(n => n + 1);
  }

  function removerLinha(id) {
    setAlunos(list => list.filter(a => a.id !== id));
  }

  function validar() {
    const ec = {};
    if (!cabecalho.turma) ec.turma = "Selecione a turma";
    if (!cabecalho.disciplina) ec.disciplina = "Selecione a disciplina";
    if (!cabecalho.professor.trim()) ec.professor = "Informe o professor";
    if (!cabecalho.trimestre) ec.trimestre = "Selecione o período";

    const ea = {};
    const alunosPreenchidos = alunos.filter(a => a.aluno.trim());
    if (alunosPreenchidos.length === 0) {
      ec.alunos = "Adicione ao menos um aluno";
    }
    for (const a of alunosPreenchidos) {
      if (isNota) {
        const n = parseFloat(a.valor_nota);
        if (a.valor_nota === "" || isNaN(n)) ea[`${a.id}_valor_nota`] = "Informe a nota";
        else if (n < 0 || n > 10) ea[`${a.id}_valor_nota`] = "0 a 10";
      } else {
        if (a.faltas !== "0" && a.faltas !== "1") ea[`${a.id}_faltas`] = "Marque P ou F";
      }
    }
    return { ec, ea, alunosPreenchidos };
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const { ec, ea, alunosPreenchidos } = validar();
    if (Object.keys(ec).length > 0 || Object.keys(ea).length > 0) {
      setErrosCab(ec);
      setErrosAlunos(ea);
      return;
    }

    setSalvando(true);
    setErroGeral(null);
    setProgresso({ feitos: 0, total: alunosPreenchidos.length });

    const offline = !navigator.onLine;
    let feitos = 0;

    for (const a of alunosPreenchidos) {
      const payload = {
        tipo,
        turma: cabecalho.turma,
        disciplina: cabecalho.disciplina,
        professor: cabecalho.professor.trim(),
        trimestre: cabecalho.trimestre,
        aluno: a.aluno.trim(),
        valor_nota: isNota ? parseFloat(a.valor_nota) : null,
        faltas: !isNota ? parseInt(a.faltas, 10) : null,
        assunto: cabecalho.assunto?.trim() || null,
        observacao: a.observacao?.trim() || null,
        sincronizado: false,
      };
      try {
        if (offline) throw new Error("offline");
        await pb.collection("lancamentos").create(payload);
        feitos++;
        setProgresso({ feitos, total: alunosPreenchidos.length });
      } catch (err) {
        if (offline || !err?.status || err?.status === 0) {
          // Sem conexão — enfileira o restante
          enfileirar("lancamentos", payload);
          feitos++;
          setProgresso({ feitos, total: alunosPreenchidos.length });
        } else {
          setErroGeral(`Erro ao salvar o aluno "${a.aluno}". Os demais foram salvos.`);
          setSalvando(false);
          onSaved?.();
          return;
        }
      }
    }

    setSalvando(false);
    setConcluido(true);
    setTimeout(() => {
      onSaved?.();
      onClose();
    }, offline ? 2200 : 1400);
  }

  const inputCls = (err) =>
    `w-full bg-gray-50 border ${err ? "border-red-500/60" : "border-gray-200"} rounded-lg px-3 py-2 text-sm text-gray-800 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-iema-blue focus:border-transparent transition-all`;

  const selectCls = (err) =>
    `w-full bg-gray-50 border ${err ? "border-red-500/60" : "border-gray-200"} rounded-lg px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-iema-blue focus:border-transparent transition-all`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-8 bg-black/60 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-turma-titulo"
    >
      <div className="relative w-full max-w-2xl bg-white border border-gray-200 rounded-2xl shadow-2xl mb-8">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 sticky top-0 bg-white rounded-t-2xl z-10">
          <div className="flex items-center gap-2.5">
            <UsersIcon className="w-4 h-4 text-iema-accent" aria-hidden="true" />
            <h2 id="modal-turma-titulo" className="font-display font-bold text-gray-800 text-base">
              Lançamento por Turma — {isNota ? "Notas" : "Frequências"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue"
            aria-label="Fechar"
          >
            <XIcon className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="px-6 py-5 flex flex-col gap-5">

            {erroGeral && (
              <div role="alert" className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-red-500/15 border border-red-500/30 text-red-300 text-xs">
                <AlertCircleIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                {erroGeral}
              </div>
            )}

            {/* Cabeçalho da turma */}
            <fieldset className="border border-gray-200 rounded-xl p-4">
              <legend className="px-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">Dados da Turma</legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="ct-turma" className="text-xs font-semibold text-gray-500">Turma</label>
                  <select id="ct-turma" value={cabecalho.turma} onChange={e => setCab("turma", e.target.value)} className={selectCls(errosCab.turma)} aria-invalid={!!errosCab.turma}>
                    <option value="">Selecione...</option>
                    {TURMAS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                  {errosCab.turma && <p role="alert" className="text-xs text-red-400">{errosCab.turma}</p>}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="ct-disciplina" className="text-xs font-semibold text-gray-500">Disciplina</label>
                  <select id="ct-disciplina" value={cabecalho.disciplina} onChange={e => setCab("disciplina", e.target.value)} className={selectCls(errosCab.disciplina)} aria-invalid={!!errosCab.disciplina}>
                    <option value="">Selecione...</option>
                    {DISCIPLINAS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                  {errosCab.disciplina && <p role="alert" className="text-xs text-red-400">{errosCab.disciplina}</p>}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="ct-professor" className="text-xs font-semibold text-gray-500">Professor(a)</label>
                  <input id="ct-professor" type="text" value={cabecalho.professor} onChange={e => setCab("professor", e.target.value)} placeholder="Nome do professor" className={inputCls(errosCab.professor)} aria-invalid={!!errosCab.professor} />
                  {errosCab.professor && <p role="alert" className="text-xs text-red-400">{errosCab.professor}</p>}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="ct-trimestre" className="text-xs font-semibold text-gray-500">Período</label>
                  <select id="ct-trimestre" value={cabecalho.trimestre} onChange={e => setCab("trimestre", e.target.value)} className={selectCls(errosCab.trimestre)} aria-invalid={!!errosCab.trimestre}>
                    <option value="">Selecione...</option>
                    <optgroup label="1º Semestre">
                      {TRIMESTRES.filter(t => t.semestre === "1").map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                    </optgroup>
                    <optgroup label="2º Semestre">
                      {TRIMESTRES.filter(t => t.semestre === "2").map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                    </optgroup>
                  </select>
                  {errosCab.trimestre && <p role="alert" className="text-xs text-red-400">{errosCab.trimestre}</p>}
                </div>

                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label htmlFor="ct-assunto" className="text-xs font-semibold text-gray-500">Assunto da aula (opcional)</label>
                  <input id="ct-assunto" type="text" value={cabecalho.assunto} onChange={e => setCab("assunto", e.target.value)} placeholder="Ex: Equações do 2º grau, Fotossíntese..." className={inputCls(false)} />
                </div>

              </div>
            </fieldset>

            {/* Lista de alunos */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Alunos da Turma
                </h3>
                <span className="text-[10px] text-gray-500">{alunos.filter(a => a.aluno.trim()).length} preenchido(s)</span>
              </div>

              {errosCab.alunos && (
                <p role="alert" className="text-xs text-red-400 flex items-center gap-1">
                  <AlertCircleIcon className="w-3 h-3 shrink-0" aria-hidden="true" />
                  {errosCab.alunos}
                </p>
              )}

              {/* Cabeçalho da tabela de alunos */}
              <div className={`grid gap-2 text-[10px] font-semibold text-gray-500 uppercase tracking-wider px-1 ${isNota ? "grid-cols-[1fr_80px_auto]" : "grid-cols-[1fr_80px_auto]"}`}>
                <span>Nome do Aluno(a)</span>
                <span>{isNota ? "Nota" : "Faltas"}</span>
                <span className="w-7" />
              </div>

              {/* Linhas */}
              <div className="flex flex-col gap-2">
                {alunos.map((a, idx) => (
                  <div key={a.id} className="grid gap-2 items-start" style={{ gridTemplateColumns: "1fr 80px auto" }}>

                    {/* Nome */}
                    <div>
                      <label htmlFor={`al-nome-${a.id}`} className="sr-only">Nome do aluno {idx + 1}</label>
                      <input
                        id={`al-nome-${a.id}`}
                        type="text"
                        value={a.aluno}
                        onChange={e => setAluno(a.id, "aluno", e.target.value)}
                        placeholder={`Aluno ${idx + 1}`}
                        className={inputCls(false)}
                      />
                    </div>

                    {/* Nota ou Faltas */}
                    <div>
                      {isNota ? (
                        <>
                          <label htmlFor={`al-nota-${a.id}`} className="sr-only">Nota do aluno {idx + 1}</label>
                          <input
                            id={`al-nota-${a.id}`}
                            type="number"
                            min="0" max="10" step="0.1"
                            value={a.valor_nota}
                            onChange={e => setAluno(a.id, "valor_nota", e.target.value)}
                            placeholder="0–10"
                            className={inputCls(errosAlunos[`${a.id}_valor_nota`])}
                            aria-invalid={!!errosAlunos[`${a.id}_valor_nota`]}
                          />
                          {errosAlunos[`${a.id}_valor_nota`] && (
                            <p role="alert" className="text-[10px] text-red-400 mt-0.5">{errosAlunos[`${a.id}_valor_nota`]}</p>
                          )}
                        </>
                      ) : (
                        <>
                          <div className="flex gap-1.5" role="group" aria-label={`Presença do aluno ${idx + 1}`}>
                            <button
                              type="button"
                              onClick={() => setAluno(a.id, "faltas", "0")}
                              aria-pressed={a.faltas === "0"}
                              className={`flex-1 flex items-center justify-center gap-1 py-2 px-2 rounded-lg border-2 font-semibold text-xs transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                                a.faltas === "0"
                                  ? "bg-emerald-500 border-emerald-500 text-white"
                                  : "bg-white border-gray-300 text-gray-600 hover:border-emerald-400 hover:bg-emerald-50"
                              }`}
                            >
                              <span aria-hidden="true">{a.faltas === "0" ? "✅" : "☐"}</span>
                              P
                            </button>
                            <button
                              type="button"
                              onClick={() => setAluno(a.id, "faltas", "1")}
                              aria-pressed={a.faltas === "1"}
                              className={`flex-1 flex items-center justify-center gap-1 py-2 px-2 rounded-lg border-2 font-semibold text-xs transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                                a.faltas === "1"
                                  ? "bg-red-500 border-red-500 text-white"
                                  : "bg-white border-gray-300 text-gray-600 hover:border-red-400 hover:bg-red-50"
                              }`}
                            >
                              <span aria-hidden="true">{a.faltas === "1" ? "❌" : "☐"}</span>
                              F
                            </button>
                          </div>
                          {errosAlunos[`${a.id}_faltas`] && (
                            <p role="alert" className="text-[10px] text-red-500 mt-0.5">{errosAlunos[`${a.id}_faltas`]}</p>
                          )}
                        </>
                      )}
                    </div>

                    {/* Remover */}
                    <button
                      type="button"
                      onClick={() => removerLinha(a.id)}
                      disabled={alunos.length <= 1}
                      className="mt-0.5 p-2 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue"
                      aria-label={`Remover linha do aluno ${idx + 1}`}
                    >
                      <TrashIcon className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Adicionar linha */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={adicionarLinha}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-gray-200 hover:border-iema-accent/40 text-gray-500 hover:text-gray-800 text-xs transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue"
                >
                  <PlusIcon className="w-3.5 h-3.5" aria-hidden="true" />
                  Adicionar mais um aluno
                </button>
                {!isNota && (
                  <>
                    <button
                      type="button"
                      onClick={() => setAlunos(list => list.map(a => ({ ...a, faltas: "0" })))}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                    >
                      ✅ Marcar todos Presentes
                    </button>
                    <button
                      type="button"
                      onClick={() => setAlunos(list => list.map(a => ({ ...a, faltas: "1" })))}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-red-300 bg-red-50 text-red-700 hover:bg-red-100 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                    >
                      ❌ Marcar todos Ausentes
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Barra de progresso durante salvamento */}
            {salvando && progresso && (
              <div className="flex flex-col gap-2" role="status" aria-live="polite" aria-label={`Salvando ${progresso.feitos} de ${progresso.total} alunos`}>
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Salvando lançamentos...</span>
                  <span>{progresso.feitos}/{progresso.total}</span>
                </div>
                <div className="w-full bg-gray-50 rounded-full h-2 border border-gray-200">
                  <div
                    className="bg-iema-blue h-2 rounded-full transition-all duration-300"
                    style={{ width: `${(progresso.feitos / progresso.total) * 100}%` }}
                  />
                </div>
              </div>
            )}

          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between gap-3 flex-wrap">
            <p className="text-[11px] text-gray-500">
              Linhas em branco serão ignoradas automaticamente.
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-sm text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={salvando || concluido}
                className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue disabled:opacity-60 ${
                  concluido ? "bg-emerald-600 text-white" : "bg-iema-blue hover:bg-blue-700 text-white"
                }`}
              >
                {concluido ? (
                  <><CheckIcon className="w-4 h-4" aria-hidden="true" />Tudo salvo!</>
                ) : salvando ? (
                  <><span className="w-3.5 h-3.5 border-2 border-gray-200 border-t-white rounded-full animate-spin" aria-hidden="true" />Salvando...</>
                ) : (
                  <>
                    <CheckIcon className="w-4 h-4" aria-hidden="true" />
                    Salvar Turma Completa
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
