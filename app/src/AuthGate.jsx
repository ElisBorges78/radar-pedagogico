import { useState } from "react";
import { pb } from "./lib/pb";
import EyeIcon from "icon:eye";
import EyeOffIcon from "icon:eye-off";
import UserPlusIcon from "icon:user-plus";
import LogInIcon from "icon:log-in";
import CheckCircleIcon from "icon:check-circle";
import AlertCircleIcon from "icon:alert-circle";

const CARGOS = ["Professor", "Coordenador", "Diretor", "Secretaria", "Administrativo"];

function Campo({ label, htmlFor, erro, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
        {label}
      </label>
      {children}
      {erro && (
        <p role="alert" className="text-xs text-red-500 flex items-center gap-1 mt-0.5">
          <AlertCircleIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          {erro}
        </p>
      )}
    </div>
  );
}

function InputSenha({ id, value, onChange, placeholder, erro }) {
  const [ver, setVer] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        type={ver ? "text" : "password"}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete="current-password"
        className={`w-full px-3 py-2.5 pr-10 bg-gray-50 border rounded-xl text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-iema-blue transition-colors ${erro ? "border-red-400" : "border-gray-200 focus:border-iema-blue/50"}`}
      />
      <button
        type="button"
        onClick={() => setVer(v => !v)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-300/40 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-accent rounded"
        aria-label={ver ? "Ocultar senha" : "Mostrar senha"}
      >
        {ver ? <EyeOffIcon className="w-4 h-4" aria-hidden="true" /> : <EyeIcon className="w-4 h-4" aria-hidden="true" />}
      </button>
    </div>
  );
}

function FormLogin({ onSuccess, onCadastro }) {
  const [form, setForm] = useState({ email: "", senha: "" });
  const [erros, setErros] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [erroGeral, setErroGeral] = useState("");

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); setErros(e => ({ ...e, [k]: "" })); setErroGeral(""); }

  async function handleSubmit(e) {
    e.preventDefault();
    const err = {};
    if (!form.email.trim()) err.email = "Informe seu e-mail";
    if (!form.senha) err.senha = "Informe sua senha";
    if (Object.keys(err).length) { setErros(err); return; }

    setEnviando(true);
    try {
      await pb.collection("usuarios").authWithPassword(form.email.trim(), form.senha);
      onSuccess();
    } catch {
      setErroGeral("E-mail ou senha incorretos. Verifique e tente novamente.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <Campo label="E-mail institucional" htmlFor="l-email" erro={erros.email}>
        <input
          id="l-email"
          type="email"
          value={form.email}
          onChange={e => set("email", e.target.value)}
          placeholder="seu@email.com"
          autoComplete="email"
          className={`w-full px-3 py-2.5 bg-gray-50 border rounded-xl text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-iema-blue transition-colors ${erros.email ? "border-red-400" : "border-gray-200 focus:border-iema-blue/50"}`}
        />
      </Campo>

      <Campo label="Senha" htmlFor="l-senha" erro={erros.senha}>
        <InputSenha id="l-senha" value={form.senha} onChange={e => set("senha", e.target.value)} placeholder="••••••••" erro={erros.senha} />
      </Campo>

      {erroGeral && (
        <div role="alert" className="flex items-start gap-2 px-3 py-2.5 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
          <AlertCircleIcon className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          {erroGeral}
        </div>
      )}

      <button
        type="submit"
        disabled={enviando}
        className="flex items-center justify-center gap-2 w-full py-3 bg-iema-blue hover:bg-iema-blue-dark disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue"
      >
        <LogInIcon className="w-4 h-4" aria-hidden="true" />
        {enviando ? "Entrando..." : "Entrar na Intranet"}
      </button>

      <p className="text-center text-xs text-gray-400">
        Ainda não tem acesso?{" "}
        <button type="button" onClick={onCadastro} className="text-iema-blue hover:text-iema-blue-dark underline underline-offset-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue rounded">
          Solicitar cadastro
        </button>
      </p>
    </form>
  );
}

function FormCadastro({ onLogin, onSucesso }) {
  const [form, setForm] = useState({ nome: "", email: "", cargo: "", turmas: "", senha: "", confirma: "" });
  const [erros, setErros] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [erroGeral, setErroGeral] = useState("");

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); setErros(e => ({ ...e, [k]: "" })); setErroGeral(""); }

  async function handleSubmit(e) {
    e.preventDefault();
    const err = {};
    if (!form.nome.trim()) err.nome = "Informe seu nome completo";
    if (!form.email.trim()) err.email = "Informe seu e-mail";
    if (!form.cargo) err.cargo = "Selecione seu cargo";
    if (!form.senha || form.senha.length < 8) err.senha = "A senha deve ter pelo menos 8 caracteres";
    if (form.senha !== form.confirma) err.confirma = "As senhas não coincidem";
    if (Object.keys(err).length) { setErros(err); return; }

    setEnviando(true);
    try {
      await pb.collection("usuarios").create({
        nome: form.nome.trim(),
        email: form.email.trim(),
        emailVisibility: false,
        password: form.senha,
        passwordConfirm: form.confirma,
        cargo: form.cargo,
        turmas: form.turmas.trim(),
        aprovado: false,
      });
      onSucesso();
    } catch (err) {
      if (err?.response?.data?.email) {
        setErros(e => ({ ...e, email: "Este e-mail já está cadastrado" }));
      } else {
        setErroGeral("Não foi possível concluir o cadastro. Tente novamente.");
      }
    } finally {
      setEnviando(false);
    }
  }

  const inputCls = (k) =>
    `w-full px-3 py-2.5 bg-gray-50 border rounded-xl text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-iema-blue transition-colors ${erros[k] ? "border-red-400" : "border-gray-200 focus:border-iema-blue/50"}`;

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <Campo label="Nome completo" htmlFor="c-nome" erro={erros.nome}>
        <input id="c-nome" type="text" value={form.nome} onChange={e => set("nome", e.target.value)} placeholder="Seu nome completo" autoComplete="name" className={inputCls("nome")} />
      </Campo>

      <Campo label="E-mail institucional" htmlFor="c-email" erro={erros.email}>
        <input id="c-email" type="email" value={form.email} onChange={e => set("email", e.target.value)} placeholder="seu@email.com" autoComplete="email" className={inputCls("email")} />
      </Campo>

      <Campo label="Cargo / Função" htmlFor="c-cargo" erro={erros.cargo}>
        <select id="c-cargo" value={form.cargo} onChange={e => set("cargo", e.target.value)} className={inputCls("cargo")}>
          <option value="">Selecione seu cargo...</option>
          {CARGOS.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </Campo>

      {form.cargo === "Professor" && (
        <Campo label="Turmas que leciona (opcional)" htmlFor="c-turmas" erro={erros.turmas}>
          <input id="c-turmas" type="text" value={form.turmas} onChange={e => set("turmas", e.target.value)} placeholder="Ex: 100, 201, 302" className={inputCls("turmas")} />
        </Campo>
      )}

      <Campo label="Senha" htmlFor="c-senha" erro={erros.senha}>
        <InputSenha id="c-senha" value={form.senha} onChange={e => set("senha", e.target.value)} placeholder="Mínimo 8 caracteres" erro={erros.senha} />
      </Campo>

      <Campo label="Confirmar senha" htmlFor="c-confirma" erro={erros.confirma}>
        <InputSenha id="c-confirma" value={form.confirma} onChange={e => set("confirma", e.target.value)} placeholder="Repita a senha" erro={erros.confirma} />
      </Campo>

      {erroGeral && (
        <div role="alert" className="flex items-start gap-2 px-3 py-2.5 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
          <AlertCircleIcon className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          {erroGeral}
        </div>
      )}

      <button
        type="submit"
        disabled={enviando}
        className="flex items-center justify-center gap-2 w-full py-3 bg-iema-blue hover:bg-iema-blue-dark disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue"
      >
        <UserPlusIcon className="w-4 h-4" aria-hidden="true" />
        {enviando ? "Enviando solicitação..." : "Solicitar acesso"}
      </button>

      <p className="text-center text-xs text-gray-400">
        Já tem cadastro?{" "}
        <button type="button" onClick={onLogin} className="text-iema-blue hover:text-iema-blue-dark underline underline-offset-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue rounded">
          Fazer login
        </button>
      </p>
    </form>
  );
}

import DownloadIcon from "icon:download";

function TelaSucesso({ onLogin }) {
  function baixarPacote() {
    const a = document.createElement("a");
    a.href = "/static/intranet-iema-local.tar.gz";
    a.download = "intranet-iema-local.tar.gz";
    a.click();
  }

  return (
    <div className="flex flex-col items-center gap-6 py-4 text-center">
      <div className="w-16 h-16 rounded-full bg-green-50 border border-green-200 flex items-center justify-center">
        <CheckCircleIcon className="w-8 h-8 text-iema-green" aria-hidden="true" />
      </div>
      <div>
        <h2 className="text-xl font-bold text-iema-blue-dark mb-2 font-display">Solicitação enviada!</h2>
        <p className="text-sm text-gray-500 max-w-xs leading-relaxed">
          Seu cadastro foi recebido e será analisado pela coordenação. Assim que aprovado, você receberá acesso ao portal.
        </p>
      </div>

      {/* Opção para instalar no computador */}
      <div className="w-full bg-iema-blue-pale border border-iema-blue/20 rounded-xl p-4 text-left">
        <p className="text-sm font-semibold text-iema-blue-dark mb-1">Quer instalar a Intranet no seu computador?</p>
        <p className="text-xs text-gray-500 mb-3 leading-relaxed">
          Baixe o pacote completo e rode a Intranet IEMA direto na escola, mesmo sem internet.
        </p>
        <button
          type="button"
          onClick={baixarPacote}
          className="flex items-center gap-2 w-full justify-center py-2.5 bg-iema-blue hover:bg-iema-blue-dark text-white font-semibold text-sm rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue"
        >
          <DownloadIcon className="w-4 h-4" aria-hidden="true" />
          Baixar para instalar no computador
        </button>
      </div>

      <button
        type="button"
        onClick={onLogin}
        className="text-sm text-gray-400 hover:text-iema-blue underline underline-offset-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue rounded"
      >
        Voltar ao login
      </button>
    </div>
  );
}

export default function AuthGate({ onEntrar }) {
  const [tela, setTela] = useState("login"); // "login" | "cadastro" | "sucesso"

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden"
      style={{ background: "linear-gradient(135deg, #0d5c52 0%, #1a7a6e 60%, #0d5c52 100%)" }}
    >
      {/* Padrão geométrico Ibutumy */}
      <div
        aria-hidden="true"
        className="fixed inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Cpath d='M20 0 L40 20 L20 40 L0 20 Z' fill='none' stroke='%23ffffff' stroke-width='0.8'/%3E%3C/svg%3E")`,
          backgroundSize: "40px 40px",
        }}
      />

      <div className="relative w-full max-w-md">
        {/* Cabeçalho */}
        <div className="text-center mb-8">
          <img
            src="/static/logo-iema.png"
            alt="Logo IEMA — Instituto de Educação, Ciência e Tecnologia do Maranhão"
            className="w-24 h-24 rounded-2xl object-contain bg-white border border-white/25 p-2 mb-4 mx-auto"
          />
          <h1 className="text-2xl font-bold text-white tracking-tight font-display">Intranet IEMA</h1>
        </div>

        {/* Card */}
        <div className="bg-white border border-white/20 rounded-2xl overflow-hidden shadow-2xl shadow-black/30">
          {/* Aba de navegação (login / cadastro) */}
          {tela !== "sucesso" && (
            <div className="flex border-b border-gray-100">
              <button
                type="button"
                onClick={() => setTela("login")}
                className={`flex-1 py-3.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1a7a6e] ${tela === "login" ? "bg-[#1a7a6e]/10 text-[#1a7a6e] border-b-2 border-[#1a7a6e]" : "text-gray-400 hover:text-iema-blue"}`}
                aria-current={tela === "login" ? "page" : undefined}
              >
                Entrar
              </button>
              <button
                type="button"
                onClick={() => setTela("cadastro")}
                className={`flex-1 py-3.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1a7a6e] ${tela === "cadastro" ? "bg-[#1a7a6e]/10 text-[#1a7a6e] border-b-2 border-[#1a7a6e]" : "text-gray-400 hover:text-iema-blue"}`}
                aria-current={tela === "cadastro" ? "page" : undefined}
              >
                Solicitar cadastro
              </button>
            </div>
          )}

          {/* Conteúdo */}
          <div className="px-6 py-7">
            {tela === "login" && (
              <FormLogin
                onSuccess={onEntrar}
                onCadastro={() => setTela("cadastro")}
              />
            )}
            {tela === "cadastro" && (
              <FormCadastro
                onLogin={() => setTela("login")}
                onSucesso={() => setTela("sucesso")}
              />
            )}
            {tela === "sucesso" && (
              <TelaSucesso onLogin={() => setTela("login")} />
            )}
          </div>
        </div>

        <p className="text-center text-xs text-white/40 mt-6">
          © {new Date().getFullYear()} Intranet IEMA
        </p>
      </div>
    </div>
  );
}
