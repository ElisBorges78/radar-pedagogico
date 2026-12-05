import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import ArrowLeft from "icon:arrow-left";
import Wrench from "icon:wrench";
import Pencil from "icon:pencil";
import Trash from "icon:trash-2";
import CalendarClock from "icon:calendar-clock";
import Gauge from "icon:gauge";
import User from "icon:user";
import { pb } from "../lib/pb";
import { useDados } from "../lib/dados.jsx";
import { Aviso, Carregando, Modal, Selo, Vazio } from "../components/ui.jsx";
import VeiculoForm from "../components/VeiculoForm.jsx";
import RevisaoForm from "../components/RevisaoForm.jsx";
import { fmtData, fmtKm, fmtMoeda, fmtNum } from "../lib/utils";

export default function VeiculoDetalhe() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { carregando, veiculosInfo, revisoes, recarregar, versao } = useDados();
  const [trocas, setTrocas] = useState([]);
  const [modal, setModal] = useState(null);
  const [resultado, setResultado] = useState(null);
  const [excluindo, setExcluindo] = useState(false);
  const [erro, setErro] = useState("");

  const v = veiculosInfo.find((x) => x.id === id);
  const hist = revisoes.filter((r) => r.veiculo === id);

  useEffect(() => {
    const c = new AbortController();
    pb.collection("pecas_trocadas")
      .getFullList({ filter: pb.filter("revisao.veiculo = {:id}", { id }), sort: "created", signal: c.signal, requestKey: null })
      .then(setTrocas)
      .catch((e) => {
        if (e?.isAbort || e?.name === "AbortError") return;
        setTrocas([]);
      });
    return () => c.abort();
  }, [id, versao]);

  if (carregando) return <Carregando />;
  if (!v) {
    return (
      <Vazio titulo="Veículo não encontrado">
        <Link to="/veiculos" className="btn btn-primary mt-3">
          Voltar para os veículos
        </Link>
      </Vazio>
    );
  }

  const excluir = async () => {
    setExcluindo(true);
    try {
      await pb.collection("veiculos").delete(v.id, { requestKey: null });
      await recarregar();
      navigate("/veiculos");
    } catch {
      setErro("Não foi possível excluir o veículo.");
      setExcluindo(false);
    }
  };

  return (
    <div className="anima">
      <Link to="/veiculos" className="mb-4 inline-flex min-h-11 items-center gap-2 font-semibold underline underline-offset-2">
        <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        Todos os veículos
      </Link>

      <header className="card-strong mb-6 p-4 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            {v.foto && (
              <a href={pb.files.getURL(v, v.foto)} target="_blank" rel="noreferrer" className="shrink-0">
                <img src={pb.files.getURL(v, v.foto, { thumb: "400x300" })} alt={`Foto do veículo ${v.modelo}, placa ${v.placa}`} className="h-32 w-full rounded-md border-2 border-ink object-cover sm:w-44" />
              </a>
            )}
          <div>
            <p className="font-mono text-sm">{v.placa}</p>
            <h1 className="h-display text-4xl sm:text-5xl">{v.modelo}</h1>
            <p className="mt-1 text-steel">
              {v.marca} {v.ano ? `· ${v.ano}` : ""} · {v.tipo}
            </p>
          </div>
          </div>
          <div className="no-print flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" onClick={() => setModal("revisao")}>
              <Wrench className="h-5 w-5" aria-hidden="true" />
              Registrar revisão
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setModal("editar")}>
              <Pencil className="h-5 w-5" aria-hidden="true" />
              Editar
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setModal("excluir")}>
              <Trash className="h-5 w-5" aria-hidden="true" />
              Excluir
            </button>
          </div>
        </div>

        <dl className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-md border border-line bg-white p-3">
            <dt className="flex items-center gap-2 text-sm font-semibold text-steel">
              <Gauge className="h-4 w-4" aria-hidden="true" />
              Quilometragem
            </dt>
            <dd className="mt-1 font-mono text-xl">{fmtKm(v.km_atual)}</dd>
          </div>
          <div className="rounded-md border border-line bg-white p-3">
            <dt className="flex items-center gap-2 text-sm font-semibold text-steel">
              <User className="h-4 w-4" aria-hidden="true" />
              Responsável
            </dt>
            <dd className="mt-1 text-xl font-semibold">{v.responsavel || "—"}</dd>
          </div>
          <div className={`rounded-md border-2 p-3 ${v.status.nivel === "atrasada" ? "border-alert bg-alert-soft" : v.status.nivel === "proxima" ? "border-ink bg-warn-soft" : "border-line bg-white"}`}>
            <dt className="flex items-center gap-2 text-sm font-semibold">
              <CalendarClock className="h-4 w-4" aria-hidden="true" />
              Próxima revisão
            </dt>
            <dd className="mt-1">
              <p className="font-mono text-xl">
                {v.ultima?.proxima_data ? fmtData(v.ultima.proxima_data) : "—"}
                {v.ultima?.proxima_km ? ` · ${fmtKm(v.ultima.proxima_km)}` : ""}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Selo nivel={v.status.nivel} />
                <span className="text-sm">{v.status.nivel !== "sem" ? v.status.texto : ""}</span>
              </div>
            </dd>
          </div>
        </dl>
        {erro && (
          <div className="mt-4">
            <Aviso tipo="erro">{erro}</Aviso>
          </div>
        )}
      </header>

      {resultado && (
        <div className="mb-6">
          <Aviso tipo="ok">
            Revisão salva. {resultado.pecasUsadas > 0 ? "As peças usadas já saíram do estoque. " : ""}
            {resultado.baixos.length > 0
              ? `Estoque baixo: ${resultado.baixos.map((p) => p.nome).join(", ")} — o pedido já está no relatório de compras.`
              : ""}
          </Aviso>
          {resultado.baixos.length > 0 && (
            <Link to="/compras" className="btn btn-primary mt-3">
              Ver relatório de compras
            </Link>
          )}
        </div>
      )}

      <section aria-labelledby="t-hist">
        <h2 id="t-hist" className="h-display mb-4 text-3xl">
          Histórico de revisões
        </h2>
        {hist.length === 0 ? (
          <Vazio icone={Wrench} titulo="Sem revisões registradas">
            Registre a primeira revisão para guardar as peças trocadas e agendar a próxima.
          </Vazio>
        ) : (
          <ol className="relative flex flex-col gap-4 border-l-4 border-ink pl-4 sm:pl-6">
            {hist.map((r) => {
              const pecasR = trocas.filter((t) => t.revisao === r.id);
              return (
                <li key={r.id} className="card-strong relative p-4">
                  <span className="absolute -left-[1.6rem] top-5 h-4 w-4 rounded-full border-2 border-ink bg-amber sm:-left-[2.1rem]" aria-hidden="true" />
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="h-display text-2xl">
                      {fmtData(r.data)} <span className="font-sans text-base font-semibold normal-case tracking-normal text-steel">· {r.tipo_servico || "Revisão"}</span>
                    </h3>
                    <p className="font-mono text-sm">{fmtKm(r.km)}</p>
                  </div>
                  {r.descricao && <p className="mt-2">{r.descricao}</p>}
                  <div className="mt-3">
                    <p className="text-sm font-semibold">Peças trocadas</p>
                    {pecasR.length === 0 ? (
                      <p className="text-sm text-steel">Nenhuma peça registrada.</p>
                    ) : (
                      <ul className="mt-1.5 flex flex-wrap gap-2">
                        {pecasR.map((t) => (
                          <li key={t.id} className="rounded-full border border-ink bg-white px-3 py-1 text-sm">
                            {fmtNum(t.quantidade)}× {t.nome}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  {r.fotos?.length > 0 && (
                    <div className="mt-3">
                      <p className="text-sm font-semibold">Fotos</p>
                      <ul className="mt-1.5 flex flex-wrap gap-2">
                        {r.fotos.map((nome, i) => (
                          <li key={nome}>
                            <a href={pb.files.getURL(r, nome)} target="_blank" rel="noreferrer">
                              <img src={pb.files.getURL(r, nome, { thumb: "200x200" })} alt={`Foto ${i + 1} da revisão de ${fmtData(r.data)}`} className="h-20 w-20 rounded-md border border-ink object-cover" />
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <dl className="mt-3 grid gap-x-6 gap-y-1 border-t border-line pt-3 text-sm sm:grid-cols-3">
                    <div>
                      <dt className="font-semibold">Mecânico</dt>
                      <dd>{r.mecanico || "—"}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold">Custo</dt>
                      <dd>{r.custo ? fmtMoeda(r.custo) : "—"}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold">Próxima revisão</dt>
                      <dd>
                        {fmtData(r.proxima_data)}
                        {r.proxima_km ? ` · ${fmtKm(r.proxima_km)}` : ""}
                      </dd>
                    </div>
                  </dl>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <Modal aberto={modal === "revisao"} onClose={() => setModal(null)} titulo="Registrar revisão" largo>
        <RevisaoForm
          veiculo={v}
          onCancelar={() => setModal(null)}
          onSalvo={(r) => {
            setModal(null);
            setResultado(r);
            recarregar();
          }}
        />
      </Modal>
      <Modal aberto={modal === "editar"} onClose={() => setModal(null)} titulo="Editar veículo" largo>
        <VeiculoForm
          veiculo={v}
          onCancelar={() => setModal(null)}
          onSalvo={() => {
            setModal(null);
            recarregar();
          }}
        />
      </Modal>
      <Modal aberto={modal === "excluir"} onClose={() => setModal(null)} titulo="Excluir veículo?">
        <p>
          O veículo <strong>{v.modelo}</strong> ({v.placa}) e todo o histórico de revisões dele serão apagados. Isso não pode ser desfeito.
        </p>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button type="button" className="btn btn-ghost" onClick={() => setModal(null)}>
            Cancelar
          </button>
          <button type="button" className="btn btn-danger" onClick={excluir} disabled={excluindo}>
            {excluindo ? "Excluindo…" : "Sim, excluir"}
          </button>
        </div>
      </Modal>
    </div>
  );
}
