import { useState, useEffect, useRef } from "react";
import { pb } from "../lib/pb.js";
import CheckCircleIcon from "icon:check-circle";
import XCircleIcon from "icon:x-circle";
import TrashIcon from "icon:trash";
import LogOutIcon from "icon:log-out";
import EyeIcon from "icon:eye";
import PlusIcon from "icon:plus";
import EditIcon from "icon:edit";
import UploadIcon from "icon:upload";
import ImageIcon from "icon:image";
import VideoIcon from "icon:video";

// ── Login gate ──────────────────────────────────────────────────────────────
function LoginGate({ onLogin }) {
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setErro("");
    if (!usuario.trim()) { setErro("Informe o usuário."); return; }
    if (!senha.trim()) { setErro("Informe a senha."); return; }
    setLoading(true);
    try {
      // usuário é o e-mail completo ou o apelido mapeado abaixo
      const email = usuario.includes("@") ? usuario : `${usuario}@mapadasvozes.local`;
      await pb.collection("curator_gate").authWithPassword(email, senha);
      onLogin();
    } catch {
      setErro("Usuário ou senha incorretos.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f5edd8] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-sm p-8">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-[#1a3a2a] rounded-full flex items-center justify-center mx-auto mb-4">
            <EyeIcon className="w-7 h-7 text-[#f5c842]" />
          </div>
          <h1 className="font-display font-bold text-[#1a3a2a] text-2xl">Curadoria</h1>
          <p className="text-gray-500 text-sm mt-1">Área restrita à equipe do projeto</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="c-user" className="block text-sm font-semibold text-[#1a3a2a] mb-1">Usuário</label>
            <input
              id="c-user"
              type="text"
              value={usuario}
              onChange={e => setUsuario(e.target.value)}
              autoComplete="username"
              className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a2a]/30"
              placeholder="Ex: curadoria"
            />
          </div>
          <div>
            <label htmlFor="c-senha" className="block text-sm font-semibold text-[#1a3a2a] mb-1">Senha</label>
            <input
              id="c-senha"
              type="password"
              value={senha}
              onChange={e => setSenha(e.target.value)}
              autoComplete="current-password"
              className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a2a]/30"
              placeholder="••••••••"
            />
          </div>
          {erro && <p className="text-red-600 text-sm bg-red-50 rounded-lg px-3 py-2">{erro}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#1a3a2a] text-white py-3 rounded-lg font-semibold text-sm hover:bg-[#2a5a3a] transition-colors disabled:opacity-60"
          >
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </form>
      </div>
    </main>
  );
}

// ── Item card ────────────────────────────────────────────────────────────────
function ItemCard({ item, colecao, onUpdate }) {
  const [loading, setLoading] = useState(false);

  const isMidia = colecao === "midias_projeto";
  const imageUrl = isMidia && item.imagem
    ? pb.files.getURL(item, item.imagem)
    : null;

  async function aprovar() {
    setLoading(true);
    try {
      await pb.collection(colecao).update(item.id, { aprovado: true });
      onUpdate();
    } finally { setLoading(false); }
  }

  async function rejeitar() {
    setLoading(true);
    try {
      await pb.collection(colecao).delete(item.id);
      onUpdate();
    } finally { setLoading(false); }
  }

  const titulo = item.titulo || item.titulo;
  const corpo = item.historia || item.descricao || "";
  const extra = item.municipio || item.cidade || "";
  const tipo = item.tipo || "";

  return (
    <article className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      {imageUrl && (
        <img src={imageUrl} alt={titulo} className="w-full h-36 object-cover" />
      )}
      {isMidia && item.url_video && !imageUrl && (
        <div className="h-16 bg-gray-100 flex items-center justify-center text-2xl">🎬</div>
      )}
      <div className="p-4">
        <div className="flex gap-2 flex-wrap mb-2">
          {tipo && (
            <span className="text-xs bg-[#f5edd8] text-[#1a3a2a] px-2 py-0.5 rounded-full font-medium">{tipo}</span>
          )}
          {extra && <span className="text-xs text-gray-400">📍 {extra}</span>}
        </div>
        <h3 className="font-display font-bold text-[#1a3a2a] text-sm mb-1">{titulo}</h3>
        {corpo && <p className="text-gray-600 text-xs leading-relaxed line-clamp-3">{corpo}</p>}
        {item.autor && <p className="text-xs text-gray-400 mt-1">— {item.autor}</p>}
        {item.url_video && (
          <a href={item.url_video} target="_blank" rel="noopener noreferrer"
            className="text-xs text-[#1a6a8a] underline mt-1 block truncate">{item.url_video}</a>
        )}

        <div className="flex gap-2 mt-4">
          <button
            onClick={aprovar}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-1.5 bg-[#1a3a2a] text-white py-2 rounded-lg text-xs font-semibold hover:bg-[#2a5a3a] transition-colors disabled:opacity-50"
          >
            <CheckCircleIcon className="w-3.5 h-3.5" /> Aprovar
          </button>
          <button
            onClick={rejeitar}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-1.5 bg-red-50 text-red-600 border border-red-200 py-2 rounded-lg text-xs font-semibold hover:bg-red-100 transition-colors disabled:opacity-50"
          >
            <TrashIcon className="w-3.5 h-3.5" /> Rejeitar
          </button>
        </div>
      </div>
    </article>
  );
}

// ── Mídia upload form (curator only) ─────────────────────────────────────────
const SECOES_MIDIA = [
  { valor: "home", label: "Início" },
  { valor: "mapa", label: "Mapa Interativo" },
  { valor: "saberes", label: "Saberes Locais" },
  { valor: "desafios", label: "Desafios Semanais" },
  { valor: "personagens", label: "Personagens" },
  { valor: "sobre", label: "Sobre o Projeto" },
];

function MidiasPanel() {
  const [midias, setMidias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [tipo, setTipo] = useState("imagem");
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [secao, setSecao] = useState("home");
  const [municipio, setMunicipio] = useState("");
  const [urlVideo, setUrlVideo] = useState("");
  const [arquivo, setArquivo] = useState(null);
  const [preview, setPreview] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [erro, setErro] = useState("");
  const fileRef = useRef();

  async function carregar() {
    setLoading(true);
    try {
      const r = await pb.collection("midias_projeto").getList(1, 100, { sort: "-created" });
      setMidias(r.items);
    } catch { setMidias([]); }
    finally { setLoading(false); }
  }

  useEffect(() => { carregar(); }, []);

  function handleFile(e) {
    const f = e.target.files[0];
    if (!f) return;
    setArquivo(f);
    setPreview(URL.createObjectURL(f));
  }

  async function salvar(e) {
    e.preventDefault();
    setErro("");
    if (!titulo.trim()) { setErro("O título é obrigatório."); return; }
    if (tipo === "imagem" && !arquivo) { setErro("Selecione uma imagem."); return; }
    if (tipo === "video" && !urlVideo.trim()) { setErro("Cole o link do vídeo."); return; }
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("titulo", titulo.trim());
      formData.append("descricao", descricao.trim());
      formData.append("tipo", tipo);
      formData.append("secao", secao);
      formData.append("municipio", municipio.trim());
      formData.append("aprovado", "true"); // curador publica direto
      if (tipo === "imagem" && arquivo) formData.append("imagem", arquivo);
      if (tipo === "video") formData.append("url_video", urlVideo.trim());
      await pb.collection("midias_projeto").create(formData);
      setSaved(true);
      setTitulo(""); setDescricao(""); setUrlVideo(""); setArquivo(null); setPreview(null); setAtivo(true);
      carregar();
      setTimeout(() => setSaved(false), 3000);
    } catch { setErro("Algo deu errado ao salvar. Tente novamente."); }
    finally { setSaving(false); }
  }

  function setAtivo() {} // placeholder to avoid ref error above

  async function excluir(id) {
    if (!confirm("Excluir esta mídia?")) return;
    try { await pb.collection("midias_projeto").delete(id); carregar(); } catch {}
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display font-bold text-[#1a3a2a] text-lg">Galeria de Mídia</h2>
          <p className="text-gray-500 text-sm">{midias.length} item{midias.length !== 1 ? "s" : ""} publicado{midias.length !== 1 ? "s" : ""}</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-[#c44c2a] text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-[#a83a1a] transition-colors"
        >
          <UploadIcon className="w-4 h-4" />
          {showForm ? "Fechar" : "Adicionar mídia"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={salvar} className="bg-white border border-gray-200 rounded-xl p-6 mb-8 space-y-4">
          <h3 className="font-display font-bold text-[#1a3a2a]">Adicionar imagem ou vídeo</h3>

          {/* Tipo */}
          <div className="flex gap-2">
            <button type="button" onClick={() => setTipo("imagem")}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm font-semibold transition-colors ${tipo === "imagem" ? "bg-[#1a3a2a] text-white border-[#1a3a2a]" : "border-gray-200 text-gray-600"}`}>
              <ImageIcon className="w-4 h-4" /> Imagem
            </button>
            <button type="button" onClick={() => setTipo("video")}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm font-semibold transition-colors ${tipo === "video" ? "bg-[#c44c2a] text-white border-[#c44c2a]" : "border-gray-200 text-gray-600"}`}>
              <VideoIcon className="w-4 h-4" /> Vídeo
            </button>
          </div>

          <div>
            <label htmlFor="m-titulo" className="block text-sm font-semibold text-[#1a3a2a] mb-1">Título *</label>
            <input id="m-titulo" type="text" value={titulo} onChange={e => setTitulo(e.target.value)}
              placeholder="Ex: Tambor de Crioula em Cururupu"
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a2a]/30" />
          </div>

          <div>
            <label htmlFor="m-desc" className="block text-sm font-semibold text-[#1a3a2a] mb-1">Descrição <span className="text-gray-400 font-normal">(opcional)</span></label>
            <textarea id="m-desc" rows={2} value={descricao} onChange={e => setDescricao(e.target.value)}
              placeholder="Descreva brevemente essa mídia..."
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a2a]/30 resize-none" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="m-secao" className="block text-sm font-semibold text-[#1a3a2a] mb-1">Seção</label>
              <select id="m-secao" value={secao} onChange={e => setSecao(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1a3a2a]/30">
                {SECOES_MIDIA.map(s => <option key={s.valor} value={s.valor}>{s.label}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="m-mun" className="block text-sm font-semibold text-[#1a3a2a] mb-1">Município <span className="text-gray-400 font-normal">(opcional)</span></label>
              <input id="m-mun" type="text" value={municipio} onChange={e => setMunicipio(e.target.value)}
                placeholder="Ex: Cururupu"
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a2a]/30" />
            </div>
          </div>

          {tipo === "imagem" ? (
            <div>
              <label className="block text-sm font-semibold text-[#1a3a2a] mb-2">Imagem *</label>
              <div onClick={() => fileRef.current?.click()} tabIndex={0} role="button"
                onKeyDown={e => e.key === "Enter" && fileRef.current?.click()}
                aria-label="Clique para selecionar imagem"
                className="border-2 border-dashed border-gray-200 rounded-xl p-5 flex flex-col items-center gap-2 cursor-pointer hover:border-[#1a3a2a]/40 transition-colors focus:outline-none focus:ring-2 focus:ring-[#1a3a2a]/30">
                {preview
                  ? <img src={preview} alt="Pré-visualização" className="max-h-36 rounded-lg object-contain" />
                  : <><UploadIcon className="w-7 h-7 text-gray-400" /><p className="text-sm text-gray-500">Clique para selecionar</p><p className="text-xs text-gray-400">JPG, PNG, WebP — até 10 MB</p></>
                }
              </div>
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handleFile} className="hidden" />
            </div>
          ) : (
            <div>
              <label htmlFor="m-url" className="block text-sm font-semibold text-[#1a3a2a] mb-1">Link do vídeo * <span className="text-gray-400 font-normal">(YouTube ou Vimeo)</span></label>
              <input id="m-url" type="url" value={urlVideo} onChange={e => setUrlVideo(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a2a]/30" />
            </div>
          )}

          {erro && <p className="text-red-600 text-sm bg-red-50 rounded-lg px-3 py-2">{erro}</p>}
          {saved && <p className="text-green-700 text-sm bg-green-50 rounded-lg px-3 py-2">✓ Publicado na galeria!</p>}

          <button type="submit" disabled={saving}
            className="w-full bg-[#c44c2a] text-white py-3 rounded-lg font-semibold text-sm hover:bg-[#a83a1a] transition-colors disabled:opacity-60">
            {saving ? "Publicando..." : "Publicar na galeria"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="text-center py-10 text-gray-400">Carregando...</div>
      ) : midias.length === 0 ? (
        <div className="text-center py-10 text-gray-400">Nenhuma mídia publicada ainda.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {midias.map(m => {
            const imageUrl = m.imagem ? pb.files.getURL(m, m.imagem) : null;
            return (
              <div key={m.id} className={`bg-white rounded-xl border p-4 ${m.aprovado ? "border-green-200" : "border-orange-200 opacity-80"}`}>
                {imageUrl && <img src={imageUrl} alt={m.titulo} className="w-full h-28 object-cover rounded-lg mb-3" />}
                {m.url_video && !imageUrl && <div className="h-12 bg-gray-100 rounded-lg flex items-center justify-center text-xl mb-3">🎬</div>}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${m.aprovado ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"}`}>
                      {m.aprovado ? "✓ Publicado" : "Pendente"}
                    </span>
                    <p className="font-semibold text-[#1a3a2a] text-sm mt-1 leading-tight">{m.titulo}</p>
                    {m.secao && <p className="text-xs text-gray-400 capitalize">{m.secao}</p>}
                  </div>
                  <button onClick={() => excluir(m.id)}
                    className="shrink-0 text-red-400 hover:text-red-600 transition-colors p-1"
                    aria-label="Excluir mídia">
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Desafios form ─────────────────────────────────────────────────────────────
const OPCOES = ["a", "b", "c", "d"];

function DesafiosPanel() {
  const [desafios, setDesafios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [erro, setErro] = useState("");

  const [pergunta, setPergunta] = useState("");
  const [opcoes, setOpcoes] = useState({ a: "", b: "", c: "", d: "" });
  const [correta, setCorreta] = useState("a");
  const [explicacao, setExplicacao] = useState("");
  const [municipio, setMunicipio] = useState("Cururupu");
  const [ativo, setAtivo] = useState(true);

  async function carregar() {
    setLoading(true);
    try {
      const r = await pb.collection("desafios_semanais").getList(1, 50, { sort: "-created" });
      setDesafios(r.items);
    } catch { setDesafios([]); }
    finally { setLoading(false); }
  }

  useEffect(() => { carregar(); }, []);

  async function salvar(e) {
    e.preventDefault();
    setErro("");
    if (!pergunta.trim()) { setErro("A pergunta é obrigatória."); return; }
    if (OPCOES.some(o => !opcoes[o].trim())) { setErro("Preencha todas as quatro alternativas."); return; }
    setSaving(true);
    try {
      await pb.collection("desafios_semanais").create({
        pergunta: pergunta.trim(),
        opcao_a: opcoes.a.trim(),
        opcao_b: opcoes.b.trim(),
        opcao_c: opcoes.c.trim(),
        opcao_d: opcoes.d.trim(),
        resposta_correta: correta,
        explicacao: explicacao.trim(),
        municipio: municipio.trim(),
        ativo,
      });
      setSaved(true);
      setPergunta(""); setOpcoes({ a: "", b: "", c: "", d: "" });
      setCorreta("a"); setExplicacao(""); setAtivo(true);
      carregar();
      setTimeout(() => setSaved(false), 3000);
    } catch { setErro("Algo deu errado ao salvar. Tente novamente."); }
    finally { setSaving(false); }
  }

  async function excluir(id) {
    if (!confirm("Excluir este desafio?")) return;
    try { await pb.collection("desafios_semanais").delete(id); carregar(); } catch {}
  }

  async function toggleAtivo(item) {
    try { await pb.collection("desafios_semanais").update(item.id, { ativo: !item.ativo }); carregar(); } catch {}
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display font-bold text-[#1a3a2a] text-lg">Desafios Semanais</h2>
          <p className="text-gray-500 text-sm">{desafios.length} desafio{desafios.length !== 1 ? "s" : ""} cadastrado{desafios.length !== 1 ? "s" : ""}</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-[#f5c842] text-[#1a3a2a] px-4 py-2 rounded-lg text-sm font-bold hover:bg-[#e0b530] transition-colors"
        >
          <PlusIcon className="w-4 h-4" />
          {showForm ? "Fechar" : "Novo desafio"}
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <form onSubmit={salvar} className="bg-white border border-gray-200 rounded-xl p-6 mb-8 space-y-5">
          <h3 className="font-display font-bold text-[#1a3a2a] text-base">Criar novo desafio</h3>

          <div>
            <label htmlFor="d-pergunta" className="block text-sm font-semibold text-[#1a3a2a] mb-1">Pergunta *</label>
            <textarea id="d-pergunta" rows={3} value={pergunta} onChange={e => setPergunta(e.target.value)}
              placeholder="Ex: Qual manifestação cultural é patrimônio imaterial do Brasil e muito praticada em Cururupu?"
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a2a]/30 resize-none" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {OPCOES.map(letra => (
              <div key={letra}>
                <label htmlFor={`d-op-${letra}`} className="block text-sm font-semibold text-[#1a3a2a] mb-1">
                  Alternativa {letra.toUpperCase()} *
                </label>
                <input id={`d-op-${letra}`} type="text" value={opcoes[letra]}
                  onChange={e => setOpcoes(prev => ({ ...prev, [letra]: e.target.value }))}
                  placeholder={`Opção ${letra.toUpperCase()}`}
                  className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a2a]/30" />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="d-correta" className="block text-sm font-semibold text-[#1a3a2a] mb-1">Resposta correta *</label>
              <select id="d-correta" value={correta} onChange={e => setCorreta(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1a3a2a]/30">
                {OPCOES.map(o => <option key={o} value={o}>Alternativa {o.toUpperCase()}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="d-municipio" className="block text-sm font-semibold text-[#1a3a2a] mb-1">Município</label>
              <input id="d-municipio" type="text" value={municipio} onChange={e => setMunicipio(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a2a]/30" />
            </div>
          </div>

          <div>
            <label htmlFor="d-explicacao" className="block text-sm font-semibold text-[#1a3a2a] mb-1">Explicação <span className="text-gray-400 font-normal">(aparece após a resposta)</span></label>
            <textarea id="d-explicacao" rows={2} value={explicacao} onChange={e => setExplicacao(e.target.value)}
              placeholder="Ex: O Tambor de Crioula é uma dança circular afro-brasileira com tambores e cantos..."
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a2a]/30 resize-none" />
          </div>

          <div className="flex items-center gap-3">
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" checked={ativo} onChange={e => setAtivo(e.target.checked)} className="sr-only peer" />
              <div className="w-10 h-5 bg-gray-200 peer-focus:ring-2 peer-focus:ring-[#1a3a2a]/30 rounded-full peer peer-checked:bg-[#1a3a2a] transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5"></div>
            </label>
            <span className="text-sm text-[#1a3a2a] font-medium">Publicar imediatamente</span>
          </div>

          {erro && <p className="text-red-600 text-sm bg-red-50 rounded-lg px-3 py-2">{erro}</p>}
          {saved && <p className="text-green-700 text-sm bg-green-50 rounded-lg px-3 py-2">✓ Desafio criado com sucesso!</p>}

          <button type="submit" disabled={saving}
            className="w-full bg-[#1a3a2a] text-white py-3 rounded-lg font-semibold text-sm hover:bg-[#2a5a3a] transition-colors disabled:opacity-60">
            {saving ? "Salvando..." : "Criar desafio"}
          </button>
        </form>
      )}

      {/* List */}
      {loading ? (
        <div className="text-center py-12 text-gray-400">Carregando...</div>
      ) : desafios.length === 0 ? (
        <div className="text-center py-12 text-gray-400">Nenhum desafio cadastrado ainda.</div>
      ) : (
        <div className="space-y-4">
          {desafios.map(d => (
            <div key={d.id} className={`bg-white rounded-xl border p-5 ${d.ativo ? "border-green-200" : "border-gray-200 opacity-70"}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${d.ativo ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                      {d.ativo ? "✓ Ativo" : "Inativo"}
                    </span>
                    {d.municipio && <span className="text-xs text-gray-400">📍 {d.municipio}</span>}
                    <span className="text-xs text-gray-400 font-bold uppercase">Resposta: {d.resposta_correta?.toUpperCase()}</span>
                  </div>
                  <p className="font-semibold text-[#1a3a2a] text-sm leading-snug">{d.pergunta}</p>
                  <div className="grid grid-cols-2 gap-1 mt-2">
                    {OPCOES.map(o => (
                      <p key={o} className={`text-xs px-2 py-1 rounded ${d.resposta_correta === o ? "bg-green-50 text-green-700 font-semibold" : "text-gray-500"}`}>
                        <span className="font-bold uppercase">{o}.</span> {d[`opcao_${o}`]}
                      </p>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  <button onClick={() => toggleAtivo(d)}
                    className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:border-[#1a3a2a] hover:text-[#1a3a2a] transition-colors font-medium">
                    {d.ativo ? "Desativar" : "Ativar"}
                  </button>
                  <button onClick={() => excluir(d.id)}
                    className="text-xs px-3 py-1.5 rounded-lg border border-red-100 text-red-500 hover:bg-red-50 transition-colors font-medium flex items-center gap-1">
                    <TrashIcon className="w-3 h-3" /> Excluir
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main panel ───────────────────────────────────────────────────────────────
function Painel() {
  const [aba, setAba] = useState("saberes");
  const [itens, setItens] = useState([]);
  const [loading, setLoading] = useState(true);

  async function carregar() {
    if (aba !== "saberes") return;
    setLoading(true);
    try {
      const r = await pb.collection("saberes_locais").getList(1, 100, {
        filter: "aprovado = false",
        sort: "-created",
      });
      setItens(r.items);
    } catch {
      setItens([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (aba === "saberes") carregar();
  }, [aba]);

  function logout() {
    pb.authStore.clear();
    window.location.reload();
  }

  return (
    <main className="min-h-screen bg-[#f5edd8]">
      {/* Header */}
      <div className="bg-[#1a3a2a] text-white px-4 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="font-display font-bold text-lg">Curadoria — Mapa das Vozes</h1>
            <p className="text-green-300 text-xs">Área restrita da equipe</p>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-1.5 text-sm text-white/70 hover:text-white transition-colors"
          >
            <LogOutIcon className="w-4 h-4" /> Sair
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          <button
            onClick={() => setAba("saberes")}
            className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
              aba === "saberes"
                ? "bg-[#1a3a2a] text-white"
                : "bg-white text-gray-600 border border-gray-200 hover:border-[#1a3a2a]"
            }`}
          >
            📖 Saberes Locais
          </button>
          <button
            onClick={() => setAba("midias")}
            className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
              aba === "midias"
                ? "bg-[#c44c2a] text-white"
                : "bg-white text-gray-600 border border-gray-200 hover:border-[#c44c2a]"
            }`}
          >
            🎬 Galeria de Mídia
          </button>
          <button
            onClick={() => setAba("desafios")}
            className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
              aba === "desafios"
                ? "bg-[#f5c842] text-[#1a3a2a]"
                : "bg-white text-gray-600 border border-gray-200 hover:border-[#f5c842]"
            }`}
          >
            🏆 Desafios Semanais
          </button>
        </div>

        {aba === "desafios" ? (
          <DesafiosPanel />
        ) : aba === "midias" ? (
          <MidiasPanel />
        ) : loading ? (
          <div className="text-center py-20 text-gray-400">Carregando...</div>
        ) : itens.length === 0 ? (
          <div className="text-center py-20">
            <CheckCircleIcon className="w-12 h-12 text-green-400 mx-auto mb-4" />
            <h2 className="font-display font-bold text-[#1a3a2a] text-xl mb-1">Tudo em dia!</h2>
            <p className="text-gray-500 text-sm">Não há saberes aguardando aprovação.</p>
          </div>
        ) : (
          <>
            <p className="text-sm text-gray-600 mb-4">
              <strong className="text-[#1a3a2a]">{itens.length}</strong> saber{itens.length !== 1 ? "es" : ""} aguardando aprovação
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {itens.map(item => (
                <ItemCard key={item.id} item={item} colecao="saberes_locais" onUpdate={carregar} />
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}

// ── Export ───────────────────────────────────────────────────────────────────
export default function Curadoria() {
  const [autenticado, setAutenticado] = useState(pb.authStore.isValid);

  return autenticado
    ? <Painel />
    : <LoginGate onLogin={() => setAutenticado(true)} />;
}
