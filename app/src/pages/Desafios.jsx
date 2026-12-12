import { useState, useEffect } from "react";
import { pb } from "../lib/pb.js";
import TrophyIcon from "icon:trophy";
import CheckCircleIcon from "icon:check-circle";
import XCircleIcon from "icon:x-circle";
import StarIcon from "icon:star";
import CoinsIcon from "icon:coins";

function DesafioCard({ desafio, moedas, setMoedas }) {
  const [selected, setSelected] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [correct, setCorrect] = useState(null);

  const opcoes = [
    { key: "A", text: desafio.opcao_a },
    { key: "B", text: desafio.opcao_b },
    { key: "C", text: desafio.opcao_c },
    { key: "D", text: desafio.opcao_d },
  ];

  function handleSubmit(e) {
    e.preventDefault();
    if (!selected) return;
    const isCorrect = selected === desafio.resposta_correta;
    setCorrect(isCorrect);
    setSubmitted(true);
    if (isCorrect) setMoedas(m => m + 10);
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="bg-[#1a3a2a] text-white px-6 py-4 flex items-center gap-3">
        <TrophyIcon className="w-6 h-6 text-[#f5c842] shrink-0" />
        <div>
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-lg">Desafio da Semana</span>
            <span className="bg-[#c44c2a] text-white text-[10px] px-2 py-0.5 rounded-full font-bold">Ativo</span>
          </div>
          {desafio.municipio && (
            <p className="text-green-300 text-xs">📍 {desafio.municipio} – Maranhão</p>
          )}
        </div>
      </div>

      <div className="p-6">
        <p className="font-semibold text-[#1a3a2a] text-base leading-relaxed mb-5">
          {desafio.pergunta}
        </p>

        {!submitted ? (
          <form onSubmit={handleSubmit} className="space-y-3">
            <fieldset>
              <legend className="sr-only">Escolha uma alternativa</legend>
              {opcoes.map(({ key, text }) => (
                <label
                  key={key}
                  className={`flex items-start gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all mb-2 ${
                    selected === key
                      ? "border-[#1a3a2a] bg-[#f5edd8]"
                      : "border-gray-200 hover:border-[#1a3a2a]/40"
                  }`}
                >
                  <input
                    type="radio"
                    name="opcao"
                    value={key}
                    checked={selected === key}
                    onChange={() => setSelected(key)}
                    className="mt-0.5 accent-[#1a3a2a]"
                  />
                  <span className="text-sm text-gray-800">
                    <span className="font-bold text-[#1a3a2a]">{key})</span> {text}
                  </span>
                </label>
              ))}
            </fieldset>

            {!selected && (
              <p className="text-xs text-gray-400 text-center">Selecione uma alternativa para responder</p>
            )}

            <button
              type="submit"
              disabled={!selected}
              className="w-full bg-[#c44c2a] text-white py-3 rounded-sm font-bold text-sm hover:bg-[#a03a1e] transition-colors disabled:opacity-40 mt-2"
            >
              Confirmar resposta
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            {/* Show options with coloring */}
            <div className="space-y-2">
              {opcoes.map(({ key, text }) => {
                const isCorrectOpt = key === desafio.resposta_correta;
                const isSelected = key === selected;
                return (
                  <div
                    key={key}
                    className={`flex items-start gap-3 p-3 rounded-lg border-2 ${
                      isCorrectOpt
                        ? "border-green-400 bg-green-50"
                        : isSelected && !isCorrectOpt
                        ? "border-red-300 bg-red-50"
                        : "border-gray-100 bg-gray-50"
                    }`}
                  >
                    {isCorrectOpt ? (
                      <CheckCircleIcon className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                    ) : isSelected ? (
                      <XCircleIcon className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                    ) : (
                      <span className="w-5 h-5 shrink-0" />
                    )}
                    <span className="text-sm text-gray-700">
                      <span className="font-bold">{key})</span> {text}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Result message */}
            {correct ? (
              <div className="bg-green-50 border border-green-300 rounded-lg p-4 text-center">
                <CheckCircleIcon className="w-8 h-8 text-green-600 mx-auto mb-2" />
                <p className="font-bold text-green-800 text-base">Resposta correta! 🎉</p>
                <p className="text-green-700 text-sm mt-1">
                  Você ganhou <span className="font-bold">+10 moedas</span> culturais!
                </p>
              </div>
            ) : (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                <XCircleIcon className="w-8 h-8 text-red-400 mx-auto mb-2" />
                <p className="font-bold text-red-700 text-base">Não foi dessa vez...</p>
                <p className="text-red-600 text-sm mt-1">A resposta correta é a opção {desafio.resposta_correta}.</p>
              </div>
            )}

            {desafio.explicacao && (
              <div className="bg-[#f5edd8] rounded-lg p-4 border border-[#f5c842]/40">
                <p className="text-xs font-bold text-[#1a3a2a] mb-1">Saiba mais:</p>
                <p className="text-sm text-gray-700 leading-relaxed">{desafio.explicacao}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Desafios() {
  const [desafios, setDesafios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [moedas, setMoedas] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    pb.collection("desafios_semanais")
      .getList(1, 50, { filter: 'ativo = true', sort: "-created", signal: controller.signal })
      .then(r => setDesafios(r.items))
      .catch(err => { if (!err?.isAbort && err?.name !== "AbortError") console.error(err); })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  return (
    <main>
      {/* Hero banner */}
      <div className="relative h-52 md:h-64 overflow-hidden">
        <img
          src="/static/danca-cultural.jpg"
          alt="Dançarino com cocar colorido em celebração cultural afro-brasileira no Maranhão"
          className="w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d2015]/80 via-[#0d2015]/30 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 px-6 py-5">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-white drop-shadow">Desafios Semanais</h1>
          <p className="text-green-100 text-sm md:text-base mt-1">
            Teste seus conhecimentos sobre as culturas do Maranhão e ganhe moedas!
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Moedas counter */}
      <div className="flex justify-end mb-6">
        <div className="flex items-center gap-2 bg-[#f5edd8] border border-[#f5c842] rounded-xl px-5 py-3">
          <CoinsIcon className="w-6 h-6 text-[#f5c842]" />
          <div>
            <div className="font-display font-bold text-[#1a3a2a] text-lg leading-none">{moedas}</div>
            <div className="text-[10px] text-gray-600">moedas culturais</div>
          </div>
        </div>
      </div>

      {/* How it works */}
      <div className="bg-[#1a3a2a] text-white rounded-xl overflow-hidden mb-8">
        <div className="flex flex-col sm:flex-row">
          <div className="sm:w-40 shrink-0">
            <img
              src="/static/ilustracao-saberes.jpg"
              alt="Ilustração com livro, tambor e mapa do Maranhão representando os saberes culturais"
              className="w-full h-36 sm:h-full object-cover"
            />
          </div>
          <div className="p-5 flex items-start gap-4">
            <StarIcon className="w-8 h-8 text-[#f5c842] shrink-0 mt-1" />
            <div>
              <h2 className="font-bold text-base mb-1">Como funciona?</h2>
              <p className="text-green-200 text-sm leading-relaxed">
                A cada semana, novas perguntas são criadas com base nos municípios do Maranhão.
                Cada resposta correta vale <strong className="text-[#f5c842]">+10 moedas culturais</strong>.
                No futuro, essas moedas poderão ser usadas para desbloquear conteúdos e personagens especiais!
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Desafios */}
      {loading ? (
        <div className="text-center py-16 text-gray-400">Carregando desafios...</div>
      ) : desafios.length === 0 ? (
        <div className="text-center py-16">
          <TrophyIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="font-display text-xl font-bold text-gray-500 mb-2">Nenhum desafio ativo no momento</h2>
          <p className="text-gray-400 text-sm">Em breve novos desafios serão publicados. Volte logo!</p>
        </div>
      ) : (
        <div className="space-y-6">
          {desafios.map(d => (
            <DesafioCard key={d.id} desafio={d} moedas={moedas} setMoedas={setMoedas} />
          ))}
        </div>
      )}
      </div>
    </main>
  );
}
