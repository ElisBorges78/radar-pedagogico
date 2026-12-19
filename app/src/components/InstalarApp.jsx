import Download from "icon:download";
import Smartphone from "icon:smartphone";
import { useInstalar } from "../lib/instalar";

/** Botão compacto para o topo do site: só aparece quando o navegador oferece instalar. */
export function BotaoInstalar() {
  const { instalado, podeInstalar, instalar } = useInstalar();
  if (instalado || !podeInstalar) return null;
  return (
    <button type="button" className="btn btn-sm btn-light" onClick={instalar}>
      <Download className="h-4 w-4" /> <span className="hidden sm:inline">Instalar app</span>
      <span className="sm:hidden">Instalar</span>
    </button>
  );
}

/** Quadro da página inicial: instala com um clique ou explica o passo a passo do aparelho. */
export function QuadroInstalar() {
  const { instalado, podeInstalar, ios, instalar } = useInstalar();
  return (
    <section aria-labelledby="app-titulo" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="card flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-8">
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-marker">
          <Smartphone className="h-8 w-8" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="app-titulo" className="text-2xl font-extrabold sm:text-3xl">
            Leve o Gabarito no celular e no computador
          </h2>
          <p className="mt-2 max-w-2xl leading-relaxed text-ink-soft">
            Instale como um aplicativo: ele ganha um ícone, abre em tela cheia e carrega mais rápido. Seu plano continua sincronizado em todos os aparelhos pelo mesmo link.
          </p>
          {instalado && <p className="mt-3 font-bold">O app já está instalado neste aparelho.</p>}
          {!instalado && podeInstalar && (
            <button type="button" className="btn mt-4" onClick={instalar}>
              <Download className="h-5 w-5" /> Instalar o app agora
            </button>
          )}
          {!instalado && !podeInstalar && (
            <details className="mt-3" open={ios}>
              <summary className="min-h-10 cursor-pointer font-bold underline">Como instalar no meu aparelho</summary>
              <ul className="mt-2 grid gap-2 leading-relaxed">
                <li>
                  <strong>iPhone e iPad (Safari):</strong> toque em Compartilhar e escolha “Adicionar à Tela de Início”.
                </li>
                <li>
                  <strong>Android (Chrome):</strong> toque nos três pontinhos e escolha “Instalar app” ou “Adicionar à tela inicial”.
                </li>
                <li>
                  <strong>Computador (Chrome ou Edge):</strong> clique no ícone de instalar, no fim da barra de endereço, ou em Menu e depois “Instalar Gabarito”.
                </li>
              </ul>
            </details>
          )}
        </div>
      </div>
    </section>
  );
}
