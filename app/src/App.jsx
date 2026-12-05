import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Routes, Route, Link, NavLink, Outlet, useLocation } from "react-router";
import Kit from "./pages/Kit";
import { pb } from "./lib/pb";
import { MARGIN_GB, GIB_FAT32, fmtGB, launchCommand, buildCatalogJson, downloadText } from "./lib/util";
import GameDialog from "./components/GameDialog";
import Usb from "icon:usb";
import Download from "icon:download";
import Plus from "icon:plus";
import Pencil from "icon:pencil";
import Trash from "icon:trash-2";
import Play from "icon:play";
import FileJson from "icon:file-json";
import ShieldCheck from "icon:shield-check";
import HardDrive from "icon:hard-drive";
import AlertTriangle from "icon:triangle-alert";
import Check from "icon:check";
import Menu from "icon:menu";
import X from "icon:x";

const NAV = [
  ["/#biblioteca", "Biblioteca"],
  ["/#pendrive", "Pendrive"],
  ["/#saves", "Saves"],
  ["/#app", "App"],
];

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-ink/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 font-display text-lg font-bold tracking-wide">
          <span className="grid size-9 place-items-center rounded-lg bg-lime text-ink">
            <Usb className="size-5" aria-hidden="true" />
          </span>
          USB GAME HUB
        </Link>
        <nav aria-label="Principal" className="hidden items-center gap-1 md:flex">
          {NAV.map(([h, t]) => (
            <Link key={h} to={h} className="btn-ghost">
              {t}
            </Link>
          ))}
          <NavLink to="/kit" className={({ isActive }) => `btn-ghost ${isActive ? "!text-lime" : ""}`}>
            Kit do pendrive
          </NavLink>
        </nav>
        <div className="flex items-center gap-2">
          <a href="/static/usb-game-hub.py" download className="btn-lime hidden sm:inline-flex">
            <Download className="size-4" aria-hidden="true" /> Baixar app
          </a>
          <button
            type="button"
            className="btn-line md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
            Menu
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Principal (celular)" className="border-t border-line bg-panel px-4 py-2 md:hidden">
          <ul>
            {[...NAV, ["/kit", "Kit do pendrive"]].map(([h, t]) => (
              <li key={h}>
                <Link to={h} onClick={() => setOpen(false)} className="flex min-h-12 items-center border-b border-line/60 font-medium">
                  {t}
                </Link>
              </li>
            ))}
            <li>
              <a href="/static/usb-game-hub.py" download onClick={() => setOpen(false)} className="flex min-h-12 items-center font-medium">
                Baixar o app
              </a>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}

function DriveBar({ capacity, catalogGB, otherGB }) {
  const cap = Math.max(capacity, 0.1);
  const pCat = Math.min((catalogGB / cap) * 100, 100);
  const pOther = Math.min((otherGB / cap) * 100, 100 - pCat);
  return (
    <div className="h-4 w-full overflow-hidden rounded-full border border-line bg-ink" role="img" aria-label={`Jogos ocupam ${pCat.toFixed(0)}% do pendrive`}>
      <div className="flex h-full">
        <div className="bg-lime transition-all duration-700" style={{ width: `${pCat}%` }} />
        <div className="bg-sky transition-all duration-700" style={{ width: `${pOther}%` }} />
      </div>
    </div>
  );
}

function Hero({ games, stats, capacity }) {
  return (
    <section id="top" className="grid-bg relative overflow-hidden border-b border-line">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-[1.15fr_1fr]">
        <div className="rise">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-line bg-panel px-3 py-1 font-mono text-xs text-soft">
            <span className="pulse-dot size-2 rounded-full bg-lime" aria-hidden="true" />
            Execução e saves 100% no pendrive
          </p>
          <h1 className="font-display text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-6xl">
            Seus jogos de PC,
            <br />
            <span className="text-lime">no bolso.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-soft">
            Organize a biblioteca, confira se tudo cabe no pendrive e leve jogos e progresso para qualquer computador com Windows ou Linux — sem
            instalar nada nele.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/#biblioteca" className="btn-lime">
              <Play className="size-4" aria-hidden="true" /> Ver minha biblioteca
            </Link>
            <Link to="/#app" className="btn-line">
              <Download className="size-4" aria-hidden="true" /> Baixar o app (Windows e Linux)
            </Link>
          </div>
        </div>

        <div className="rise [animation-delay:150ms]" aria-label="Resumo do pendrive">
          <div className="relative rounded-3xl border border-line bg-panel p-5 shadow-2xl shadow-black/60 sm:p-6">
            <div className="absolute -top-3 left-8 flex h-6 w-24 items-center gap-3 rounded-t-md border border-b-0 border-line bg-panel2 px-3" aria-hidden="true">
              <span className="h-2.5 w-1.5 bg-line" />
              <span className="h-2.5 w-1.5 bg-line" />
            </div>
            <div className="flex items-center justify-between">
              <p className="font-display text-sm font-bold tracking-widest text-soft">PENDRIVE</p>
              <p className="font-mono text-xs text-dim">{fmtGB(capacity)}</p>
            </div>
            <p className="mt-3 font-display text-5xl font-bold text-fg">
              {stats.count}
              <span className="ml-2 text-lg font-medium text-soft">{stats.count === 1 ? "jogo" : "jogos"}</span>
            </p>
            <div className="mt-5">
              <DriveBar capacity={capacity} catalogGB={stats.totalGB} otherGB={0} />
              <div className="mt-2 flex justify-between font-mono text-xs text-soft">
                <span>{fmtGB(stats.totalGB)} usados</span>
                <span>{fmtGB(Math.max(capacity - stats.totalGB, 0))} livres</span>
              </div>
            </div>
            <ul className="mt-5 divide-y divide-line border-t border-line">
              {games.slice(0, 3).map((g) => (
                <li key={g.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span className="truncate font-medium">{g.title}</span>
                  <span className="shrink-0 font-mono text-xs text-soft">{fmtGB(g.size_gb)}</span>
                </li>
              ))}
              {games.length === 0 && <li className="py-3 text-sm text-soft">Sua biblioteca está vazia por enquanto.</li>}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function SectionTitle({ kicker, title, children }) {
  return (
    <div className="mb-8 max-w-2xl">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-lime">{kicker}</p>
      <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">{title}</h2>
      {children && <p className="mt-3 text-soft">{children}</p>}
    </div>
  );
}

function GameCard({ game, onEdit, onRemove }) {
  const big = Number(game.largest_file_gb) >= GIB_FAT32;
  const sourceLabel = { folder: "Pasta", zip: ".ZIP", rar: ".RAR" }[game.source] || "Pasta";
  return (
    <li className="flex flex-col rounded-2xl border border-line bg-panel p-5 transition-colors hover:border-lime/60">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-xl font-bold leading-tight">{game.title}</h3>
        <span className="shrink-0 rounded-md bg-ink px-2 py-1 font-mono text-sm text-lime">{fmtGB(game.size_gb)}</span>
      </div>
      <ul className="mt-3 flex flex-wrap gap-2 text-xs">
        <li className="rounded-full border border-line px-2.5 py-1 text-soft">
          Save: {game.save_to_usb === false ? "no computador" : game.save_mode === "homedir" ? "-homedir no pendrive" : "pastas do usuário no pendrive"}
        </li>
        <li className="rounded-full border border-line px-2.5 py-1 text-soft">Origem: {sourceLabel}</li>
        <li className="rounded-full border border-line px-2.5 py-1 text-soft">{game.platform === "linux" ? "Linux nativo" : "Windows"}</li>
        {big && (
          <li className="inline-flex items-center gap-1 rounded-full border border-flame/70 px-2.5 py-1 text-flame">
            <AlertTriangle className="size-3" aria-hidden="true" /> Arquivo ≥ 4 GB
          </li>
        )}
      </ul>
      <div className="mt-4 flex-1">
        <p className="mb-1 text-xs font-semibold text-soft">Como inicia</p>
        <code className="block break-all rounded-lg bg-ink p-3 font-mono text-xs leading-relaxed text-soft">{launchCommand(game)}</code>
      </div>
      <div className="mt-4 flex gap-2">
        <button type="button" onClick={() => onEdit(game)} className="btn-line flex-1 justify-center">
          <Pencil className="size-4" aria-hidden="true" /> Editar
        </button>
        <button type="button" onClick={() => onRemove(game)} className="btn-ghost justify-center" aria-label={`Remover ${game.title}`}>
          <Trash className="size-4" aria-hidden="true" /> Remover
        </button>
      </div>
    </li>
  );
}

function Library({ games, loading, error, reload, onAdd, onEdit, onRemove }) {
  return (
    <section id="biblioteca" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <SectionTitle kicker="01 · Biblioteca" title="Os jogos que vão com você">
          Cadastre cada jogo com a forma de salvar e os argumentos de início. Depois exporte o catálogo e use no app do pendrive.
        </SectionTitle>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => downloadText("hub_catalog.json", buildCatalogJson(games))} disabled={!games.length} className="btn-line disabled:opacity-50">
            <FileJson className="size-4" aria-hidden="true" /> Exportar catálogo
          </button>
          <button type="button" onClick={onAdd} className="btn-lime">
            <Plus className="size-4" aria-hidden="true" /> Adicionar jogo
          </button>
        </div>
      </div>

      {error ? (
        <div role="alert" className="rounded-2xl border border-flame/60 bg-panel p-6">
          <p className="font-semibold">Não foi possível carregar sua biblioteca agora.</p>
          <button type="button" onClick={reload} className="btn-line mt-3">
            Tentar de novo
          </button>
        </div>
      ) : loading ? (
        <p role="status" className="font-mono text-soft">
          Carregando biblioteca…
        </p>
      ) : games.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-panel p-10 text-center">
          <HardDrive className="mx-auto size-10 text-lime" aria-hidden="true" />
          <h3 className="mt-4 font-display text-2xl font-bold">Nenhum jogo ainda</h3>
          <p className="mx-auto mt-2 max-w-md text-soft">Adicione o primeiro jogo para ver o espaço no pendrive e gerar seu catálogo.</p>
          <button type="button" onClick={onAdd} className="btn-lime mt-5">
            <Plus className="size-4" aria-hidden="true" /> Adicionar primeiro jogo
          </button>
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {games.map((g) => (
            <GameCard key={g.id} game={g} onEdit={onEdit} onRemove={onRemove} />
          ))}
        </ul>
      )}
    </section>
  );
}

const FS = {
  FAT32: "Não aceita arquivos de 4 GB ou mais.",
  exFAT: "Recomendado: aceita arquivos grandes e funciona em qualquer PC.",
  NTFS: "Aceita arquivos grandes; ótimo para Windows.",
};

function DriveCheck({ games, stats, capacity, setCapacity, fs, setFs, other, setOther }) {
  const [newSize, setNewSize] = useState("");
  const free = capacity - stats.totalGB - other;
  const n = Number(String(newSize).replace(",", "."));
  const oversized = fs === "FAT32" ? games.filter((g) => Number(g.largest_file_gb) >= GIB_FAT32) : [];
  const fits = free - MARGIN_GB >= n;
  const inp =
    "w-full min-h-11 rounded-lg border border-line bg-ink px-3 py-2 font-mono text-fg focus:border-lime focus:outline-hidden focus-visible:ring-2 focus-visible:ring-lime";

  return (
    <section id="pendrive" className="border-y border-line bg-panel/60">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
        <SectionTitle kicker="02 · Diagnóstico" title="Vai caber no pendrive?">
          Informe o tamanho e o formato do pendrive. A conta considera todos os jogos da biblioteca e uma margem de segurança de 150 MB.
        </SectionTitle>

        <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
          <div className="space-y-5 rounded-2xl border border-line bg-panel p-5 sm:p-6">
            <div>
              <p className="mb-2 text-sm font-semibold" id="cap-label">
                Capacidade do pendrive
              </p>
              <div className="flex flex-wrap gap-2" role="group" aria-labelledby="cap-label">
                {[32, 64, 128, 256, 512].map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={capacity === c}
                    onClick={() => setCapacity(c)}
                    className={`min-h-11 min-w-16 rounded-lg border px-3 font-mono text-sm ${
                      capacity === c ? "border-lime bg-lime text-ink" : "border-line text-soft hover:border-lime"
                    }`}
                  >
                    {c} GB
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="cap" className="mb-1.5 block text-sm font-semibold">
                  Outro valor (GB)
                </label>
                <input id="cap" inputMode="decimal" className={inp} value={capacity} onChange={(e) => setCapacity(Number(e.target.value.replace(",", ".")) || 0)} />
              </div>
              <div>
                <label htmlFor="other" className="mb-1.5 block text-sm font-semibold">
                  Já ocupado por outros arquivos (GB)
                </label>
                <input id="other" inputMode="decimal" className={inp} value={other} onChange={(e) => setOther(Number(e.target.value.replace(",", ".")) || 0)} />
              </div>
            </div>
            <div>
              <label htmlFor="fs" className="mb-1.5 block text-sm font-semibold">
                Formato do pendrive
              </label>
              <select id="fs" className={inp} value={fs} onChange={(e) => setFs(e.target.value)}>
                {Object.keys(FS).map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
              <p className="mt-1.5 text-sm text-soft">{FS[fs]}</p>
            </div>
          </div>

          <div className="space-y-5">
            <div className="rounded-2xl border border-line bg-panel p-5 sm:p-6">
              <DriveBar capacity={capacity} catalogGB={stats.totalGB} otherGB={other} />
              <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
                <div>
                  <dt className="flex items-center gap-1.5 text-soft">
                    <span className="size-2.5 rounded-sm bg-lime" aria-hidden="true" /> Jogos
                  </dt>
                  <dd className="mt-1 font-mono text-lg">{fmtGB(stats.totalGB)}</dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1.5 text-soft">
                    <span className="size-2.5 rounded-sm bg-sky" aria-hidden="true" /> Outros
                  </dt>
                  <dd className="mt-1 font-mono text-lg">{fmtGB(other)}</dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1.5 text-soft">
                    <span className="size-2.5 rounded-sm border border-line bg-ink" aria-hidden="true" /> Livre
                  </dt>
                  <dd className={`mt-1 font-mono text-lg ${free < 0 ? "text-flame" : ""}`}>{free < 0 ? `−${fmtGB(-free)}` : fmtGB(free)}</dd>
                </div>
              </dl>
            </div>

            <div role="status" className="space-y-2">
              {free < MARGIN_GB && (
                <p className="flex gap-2 rounded-xl border border-flame/60 bg-panel p-4 text-sm">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-flame" aria-hidden="true" />
                  <span>
                    <strong>Sem espaço suficiente.</strong> Faltam {fmtGB(Math.max(MARGIN_GB - free, 0))} para a biblioteca caber com margem.
                  </span>
                </p>
              )}
              {oversized.length > 0 && (
                <p className="flex gap-2 rounded-xl border border-flame/60 bg-panel p-4 text-sm">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-flame" aria-hidden="true" />
                  <span>
                    <strong>FAT32 não aceita arquivos de 4 GB ou mais.</strong> Afetados: {oversized.map((g) => g.title).join(", ")}. Troque para exFAT ou NTFS.
                  </span>
                </p>
              )}
              {free >= MARGIN_GB && oversized.length === 0 && (
                <p className="flex gap-2 rounded-xl border border-lime/50 bg-panel p-4 text-sm">
                  <Check className="mt-0.5 size-4 shrink-0 text-lime" aria-hidden="true" />
                  <span>
                    <strong>Tudo certo.</strong> Sua biblioteca cabe e o formato aceita os arquivos cadastrados.
                  </span>
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-line bg-panel p-5 sm:p-6">
              <label htmlFor="new" className="mb-1.5 block text-sm font-semibold">
                Quer adicionar um jogo novo? Quantos GB ele tem?
              </label>
              <input id="new" inputMode="decimal" className={inp} value={newSize} onChange={(e) => setNewSize(e.target.value)} placeholder="Ex.: 12,5" />
              <p role="status" className="mt-3 min-h-6 text-sm">
                {n > 0 &&
                  (fits ? (
                    <span className="text-lime">Cabe! Sobrariam {fmtGB(free - n)}.</span>
                  ) : (
                    <span className="text-flame">Não cabe: faltam {fmtGB(n - (free - MARGIN_GB))}.</span>
                  ))}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Saves() {
  return (
    <section id="saves" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
      <SectionTitle kicker="03 · Saves" title="O progresso fica com você">
        Cada jogo ganha a própria pasta de saves no pendrive. Ao adicionar um jogo, o app pergunta se você quer guardar todo o progresso lá — e você muda isso quando quiser.
      </SectionTitle>
      <div className="grid gap-5 lg:grid-cols-3">
        <article className="rounded-2xl border border-line bg-panel p-6">
          <ShieldCheck className="size-7 text-lime" aria-hidden="true" />
          <h3 className="mt-3 font-display text-xl font-bold">Pastas do usuário</h3>
          <p className="mt-2 text-soft">
            No Windows e no Linux, o app aponta as pastas de perfil do jogo para o pendrive só durante a partida. Funciona com a maioria dos títulos.
          </p>
        </article>
        <article className="rounded-2xl border border-line bg-panel p-6">
          <Play className="size-7 text-lime" aria-hidden="true" />
          <h3 className="mt-3 font-display text-xl font-bold">Parâmetro -homedir</h3>
          <p className="mt-2 text-soft">Para Euro Truck Simulator 2 e American Truck Simulator, que aceitam indicar a pasta de saves direto na linha de comando.</p>
        </article>
        <article className="rounded-2xl border border-line bg-panel p-6">
          <HardDrive className="size-7 text-lime" aria-hidden="true" />
          <h3 className="mt-3 font-display text-xl font-bold">Backup e importação</h3>
          <p className="mt-2 text-soft">Gere um .ZIP com a data dos saves de qualquer jogo, ou importe o progresso que já está no seu PC.</p>
        </article>
      </div>
      <pre className="mt-6 overflow-x-auto rounded-2xl border border-line bg-panel p-5 font-mono text-sm leading-7 text-soft" aria-label="Estrutura de pastas no pendrive">
{`PENDRIVE:\\
├─ USB Game Hub.exe / usb-game-hub.py   (Windows e Linux)
├─ hub_catalog.json
├─ Games\\      ← um jogo por pasta
├─ SaveData\\   ← progresso de cada jogo
└─ Backups\\    ← .zip com data e hora`}
      </pre>
    </section>
  );
}

function AppSection() {
  const steps = [
    ["Baixe o app", "Copie o arquivo para a raiz do pendrive."],
    ["Instale os jogos", "Escolha uma pasta, um .ZIP ou um .RAR. O app checa espaço e o limite de 4 GB do FAT32 antes de copiar."],
    ["Jogue em qualquer PC", "Abra o app, selecione o jogo e clique em Iniciar. Se você ativou, todo o progresso fica no pendrive."],
  ];
  return (
    <section id="app" className="border-t border-line bg-panel/60">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <SectionTitle kicker="04 · App para Windows e Linux" title="O site organiza. O app joga.">
            Copiar arquivos para o pendrive e abrir programas só pode ser feito por um aplicativo no computador — por isso o app acompanha este
            site.
          </SectionTitle>
          <div className="flex flex-wrap gap-3">
            <a href="/static/usb-game-hub.py" download className="btn-lime">
              <Download className="size-4" aria-hidden="true" /> Baixar app (usb-game-hub.py)
            </a>
          </div>
          <p className="mt-4 text-sm text-soft">
            O navegador salva o arquivo na pasta Downloads do computador, sem perguntar onde. Depois, copie-o para a raiz do pendrive (ou ative nas
            opções do navegador a pergunta "Perguntar onde salvar cada arquivo").
          </p>
          <p className="mt-3 text-sm text-soft">Requer Python 3 (no Linux, também o pacote python3-tk). Para extrair arquivos .RAR use WinRAR, UnRAR ou 7-Zip. No Linux, jogos de Windows rodam pelo Wine; jogos nativos (.sh, AppImage) rodam direto.</p>
        </div>
        <ol className="space-y-4">
          {steps.map(([t, d], i) => (
            <li key={t} className="flex gap-4 rounded-2xl border border-line bg-panel p-5">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-lime font-display text-lg font-bold text-ink">{i + 1}</span>
              <div>
                <h3 className="font-display text-lg font-bold">{t}</h3>
                <p className="mt-1 text-soft">{d}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function RemoveDialog({ game, onCancel, onConfirm, busy }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (game && !d.open) d.showModal();
    if (!game && d.open) d.close();
  }, [game]);
  return (
    <dialog ref={ref} onClose={onCancel} className="m-auto w-[calc(100%-1.5rem)] max-w-md rounded-2xl border border-line bg-panel p-6 text-fg backdrop:bg-black/70">
      <h2 className="font-display text-xl font-bold">Remover {game?.title}?</h2>
      <p className="mt-2 text-soft">O jogo sai da sua biblioteca neste site. Os arquivos que já estão no pendrive não são apagados por aqui.</p>
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} className="btn-ghost justify-center">
          Cancelar
        </button>
        <button type="button" onClick={onConfirm} disabled={busy} className="btn-lime justify-center !bg-flame !border-flame">
          {busy ? "Removendo…" : "Sim, remover"}
        </button>
      </div>
    </dialog>
  );
}

function Home() {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [editing, setEditing] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);
  const [capacity, setCapacity] = useState(128);
  const [fs, setFs] = useState("exFAT");
  const [other, setOther] = useState(0);

  const load = useCallback(async (signal) => {
    try {
      const list = await pb.collection("games").getFullList({ sort: "created", requestKey: null, signal });
      setGames(list);
      setError(false);
    } catch (e) {
      if (e?.isAbort) return;
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const c = new AbortController();
    load(c.signal);
    return () => c.abort();
  }, [load]);

  const stats = useMemo(
    () => ({ count: games.length, totalGB: games.reduce((s, g) => s + (Number(g.size_gb) || 0), 0) }),
    [games],
  );

  async function confirmRemove() {
    setBusy(true);
    try {
      await pb.collection("games").delete(removing.id, { requestKey: null });
      await load();
    } finally {
      setBusy(false);
      setRemoving(null);
    }
  }

  return (
    <>
      <Hero games={games} stats={stats} capacity={capacity} />
      <Library
          games={games}
          loading={loading}
          error={error}
          reload={() => load()}
          onAdd={() => {
            setEditing(null);
            setDialogOpen(true);
          }}
          onEdit={(g) => {
            setEditing(g);
            setDialogOpen(true);
          }}
          onRemove={setRemoving}
        />
        <DriveCheck games={games} stats={stats} capacity={capacity} setCapacity={setCapacity} fs={fs} setFs={setFs} other={other} setOther={setOther} />
        <Saves />
      <AppSection />
      <GameDialog game={editing} open={dialogOpen} onClose={() => setDialogOpen(false)} onSaved={() => load()} />
      <RemoveDialog game={removing} onCancel={() => setRemoving(null)} onConfirm={confirmRemove} busy={busy} />
    </>
  );
}

function Layout() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView();
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return (
    <>
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main")?.focus();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded focus:bg-lime focus:px-3 focus:py-2 focus:text-ink"
      >
        Pular para o conteúdo
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="outline-hidden">
        <Outlet />
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-8 text-sm text-soft sm:px-6">
          <span className="font-display font-bold tracking-wide text-fg">USB GAME HUB</span>
          <span>Seus jogos e saves, sempre com você.</span>
        </div>
      </footer>
    </>
  );
}

function NotFound() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
      <h1 className="font-display text-4xl font-bold">Página não encontrada</h1>
      <p className="mt-3 text-soft">Esse endereço não existe por aqui.</p>
      <Link to="/" className="btn-lime mt-6">
        Voltar ao início
      </Link>
    </section>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/kit" element={<Kit />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
