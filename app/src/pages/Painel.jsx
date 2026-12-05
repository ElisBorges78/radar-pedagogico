import { useState } from "react";
import { Link } from "react-router";
import Bell from "icon:bell";
import BellRing from "icon:bell-ring";
import Truck from "icon:truck";
import Wrench from "icon:wrench";
import PackageX from "icon:package-x";
import ClipboardList from "icon:clipboard-list";
import ArrowRight from "icon:arrow-right";
import CheckCircle from "icon:circle-check";
import { useDados } from "../lib/dados.jsx";
import { Aviso, Cabecalho, Carregando, Selo, Vazio } from "../components/ui.jsx";
import { fmtData, fmtNum, nivelEstoque } from "../lib/utils";

function Numero({ Icon, valor, rotulo, destaque, to }) {
  return (
    <Link
      to={to}
      className={`card-strong group flex flex-col gap-3 p-4 transition-transform hover:-translate-y-0.5 ${
        destaque ? "bg-alert-soft" : ""
      }`}
    >
      <div className="flex items-center justify-between">
        <Icon className="h-6 w-6" aria-hidden="true" />
        <ArrowRight className="h-5 w-5 opacity-60 transition-transform group-hover:translate-x-1" aria-hidden="true" />
      </div>
      <p className="font-mono text-5xl font-medium leading-none">{fmtNum(valor)}</p>
      <p className="font-semibold text-steel">{rotulo}</p>
    </Link>
  );
}

export default function Painel() {
  const { carregando, erro, veiculos, veiculosInfo, alertas, pecasBaixas, solicitacoesAbertas, revisoes, ultimoBackup } = useDados();
  const diasBackup = ultimoBackup ? Math.floor((Date.now() - new Date(ultimoBackup.replace(" ", "T")).getTime()) / 86400000) : null;
  const backupAtrasado = diasBackup === null || diasBackup >= 15;
  const [permissao, setPermissao] = useState(
    typeof Notification === "undefined" ? "indisponivel" : Notification.permission,
  );

  const ativarAvisos = async () => {
    const r = await Notification.requestPermission();
    setPermissao(r);
    if (r === "granted") {
      new Notification("Revisa", { body: "Avisos ativados. Você será lembrado das próximas revisões." });
    }
  };

  const nomeVeiculo = (id) => {
    const v = veiculos.find((x) => x.id === id);
    return v ? `${v.modelo} · ${v.placa}` : "Veículo removido";
  };

  return (
    <div className="anima">
      <Cabecalho titulo="Painel da frota" sub="Tudo o que precisa da sua atenção hoje: revisões chegando e peças acabando.">
        <Link to="/veiculos" className="btn btn-primary">
          <Wrench className="h-5 w-5" aria-hidden="true" />
          Registrar revisão
        </Link>
      </Cabecalho>

      {erro && <Aviso tipo="erro">Não foi possível carregar as informações. Atualize a página e tente de novo.</Aviso>}
      {carregando ? (
        <Carregando />
      ) : (
        <>
          {backupAtrasado && (
            <div className="mb-4">
              <Aviso tipo="info">
                {diasBackup === null ? "Você ainda não guardou uma cópia de segurança dos seus dados." : `Sua última cópia de segurança foi há ${diasBackup} dias.`}{" "}
                <Link to="/backup" className="font-semibold underline">Baixar cópia agora</Link>
              </Aviso>
            </div>
          )}
          <section aria-label="Resumo" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Numero Icon={Truck} valor={veiculos.length} rotulo="Veículos na frota" to="/veiculos" />
            <Numero Icon={Bell} valor={alertas.length} rotulo="Revisões próximas ou atrasadas" destaque={alertas.length > 0} to="/veiculos" />
            <Numero Icon={PackageX} valor={pecasBaixas.length} rotulo="Peças com estoque baixo" destaque={pecasBaixas.length > 0} to="/estoque" />
            <Numero Icon={ClipboardList} valor={solicitacoesAbertas.length} rotulo="Pedidos para o setor de compras" to="/compras" />
          </section>

          <div className="mt-8 grid gap-6 lg:grid-cols-5">
            <section className="lg:col-span-3" aria-labelledby="t-avisos">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 id="t-avisos" className="h-display text-3xl">
                  Avisos de revisão
                </h2>
                {permissao === "default" && (
                  <button type="button" onClick={ativarAvisos} className="btn btn-ghost btn-sm">
                    <BellRing className="h-4 w-4" aria-hidden="true" />
                    Ativar avisos no navegador
                  </button>
                )}
                {permissao === "granted" && (
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ok">
                    <CheckCircle className="h-4 w-4" aria-hidden="true" />
                    Avisos no navegador ativados
                  </span>
                )}
              </div>
              {alertas.length === 0 ? (
                <Vazio icone={CheckCircle} titulo="Tudo em dia">
                  Nenhuma revisão atrasada ou chegando nos próximos 30 dias.
                </Vazio>
              ) : (
                <ul className="flex flex-col gap-3">
                  {alertas.map((v) => (
                    <li key={v.id}>
                      <Link
                        to={`/veiculos/${v.id}`}
                        className={`card-strong flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between ${
                          v.status.nivel === "atrasada" ? "border-l-[10px] border-l-alert" : "border-l-[10px] border-l-amber"
                        }`}
                      >
                        <div>
                          <p className="h-display text-2xl">
                            {v.modelo} <span className="font-mono text-base normal-case tracking-normal">{v.placa}</span>
                          </p>
                          <p className="mt-1 text-steel">
                            {v.status.texto}
                            {v.ultima?.proxima_data ? ` · prevista para ${fmtData(v.ultima.proxima_data)}` : ""}
                          </p>
                        </div>
                        <Selo nivel={v.status.nivel} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="lg:col-span-2" aria-labelledby="t-estoque">
              <h2 id="t-estoque" className="h-display mb-3 text-3xl">
                Peças acabando
              </h2>
              {pecasBaixas.length === 0 ? (
                <Vazio icone={CheckCircle} titulo="Estoque saudável">
                  Nenhuma peça abaixo do mínimo.
                </Vazio>
              ) : (
                <div className="card-strong p-4">
                  <ul className="divide-y divide-line">
                    {pecasBaixas.map((p) => (
                      <li key={p.id} className="flex items-center justify-between gap-3 py-2.5">
                        <span className="font-semibold">{p.nome}</span>
                        <span className="flex items-center gap-2">
                          <span className="font-mono text-sm">
                            {fmtNum(p.quantidade)}/{fmtNum(p.estoque_minimo)}
                          </span>
                          <Selo nivel={nivelEstoque(p)} rotulo={nivelEstoque(p) === "zerado" ? "Zerado" : "Baixo"} />
                        </span>
                      </li>
                    ))}
                  </ul>
                  <Link to="/compras" className="btn btn-primary mt-4 w-full">
                    Ver relatório de compras
                    <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </Link>
                </div>
              )}
            </section>
          </div>

          <section className="mt-8" aria-labelledby="t-ultimas">
            <h2 id="t-ultimas" className="h-display mb-3 text-3xl">
              Últimas revisões
            </h2>
            {revisoes.length === 0 ? (
              <Vazio icone={Wrench} titulo="Nenhuma revisão ainda">
                Abra um veículo e registre a primeira revisão.
              </Vazio>
            ) : (
              <div className="card overflow-x-auto">
                <table className="w-full min-w-[34rem] text-left">
                  <thead className="border-b-2 border-ink bg-warn-soft">
                    <tr>
                      <th scope="col" className="px-4 py-2.5 text-sm font-semibold">Data</th>
                      <th scope="col" className="px-4 py-2.5 text-sm font-semibold">Veículo</th>
                      <th scope="col" className="px-4 py-2.5 text-sm font-semibold">Serviço</th>
                      <th scope="col" className="px-4 py-2.5 text-sm font-semibold">Próxima</th>
                    </tr>
                  </thead>
                  <tbody>
                    {revisoes.slice(0, 5).map((r) => (
                      <tr key={r.id} className="border-b border-line last:border-0">
                        <td className="px-4 py-3 font-mono text-sm">{fmtData(r.data)}</td>
                        <td className="px-4 py-3">
                          <Link to={`/veiculos/${r.veiculo}`} className="font-semibold underline underline-offset-2">
                            {nomeVeiculo(r.veiculo)}
                          </Link>
                        </td>
                        <td className="px-4 py-3">{r.tipo_servico || "—"}</td>
                        <td className="px-4 py-3 font-mono text-sm">{fmtData(r.proxima_data)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
