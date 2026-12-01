import { useMemo, useState } from "react";
import { Link } from "react-router";
import { Presentation, Printer, FileUp, Users, CircleCheck, CircleDashed, Trash2, FileText } from "lucide-react";
import ApresentacaoConselho, { montarDados } from "../components/ApresentacaoConselho.jsx";
import { Card, PageHeader, Campo, Vazio, botao, inputCls } from "../components/ui.jsx";
import { useRadar } from "../lib/store.jsx";
import { rotuloPeriodo } from "../lib/domain.js";
import { periodoPadrao } from "../lib/conselho.js";

export default function ApresentacaoConselhoPagina() {
  const { alunos, criterios, criteriosBase, carregando, salvarCriterios } = useRadar();
  const [removendo, setRemovendo] = useState(null);
  const [periodoEsc, setPeriodoEsc] = useState(null);
  const [modo, setModo] = useState(null);
  const p = periodoEsc ?? periodoPadrao(alunos, criterios);
  const rotulo = rotuloPeriodo(p, criterios);
  const D = useMemo(() => montarDados(alunos, criterios, criteriosBase, p), [alunos, criterios, criteriosBase, p]);
  const nTutores = D.turmasComDados.filter((t) => D.configs[t.turma].tutores).length;
  const nAreas = D.areas.filter((a) => a.preenchida).length;

  const removerDoc = async (id) => {
    setRemovendo(id);
    try {
      await salvarCriterios({ ...criteriosBase, documentos: (criteriosBase.documentos || []).filter((d) => d.id !== id) });
    } finally {
      setRemovendo(null);
    }
  };

  if (carregando) return <p className="py-20 text-center text-muted" role="status">Carregando…</p>;

  const itens = [
    { ok: D.turmasComDados.length > 0, t: "Resultados das turmas", d: `${D.turmasComDados.length} turma(s) com notas ou frequência no ${rotulo.toLowerCase()}: panorama geral, séries e um slide por turma.` },
    { ok: nTutores > 0, t: "Ações dos tutores", d: `${nTutores} turma(s) com tutores informados e as intervenções marcadas no Conselho de Classe.` },
    { ok: nAreas > 0, t: "Acompanhamento por área", d: `${nAreas} de ${D.areas.length} áreas com acompanhamento preenchido: estudantes abaixo da média, causas, prioritários e propostas.` },
    { ok: D.intervencoes.length > 0, t: "Intervenções da gestão pedagógica", d: `${D.intervencoes.length} intervenção(ões) registrada(s), com o andamento de cada uma.` },
    { ok: D.encaminhamentos.length > 0, t: "Encaminhamentos à gestão", d: `${D.encaminhamentos.length} encaminhamento(s) pedido(s) pelas áreas, com a situação atual.` },
    { ok: D.documentos.length > 0, t: "Documentos do conselho", d: `${D.documentos.length} documento(s) enviado(s): assuntos que mais aparecem, destaques e estudantes citados.` },
    { ok: D.avaliacoes.length > 0, t: "Avaliação do período anterior", d: `${D.avaliacoes.length} avaliação(ões) de intervenções já realizadas.` },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Acompanhar"
        titulo="Apresentação do Conselho de Classe"
        acoes={alunos.length ? (
          <>
            <button type="button" onClick={() => setModo("apresentar")} className={botao("sinal")}><Presentation className="size-5" aria-hidden="true" /> Iniciar apresentação</button>
            <button type="button" onClick={() => setModo("imprimir")} className={botao("claro")}><Printer className="size-5" aria-hidden="true" /> Imprimir ou salvar em PDF</button>
          </>
        ) : null}
      >
        Slides prontos para projetar durante o conselho, reunindo os resultados, as ações dos tutores e as intervenções e encaminhamentos das áreas e da gestão pedagógica.
      </PageHeader>
      {!alunos.length ? (
        <Vazio icon={Users} titulo="A apresentação aparece depois da importação" acao={<Link to="/importar" className={botao("sinal")}><FileUp className="size-5" aria-hidden="true" /> Importar PDFs</Link>}>
          Com notas e frequências importadas, os slides são montados sozinhos.
        </Vazio>
      ) : (
        <div className="space-y-6">
          <Card>
            <div className="grid gap-4 sm:grid-cols-[16rem_1fr] sm:items-end">
              <Campo id="ap-periodo" rotulo="Período do conselho">
                <select id="ap-periodo" className={inputCls} value={p} onChange={(e) => setPeriodoEsc(Number(e.target.value))}>
                  {Array.from({ length: criterios.periodos }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{rotuloPeriodo(n, criterios)}</option>)}
                </select>
              </Campo>
              <p className="text-sm text-muted">Na apresentação, use as setas do teclado para avançar e voltar, e Esc para sair. A tela cheia fica no botão da barra superior.</p>
            </div>
          </Card>
          <Card as="section" aria-labelledby="ap-conteudo">
            <h2 id="ap-conteudo" className="mb-1 text-xl font-extrabold">O que vai aparecer nos slides</h2>
            <p className="mb-4 text-sm text-muted">Tudo é puxado do que já está guardado. Se algo estiver vazio, o slide avisa em vez de ficar em branco.</p>
            <ul className="divide-y divide-line">
              {itens.map((i) => (
                <li key={i.t} className="flex items-start gap-3 py-3">
                  {i.ok ? <CircleCheck className="mt-0.5 size-5 shrink-0 text-ok" aria-hidden="true" /> : <CircleDashed className="mt-0.5 size-5 shrink-0 text-muted" aria-hidden="true" />}
                  <div>
                    <p className="font-bold">{i.t} <span className="sr-only">{i.ok ? "(com informações)" : "(ainda sem informações)"}</span></p>
                    <p className="text-sm text-muted">{i.ok ? i.d : "Ainda sem informações neste período."}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-3 text-sm">
              <Link to="/conselho" className="font-semibold text-signal underline">Editar tutores e intervenções</Link>
              <Link to="/areas" className="font-semibold text-signal underline">Preencher acompanhamento por área</Link>
              <Link to="/gestao" className="font-semibold text-signal underline">Ver gestão pedagógica</Link>
            </div>
          </Card>
          <Card as="section" aria-labelledby="ap-docs">
            <h2 id="ap-docs" className="mb-1 text-xl font-extrabold">Documentos enviados para o conselho</h2>
            <p className="mb-4 text-sm text-muted">Atas, relatórios e observações em PDF, Word, PowerPoint ou texto. Fica guardado só o resumo de cada um.</p>
            {D.documentos.length ? (
              <ul className="divide-y divide-line">
                {D.documentos.map((d) => (
                  <li key={d.id} className="flex items-center justify-between gap-3 py-2">
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 font-semibold"><FileText className="size-5 shrink-0 text-signal" aria-hidden="true" /> <span className="truncate">{d.nome}</span></p>
                      <p className="text-sm text-muted">{d.temas.slice(0, 3).map((t) => t.titulo).join(" · ") || "Sem assuntos reconhecidos"}{d.citados.length ? ` · ${d.citados.length} estudante(s) citado(s)` : ""}</p>
                    </div>
                    <button type="button" disabled={removendo === d.id} onClick={() => removerDoc(d.id)} className="grid size-11 shrink-0 place-items-center rounded-xl border border-line hover:bg-neutral-soft" aria-label={`Remover ${d.nome}`}><Trash2 className="size-5" aria-hidden="true" /></button>
                  </li>
                ))}
              </ul>
            ) : <p className="text-sm text-muted">Nenhum documento enviado ainda.</p>}
            <Link to="/importar" className={botao("claro") + " mt-4"}><FileUp className="size-5" aria-hidden="true" /> Enviar documentos</Link>
          </Card>
        </div>
      )}
      {modo && <ApresentacaoConselho alunos={alunos} criterios={criterios} base={criteriosBase} p={p} modo={modo} aoFechar={() => setModo(null)} />}
    </>
  );
}
