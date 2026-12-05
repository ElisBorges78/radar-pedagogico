import { pb } from "./pb";
import { precisaRepor, quantidadeAComprar } from "./utils";

const opt = { requestKey: null };

// Confere se a peça precisa de reposição e mantém a solicitação de compra atualizada.
export async function verificarReposicao(peca) {
  const abertas = await pb.collection("solicitacoes_compra").getFullList({
    filter: pb.filter('peca = {:id} && status = "aberta"', { id: peca.id }),
    ...opt,
  });
  if (precisaRepor(peca)) {
    const dados = {
      nome_peca: peca.nome,
      quantidade_atual: peca.quantidade || 0,
      estoque_minimo: peca.estoque_minimo || 0,
      quantidade_necessaria: quantidadeAComprar(peca),
    };
    if (abertas.length) {
      await pb.collection("solicitacoes_compra").update(abertas[0].id, dados, opt);
    } else {
      await pb.collection("solicitacoes_compra").create({ peca: peca.id, ...dados, status: "aberta" }, opt);
    }
    return { baixo: true };
  }
  for (const s of abertas) {
    await pb.collection("solicitacoes_compra").update(s.id, { status: "atendida" }, opt);
  }
  return { baixo: false };
}

// Baixa automática: tira do estoque e, se ficou baixo, gera o pedido para o setor de compras.
export async function darBaixa(pecaId, qtd, motivo) {
  const peca = await pb.collection("pecas").getOne(pecaId, opt);
  const atual = peca.quantidade || 0;
  if (qtd > atual) {
    throw new Error(`Não há ${peca.nome} suficiente no estoque (restam ${atual}).`);
  }
  const novo = atual - qtd;
  await pb.collection("pecas").update(pecaId, { quantidade: novo }, opt);
  await pb.collection("movimentacoes").create(
    { peca: pecaId, tipo: "saida", quantidade: qtd, saldo_apos: novo, motivo },
    opt,
  );
  const atualizada = { ...peca, quantidade: novo };
  const { baixo } = await verificarReposicao(atualizada);
  return { peca: atualizada, baixo };
}

export async function darEntrada(pecaId, qtd, motivo) {
  const peca = await pb.collection("pecas").getOne(pecaId, opt);
  const novo = (peca.quantidade || 0) + qtd;
  await pb.collection("pecas").update(pecaId, { quantidade: novo }, opt);
  await pb.collection("movimentacoes").create(
    { peca: pecaId, tipo: "entrada", quantidade: qtd, saldo_apos: novo, motivo },
    opt,
  );
  const atualizada = { ...peca, quantidade: novo };
  const { baixo } = await verificarReposicao(atualizada);
  return { peca: atualizada, baixo };
}
