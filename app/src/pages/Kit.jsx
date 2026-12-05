import { useState } from "react";
import { Link } from "react-router";
import Download from "icon:download";
import Usb from "icon:usb";
import Check from "icon:check";
import AlertTriangle from "icon:triangle-alert";
import Monitor from "icon:monitor";

const STEPS = [
  {
    t: "Escolha o pendrive certo",
    d: "Prefira um modelo USB 3.0 ou superior, com 64 GB ou mais. Pendrives lentos deixam o jogo travando e os carregamentos demorados.",
  },
  {
    t: "Formate em exFAT",
    d: "No Windows, clique com o botão direito no pendrive, escolha Formatar e selecione exFAT. O FAT32 não aceita arquivos de 4 GB ou mais, e muitos jogos têm arquivos desse tamanho.",
    warn: "Formatar apaga tudo que está no pendrive. Copie antes o que for importante.",
  },
  {
    t: "Copie o app para a raiz",
    d: "Baixe o app e coloque-o direto no pendrive, fora de qualquer pasta. Ele cria sozinho as pastas Games, SaveData e Backups.",
  },
  {
    t: "Instale os jogos pelo app",
    d: "Abra o app no seu computador e escolha a pasta, o .ZIP ou o .RAR de cada jogo. Ele confere o espaço e o limite de 4 GB antes de copiar.",
  },
  {
    t: "Leve o catálogo",
    d: "Na biblioteca deste site, use Exportar catálogo e guarde o arquivo hub_catalog.json na raiz do pendrive, ao lado do app.",
  },
  {
    t: "Teste sem internet",
    d: "Antes de viajar, desligue o Wi-Fi e abra cada jogo uma vez. Assim você descobre agora se algum deles pede login ou conexão.",
  },
];

const CHECKS = [
  "Abre direto pelo arquivo principal da pasta (.exe, .sh ou AppImage), sem instalar",
  "Não exige Steam, Epic ou outro programa aberto para iniciar",
  "Não exige login ou conexão com a internet para jogar",
  "Os saves ficam numa pasta que o app consegue redirecionar (ou aceita -homedir)",
  "A licença permite copiar e levar o jogo (comprado, gratuito ou portátil)",
  "O jogo cabe no pendrive e não tem arquivo de 4 GB ou mais, se o formato for FAT32",
];

const TARGET = [
  ["Windows 10/11 ou Linux", "No Windows os jogos abrem direto. No Linux, jogos nativos (.sh, AppImage) abrem direto e os de Windows precisam do Wine. Mac não é compatível."],
  ["Formato do pendrive no Linux", "Para guardar o progresso de jogos de Windows (via Wine) no pendrive, prefira NTFS ou ext4 — FAT32 e exFAT não aceitam os links que o Wine usa. Jogos nativos funcionam em qualquer formato."],
  ["Placa de vídeo do PC", "O jogo roda com a força do computador onde o pendrive estiver. PCs fracos podem ter dificuldade com jogos pesados."],
  ["Programas extras", "Alguns jogos precisam de componentes como DirectX ou Visual C++. Se o PC não tiver, o jogo pode não abrir."],
  ["Avisos do antivírus", "Aplicativos sem assinatura digital podem gerar um aviso no primeiro uso. Confirme que o arquivo é o seu e permita."],
];

function Checklist() {
  const [done, setDone] = useState(() => CHECKS.map(() => false));
  const total = done.filter(Boolean).length;
  const all = total === CHECKS.length;
  return (
    <div className="rounded-2xl border border-line bg-panel p-5 sm:p-6">
      <fieldset>
        <legend className="font-display text-xl font-bold">Este jogo é bom para levar no pendrive?</legend>
        <p className="mt-1 text-sm text-soft">Marque o que for verdade para o jogo que você quer copiar.</p>
        <ul className="mt-4 space-y-1">
          {CHECKS.map((c, i) => (
            <li key={c}>
              <label className="flex min-h-12 cursor-pointer items-start gap-3 rounded-lg px-2 py-2 hover:bg-panel2">
                <input
                  type="checkbox"
                  className="mt-1 size-5 shrink-0 accent-lime"
                  checked={done[i]}
                  onChange={() => setDone((d) => d.map((v, j) => (j === i ? !v : v)))}
                />
                <span>{c}</span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      <div role="status" className="mt-4">
        {all ? (
          <p className="flex gap-2 rounded-xl border border-lime/50 bg-ink p-4 text-sm">
            <Check className="mt-0.5 size-4 shrink-0 text-lime" aria-hidden="true" />
            <span>
              <strong>Tudo certo.</strong> Esse jogo tem boas chances de rodar bem no pendrive.
            </span>
          </p>
        ) : (
          <p className="flex gap-2 rounded-xl border border-line bg-ink p-4 text-sm text-soft">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-flame" aria-hidden="true" />
            <span>
              {total} de {CHECKS.length} itens marcados. Se algum não for verdade, teste o jogo com cuidado antes de depender dele.
            </span>
          </p>
        )}
      </div>
    </div>
  );
}

const LINUX_STEPS = [
  {
    t: "Prepare o Linux",
    d: "Abra o Terminal e instale o Python com a parte gráfica. Se quiser testar também um jogo de Windows, instale o Wine.",
    code: `sudo apt install python3 python3-tk
sudo apt install wine   # opcional, só para jogos .exe`,
    note: "Em Fedora, troque por: sudo dnf install python3 python3-tkinter wine",
  },
  {
    t: "Confira o pendrive",
    d: "Para este teste de jogo nativo, qualquer formato serve. Se você for guardar o progresso de jogos de Windows (Wine), use NTFS ou ext4. Abra o pendrive no gerenciador de arquivos e veja o nome da pasta onde ele aparece, normalmente /media/seu-usuario/NOME.",
  },
  {
    t: "Coloque o app no pendrive e abra",
    d: "Copie o usb-game-hub.py para a raiz do pendrive e execute pelo Terminal.",
    code: `cd /media/$USER/NOME_DO_PENDRIVE
/usr/bin/python3 usb-game-hub.py`,
    note: "Se aparecer erro de tkinter, rode: sudo apt install python3-tk. Use o Python do sistema (/usr/bin/python3), não o do pyenv ou conda. Se o app fechar com erro, o texto fica salvo em hub_erro.log no pendrive. Depois de abrir, clique em Diagnóstico USB: ele mostra o sistema (Linux), o formato do pendrive e se o Wine foi encontrado.",
  },
  {
    t: "Baixe um jogo grátis para testar",
    d: "O SuperTux é um jogo de plataforma gratuito, feito para Linux, que roda offline. Baixe a versão AppImage no site oficial (supertux.org) e coloque o arquivo sozinho numa pasta chamada SuperTux no seu computador.",
  },
  {
    t: "Instale o jogo no pendrive",
    d: "No app, clique em + Instalar Pasta e escolha a pasta SuperTux. Selecione o arquivo AppImage como executável, mantenha o nome e responda Sim para guardar o progresso no pendrive. Na pergunta sobre -homedir, responda Não.",
  },
  {
    t: "Jogue e confira o progresso",
    d: "Selecione o jogo e clique em ▶ INICIAR JOGO. Jogue um pouco, salve e feche. Depois abra a pasta SaveData/SuperTux no pendrive: seus arquivos de progresso devem estar lá. Use Backup Save para gerar uma cópia com data e hora.",
    warn: "Se aparecer um aviso de que o pendrive não permite executar arquivos, ele foi montado sem permissão de execução. Use outro formato (ext4 ou NTFS) ou copie o jogo para o computador só para o teste.",
  },
];

function LinuxGuide() {
  return (
    <section id="linux" className="border-y border-line bg-panel/60">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
        <div className="mb-8 max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-lime">Teste no Linux</p>
          <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">Do zero ao primeiro save no pendrive</h2>
          <p className="mt-3 text-soft">
            Em cerca de 15 minutos você confirma que o app abre, instala um jogo e guarda o progresso no pendrive. Usamos um jogo gratuito para você
            testar sem risco.
          </p>
        </div>
        <ol className="grid gap-4 lg:grid-cols-2">
          {LINUX_STEPS.map((s, i) => (
            <li key={s.t} className="flex gap-4 rounded-2xl border border-line bg-panel p-5">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-lime font-display text-lg font-bold text-ink">{i + 1}</span>
              <div className="min-w-0">
                <h3 className="font-display text-lg font-bold">{s.t}</h3>
                <p className="mt-1 text-soft">{s.d}</p>
                {s.code && (
                  <pre className="mt-3 overflow-x-auto rounded-lg bg-ink p-3 font-mono text-xs leading-6 text-soft">{s.code}</pre>
                )}
                {s.note && <p className="mt-2 text-sm text-soft">{s.note}</p>}
                {s.warn && (
                  <p className="mt-3 flex gap-2 rounded-lg border border-flame/60 bg-ink p-3 text-sm">
                    <AlertTriangle className="mt-0.5 size-4 shrink-0 text-flame" aria-hidden="true" />
                    {s.warn}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-6 rounded-2xl border border-line bg-panel p-5 text-soft">
          <strong className="text-fg">Quer testar um jogo de Windows?</strong> Repita os passos 4 a 6 com um jogo portátil de Windows (pasta com .exe).
          O app abre o jogo pelo Wine e cria o perfil dele dentro de SaveData, no pendrive. A primeira abertura demora mais, porque o Wine prepara
          esse perfil.
        </p>
      </div>
    </section>
  );
}

export default function Kit() {
  return (
    <>
      <section className="grid-bg border-b border-line">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-line bg-panel px-3 py-1 font-mono text-xs text-soft">
            <Usb className="size-3.5 text-lime" aria-hidden="true" /> Kit do pendrive
          </p>
          <h1 className="max-w-3xl font-display text-4xl font-bold leading-[1.05] sm:text-5xl">
            Prepare o pendrive e jogue <span className="text-lime">offline em qualquer PC.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-soft">
            Siga o passo a passo, confira se o jogo é bom para levar e veja o que esperar do computador onde você vai jogar.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="/static/usb-game-hub.py" download className="btn-lime">
              <Download className="size-4" aria-hidden="true" /> Baixar o app
            </a>
            <Link to="/#pendrive" className="btn-line">
              Calcular o espaço
            </Link>
            <Link to="/kit#linux" className="btn-line">
              Testar no Linux
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
        <div className="mb-8 max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-lime">Passo a passo</p>
          <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">Do pendrive vazio ao primeiro jogo</h2>
        </div>
        <ol className="grid gap-4 md:grid-cols-2">
          {STEPS.map((s, i) => (
            <li key={s.t} className="flex gap-4 rounded-2xl border border-line bg-panel p-5">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-lime font-display text-lg font-bold text-ink">{i + 1}</span>
              <div>
                <h3 className="font-display text-lg font-bold">{s.t}</h3>
                <p className="mt-1 text-soft">{s.d}</p>
                {s.warn && (
                  <p className="mt-3 flex gap-2 rounded-lg border border-flame/60 bg-ink p-3 text-sm">
                    <AlertTriangle className="mt-0.5 size-4 shrink-0 text-flame" aria-hidden="true" />
                    {s.warn}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-y border-line bg-panel/60">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 md:py-20 lg:grid-cols-2">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-lime">Lista de verificação</p>
            <h2 className="mb-6 mt-2 font-display text-3xl font-bold sm:text-4xl">O jogo roda em modo portátil?</h2>
            <Checklist />
          </div>
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-lime">Outro computador</p>
            <h2 className="mb-6 mt-2 font-display text-3xl font-bold sm:text-4xl">O que o PC dos outros precisa ter</h2>
            <ul className="space-y-3">
              {TARGET.map(([t, d]) => (
                <li key={t} className="flex gap-4 rounded-2xl border border-line bg-panel p-5">
                  <Monitor className="mt-1 size-5 shrink-0 text-lime" aria-hidden="true" />
                  <div>
                    <h3 className="font-display text-lg font-bold">{t}</h3>
                    <p className="mt-1 text-soft">{d}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <LinuxGuide />

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-lime">Sem instalar nada</p>
            <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">Rodar o app em qualquer PC</h2>
            <p className="mt-3 text-soft">
              O app foi escrito em Python, então o computador precisa ter Python 3 instalado. Para não depender disso, transforme o app em um programa único
              uma só vez, no seu computador, e leve o resultado no pendrive.
            </p>
            <p className="mt-3 text-soft">O programa gerado no Windows roda em qualquer Windows sem instalar nada; o gerado no Linux roda em outros Linux. Se preferir, rode direto com Python 3 (no Linux: sudo apt install python3-tk).</p>
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold">No Prompt de Comando (ou Terminal), na pasta onde está o app:</p>
            <pre className="overflow-x-auto rounded-2xl border border-line bg-panel p-5 font-mono text-sm leading-7 text-soft">
{`pip install pyinstaller
pyinstaller --onefile --windowed usb-game-hub.py`}
            </pre>
            <p className="mt-3 text-sm text-soft">
              O arquivo pronto aparece na pasta <span className="font-mono text-fg">dist</span>. Copie-o para a raiz do pendrive.
            </p>
          </div>
        </div>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-panel p-6">
          <p className="font-display text-xl font-bold">Pronto para montar a sua biblioteca?</p>
          <Link to="/#biblioteca" className="btn-lime">
            Ir para a biblioteca
          </Link>
        </div>
      </section>
    </>
  );
}
