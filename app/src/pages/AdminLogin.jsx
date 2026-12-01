import { useState } from 'react';
import { pb } from '../lib/pb.js';

export default function AdminLogin({ onLogin }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setErro('');
    setCarregando(true);
    try {
      await pb.collection('admins_maretec').authWithPassword(email.trim().toLowerCase(), senha.trim());
      onLogin();
    } catch {
      setErro('Usuário ou senha incorretos. Tente novamente.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="min-h-screen bg-ocean-950 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="text-5xl mb-3">🌊</div>
          <h1 className="font-display font-black text-3xl text-white mb-1">MARÉTEC</h1>
          <p className="text-ocean-400 font-body text-sm">Área restrita — acesso administrativo</p>
        </div>

        <div className="bg-ocean-900 border border-ocean-700 rounded-2xl p-8">
          <h2 className="font-display font-bold text-white text-xl mb-6 text-center">
            Entrar na área de gestão
          </h2>

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-5">
              <label htmlFor="email" className="block text-ocean-200 font-body text-sm font-medium mb-2">
                Usuário (e-mail)
              </label>
              <input
                id="email"
                type="email"
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-ocean-950 border border-ocean-700 focus:border-sand-500 focus:outline-hidden rounded-xl px-4 py-3 text-white font-body placeholder-ocean-600 transition-colors"
                placeholder="seu@email.com"
                required
              />
            </div>

            <div className="mb-6">
              <label htmlFor="senha" className="block text-ocean-200 font-body text-sm font-medium mb-2">
                Senha
              </label>
              <div className="relative">
                <input
                  id="senha"
                  type={mostrarSenha ? 'text' : 'password'}
                  autoComplete="current-password"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  className="w-full bg-ocean-950 border border-ocean-700 focus:border-sand-500 focus:outline-hidden rounded-xl px-4 py-3 pr-12 text-white font-body placeholder-ocean-600 transition-colors"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setMostrarSenha(!mostrarSenha)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ocean-400 hover:text-ocean-200 text-xs font-body focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand-400 rounded px-1"
                  aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  {mostrarSenha ? 'ocultar' : 'mostrar'}
                </button>
              </div>
            </div>

            {erro && (
              <div role="alert" className="mb-4 bg-red-900/30 border border-red-700 text-red-300 font-body text-sm px-4 py-3 rounded-xl">
                {erro}
              </div>
            )}

            <button
              type="submit"
              disabled={carregando}
              className="w-full bg-sand-500 hover:bg-sand-400 disabled:opacity-50 disabled:cursor-not-allowed text-ocean-950 font-body font-bold px-6 py-3 rounded-xl transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand-400"
            >
              {carregando ? 'Entrando...' : 'Entrar'}
            </button>
          </form>
        </div>

        <p className="text-center text-ocean-600 text-xs font-body mt-6">
          Acesso restrito à equipe do MARÉTEC
        </p>
      </div>
    </div>
  );
}
