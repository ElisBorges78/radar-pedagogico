import { useState } from "react";
import Plus from "icon:plus";
import Trash from "icon:trash-2";
import { fmtMin, minutosTopico } from "../lib/plano";

let contador = 0;
export const novaChave = () => `k${Date.now().toString(36)}${contador++}`;

export function topicosDeTexto(texto) {
  return texto
    .split("\n")
    .map((l) => l.replace(/^\s*(\d+[.)\-–]?|[-•–*])\s*/, "").trim())
    .filter((l) => l.length > 2)
    .map((titulo) => ({ chave: novaChave(), titulo, detalhe: "", ativo: true }));
}

function Disciplina({ d, aoAlterar, aoRemover }) {
  const [novo, setNovo] = useState("");
  const ativos = d.topicos.filter((t) => t.ativo).length;
  const minutos = d.topicos.filter((t) => t.ativo).reduce((s, t) => s + minutosTopico(t), 0);

  const alterarTopico = (chave, parcial) =>
    aoAlterar({ ...d, topicos: d.topicos.map((t) => (t.chave === chave ? { ...t, ...parcial } : t)) });
  const adicionar = (e) => {
    e.preventDefault();
    const itens = topicosDeTexto(novo);
    if (!itens.length) return;
    aoAlterar({ ...d, topicos: [...d.topicos, ...itens] });
    setNovo("");
  };

  return (
    <section className={`card p-4 sm:p-5 ${d.ativo ? "" : "opacity-70"}`}>
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="checkbox"
          className="check"
          checked={d.ativo}
          onChange={(e) => aoAlterar({ ...d, ativo: e.target.checked })}
          aria-label={`Incluir a matéria ${d.nome} no plano`}
        />
        <div className="min-w-0 flex-1">
          <label htmlFor={`nome-${d.chave}`} className="sr-only">
            Nome da matéria
          </label>
          <input
            id={`nome-${d.chave}`}
            className="field font-display text-lg font-extrabold"
            value={d.nome}
            onChange={(e) => aoAlterar({ ...d, nome: e.target.value })}
          />
        </div>
        <span className="chip">
          {ativos} tópicos · {fmtMin(minutos)}
        </span>
        <button type="button" className="btn btn-sm btn-light" onClick={aoRemover}>
          <Trash className="h-4 w-4" /> Remover matéria
        </button>
      </div>

      {d.ativo && (
        <>
          <ul className="mt-4 grid gap-2">
            {d.topicos.map((t, i) => (
              <li key={t.chave} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  className="check"
                  checked={t.ativo}
                  onChange={(e) => alterarTopico(t.chave, { ativo: e.target.checked })}
                  aria-label={`Incluir o tópico ${i + 1}`}
                />
                <label htmlFor={`t-${t.chave}`} className="sr-only">
                  Tópico {i + 1}
                </label>
                <input
                  id={`t-${t.chave}`}
                  className={`field min-h-10 py-1.5 ${t.ativo ? "" : "line-through"}`}
                  value={t.titulo}
                  onChange={(e) => alterarTopico(t.chave, { titulo: e.target.value })}
                />
              </li>
            ))}
          </ul>
          <form onSubmit={adicionar} className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto] sm:items-end">
            <div>
              <label htmlFor={`add-${d.chave}`} className="mb-1 block text-sm font-bold">
                Adicionar tópicos (um por linha)
              </label>
              <textarea id={`add-${d.chave}`} rows={2} className="field" value={novo} onChange={(e) => setNovo(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-sm btn-light">
              <Plus className="h-4 w-4" /> Adicionar
            </button>
          </form>
        </>
      )}
    </section>
  );
}

export default function EditorDisciplinas({ lista, aoAlterar, aoRemover, aoAdicionar }) {
  const [nome, setNome] = useState("");
  const [texto, setTexto] = useState("");
  const [erro, setErro] = useState("");

  const adicionar = (e) => {
    e.preventDefault();
    const topicos = topicosDeTexto(texto);
    if (!nome.trim()) return setErro("Dê um nome para a matéria.");
    if (!topicos.length) return setErro("Escreva ao menos um tópico, um por linha.");
    aoAdicionar({ chave: novaChave(), nome: nome.trim(), ativo: true, topicos });
    setNome("");
    setTexto("");
    setErro("");
  };

  return (
    <div className="grid gap-4">
      {lista.map((d) => (
        <Disciplina key={d.chave} d={d} aoAlterar={aoAlterar} aoRemover={() => aoRemover(d.chave)} />
      ))}

      <form onSubmit={adicionar} className="rounded-2xl border-2 border-dashed border-ink p-4 sm:p-5">
        <h3 className="font-display text-lg font-extrabold">Faltou alguma matéria?</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="nova-nome" className="mb-1 block text-sm font-bold">
              Nome da matéria
            </label>
            <input id="nova-nome" className="field" value={nome} onChange={(e) => setNome(e.target.value)} />
          </div>
          <div>
            <label htmlFor="nova-topicos" className="mb-1 block text-sm font-bold">
              Tópicos (um por linha)
            </label>
            <textarea id="nova-topicos" rows={3} className="field" value={texto} onChange={(e) => setTexto(e.target.value)} />
          </div>
        </div>
        {erro && (
          <p role="alert" className="mt-2 font-bold text-red">
            {erro}
          </p>
        )}
        <button type="submit" className="btn btn-sm mt-3">
          <Plus className="h-4 w-4" /> Adicionar matéria
        </button>
      </form>
    </div>
  );
}
