import { BANCAS, DIAS_SEMANA, DIAS_SEMANA_LONGO } from "../lib/plano";

export default function RitmoForm({ cfg, onChange, idPrefix = "r" }) {
  const set = (parcial) => onChange({ ...cfg, ...parcial });
  const alternarDia = (d) => {
    const dias = cfg.dias.includes(d) ? cfg.dias.filter((x) => x !== d) : [...cfg.dias, d].sort();
    if (dias.length) set({ dias });
  };
  const horas = [1, 1.5, 2, 3, 4, 5, 6];

  return (
    <div className="grid gap-6">
      <fieldset>
        <legend className="mb-2 font-bold">Quantas horas por dia de estudo?</legend>
        <div className="flex flex-wrap gap-2">
          {horas.map((h) => (
            <label key={h} className="cursor-pointer">
              <input
                type="radio"
                name={`${idPrefix}-horas`}
                className="peer sr-only"
                checked={Number(cfg.horasPorDia) === h}
                onChange={() => set({ horasPorDia: h })}
              />
              <span className="inline-flex min-h-11 min-w-14 items-center justify-center rounded-lg border-2 border-ink bg-card px-3 font-bold peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink">
                {String(h).replace(".", ",")}h
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 font-bold">Em quais dias da semana você estuda?</legend>
        <div className="flex flex-wrap gap-2">
          {DIAS_SEMANA.map((nome, d) => (
            <label key={d} className="cursor-pointer">
              <input type="checkbox" className="peer sr-only" checked={cfg.dias.includes(d)} onChange={() => alternarDia(d)} />
              <span
                title={DIAS_SEMANA_LONGO[d]}
                className="inline-flex min-h-11 min-w-14 items-center justify-center rounded-lg border-2 border-ink bg-card px-3 font-bold peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink"
              >
                {nome}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${idPrefix}-prova`} className="mb-2 block font-bold">
            Data da prova <span className="font-normal text-ink-soft">(opcional)</span>
          </label>
          <input id={`${idPrefix}-prova`} type="date" className="field" value={cfg.dataProva || ""} onChange={(e) => set({ dataProva: e.target.value })} />
        </div>
        <div>
          <label htmlFor={`${idPrefix}-inicio`} className="mb-2 block font-bold">
            Começar a estudar em
          </label>
          <input id={`${idPrefix}-inicio`} type="date" className="field" value={cfg.inicio || ""} onChange={(e) => set({ inicio: e.target.value })} />
        </div>
      </div>

      <div>
        <label htmlFor={`${idPrefix}-banca`} className="mb-1 block font-bold">
          Banca organizadora <span className="font-normal text-ink-soft">(opcional)</span>
        </label>
        <p id={`${idPrefix}-banca-dica`} className="mb-2 text-sm text-ink-soft">
          Com a banca, os links de exercícios buscam questões no estilo da sua prova.
        </p>
        <input
          id={`${idPrefix}-banca`}
          list={`${idPrefix}-bancas`}
          className="field"
          value={cfg.banca || ""}
          onChange={(e) => set({ banca: e.target.value })}
          aria-describedby={`${idPrefix}-banca-dica`}
        />
        <datalist id={`${idPrefix}-bancas`}>
          {BANCAS.map((b) => (
            <option key={b} value={b} />
          ))}
        </datalist>
      </div>

      <label className="flex cursor-pointer items-start gap-3">
        <input type="checkbox" className="check mt-0.5" checked={!!cfg.revisao} onChange={(e) => set({ revisao: e.target.checked })} />
        <span>
          <span className="font-bold">Incluir revisões e simulado no final</span>
          <span className="block text-sm text-ink-soft">Uma revisão por matéria e um simulado completo para fechar o plano.</span>
        </span>
      </label>
    </div>
  );
}
