import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router";
import Upload from "icon:file-up";
import FileText from "icon:file-text";
import Wand from "icon:wand-sparkles";
import ArrowLeft from "icon:arrow-left";
import ArrowRight from "icon:arrow-right";
import { pb } from "../lib/pb";
import { analisarEdital, extrairTexto, EDITAL_EXEMPLO } from "../lib/edital";
import { CONFIG_PADRAO, fmtDataLonga, fmtMin, gerarCronograma, isoHoje, minutosTopico } from "../lib/plano";
import EditorDisciplinas, { novaChave } from "../components/EditorDisciplinas";
import RitmoForm from "../components/RitmoForm";

const ETAPAS = ["Edital", "Matérias", "Ritmo"];

function Passos({ etapa }) {
  return (
    <ol className="mb-8 flex flex-wrap gap-2 sm:gap-3">
      {ETAPAS.map((nome, i) => {
        const n = i + 1;
        const atual = n === etapa;
        const feito = n < etapa;
        return (
          <li
            key={nome}
            aria-current={atual ? "step" : undefined}
            className={`flex items-center gap-2 rounded-full border-2 border-ink px-3 py-1.5 font-bold ${atual ? "bg-marker" : feito ? "bg-ink text-paper" : "bg-card"}`}
          >
            <span className={`grid h-6 w-6 place-items-center rounded-full text-sm ${feito ? "bg-paper text-ink" : "bg-ink text-paper"}`}>{n}</span>
            {nome}
          </li>
        );
      })}
    </ol>
  );
}

export default function Novo() {
  const navigate = useNavigate();
  const inputArquivo = useRef(null);
  const [etapa, setEtapa] = useState(1);
  const [arquivo, setArquivo] = useState(null);
  const [texto, setTexto] = useState("");
  const [arrastando, setArrastando] = useState(false);
  const [lendo, setLendo] = useState("");
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  const [titulo, setTitulo] = useState("");
  const [cargos, setCargos] = useState([]);
  const [cargoSel, setCargoSel] = useState("");
  const [discs, setDiscs] = useState([]);
  const [cfg, setCfg] = useState({ ...CONFIG_PADRAO, inicio: isoHoje() });
  const [salvando, setSalvando] = useState(false);
  const [erroSalvar, setErroSalvar] = useState("");

  const escolherArquivo = (f) => {
    if (!f) return;
    const ok = /\.(pdf|txt)$/i.test(f.name) || f.type === "application/pdf" || f.type === "text/plain";
    if (!ok) {
      setErro("Este formato não é aceito. Anexe o edital em PDF ou TXT, ou cole o texto ao lado.");
      return;
    }
    setErro("");
    setArquivo(f);
  };

  const aplicarResultado = (res, nomeArquivo) => {
    setTitulo(res.titulo || nomeArquivo || "Meu concurso");
    setCargos(res.cargos);
    setCargoSel(res.cargos[0] || "");
    if (res.banca) setCfg((c) => ({ ...c, banca: res.banca }));
    setDiscs(
      res.disciplinas.map((d) => ({
        chave: novaChave(),
        nome: d.nome,
        cargo: d.cargo,
        ativo: true,
        topicos: d.topicos.map((t) => ({ chave: novaChave(), titulo: t.titulo, detalhe: t.detalhe, ativo: true })),
      })),
    );
    setAviso(
      res.disciplinas.length
        ? ""
        : "Não consegui identificar o conteúdo programático automaticamente. Sem problema: adicione as matérias e os tópicos abaixo, um por linha.",
    );
    setEtapa(2);
    window.scrollTo({ top: 0 });
  };

  const ler = async (e) => {
    e?.preventDefault();
    setErro("");
    try {
      let bruto = texto;
      if (arquivo) {
        setLendo("Lendo o edital…");
        bruto = await extrairTexto(arquivo, (p, t) => setLendo(`Lendo a página ${p} de ${t}…`));
      }
      if (!bruto || bruto.trim().length < 40) {
        setErro(
          arquivo
            ? "Não encontrei texto neste arquivo. Se for um PDF escaneado (uma foto das páginas), copie o conteúdo programático e cole na caixa de texto."
            : "Anexe o edital ou cole o conteúdo programático para continuar.",
        );
        return;
      }
      setLendo("Montando as matérias…");
      aplicarResultado(analisarEdital(bruto, arquivo?.name), arquivo?.name);
    } catch (err) {
      console.error(err);
      setErro("Não consegui abrir este arquivo. Tente outro PDF ou cole o conteúdo programático na caixa de texto.");
    } finally {
      setLendo("");
    }
  };

  const usarExemplo = () => {
    setArquivo(null);
    setTexto("");
    setErro("");
    aplicarResultado(analisarEdital(EDITAL_EXEMPLO), "");
  };

  const visiveis = useMemo(() => discs.filter((d) => !d.cargo || !cargoSel || d.cargo === cargoSel), [discs, cargoSel]);

  const finais = useMemo(
    () =>
      visiveis
        .filter((d) => d.ativo)
        .map((d) => ({
          nome: d.nome.trim() || "Matéria",
          topicos: d.topicos
            .filter((t) => t.ativo && t.titulo.trim())
            .map((t) => ({ titulo: t.titulo.trim(), detalhe: t.detalhe || "", min: minutosTopico(t) })),
        }))
        .filter((d) => d.topicos.length),
    [visiveis],
  );
  const totalTopicos = finais.reduce((s, d) => s + d.topicos.length, 0);

  const previa = useMemo(() => (finais.length ? gerarCronograma(finais, cfg) : null), [finais, cfg]);

  const alterarDisc = (nova) => setDiscs((l) => l.map((d) => (d.chave === nova.chave ? nova : d)));
  const removerDisc = (chave) => setDiscs((l) => l.filter((d) => d.chave !== chave));
  const adicionarDisc = (d) => setDiscs((l) => [...l, { ...d, cargo: cargoSel || null }]);

  const criar = async () => {
    setSalvando(true);
    setErroSalvar("");
    try {
      const dados = { titulo: titulo.trim() || "Meu concurso", cargo: cargoSel, disciplinas: finais, config: cfg, progresso: {}, aulas: {}, exercicios: {} };
      const guardar = arquivo && arquivo.size < 30 * 1024 * 1024;
      let rec;
      if (guardar) {
        const fd = new FormData();
        fd.append("titulo", dados.titulo);
        fd.append("cargo", dados.cargo);
        fd.append("disciplinas", JSON.stringify(dados.disciplinas));
        fd.append("config", JSON.stringify(dados.config));
        fd.append("progresso", "{}");
        fd.append("aulas", "{}");
        fd.append("exercicios", "{}");
        fd.append("edital", arquivo);
        fd.append("responsavel", pb.authStore.record?.id || "");
        rec = await pb.collection("planos").create(fd, { requestKey: null });
      } else {
        rec = await pb.collection("planos").create({ ...dados, responsavel: pb.authStore.record?.id }, { requestKey: null });
      }
      navigate(`/plano/${rec.id}`);
    } catch (err) {
      console.error(err);
      setErroSalvar("Não foi possível salvar seu plano agora. Seus dados continuam aqui; tente de novo em instantes.");
      setSalvando(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-4xl font-extrabold sm:text-5xl">
        {etapa === 1 && "Anexe o seu edital"}
        {etapa === 2 && "Confira as matérias"}
        {etapa === 3 && "Defina o seu ritmo"}
      </h1>
      <p className="mt-3 mb-8 max-w-2xl text-lg text-ink-soft">
        {etapa === 1 && "Eu leio o conteúdo programático e separo tudo por matéria e tópico."}
        {etapa === 2 && "Esta é a lista que encontrei. Desmarque o que não cair na sua prova, corrija nomes e acrescente o que faltou."}
        {etapa === 3 && "Com seu tempo disponível eu distribuo cada tópico pelos dias, já com revisões."}
      </p>
      <Passos etapa={etapa} />

      {etapa === 1 && (
        <form onSubmit={ler} className="grid gap-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <h2 className="mb-2 text-lg font-extrabold font-sans">Opção 1 — Arquivo do edital</h2>
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setArrastando(true);
                }}
                onDragLeave={() => setArrastando(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setArrastando(false);
                  escolherArquivo(e.dataTransfer.files?.[0]);
                }}
                className={`flex min-h-64 flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-ink p-6 text-center transition-colors ${arrastando ? "bg-marker" : "bg-card"}`}
              >
                {arquivo ? (
                  <>
                    <FileText className="h-10 w-10" />
                    <p className="font-extrabold break-all">{arquivo.name}</p>
                    <p className="text-sm text-ink-soft">{(arquivo.size / 1024 / 1024).toFixed(1).replace(".", ",")} MB</p>
                    <button type="button" className="btn btn-sm btn-light" onClick={() => setArquivo(null)}>
                      Trocar arquivo
                    </button>
                  </>
                ) : (
                  <>
                    <Upload className="h-10 w-10" />
                    <p className="font-bold">Arraste o PDF do edital até aqui</p>
                    <label htmlFor="arquivo-edital" className="btn btn-sm btn-light">
                      Escolher arquivo
                    </label>
                    <p className="text-sm text-ink-soft">PDF ou TXT</p>
                  </>
                )}
                <input
                  id="arquivo-edital"
                  ref={inputArquivo}
                  type="file"
                  accept=".pdf,.txt,application/pdf,text/plain"
                  className="sr-only"
                  onChange={(e) => escolherArquivo(e.target.files?.[0])}
                />
              </div>
            </div>
            <div>
              <label htmlFor="texto-edital" className="mb-2 block text-lg font-extrabold">
                Opção 2 — Cole o conteúdo programático
              </label>
              <textarea
                id="texto-edital"
                rows={9}
                className="field min-h-64"
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                disabled={!!arquivo}
              />
              <p className="mt-1 text-sm text-ink-soft">
                {arquivo ? "Você anexou um arquivo; troque-o para colar um texto." : "Útil para PDFs escaneados ou quando você quer estudar só uma parte."}
              </p>
            </div>
          </div>

          {erro && (
            <p role="alert" className="rounded-lg border-2 border-red bg-card p-3 font-bold text-red">
              {erro}
            </p>
          )}
          {lendo && (
            <p role="status" className="font-bold">
              {lendo}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" className="btn" disabled={!!lendo || (!arquivo && !texto.trim())}>
              <Wand className="h-5 w-5" /> Ler edital e montar matérias
            </button>
            <button type="button" className="btn btn-light" onClick={usarExemplo} disabled={!!lendo}>
              Ver com um edital de exemplo
            </button>
          </div>
          <p className="text-sm text-ink-soft">O arquivo é lido no seu navegador. Uma cópia fica guardada junto com o seu plano.</p>
        </form>
      )}

      {etapa === 2 && (
        <div className="grid gap-6">
          <div className="card grid gap-4 p-4 sm:grid-cols-2 sm:p-5">
            <div>
              <label htmlFor="titulo" className="mb-1 block font-bold">
                Nome do concurso
              </label>
              <input id="titulo" className="field" value={titulo} onChange={(e) => setTitulo(e.target.value)} />
            </div>
            {cargos.length > 0 && (
              <div>
                <label htmlFor="cargo" className="mb-1 block font-bold">
                  Para qual cargo você vai estudar?
                </label>
                <select id="cargo" className="field" value={cargoSel} onChange={(e) => setCargoSel(e.target.value)}>
                  {cargos.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {aviso && (
            <p role="status" className="rounded-lg border-2 border-ink bg-marker p-3 font-bold">
              {aviso}
            </p>
          )}

          <EditorDisciplinas lista={visiveis} aoAlterar={alterarDisc} aoRemover={removerDisc} aoAdicionar={adicionarDisc} />

          <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center justify-between gap-3 border-t-2 border-ink bg-paper px-4 py-3 sm:mx-0 sm:rounded-xl sm:border-2">
            <p className="font-bold">
              {finais.length} matérias · {totalTopicos} tópicos
            </p>
            <div className="flex gap-2">
              <button type="button" className="btn btn-sm btn-light" onClick={() => setEtapa(1)}>
                <ArrowLeft className="h-4 w-4" /> Voltar
              </button>
              <button type="button" className="btn btn-sm" disabled={!totalTopicos} onClick={() => { setEtapa(3); window.scrollTo({ top: 0 }); }}>
                Continuar <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {etapa === 3 && (
        <div className="grid gap-6">
          <div className="card p-4 sm:p-6">
            <RitmoForm cfg={cfg} onChange={setCfg} idPrefix="novo" />
          </div>

          {previa && (
            <div className="rounded-2xl border-2 border-ink bg-green-soft p-4 sm:p-6" aria-live="polite">
              <h2 className="text-2xl font-extrabold">Prévia do seu plano</h2>
              <p className="mt-2 text-lg">
                {totalTopicos} tópicos em {previa.dias.length} dias de estudo, cerca de {fmtMin(previa.totalMin)} no total.
                {previa.fim && (
                  <>
                    {" "}
                    Conclusão prevista em <strong>{fmtDataLonga(previa.fim)}</strong>.
                  </>
                )}
              </p>
              {previa.alerta?.tipo === "curto" && (
                <p className="mt-2 font-bold text-red">
                  Até a prova você teria só {previa.alerta.diasDisponiveis} dias de estudo. Para fechar tudo a tempo, tente{" "}
                  {String(previa.alerta.horasNecessarias).replace(".", ",")}h por dia.
                </p>
              )}
              {previa.alerta?.tipo === "ok" && (
                <p className="mt-2 font-bold text-green">Dá tempo! Sobram {previa.alerta.folga} dias de folga antes da prova.</p>
              )}
              {previa.alerta?.tipo === "passou" && <p className="mt-2 font-bold text-red">A data da prova precisa ser depois da data de início.</p>}
            </div>
          )}

          {erroSalvar && (
            <p role="alert" className="rounded-lg border-2 border-red bg-card p-3 font-bold text-red">
              {erroSalvar}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn btn-light" onClick={() => setEtapa(2)}>
              <ArrowLeft className="h-5 w-5" /> Voltar
            </button>
            <button type="button" className="btn" onClick={criar} disabled={salvando}>
              {salvando ? "Salvando seu plano…" : "Criar meu plano de estudos"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
