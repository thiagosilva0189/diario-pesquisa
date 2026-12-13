// =====================================================================
// Diário de Pesquisa — versao.js: NÚMERO DA VERSÃO E HISTÓRICO
// ---------------------------------------------------------------------
// ARQUIVOS DO APP (pasta js/), na ordem em que o index.html carrega.
// A ORDEM IMPORTA: cada arquivo pode usar o que veio antes dele.
//   versao.js      número da versão e este histórico
//   dados.js       base: listas fixas, ferramentas, dados salvos, salvar e
//                  desfazer, migração, janela de formulário, nomes científicos
//   atividades.js  atividades, subitens e diário de notas (todos os níveis)
//   grupos.js      aba Grupos: famílias, subgrupos, gêneros e busca
//   especie.js     espécie: seções, peças, habitus, material-tipo, molecular...
//   nomenclatura.js atos nomenclaturais, checklist da espécie nova e do gênero
//                  novo, cartão Novidades taxonômicas do Painel
//   emprestimos.js material da espécie (próprio/empréstimo) e tela Empréstimos
//   matrizes.js    tela Matrizes: morfológicas (células codificadas) e
//                  moleculares (marcadores ligados aos dados das espécies)
//   bancada.js     Fila de bancada e Ritmo e previsão (Painel, gênero, espécie)
//   pranchas.js    tela Pranchas: figuras, etapas, numeração e legendas
//   manuscritos.js tela Manuscritos: situação, prazo, atos e pranchas
//   progresso.js   Relatório de progresso (no Relatório) e Linha do tempo
//   painel.js      aba Painel: ‼, Hoje, Produção e prazos
//   agenda.js      aba Agenda: calendário, repetições, escala, feriados e
//                  contagens regressivas (subaba Contagens)
//   tarefas.js     aba Tarefas: sequência com datas (mudar de lugar por toques,
//                  prazo flexível, cadeado)
//                  e a fila de bancada
//   relatorio.js   Relatório do período (concluídas) e troca para o de progresso
//   google.js      arquivos .ics e conta Google (Drive e Google Agenda)
//   menu.js        aba Mais, Configurações, Sobre, Backup, Modelos e Organizar
//   planilha.js    tela Planilhas: importar (com prévia) e exportar a lista de
//                  táxons em .xlsx, CSV ou texto colado
//   inicio.js      desenha a tela, abas, cliques, gestos, voltar, tema, figura
//                  do grupo de estudo e início
// A cada versão nova mudam: este arquivo (número e histórico), o sw.js e só os
// arquivos das partes que mudaram.
//
// Cada trecho do código traz a etiqueta da versão em que entrou, ex.: [v1.2].
// Quando uma parte foi crescendo com o tempo, a etiqueta lista as etapas:
//   // [v1.0] tela do gênero · [v1.2] espécies · [v2.1] diário de notas
// Um "?" (ex.: [v2.0?]) indica que a versão exata é a mais provável, não certa.
//
// Como foi montado: as marcas [v2.1] e [v2.2] já existiam no código. As
// anteriores foram reconstruídas pela ordem dos seus pedidos nas conversas
// do projeto; a numeração 1.0 a 1.10 é uma reconstrução. Se você lembrar de
// outros números, troque aqui e nas etiquetas (Localizar e substituir).
//
// v1.0  (≈21–22/11/2026) PRIMEIRA VERSÃO
//       Família › Gênero › Atividades › Subatividades. Gênero com situação
//       (Potencial, Planejado, Em andamento, Pausado, Concluído), prioridade
//       e nº estimado de espécies. Atividades com categoria (dissecção,
//       ilustração, escrita...), situação (A fazer, Em execução, Concluída)
//       e subatividades. Barra de progresso, Painel e busca.
// v1.1  APP INDEPENDENTE do claude.ai: arquivos separados (index.html,
//       style.css, app.js), instalável na tela inicial (manifest.webmanifest
//       e ícones), funciona sem internet (sw.js), dados salvos no aparelho
//       (localStorage) e tela de Backup e restauração.
// v1.2  ESPÉCIES dentro do gênero: material disponível, dissecção completa ou
//       parcial, peças com etapas D L I F, imagens de habitus. Atividades que
//       só valem para espécie (dissecção) ou só para gênero (matriz, análise
//       filogenética). Modelos de 1 clique, editáveis na tela Modelos.
// v1.3  ATIVIDADES FORA DO GÊNERO: "Atividades gerais" (sem família: coleta,
//       triagem, montagem), atividades da família e de subfamília/tribo
//       (agrupamentos). Modelos de família (capítulo de livro, tese).
//       Escrita com seções/subitens nomeados por você.
// v1.4  Aba CONTAGEM REGRESSIVA (anos, meses e dias; horas só perto da data).
// v1.5  PRAZOS nas atividades e na preparação das espécies; CORES por
//       situação e prioridade (padrão comum: vermelho = alta etc.).
// v1.6  (23/11) Abrir/Fechar todas; abrir uma família fecha as outras;
//       espécies em abas dentro do gênero; nº de espécies na família e no
//       gênero (no app × estimado).
// v1.7  (23/11) Nº de espécies no app à direita da linha do gênero; divisão
//       mais visível entre gêneros; botões da família antes dos gêneros.
// v1.8  (23/11) Situação e prioridade nas espécies e nas atividades de
//       família; botões do gênero antes das espécies; aba AGENDA (calendário
//       com prazos, atividades próprias, cores e "Incluir no Painel?").
// v1.9  (23/11) Agenda: ESCALA de trabalho do museu (M/N/F no canto do dia),
//       FERIADOS (nacionais + 25/01, 09/07 e 20/11) e domingos destacados.
// v1.10 (23/11) Botões compactos numa linha; "Sobre o app" no menu; legenda
//       da agenda retrátil, sem lista de feriados do mês; "Gênero" automático
//       antes do nome; espécie abreviada (B. punctatus); Painel em subabas.
// v2.0  (23/11) NOVO VISUAL "gaveta entomológica" (quase tudo no style.css e
//       no index.html): barra com besouro, abas com ícones, botão + flutuante,
//       janelas que sobem de baixo, modo escuro automático, transições.
// v2.1  (23–24/11) Desfazer exclusões; autor e ano (entre parênteses se for
//       nova combinação); ordem da família com ícone; subgrupos um dentro do
//       outro; Organizar (arrastar e A–Z); tema claro/escuro; cartão Hoje;
//       Produção; diário de notas; Relatório do período; folgas até cada
//       prazo; busca sem acentos; confirmação dentro do app; botão voltar do
//       Android; datas de conclusão guardadas.
// v2.2  (≈24/11) GOOGLE AGENDA: trazer eventos (.ics/.zip exportado) e enviar
//       itens (botão "+ Google" e arquivo .ics com os prazos).
// v2.3  (27/11) CONTA GOOGLE: sincronização entre aparelhos pelo Google Drive
//       (arquivo escondido na pasta do app) e ligação direta com o Google
//       Agenda (agenda própria do app + eventos das agendas escolhidas).
//       MORFOLOGIA EXTERNA como tipo de estudo (gênero e espécie), com tabela
//       E I F de estruturas. Espécie sem nome (sp. 1, sp. nov.) fora do
//       itálico (gênero novo também). Terminália em subitens (♂ T8, S8,
//       cápsula genital; ♀ T8, S8). Concluídas ficam no calendário com ✓,
//       no dia em que foram feitas. Correção do ";" no arquivo .ics.
// v2.4  (27/11) ESPÉCIE EM SEÇÕES RETRÁTEIS: Material-tipo (Código: holótipo/
//       parátipos, lectótipo/paralectótipos, neótipo, síntipos; depositário,
//       imagem, examinado, fotografado, dissecado), Distribuição, Habitus,
//       Dissecção, Morfologia externa, DADOS MOLECULARES (amostra, extração e
//       marcadores; GenBank só alinhamento), Atividades e Notas. Caixinha de 3
//       estados (2º toque = "não será realizada", opaca). Distribuição do gênero.
//       SUBGRUPOS em tela própria e família "por subgrupos". AGENDA: repetições,
//       tarefas sem data, selo ‼ Extremamente importante com antecedência,
//       avisos pelo Google Agenda, etapas concluídas no calendário. RELATÓRIO:
//       corrigir datas e "Concluídas sem data". Tela de CONFIGURAÇÕES.
//       Arquivo .ics: repetição vai como um evento só (com a regra).
// v2.4.1 (27/11) O app.js foi dividido em 11 arquivos na pasta js/ (lista acima),
//       sem mudar nada no funcionamento.
// v2.5  (27/11) ATOS NOMENCLATURAIS na espécie e no gênero (sp. nov., gen. nov.,
//       comb. nov., syn. nov., stat. rev., stat. nov., nom. nov., espécie-tipo,
//       redescrição; lectótipo/neótipo "designado neste trabalho" no
//       Material-tipo). CHECKLIST da espécie nova e do gênero novo (itens do
//       Material-tipo e subitens das atividades marcam sozinhos; LSID do
//       ZooBank). MATERIAL da espécie em lotes próprios ou de empréstimo (o
//       antigo "Material disponível" virou material próprio) e tela
//       EMPRÉSTIMOS (situação, prazo na Agenda e no Google Agenda,
//       prorrogações, exemplares). Tela MATRIZES DE CARACTERES (uma por
//       análise; caracteres codificados por terminal). Painel: Novidades
//       taxonômicas e % das matrizes. Relatório: checklist e empréstimos.
// v2.6  (27/11) FILA DE BANCADA (o que falta dissecar, montar, ilustrar,
//       fotografar, examinar e o habitus, marcando com um toque) e RITMO E
//       PREVISÃO (etapas por semana e por folga da escala, previsão de término
//       de cada espécie e gênero, aviso quando o prazo não fecha). PRANCHAS
//       (figuras ligadas às peças, estruturas e habitus, etapas, numeração por
//       manuscrito e legenda automática; só o esquema, sem imagens). Tela
//       MANUSCRITOS (redação › submetido › revisão › aceito › publicado, prazo
//       na Agenda, atos e pranchas; atos publicados contam no Painel). MATRIZ
//       MOLECULAR (marcadores da matriz, grade terminal × marcador ligada aos
//       dados moleculares das espécies, cobertura e tabela de nºs de acesso).
//       RELATÓRIO DE PROGRESSO (período, situação atual, gráficos, PDF) e
//       LINHA DO TEMPO do doutorado. Visual: gráficos planos e finos (barras,
//       blocos de números, indicador de etapas) dentro do visual do app.
// v2.7  (28/11) LISTA TAXONÔMICA: situação "Apenas dados" (sem prioridade nem
//       progresso, fora da fila, do ritmo e dos prazos; filtro Em estudo |
//       Todos), 5 PRIORIDADES (Muito alta a Muito baixa, em cores), espécies
//       com situação e prioridade "igual ao gênero" (podem mudar), tipo de
//       estudo só nas espécies (resumo por tipo e por situação no gênero
//       aberto), ACESSO AO MATERIAL e SEÇÕES DE CADA ESPÉCIE (só literatura,
//       só imagens...), mover espécie para outro gênero, aviso de nome
//       repetido, "Limpar tabela". PLANILHAS: importar (com prévia) e exportar.
//       Manuscritos com TÁXONS ASSOCIADOS (📄 no gênero e na espécie) e
//       "Associar atos". Fila com nome completo, prioridade do gênero, fixar no
//       topo e desempate. Ritmo por dia de bancada (automático ou dias fixos),
//       sem depender da escala; escala e folgas até os prazos passam a ser
//       opcionais. FIGURA DO GRUPO DE ESTUDO (besouros, borboletas, peixes,
//       plantas...) e interface compacta. Versão guardada na sincronização com
//       idade, Descartar e limpeza após 30 dias. Barra do título que cabe no
//       celular, tabelas que cabem, todas as barras de progresso no estilo do
//       "Andamento por gênero", "Adicionar do modelo" retrátil,
//       Metendosternito, textos revisados (Sobre o app, ritmo, conta Google,
//       matrizes, tarefa sem data).
// v2.8  (29/11) IMAGENS DA INTERNET: habitus, peças e estruturas podem vir da
//       internet (caixinha azul com globo, botão "+ Da internet", fonte); contam
//       como busca, não como bancada (fora da fila, do ritmo e da produção; no
//       calendário à parte, com 🌐). EXEMPLAR-TIPO em cada imagem (holótipo,
//       parátipo...). MATERIAL INDISPONÍVEL na seção Material (só imagens da
//       internet, só fotografias ou só literatura) e tipo de estudo "POR
//       IMAGENS" (seção Estruturas nas imagens). Corrigida a caixinha
//       "Morfologia externa" das seções da espécie, que não fazia nada.
//       ESPÉCIE-TIPO do gênero (selo e linha no gênero). Lista de espécies do
//       gênero numa faixa e bandeja próprias, com a cor da situação na lateral
//       de cada espécie. MATRIZ COMO ATIVIDADE da espécie e do gênero (vale 1
//       atividade na %) e PRAZO DA MATRIZ (Agenda, Tarefas, Painel, Google).
//       Espécie e gênero só ficam CONCLUÍDOS sem pendências (o aviso lista o
//       que falta). PRAZO FLEXÍVEL nas atividades, na espécie, na matriz, no
//       manuscrito e na agenda. Aba TAREFAS: sequência de tudo o que tem data,
//       reorganizada arrastando (as flexíveis trocam as datas entre si; mesmo
//       dia ao soltar em cima; desfazer) e a fila de bancada. Aba MAIS no lugar
//       do menu ⋮ (com o resumo de cada tela); Contagens dentro da Agenda; tema
//       em Configurações › Aparência. Planilhas: coluna Espécie-tipo e os novos
//       valores de material e tipo de estudo.
// v2.9  (30/11) TRÊS PRAZOS NA ESPÉCIE: fotografia de habitus, dissecção e
//       lâminas, ilustração e fotos das lâminas (sem dissecção: morfologia
//       externa ou estruturas nas imagens), cada um com data e "flexível", na
//       Sequência, Agenda, Painel, Google Agenda e em cada fila da Bancada; o
//       prazo único antigo virou o de dissecção e lâminas (ou o terceiro, nas
//       espécies sem dissecção). Botão ✕ para APAGAR qualquer data. SEQUÊNCIA:
//       acabou o "soltar em cima" (mesmo dia); atrasada, sem data ou passando
//       por uma trancada vai para o primeiro dia livre; tocar no cadeado
//       destranca; repetições da agenda aparecem trancadas (destrancar pede
//       confirmação e só aquela data vira avulsa); espécie em destaque com o
//       gênero por extenso. ESPÉCIES A PLANEJAR (Mais › Planejamento e aviso na
//       Sequência): em andamento com algo ainda por definir. Abrir uma espécie
//       de outra tela vai direto nela e a seta volta para a tela de origem.
//       Bancada: mais de 3 itens numa ABA RETRÁTIL. Relatório do período em
//       ORDEM CRONOLÓGICA (um cartão por dia). Material indisponível com MAIS
//       DE UMA OPÇÃO. Tipo de estudo "Por imagens (sem exemplares: literatura
//       ou fotografias)". Origem das imagens: "IMAGEM OBTIDA" (artigos,
//       internet, outra pessoa...). VÁRIAS LINHAS DE UMA VEZ, separadas por
//       vírgula ou ponto e vírgula.
// v2.9.1 (30/11) ENTER salva as janelas de acréscimo e edição (nas caixas de
//       texto grandes continua pulando linha; no computador, Ctrl+Enter salva).
//       Distribuição do gênero numa SEÇÃO RETRÁTIL. Espécie fechada mostra a
//       NOTA logo abaixo do nome, numa linha. MATERIAL POR SEXO: machos, fêmeas
//       e sexo desconhecido lado a lado (também em síntipos, parátipos e
//       paralectótipos). ORDEM DAS ESPÉCIES sem arrastar: automática
//       (alfabética, ano de descrição, prioridade, situação ou prazo; espécie-
//       tipo em primeiro e sem nome no fim, se quiser), guardada no gênero, ou
//       TOCANDO NA SEQUÊNCIA desejada.
// v2.9.2 (30/11) ENTER: no COMPUTADOR, aciona o botão verde da janela (Salvar,
//       Destrancar...) esteja o cursor onde estiver (nas caixas de texto grandes
//       continua pulando linha; Ctrl+Enter salva). No CELULAR voltou a ser como
//       antes: o Enter do teclado passa para o campo seguinte.
//
// v2.9.3 (03/12) SEQUÊNCIA POR TOQUES no lugar de arrastar: o botão ↕ escolhe a
//       tarefa; as faixas "Colocar aqui" mostram a data que ela vai ter e
//       quantas outras mudam; ▲ ▼ andam um lugar de cada vez; Pronto termina.
//       DIAS EM BLOCO: as tarefas que dividem um dia andam juntas para o mesmo
//       dia seguinte (não aparece "Colocar aqui" entre duas do mesmo dia).
//       CADEADO COM UM TOQUE: aberto (flexível) tranca, fechado destranca.
//       REPETIÇÕES em todas as datas até a última tarefa da sequência (no
//       máximo 6 meses), com × para excluir só aquela data. SEÇÕES EM TRÊS
//       NÍVEIS: as desligadas nas Configurações podem ser ligadas só num gênero
//       (Editar gênero › Seções; vale para o gênero e as espécies dele) ou só
//       numa espécie (Editar espécie › Seções desta espécie), com o aviso
//       "desligada nas Configurações" / "no gênero".
//
// v2.10 (11/12) ETAPAS DA DISSECÇÃO CONFIGURÁVEIS (Configurações › Etapas da
//       dissecção): modo Enxuto (D L I F, como antes), Completo (lâmina
//       temporária, registro na posição específica, nova posição, lâmina
//       permanente, montagem das asas e registro) ou do seu jeito (ligar,
//       desligar, ▲▼ para a ordem, renomear, prazo junto com a etapa anterior
//       e etapas novas). Cada etapa ligada é uma coluna na tabela de peças, um
//       PRAZO NA ESPÉCIE e uma FILA NA BANCADA. LÂMINAS PERMANENTES OU SÓ
//       TEMPORÁRIAS em cada espécie (automático: só material de empréstimo →
//       só temporárias). Peça com 📍 (registro em posição específica) e peça de
//       asa, na janela da peça; 📍 também no modelo (Modelos). Tabela com mais
//       de 5 colunas: sem a coluna ✕ (excluir fica na janela da peça). O prazo
//       da morfologia externa ganhou chave própria (me). Mudar de modo leva o
//       que já foi marcado (L → LT/LP, I ou F → R) e os prazos.
//
// Obs.: manifest.webmanifest (v1.1, cores atualizadas na v2.0) não aceita
// comentários, por isso não tem etiquetas.
// =====================================================================

// [v1.10] número da versão (aparece em "Sobre o app")
const VERSAO="2.10";   // mude aqui quando atualizar o app
