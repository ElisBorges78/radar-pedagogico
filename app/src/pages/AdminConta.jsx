import { useState } from "react";
import { Link } from "react-router";
import UserCog from "icon:user-cog";
import { pb } from "../lib/pb";
import { trocarCredenciaisAdmin, usuarioDoEmail } from "../lib/acesso";
import NaoEncontrada from "./NaoEncontrada";

export default function AdminConta({ acesso }) {
  const [usuario, setUsuario] = useState(() => usuarioDoEmail(pb.authStore.record?.email || ""));
  const [atual, setAtual] = useState("");
  const [nova, setNova] = useState("");
  const [conf, setConf] = useState("");
  const [erro, setErro] = useState("");
  const [ok, setOk] = useState(false);
  const [ocupado, setOcupado] = useState(false);

  if (!acesso.checado) return <p role="status" className="px-4 py-24 text-center text-lg font-bold">Conferindo seu acesso…</p>;
  if (!acesso.dono) return acesso.checado ? <NaoEncontrada /> : null;

  async function salvar(e) {
    e.preventDefault();
    setOk(false);
    if (!/^[a-z0-9._-]{3,30}$/i.test(usuario.trim())) return setErro("O usuário deve ter de 3 a 30 letras, números, ponto, traço ou sublinhado, sem espaços.");
    if (nova.length < 8) return setErro("A senha nova precisa ter pelo menos 8 caracteres.");
    if (nova !== conf) return setErro("As duas senhas novas não são iguais.");
    if (!atual) return setErro("Digite a senha atual para confirmar.");
    setOcupado(true);
    setErro("");
    try {
      await trocarCredenciaisAdmin({ usuario, atual, nova });
      setOk(true);
      setAtual("");
      setNova("");
      setConf("");
    } catch (err) {
      console.error(err);
      setErro(err?.status === 400 && err?.response?.message ? err.response.message : "Não consegui salvar agora. Tente de novo em instantes.");
    } finally {
      setOcupado(false);
    }
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-md">
        <Link to="/pedidos" className="font-bold underline underline-offset-4">
          ← Pedidos
        </Link>
        <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">
          Minha <span className="marker">conta</span>
        </h1>
        <p className="mt-3 text-ink-soft">Escolha o usuário e a senha que você vai usar para entrar na administração.</p>
        <form onSubmit={salvar} className="card mt-6 p-6 sm:p-8" noValidate>
          <UserCog className="h-8 w-8" />
          <label htmlFor="c-usuario" className="mt-4 mb-1 block font-bold">
            Usuário
          </label>
          <input id="c-usuario" className="field" autoComplete="username" autoCapitalize="none" spellCheck={false} value={usuario} onChange={(e) => setUsuario(e.target.value)} />
          <label htmlFor="c-atual" className="mt-4 mb-1 block font-bold">
            Senha atual <span className="font-normal text-ink-soft">(no primeiro acesso, o código de proprietário)</span>
          </label>
          <input id="c-atual" type="password" className="field" autoComplete="current-password" value={atual} onChange={(e) => setAtual(e.target.value)} />
          <label htmlFor="c-nova" className="mt-4 mb-1 block font-bold">
            Senha nova
          </label>
          <input id="c-nova" type="password" className="field" autoComplete="new-password" value={nova} onChange={(e) => setNova(e.target.value)} />
          <label htmlFor="c-conf" className="mt-4 mb-1 block font-bold">
            Repita a senha nova
          </label>
          <input id="c-conf" type="password" className="field" autoComplete="new-password" value={conf} onChange={(e) => setConf(e.target.value)} />
          {erro && (
            <p role="alert" className="mt-3 font-bold text-red">
              {erro}
            </p>
          )}
          {ok && (
            <p role="status" className="mt-3 font-bold text-green">
              Pronto! Seu usuário e sua senha foram salvos. Use-os na próxima vez que entrar.
            </p>
          )}
          <button type="submit" className="btn mt-5" disabled={ocupado}>
            {ocupado ? "Salvando…" : "Salvar usuário e senha"}
          </button>
        </form>
      </div>
    </section>
  );
}
