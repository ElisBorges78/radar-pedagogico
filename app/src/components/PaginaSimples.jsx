import { useState } from "react";

const CONTEUDOS = {
  recredenciamento: {
    titulo: "Recredenciamento",
    emoji: "🪪",
    cor: "#0d5c52",
    descricao: "Gerencie o processo de recredenciamento dos servidores da unidade.",
    campos: [
      { label: "Nome do Servidor", tipo: "text", placeholder: "Nome completo" },
      { label: "Matrícula", tipo: "text", placeholder: "Nº de matrícula" },
      { label: "Cargo", tipo: "select", opcoes: ["Professor", "Coordenador", "Diretor", "Secretaria", "Administrativo"] },
      { label: "Data de Solicitação", tipo: "date" },
      { label: "Observações", tipo: "textarea", placeholder: "Informações adicionais..." },
    ],
  },
  "carga-horaria": {
    titulo: "Carga Horária de Aulas",
    emoji: "🕐",
    cor: "#1d4ed8",
    descricao: "Consulte e registre a carga horária semanal de aulas por professor e turma.",
    campos: [
      { label: "Professor", tipo: "text", placeholder: "Nome do professor" },
      { label: "Disciplina", tipo: "text", placeholder: "Nome da disciplina" },
      { label: "Turma", tipo: "select", opcoes: ["100","101","102","103","200","203","204","205","300","301","302","303"] },
      { label: "Aulas por Semana", tipo: "number", placeholder: "Ex: 4" },
      { label: "Período", tipo: "select", opcoes: ["1º Período","2º Período","3º Período","4º Período"] },
    ],
  },
  estudantes: {
    titulo: "Estudantes Matriculados",
    emoji: "👥",
    cor: "#7c3aed",
    descricao: "Consulte a relação de estudantes matriculados por turma.",
    campos: [
      { label: "Turma", tipo: "select", opcoes: ["100","101","102","103","200","203","204","205","300","301","302","303"] },
      { label: "Período", tipo: "select", opcoes: ["1º Período","2º Período","3º Período","4º Período"] },
      { label: "Nome do Aluno (busca)", tipo: "text", placeholder: "Buscar por nome..." },
    ],
  },
  apostilas: {
    titulo: "Apostilas",
    emoji: "📚",
    cor: "#b45309",
    descricao: "Acesse e faça o download das apostilas disponíveis para cada disciplina.",
    campos: [
      { label: "Disciplina", tipo: "text", placeholder: "Nome da disciplina" },
      { label: "Turma", tipo: "select", opcoes: ["100","101","102","103","200","203","204","205","300","301","302","303"] },
      { label: "Período", tipo: "select", opcoes: ["1º Período","2º Período","3º Período","4º Período"] },
    ],
  },
  emprestimos: {
    titulo: "Meus Empréstimos",
    emoji: "📋",
    cor: "#0e7490",
    descricao: "Registre e acompanhe empréstimos de materiais e equipamentos da unidade.",
    campos: [
      { label: "Item Emprestado", tipo: "text", placeholder: "Ex: Projetor, Notebook..." },
      { label: "Servidor Responsável", tipo: "text", placeholder: "Nome completo" },
      { label: "Data de Retirada", tipo: "date" },
      { label: "Previsão de Devolução", tipo: "date" },
      { label: "Observações", tipo: "textarea", placeholder: "Estado do item, sala, etc." },
    ],
  },
  "meus-dados": {
    titulo: "Atualizar Meus Dados",
    emoji: "✏️",
    cor: "#0d5c52",
    descricao: "Atualize suas informações cadastrais na intranet.",
    campos: [
      { label: "Nome Completo", tipo: "text", placeholder: "Seu nome" },
      { label: "E-mail", tipo: "email", placeholder: "seu@email.com" },
      { label: "Telefone", tipo: "text", placeholder: "(98) 99999-9999" },
      { label: "Cargo", tipo: "select", opcoes: ["Professor", "Coordenador", "Diretor", "Secretaria", "Administrativo"] },
      { label: "Nova Senha", tipo: "password", placeholder: "Deixe em branco para não alterar" },
    ],
  },
  ajuda: {
    titulo: "Ajuda e Suporte",
    emoji: "❓",
    cor: "#374151",
    descricao: "Tutoriais e orientações para uso da Intranet IEMA.",
    campos: [],
    tutoriais: [
      { titulo: "Como lançar frequência", desc: "Passo a passo para registrar a frequência dos alunos no sistema." },
      { titulo: "Como lançar notas", desc: "Orientações para registrar avaliações e notas por período." },
      { titulo: "Como gerar o Diário de Classe em PDF", desc: "Gere e imprima o diário oficial da sua turma." },
      { titulo: "Como abrir um chamado de TI", desc: "Solicite suporte técnico para problemas na unidade." },
      { titulo: "Como preencher um Instrumental", desc: "Crie e aplique instrumentais avaliativos pelo portal." },
      { titulo: "Como acessar o Ibutumy", desc: "Acesse o sistema oficial diretamente pela intranet." },
    ],
  },
  relatorio: {
    titulo: "Relatório Técnico Mensal",
    emoji: "📊",
    cor: "#1d4ed8",
    descricao: "Preencha o relatório técnico mensal da unidade escolar.",
    campos: [
      { label: "Mês de Referência", tipo: "month" },
      { label: "Responsável pelo Relatório", tipo: "text", placeholder: "Nome do responsável" },
      { label: "Total de Aulas Ministradas", tipo: "number", placeholder: "0" },
      { label: "Total de Alunos Presentes (média)", tipo: "number", placeholder: "0" },
      { label: "Ocorrências do Mês", tipo: "textarea", placeholder: "Descreva ocorrências relevantes..." },
      { label: "Ações Pedagógicas Realizadas", tipo: "textarea", placeholder: "Liste as ações realizadas..." },
      { label: "Observações Gerais", tipo: "textarea", placeholder: "Informações complementares..." },
    ],
  },
  turmas: {
    titulo: "Turmas",
    emoji: "🏫",
    cor: "#0d5c52",
    descricao: "Gerencie as turmas da unidade escolar.",
    campos: [
      { label: "Código da Turma", tipo: "text", placeholder: "Ex: 100" },
      { label: "Série/Ano", tipo: "select", opcoes: ["1º Ano", "2º Ano", "3º Ano"] },
      { label: "Turno", tipo: "select", opcoes: ["Manhã", "Tarde", "Noite", "Integral"] },
      { label: "Capacidade", tipo: "number", placeholder: "Nº de vagas" },
      { label: "Professor Responsável", tipo: "text", placeholder: "Nome do professor" },
    ],
  },
  eventos: {
    titulo: "Eventos da Unidade",
    emoji: "🗓️",
    cor: "#7c3aed",
    descricao: "Registre e acompanhe os eventos da unidade escolar.",
    campos: [
      { label: "Nome do Evento", tipo: "text", placeholder: "Ex: Feira de Ciências" },
      { label: "Data", tipo: "date" },
      { label: "Horário", tipo: "time" },
      { label: "Local", tipo: "text", placeholder: "Sala, auditório, quadra..." },
      { label: "Público-alvo", tipo: "select", opcoes: ["Todos", "Alunos", "Professores", "Pais e Responsáveis", "Administrativo"] },
      { label: "Descrição", tipo: "textarea", placeholder: "Detalhes do evento..." },
    ],
  },
  horarios: {
    titulo: "Horários",
    emoji: "🕐",
    cor: "#0e7490",
    descricao: "Visualize e cadastre os horários de aulas da unidade.",
    campos: [
      { label: "Turma", tipo: "select", opcoes: ["100","101","102","103","200","203","204","205","300","301","302","303"] },
      { label: "Dia da Semana", tipo: "select", opcoes: ["Segunda-feira","Terça-feira","Quarta-feira","Quinta-feira","Sexta-feira"] },
      { label: "Horário de Início", tipo: "time" },
      { label: "Horário de Término", tipo: "time" },
      { label: "Disciplina", tipo: "text", placeholder: "Nome da disciplina" },
      { label: "Professor", tipo: "text", placeholder: "Nome do professor" },
    ],
  },
  "alterar-senha": {
    titulo: "Alterar Senha",
    emoji: "🔒",
    cor: "#374151",
    descricao: "Altere sua senha de acesso à Intranet IEMA.",
    campos: [
      { label: "Senha Atual", tipo: "password", placeholder: "Sua senha atual" },
      { label: "Nova Senha", tipo: "password", placeholder: "Nova senha" },
      { label: "Confirmar Nova Senha", tipo: "password", placeholder: "Repita a nova senha" },
    ],
  },
  manuais: {
    titulo: "Manuais e Documentação",
    emoji: "📖",
    cor: "#b45309",
    descricao: "Acesse os manuais e documentos oficiais da unidade.",
    campos: [],
    tutoriais: [
      { titulo: "Manual do Diário de Classe", desc: "Orientações oficiais para preenchimento do diário." },
      { titulo: "Manual do Ibutumy", desc: "Guia completo do sistema acadêmico oficial." },
      { titulo: "Regimento Escolar", desc: "Normas e regras da unidade escolar." },
      { titulo: "Calendário Escolar 2026", desc: "Datas e eventos do ano letivo." },
      { titulo: "Manual de Avaliação", desc: "Critérios e orientações para avaliação dos alunos." },
      { titulo: "Plano Pedagógico", desc: "Planejamento pedagógico da unidade para o ano letivo." },
    ],
  },
  "bolsa-formacao": {
    titulo: "Bolsa Formação",
    emoji: "💰",
    cor: "#0d5c52",
    descricao: "Consulte e gerencie informações sobre a Bolsa Formação dos servidores.",
    campos: [
      { label: "Nome do Servidor", tipo: "text", placeholder: "Nome completo" },
      { label: "Matrícula", tipo: "text", placeholder: "Nº de matrícula" },
      { label: "Mês de Referência", tipo: "month" },
      { label: "Carga Horária Cumprida", tipo: "number", placeholder: "Total de horas" },
      { label: "Observações", tipo: "textarea", placeholder: "Informações adicionais..." },
    ],
  },
  "folha-frequencia": {
    titulo: "Folha Individual de Frequência",
    emoji: "📋",
    cor: "#1d4ed8",
    descricao: "Gere e consulte a folha individual de frequência dos servidores.",
    campos: [
      { label: "Nome do Servidor", tipo: "text", placeholder: "Nome completo" },
      { label: "Cargo", tipo: "select", opcoes: ["Professor", "Coordenador", "Diretor", "Secretaria", "Administrativo"] },
      { label: "Mês de Referência", tipo: "month" },
      { label: "Total de Dias Trabalhados", tipo: "number", placeholder: "0" },
      { label: "Total de Faltas", tipo: "number", placeholder: "0" },
      { label: "Observações", tipo: "textarea", placeholder: "Justificativas ou observações..." },
    ],
  },
};

export default function PaginaSimples({ id }) {
  const conteudo = CONTEUDOS[id] || {
    titulo: "Em breve",
    emoji: "🔧",
    cor: "#374151",
    descricao: "Esta seção está em desenvolvimento e estará disponível em breve.",
    campos: [],
  };

  const [form, setForm] = useState({});
  const [salvo, setSalvo] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSalvo(true);
    setTimeout(() => setSalvo(false), 3000);
  };

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto">
      {/* Cabeçalho */}
      <div className="flex items-center gap-4 mb-6">
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-sm shrink-0"
          style={{ background: conteudo.cor + "18", border: `2px solid ${conteudo.cor}30` }}
        >
          {conteudo.emoji}
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-800">{conteudo.titulo}</h1>
          <p className="text-sm text-gray-500 mt-0.5">{conteudo.descricao}</p>
        </div>
      </div>

      {/* Tutoriais (para páginas de ajuda/manuais) */}
      {conteudo.tutoriais && (
        <div className="grid gap-3 sm:grid-cols-2">
          {conteudo.tutoriais.map((t, i) => (
            <div
              key={i}
              className="bg-white border border-gray-200 rounded-xl p-4 hover:border-[#1a7a6e] hover:shadow-sm transition-all cursor-pointer group"
            >
              <p className="text-sm font-semibold text-gray-800 group-hover:text-[#1a7a6e] transition-colors">{t.titulo}</p>
              <p className="text-xs text-gray-500 mt-1">{t.desc}</p>
              <span className="inline-block mt-2 text-xs text-[#1a7a6e] font-medium">Ver guia →</span>
            </div>
          ))}
        </div>
      )}

      {/* Formulário */}
      {conteudo.campos.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          {salvo && (
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-700 font-medium flex items-center gap-2">
              <span>✓</span> Informações salvas com sucesso!
            </div>
          )}
          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
            {conteudo.campos.map((campo, i) => (
              <div key={i} className={campo.tipo === "textarea" ? "sm:col-span-2" : ""}>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">{campo.label}</label>
                {campo.tipo === "select" ? (
                  <select
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#1a7a6e]/40 focus:border-[#1a7a6e] bg-white"
                    value={form[campo.label] || ""}
                    onChange={e => setForm(f => ({ ...f, [campo.label]: e.target.value }))}
                  >
                    <option value="">Selecione...</option>
                    {campo.opcoes.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                ) : campo.tipo === "textarea" ? (
                  <textarea
                    rows={3}
                    placeholder={campo.placeholder}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#1a7a6e]/40 focus:border-[#1a7a6e] resize-none"
                    value={form[campo.label] || ""}
                    onChange={e => setForm(f => ({ ...f, [campo.label]: e.target.value }))}
                  />
                ) : (
                  <input
                    type={campo.tipo}
                    placeholder={campo.placeholder}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#1a7a6e]/40 focus:border-[#1a7a6e]"
                    value={form[campo.label] || ""}
                    onChange={e => setForm(f => ({ ...f, [campo.label]: e.target.value }))}
                  />
                )}
              </div>
            ))}
            <div className="sm:col-span-2 flex justify-end pt-2">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2"
                style={{ background: conteudo.cor, focusRingColor: conteudo.cor }}
              >
                Salvar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Mensagem de em breve */}
      {conteudo.campos.length === 0 && !conteudo.tutoriais && (
        <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center shadow-sm">
          <p className="text-4xl mb-3">{conteudo.emoji}</p>
          <p className="text-gray-500 text-sm">Esta seção estará disponível em breve.</p>
        </div>
      )}
    </div>
  );
}
