# Banco de Citações — Painel Interativo para Redação e Concursos

Painel estático e instalável (**PWA offline**) em **HTML + CSS + JavaScript puro (Vanilla JS)** alimentado por [`citacoes.json`](citacoes.json), desenvolvido para consulta rápida, estudo com repetição espaçada e montagem de projetos de texto em simulados e treinos de redação.

A base atual reúne **333 citações curadas** distribuídas em **18 eixos temáticos**, todas com autoria nominal/normativa, qualificação do autor (`autor_info`), `conceito_chave`, destaque tipográfico na citação e classificação de confiança em três níveis — `#fonte-confirmada` (trecho literal conferido), `#fonte-conferida` (conceito da obra conferido, texto em paráfrase) e `#verificar-fonte` — hoje **202 trechos literais confirmados, 20 alusões e 111 conceitos conferidos — nenhuma fonte pendente** **e de natureza do texto** (`tipo_citacao`: `literal`, `parafrase` ou `alusao`). O eixo **Trabalho** é o maior do acervo, com **60 citações**: direitos constitucionais e trabalhistas (greve, salário mínimo, férias, negociação coletiva, seguridade social), saúde mental no trabalho, precarização e uberização, clássicos da sociologia e da economia política, e as ferramentas de inteligência artificial no trabalho — automação e desemprego tecnológico, gestão algorítmica e vigilância digital, complementariedade humano-máquina e redução da jornada. Há ainda um recorte pronto para prova discursiva: **51 citações marcadas com `#concurso-trt-fcc`** — todas literais e com fonte confirmada — cobrindo jornada, greve, salário mínimo, negociação coletiva, previdência, ética e probidade, licitações e nepotismo.

Educação · Saúde · Tecnologia · Meio Ambiente · Direitos Humanos · Desigualdade Social · Democracia · Administração Pública · Ética · Cultura · Trabalho · Segurança Pública · Infância e Juventude · Idoso · Pessoa com Deficiência · Igualdade de Gênero · Urbanismo e Moradia · Comunicação e Ciência

---

## Funcionalidades do Painel

- **Navegação em abas fixas no topo:** as cinco seções (**Cartões**, **Tabela**, **Estatísticas**, **Escrever**, **Aprender**) ficam na segunda linha do cabeçalho, que é fixo — estão ao alcance em qualquer ponto da página. A busca subiu para o cabeçalho e os filtros nascem recolhidos, atrás do botão **Filtros**: a lista de citações começa 350–450 px mais acima no desktop e 700–900 px no celular. Os controles secundários (Nova citação, Dados, Favoritos, Desafio, formato de cópia, atalhos) vivem no menu **⋯**.

- **Busca textual instantânea (sem acentos):** procura simultaneamente em citação, `conceito_chave`, autor, obra/fonte, tema principal, orientações de uso (`como_usar`), ID (`EDU01`, `SAU05`...) e `#tags`. Atalho: `/`.
- **Filtros combinados e URL compartilhável:**
  - **Eixo temático** (barra rápida com contadores por eixo)
  - **Uso na redação** (`#uso-introducao`, `#uso-tese`, `#uso-desenvolvimento`, `#uso-contrargumento`, `#uso-conclusao`)
  - **Tipo de repertório** (`#tipo-filosofica`, `#tipo-cientifica`, `#tipo-juridica`, `#tipo-historica`, `#tipo-literaria`)
  - **Argumento-chave**, **Tom**, **Autor**, **Verificação**, **Natureza do texto** (literal / paráfrase / alusão) e **Favoritos**
  - **Concurso TRT/FCC**: botão de destaque na barra de eixos aplica o recorte curado para a prova discursiva (`?tag=%23concurso-trt-fcc`)
  - Os filtros são sincronizados automaticamente com a querystring da URL (`?eixo=...&uso=...`) com botão **Copiar link**.
- **Lista em capítulos por eixo:** na ordem padrão, as citações se dividem em 18 capítulos com título, contagem e o atalho **Ver só este eixo**. O cabeçalho do capítulo gruda abaixo do cabeçalho do app enquanto o eixo dura, então você sempre sabe onde está. Em ordem alfabética, por ano, por favoritos ou por pendência de revisão o agrupamento **não** acontece — a lista respeita a ordem pedida.
- **Busca sem beco sem saída:** quando nada é encontrado, o app mostra **onde o termo existe**, listando os eixos em que ele aparece mesmo fora dos filtros ativos, com o botão **Buscar no acervo inteiro**.
- **Cartões e Tabela Dinâmica:** alternância entre cartões editoriais e tabela ordenável por coluna (`ID`, `Eixo`, `Autor`, `Fonte / Ano`).
- **Impressão da lista filtrada:** o botão **Imprimir lista** na barra do acervo monta uma folha de consulta com título da visão, contagem, filtros ativos e data, agrupada por eixo — sem o cabeçalho do app, botões nem cores de tema (o `Ctrl`+`P` do navegador também atualiza o cabeçalho). Fora das visões de lista, o botão volta para Cartões antes de imprimir. Na **Tabela**, a folha sai em tabela, com o cabeçalho repetido em cada página.
- **Apostila pedagógica para imprimir:** o link **Apostila** (menu ⋯ e aba Aprender) abre [`apostila.html`](apostila.html) — uma compilação em oito capítulos (espelho da FCC, roteiro em seis passos com os seis comandos, os 14 movimentos de parágrafo, as 9 lições, os 7 temas com recortes, a proposta de intervenção, a revisão objetiva e o uso do repertório) desenhada para folha A4 com densidade de estudo: capa em página própria, sumário, margens e tipografia compactas, listas de repertório em fluxo e quebras de página evitadas apenas onde o bloco é pequeno — metade do papel da primeira versão, sem cortar conteúdo. Ela é montada em tempo de execução a partir dos **mesmos arquivos pedagógicos** do app (`licoes.js`, `temas.js`, `decisao.js`, `proposta.js`, `revisao.js`, `repertorios.js`) — nada de conteúdo duplicado.
- **Modo Simulado (Ocultar respostas):** oculta autor, fonte/ano, `conceito_chave`, tags `#autor-*` e o bloco "como usar", mantendo apenas a citação e as pistas argumentativas para treino ativo.
- **Treino em Flashcards com Repetição Espaçada (SRS) e Painel de Progresso:**
  - Registra acertos e revisões por carta no `localStorage` com escada de intervalos (`1 → 3 → 7 → 14 → 28…` dias, teto de 60), reiniciando quando você marca "revisar".
  - Permite treinar a **Seleção do painel**, **Pendentes de revisão (SRS)** ou **Ainda não estudadas**, além de acompanhar o domínio por eixo em **Progresso**.
- **Aba Aprender (quatro caminhos, do estudo à revisão):**
  - **Lições** — seis módulos e nove lições, da estrutura que a FCC pontua até pontuação e conectivos. Cada lição declara o critério da banca que treina e termina em verificação.
  - **Laboratório de parágrafos** — a base genérica de 14 movimentos (5 da introdução, 4 do desenvolvimento, 5 da conclusão) que você preenche, edita e reescreve. O tutor confere movimentos vazios, conectivos repetidos, crase antes de verbo, vírgula entre sujeito e verbo e extensão do parágrafo.
  - **Temas e recortes** — sete temas com três recortes defensáveis cada, o recorte fácil que tangencia (e por quê), a tese de cada caminho, onde ele escorrega e o repertório do acervo que o sustenta. O botão "Levar esta tese para Escrever" monta a Mesa com esses repertórios e abre a aba de escrita.
  - **Revisar** — cole a redação já escrita e receba o que é objetivamente verificável: estrutura em 4 parágrafos, extensão de 20 a 30 linhas, conectivos repetidos, repertório por parágrafo de desenvolvimento, crase, vírgula suspeita e equilíbrio entre parágrafos.
  - **Proposta** — cole a conclusão e veja, um por um, quais dos cinco elementos da intervenção estão escritos (agente, ação, meio, finalidade, detalhamento), com o trecho que comprova cada um. Fórmulas vazias como "conscientizar a população" são sinalizadas.
  - **Antes de escrever** — seis comandos no formato da FCC (tema explícito, implícito com texto longo, implícito com texto curto) e um roteiro de seis passos para sair do branco: identificar o tema, escolher o mecanismo, montar a tese a partir de um esqueleto, conferir se o segundo argumento é de natureza diferente do primeiro, fechar a tese e escolher o repertório. Sem cronômetro, de propósito.
- **Interpretação no cartão do acervo** — 24 citações (uma por eixo, no mínimo) trazem, no próprio cartão e de forma recolhível, o que a citação afirma, que mecanismo ela revela, como amarrá-la ao recorte, duas frases de encaixe com marcador `[tema]` e os recortes em que funcionam.
- **Limite declarado, sempre** — nenhum desses recursos julga qualidade argumentativa, progressão das ideias, adequação do repertório ao recorte ou originalidade. Isso exige leitor. O app diz isso na tela, em cada um deles.
- **Aba Escrever (um caminho só, em três passos):** escolher o repertório, montar o esqueleto e conferir os critérios da banca — tudo na mesma tela. O passo 1 permite filtrar por eixo e marcar citações sem sair da aba; o passo 2 reage na hora às escolhas; o passo 3 traz o checklist da FCC.
- **Modo Redação (arquitetura do texto, não redação pronta):** a partir das citações que você escolhe, o painel monta o **esqueleto** da dissertação com as seis casas (Introdução, Tese, Desenvolvimento 1, Desenvolvimento 2, Contraponto, Conclusão), mostrando o **papel de cada parágrafo**, o **argumento que cada citação sustenta** e o **conectivo** que faz a progressão.
  - **Por papéis:** as citações da Mesa viram parágrafos na função marcada em cada uma (`#uso-*`).
  - **Por caminhos (citação-primeira):** escolha uma citação de partida e veja os pares de argumentos que ela sustenta, ordenados por quantas casas o par preenche.
  - **Diversidade de autor:** o algoritmo evita repetir o mesmo nome em todos os parágrafos — repetição é justamente o que a banca lê como "texto feito de citações".
  - **Consulta ao espelho da FCC:** pesos reais da redação (recorte 2,00 · interpretação 2,00 · progressão 3,00 · vocabulário 0,80 · coesão 1,60 · morfossintaxe 0,60), conferência de extensão (20–30 linhas; até 7 linhas = zero) e alertas de risco. Exporta em `.md`.
  - **Movimentos de parágrafo:** cada casa traz a sequência que se repete nas redações de nota máxima (tópico frasal → repertório → análise → fechamento; cinco movimentos na introdução e os cinco elementos da proposta na conclusão), para você escrever seguindo a ordem que a banca reconhece.
  - **O que ele não faz:** não escreve o texto final. Os editais da FCC dão **nota zero** a redação copiada de modelo pronto e cortam ponto do texto que "se detém predominantemente na citação de autores".
- **Mesa de Redação e Desafio 5 min:**
  - Fixe citações diretamente nos 4 parágrafos da dissertação (**Introdução**, **Desenvolvimento 1**, **Desenvolvimento 2**, **Conclusão**). O encaixe respeita o eixo das citações já escolhidas e avisa quando a Mesa mistura eixos.
  - **Copiar briefing** entrega um roteiro de escrita, não uma lista de citações: mapa do texto com faixa de linhas por parágrafo, movimentos de cada parágrafo, conectivo de abertura, a pergunta que o parágrafo responde, a frase de encaixe do repertório e o checklist da banca.
  - O botão **Montar esqueleto no Modo Redação** é o próximo passo do fluxo: leva as citações da Mesa para o esqueleto completo, em vez de encerrar o trabalho na cópia.
  - **Desafio 5m** sorteia temas de redação e inicia um cronômetro regressivo enquanto você monta o projeto na Mesa.
- **PWA Offline + Backup do Usuário:**
  - `manifest.webmanifest` e `sw.js` permitem instalar o painel e usá-lo offline no celular ou desktop.
  - Na aba **Backup do Usuário** em **Dados**, é possível exportar e restaurar favoritos, histórico SRS, Mesa de Redação e rascunhos locais em `.json`.
- **Cópia Rápida, Exportação e Nova Citação:** copie em 5 formatos (incluindo **Para redação com aposto** e **Referência ABNT**), exporte em `.json`, `.md` ou `.txt`, ou crie rascunhos/objetos JSON direto pelo botão **+ Nova**.
- **Natureza e nível de confiança em três estados:** selo `Literal`, `Paráfrase` ou `Alusão` em cada cartão, combinado com `#fonte-confirmada` (trecho conferido), `#fonte-conferida` (conceito conferido na obra) ou `#verificar-fonte`. **Todos os 18 eixos estão 100% conferidos** — as 84 paráfrases foram cotejadas com as obras e marcadas como *conceito conferido*, sem nenhuma pendência aberta.
- **Estatísticas do Acervo (aba Estatísticas):** KPIs e gráficos de distribuição por eixo, uso na redação, tipo de repertório, confiabilidade da fonte, autores mais frequentes e andamento do seu SRS — sempre refletindo filtros e busca ativos. Botão **Baixar CSV** exporta o recorte (com status de favorito e de revisão) para abrir no Excel/Sheets.
- **Referências ABNT:** a Mesa de Redação mostra a referência de cada citação no padrão NBR 6023 (normas e instituições já normalizadas como `BRASIL. …`) e permite copiá-la com um clique.
- **Relógio discreto:** no Desafio de 5 minutos, a contagem pode ser ocultada (o relógio segue correndo e avisa no fim) — para quem trava ao ver o tempo passando.
- **Impressão:** folha de consulta limpa via `Ctrl+P` (sem menus, com cartões sem quebra de página).
- **Acessibilidade:** link "Pular para o conteúdo", foco preso dentro dos modais, `Esc` fecha o diálogo e o foco volta ao botão de origem, alvos com `:focus-visible`, animações respeitando `prefers-reduced-motion` e contraste AA no tema claro e escuro.

---

## Estrutura do Repositório

```text
.
├── index.html                   # Interface principal do painel
├── apostila.html                # Apostila pedagógica (ebook) para imprimir, montada dos bancos pedagógicos
├── styles.css                   # Estilos (tema claro/escuro, drawer e responsividade)
├── app.js                       # Busca, filtros na URL, SRS, Mesa, Desafio e PWA
├── licoes.js                    # Curso: módulos, lições, práticas, modelos de parágrafo
├── repertorios.js               # Ponte citação → argumento: leitura, mecanismo, amarração
├── temas.js                     # Temas com três recortes defensáveis (treino de recorte)
├── revisao.js                   # Análise objetiva de redação já escrita
├── proposta.js                  # Verificador dos cinco elementos da intervenção
├── decisao.js                   # Comandos FCC + roteiro de decisão antes de escrever
├── citacoes.json                # Base estruturada com as 333 citações
├── manifest.webmanifest         # Manifesto PWA para instalação e uso offline
├── sw.js                        # Service Worker com cache offline
├── icon.svg                     # Ícone vetorial do app
├── icons/                       # Ícones PNG 192/512 (padrão e maskable) + apple-touch-icon
├── package.json                 # Scripts npm (validate, test) e devDependency jsdom
├── tests/
│   └── app.test.mjs             # Testes de unidade + fumaça da interface (node:test)
├── LICENSE                      # Código MIT; curadoria CC BY-NC-SA
├── .nojekyll                    # Garante publicação estática direta no GitHub Pages
├── dados/
│   ├── autores.json             # Credenciais/apostos de todos os autores e normas
│   ├── lote-01.md               # Tabelas Markdown curadas do 1º lote (150 citações)
│   ├── lote-02.md               # Expansão (+105 citações e 3 novos eixos)
│   ├── lote-03.md               # Lote TRT/FCC (+22 citações jurídicas verificadas na fonte)
│   └── lote-04.md               # Expansão do eixo Trabalho (+20 citações: TRA27–TRA42, DES16–17, TEC16–17)
├── scripts/
│   ├── sync-markdown.mjs        # Compila dados/*.md -> citacoes.json
│   └── validate.mjs             # Valida esquema, duplicatas e sincronismo com Markdown
└── .github/
    └── workflows/
        └── validate.yml         # Valida PRs e sincroniza dados/*.md -> citacoes.json na main
```

### Natureza do texto citado (`tipo_citacao`)

Cada registro recebe automaticamente um dos três valores abaixo, derivado do sufixo da citação no Markdown, e a interface exibe um selo colorido no cartão e na tabela:

| Valor | Significado | Uso seguro na prova |
| :--- | :--- | :--- |
| `literal` | Reprodução fiel do trecho original, verificada na fonte | Pode ser citado entre aspas, com autor e obra |
| `parafrase` | Síntese conceitual da obra, marcada com `(Paráfrase conceitual)` | Só pode ser apresentada como **síntese**, nunca entre aspas |
| `alusao` | Referência interpretativa a uma obra literária, marcada com `(Alusão literária)` | Serve como repertório cultural, não como citação textual |

Os três níveis de verificação completam o quadro:

| Selo | Significado | O que garante |
| :--- | :--- | :--- |
| `#fonte-confirmada` | Trecho literal conferido na fonte | Pode ser citado entre aspas, com autor e obra |
| `#fonte-conferida` | Conceito conferido na obra, texto em paráfrase | O argumento é fiel ao autor, mas o texto **não** é citação literal |
| `#verificar-fonte` | Ainda não conferido | Usar com cautela, sempre como síntese |

O validador (`node scripts/validate.mjs`) recusa paráfrases marcadas como `#fonte-confirmada` (o correto é `#fonte-conferida`, quando o conceito já foi conferido na obra), garante que o `tipo_citacao` corresponda ao texto e confere o campo no round-trip com o Markdown. Na **Mesa de Redação**, paráfrases são automaticamente redigidas como "A obra X permite sustentar que… (síntese conceitual, não citação textual)".

---

## Como Executar Localmente

```bash
python3 -m http.server 8000
```

Depois abra `http://localhost:8000` no navegador.

Para rodar a validação e os testes automatizados:

```bash
npm install
npm run check      # valida dados + round-trip da exportação + testes
```

Os testes (`tests/app.test.mjs`) sobem o app em um DOM simulado (jsdom) e cobrem:
renderização das 333 citações, busca, favoritos, Mesa de Redação, aba de
estatísticas, formatadores (incluindo referência ABNT) e o ciclo de foco dos
modais (abre → foca → `Esc` → devolve o foco). O GitHub Actions roda esses
testes em todo push e pull request.

---

## Como Expandir a Base (Fluxo Híbrido Automatizado)

1. Edite [`dados/lote-01.md`](dados/lote-01.md) ou crie um novo arquivo em `dados/` (ex.: `dados/lote-04.md`) seguindo o formato de 9 colunas com `Conceito-chave`. O campo `tipo_citacao` **não** é escrito à mão: ele é derivado do sufixo `(Paráfrase conceitual)` / `(Alusão literária)` da própria citação. A tag `#concurso-trt-fcc` marca o recorte de prova discursiva.
2. Ao verificar uma fonte, troque `#verificar-fonte` por `#fonte-confirmada` na coluna **Verificação** e registre o autor em [`dados/autores.json`](dados/autores.json) (chave = nome exato do campo `Autor`, com `artigo`, `info` e `tipo`: `pessoa`, `norma` ou `instituicao`).
3. Para gerar e validar localmente:

```bash
node scripts/sync-markdown.mjs
node scripts/validate.mjs --check-sync
```

4. Ao enviar alterações em `dados/*.md` diretamente para a `main`, o workflow do GitHub Actions recompila e valida `citacoes.json` automaticamente.
