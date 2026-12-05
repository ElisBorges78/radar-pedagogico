import { useState } from "react";
import { pb } from "../lib/pb";
import { darBaixa, darEntrada, verificarReposicao } from "../lib/estoque";
import { fmtNum } from "../lib/utils";
import { Aviso, Campo } from "./ui.jsx";

const num = (v) => (v === "" || v == null ? 0 : Number(v));
const opt = { requestKey: null };

export function PecaForm({ peca, onSalvo, onCancelar }) {
  const [f, setF] = useState({
    nome: peca?.nome || "",
    codigo: peca?.codigo || "",
    unidade: peca?.unidade || "un",
    quantidade: peca?.quantidade ?? 0,
    estoque_minimo: peca?.estoque_minimo ?? 15,
    
    fornecedor: peca?.fornecedor || "",
  });
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const enviar = async (e) => {
    e.preventDefault();
    setErro("");
    setSalvando(true);
    const dados = {
      ...f,
      nome: f.nome.trim(),
      quantidade: num(f.quantidade),
      estoque_minimo: num(f.estoque_minimo),
      estoque_ideal: 15,
    };
    try {
      const r = peca
        ? await pb.collection("pecas").update(peca.id, dados, opt)
        : await pb.collection("pecas").create(dados, opt);
      if (!peca && dados.quantidade > 0) {
        await pb.collection("movimentacoes").create(
          { peca: r.id, tipo: "entrada", quantidade: dados.quantidade, saldo_apos: dados.quantidade, motivo: "Estoque inicial" },
          opt,
        );
      }
      await verificarReposicao(r);
      onSalvo(r);
    } catch {
      setErro("Não foi possível salvar a peça. Confira os campos e tente de novo.");
      setSalvando(false);
    }
  };

  return (
    <form onSubmit={enviar} className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <Campo id="p-nome" label="Nome da peça">
          <input id="p-nome" className="input" required value={f.nome} onChange={set("nome")} />
        </Campo>
      </div>
      <Campo id="p-cod" label="Código">
        <input id="p-cod" className="input font-mono" value={f.codigo} onChange={set("codigo")} />
      </Campo>
      <Campo id="p-un" label="Unidade (un, L, jogo…)">
        <input id="p-un" className="input" value={f.unidade} onChange={set("unidade")} />
      </Campo>
      <Campo id="p-qtd" label={peca ? "Quantidade em estoque" : "Quantidade inicial"}>
        <input id="p-qtd" type="number" min="0" step="any" inputMode="decimal" className="input" value={f.quantidade} onChange={set("quantidade")} />
      </Campo>
      <Campo id="p-forn" label="Fornecedor">
        <input id="p-forn" className="input" value={f.fornecedor} onChange={set("fornecedor")} />
      </Campo>
      <Campo id="p-min" label="Estoque mínimo" dica="Com essa quantidade ou menos, o pedido de reposição vai para o setor de compras. O padrão é 15.">
        <input id="p-min" type="number" min="0" step="any" inputMode="decimal" className="input" value={f.estoque_minimo} onChange={set("estoque_minimo")} />
      </Campo>
      {erro && (
        <div className="sm:col-span-2">
          <Aviso tipo="erro">{erro}</Aviso>
        </div>
      )}
      <div className="flex flex-wrap justify-end gap-2 sm:col-span-2">
        <button type="button" className="btn btn-ghost" onClick={onCancelar}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-primary" disabled={salvando}>
          {salvando ? "Salvando…" : peca ? "Salvar alterações" : "Adicionar peça"}
        </button>
      </div>
    </form>
  );
}

export function MovimentoForm({ peca, tipo, qtdInicial = 1, onSalvo, onCancelar }) {
  const [qtd, setQtd] = useState(qtdInicial);
  const [motivo, setMotivo] = useState(tipo === "saida" ? "" : "Compra / reposição");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  const enviar = async (e) => {
    e.preventDefault();
    const q = num(qtd);
    if (q <= 0) {
      setErro("Informe uma quantidade maior que zero.");
      return;
    }
    setErro("");
    setSalvando(true);
    try {
      const r =
        tipo === "saida"
          ? await darBaixa(peca.id, q, motivo || "Saída manual")
          : await darEntrada(peca.id, q, motivo || "Entrada manual");
      onSalvo(r);
    } catch (err) {
      setErro(err?.message?.startsWith("Não há") ? err.message : "Não foi possível registrar. Tente de novo.");
      setSalvando(false);
    }
  };

  return (
    <form onSubmit={enviar} className="grid gap-4">
      <p>
        <strong>{peca.nome}</strong> — em estoque agora: <span className="font-mono">{fmtNum(peca.quantidade)}</span> {peca.unidade}
      </p>
      <Campo id="m-qtd" label={tipo === "saida" ? "Quantidade que saiu" : "Quantidade que chegou"}>
        <input id="m-qtd" type="number" min="0" step="any" inputMode="decimal" className="input" value={qtd} onChange={(e) => setQtd(e.target.value)} autoFocus />
      </Campo>
      <Campo id="m-motivo" label={tipo === "saida" ? "Motivo (veículo, ordem de serviço…)" : "Origem (nota fiscal, fornecedor…)"}>
        <input id="m-motivo" className="input" value={motivo} onChange={(e) => setMotivo(e.target.value)} />
      </Campo>
      {erro && <Aviso tipo="erro">{erro}</Aviso>}
      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" className="btn btn-ghost" onClick={onCancelar}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-primary" disabled={salvando}>
          {salvando ? "Salvando…" : tipo === "saida" ? "Dar baixa" : "Registrar entrada"}
        </button>
      </div>
    </form>
  );
}
