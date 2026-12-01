import { useState } from "react";
import { Eye, EyeOff, LogIn, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router";
import { pb } from "../lib/pb.js";
import { useAuth } from "../lib/auth.jsx";
import { botao, inputCls } from "../components/ui.jsx";

export default function Login() {
  const { entrar, sair } = useAuth();
  const navegar = useNavigate();
  const [reservado, setReservado] = useState(false);
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [ver, setVer] = useState(false);
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setErro("");
    setEnviando(true);
    try {
      await entrar(usuario, senha);
      if (reservado) {
        if (pb.authStore.record?.perfil !== "administrador") {
          sair();
          throw new Error("negado");
        }
        navegar("/administracao", { replace: true });
      }
    } catch (err) {
      setErro(err?.status === 0 ? "Não foi possível conectar agora. Verifique a internet e tente de novo." : "Usuário ou senha incorretos. Confira e tente de novo.");
      setEnviando(false);
    }
  }

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-ink px-4 py-10">
      <div className="pointer-events-none absolute left-1/2 top-1/2 size-[46rem] max-w-[160vw] -translate-x-1/2 -translate-y-1/2 opacity-40" aria-hidden="true">
        <div className="absolute inset-0 rounded-full border border-radar/40" />
        <div className="absolute inset-[12%] rounded-full border border-radar/30" />
        <div className="absolute inset-[26%] rounded-full border border-radar/25" />
        <div className="absolute inset-[40%] rounded-full border border-radar/20" />
        <div className="radar-sweep absolute inset-0 rounded-full" />
        <div className="radar-ping absolute right-[24%] top-[30%] size-3 rounded-full bg-amber" />
        <div className="absolute right-[24%] top-[30%] size-3 rounded-full bg-amber" />
      </div>

      <main className="relative w-full max-w-md">
        <div className="mb-6 text-center">
          <p className="mb-2 text-xs font-bold tracking-[0.18em] text-radar uppercase">Acesso restrito</p>
          <h1 className="font-display text-4xl font-extrabold text-white sm:text-5xl">Radar Pedagógico</h1>
          <p className="mt-2 text-[#cfdbe0]">Entre para acompanhar notas, frequência e projeção de aprovação.</p>
        </div>

        <form onSubmit={enviar} className="rounded-2xl border border-line bg-white p-6 shadow-2xl sm:p-8" aria-labelledby="titulo-login">
          <h2 id="titulo-login" className="mb-5 flex items-center gap-2 text-xl font-bold"><ShieldCheck className="size-6 text-signal" aria-hidden="true" /> {reservado ? "Entrada reservada" : "Entrar"}</h2>
          <div className="mb-4">
            <label htmlFor="usuario" className="mb-1.5 block text-sm font-semibold">Usuário</label>
            <input id="usuario" name="usuario" autoComplete="username" autoCapitalize="none" spellCheck={false} required className={inputCls} value={usuario} onChange={(e) => setUsuario(e.target.value)} />
          </div>
          <div className="mb-4">
            <label htmlFor="senha" className="mb-1.5 block text-sm font-semibold">Senha</label>
            <div className="flex gap-2">
              <input id="senha" name="senha" type={ver ? "text" : "password"} autoComplete="current-password" required className={inputCls} value={senha} onChange={(e) => setSenha(e.target.value)} />
              <button type="button" onClick={() => setVer((v) => !v)} aria-pressed={ver} className={botao("claro", "shrink-0")}>
                {ver ? <EyeOff className="size-5" aria-hidden="true" /> : <Eye className="size-5" aria-hidden="true" />}
                <span className="sr-only sm:not-sr-only">{ver ? "Ocultar" : "Mostrar"}</span>
                <span className="sr-only"> senha</span>
              </button>
            </div>
          </div>
          {erro && <p role="alert" className="mb-4 rounded-xl border border-danger bg-danger-soft px-3 py-2 text-sm font-medium text-danger">{erro}</p>}
          <button type="submit" disabled={enviando} className={botao("sinal", "w-full min-h-12 text-base")}>
            <LogIn className="size-5" aria-hidden="true" /> {enviando ? "Entrando…" : "Entrar"}
          </button>
          <p className="mt-4 text-center text-sm text-muted">Esqueceu a senha? Peça a quem administra o sistema para criar um novo acesso.</p>
        </form>
      </main>

      <button
        type="button"
        onClick={() => { setReservado((v) => !v); setErro(""); }}
        aria-pressed={reservado}
        className="fixed bottom-2 right-2 z-10 grid size-11 place-items-center rounded-full text-[#6e8996] opacity-70 transition-opacity hover:opacity-100 focus-visible:opacity-100"
      >
        <ShieldCheck className="size-4" aria-hidden="true" />
        <span className="sr-only">Entrada reservada</span>
      </button>
    </div>
  );
}
