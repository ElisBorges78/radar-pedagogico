import { useState } from "react";
import { Link } from "react-router";
import Plus from "icon:plus";
import Truck from "icon:truck";
import Gauge from "icon:gauge";
import CalendarClock from "icon:calendar-clock";
import { pb } from "../lib/pb";
import { useDados } from "../lib/dados.jsx";
import { Cabecalho, Carregando, Modal, Selo, Vazio } from "../components/ui.jsx";
import VeiculoForm from "../components/VeiculoForm.jsx";
import { fmtData, fmtKm } from "../lib/utils";

export default function Veiculos() {
  const { carregando, veiculosInfo, recarregar } = useDados();
  const [novo, setNovo] = useState(false);
  const [busca, setBusca] = useState("");

  const lista = veiculosInfo.filter((v) =>
    `${v.placa} ${v.modelo} ${v.marca} ${v.responsavel}`.toLowerCase().includes(busca.trim().toLowerCase()),
  );

  return (
    <div className="anima">
      <Cabecalho titulo="Veículos" sub="Escolha um veículo para ver o histórico de revisões, as peças trocadas e registrar uma nova revisão.">
        <button type="button" className="btn btn-primary" onClick={() => setNovo(true)}>
          <Plus className="h-5 w-5" aria-hidden="true" />
          Novo veículo
        </button>
      </Cabecalho>

      <div className="mb-5 max-w-md">
        <label htmlFor="busca" className="label">
          Buscar por placa, modelo ou responsável
        </label>
        <input id="busca" type="search" className="input" value={busca} onChange={(e) => setBusca(e.target.value)} />
      </div>

      {carregando ? (
        <Carregando />
      ) : lista.length === 0 ? (
        <Vazio icone={Truck} titulo={busca ? "Nada encontrado" : "Nenhum veículo ainda"}>
          {busca ? "Tente outra palavra." : "Adicione o primeiro veículo da frota para começar a registrar revisões."}
        </Vazio>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {lista.map((v) => (
            <li key={v.id}>
              <Link to={`/veiculos/${v.id}`} className="card-strong flex h-full flex-col gap-3 p-4 transition-transform hover:-translate-y-0.5">
                {v.foto && (
                  <img
                    src={pb.files.getURL(v, v.foto, { thumb: "600x300" })}
                    alt={`Foto do veículo ${v.modelo}, placa ${v.placa}`}
                    className="-mx-4 -mt-4 h-36 w-[calc(100%+2rem)] max-w-none border-b-2 border-ink object-cover"
                  />
                )}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="h-display text-3xl">{v.modelo}</p>
                    <p className="text-steel">
                      {v.marca} {v.ano ? `· ${v.ano}` : ""}
                    </p>
                  </div>
                  <span className="rounded-md border-2 border-ink bg-white px-2 py-1 font-mono text-sm">{v.placa}</span>
                </div>
                <dl className="grid gap-1.5 text-sm">
                  <div className="flex items-center gap-2">
                    <Gauge className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <dt className="sr-only">Quilometragem</dt>
                    <dd>{fmtKm(v.km_atual)}</dd>
                  </div>
                  <div className="flex items-center gap-2">
                    <CalendarClock className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <dt className="sr-only">Próxima revisão</dt>
                    <dd>{v.ultima?.proxima_data ? `Próxima revisão: ${fmtData(v.ultima.proxima_data)}` : "Sem próxima revisão marcada"}</dd>
                  </div>
                </dl>
                <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
                  <Selo nivel={v.status.nivel} />
                  <span className="text-sm text-steel">{v.status.nivel !== "sem" ? v.status.texto : ""}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <Modal aberto={novo} onClose={() => setNovo(false)} titulo="Novo veículo" largo>
        <VeiculoForm
          onCancelar={() => setNovo(false)}
          onSalvo={() => {
            setNovo(false);
            recarregar();
          }}
        />
      </Modal>
    </div>
  );
}
