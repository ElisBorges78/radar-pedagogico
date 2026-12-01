// Funcionalidades RESERVADAS: só a conta de administração enxerga e abre.
// Toda funcionalidade nova entra aqui como reservada. Para liberar para a gestão,
// o dono pede e a entrada ganha `liberado: true`.
// Cada item: { id, rotulo, descricao, to, icon, Pagina, liberado }
import { lazy } from "react";
import { Archive, FileText, Presentation } from "lucide-react";

export const RECURSOS = [
  {
    id: "provas",
    rotulo: "Criar provas",
    descricao: "Monta provas AV1, AV3 e 2ª chamada a partir de apresentações e PDFs.",
    to: "/provas",
    icon: FileText,
    Pagina: lazy(() => import("../pages/Provas.jsx")),
    liberado: false,
  },
  {
    id: "slides",
    rotulo: "Criar slides",
    descricao: "Gera uma apresentação em PowerPoint (.pptx) a partir do assunto da aula.",
    to: "/slides",
    icon: Presentation,
    Pagina: lazy(() => import("../pages/Slides.jsx")),
    liberado: false,
  },
  {
    id: "semestres",
    rotulo: "Semestres e limpeza",
    descricao: "Guarda o Conselho e o PLA coletivo de cada semestre no histórico e deixa tudo limpo para o próximo. Também limpa todos os dados.",
    to: "/semestres",
    icon: Archive,
    Pagina: lazy(() => import("../pages/Semestres.jsx")),
    liberado: false,
  },
];

export const reservados = () => RECURSOS.filter((r) => !r.liberado);
export const rotaReservada = (to) => reservados().some((r) => r.to === to);
