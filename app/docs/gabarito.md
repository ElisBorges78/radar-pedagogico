# Gabarito — study plan platform

Brazilian Portuguese site. A visitor attaches a concurso edital (PDF/TXT) or pastes the syllabus; the site extracts disciplines and topics, lets them review, and builds a study schedule with links to free lessons.

## Routes
- `/` Home (landing) — `src/pages/Home.jsx`
- `/novo` 3-step wizard: edital → review disciplines → rhythm — `src/pages/Novo.jsx`
- `/plano/:id` the plan (tabs Cronograma / Matérias / Ritmo) — `src/pages/Plano.jsx`

## Code
- `src/lib/edital.js` — PDF text extraction (pdfjs-dist, lazy-loaded, worker via `?url`) and `analisarEdital()` heuristic parser (finds "conteúdo programático" section, discipline headings, cargo headings, numbered topics). `EDITAL_EXEMPLO` is the demo text.
- `src/lib/plano.js` — `gerarCronograma(disciplinas, config)` (interleaves disciplines, fills days by hours/day, review + simulado at the end, exam-date alert), date helpers, `linksAulas()` / `fontesDaMateria()` (free-lesson links: YouTube searches, Escola Virtual.Gov, Khan Academy, Planalto).
- `src/lib/pb.js` — shared PocketBase client.
- Components: `Layout`, `RitmoForm`, `EditorDisciplinas`, `AulasGratis`.

## Data (collection `planos`)
Fields: `titulo`, `cargo`, `disciplinas` (json: [{nome, topicos:[{titulo, detalhe, min}]}]), `config` (json: horasPorDia, dias[], dataProva, inicio, revisao, pular[]), `progresso` (json: {sessionId:true}), `aulas` (json: {sessionId:[{titulo,url}]}), `edital` (file, pdf/txt up to 30 MB).
Rules: list = superuser only; view/create/update/delete open (the 15-char id in the URL is the "key" of the plan). No accounts.
Session ids: `"<disciplinaIdx>-<topicoIdx>"`, `rev-<disciplinaIdx>`, `simulado`.

## Notes
- Lessons are NOT catalogued individually: each topic gets live search links (videos / playlists / summaries). Visitors can save their own lesson links per topic.
- "Replanejar" sets `config.inicio` to today and `config.pular` to the done session ids.
- No hash links (`#x`) — the document has a `<base href>`; use buttons + scrollIntoView.
- Extra package of its own: `pdfjs-dist`.

## Editais reais testados
- ABDI 01/2026 (vários perfis "API – …", conteúdo em ANEXO II) e PCMA Investigador (item 20, matérias "NOME:"). O leitor reconhece perfis como cargos, divide sub-áreas em maiúsculas e ignora cabeçalhos repetidos.

## Aulas e exercícios por tópico
- Campo `exercicios` (json) no plano: `{ "<di>-<ti>": { feitas, acertos, nota, ultima } }`; aulas salvas em `aulas` ganham `visto`.
- `config.banca` (detectada no edital por `detectarBanca`, editável na aba Ritmo) personaliza os links de questões.
- `AulasGratis`: buscas direcionadas + links salvos que tocam dentro da página (YouTube via `embedYoutube`, sem catálogo próprio de vídeos) + marcação "assisti".
- `Exercicios`: roteiro de fixação, links de questões/provas, registro de feitas/acertos e caderno de erros.
- `Desempenho` (aba "Exercícios e desempenho"): acerto por matéria, tópicos para reforçar, concluídos sem prática.

## Banco de questões, simulado e treino
- `src/data/questoes/{gerais,abdi,policia}.js`: ~128 questões originais `[matéria, palavras-chave|…, enunciado, opções, índice correto, explicação]`. `src/lib/questoes.js` liga cada questão ao tópico do plano pelas palavras-chave (`combina`), monta o simulado de 60 questões (`montarSimulado`, pesos fixos para ABDI e PCMA, proporcional aos tópicos nos outros editais) e as rodadas de reforço (`montarReforco`: erradas do simulado → tópicos com acerto <70% → estudados sem prática → resto).
- `Quiz` (uma questão por vez, correção e explicação), `Simulado` (aba "Simulado do edital"), `Reforco` (aba "Treino de reforço", rodadas de 10).
- Estado no campo `exercicios`: chaves `_sim` ({respostas, hist}) e `_ref` ({ids, respostas, vistas, rodada}); respostas também somam em `feitas/acertos` do tópico.
- Plano: cartão "Seu foco de hoje" acima das abas; botões "Baixar agenda" (`gerarICS` em plano.js, .ics com um evento por dia) e "Imprimir" (regras `@media print` em index.css, classe `.no-print`).

## App instalável (PWA)
- `public/manifest.webmanifest`, ícones `public/icon-*.png` + `apple-touch-icon.png`, `public/sw.js` (service worker: abre sem internet; dados do plano sempre da rede; ignora `/api/` e `/static/`). Registrado em `src/main.jsx` só em produção, com `new URL("sw.js", document.baseURI)`.
- `src/lib/instalar.js` (`useInstalar`: captura `beforeinstallprompt`, detecta iOS/standalone) e `src/components/InstalarApp.jsx` (`BotaoInstalar` no topo, `QuadroInstalar` na Home com passo a passo).

## Banco de questões
- `src/data/questoes/{gerais,abdi,policia,extra}.js` — formato `[matéria, palavras-chave, enunciado, alternativas, índiceCerta, explicação]`. As alternativas são embaralhadas de forma fixa em `src/lib/questoes.js` (`misturarAlternativas`), então nunca cite letras nas explicações nem use "todas as anteriores".

## Acesso (portão)

- Home é a prévia pública. `/novo` e `/plano/:id` exigem login (`Protegida` em `components/Portao.jsx`); `/entrar` = código de acesso + formulário "Pedir acesso" (grava em `pedidos_acesso`); `/pedidos` = só o dono, lista e marca como atendido.
- `src/lib/acesso.js`: `useAcesso`, `entrarComCodigo`, `sair`, `enviarPedido`. Login via coleção auth `acessos` (cadastro fechado; contas `alunos@example.com` papel aluno e `proprietario@example.com` papel dono; o código é a senha).
- Regras: `planos` exige login; `pedidos_acesso` — qualquer um cria, só o dono lê/edita. Sem envio de e-mail.
- Contas foram criadas também na versão publicada; planos/pedidos de desenvolvimento não são copiados.

## Gran Cursos e PCI Concursos

- `src/lib/plano.js`: `linksAulas` (por tópico), `fontesDaMateria` (por matéria) e `linksSimulado(titulo, banca)` incluem atalhos para grancursosonline.com.br e pciconcursos.com.br. São buscas restritas ao site (sem integração por API), abertas em nova aba.
- `Simulado.jsx` mostra o painel "Provas reais e aulas do Gran e do PCI" (recebe `banca`).

- `src/data/questoes/extra2.js`: 58 questões autorais extras (30 de Informática, 28 de Administração), no mesmo formato dos outros arquivos do banco.

## Navegação e planos salvos
- `/planos` (`src/pages/Planos.jsx`, só com acesso): lista os planos salvos (regra de listagem: qualquer login) e oferece os editais prontos de `src/data/editais.js` (ABDI e PCMA), que criam um plano novo com um clique. Todos com o código veem os mesmos planos (espaço compartilhado).
- As abas do plano ficam na URL (`?aba=simulado`), então o botão Voltar do navegador troca de aba; há link "← Meus planos" no topo do plano.

## Códigos individuais por aluno
- Cada plano tem `responsavel` (relação com `acessos`); as regras deixam cada conta ver, mudar e apagar só os próprios planos. O proprietário (role `dono`) vê todos por regra, mas a tela "Meus planos" filtra pelos próprios.
- `/alunos` (só dono): cria código individual (`criarAluno` em `src/lib/acesso.js`; e-mail derivado do código `gab-xxxx-xxxx@alunos.example.com`, senha = código, também guardado em `codigo` para o dono rever) e permite apagar/desativar. Só o dono cria contas, e só com role `aluno`.
- Login (`entrarComCodigo`) tenta o e-mail derivado do código, depois as contas antigas (compartilhada `alunos@example.com` e dono).
- `/pedidos` tem o atalho "Criar código para esta pessoa" (abre `/alunos?nome=…&pedido=…`).
- WhatsApp do proprietário: src/lib/contato.js (número e link) + src/components/BotaoWhatsapp.jsx; usado na Home, no portão e no rodapé.
- Home: hero com foto (/static/stock_hero-estudante-60e3ae-0.jpg) + cartão flutuante, faixa de destaques, 3 passos, bloco 'Tudo em um só lugar' (FERRAMENTAS + PlanoDemo).
- Acesso: header só tem 'Entrar' (/entrar = só código). Aquisição = frase + WhatsApp; formulário de contato em /pedir. Link discreto 'Administração' no rodapé leva a /pedidos (dono). Após entrar vai para /planos.
- Admin: /admin (login usuário+senha; usuário vira usuario@admin.example.com; 1º acesso: usuário 'proprietario' + código do dono), /conta-admin (trocar usuário/senha via rota pb_hooks/admin-conta.pb.js), /pedidos, /alunos. Fundo do site: gradientes suaves em body (index.css).
- /alunos: gera 1–20 acessos aleatórios de uma vez, com mensagem pronta (copiar / WhatsApp); a partir de um pedido já leva nome e contato.
- Validade: acessos têm expira/plano/pediu_renovacao; planos (Mensal 30, Bimestral 60, Trimestral 90, Semestral 180, Anual 365) em src/lib/validade.js; rotas pb_hooks/validade.pb.js (/api/renovar dono, /api/pedir-renovacao aluno); regras de planos bloqueiam acesso vencido; AvisoValidade.jsx = faixa + tela de vencido.
- Mensagem pronta de /alunos inclui plano e data final.
- Mensagem pronta também traz o WhatsApp do proprietário.
- Mensagem pronta de /alunos: curta e informal (nome, link, código, validade, WhatsApp).
- Mensagem pronta de /alunos: tom formal (Prezado(a), código, validade, WhatsApp, Atenciosamente).
- Mensagem formal assina 'Equipe Gabarito'.
- Admin: sem link público; ícone único (escudo, menu Pedidos/Alunos/Minha conta) só no topo para o dono. Entrada pelo endereço /admin. /pedidos, /alunos, /conta-admin mostram 'não encontrada' para quem não é dono.
- Atalho do dono: tocar 5 vezes seguidas (3 s) na marca Gabarito do topo abre /admin (útil no app instalado).
