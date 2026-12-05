import { useState } from "react";
import { Link } from "react-router";
import Wrench from "icon:wrench";
import ArrowDown from "icon:arrow-down-from-line";
import ArrowUp from "icon:arrow-up-from-line";
import ShoppingCart from "icon:shopping-cart";
import Search from "icon:search";
import { useDados } from "../lib/dados.jsx";
import { Aviso, Cabecalho, Carregando, Modal } from "../components/ui.jsx";
import RevisaoForm from "../components/RevisaoForm.jsx";
import { MovimentoForm } from "../components/PecaForms.jsx";
import { fmtNum } from "../lib/utils";

const ACOES = [
  { tipo: "revisao", titulo: "Nova revisão", texto: "Registrar revisão e peças trocadas", Icon: Wrench },
  { tipo: "saida", titulo: "Dar baixa em peça", texto: "Tirar peças do estoque", Icon: ArrowDown },
  { tipo: "entrada", titulo: "Entrada de peças", texto: "Registrar peças que chegaram", Icon: ArrowUp },
];

function Escolha({ rotulo, itens, vazio, onEscolher }) {
  const [busca, setBusca] = useState("");
  const lista = itens.filter((i) => i.busca.toLowerCase().includes(busca.trim().toLowerCase()));
  return (
    <div className="flex flex-col gap-3">
      <div>
        <label htmlFor="atalho-busca" className="mb-1 block font-semibold">
          {rotulo}
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2" aria-hidden="true" />
          <input id="atalho-busca" className="input pl-10" value={busca} onChange={(e) => setBusca(e.target.value)} autoComplete="off" />
        </div>
      </div>
      {itens.length === 0 ? (
        <p className="text-steel">{vazio}</p>
      ) : lista.length === 0 ? (
        <p className="text-steel">Nada encontrado para essa busca.</p>
      ) : (
        <ul className="flex max-h-[50vh] flex-col gap-2 overflow-y-auto">
          {lista.map((i) => (
            <li key={i.id}>
              <button type="button" className="btn btn-ghost w-full !justify-between text-left" onClick={() => onEscolher(i.original)}>
                <span className="font-semibold">{i.titulo}</span>
                <span className="text-sm text-steel">{i.detalhe}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Atalhos() {
  const { carregando, veiculosInfo, pecas, recarregar } = useDados();
  const [modal, setModal] = useState(null); // {tipo, item}
  const [msg, setMsg] = useState(null);
  const fechar = () => setModal(null);

  if (carregando) return <Carregando />;

  const veiculosEsc = veiculosInfo.map((v) => ({
    id: v.id,
    original: v,
    busca: `${v.placa} ${v.modelo} ${v.marca}`,
    titulo: v.placa,
    detalhe: [v.marca, v.modelo].filter(Boolean).join(" "),
  }));
  const pecasEsc = pecas.map((p) => ({
    id: p.id,
    original: p,
    busca: `${p.nome} ${p.codigo || ""}`,
    titulo: p.nome,
    detalhe: `${fmtNum(p.quantidade)} em estoque`,
  }));

  const concluido = (texto) => {
    fechar();
    setMsg(texto);
    recarregar();
  };

  const titulos = { revisao: "Nova revisão", saida: "Dar baixa", entrada: "Entrada de peças" };

  return (
    <div className="anima">
      <Cabecalho titulo="Atalhos" sub="As tarefas do dia a dia a um toque. Escolha o que quer fazer." />
      {msg && (
        <div className="mb-4">
          <Aviso tipo="sucesso">{msg}</Aviso>
        </div>
      )}
      <ul className="grid gap-4 sm:grid-cols-2">
        {ACOES.map(({ tipo, titulo, texto, Icon }) => (
          <li key={tipo}>
            <button
              type="button"
              className="card-strong flex min-h-28 w-full items-center gap-4 p-5 text-left transition-transform hover:-translate-y-0.5"
              onClick={() => {
                setMsg(null);
                setModal({ tipo, item: null });
              }}
            >
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md bg-amber text-ink">
                <Icon className="h-7 w-7" aria-hidden="true" />
              </span>
              <span className="flex flex-col">
                <span className="h-display text-2xl">{titulo}</span>
                <span className="text-steel">{texto}</span>
              </span>
            </button>
          </li>
        ))}
        <li>
          <Link
            to="/compras"
            className="card-strong flex min-h-28 w-full items-center gap-4 p-5 transition-transform hover:-translate-y-0.5"
          >
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md bg-amber text-ink">
              <ShoppingCart className="h-7 w-7" aria-hidden="true" />
            </span>
            <span className="flex flex-col">
              <span className="h-display text-2xl">Relatório de compras</span>
              <span className="text-steel">Ver o que comprar, imprimir ou enviar</span>
            </span>
          </Link>
        </li>
      </ul>

      <Modal
        aberto={!!modal}
        onClose={fechar}
        titulo={modal ? `${titulos[modal.tipo]}${modal.item ? "" : " — escolha"}` : ""}
        largo={modal?.tipo === "revisao" && !!modal?.item}
      >
        {modal && !modal.item && modal.tipo === "revisao" && (
          <Escolha rotulo="Buscar veículo (placa ou modelo)" itens={veiculosEsc} vazio="Nenhum veículo cadastrado ainda. Cadastre em Veículos." onEscolher={(item) => setModal({ tipo: "revisao", item })} />
        )}
        {modal && !modal.item && modal.tipo !== "revisao" && (
          <Escolha rotulo="Buscar peça (nome ou código)" itens={pecasEsc} vazio="Nenhuma peça cadastrada ainda. Cadastre em Estoque." onEscolher={(item) => setModal({ tipo: modal.tipo, item })} />
        )}
        {modal?.item && modal.tipo === "revisao" && (
          <RevisaoForm veiculo={modal.item} onCancelar={fechar} onSalvo={() => concluido(`Revisão do veículo ${modal.item.placa} registrada.`)} />
        )}
        {modal?.item && modal.tipo !== "revisao" && (
          <MovimentoForm
            peca={modal.item}
            tipo={modal.tipo}
            onCancelar={fechar}
            onSalvo={() => concluido(modal.tipo === "saida" ? `Baixa registrada: ${modal.item.nome}.` : `Entrada registrada: ${modal.item.nome}.`)}
          />
        )}
      </Modal>
    </div>
  );
}
