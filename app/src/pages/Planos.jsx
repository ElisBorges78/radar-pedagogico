import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import Plus from "icon:plus";
import ArrowRight from "icon:arrow-right";
import BookCopy from "icon:book-copy";
import { pb } from "../lib/pb";

const fmtData = (iso) => {
  const d = new Date(String(iso).replace(" ", "T"));
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("pt-BR");
};

function contarTopicos(disciplinas) {
  return (Array.isArray(disciplinas) ? disciplinas : []).reduce((s, d) => s + (d.topicos?.length || 0), 0);
}

export default function Planos() {
  const navigate = useNavigate();
  const [lista, setLista] = useState(null);
  const [erro, setErro] = useState(false);
  const [editais, setEditais] = useState([]);
  const [criando, setCriando] = useState("");
  const [erroCriar, setErroCriar] = useState("");

  useEffect(() => {
    let vivo = true;
    pb.collection("planos")
      .getFullList({ sort: "-created", filter: pb.filter("responsavel = {:u}", { u: pb.authStore.record?.id || "" }), fields: "id,titulo,cargo,disciplinas,created", requestKey: null })
      .then((r) => vivo && setLista(r))
      .catch(() => vivo && setErro(true));
    import("../data/editais").then((m) => vivo && setEditais(m.default));
    return () => {
      vivo = false;
    };
  }, []);

  const criarDoEdital = async (e) => {
    setCriando(e.slug);
    setErroCriar("");
    try {
      const rec = await pb.collection("planos").create(
        { titulo: e.titulo, cargo: e.cargo, disciplinas: e.disciplinas, config: e.config, progresso: {}, aulas: {}, exercicios: {}, responsavel: pb.authStore.record?.id },
        { requestKey: null },
      );
      navigate(`/plano/${rec.id}`);
    } catch (err) {
      console.error(err);
      setErroCriar("Não consegui criar o plano agora. Tente de novo em instantes.");
      setCriando("");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-bold text-ink-soft">Área de estudos</p>
          <h1 className="text-4xl font-extrabold sm:text-5xl">
            <span className="marker">Meus planos</span>
          </h1>
        </div>
        <Link to="/novo" className="btn">
          <Plus className="h-5 w-5" /> Anexar um novo edital
        </Link>
      </div>

      <section className="mt-10" aria-labelledby="t-salvos">
        <h2 id="t-salvos" className="text-2xl font-extrabold">
          Planos já criados
        </h2>
        {lista === null && !erro && (
          <p role="status" className="mt-4 font-bold">
            Carregando seus planos…
          </p>
        )}
        {erro && (
          <p role="alert" className="mt-4 font-bold text-red">
            Não consegui carregar os planos agora. Recarregue a página em instantes.
          </p>
        )}
        {lista && lista.length === 0 && (
          <p className="card mt-4 p-5 font-bold">Nenhum plano criado ainda. Use um dos editais prontos abaixo ou anexe o seu.</p>
        )}
        {lista && lista.length > 0 && (
          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {lista.map((p) => (
              <li key={p.id} className="card flex flex-col p-5">
                <h3 className="text-xl font-extrabold leading-snug">{p.titulo}</h3>
                {p.cargo && <p className="mt-1 font-bold">Cargo: {p.cargo}</p>}
                <p className="mt-1 text-sm font-semibold text-ink-soft">
                  {(p.disciplinas || []).length} matérias · {contarTopicos(p.disciplinas)} tópicos
                  {fmtData(p.created) && ` · criado em ${fmtData(p.created)}`}
                </p>
                <Link to={`/plano/${p.id}`} className="btn btn-sm mt-4 self-start">
                  Abrir plano <ArrowRight className="h-4 w-4" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-14" aria-labelledby="t-prontos">
        <h2 id="t-prontos" className="text-2xl font-extrabold">
          Editais prontos
        </h2>
        <p className="mt-2 max-w-2xl text-ink-soft">Já lidos e conferidos. Um clique cria um plano novo para você, sem precisar anexar o PDF.</p>
        <ul className="mt-4 grid gap-4 md:grid-cols-2">
          {editais.map((e) => (
            <li key={e.slug} className="card flex flex-col p-5">
              <BookCopy className="h-7 w-7" />
              <h3 className="mt-2 text-xl font-extrabold leading-snug">{e.titulo}</h3>
              <p className="mt-1 font-bold">Cargo: {e.cargo}</p>
              <p className="mt-1 text-sm font-semibold text-ink-soft">
                {e.disciplinas.length} matérias · {contarTopicos(e.disciplinas)} tópicos · banca {e.config.banca}
              </p>
              <button type="button" className="btn btn-sm mt-4 self-start" disabled={!!criando} onClick={() => criarDoEdital(e)}>
                {criando === e.slug ? "Criando…" : "Criar plano deste edital"}
              </button>
            </li>
          ))}
        </ul>
        {erroCriar && (
          <p role="alert" className="mt-3 font-bold text-red">
            {erroCriar}
          </p>
        )}
      </section>
    </div>
  );
}
