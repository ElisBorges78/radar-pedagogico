import { useState } from "react";
import Clock from "icon:clock";
import RefreshCw from "icon:refresh-cw";
import BotaoWhatsapp from "./BotaoWhatsapp";
import { atualizarAcesso, pedirRenovacao } from "../lib/validade";

function usePedido() {
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState("");
  async function executar(fn) {
    setOcupado(true);
    setErro("");
    try {
      await fn();
    } catch (e) {
      console.error(e);
      setErro("Não consegui agora. Tente de novo em instantes.");
    } finally {
      setOcupado(false);
    }
  }
  return { ocupado, erro, executar };
}

// Faixa discreta para o aluno cujo acesso vence em breve (ou já pediu renovação).
export function FaixaValidade({ acesso }) {
  const p = usePedido();
  if (!acesso.logado || acesso.dono || !acesso.expira || acesso.vencido) return null;
  if (acesso.diasRestantes > 7 && !acesso.pediuRenovacao) return null;
  const d = acesso.diasRestantes;
  return (
    <div className="border-b-2 border-ink bg-marker">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 text-sm font-bold sm:px-6">
        <Clock className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span>
          Seu acesso vai até {acesso.dataFim} ({d <= 1 ? "falta 1 dia" : `faltam ${d} dias`}).
        </span>
        {acesso.pediuRenovacao ? (
          <span role="status">Pedido de renovação enviado. O proprietário vai falar com você.</span>
        ) : (
          <button type="button" className="btn btn-sm btn-light" disabled={p.ocupado} onClick={() => p.executar(pedirRenovacao)}>
            {p.ocupado ? "Enviando…" : "Quero renovar"}
          </button>
        )}
        {p.erro && <span role="alert">{p.erro}</span>}
      </div>
    </div>
  );
}

// Tela cheia quando o acesso já venceu.
export function AcessoVencido({ acesso }) {
  const p = usePedido();
  return (
    <section className="mx-auto max-w-xl px-4 py-16 sm:py-20">
      <p className="chip bg-marker">
        <Clock className="h-4 w-4" aria-hidden="true" /> Acesso vencido em {acesso.dataFim}
      </p>
      <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">
        Seu período de estudo <span className="marker">terminou</span>
      </h1>
      <p className="mt-4 text-lg text-ink-soft">Os seus planos continuam guardados. Peça a renovação e, assim que o proprietário liberar, tudo volta a abrir.</p>
      <div className="card mt-8 p-6">
        {acesso.pediuRenovacao ? (
          <p role="status" className="font-bold">
            Pedido de renovação enviado. O proprietário vai falar com você.
          </p>
        ) : (
          <button type="button" className="btn" disabled={p.ocupado} onClick={() => p.executar(pedirRenovacao)}>
            {p.ocupado ? "Enviando…" : "Quero renovar meu acesso"}
          </button>
        )}
        {p.erro && (
          <p role="alert" className="mt-3 font-bold text-red">
            {p.erro}
          </p>
        )}
        <div className="mt-5">
          <BotaoWhatsapp rotulo="Ou chame no WhatsApp:" />
        </div>
        <button type="button" className="btn btn-sm btn-light mt-5" disabled={p.ocupado} onClick={() => p.executar(atualizarAcesso)}>
          <RefreshCw className="h-4 w-4" aria-hidden="true" /> Já renovaram? Atualizar
        </button>
      </div>
    </section>
  );
}
