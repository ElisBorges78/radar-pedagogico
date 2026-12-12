import { useState } from "react";
import { useNavigate } from "react-router";
import ShieldCheck from "icon:shield-check";
import { entrarAdmin } from "../lib/acesso";

export default function AdminLogin({ destino = "/pedidos" }) {
  const nav = useNavigate();
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    if (!usuario.trim() || !senha) {
      setErro("Preencha o usuário e a senha.");
      return;
    }
    setOcupado(true);
    setErro("");
    try {
      const ok = await entrarAdmin(usuario, senha);
      if (ok) nav(destino, { replace: true });
      else setErro("Usuário ou senha incorretos.");
    } catch (err) {
      console.error(err);
      setErro("Não consegui conferir agora. Tente de novo em instantes.");
    } finally {
      setOcupado(false);
    }
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-md">
        <p className="chip bg-marker">Administração</p>
        <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">
          Área do <span className="marker">proprietário</span>
        </h1>
        <form onSubmit={enviar} className="card mt-8 p-6 sm:p-8" noValidate>
          <ShieldCheck className="h-8 w-8" />
          <label htmlFor="adm-usuario" className="mt-4 mb-1 block font-bold">
            Usuário
          </label>
          <input id="adm-usuario" className="field" autoComplete="username" autoCapitalize="none" spellCheck={false} value={usuario} onChange={(e) => setUsuario(e.target.value)} />
          <label htmlFor="adm-senha" className="mt-4 mb-1 block font-bold">
            Senha
          </label>
          <input id="adm-senha" type="password" className="field" autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} aria-describedby={erro ? "adm-erro" : undefined} />
          {erro && (
            <p id="adm-erro" role="alert" className="mt-3 font-bold text-red">
              {erro}
            </p>
          )}
          <button type="submit" className="btn mt-5" disabled={ocupado}>
            {ocupado ? "Entrando…" : "Entrar"}
          </button>
        </form>
        <p className="mt-5 text-sm text-ink-soft">
          Primeiro acesso? Use o usuário <strong className="font-mono">proprietario</strong> e, como senha, o código de proprietário que você recebeu. Depois, defina o seu usuário e a sua senha em “Minha conta”.
        </p>
      </div>
    </section>
  );
}
