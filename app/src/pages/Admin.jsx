import { useState, useEffect } from 'react';
import { pb } from '../lib/pb.js';
import { saberes, receitas, tecnicas } from '../data/saberes.js';
import { pontosDoMapa } from '../data/mapa.js';
import AdminLogin from './AdminLogin.jsx';

const TIPOS = [
  { value: 'imagem', label: '📷 Imagem', icon: '📷' },
  { value: 'video', label: '🎥 Vídeo', icon: '🎥' },
  { value: 'documentario', label: '🎬 Documentário', icon: '🎬' },
];

const SECOES = [
  { value: 'home', label: 'Página Inicial' },
  { value: 'marisqueiras', label: 'Marisqueiras' },
  { value: 'saberes', label: 'Você Sabia?' },
  { value: 'receitas', label: 'Receitas' },
  { value: 'tecnicas', label: 'Técnicas' },
  { value: 'mapa', label: 'Mapa Vivo' },
  { value: 'documentario', label: 'Documentário' },
  { value: 'marisqueira-maria', label: 'Página da Maria das Dores' },
  { value: 'marisqueira-joana', label: 'Página da Joana Ferreira' },
  { value: 'marisqueira-antonia', label: 'Página da Antônia Sousa' },
  { value: 'marisqueira-venina', label: 'Página da Venina do Mangunça' },
  { value: 'marisqueira-tania', label: 'Página da Tânia Artesã' },
  ...saberes.map((s) => ({ value: `saber-${s.id}`, label: `Você Sabia?: ${s.titulo}` })),
  ...receitas.map((r) => ({ value: `receita-${r.id}`, label: `Receita: ${r.nome}` })),
  ...tecnicas.map((t) => ({ value: `tecnica-${t.id}`, label: `Técnica: ${t.nome}` })),
  ...pontosDoMapa.map((p) => ({ value: `ponto-${p.id}`, label: `Mapa Vivo: ${p.nome}` })),
];

function ModalUpload({ onClose, onSalvo }) {
  const [form, setForm] = useState({
    titulo: '',
    descricao: '',
    tipo: 'imagem',
    url_externa: '',
    secao: 'home',
    publicado: true,
  });
  const [arquivo, setArquivo] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  async function handleSalvar(e) {
    e.preventDefault();
    setErro('');
    if (!form.titulo) { setErro('O título é obrigatório.'); return; }
    if (!arquivo && !form.url_externa) { setErro('Adicione um arquivo ou uma URL de vídeo.'); return; }

    setSalvando(true);
    try {
      const data = new FormData();
      data.append('titulo', form.titulo);
      data.append('descricao', form.descricao);
      data.append('tipo', form.tipo);
      data.append('url_externa', form.url_externa);
      data.append('secao', form.secao);
      data.append('publicado', form.publicado ? 'true' : 'false');
      if (arquivo) data.append('arquivo', arquivo);

      await pb.collection('midias_maretec').create(data);
      onSalvo();
      onClose();
    } catch (err) {
      setErro('Erro ao salvar. Verifique os dados e tente novamente.');
      console.error(err);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80" role="dialog" aria-modal="true" aria-labelledby="modal-upload-titulo">
      <div className="relative bg-ocean-900 border border-ocean-700 rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-ocean-400 hover:text-white w-8 h-8 flex items-center justify-center rounded-full hover:bg-ocean-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-400"
          aria-label="Fechar"
        >✕</button>

        <div className="p-6 sm:p-8">
          <h2 id="modal-upload-titulo" className="font-display font-bold text-white text-2xl mb-6">
            Adicionar novo conteúdo
          </h2>

          <form onSubmit={handleSalvar}>
            {/* Tipo */}
            <div className="mb-5">
              <fieldset>
                <legend className="block text-ocean-200 font-body text-sm font-medium mb-2">Tipo de conteúdo</legend>
                <div className="flex gap-3 flex-wrap">
                  {TIPOS.map((t) => (
                    <label
                      key={t.value}
                      className={`cursor-pointer flex items-center gap-2 px-4 py-2 rounded-xl border font-body text-sm transition-all ${
                        form.tipo === t.value
                          ? 'bg-sand-500 border-sand-400 text-ocean-950 font-bold'
                          : 'bg-ocean-950 border-ocean-700 text-ocean-200 hover:border-sand-600'
                      }`}
                    >
                      <input
                        type="radio"
                        name="tipo"
                        value={t.value}
                        checked={form.tipo === t.value}
                        onChange={(e) => setForm({ ...form, tipo: e.target.value })}
                        className="sr-only"
                      />
                      {t.label}
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>

            {/* Título */}
            <div className="mb-4">
              <label htmlFor="titulo" className="block text-ocean-200 font-body text-sm font-medium mb-2">
                Título <span aria-hidden="true" className="text-red-400">*</span>
              </label>
              <input
                id="titulo"
                type="text"
                value={form.titulo}
                onChange={(e) => setForm({ ...form, titulo: e.target.value })}
                className="w-full bg-ocean-950 border border-ocean-700 focus:border-sand-500 focus:outline-hidden rounded-xl px-4 py-3 text-white font-body placeholder-ocean-600 transition-colors"
                placeholder="Nome deste conteúdo"
                required
              />
            </div>

            {/* Descrição */}
            <div className="mb-4">
              <label htmlFor="descricao" className="block text-ocean-200 font-body text-sm font-medium mb-2">
                Descrição
              </label>
              <textarea
                id="descricao"
                value={form.descricao}
                onChange={(e) => setForm({ ...form, descricao: e.target.value })}
                rows={3}
                className="w-full bg-ocean-950 border border-ocean-700 focus:border-sand-500 focus:outline-hidden rounded-xl px-4 py-3 text-white font-body placeholder-ocean-600 transition-colors resize-none"
                placeholder="Contexto ou legenda para este conteúdo..."
              />
            </div>

            {/* Arquivo */}
            <div className="mb-4">
              <label htmlFor="arquivo" className="block text-ocean-200 font-body text-sm font-medium mb-2">
                {form.tipo === 'imagem' ? 'Arquivo de imagem' : 'Arquivo de vídeo'}
              </label>
              <input
                id="arquivo"
                type="file"
                accept={form.tipo === 'imagem' ? 'image/*' : 'video/*'}
                onChange={(e) => setArquivo(e.target.files[0] || null)}
                className="w-full bg-ocean-950 border border-ocean-700 rounded-xl px-4 py-3 text-ocean-300 font-body text-sm file:mr-4 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-body file:font-semibold file:bg-ocean-700 file:text-white hover:file:bg-ocean-600 cursor-pointer"
              />
            </div>

            {/* URL externa (para vídeos do YouTube/Vimeo) */}
            {(form.tipo === 'video' || form.tipo === 'documentario') && (
              <div className="mb-4">
                <label htmlFor="url_ext" className="block text-ocean-200 font-body text-sm font-medium mb-2">
                  Ou cole o link do YouTube / Vimeo
                </label>
                <input
                  id="url_ext"
                  type="url"
                  value={form.url_externa}
                  onChange={(e) => setForm({ ...form, url_externa: e.target.value })}
                  className="w-full bg-ocean-950 border border-ocean-700 focus:border-sand-500 focus:outline-hidden rounded-xl px-4 py-3 text-white font-body placeholder-ocean-600 transition-colors"
                  placeholder="https://youtube.com/watch?v=..."
                />
              </div>
            )}

            {/* Seção */}
            <div className="mb-5">
              <label htmlFor="secao" className="block text-ocean-200 font-body text-sm font-medium mb-2">
                Onde aparece no site
              </label>
              <select
                id="secao"
                value={form.secao}
                onChange={(e) => setForm({ ...form, secao: e.target.value })}
                className="w-full bg-ocean-950 border border-ocean-700 focus:border-sand-500 focus:outline-hidden rounded-xl px-4 py-3 text-white font-body transition-colors"
              >
                {SECOES.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>

            {/* Publicado */}
            <div className="mb-6">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.publicado}
                  onChange={(e) => setForm({ ...form, publicado: e.target.checked })}
                  className="w-5 h-5 rounded border-ocean-600 accent-sand-500 cursor-pointer"
                />
                <span className="text-ocean-200 font-body text-sm">Publicar imediatamente</span>
              </label>
            </div>

            {erro && (
              <div role="alert" className="mb-4 bg-red-900/30 border border-red-700 text-red-300 font-body text-sm px-4 py-3 rounded-xl">
                {erro}
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 bg-ocean-800 hover:bg-ocean-700 border border-ocean-600 text-ocean-200 font-body font-medium py-3 rounded-xl transition-all"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={salvando}
                className="flex-1 bg-sand-500 hover:bg-sand-400 disabled:opacity-50 text-ocean-950 font-body font-bold py-3 rounded-xl transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand-400"
              >
                {salvando ? 'Salvando...' : 'Salvar'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function CardMidia({ midia, onExcluir }) {
  const icone = TIPOS.find((t) => t.value === midia.tipo)?.icon || '📄';
  const secaoLabel = SECOES.find((s) => s.value === midia.secao)?.label || midia.secao;

  const urlArquivo = midia.arquivo
    ? pb.files.getURL(midia, midia.arquivo, { thumb: '200x200' })
    : null;

  return (
    <article className="bg-ocean-900 border border-ocean-700 rounded-xl overflow-hidden hover:border-ocean-500 transition-colors">
      {urlArquivo ? (
        <div className="aspect-video bg-ocean-950 overflow-hidden">
          {midia.tipo === 'imagem' ? (
            <img src={urlArquivo} alt={midia.titulo} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-5xl text-ocean-500">
              🎬
            </div>
          )}
        </div>
      ) : (
        <div className="aspect-video bg-ocean-950 flex items-center justify-center text-5xl text-ocean-600">
          {icone}
        </div>
      )}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-display font-bold text-white text-base leading-tight">{midia.titulo}</h3>
          <span className={`shrink-0 text-xs font-body px-2 py-0.5 rounded-full ${
            midia.publicado ? 'bg-mangrove-800 text-mangrove-300' : 'bg-ocean-800 text-ocean-400'
          }`}>
            {midia.publicado ? 'Publicado' : 'Rascunho'}
          </span>
        </div>
        {midia.descricao && (
          <p className="text-ocean-400 font-body text-xs mb-2 line-clamp-2">{midia.descricao}</p>
        )}
        <div className="flex items-center justify-between mt-3">
          <span className="text-sand-500 text-xs font-body">{secaoLabel}</span>
          <button
            type="button"
            onClick={() => onExcluir(midia.id)}
            className="text-red-500 hover:text-red-400 text-xs font-body transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-red-500 rounded px-1"
            aria-label={`Excluir ${midia.titulo}`}
          >
            Excluir
          </button>
        </div>
      </div>
    </article>
  );
}

function ModalContaConta({ onClose }) {
  const [form, setForm] = useState({ email: '', senhaAtual: '', novaSenha: '', confirmarSenha: '' });
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  async function handleSalvar(e) {
    e.preventDefault();
    setErro('');
    setSucesso('');
    if (form.novaSenha && form.novaSenha !== form.confirmarSenha) {
      setErro('As senhas não coincidem.');
      return;
    }
    if (form.novaSenha && form.novaSenha.length < 8) {
      setErro('A nova senha precisa ter pelo menos 8 caracteres.');
      return;
    }
    setSalvando(true);
    try {
      const id = pb.authStore.record?.id;
      const payload = {};
      if (form.email) payload.email = form.email;
      if (form.novaSenha) {
        payload.password = form.novaSenha;
        payload.passwordConfirm = form.confirmarSenha;
        payload.oldPassword = form.senhaAtual;
      }
      if (Object.keys(payload).length === 0) {
        setErro('Preencha pelo menos um campo para atualizar.');
        setSalvando(false);
        return;
      }
      await pb.collection('admins_maretec').update(id, payload);
      // Após trocar a senha é preciso reautenticar
      if (form.novaSenha) {
        const novoEmail = form.email || pb.authStore.record?.email;
        await pb.collection('admins_maretec').authWithPassword(novoEmail, form.novaSenha);
      }
      setSucesso('Dados atualizados com sucesso!');
      setForm({ email: '', senhaAtual: '', novaSenha: '', confirmarSenha: '' });
    } catch (err) {
      if (err?.response?.data?.oldPassword) {
        setErro('Senha atual incorreta.');
      } else {
        setErro('Erro ao salvar. Verifique os dados e tente novamente.');
      }
    } finally {
      setSalvando(false);
    }
  }

  const adminEmail = pb.authStore.record?.email || '';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80" role="dialog" aria-modal="true" aria-labelledby="modal-conta-titulo">
      <div className="relative bg-ocean-900 border border-ocean-700 rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-ocean-400 hover:text-white w-8 h-8 flex items-center justify-center rounded-full hover:bg-ocean-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-400"
          aria-label="Fechar"
        >✕</button>

        <div className="p-6 sm:p-8">
          <div className="text-2xl mb-2">👤</div>
          <h2 id="modal-conta-titulo" className="font-display font-bold text-white text-2xl mb-1">
            Minha conta
          </h2>
          <p className="text-ocean-400 font-body text-sm mb-6">
            Conta atual: <span className="text-ocean-200">{adminEmail}</span>
          </p>

          <form onSubmit={handleSalvar}>
            <fieldset className="mb-6 border border-ocean-700 rounded-xl p-4">
              <legend className="text-sand-400 text-xs font-body uppercase tracking-wider px-2 mb-3">
                Alterar e-mail
              </legend>
              <div>
                <label htmlFor="novo-email" className="block text-ocean-200 font-body text-sm font-medium mb-2">
                  Novo e-mail
                </label>
                <input
                  id="novo-email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full bg-ocean-950 border border-ocean-700 focus:border-sand-500 focus:outline-hidden rounded-xl px-4 py-3 text-white font-body placeholder-ocean-600 transition-colors"
                  placeholder="novo@email.com"
                />
              </div>
            </fieldset>

            <fieldset className="mb-6 border border-ocean-700 rounded-xl p-4">
              <legend className="text-sand-400 text-xs font-body uppercase tracking-wider px-2 mb-3">
                Alterar senha
              </legend>
              <div className="space-y-4">
                <div>
                  <label htmlFor="senha-atual" className="block text-ocean-200 font-body text-sm font-medium mb-2">
                    Senha atual
                  </label>
                  <input
                    id="senha-atual"
                    type="password"
                    autoComplete="current-password"
                    value={form.senhaAtual}
                    onChange={(e) => setForm({ ...form, senhaAtual: e.target.value })}
                    className="w-full bg-ocean-950 border border-ocean-700 focus:border-sand-500 focus:outline-hidden rounded-xl px-4 py-3 text-white font-body placeholder-ocean-600 transition-colors"
                    placeholder="••••••••"
                  />
                </div>
                <div>
                  <label htmlFor="nova-senha" className="block text-ocean-200 font-body text-sm font-medium mb-2">
                    Nova senha
                  </label>
                  <input
                    id="nova-senha"
                    type="password"
                    autoComplete="new-password"
                    value={form.novaSenha}
                    onChange={(e) => setForm({ ...form, novaSenha: e.target.value })}
                    className="w-full bg-ocean-950 border border-ocean-700 focus:border-sand-500 focus:outline-hidden rounded-xl px-4 py-3 text-white font-body placeholder-ocean-600 transition-colors"
                    placeholder="mínimo 8 caracteres"
                  />
                </div>
                <div>
                  <label htmlFor="confirmar-senha" className="block text-ocean-200 font-body text-sm font-medium mb-2">
                    Confirmar nova senha
                  </label>
                  <input
                    id="confirmar-senha"
                    type="password"
                    autoComplete="new-password"
                    value={form.confirmarSenha}
                    onChange={(e) => setForm({ ...form, confirmarSenha: e.target.value })}
                    className="w-full bg-ocean-950 border border-ocean-700 focus:border-sand-500 focus:outline-hidden rounded-xl px-4 py-3 text-white font-body placeholder-ocean-600 transition-colors"
                    placeholder="repita a nova senha"
                  />
                </div>
              </div>
            </fieldset>

            {erro && (
              <div role="alert" className="mb-4 bg-red-900/30 border border-red-700 text-red-300 font-body text-sm px-4 py-3 rounded-xl">
                {erro}
              </div>
            )}
            {sucesso && (
              <div role="status" className="mb-4 bg-mangrove-900/40 border border-mangrove-700 text-mangrove-300 font-body text-sm px-4 py-3 rounded-xl">
                {sucesso}
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 bg-ocean-800 hover:bg-ocean-700 border border-ocean-600 text-ocean-200 font-body font-medium py-3 rounded-xl transition-all"
              >
                Fechar
              </button>
              <button
                type="submit"
                disabled={salvando}
                className="flex-1 bg-sand-500 hover:bg-sand-400 disabled:opacity-50 text-ocean-950 font-body font-bold py-3 rounded-xl transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand-400"
              >
                {salvando ? 'Salvando...' : 'Salvar alterações'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// ── Gestão de equipe ─────────────────────────────────────────────────────────

function ModalNovoMembro({ onClose, onSalvo }) {
  const [form, setForm] = useState({ nome: '', email: '', senha: '', confirmarSenha: '' });
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  async function handleSalvar(e) {
    e.preventDefault();
    setErro('');
    if (!form.nome || !form.email || !form.senha) { setErro('Preencha todos os campos.'); return; }
    if (form.senha !== form.confirmarSenha) { setErro('As senhas não coincidem.'); return; }
    if (form.senha.length < 8) { setErro('A senha precisa ter pelo menos 8 caracteres.'); return; }
    setSalvando(true);
    try {
      await pb.collection('admins_maretec').create({
        nome: form.nome,
        email: form.email,
        password: form.senha,
        passwordConfirm: form.confirmarSenha,
      });
      onSalvo();
      onClose();
    } catch (err) {
      const msg = err?.response?.data?.email?.message;
      setErro(msg ? 'Este e-mail já está em uso.' : 'Erro ao criar acesso. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80" role="dialog" aria-modal="true" aria-labelledby="modal-novo-membro-titulo">
      <div className="relative bg-ocean-900 border border-ocean-700 rounded-2xl w-full max-w-md shadow-2xl">
        <button type="button" onClick={onClose} className="absolute top-4 right-4 text-ocean-400 hover:text-white w-8 h-8 flex items-center justify-center rounded-full hover:bg-ocean-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-400" aria-label="Fechar">✕</button>
        <div className="p-6 sm:p-8">
          <div className="text-2xl mb-2">➕</div>
          <h2 id="modal-novo-membro-titulo" className="font-display font-bold text-white text-2xl mb-6">Adicionar pessoa à equipe</h2>
          <form onSubmit={handleSalvar}>
            <div className="space-y-4 mb-6">
              <div>
                <label htmlFor="m-nome" className="block text-ocean-200 font-body text-sm font-medium mb-2">Nome completo</label>
                <input id="m-nome" type="text" autoComplete="name" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} className="w-full bg-ocean-950 border border-ocean-700 focus:border-sand-500 focus:outline-hidden rounded-xl px-4 py-3 text-white font-body placeholder-ocean-600 transition-colors" placeholder="Nome da pessoa" required />
              </div>
              <div>
                <label htmlFor="m-email" className="block text-ocean-200 font-body text-sm font-medium mb-2">E-mail de acesso</label>
                <input id="m-email" type="email" autoComplete="off" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full bg-ocean-950 border border-ocean-700 focus:border-sand-500 focus:outline-hidden rounded-xl px-4 py-3 text-white font-body placeholder-ocean-600 transition-colors" placeholder="email@exemplo.com" required />
              </div>
              <div>
                <label htmlFor="m-senha" className="block text-ocean-200 font-body text-sm font-medium mb-2">Senha inicial</label>
                <input id="m-senha" type="password" autoComplete="new-password" value={form.senha} onChange={(e) => setForm({ ...form, senha: e.target.value })} className="w-full bg-ocean-950 border border-ocean-700 focus:border-sand-500 focus:outline-hidden rounded-xl px-4 py-3 text-white font-body placeholder-ocean-600 transition-colors" placeholder="mínimo 8 caracteres" required />
              </div>
              <div>
                <label htmlFor="m-confirmar" className="block text-ocean-200 font-body text-sm font-medium mb-2">Confirmar senha</label>
                <input id="m-confirmar" type="password" autoComplete="new-password" value={form.confirmarSenha} onChange={(e) => setForm({ ...form, confirmarSenha: e.target.value })} className="w-full bg-ocean-950 border border-ocean-700 focus:border-sand-500 focus:outline-hidden rounded-xl px-4 py-3 text-white font-body placeholder-ocean-600 transition-colors" placeholder="repita a senha" required />
              </div>
            </div>
            {erro && <div role="alert" className="mb-4 bg-red-900/30 border border-red-700 text-red-300 font-body text-sm px-4 py-3 rounded-xl">{erro}</div>}
            <div className="flex gap-3">
              <button type="button" onClick={onClose} className="flex-1 bg-ocean-800 hover:bg-ocean-700 border border-ocean-600 text-ocean-200 font-body font-medium py-3 rounded-xl transition-all">Cancelar</button>
              <button type="submit" disabled={salvando} className="flex-1 bg-sand-500 hover:bg-sand-400 disabled:opacity-50 text-ocean-950 font-body font-bold py-3 rounded-xl transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand-400">{salvando ? 'Salvando...' : 'Criar acesso'}</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function SecaoEquipe() {
  const [membros, setMembros] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [modalNovo, setModalNovo] = useState(false);
  const meuId = pb.authStore.record?.id;

  useEffect(() => {
    const controller = new AbortController();
    carregarMembros(controller.signal);
    return () => controller.abort();
  }, []);

  async function carregarMembros(signal) {
    setCarregando(true);
    try {
      const res = await pb.collection('admins_maretec').getList(1, 200, { sort: 'nome', signal });
      setMembros(res.items);
    } catch (e) {
      if (!e?.isAbort) console.error(e);
    } finally {
      setCarregando(false);
    }
  }

  async function removerMembro(id, nome) {
    if (id === meuId) { alert('Você não pode remover sua própria conta.'); return; }
    if (!confirm(`Remover o acesso de "${nome}"?`)) return;
    try {
      await pb.collection('admins_maretec').delete(id);
      setMembros((prev) => prev.filter((m) => m.id !== id));
    } catch {
      alert('Erro ao remover. Tente novamente.');
    }
  }

  return (
    <section aria-labelledby="equipe-titulo" className="mt-16">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h2 id="equipe-titulo" className="font-display font-bold text-2xl text-white">Equipe com acesso</h2>
          <p className="text-ocean-400 font-body text-sm mt-1">Cada pessoa entra com o próprio e-mail e senha.</p>
        </div>
        <button
          type="button"
          onClick={() => setModalNovo(true)}
          className="inline-flex items-center gap-2 bg-ocean-800 hover:bg-ocean-700 border border-ocean-600 hover:border-sand-600 text-white font-body font-medium px-5 py-2.5 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand-400"
        >
          + Adicionar pessoa
        </button>
      </div>

      {carregando ? (
        <div className="text-ocean-500 font-body animate-pulse py-8">Carregando...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {membros.map((m) => (
            <div key={m.id} className="bg-ocean-900 border border-ocean-700 rounded-xl p-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-ocean-700 flex items-center justify-center text-sand-300 font-display font-bold text-lg shrink-0">
                {(m.nome || m.email).charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white font-body font-semibold text-sm truncate">{m.nome || '—'}</p>
                <p className="text-ocean-400 font-body text-xs truncate">{m.email}</p>
                {m.id === meuId && <span className="text-sand-400 text-xs font-body">(você)</span>}
              </div>
              {m.id !== meuId && (
                <button
                  type="button"
                  onClick={() => removerMembro(m.id, m.nome || m.email)}
                  className="text-red-500 hover:text-red-400 text-xs font-body shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-red-500 rounded px-1"
                  aria-label={`Remover acesso de ${m.nome || m.email}`}
                >
                  Remover
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {modalNovo && (
        <ModalNovoMembro
          onClose={() => setModalNovo(false)}
          onSalvo={() => carregarMembros()}
        />
      )}
    </section>
  );
}

// ── Componente principal ──────────────────────────────────────────────────────

export default function Admin() {
  const [autenticado, setAutenticado] = useState(() => pb.authStore.isValid && pb.authStore.record?.collectionName === 'admins_maretec');
  const [midias, setMidias] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [modalAberto, setModalAberto] = useState(false);
  const [modalConta, setModalConta] = useState(false);
  const [filtroTipo, setFiltroTipo] = useState('todos');

  useEffect(() => {
    if (!autenticado) return;
    carregarMidias();
  }, [autenticado]);

  async function carregarMidias() {
    setCarregando(true);
    try {
      const res = await pb.collection('midias_maretec').getList(1, 200, { sort: '-created' });
      setMidias(res.items);
    } catch (e) {
      if (!e?.isAbort) console.error(e);
    } finally {
      setCarregando(false);
    }
  }

  async function excluirMidia(id) {
    if (!confirm('Confirmar exclusão?')) return;
    try {
      await pb.collection('midias_maretec').delete(id);
      setMidias((prev) => prev.filter((m) => m.id !== id));
    } catch (e) {
      alert('Erro ao excluir. Tente novamente.');
    }
  }

  function handleSair() {
    pb.authStore.clear();
    setAutenticado(false);
  }

  if (!autenticado) {
    return <AdminLogin onLogin={() => setAutenticado(true)} />;
  }

  const midiasFiltradas = filtroTipo === 'todos' ? midias : midias.filter((m) => m.tipo === filtroTipo);

  return (
    <main className="bg-ocean-950 min-h-screen pt-20 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div>
            <div className="text-sand-400 text-xs font-body uppercase tracking-widest mb-1">Área administrativa</div>
            <h1 className="font-display font-black text-3xl sm:text-4xl text-white">
              Gestão de Mídias
            </h1>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={() => setModalAberto(true)}
              className="inline-flex items-center gap-2 bg-sand-500 hover:bg-sand-400 text-ocean-950 font-body font-bold px-5 py-2.5 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand-400"
            >
              + Adicionar
            </button>
            <button
              type="button"
              onClick={() => setModalConta(true)}
              className="inline-flex items-center gap-2 text-ocean-300 hover:text-white font-body text-sm border border-ocean-700 hover:border-sand-600 px-4 py-2.5 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-400"
              aria-label="Minha conta — alterar e-mail e senha"
            >
              👤 Minha conta
            </button>
            <button
              type="button"
              onClick={handleSair}
              className="text-ocean-400 hover:text-ocean-200 font-body text-sm border border-ocean-700 hover:border-ocean-500 px-4 py-2.5 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-400"
            >
              Sair
            </button>
          </div>
        </div>

        {/* Filtros */}
        <div className="flex gap-2 mb-8 flex-wrap">
          {[{ value: 'todos', label: 'Todos' }, ...TIPOS.map((t) => ({ value: t.value, label: t.label }))].map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setFiltroTipo(f.value)}
              className={`px-4 py-2 rounded-full text-sm font-body font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand-400 ${
                filtroTipo === f.value
                  ? 'bg-sand-500 text-ocean-950 font-bold'
                  : 'bg-ocean-900 border border-ocean-700 text-ocean-200 hover:border-sand-600'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Estatísticas */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
          {[
            { label: 'Total', count: midias.length, cor: 'text-white' },
            { label: 'Imagens', count: midias.filter((m) => m.tipo === 'imagem').length, cor: 'text-sand-300' },
            { label: 'Vídeos', count: midias.filter((m) => m.tipo === 'video').length, cor: 'text-ocean-300' },
            { label: 'Documentários', count: midias.filter((m) => m.tipo === 'documentario').length, cor: 'text-mangrove-300' },
          ].map((s) => (
            <div key={s.label} className="bg-ocean-900 border border-ocean-700 rounded-xl p-4">
              <div className={`font-display font-black text-3xl ${s.cor}`}>{s.count}</div>
              <div className="text-ocean-400 font-body text-xs mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Conteúdo */}
        {carregando ? (
          <div className="text-center py-20">
            <div className="text-ocean-500 font-body animate-pulse text-lg">Carregando...</div>
          </div>
        ) : midiasFiltradas.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🌊</div>
            <p className="text-ocean-400 font-body text-lg mb-2">Nenhum conteúdo ainda.</p>
            <p className="text-ocean-600 font-body text-sm">Clique em "Adicionar" para começar.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {midiasFiltradas.map((m) => (
              <CardMidia key={m.id} midia={m} onExcluir={excluirMidia} />
            ))}
          </div>
        )}
      </div>

      {modalAberto && (
        <ModalUpload
          onClose={() => setModalAberto(false)}
          onSalvo={carregarMidias}
        />
      )}
      {modalConta && (
        <ModalContaConta onClose={() => setModalConta(false)} />
      )}

      {/* Seção da equipe logo abaixo do conteúdo de mídias */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SecaoEquipe />
      </div>
    </main>
  );
}
