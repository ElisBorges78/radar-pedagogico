import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import KeyRound from "icon:key-round";
import Send from "icon:send";
import Check from "icon:circle-check";
import BotaoWhatsapp from "./BotaoWhatsapp";
import { AcessoVencido } from "./AvisoValidade";
import { entrarComCodigo, enviarPedido } from "../lib/acesso";

function FormCodigo() {
  const nav = useNavigate();
  const loc = useLocation();
  const [codigo, setCodigo] = useState("");
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    if (!codigo.trim()) return;
    setOcupado(true);
    setErro("");
    try {
      const ok = await entrarComCodigo(codigo);
      if (!ok) {
        setErro("Este código não confere. Confira se digitou tudo certo ou peça um novo ao proprietário.");
      } else {
        const destino = loc.pathname === "/entrar" ? loc.state?.de || "/planos" : loc.pathname;
        nav(destino, { replace: true });
      }
    } catch (err) {
      console.error(err);
      setErro("Não consegui conferir o código agora. Tente de novo em instantes.");
    } finally {
      setOcupado(false);
    }
  }

  return (
    <form onSubmit={enviar} className="card p-6 sm:p-8" noValidate>
      <KeyRound className="h-8 w-8" />
      <h2 className="mt-3 text-3xl font-extrabold">Já tenho um código</h2>
      <p className="mt-2 text-ink-soft">Digite o código de acesso que o proprietário da plataforma enviou para você.</p>
      <label htmlFor="codigo" className="mt-5 mb-1 block font-bold">
        Código de acesso
      </label>
      <input
        id="codigo"
        className="field font-mono tracking-wider uppercase"
        placeholder="GAB-XXXX-XXXX"
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        value={codigo}
        onChange={(e) => setCodigo(e.target.value)}
        aria-describedby={erro ? "erro-codigo" : undefined}
      />
      {erro && (
        <p id="erro-codigo" role="alert" className="mt-3 font-bold text-red">
          {erro}
        </p>
      )}
      <button type="submit" className="btn mt-5" disabled={ocupado}>
        {ocupado ? "Conferindo…" : "Entrar na plataforma"}
      </button>
    </form>
  );
}

export function FormPedido({ id = "pedido" }) {
  const [v, setV] = useState({ nome: "", contato: "", concurso: "", mensagem: "" });
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const set = (k) => (e) => setV((o) => ({ ...o, [k]: e.target.value }));

  async function enviar(e) {
    e.preventDefault();
    if (!v.nome.trim() || !v.contato.trim()) {
      setErro("Preencha seu nome e uma forma de contato (WhatsApp, e-mail ou Instagram).");
      return;
    }
    setOcupado(true);
    setErro("");
    try {
      await enviarPedido({ ...v, nome: v.nome.trim(), contato: v.contato.trim() });
      setEnviado(true);
    } catch (err) {
      console.error(err);
      setErro("Não consegui enviar seu pedido agora. Tente de novo em instantes.");
    } finally {
      setOcupado(false);
    }
  }

  if (enviado) {
    return (
      <div className="card p-6 sm:p-8" role="status">
        <Check className="h-8 w-8 text-green" />
        <h2 className="mt-3 text-3xl font-extrabold">Pedido recebido</h2>
        <p className="mt-2 text-ink-soft">
          O proprietário vai ver seu pedido e entrar em contato pelo meio que você informou. Quando ele enviar seu código, é só digitá-lo ao lado.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="card p-6 sm:p-8" noValidate>
      <Send className="h-8 w-8" />
      <h2 className="mt-3 text-3xl font-extrabold">Pedir acesso</h2>
      <p className="mt-2 text-ink-soft">A plataforma completa é liberada pelo proprietário. Deixe seu contato e ele fala com você.</p>
      <div className="mt-5 grid gap-4">
        <div>
          <label htmlFor={`${id}-nome`} className="mb-1 block font-bold">
            Seu nome
          </label>
          <input id={`${id}-nome`} className="field" autoComplete="name" value={v.nome} onChange={set("nome")} maxLength={120} />
        </div>
        <div>
          <label htmlFor={`${id}-contato`} className="mb-1 block font-bold">
            WhatsApp, e-mail ou Instagram
          </label>
          <input id={`${id}-contato`} className="field" autoComplete="off" value={v.contato} onChange={set("contato")} maxLength={200} />
        </div>
        <div>
          <label htmlFor={`${id}-concurso`} className="mb-1 block font-bold">
            Concurso que você quer estudar <span className="font-normal text-ink-soft">(opcional)</span>
          </label>
          <input id={`${id}-concurso`} className="field" value={v.concurso} onChange={set("concurso")} maxLength={200} />
        </div>
        <div>
          <label htmlFor={`${id}-mensagem`} className="mb-1 block font-bold">
            Mensagem <span className="font-normal text-ink-soft">(opcional)</span>
          </label>
          <textarea id={`${id}-mensagem`} className="field min-h-24" value={v.mensagem} onChange={set("mensagem")} maxLength={1000} />
        </div>
      </div>
      {erro && (
        <p role="alert" className="mt-3 font-bold text-red">
          {erro}
        </p>
      )}
      <button type="submit" className="btn mt-5" disabled={ocupado}>
        {ocupado ? "Enviando…" : "Enviar pedido"}
      </button>
    </form>
  );
}

export default function Portao() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-xl">
        <p className="chip bg-marker">Área do aluno</p>
        <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">
          Entre com o seu <span className="marker">código</span>
        </h1>
        <div className="mt-8">
          <FormCodigo />
        </div>
        <p className="mt-8 text-lg text-ink-soft">Ainda não tem o código? Para adquirir o seu plano de estudos, fale com o proprietário.</p>
        <div className="mt-4">
          <BotaoWhatsapp rotulo="Chamar no WhatsApp:" />
        </div>
        <p className="mt-4">
          <Link to="/pedir" className="font-bold underline underline-offset-4">
            Prefere deixar seu contato? Peça que o proprietário te chame
          </Link>
        </p>
      </div>
    </section>
  );
}

export function Pedir() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-xl">
        <p className="chip bg-marker">Quero adquirir</p>
        <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">
          Deixe seu contato e o proprietário <span className="marker">chama você</span>
        </h1>
        <div className="mt-8">
          <FormPedido />
        </div>
        <div className="mt-6">
          <BotaoWhatsapp rotulo="Prefere o WhatsApp?" />
        </div>
      </div>
    </section>
  );
}

export function Protegida({ children, acesso }) {
  if (!acesso.checado) {
    return (
      <p role="status" className="px-4 py-24 text-center text-lg font-bold">
        Conferindo seu acesso…
      </p>
    );
  }
  if (acesso.logado && acesso.vencido) return <AcessoVencido acesso={acesso} />;
  return acesso.logado ? children : <Portao />;
}
