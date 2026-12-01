# Radar Pedagógico — como funciona

- Idioma da interface: português (pt-BR). Sem dados de demonstração; o site começa vazio.
- Turmas oficiais (`src/lib/domain.js`, `TURMAS`): 100, 101, 102, 103 (1ª série: Robótica + IA) e 200, 203, 204, 205 (2ª série: só IA).
- Dados: duas coleções liberadas para visitantes — `alunos` (turma, nome, chave, dados JSON `{componente:{notas|freq|faltas:{periodo:valor}}}`) e `criterios` (um registro, JSON com média, recuperação, frequência mínima, períodos, aulas por período).
- `src/lib/store.jsx`: contexto com alunos/critérios; unifica cadastros repetidos (mesma turma + mesmo nome em qualquer ordem) ao carregar; `importarBlocos` grava em lotes de 5.
- `src/lib/domain.js`: projeções (aprovado/recuperação/reprovado/risco mesmo com notas faltando), frequência (reprovado por falta/crítica/atenção/regular), alertas, ranking, levantamento dos diários.
- `src/lib/pdfParse.js`: leitura de PDFs 100% no navegador (pdfjs-dist), detecta turma, componente, tipo (notas/frequência) e período; vários PDFs de uma vez, cada bloco vai para a turma certa. O usuário confere antes de importar.
- `src/lib/relatorio.js`: PDF da turma (jspdf + autotable) com tabela-resumo e gráficos de evolução desenhados por aluno. Texto sem acentos (fonte padrão do PDF).
- Páginas: Overview (alertas), Importar, Alunos, AlunoPainel (gráficos Recharts), Destaques, Levantamento, Criterios.

## Formato dos PDFs reais (IEMA)
- Relatório de frequência: colunas por período (PRESENÇA T/%, FALTA T/%), linhas "205 - NOME". Usa-se o % de presença por período.
- Relatório de avaliação: AV1/AV2/AV3/MÉDIA por período; usa-se a MÉDIA de cada período. Zeros são mantidos como nota 0.
- `pdfParse.js` lê essas tabelas por posição das colunas (`blocoDeTabelas`); períodos sem dados são ignorados. Outros formatos caem na leitura por linhas.

## Navegação e orientação
- Menu lateral agrupado (Começar / Acompanhar / Conferir e ajustar), cada item com uma frase de apoio e contador de alertas urgentes na Visão geral.
- `components/ProximoPasso.jsx`: sugere sozinho o próximo passo (importar, completar PDF que falta, ver urgentes, levantamento); aparece na Visão geral e no menu lateral.
- `Legenda` (ui.jsx): explica cada situação; usada na Visão geral e em Alunos.
- Alunos: turma e situação escolhidas por botões (chips), mais busca por nome.
- Levantamento: botões "Ver como apresentação" e "Imprimir" (`components/ApresentacaoLevantamento.jsx`): slides em tela cheia (capa, andamento por turma, um slide por turma, pendências, casos urgentes), setas do teclado, Esc fecha; impressão A4 paisagem, um slide por página (CSS de impressão em index.css, classe `apresentando` no body). Destaque verde quando o levantamento chega a 100%.
- Visão geral (painel principal): saudação com data, próximo passo, 4 números clicáveis (levam a Alunos já filtrado via ?situacao= e ?turma=), barra de situação de todos os alunos, cartões das 8 turmas clicáveis, painel de alertas (urgente/atenção, filtro por turma, cada alerta abre o aluno), atalhos e legenda. Estado vazio com 3 passos. `ehUrgente`/`ehAtencao` ficam em domain.js.
- Visão geral também traz o gráfico de barras `ComparativoTurmas` (média das notas ou frequência por turma e componente, linha do mínimo, tabela alternativa).
- Insights: `lib/insights.js` gera leituras automáticas (nota boa com risco por falta, quedas/subidas de nota, melhor/pior turma, Robótica x IA, período com menos presença, recuperação, aprovação garantida, dados faltando). Exibidas por `components/Insights.jsx` na Visão geral e em um slide da apresentação.
- Importação de PDF: encerrar a leitura com `tarefa.destroy()` (loadingTask), nunca `doc.destroy()` (não existe no pdfjs 6).
- Instalável como aplicativo: public/manifest.webmanifest + public/sw.js (sem cache, só habilita a instalação) registrado em main.jsx só em produção; botão `InstalarApp` no menu lateral. Ícone em /static/gen_icone-radar-app-04aca1.jpg.
- Componentes que começaram no meio do ano: `inicioDe(turma, comp, c)` / `resolverInicios(alunos, c)` (domain.js). A store entrega `criterios` já com `inicioTurma` (automático: se os dados só começam no 3º período ou depois, esse é o início; ou valor escolhido em Critérios, guardado em `inicio[serie][comp]`) e `criteriosBase` (o que está salvo). Períodos antes do início: notas/frequência ignoradas, projeção usa só os períodos ativos (`P`), levantamento marca "fora" (não conta como pendência nem no %), gráficos e lançamento começam no período inicial. Criterios.jsx edita com `criteriosBase`.

## Login, gráficos e outros componentes
- Login: `lib/auth.jsx` (AuthProvider/useAuth) + `pages/Login.jsx`. App.jsx só monta `RadarProvider` e as rotas depois de entrar (os dados exigem login). Contas na coleção auth `acessos`; "usuário" vira e-mail `usuario@radar.app` (`paraEmail`). Conta inicial: `coordenacao`. `pages/Acessos.jsx`: trocar a própria senha e criar novos acessos (não há listagem de contas). Menu tem "Sair".
- Gráficos: `pages/Graficos.jsx` (/graficos, parâmetros visao=turma|curso, turma, curso, metrica=notas|freq). "Curso" = componente curricular. Top 10 por média/frequência, média por turma, situação dos alunos (empilhado), tabela alternativa em cada gráfico.
- Outros componentes: `pages/Componentes.jsx` (/componentes) usa `components/Importador.jsx` com `outros` (campo "Nome do componente" no lugar do seletor). Componentes novos ficam em `criterios.extras = [{key:"x-nome", nome, curto, cor, turmas:[]}]`; `registrarExtras` (domain.js, chamado pela store) injeta em COMPONENTES e nas turmas, então alertas, projeção, Destaques, Levantamento, Comparativo, Gráficos e Critérios (aulas por período, início) funcionam igual. Sempre use `listaComponentes()`/`componentesDaTurma()`, nunca listas fixas ["robotica","ia"]. Remover um extra só tira da lista (notas continuam guardadas).
- Peso: pdfjs e jspdf são carregados sob demanda (import dinâmico) para o site abrir mais leve.

## Conselho de Classe
- `pages/Conselho.jsx` (/conselho) + `lib/conselho.js`, no modelo do instrumental "Relatório do Conselho de Classe": um quadro por turma (curso, tutores, abaixo da média, abaixo da frequência, componentes com baixa frequência/menor rendimento, nº de alunos < média em Língua Portuguesa e Matemática, % rendimento, frequência média, % aprovados, intervenções), resumo por série (tabela + destaques) e panorama geral.
- Números do período escolhido (padrão: último com dados), só dos componentes que já começaram. Rendimento = % de alunos com média do período ≥ média; aprovados = % das notas (aluno × componente) ≥ média. LP/Matemática achados pelo nome do componente (Outros componentes).
- Curso/tutores padrão em `CONSELHO_PADRAO`; edição por turma (curso, tutores, intervenções, observações) grava em `criterios.conselho[turma]`.
- Imprimir: botão usa window.print; CSS de impressão em index.css (`.layout-raiz`, `.nao-imprimir`), um quadro por página (A4 paisagem). Só as 8 turmas oficiais (sem 3ª série).

## Acompanhamento por área
- `pages/Areas.jsx` (/areas) + `lib/areas.js`, no modelo do "Instrumental de Acompanhamento por Área" (8 itens: área/coordenação/professores; quantitativo abaixo da média por série × componente; causas por série; estudantes prioritários; intervenções; avaliação do período anterior; encaminhamentos à gestão; observações).
- Áreas fixas em `AREAS` (componentes editáveis, texto separado por vírgula). Quantitativo: valor digitado ou, se o componente existe no sistema (achaComponente por nome), contagem automática de notas do período < média. Sugestão de prioritários: risco de reprovação/frequência crítica nos componentes da área.
- Grava em `criterios.areas[areaId] = { info, periodos: { [p]: dados } }`. Modos "Preencher" e "Ver relatório" (imprimível; `.nao-imprimir`).

## Gestão pedagógica
- `pages/Gestao.jsx` (/gestao) + `lib/gestao.js`: lê `criterios.areas` (preenchido em /areas) e reúne encaminhamentos à gestão, intervenções por bimestre, avaliações do período anterior e estudantes prioritários de todas as áreas; filtros por bimestre e área; imprimível.
- Andamento (Pendente / Em andamento / Resolvido) de encaminhamentos e intervenções grava em `criterios.gestaoStatus[chave]` (chave = área|período|tipo|início do texto; se o texto for reescrito, volta a Pendente).

## Envio de arquivos nas abas de acompanhamento
- `components/EnviarDados.jsx` (painel recolhível, escolhe "Outro componente" ou "Robótica/IA") envolve `Importador` em modo `compacto` (sem cabeçalho nem passos, resultado sem links). Usado em Conselho, Áreas e Gestão: grava nos mesmos alunos da aba Importar, então todos os indicadores recalculam sozinhos (useRadar().alunos).
- Gestão traz "Indicadores dos arquivos enviados" (calcularTurma/resumoSerie de conselho.js; bimestre = filtro ou último com dados). Só PDF do diário é lido; planilhas não.

## Apresentação do Conselho (/apresentacao-conselho)
- `pages/ApresentacaoConselhoPagina.jsx` (escolhe bimestre, resumo do conteúdo) abre `components/ApresentacaoConselho.jsx` em tela cheia/impressão (mesmo molde de ApresentacaoLevantamento; usa body.apresentando).
- `montarDados()` reúne: calcularTurma/resumoSerie (conselho.js), configDaTurma (tutores, intervenções), áreas salvas (areas.js: areaPreenchida, valorAbaixo) e consolidar() de gestao.js com gestaoStatus. Slides: capa, panorama, séries, turmas, tutores, intervenções, áreas, prioritários/intervenções por área, gestão (intervenções, avaliação, encaminhamentos), fecho.

## Perfis de acesso
- Contas na coleção `acessos` com campos `perfil` (gestor | coordenador | tutor; vazio = gestor) e `areas` (lista de ids de AREAS).
- Gestor: acesso total, cria/edita/remove acessos e redefine senhas (rota `/api/radar/redefinir-senha` em `pb_hooks/acessos.pb.js`).
- Coordenador/tutor: App.jsx só registra `/areas` e `/acessos`; Layout filtra o menu; Areas.jsx lista só as áreas permitidas e esconde o envio de arquivos.
- Servidor: o hook em `pb_hooks/acessos.pb.js` recusa gravações de `criterios` fora das áreas permitidas; regras da coleção `alunos` só deixam gestor gravar.
- Helpers em `src/lib/auth.jsx`: PERFIS, perfilDe, areasDe, nomePerfil; o contexto expõe `perfil`, `ehGestor`, `areasPermitidas`.
- Conta de gestão criada: usuário `gestao` (suffix @radar.app).

## Administração (conta reservada)
- Perfil `administrador` (conta `admin`, @radar.app). Tem acesso total + página `/administracao` (src/pages/Administracao.jsx): visão geral, cópia de segurança (JSON sem senhas), restaurar critérios, apagar turmas, funcionalidades reservadas, criar/listar todos os acessos.
- A gestão não vê nem cria/edita/remove/redefine senha de contas administrador: regras da coleção `acessos` + checagem em `pb_hooks/acessos.pb.js`. O perfil não aparece em PERFIS (seletor).
- `ehGestor` é verdadeiro também para o administrador; `ehAdmin` só para ele. Rota só para `ehAdmin`; não há item no menu: a entrada é o escudo discreto no canto inferior da tela de login (modo "Entrada reservada", recusa quem não é administrador e leva a `/administracao`) e, já logado, um escudo pequeno acima do botão Sair.
- REGRA PARA NOVAS FUNCIONALIDADES: toda funcionalidade nova entra em `src/lib/recursos.js` (RECURSOS: id, rotulo, descricao, to, icon, Pagina, liberado:false). Layout/App só mostram a admin até `liberado: true` (aí aparece para gestores, em "Novidades"). Coordenadores e tutores nunca veem recursos novos. Só liberar quando o dono pedir.

## Criar provas (reservada à administração)
- Página `/provas` (src/pages/Provas.jsx), registrada em src/lib/recursos.js com `liberado: false` (carregada sob demanda).
- Fluxo: tipo (AV1 = 8 objetivas A–E + 2 discursivas; AV3 = 10 objetivas A–E; 2ª chamada = 5 discursivas) → conteúdo (.pptx, PDF ou texto colado; assuntos marcáveis) → cabeçalho → gerar → revisar/editar/trocar questão → baixar prova e gabarito em PDF e Word.
- Imagens da prova: leitorConteudo só sugere figuras colocadas no slide (ignora fundo, imagem de slide inteiro e recoloridas; aplica o recorte); provaImagem.avaliarImagem descarta escuras/chapadas. 
- src/lib/leitorConteudo.js: lê .pptx (zip + texto dos slides e notas, sem bibliotecas) e PDFs de conteúdo. src/lib/provas.js: TIPOS, FORMATO (PADRÃO ÚNICO de formatação usado por PDF e Word — é aqui que o modelo oficial do dono entra), análise do conteúdo e geração de questões por regras (lacunas + discursivas por modelos), sem serviço externo. src/lib/provaExport.js: PDF (jsPDF) e Word (.docx em HTML).
- Formato OFICIAL (modelos "Provas AV1 2ª série" e "AV1 Adaptada 1ª série"): brasão SEDUC/IEMA (src/assets/logo-prova.png), caixa com UNIDADE PLENA/CURSO/PROFESSOR/ESTUDANTE/TURMA/DATA + caixa NOTA/ASS, caixa de 7 instruções (INSTRUCOES_PADRAO), título "AV1 DE <COMPONENTE>" + "AVALIAÇÃO DO <período> / <série>", questões em duas colunas "Questão 01 – (1,0 ponto)" com alternativas (A)–(E). Tudo em provas.js (tituloDaProva, rotuloPontos, FORMATO) e provaExport.js (PDF jsPDF em 2 colunas; Word via HTML .docx). Gabarito sai em uma coluna.
- Prova adaptada = opção ao lado do tipo: mesma prova, com uma imagem por questão. Imagens vêm dos slides do .pptx (leitorConteudo.js: imagensDoSlide, ignora < 6 KB) ou são enviadas pelo professor por questão (src/lib/provaImagem.js reduz e converte). PDFs de conteúdo não têm imagens: o professor envia. Negrito/itálico nos textos: **x** e *x*.
- Provas não são salvas (rascunho só na tela).

- Saída ÚNICA em Word (.docx de verdade, montado em src/lib/provaExport.js: seção do topo em 1 coluna + seção contínua em 2 colunas com linha separadora, como o modelo; sem PDF): texto justificado, entrelinha 110% (medida do modelo .docx: Times 12, margens 1,5 cm topo/base e 1,75 cm laterais, 3,6 pt entre alternativas; o "1,5 cm" do professor eram as margens). Prova comum = cabeçalho em 1 coluna + questões em 2 colunas (seções do Word); gabarito e adaptada = 1 coluna. Cada questão tem `contexto` (pequeno texto, vem de outra frase do mesmo assunto, nunca da que contém a resposta) + pergunta (`enunciado`).
- Adaptada = mesmo layout, mesmas questões e mesmo texto da comum (duas colunas, Times 12); só acrescenta uma imagem (até ~298×245 px, largura da coluna, proporção mantida; larguraImagem em provaExport.js) entre a pergunta e as alternativas. Nada de caixas, letra grande ou contexto encurtado.
- Questões objetivas no estilo do modelo (provas.js): contexto (frase do mesmo assunto que não é resposta de outra questão) + pergunta no mesmo parágrafo + 5 alternativas em frase completa. Definições "X é/são Y" viram "O que são X de acordo com o material apresentado?"; frases com % viram questão de valor (alternativas numéricas em ordem crescente); demais viram "qual alternativa está de acordo com…". Erradas: respostas de outros assuntos + DISTRATORES (fora do assunto, tirados do modelo). Discursivas: 17 linhas.
- ATUALIZAÇÃO: a prova adaptada não é mais uma opção do passo 1. A aula é a mesma para estudantes com e sem TDAH, então comum e adaptada saem das MESMAS questões na tela de revisão; três botões: prova comum, prova adaptada e gabarito (arquivos separados). Imagens por questão ficam em q.imagem e só aparecem na adaptada.

- Download: Provas.jsx prepara os 3 arquivos (comum, adaptada, gabarito) num efeito com 500 ms de atraso (baixarWord com baixar:false) e os botões são <a href=blob download>. Clique programático após await era bloqueado na prévia.

## Criar slides (reservada à administração)
- Página `/slides` (src/pages/Slides.jsx), registrada em src/lib/recursos.js com `liberado: false`.
- Fluxo: assunto (+ disciplina, professor, turma) → quantidade EXATA de slides escolhida pelo professor (6 a 40, padrão 12; slides.js: MIN_SLIDES/MAX_SLIDES) e cores (3 estilos em slides.js: ESTILOS) → material opcional (tópicos um por linha, texto colado, .pptx/PDF lidos por leitorConteudo.js) → "Criar slides" → revisão (título, pontos, ordem, excluir, inserir, imagem por slide) → baixar .pptx.
- src/lib/slides.js: montarSlides monta capa, agenda, conteúdo (+ "ideia-chave"), atividade, resumo e encerramento. Fontes de conteúdo, em ordem: texto/arquivos do professor (frases viram pontos, no máximo 5 por slide) → tópicos digitados → banco pronto em src/lib/slidesBanco.js (Robótica e IA; chaves por palavra, sem acento) → estrutura "Complete aqui" com aviso. Assunto fora do banco NÃO é inventado.
- src/lib/slidesExport.js: baixarPptx grava o .pptx de verdade (16:9, texto editável, número do slide, alt nas imagens) reutilizando empacotar/esc de provaExport.js. Sem bibliotecas novas. Arquivo gerado em segundo plano a cada mudança (mesmo padrão de Provas.jsx).
- Quantidade: capa+agenda+atividade+resumo+encerramento são 5 fixos; as vagas restantes recebem tópicos. Se sobrar vaga: slides "Ideia-chave", depois tópicos longos divididos em dois, por fim slides em branco "a completar" (com aviso). Se faltar vaga, corta e avisa.
- Apresentação: src/components/Apresentacao.jsx (overlay em tela cheia, setas/espaço/PageUp/PageDown/Home/End/Esc, F alterna tela cheia, toque, barra some após 3 s parado) usando src/components/SlideView.jsx, que desenha o slide num palco de 1280×720 com as MESMAS medidas do .pptx (slidesExport.js) — se mudar o layout de um, mude o outro. A prévia em cada cartão de revisão usa o mesmo SlideView.
- Layout dos slides de conteúdo (slides.js: layoutConteudo, geometriaCartoes, partirTermo — usados igualmente por SlideView e slidesExport): cartões numerados (2–4 pontos curtos, em slides de índice par), lista com marcadores (índice ímpar ou muitos pontos) e texto+imagem. "Termo: explicação" põe o termo em negrito. O .pptx tem transição suave e texto editável. Revisão tem botões Apresentar e Baixar PowerPoint no topo e no fim.
- Imagens dos slides: cada tópico do banco tem uma ilustração em /static (mapa ARTES em slides.js); figuras do PPTX/PDF enviado vão para o slide da sua seção (campo fonte). Slides.jsx carrega tudo em segundo plano após "Criar" (colocarImagens) e o professor pode tirar, trocar ou acrescentar.
- Slides não são salvos (rascunho só na tela).

- Busca de imagens na internet (src/lib/buscaImagem.js + components/BuscaImagem.jsx): Wikipédia (pt/en) e Wikimedia Commons via API aberta com CORS, sem chave. imagemAutomatica escolhe a melhor opção (avaliarImagem) sem repetir; consultasDoTopico limpa o título. Slides: slides de conteúdo sem ilustração do banco/figura do material recebem imagem da internet; Provas: questões sem figura do material recebem imagem do assunto. Em ambos há botão "Buscar na internet" por slide/questão. A imagem leva .credito, impresso em letra pequena no slide e na prova adaptada.

- Texto do assunto da internet (buscarTextoAssunto, Wikipédia pt): Slides pesquisa sozinho sempre que não há material do professor (assunto e cada tópico digitado); o banco de Robótica/IA só entra se a busca não achar nada (aviso pede revisão); Provas tem o campo "Busque o assunto na internet", que entra como arquivo com trechos marcáveis. Qualquer matéria.

- Google e Google Acadêmico: não há busca embutida (exigiria chave de acesso e o Google bloqueia leitura automática). components/PesquisaGoogle.jsx dá atalhos que abrem a pesquisa pronta em outra aba (Slides passo 1, Provas conteúdo); BuscaImagem tem link para Google Imagens. O texto continua vindo da Wikipédia automaticamente.

- Slides com material do professor: usa só o material; a caixa "Acrescentar uma pesquisa da internet ao meu material" (estado agregar) junta texto da Wikipédia depois dele (até 6 trechos do assunto, ou cada tópico digitado).

- PDF de livro em Slides: lerPdfConteudo detecta livro (≥8 páginas e >1500 caracteres/página), tira cabeçalho/rodapé, junta parágrafos, separa por títulos (letra maior) e divide trechos longos (secoesDeLivro, com pg1/pg2). Slides.jsx mostra campos "Da página/Até a página" e escolherDoLivro (slides.js) fica com o intervalo e os trechos que mais citam assunto/tópicos; avisa as páginas usadas. Livro escaneado (só imagem) é recusado com orientação. Imagens do livro não são extraídas: entram as automáticas da internet.

- Livros (ajuste após teste com coletânea de artigos): secoesDeLivro descarta o que vem antes do 1º "CAPÍTULO N", sumário, referências, afiliações (fonte menor) e nomes de autores; títulos = letra grande, linha curta isolada ou capítulo ("Capítulo N: Título"). escolherDoLivro pontua trechos por densidade dos termos do assunto ("IA" vira "inteligência artificial"), reduz cada trecho a até 5 frases-chave inteiras (sem citações) e marca livro:true (topicosDeSecao não picota essas frases).

## Arquivos do conselho (aba Importar)
- Importador aceita PDF, Word (.docx), PowerPoint (.pptx) e texto (.txt/.md/.csv). PDF do diário (acha blocos de notas/frequência) segue o fluxo de sempre; qualquer outro arquivo, ou PDF sem blocos de alunos, é lido como DOCUMENTO (leitorConteudo.js: lerConteudo/lerDocx/lerTextoSimples) e analisado por src/lib/documentos.js (`analisarDocumento`): frases-chave por assunto (TEMAS: frequência, notas, aprendizagem, comportamento, inclusão, emocional, família, intervenções, destaques, estrutura, indicadores), estudantes citados pelo nome (cruzados com os alunos importados; ignora DA/DE/DO) e resumo.
- Guarda só o resumo em `criterios.documentos` (máx. 25, MAX_DOCUMENTOS); o arquivo não é guardado. Cartão de conferência: components/DocumentosConselho.jsx (CartaoDocumento, situacaoDoCitado).
- Apresentação do Conselho: slides "O que foi trazido para o conselho", "O que os documentos apontam" (3 assuntos por slide) e "Estudantes citados" (situação nos dados × trecho), antes do fecho. A página /apresentacao-conselho lista e remove documentos.
- .doc/.ppt antigos e planilhas não abrem (mensagem pede salvar como .docx/.pptx ou PDF).

## PLA coletivo (/plano-coletivo, gestor)
- `pages/PlanoColetivo.jsx`: envia PDF/Word/PowerPoint/texto (mesmo leitor do conselho: lerConteudo + analisarDocumento com `TEMAS_PLANO` de documentos.js; sem cruzar nomes de estudantes). Ao enviar, já guarda (sem etapa de confirmação) só o resumo em `criterios.planoColetivo = { titulo, docs[] }` (máx. MAX_DOCUMENTOS).
- `components/ApresentacaoPlano.jsx`: construirSlides(plano) + PreviaSlidesPlano (slides vistos dentro da própria aba, com Anterior/Próximo/Tela cheia) e a apresentação: slides em tela cheia/impressão para os professores (capa, assuntos em destaque, o que os documentos dizem, perguntas para debate — mapa PERGUNTAS por assunto). Mesmo molde do ApresentacaoConselho (body.apresentando).
- `analisarDocumento(nome, secoes, alunos, temas)` e `consolidarDocumentos(docs, temas)` aceitam a lista de assuntos (padrão: TEMAS do conselho).

- PLA coletivo: cada documento guarda também resumo (frases mais informativas), chaves (palavras mais frequentes), acoes e numeros (insightsDoTexto em lib/documentos.js). Os slides têm: capa, assuntos, um slide de resumo por documento, ações e combinados, assuntos com frases, perguntas de debate.

- PLA coletivo: slides no formato de aula (src/lib/planoSlides.js monta; graficoImagem.js desenha gráficos em PNG; SlideView/slidesExport têm os tipos numeros e grafico; Apresentacao e baixarPptx são os mesmos de Slides). Sem nomes de estudantes.

## PLA coletivo — estilo "Modelo IEMA"
- Baseado no modelo "Conciência Negra.pptx" enviado pela dona: faixas de triângulos (dourado/vinho/verde) no topo e na base, faixa verde de rodapé, título em caixa alta num banner dourado, capa com rótulo e subtítulo em faixas.
- Estilo `iema` em `ESTILOS` (src/lib/slides.js) com `ornamento: true`; as formas ficam em `decoracao()` e são usadas igualmente por SlideView.jsx (tela) e slidesExport.js (.pptx).
- Slide tipo `tabela` (Cronograma: Data × O que acontece) montado por `cronogramaDe()` em src/lib/planoSlides.js a partir de datas dd/mm encontradas nos documentos; só aparece quando há datas.
- Estilo padrão do PLA = `iema`; os outros três continuam como opção.

## PLA coletivo — escolha de tópicos
- src/components/EscolhaTopicos.jsx: cada documento abre ("Ver conteúdo") com caixas para assuntos, trechos, resumo e ações; mais as partes "Gráficos" e "Números dos estudantes". Estado `desmarcados` (Set de chaves) vive em PlanoColetivo.jsx, só em memória.
- planoSlides.js: `chavesDe` lista as chaves, `filtrarDocs` aplica a escolha, `montarSlidesPla({docs,titulo,opcoes:{graficos}})`. Os slides usam SÓ os documentos enviados na aba PLA coletivo (nada de notas, frequência ou documentos de outras abas). Ordem da página: Enviar → Documentos → Escolher tópicos → Slides.
- Tópicos digitados: VerificarTopicos.jsx + `verificarTopicos/buscarTopico/listarTopicos` em planoSlides.js. O usuário escreve um tópico por linha, clica "Verificar nos documentos", vê os trechos achados (caixas para tirar) e só então "Gerar slides" libera; cada tópico achado vira um slide (`montarPorTopicos`, com capa, agenda, gráfico opcional e fim). Sem tópicos digitados vale a escolha automática. Documentos novos guardam `trechos` (até 160 frases) para a busca; arquivos antigos só têm trechos principais (reenviar melhora a busca).

## Semestres e limpeza (reservada à administração)
- Página `/semestres` (src/pages/Semestres.jsx), em recursos.js com `liberado: false`. Lógica em src/lib/ciclos.js; lista guardada na coleção `ciclos` (titulo, resumo json, dados json até 30 MB; regras iguais às de `alunos`: só gestão/administração).
- Partes (PARTES): `pla` (criterios.planoColetivo), `conselho` (criterios.documentos), `preench` (areas, gestaoStatus e, em conselho[turma], obs/intervenções; curso e tutores ficam), `alunos` (notas e frequência). "Encerrar o semestre" guarda uma cópia (montarCopia) e SÓ DEPOIS limpa (criteriosLimpos + store.limparAlunos); se guardar falhar, nada é apagado. Padrão marcado: pla, conselho, preench (alunos fica desmarcado).
- "Limpar todos os dados": todas as partes, com cópia opcional antes e confirmação digitando LIMPAR. Logins e critérios (média, frequência mínima) nunca são apagados.
- Histórico: ver o que foi guardado, baixar (.json), "Trazer de volta" (criteriosRestaurados + store.restaurarAlunos, que atualiza quem já existe na turma) e apagar.

## Resultado final (aprovado/reprovado por nota ou falta)
- `PERIODO_FINAL = 99` (domain.js): opção "Resultado final" no seletor de período do Importador (e linha "Resultado final" no lançamento manual do AlunoPainel). Valor guardado em `dados[comp].notas[99]` / `freq[99]` / `faltas[99]`; os loops de bimestres (1..criterios.periodos) ignoram o 99.
- `analisarNotas`/`analisarFreq` usam o valor final como definitivo (campo `final: true`); `resumoAluno` devolve `resultadoFinal { tipo, rotulo, reprovado }` (aprovado, recuperação, reprovado por nota, por falta ou ambos). pdfParse detecta "resultado/média/nota final" no cabeçalho. Alunos tem filtro "Reprovados no resultado final".
