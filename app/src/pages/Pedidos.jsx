import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { pb } from "../lib/pb";
import NaoEncontrada from "./NaoEncontrada";

export default function Pedidos({ acesso }) {
  const [lista, setLista] = useState(null);
  const [erro, setErro] = useState("");

  const carregar = useCallback(async () => {
    try {
      const r = await pb.collection("pedidos_acesso").getFullList({ sort: "-created", requestKey: null });
      setLista(r);
      setErro("");
    } catch (e) {
      console.error(e);
      setErro("Não consegui carregar os pedidos agora. Tente de novo em instantes.");
    }
  }, []);

  useEffect(() => {
    if (acesso.dono) carregar();
  }, [acesso.dono, carregar]);

  if (!acesso.checado) return <p role="status" className="px-4 py-24 text-center text-lg font-bold">Conferindo seu acesso…</p>;
  if (!acesso.dono) return <NaoEncontrada />;

  async function alternar(p) {
    try {
      await pb.collection("pedidos_acesso").update(p.id, { atendido: !p.atendido }, { requestKey: null });
      carregar();
    } catch (e) {
      console.error(e);
      setErro("Não consegui atualizar este pedido.");
    }
  }
  async function apagar(p) {
    if (!window.confirm(`Apagar o pedido de ${p.nome}?`)) return;
    try {
      await pb.collection("pedidos_acesso").delete(p.id, { requestKey: null });
      carregar();
    } catch (e) {
      console.error(e);
      setErro("Não consegui apagar este pedido.");
    }
  }

  const pend = lista?.filter((p) => !p.atendido).length ?? 0;

  return (
    <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="text-4xl font-extrabold sm:text-5xl">Pedidos de acesso</h1>
      <p className="mt-3 text-lg text-ink-soft">
        Fale com cada pessoa pelo contato que ela deixou e envie o código de acesso. Marque como atendido para organizar a lista.
      </p>
      {erro && <p role="alert" className="mt-4 font-bold text-red">{erro}</p>}
      {lista === null && !erro && <p role="status" className="mt-8 font-bold">Carregando…</p>}
      {lista && (
        <>
          <p className="mt-6 font-bold">
            {pend === 0 ? "Nenhum pedido esperando resposta." : `${pend} ${pend === 1 ? "pedido esperando" : "pedidos esperando"} resposta.`}
          </p>
          <ul className="mt-4 grid gap-4">
            {lista.map((p) => (
              <li key={p.id} className={`card p-5 ${p.atendido ? "opacity-80" : ""}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-2xl font-extrabold">{p.nome}</h2>
                    <p className="font-bold break-all">{p.contato}</p>
                  </div>
                  <span className={`chip ${p.atendido ? "bg-card" : "bg-marker"}`}>{p.atendido ? "Atendido" : "Novo"}</span>
                </div>
                {p.concurso && <p className="mt-2"><span className="font-bold">Concurso:</span> {p.concurso}</p>}
                {p.mensagem && <p className="mt-1 whitespace-pre-wrap text-ink-soft">{p.mensagem}</p>}
                <p className="mt-2 text-sm text-ink-soft">{new Date(p.created.replace(" ", "T")).toLocaleString("pt-BR")}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" className="btn btn-sm" onClick={() => alternar(p)}>
                    {p.atendido ? "Marcar como novo" : "Marcar como atendido"}
                  </button>
                  <Link to={`/alunos?nome=${encodeURIComponent(p.nome)}&contato=${encodeURIComponent(p.contato)}&pedido=${p.id}`} className="btn btn-sm btn-light">
                    Gerar acesso para esta pessoa
                  </Link>
                  <button type="button" className="btn btn-sm btn-light" onClick={() => apagar(p)}>
                    Apagar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
