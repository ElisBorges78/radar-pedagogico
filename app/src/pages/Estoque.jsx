import { useEffect, useState } from "react";
import { Link } from "react-router";
import Plus from "icon:plus";
import Boxes from "icon:boxes";
import ArrowDown from "icon:arrow-down-from-line";
import ArrowUp from "icon:arrow-up-from-line";
import Pencil from "icon:pencil";
import Trash from "icon:trash-2";
import { pb } from "../lib/pb";
import { useDados } from "../lib/dados.jsx";
import { Aviso, Cabecalho, Carregando, Modal, Selo, Vazio } from "../components/ui.jsx";
import { MovimentoForm, PecaForm } from "../components/PecaForms.jsx";
import { LOTE_PEDIDO, fmtDataHora, fmtNum, nivelEstoque } from "../lib/utils";

export default function Estoque() {
  const { carregando, pecas, recarregar, versao } = useDados();
  const [modal, setModal] = useState(null); // {tipo, peca}
  const [msg, setMsg] = useState(null);
  const [movs, setMovs] = useState([]);

  useEffect(() => {
    const c = new AbortController();
    pb.collection("movimentacoes")
      .getList(1, 12, { sort: "-created", expand: "peca", signal: c.signal, requestKey: null })
      .then((r) => setMovs(r.items))
      .catch(() => {});
    return () => c.abort();
  }, [versao]);

  const fechar = () => setModal(null);

  const apagar = async () => {
    try {
      await pb.collection("pecas").delete(modal.peca.id, { requestKey: null });
      fechar();
      await recarregar();
    } catch {
      setMsg({ tipo: "erro", texto: "Não foi possível excluir a peça." });
      fechar();
    }
  };

  const depoisMovimento = ({ peca, baixo }) => {
    fechar();
    setMsg(
      baixo
        ? { tipo: "info", texto: `${peca.nome}: estoque baixo (${fmtNum(peca.quantidade)} ${peca.unidade}). O pedido já foi enviado ao setor de compras.` }
        : { tipo: "ok", texto: `${peca.nome}: estoque atualizado para ${fmtNum(peca.quantidade)} ${peca.unidade}.` },
    );
    recarregar();
  };

  return (
    <div className="anima">
      <Cabecalho titulo="Estoque de peças" sub="As peças usadas nas revisões saem sozinhas daqui. Quando chegam ao mínimo, o pedido para o setor de compras é criado automaticamente.">
        <button type="button" className="btn btn-primary" onClick={() => setModal({ tipo: "nova" })}>
          <Plus className="h-5 w-5" aria-hidden="true" />
          Nova peça
        </button>
      </Cabecalho>

      {msg && (
        <div className="mb-4">
          <Aviso tipo={msg.tipo}>{msg.texto}</Aviso>
          {msg.tipo === "info" && (
            <Link to="/compras" className="btn btn-ghost btn-sm mt-2">
              Ver relatório de compras
            </Link>
          )}
        </div>
      )}

      {carregando ? (
        <Carregando />
      ) : pecas.length === 0 ? (
        <Vazio icone={Boxes} titulo="Estoque vazio">
          Cadastre as peças que você usa nas revisões e defina o estoque mínimo de cada uma.
        </Vazio>
      ) : (
        <ul className="flex flex-col gap-3">
          {pecas.map((p) => {
            const nivel = nivelEstoque(p);
            const ref = (p.estoque_minimo || 0) + LOTE_PEDIDO;
            const pct = Math.max(2, Math.min(100, ((p.quantidade || 0) / ref) * 100));
            return (
              <li key={p.id} className="card-strong p-4">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                  <div className="lg:w-1/3">
                    <p className="h-display text-2xl">{p.nome}</p>
                    <p className="text-sm text-steel">
                      {p.codigo ? <span className="font-mono">{p.codigo}</span> : null}
                      {p.codigo && p.fornecedor ? " · " : ""}
                      {p.fornecedor}
                    </p>
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p>
                        <span className="font-mono text-3xl">{fmtNum(p.quantidade)}</span>{" "}
                        <span className="text-steel">{p.unidade}</span>
                      </p>
                      <Selo nivel={nivel} rotulo={nivel === "ok" ? "Estoque ok" : undefined} />
                    </div>
                    <div className="mt-2 h-3 overflow-hidden rounded-full border border-ink bg-white" aria-hidden="true">
                      <div className={`h-full ${nivel === "ok" ? "bg-ok" : nivel === "baixo" ? "bg-amber" : "bg-alert"}`} style={{ width: `${pct}%` }} />
                    </div>
                    <p className="mt-1 text-sm text-steel">
                      Mínimo {fmtNum(p.estoque_minimo)} · Pedido de {fmtNum(LOTE_PEDIDO)} un
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setModal({ tipo: "saida", peca: p })}>
                      <ArrowUp className="h-4 w-4" aria-hidden="true" />
                      Dar baixa
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setModal({ tipo: "entrada", peca: p })}>
                      <ArrowDown className="h-4 w-4" aria-hidden="true" />
                      Entrada
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm px-2" onClick={() => setModal({ tipo: "editar", peca: p })}>
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                      <span className="sr-only">Editar {p.nome}</span>
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm px-2" onClick={() => setModal({ tipo: "excluir", peca: p })}>
                      <Trash className="h-4 w-4" aria-hidden="true" />
                      <span className="sr-only">Excluir {p.nome}</span>
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <section className="mt-10" aria-labelledby="t-mov">
        <h2 id="t-mov" className="h-display mb-3 text-3xl">
          Últimas movimentações
        </h2>
        {movs.length === 0 ? (
          <p className="text-steel">Nenhuma movimentação registrada ainda.</p>
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left">
              <thead className="border-b-2 border-ink bg-warn-soft">
                <tr>
                  <th scope="col" className="px-4 py-2.5 text-sm font-semibold">Quando</th>
                  <th scope="col" className="px-4 py-2.5 text-sm font-semibold">Peça</th>
                  <th scope="col" className="px-4 py-2.5 text-sm font-semibold">Movimento</th>
                  <th scope="col" className="px-4 py-2.5 text-sm font-semibold">Saldo</th>
                  <th scope="col" className="px-4 py-2.5 text-sm font-semibold">Motivo</th>
                </tr>
              </thead>
              <tbody>
                {movs.map((m) => (
                  <tr key={m.id} className="border-b border-line last:border-0">
                    <td className="px-4 py-3 font-mono text-sm">{fmtDataHora(m.created)}</td>
                    <td className="px-4 py-3 font-semibold">{m.expand?.peca?.nome || "—"}</td>
                    <td className="px-4 py-3 font-mono">
                      {m.tipo === "saida" ? "− " : "+ "}
                      {fmtNum(m.quantidade)}
                      <span className="font-sans text-sm text-steel"> {m.tipo === "saida" ? "saída" : "entrada"}</span>
                    </td>
                    <td className="px-4 py-3 font-mono">{fmtNum(m.saldo_apos)}</td>
                    <td className="px-4 py-3 text-sm">{m.motivo || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Modal aberto={modal?.tipo === "nova"} onClose={fechar} titulo="Nova peça" largo>
        <PecaForm
          onCancelar={fechar}
          onSalvo={() => {
            fechar();
            recarregar();
          }}
        />
      </Modal>
      <Modal aberto={modal?.tipo === "editar"} onClose={fechar} titulo="Editar peça" largo>
        {modal?.tipo === "editar" && (
          <PecaForm
            peca={modal.peca}
            onCancelar={fechar}
            onSalvo={() => {
              fechar();
              recarregar();
            }}
          />
        )}
      </Modal>
      <Modal aberto={modal?.tipo === "saida"} onClose={fechar} titulo="Dar baixa">
        {modal?.tipo === "saida" && <MovimentoForm peca={modal.peca} tipo="saida" onCancelar={fechar} onSalvo={depoisMovimento} />}
      </Modal>
      <Modal aberto={modal?.tipo === "entrada"} onClose={fechar} titulo="Entrada de peças">
        {modal?.tipo === "entrada" && <MovimentoForm peca={modal.peca} tipo="entrada" onCancelar={fechar} onSalvo={depoisMovimento} />}
      </Modal>
      <Modal aberto={modal?.tipo === "excluir"} onClose={fechar} titulo="Excluir peça?">
        <p>
          A peça <strong>{modal?.peca?.nome}</strong> será removida do estoque. As revisões antigas continuam mostrando o nome dela.
        </p>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button type="button" className="btn btn-ghost" onClick={fechar}>
            Cancelar
          </button>
          <button type="button" className="btn btn-danger" onClick={apagar}>
            Sim, excluir
          </button>
        </div>
      </Modal>
    </div>
  );
}
