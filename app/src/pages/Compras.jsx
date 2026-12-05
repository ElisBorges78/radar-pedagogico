import { useState } from "react";
import ShoppingCart from "icon:shopping-cart";
import Printer from "icon:printer";
import Download from "icon:download";
import Copy from "icon:copy";
import Mail from "icon:mail";
import RefreshCw from "icon:refresh-cw";
import PackageCheck from "icon:package-check";
import { useDados } from "../lib/dados.jsx";
import { verificarReposicao } from "../lib/estoque";
import { Aviso, Cabecalho, Carregando, Modal, Vazio } from "../components/ui.jsx";
import { MovimentoForm } from "../components/PecaForms.jsx";
import { LOTE_PEDIDO, fmtData, fmtDataHora, fmtNum, hojeISO } from "../lib/utils";

export default function Compras() {
  const { carregando, solicitacoes, solicitacoesAbertas, pecas, recarregar } = useDados();
  const [conferindo, setConferindo] = useState(false);
  const [msg, setMsg] = useState(null);
  const [receber, setReceber] = useState(null);

  const itens = solicitacoesAbertas.map((s) => {
    const p = pecas.find((x) => x.id === s.peca);
    return { ...s, quantidade_necessaria: LOTE_PEDIDO, peca: p, nome: p?.nome || s.nome_peca, codigo: p?.codigo || "", fornecedor: p?.fornecedor || "", unidade: p?.unidade || "un" };
  });
  const atendidas = solicitacoes.filter((s) => s.status === "atendida").slice(0, 5);

  const conferir = async () => {
    setConferindo(true);
    setMsg(null);
    try {
      for (const p of pecas) await verificarReposicao(p);
      await recarregar();
      setMsg({ tipo: "ok", texto: "Estoque conferido. O relatório está atualizado." });
    } catch {
      setMsg({ tipo: "erro", texto: "Não foi possível conferir o estoque agora. Tente de novo." });
    }
    setConferindo(false);
  };

  const linhasTexto = () =>
    [
      `RELATÓRIO DE COMPRAS — ${fmtData(hojeISO())}`,
      "",
      ...itens.map((i) => `• ${i.nome}${i.codigo ? ` (${i.codigo})` : ""}: comprar ${fmtNum(i.quantidade_necessaria)} ${i.unidade} — em estoque ${fmtNum(i.quantidade_atual)}, mínimo ${fmtNum(i.estoque_minimo)}${i.fornecedor ? ` — fornecedor: ${i.fornecedor}` : ""}`),
    ].join("\n");

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(linhasTexto());
      setMsg({ tipo: "ok", texto: "Relatório copiado. É só colar numa mensagem." });
    } catch {
      setMsg({ tipo: "erro", texto: "Não foi possível copiar. Use o botão de imprimir ou baixar." });
    }
  };

  const baixar = () => {
    const cab = ["Peça", "Código", "Fornecedor", "Em estoque", "Mínimo", "Quantidade a comprar", "Unidade"];
    const linhas = itens.map((i) => [i.nome, i.codigo, i.fornecedor, i.quantidade_atual, i.estoque_minimo, i.quantidade_necessaria, i.unidade]);
    const csv = [cab, ...linhas].map((l) => l.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(";")).join("\n");
    const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `relatorio-compras-${hojeISO()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="anima">
      <Cabecalho titulo="Relatório de compras" sub="Lista automática para o setor de compras: o que está acabando e quanto precisa ser comprado.">
        <button type="button" className="btn btn-ghost" onClick={conferir} disabled={conferindo}>
          <RefreshCw className={`h-5 w-5 ${conferindo ? "animate-spin" : ""}`} aria-hidden="true" />
          Conferir estoque agora
        </button>
      </Cabecalho>

      {msg && (
        <div className="no-print mb-4">
          <Aviso tipo={msg.tipo}>{msg.texto}</Aviso>
        </div>
      )}

      {carregando ? (
        <Carregando />
      ) : itens.length === 0 ? (
        <Vazio icone={PackageCheck} titulo="Nada para comprar">
          Todas as peças estão acima do estoque mínimo. Quando alguma ficar baixa, ela aparece aqui sozinha.
        </Vazio>
      ) : (
        <section className="card-strong print-area overflow-hidden" aria-labelledby="t-rel">
          <div className="hazard h-2" aria-hidden="true" />
          <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div>
              <h2 id="t-rel" className="h-display text-3xl">
                Pedido ao setor de compras
              </h2>
              <p className="text-steel">
                {fmtData(hojeISO())} · {itens.length} {itens.length === 1 ? "item" : "itens"} para comprar
              </p>
            </div>
            <div className="no-print flex flex-wrap gap-2">
              <button type="button" className="btn btn-primary btn-sm" onClick={() => window.print()}>
                <Printer className="h-4 w-4" aria-hidden="true" />
                Imprimir
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={baixar}>
                <Download className="h-4 w-4" aria-hidden="true" />
                Baixar planilha
              </button>
              <a
                className="btn btn-ghost btn-sm"
                href={`mailto:?subject=${encodeURIComponent("Relatório de compras — " + fmtData(hojeISO()))}&body=${encodeURIComponent(linhasTexto())}`}
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                Abrir no meu e-mail
              </a>
              <button type="button" className="btn btn-ghost btn-sm" onClick={copiar}>
                <Copy className="h-4 w-4" aria-hidden="true" />
                Copiar texto
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[40rem] text-left">
              <thead className="border-y-2 border-ink bg-warn-soft">
                <tr>
                  <th scope="col" className="px-4 py-2.5 text-sm font-semibold">Peça</th>
                  <th scope="col" className="px-4 py-2.5 text-sm font-semibold">Fornecedor</th>
                  <th scope="col" className="px-4 py-2.5 text-right text-sm font-semibold">Em estoque</th>
                  <th scope="col" className="px-4 py-2.5 text-right text-sm font-semibold">Mínimo</th>
                  <th scope="col" className="px-4 py-2.5 text-right text-sm font-semibold">Comprar</th>
                  <th scope="col" className="no-print px-4 py-2.5 text-sm font-semibold">
                    <span className="sr-only">Ação</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {itens.map((i) => (
                  <tr key={i.id} className="border-b border-line last:border-0">
                    <td className="px-4 py-3">
                      <p className="font-semibold">{i.nome}</p>
                      {i.codigo && <p className="font-mono text-sm text-steel">{i.codigo}</p>}
                    </td>
                    <td className="px-4 py-3">{i.fornecedor || "—"}</td>
                    <td className="px-4 py-3 text-right font-mono">{fmtNum(i.peca ? i.peca.quantidade : i.quantidade_atual)}</td>
                    <td className="px-4 py-3 text-right font-mono">{fmtNum(i.estoque_minimo)}</td>
                    <td className="px-4 py-3 text-right">
                      <span className="inline-block rounded-md bg-amber px-2.5 py-1 font-mono text-lg font-medium text-ink">
                        {fmtNum(i.quantidade_necessaria)} {i.unidade}
                      </span>
                    </td>
                    <td className="no-print px-4 py-3 text-right">
                      {i.peca && (
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setReceber(i)}>
                          <PackageCheck className="h-4 w-4" aria-hidden="true" />
                          Registrar chegada
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {atendidas.length > 0 && (
        <section className="no-print mt-8" aria-labelledby="t-ok">
          <h2 id="t-ok" className="h-display mb-3 text-3xl">
            Pedidos já atendidos
          </h2>
          <ul className="card divide-y divide-line">
            {atendidas.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <span className="font-semibold">{s.nome_peca}</span>
                <span className="text-sm text-steel">
                  {fmtNum(s.quantidade_necessaria)} pedidos · {fmtDataHora(s.updated)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Modal aberto={!!receber} onClose={() => setReceber(null)} titulo="Registrar chegada">
        {receber && (
          <MovimentoForm
            peca={receber.peca}
            tipo="entrada"
            qtdInicial={receber.quantidade_necessaria}
            onCancelar={() => setReceber(null)}
            onSalvo={() => {
              setReceber(null);
              setMsg({ tipo: "ok", texto: "Chegada registrada. O estoque foi atualizado." });
              recarregar();
            }}
          />
        )}
      </Modal>
    </div>
  );
}
