import { useState, useEffect } from "react";
import { pb } from "./lib/pb";
import UserCheckIcon from "icon:user-check";
import UserXIcon from "icon:user-x";
import LifeBuoyIcon from "icon:life-buoy";
import CheckCircleIcon from "icon:check-circle";
import ClockIcon from "icon:clock";
import AlertCircleIcon from "icon:alert-circle";
import RefreshCwIcon from "icon:refresh-cw";
import ChevronDownIcon from "icon:chevron-down";

function BadgeStatus({ status }) {
  const map = {
    "Aberto":       "bg-amber-500/15 text-amber-300 border-amber-500/20",
    "Em andamento": "bg-blue-500/15 text-blue-300 border-blue-500/20",
    "Resolvido":    "bg-emerald-500/15 text-emerald-300 border-emerald-500/20",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-[10px] font-semibold rounded-full border ${map[status] || "bg-white/10 text-gray-800/50 border-gray-200"}`}>
      {status}
    </span>
  );
}

function SecaoUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [filtro, setFiltro] = useState("pendentes"); // "pendentes" | "todos"
  const [processando, setProcessando] = useState(null);
  const [erro, setErro] = useState("");

  async function carregar() {
    setCarregando(true);
    setErro("");
    try {
      const res = await pb.collection("usuarios").getList(1, 100, {
        sort: "-created",
        signal: undefined,
      });
      setUsuarios(res.items);
    } catch (e) {
      if (!e?.isAbort) setErro("Não foi possível carregar os cadastros.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    setCarregando(true);
    pb.collection("usuarios").getList(1, 100, { sort: "-created", signal: controller.signal })
      .then(res => { setUsuarios(res.items); setCarregando(false); })
      .catch(e => { if (!e?.isAbort) { setErro("Não foi possível carregar os cadastros."); setCarregando(false); } });
    return () => controller.abort();
  }, []);

  async function aprovar(id) {
    setProcessando(id + "_aprovar");
    try {
      await pb.collection("usuarios").update(id, { aprovado: true });
      setUsuarios(u => u.map(x => x.id === id ? { ...x, aprovado: true } : x));
    } catch { setErro("Não foi possível aprovar. Tente novamente."); }
    finally { setProcessando(null); }
  }

  async function rejeitar(id) {
    if (!confirm("Remover este cadastro permanentemente?")) return;
    setProcessando(id + "_rejeitar");
    try {
      await pb.collection("usuarios").delete(id);
      setUsuarios(u => u.filter(x => x.id !== id));
    } catch { setErro("Não foi possível remover. Tente novamente."); }
    finally { setProcessando(null); }
  }

  const lista = filtro === "pendentes" ? usuarios.filter(u => !u.aprovado) : usuarios;
  const pendentes = usuarios.filter(u => !u.aprovado).length;

  return (
    <section aria-labelledby="sec-usuarios">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <UserCheckIcon className="w-4 h-4 text-iema-blue" aria-hidden="true" />
          <h2 id="sec-usuarios" className="text-sm font-bold text-gray-800">Cadastros de Acesso</h2>
          {pendentes > 0 && (
            <span className="px-2 py-0.5 text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-full">
              {pendentes} pendente{pendentes !== 1 ? "s" : ""}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg overflow-hidden border border-gray-200 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setFiltro("pendentes")}
              className={`px-3 py-1.5 transition-colors focus-visible:outline-none ${filtro === "pendentes" ? "bg-iema-blue text-gray-800" : "text-gray-500 hover:text-gray-800"}`}
            >
              Pendentes
            </button>
            <button
              type="button"
              onClick={() => setFiltro("todos")}
              className={`px-3 py-1.5 transition-colors focus-visible:outline-none ${filtro === "todos" ? "bg-iema-blue text-gray-800" : "text-gray-500 hover:text-gray-800"}`}
            >
              Todos
            </button>
          </div>
          <button
            type="button"
            onClick={carregar}
            className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:text-gray-800 hover:bg-gray-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue"
            aria-label="Atualizar lista"
          >
            <RefreshCwIcon className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {erro && (
        <div role="alert" className="flex items-center gap-2 px-3 py-2.5 mb-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400">
          <AlertCircleIcon className="w-4 h-4 shrink-0" aria-hidden="true" />{erro}
        </div>
      )}

      {carregando ? (
        <div className="flex items-center justify-center py-12 text-gray-500 text-sm">Carregando cadastros...</div>
      ) : lista.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 gap-2 text-gray-500">
          <CheckCircleIcon className="w-8 h-8 text-emerald-400/30" aria-hidden="true" />
          <p className="text-sm">{filtro === "pendentes" ? "Nenhum cadastro pendente" : "Nenhum cadastro encontrado"}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {lista.map(u => (
            <div key={u.id} className={`flex flex-wrap items-center gap-3 px-4 py-3 rounded-xl border transition-colors ${u.aprovado ? "border-gray-200 bg-white/2" : "border-amber-500/20 bg-amber-500/5"}`}>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-gray-800 truncate">{u.nome}</p>
                  <span className={`inline-flex items-center px-2 py-0.5 text-[10px] font-semibold rounded-full border ${u.aprovado ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/20" : "bg-amber-500/15 text-amber-300 border-amber-500/20"}`}>
                    {u.aprovado ? "Aprovado" : "Pendente"}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">{u.email} · {u.cargo}{u.turmas ? ` · Turmas: ${u.turmas}` : ""}</p>
                <p className="text-[10px] text-gray-500 mt-0.5">
                  Solicitado em {new Date(u.created).toLocaleDateString("pt-BR")}
                </p>
              </div>
              {!u.aprovado && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => aprovar(u.id)}
                    disabled={!!processando}
                    className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-gray-800 text-xs font-semibold rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                  >
                    <UserCheckIcon className="w-3.5 h-3.5" aria-hidden="true" />
                    {processando === u.id + "_aprovar" ? "..." : "Aprovar"}
                  </button>
                  <button
                    type="button"
                    onClick={() => rejeitar(u.id)}
                    disabled={!!processando}
                    className="flex items-center gap-1 px-3 py-1.5 border border-red-500/30 hover:bg-red-500/15 disabled:opacity-50 text-red-400 hover:text-red-300 text-xs font-semibold rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                  >
                    <UserXIcon className="w-3.5 h-3.5" aria-hidden="true" />
                    {processando === u.id + "_rejeitar" ? "..." : "Rejeitar"}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function SecaoChamados() {
  const [chamados, setChamados] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [filtroStatus, setFiltroStatus] = useState("Aberto");
  const [expandido, setExpandido] = useState(null);
  const [atualizando, setAtualizando] = useState(null);
  const [erro, setErro] = useState("");

  async function carregar() {
    setCarregando(true);
    setErro("");
    try {
      const res = await pb.collection("chamados").getList(1, 100, { sort: "-created" });
      setChamados(res.items);
    } catch (e) {
      if (!e?.isAbort) setErro("Não foi possível carregar os chamados.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    setCarregando(true);
    pb.collection("chamados").getList(1, 100, { sort: "-created", signal: controller.signal })
      .then(res => { setChamados(res.items); setCarregando(false); })
      .catch(e => { if (!e?.isAbort) { setErro("Não foi possível carregar os chamados."); setCarregando(false); } });
    return () => controller.abort();
  }, []);

  async function atualizarStatus(id, status, resposta) {
    setAtualizando(id);
    try {
      await pb.collection("chamados").update(id, { status, resposta });
      setChamados(c => c.map(x => x.id === id ? { ...x, status, resposta } : x));
      setExpandido(null);
    } catch { setErro("Não foi possível atualizar. Tente novamente."); }
    finally { setAtualizando(null); }
  }

  const lista = chamados.filter(c => filtroStatus === "Todos" || c.status === filtroStatus);
  const abertos = chamados.filter(c => c.status === "Aberto").length;

  return (
    <section aria-labelledby="sec-chamados" className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <LifeBuoyIcon className="w-4 h-4 text-iema-blue" aria-hidden="true" />
          <h2 id="sec-chamados" className="text-sm font-bold text-gray-800">Chamados de Suporte</h2>
          {abertos > 0 && (
            <span className="px-2 py-0.5 text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-full">
              {abertos} aberto{abertos !== 1 ? "s" : ""}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg overflow-hidden border border-gray-200 text-xs font-semibold">
            {["Aberto", "Em andamento", "Resolvido", "Todos"].map(s => (
              <button
                key={s}
                type="button"
                onClick={() => setFiltroStatus(s)}
                className={`px-3 py-1.5 transition-colors focus-visible:outline-none whitespace-nowrap ${filtroStatus === s ? "bg-iema-blue text-gray-800" : "text-gray-500 hover:text-gray-800"}`}
              >
                {s}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={carregar}
            className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:text-gray-800 hover:bg-gray-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue"
            aria-label="Atualizar chamados"
          >
            <RefreshCwIcon className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {erro && (
        <div role="alert" className="flex items-center gap-2 px-3 py-2.5 mb-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400">
          <AlertCircleIcon className="w-4 h-4 shrink-0" aria-hidden="true" />{erro}
        </div>
      )}

      {carregando ? (
        <div className="flex items-center justify-center py-12 text-gray-500 text-sm">Carregando chamados...</div>
      ) : lista.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 gap-2 text-gray-500">
          <CheckCircleIcon className="w-8 h-8 text-emerald-400/30" aria-hidden="true" />
          <p className="text-sm">Nenhum chamado {filtroStatus !== "Todos" ? filtroStatus.toLowerCase() : "encontrado"}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {lista.map(c => {
            const isExp = expandido === c.id;
            return (
              <div key={c.id} className="border border-gray-200 rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setExpandido(isExp ? null : c.id)}
                  className="w-full flex flex-wrap items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-iema-blue"
                  aria-expanded={isExp}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-gray-800 truncate">{c.tipo}</p>
                      <BadgeStatus status={c.status} />
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">{c.solicitante}{c.cargo ? ` — ${c.cargo}` : ""}{c.local ? ` · ${c.local}` : ""}</p>
                    <p className="text-[10px] text-gray-500 mt-0.5">
                      <ClockIcon className="w-3 h-3 inline mr-1" aria-hidden="true" />
                      {new Date(c.created).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                  <ChevronDownIcon className={`w-4 h-4 text-gray-500 transition-transform ${isExp ? "rotate-180" : ""}`} aria-hidden="true" />
                </button>

                {isExp && (
                  <ChamadoDetalhe chamado={c} onAtualizar={atualizarStatus} atualizando={atualizando === c.id} />
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function ChamadoDetalhe({ chamado, onAtualizar, atualizando }) {
  const [novoStatus, setNovoStatus] = useState(chamado.status);
  const [resposta, setResposta] = useState(chamado.resposta || "");

  return (
    <div className="px-4 pb-4 border-t border-gray-200 bg-white">
      <div className="mt-3 mb-4">
        <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-1">Descrição do problema</p>
        <p className="text-sm text-gray-800/80 leading-relaxed">{chamado.descricao}</p>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`status-${chamado.id}`} className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Atualizar status
          </label>
          <select
            id={`status-${chamado.id}`}
            value={novoStatus}
            onChange={e => setNovoStatus(e.target.value)}
            className="w-full sm:w-48 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-iema-blue"
          >
            <option value="Aberto">Aberto</option>
            <option value="Em andamento">Em andamento</option>
            <option value="Resolvido">Resolvido</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={`resp-${chamado.id}`} className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Resposta / observação (opcional)
          </label>
          <textarea
            id={`resp-${chamado.id}`}
            value={resposta}
            onChange={e => setResposta(e.target.value)}
            placeholder="Descreva a solução ou status atual..."
            rows={3}
            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-800 placeholder-blue-300/30 focus:outline-none focus:ring-2 focus:ring-iema-blue resize-none"
          />
        </div>

        <button
          type="button"
          onClick={() => onAtualizar(chamado.id, novoStatus, resposta)}
          disabled={atualizando}
          className="self-start flex items-center gap-2 px-4 py-2 bg-iema-blue hover:bg-blue-600 disabled:opacity-50 text-gray-800 text-xs font-bold rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iema-blue"
        >
          {atualizando ? "Salvando..." : "Salvar alterações"}
        </button>
      </div>
    </div>
  );
}

export default function GestaoTab() {
  const usuario = pb.authStore.record;
  const podeGerenciar = usuario?.cargo === "Diretor" || usuario?.cargo === "Coordenador";

  if (!podeGerenciar) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3 text-gray-500">
        <AlertCircleIcon className="w-10 h-10" aria-hidden="true" />
        <p className="text-sm">Esta área é restrita à direção e coordenação.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h2 className="font-bold text-xl text-gray-800">Área de Gestão</h2>
        <p className="text-sm text-gray-500 mt-0.5">Aprovação de cadastros e acompanhamento de chamados</p>
      </div>
      <SecaoUsuarios />
      <SecaoChamados />
    </div>
  );
}
