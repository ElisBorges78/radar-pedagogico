import { useEffect, useMemo, useState } from "react";
import { Download, ShieldCheck, Trash2, RotateCcw, Sparkles, Database, Users, CircleCheck, TriangleAlert } from "lucide-react";
import { Card, PageHeader, botao, Vazio } from "../components/ui.jsx";
import { useRadar } from "../lib/store.jsx";
import { pb } from "../lib/pb.js";
import { DEFAULT_CRITERIOS } from "../lib/domain.js";
import { RECURSOS } from "../lib/recursos.js";
import { NovoAcesso, ListaAcessos } from "./Acessos.jsx";
import { nomePerfil } from "../lib/auth.jsx";

const OPC = { requestKey: null };

function Numero({ rotulo, valor, dica }) {
  return (
    <div className="rounded-xl border border-line bg-white p-4">
      <p className="text-sm font-semibold text-muted">{rotulo}</p>
      <p className="font-display text-3xl font-extrabold">{valor}</p>
      {dica && <p className="text-sm text-muted">{dica}</p>}
    </div>
  );
}

function Resumo({ contas }) {
  const { alunos } = useRadar();
  const turmas = useMemo(() => {
    const m = new Map();
    alunos.forEach((a) => m.set(a.turma, (m.get(a.turma) || 0) + 1));
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0], "pt-BR"));
  }, [alunos]);
  const porPerfil = useMemo(() => {
    const m = {};
    (contas || []).forEach((c) => { const p = c.perfil || "gestor"; m[p] = (m[p] || 0) + 1; });
    return m;
  }, [contas]);
  return (
    <Card as="section" aria-labelledby="adm-resumo">
      <h2 id="adm-resumo" className="mb-3 flex items-center gap-2 text-xl font-bold"><Database className="size-5 text-signal" aria-hidden="true" /> Visão de toda a plataforma</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Numero rotulo="Alunos cadastrados" valor={alunos.length} />
        <Numero rotulo="Turmas com dados" valor={turmas.length} />
        <Numero rotulo="Acessos" valor={contas ? contas.length : "…"} dica={contas ? Object.entries(porPerfil).map(([p, n]) => `${n} ${nomePerfil(p).replace(/\(a\)/g, "")}`).join(" · ") : ""} />
        <Numero rotulo="Funcionalidades reservadas" valor={RECURSOS.filter((r) => !r.liberado).length} />
      </div>
    </Card>
  );
}

function Turmas() {
  const { alunos, removerTurma } = useRadar();
  const [msg, setMsg] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const turmas = useMemo(() => {
    const m = new Map();
    alunos.forEach((a) => m.set(a.turma, (m.get(a.turma) || 0) + 1));
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0], "pt-BR"));
  }, [alunos]);

  async function apagar(turma, n) {
    if (!window.confirm(`Apagar a turma ${turma}? Os ${n} alunos e todas as notas e frequências dela serão removidos. Isso não pode ser desfeito.`)) return;
    setOcupado(true);
    setMsg(null);
    try {
      await removerTurma(turma);
      setMsg({ erro: false, t: `Turma ${turma} apagada.` });
    } catch {
      setMsg({ erro: true, t: "Não foi possível apagar agora. Tente de novo." });
    }
    setOcupado(false);
  }

  return (
    <Card as="section" aria-labelledby="adm-turmas">
      <h2 id="adm-turmas" className="mb-1 flex items-center gap-2 text-xl font-bold"><Users className="size-5 text-signal" aria-hidden="true" /> Turmas e dados dos alunos</h2>
      <p className="mb-3 text-sm text-muted">Apague uma turma inteira para recomeçar a importação dela do zero.</p>
      {!turmas.length ? (
        <p className="text-muted">Nenhuma turma com dados ainda.</p>
      ) : (
        <ul className="divide-y divide-line">
          {turmas.map(([t, n]) => (
            <li key={t} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <p><strong>{t}</strong> <span className="text-sm text-muted">· {n} {n === 1 ? "aluno" : "alunos"}</span></p>
              <button type="button" disabled={ocupado} onClick={() => apagar(t, n)} className={botao("perigo")}><Trash2 className="size-5" aria-hidden="true" /> Apagar turma<span className="sr-only"> {t}</span></button>
            </li>
          ))}
        </ul>
      )}
      {msg && <p role={msg.erro ? "alert" : "status"} className={msg.erro ? "mt-3 font-semibold text-danger" : "mt-3 font-semibold text-ok"}>{msg.t}</p>}
    </Card>
  );
}

function Copia() {
  const { alunos, criteriosBase } = useRadar();
  const [msg, setMsg] = useState(null);
  async function baixar() {
    setMsg(null);
    try {
      const contas = await pb.collection("acessos").getFullList({ ...OPC, fields: "id,nome,email,perfil,areas,created" });
      const dados = { gerado_em: new Date().toISOString(), alunos, criterios: criteriosBase, acessos: contas };
      const blob = new Blob([JSON.stringify(dados, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `radar-copia-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setMsg({ erro: false, t: "Cópia baixada. Ela não contém senhas." });
    } catch {
      setMsg({ erro: true, t: "Não foi possível gerar a cópia agora. Tente de novo." });
    }
  }
  return (
    <Card as="section" aria-labelledby="adm-copia">
      <h2 id="adm-copia" className="mb-1 flex items-center gap-2 text-xl font-bold"><Download className="size-5 text-signal" aria-hidden="true" /> Cópia de segurança</h2>
      <p className="mb-4 text-sm text-muted">Baixe um arquivo com todos os alunos, notas, frequências, acompanhamento das áreas, critérios e a lista de acessos (sem senhas).</p>
      <button type="button" onClick={baixar} className={botao("sinal")}><Download className="size-5" aria-hidden="true" /> Baixar cópia</button>
      {msg && <p role={msg.erro ? "alert" : "status"} className={msg.erro ? "mt-3 font-semibold text-danger" : "mt-3 flex items-center gap-2 font-semibold text-ok"}>{!msg.erro && <CircleCheck className="size-5 shrink-0" aria-hidden="true" />}{msg.t}</p>}
    </Card>
  );
}

function Restaurar() {
  const { salvarCriterios, criteriosBase } = useRadar();
  const [msg, setMsg] = useState(null);
  async function restaurar() {
    if (!window.confirm("Voltar os critérios (média, frequência mínima, bimestres) para os valores originais? O acompanhamento das áreas será mantido.")) return;
    setMsg(null);
    try {
      await salvarCriterios({ ...DEFAULT_CRITERIOS, areas: criteriosBase.areas, extras: criteriosBase.extras });
      setMsg({ erro: false, t: "Critérios voltaram ao padrão." });
    } catch {
      setMsg({ erro: true, t: "Não foi possível restaurar agora. Tente de novo." });
    }
  }
  return (
    <Card as="section" aria-labelledby="adm-crit">
      <h2 id="adm-crit" className="mb-1 flex items-center gap-2 text-xl font-bold"><RotateCcw className="size-5 text-signal" aria-hidden="true" /> Critérios originais</h2>
      <p className="mb-4 text-sm text-muted">Se alguém mudou média, frequência mínima ou número de bimestres sem querer, volte tudo ao padrão.</p>
      <button type="button" onClick={restaurar} className={botao("claro")}><RotateCcw className="size-5" aria-hidden="true" /> Restaurar critérios</button>
      {msg && <p role={msg.erro ? "alert" : "status"} className={msg.erro ? "mt-3 font-semibold text-danger" : "mt-3 font-semibold text-ok"}>{msg.t}</p>}
    </Card>
  );
}

function Reservadas() {
  return (
    <Card as="section" aria-labelledby="adm-novas">
      <h2 id="adm-novas" className="mb-1 flex items-center gap-2 text-xl font-bold"><Sparkles className="size-5 text-signal" aria-hidden="true" /> Funcionalidades novas (reservadas)</h2>
      <p className="mb-3 text-sm text-muted">Tudo o que for criado daqui para frente aparece só para a administração. A gestão, os coordenadores e os tutores só veem uma novidade depois que ela for liberada.</p>
      {!RECURSOS.length ? (
        <Vazio icon={Sparkles} titulo="Nenhuma novidade reservada agora">As próximas funcionalidades vão aparecer aqui para você testar antes de liberar.</Vazio>
      ) : (
        <ul className="divide-y divide-line">
          {RECURSOS.map((r) => (
            <li key={r.id} className="py-3">
              <p className="font-bold">{r.rotulo} <span className={r.liberado ? "text-sm font-semibold text-ok" : "text-sm font-semibold text-danger"}>{r.liberado ? "· liberada para a gestão" : "· reservada"}</span></p>
              <p className="text-sm text-muted">{r.descricao}</p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export default function Administracao() {
  const [contas, setContas] = useState(null);
  const [versao, setVersao] = useState(0);
  useEffect(() => {
    const ctl = new AbortController();
    pb.collection("acessos")
      .getFullList({ fields: "id,perfil", signal: ctl.signal, requestKey: null })
      .then(setContas)
      .catch(() => {});
    return () => ctl.abort();
  }, [versao]);
  return (
    <>
      <PageHeader eyebrow="Reservado" titulo="Administração da plataforma">
        Área exclusiva da administração. Ela não aparece para a gestão, para coordenadores nem para tutores. Para voltar ao Radar, use o menu.
      </PageHeader>
      <p className="mb-5 flex items-start gap-2 rounded-xl border border-line bg-white px-4 py-3 text-sm">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-signal" aria-hidden="true" />
        <span>Você está com a conta reservada. Ações como apagar turmas não têm volta: baixe a cópia de segurança antes.</span>
      </p>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="lg:col-span-2"><Resumo contas={contas} /></div>
        <Copia />
        <Restaurar />
        <div className="lg:col-span-2"><Turmas /></div>
        <div className="lg:col-span-2"><Reservadas /></div>
        <NovoAcesso aoCriar={() => setVersao((v) => v + 1)} />
        <ListaAcessos versao={versao} aoMudar={() => setVersao((v) => v + 1)} />
      </div>
    </>
  );
}
