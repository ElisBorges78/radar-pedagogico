import Search from "icon:search";
import GraduationCap from "icon:graduation-cap";
import Images from "icon:images";
import { botao } from "./ui.jsx";

const links = (t) => {
  const q = encodeURIComponent(t.trim());
  return [
    { rotulo: "Pesquisar no Google", href: `https://www.google.com/search?q=${q}`, Icone: Search },
    { rotulo: "Google Acadêmico", href: `https://scholar.google.com.br/scholar?hl=pt-BR&q=${q}`, Icone: GraduationCap },
    { rotulo: "Imagens no Google", href: `https://www.google.com/search?tbm=isch&q=${q}`, Icone: Images },
  ];
};

// Atalhos para pesquisar o assunto no Google e no Google Acadêmico (abrem em outra aba, já com o assunto).
export default function PesquisaGoogle({ termo, className = "" }) {
  const ok = String(termo || "").trim().length >= 2;
  return (
    <div className={className}>
      <p className="mb-2 text-sm font-semibold">Pesquisar no Google e no Google Acadêmico</p>
      <div className="flex flex-wrap gap-2">
        {links(termo || "").map(({ rotulo, href, Icone }) =>
          ok ? (
            <a key={rotulo} href={href} target="_blank" rel="noopener noreferrer" className={botao("claro")}>
              <Icone className="size-5" aria-hidden="true" /> {rotulo}<span className="sr-only"> (abre em outra aba)</span>
            </a>
          ) : (
            <button key={rotulo} type="button" disabled className={botao("claro")}><Icone className="size-5" aria-hidden="true" /> {rotulo}</button>
          ),
        )}
      </div>
      <p className="mt-2 text-sm text-muted">{ok ? "Abre em outra aba. Copie o trecho que interessar e cole na caixa de texto da aula; as imagens você envia pelo botão de imagem." : "Escreva o assunto para liberar a pesquisa."}</p>
    </div>
  );
}
