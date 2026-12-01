import { useCallback, useEffect, useState } from "react";
import { KeyRound, UserPlus, CircleCheck, Trash2, Users, Pencil } from "lucide-react";
import { Card, PageHeader, Campo, botao, inputCls } from "../components/ui.jsx";
import { pb } from "../lib/pb.js";
import { AREAS } from "../lib/areas.js";
import { PERFIS, areasDe, nomePerfil, paraEmail, paraUsuario, perfilDe, useAuth } from "../lib/auth.jsx";

const OPC = { requestKey: null };

function SeletorAreas({ idBase, valor, aoMudar }) {
  const alternar = (id) => aoMudar(valor.includes(id) ? valor.filter((x) => x !== id) : [...valor, id]);
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold">Áreas que essa pessoa pode acompanhar</legend>
      <div className="grid gap-1 sm:grid-cols-2">
        {AREAS.map((a) => (
          <label key={a.id} htmlFor={`${idBase}-${a.id}`} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-line px-3 py-2">
            <input id={`${idBase}-${a.id}`} type="checkbox" className="size-5 shrink-0 accent-signal" checked={valor.includes(a.id)} onChange={() => alternar(a.id)} />
            <span className="text-sm font-medium">{a.nome}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function SeletorPerfil({ idBase, valor, aoMudar }) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold">Tipo de acesso</legend>
      <div className="grid gap-2">
        {PERFIS.map((p) => (
          <label key={p.id} htmlFor={`${idBase}-${p.id}`} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border border-line px-3 py-2">
            <input id={`${idBase}-${p.id}`} type="radio" name={`${idBase}-perfil`} className="mt-1 size-5 shrink-0 accent-signal" checked={valor === p.id} onChange={() => aoMudar(p.id)} />
            <span><span className="block text-sm font-semibold">{p.nome}</span><span className="block text-sm text-muted">{p.ajuda}</span></span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function NovoAcesso({ aoCriar }) {
  const [nome, setNome] = useState("");
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [perfil, setPerfil] = useState("tutor");
  const [areas, setAreas] = useState([]);
  const [msg, setMsg] = useState(null);
  const [env, setEnv] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setMsg(null);
    if (senha.length < 8) return setMsg({ erro: true, t: "A senha precisa ter pelo menos 8 caracteres." });
    if (/\s|@/.test(usuario.trim())) return setMsg({ erro: true, t: "O usuário não pode ter espaços nem @. Exemplo: maria.silva" });
    if (perfil !== "gestor" && !areas.length) return setMsg({ erro: true, t: "Marque pelo menos uma área para essa pessoa." });
    setEnv(true);
    try {
      await pb.collection("acessos").create({ email: paraEmail(usuario), password: senha, passwordConfirm: senha, nome: nome.trim() || usuario.trim(), emailVisibility: true, perfil, areas: perfil === "gestor" ? [] : areas }, OPC);
      setMsg({ erro: false, t: `Acesso criado. ${nome.trim() || usuario.trim()} já pode entrar com o usuário "${usuario.trim().toLowerCase()}".` });
      setNome("");
      setUsuario("");
      setSenha("");
      setAreas([]);
      aoCriar?.();
    } catch (err) {
      const ja = err?.response?.data?.email;
      setMsg({ erro: true, t: ja ? "Já existe um acesso com esse usuário. Escolha outro nome." : "Não foi possível criar o acesso agora. Tente de novo." });
    }
    setEnv(false);
  }

  return (
    <Card as="section" aria-labelledby="novo-acesso">
      <h2 id="novo-acesso" className="mb-1 flex items-center gap-2 text-xl font-bold"><UserPlus className="size-5 text-signal" aria-hidden="true" /> Criar novo acesso</h2>
      <p className="mb-4 text-sm text-muted">Para gestores, coordenadores de área e professores tutores. Combine a senha pessoalmente e peça para trocá-la no primeiro acesso.</p>
      <form onSubmit={enviar} className="grid gap-4">
        <Campo id="n-nome" rotulo="Nome da pessoa"><input id="n-nome" className={inputCls} value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="off" /></Campo>
        <Campo id="n-user" rotulo="Usuário" dica="Letras, números, ponto ou traço. Sem espaços."><input id="n-user" required className={inputCls} value={usuario} onChange={(e) => setUsuario(e.target.value)} autoCapitalize="none" autoComplete="off" spellCheck={false} /></Campo>
        <Campo id="n-senha" rotulo="Senha" dica="Pelo menos 8 caracteres."><input id="n-senha" required type="password" className={inputCls} value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="new-password" /></Campo>
        <SeletorPerfil idBase="n-perfil" valor={perfil} aoMudar={setPerfil} />
        {perfil !== "gestor" && <SeletorAreas idBase="n-area" valor={areas} aoMudar={setAreas} />}
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={env} className={botao("sinal")}><UserPlus className="size-5" aria-hidden="true" /> {env ? "Criando…" : "Criar acesso"}</button>
        </div>
        {msg && <p role={msg.erro ? "alert" : "status"} className={msg.erro ? "font-semibold text-danger" : "flex items-center gap-2 font-semibold text-ok"}>{!msg.erro && <CircleCheck className="size-5 shrink-0" aria-hidden="true" />}{msg.t}</p>}
      </form>
    </Card>
  );
}

function LinhaAcesso({ c, eu, aoMudar }) {
  const [modo, setModo] = useState(null);
  const [perfil, setPerfil] = useState(perfilDe(c));
  const [areas, setAreas] = useState(areasDe({ ...c, perfil: perfilDe(c) === "gestor" ? "tutor" : perfilDe(c) }));
  const [senha, setSenha] = useState("");
  const [msg, setMsg] = useState(null);
  const [env, setEnv] = useState(false);
  const p = perfilDe(c);
  const minhas = AREAS.filter((a) => areasDe(c).includes(a.id)).map((a) => a.nome);
  const sou = c.id === eu;

  async function salvarAcesso(e) {
    e.preventDefault();
    if (perfil !== "gestor" && !areas.length) return setMsg({ erro: true, t: "Marque pelo menos uma área." });
    setEnv(true);
    setMsg(null);
    try {
      await pb.collection("acessos").update(c.id, { perfil, areas: perfil === "gestor" ? [] : areas }, OPC);
      setModo(null);
      aoMudar();
    } catch {
      setMsg({ erro: true, t: "Não foi possível salvar agora. Tente de novo." });
    }
    setEnv(false);
  }
  async function trocarSenha(e) {
    e.preventDefault();
    if (senha.length < 8) return setMsg({ erro: true, t: "A senha precisa ter pelo menos 8 caracteres." });
    setEnv(true);
    setMsg(null);
    try {
      await pb.send("/api/radar/redefinir-senha", { method: "POST", body: { id: c.id, senha }, requestKey: null });
      setSenha("");
      setModo(null);
      setMsg({ erro: false, t: "Senha redefinida. Avise a pessoa." });
    } catch {
      setMsg({ erro: true, t: "Não foi possível redefinir agora. Tente de novo." });
    }
    setEnv(false);
  }
  async function remover() {
    if (!window.confirm(`Remover o acesso de ${c.nome || paraUsuario(c.email)}? A pessoa não vai mais conseguir entrar.`)) return;
    try {
      await pb.collection("acessos").delete(c.id, OPC);
      aoMudar();
    } catch {
      setMsg({ erro: true, t: "Não foi possível remover agora." });
    }
  }

  return (
    <li className="py-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-bold break-words">{c.nome || paraUsuario(c.email)}{sou && <span className="ml-2 text-sm font-medium text-muted">(você)</span>}</p>
          <p className="text-sm text-muted">Usuário: <strong className="text-ink">{paraUsuario(c.email) || "—"}</strong> · {nomePerfil(p)}</p>
          <p className="text-sm">{p === "gestor" ? "Acesso completo à plataforma." : p === "administrador" ? "Conta reservada: administração da plataforma." : minhas.length ? `Áreas: ${minhas.join(", ")}.` : "Nenhuma área marcada ainda."}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {!sou && p !== "administrador" && <button type="button" className={botao("claro")} onClick={() => { setMsg(null); setModo(modo === "acesso" ? null : "acesso"); }} aria-expanded={modo === "acesso"}><Pencil className="size-5" aria-hidden="true" /> Tipo e áreas</button>}
          <button type="button" className={botao("claro")} onClick={() => { setMsg(null); setModo(modo === "senha" ? null : "senha"); }} aria-expanded={modo === "senha"} disabled={sou}><KeyRound className="size-5" aria-hidden="true" /> Redefinir senha</button>
          {!sou && <button type="button" className={botao("claro")} onClick={remover}><Trash2 className="size-5" aria-hidden="true" /> Remover<span className="sr-only"> {c.nome}</span></button>}
        </div>
      </div>
      {modo === "acesso" && (
        <form onSubmit={salvarAcesso} className="mt-3 grid gap-4 rounded-xl border border-line bg-paper p-4">
          <SeletorPerfil idBase={`p-${c.id}`} valor={perfil} aoMudar={setPerfil} />
          {perfil !== "gestor" && <SeletorAreas idBase={`a-${c.id}`} valor={areas} aoMudar={setAreas} />}
          <div><button type="submit" disabled={env} className={botao("sinal")}>{env ? "Salvando…" : "Salvar"}</button></div>
        </form>
      )}
      {modo === "senha" && (
        <form onSubmit={trocarSenha} className="mt-3 grid gap-3 rounded-xl border border-line bg-paper p-4 sm:max-w-sm">
          <Campo id={`rs-${c.id}`} rotulo="Nova senha para essa pessoa" dica="Pelo menos 8 caracteres."><input id={`rs-${c.id}`} required type="password" className={inputCls} value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="new-password" /></Campo>
          <div><button type="submit" disabled={env} className={botao("sinal")}>{env ? "Salvando…" : "Redefinir senha"}</button></div>
        </form>
      )}
      {msg && <p role={msg.erro ? "alert" : "status"} className={msg.erro ? "mt-2 font-semibold text-danger" : "mt-2 font-semibold text-ok"}>{msg.t}</p>}
    </li>
  );
}

export function ListaAcessos({ versao, aoMudar }) {
  const { conta } = useAuth();
  const [lista, setLista] = useState(null);
  const [erro, setErro] = useState(false);

  useEffect(() => {
    const ctl = new AbortController();
    pb.collection("acessos")
      .getFullList({ sort: "created", signal: ctl.signal, requestKey: null })
      .then((r) => { setLista(r); setErro(false); })
      .catch((e) => { if (!e?.isAbort && e?.name !== "AbortError") setErro(true); });
    return () => ctl.abort();
  }, [versao]);

  return (
    <Card as="section" aria-labelledby="lista-acessos" className="lg:col-span-2">
      <h2 id="lista-acessos" className="mb-1 flex items-center gap-2 text-xl font-bold"><Users className="size-5 text-signal" aria-hidden="true" /> Quem tem acesso</h2>
      <p className="mb-2 text-sm text-muted">Gestores veem tudo. Coordenadores e professores tutores veem e preenchem só as áreas marcadas para eles.</p>
      {erro && <p role="alert" className="font-semibold text-danger">Não foi possível carregar a lista agora.</p>}
      {!lista && !erro && <p role="status" className="text-muted">Carregando…</p>}
      {lista && <ul className="divide-y divide-line">{lista.map((c) => <LinhaAcesso key={c.id + c.updated} c={c} eu={conta.id} aoMudar={aoMudar} />)}</ul>}
    </Card>
  );
}

export function TrocarSenha({ conta }) {
  const { entrar } = useAuth();
  const [atual, setAtual] = useState("");
  const [nova, setNova] = useState("");
  const [conf, setConf] = useState("");
  const [msg, setMsg] = useState(null);
  const [env, setEnv] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setMsg(null);
    if (nova.length < 8) return setMsg({ erro: true, t: "A nova senha precisa ter pelo menos 8 caracteres." });
    if (nova !== conf) return setMsg({ erro: true, t: "A confirmação não é igual à nova senha." });
    setEnv(true);
    try {
      await pb.collection("acessos").update(conta.id, { oldPassword: atual, password: nova, passwordConfirm: conf }, OPC);
      await entrar(conta.email, nova);
      setMsg({ erro: false, t: "Senha trocada. Use a nova senha no próximo acesso." });
      setAtual("");
      setNova("");
      setConf("");
    } catch {
      setMsg({ erro: true, t: "Não foi possível trocar a senha. Confira se a senha atual está certa." });
    }
    setEnv(false);
  }

  return (
    <Card as="section" aria-labelledby="trocar-senha">
      <h2 id="trocar-senha" className="mb-1 flex items-center gap-2 text-xl font-bold"><KeyRound className="size-5 text-signal" aria-hidden="true" /> Trocar a minha senha</h2>
      <p className="mb-4 text-sm text-muted">Você está entrando como <strong>{paraUsuario(conta.email)}</strong>.</p>
      <form onSubmit={enviar} className="grid gap-4">
        <Campo id="s-atual" rotulo="Senha atual"><input id="s-atual" required type="password" className={inputCls} value={atual} onChange={(e) => setAtual(e.target.value)} autoComplete="current-password" /></Campo>
        <Campo id="s-nova" rotulo="Nova senha" dica="Pelo menos 8 caracteres."><input id="s-nova" required type="password" className={inputCls} value={nova} onChange={(e) => setNova(e.target.value)} autoComplete="new-password" /></Campo>
        <Campo id="s-conf" rotulo="Repita a nova senha"><input id="s-conf" required type="password" className={inputCls} value={conf} onChange={(e) => setConf(e.target.value)} autoComplete="new-password" /></Campo>
        <div><button type="submit" disabled={env} className={botao("sinal")}><KeyRound className="size-5" aria-hidden="true" /> {env ? "Trocando…" : "Trocar senha"}</button></div>
        {msg && <p role={msg.erro ? "alert" : "status"} className={msg.erro ? "font-semibold text-danger" : "flex items-center gap-2 font-semibold text-ok"}>{!msg.erro && <CircleCheck className="size-5 shrink-0" aria-hidden="true" />}{msg.t}</p>}
      </form>
    </Card>
  );
}

export default function Acessos() {
  const { conta, ehGestor } = useAuth();
  const [versao, setVersao] = useState(0);
  const aoMudar = useCallback(() => setVersao((v) => v + 1), []);
  return (
    <>
      <PageHeader eyebrow="Ajustar" titulo="Acessos e senha">
        {ehGestor
          ? "Quem entra no Radar precisa de usuário e senha. Aqui você cria acessos para a gestão, coordenadores e professores tutores, define as áreas de cada um e troca senhas."
          : "Aqui você troca a sua senha. Seu acesso mostra apenas as áreas que cabem a você."}
      </PageHeader>
      <div className="grid gap-5 lg:grid-cols-2">
        <TrocarSenha conta={conta} />
        {ehGestor && <NovoAcesso aoCriar={aoMudar} />}
        {ehGestor && <ListaAcessos versao={versao} aoMudar={aoMudar} />}
      </div>
    </>
  );
}
