import { useState, useEffect } from "react";
import { pb } from "../lib/pb.js";
import PlusIcon from "icon:plus";
import CheckCircleIcon from "icon:check-circle";
import ClockIcon from "icon:clock";
import BookOpenIcon from "icon:book-open";

const TIPOS = ["História de vida", "Lenda ou conto", "Saber tradicional", "Manifestação cultural", "Memória coletiva", "Outro"];

function StoryCard({ story }) {
  return (
    <article className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex flex-col gap-2 hover:shadow-md transition-shadow">
      <div className="flex items-center gap-2 flex-wrap">
        {story.tipo && (
          <span className="text-xs bg-[#1a3a2a] text-white px-2 py-0.5 rounded-full font-medium">{story.tipo}</span>
        )}
        {story.cidade && (
          <span className="text-xs text-gray-500">{story.cidade}</span>
        )}
      </div>
      <h3 className="font-display font-bold text-[#1a3a2a] text-base leading-snug">{story.titulo}</h3>
      <p className="text-gray-700 text-sm leading-relaxed line-clamp-4">{story.historia}</p>
      {story.autor && (
        <p className="text-xs text-gray-500 mt-auto">— {story.autor}</p>
      )}
    </article>
  );
}

function SubmitForm({ onSuccess }) {
  const [form, setForm] = useState({ titulo: "", historia: "", autor: "", cidade: "", tipo: "" });
  const [error, setError] = useState({});
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  function validate() {
    const errs = {};
    if (!form.titulo.trim()) errs.titulo = "Por favor, informe um título.";
    if (!form.historia.trim()) errs.historia = "Por favor, conte sua história.";
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setError(errs); return; }
    setError({});
    setLoading(true);
    try {
      await pb.collection("saberes_locais").create({ ...form, aprovado: false });
      setDone(true);
      onSuccess?.();
    } catch (err) {
      setError({ geral: "Não foi possível enviar. Tente novamente." });
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="bg-[#e8f5e9] border border-green-300 rounded-xl p-6 text-center flex flex-col items-center gap-3">
        <CheckCircleIcon className="w-12 h-12 text-green-600" />
        <h3 className="font-display font-bold text-[#1a3a2a] text-lg">Enviado com sucesso!</h3>
        <p className="text-gray-700 text-sm leading-relaxed">
          Obrigado por compartilhar! Sua história foi registrada e será revisada pela equipe antes de aparecer na plataforma. Valorizamos cada voz da comunidade.
        </p>
        <button
          onClick={() => { setDone(false); setForm({ titulo: "", historia: "", autor: "", cidade: "", tipo: "" }); }}
          className="mt-2 bg-[#1a3a2a] text-white px-5 py-2 rounded-sm font-semibold text-sm hover:bg-[#2a5a3a] transition-colors"
        >
          Compartilhar outra história
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div>
        <label htmlFor="titulo" className="block text-sm font-semibold text-[#1a3a2a] mb-1">
          Título <span aria-hidden="true" className="text-[#c44c2a]">*</span>
        </label>
        <input
          id="titulo"
          type="text"
          value={form.titulo}
          onChange={e => setForm(f => ({ ...f, titulo: e.target.value }))}
          placeholder="Ex: A lenda do boto cor-de-rosa"
          className="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-[#1a3a2a]"
          aria-required="true"
          aria-describedby={error.titulo ? "err-titulo" : undefined}
        />
        {error.titulo && <p id="err-titulo" className="text-[#c44c2a] text-xs mt-1" role="alert">{error.titulo}</p>}
      </div>

      <div>
        <label htmlFor="historia" className="block text-sm font-semibold text-[#1a3a2a] mb-1">
          Sua história <span aria-hidden="true" className="text-[#c44c2a]">*</span>
        </label>
        <textarea
          id="historia"
          rows={5}
          value={form.historia}
          onChange={e => setForm(f => ({ ...f, historia: e.target.value }))}
          placeholder="Conte sua história, memória, saber ou manifestação cultural..."
          className="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-[#1a3a2a] resize-y"
          aria-required="true"
          aria-describedby={error.historia ? "err-historia" : undefined}
        />
        {error.historia && <p id="err-historia" className="text-[#c44c2a] text-xs mt-1" role="alert">{error.historia}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="tipo" className="block text-sm font-semibold text-[#1a3a2a] mb-1">Tipo</label>
          <select
            id="tipo"
            value={form.tipo}
            onChange={e => setForm(f => ({ ...f, tipo: e.target.value }))}
            className="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-[#1a3a2a] bg-white"
          >
            <option value="">Selecione (opcional)</option>
            {TIPOS.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="cidade" className="block text-sm font-semibold text-[#1a3a2a] mb-1">Cidade / Comunidade</label>
          <input
            id="cidade"
            type="text"
            value={form.cidade}
            onChange={e => setForm(f => ({ ...f, cidade: e.target.value }))}
            placeholder="Ex: Cururupu – MA"
            className="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-[#1a3a2a]"
          />
        </div>
      </div>

      <div>
        <label htmlFor="autor" className="block text-sm font-semibold text-[#1a3a2a] mb-1">Seu nome (opcional)</label>
        <input
          id="autor"
          type="text"
          value={form.autor}
          onChange={e => setForm(f => ({ ...f, autor: e.target.value }))}
          placeholder="Pode deixar em branco se preferir o anonimato"
          className="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-[#1a3a2a]"
        />
      </div>

      {error.geral && <p className="text-[#c44c2a] text-sm" role="alert">{error.geral}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-[#1a3a2a] text-white py-3 rounded-sm font-semibold text-sm hover:bg-[#2a5a3a] transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
      >
        <PlusIcon className="w-4 h-4" />
        {loading ? "Enviando..." : "Compartilhar minha história"}
      </button>

      <p className="text-xs text-gray-500 text-center flex items-center justify-center gap-1">
        <ClockIcon className="w-3 h-3" />
        Histórias passam por curadoria antes de serem publicadas
      </p>
    </form>
  );
}

export default function SaberesLocais() {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    pb.collection("saberes_locais")
      .getList(1, 50, { sort: "-created", filter: 'aprovado = true', signal: controller.signal })
      .then(r => setStories(r.items))
      .catch(err => { if (!err?.isAbort && err?.name !== "AbortError") console.error(err); })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  function refreshStories() {
    pb.collection("saberes_locais")
      .getList(1, 50, { sort: "-created", filter: 'aprovado = true' })
      .then(r => setStories(r.items))
      .catch(() => {});
  }

  return (
    <main>
      {/* Hero banner */}
      <div className="relative h-52 md:h-72 overflow-hidden">
        <img
          src="/static/pescador-manguezal.jpg"
          alt="Pescador em canoa no manguezal de Cururupu, Maranhão — símbolo dos saberes tradicionais das marés"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d2015]/80 via-[#0d2015]/40 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 px-6 py-5">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-white drop-shadow">Saberes Locais</h1>
          <p className="text-green-100 text-sm md:text-base max-w-xl mt-1">
            Um espaço aberto para que a comunidade compartilhe histórias, memórias, lendas e manifestações culturais.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-end mb-8">
        <button
          onClick={() => setShowForm(!showForm)}
          className="shrink-0 flex items-center gap-2 bg-[#1a3a2a] text-white px-5 py-3 rounded-sm font-semibold text-sm hover:bg-[#2a5a3a] transition-colors"
        >
          <PlusIcon className="w-4 h-4" />
          {showForm ? "Ver histórias" : "Compartilhar uma história"}
        </button>
      </div>

      {showForm ? (
        <div className="max-w-2xl mx-auto">
          <div className="bg-[#f5edd8] rounded-xl p-6 md:p-8">
            <div className="flex items-center gap-2 mb-5">
              <BookOpenIcon className="w-6 h-6 text-[#c44c2a]" />
              <h2 className="font-display text-xl font-bold text-[#1a3a2a]">Compartilhe sua história</h2>
            </div>
            <p className="text-gray-600 text-sm mb-6 leading-relaxed">
              Sua história será revisada pela equipe e, após aprovada, aparecerá aqui para toda a comunidade. Compartilhe com liberdade!
            </p>
            <SubmitForm onSuccess={() => { refreshStories(); }} />
          </div>
        </div>
      ) : (
        <div>
          {loading ? (
            <div className="text-center py-16 text-gray-400">Carregando histórias...</div>
          ) : stories.length === 0 ? (
            <div className="text-center py-16">
              <BookOpenIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h2 className="font-display text-xl font-bold text-gray-500 mb-2">Ainda não há histórias publicadas</h2>
              <p className="text-gray-400 text-sm mb-5">Seja o(a) primeiro(a) a compartilhar um saber da sua comunidade!</p>
              <button
                onClick={() => setShowForm(true)}
                className="bg-[#1a3a2a] text-white px-5 py-2 rounded-sm font-semibold text-sm hover:bg-[#2a5a3a] transition-colors"
              >
                Compartilhar agora
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {stories.map(s => <StoryCard key={s.id} story={s} />)}
            </div>
          )}
        </div>
      )}
      </div>
    </main>
  );
}
