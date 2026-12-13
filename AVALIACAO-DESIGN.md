# Avaliação de design — Banco de Citações

Medições feitas no código antes e depois das correções deste ciclo. O que está
marcado como **corrigido** já está no app; **aberto** ficou registrado para
decisão futura, com o custo estimado.

---

## 1. O diagnóstico do problema que você sentiu

Você disse que as abas "ficam no rodapé" e que é preciso rolar a página toda de
citações para chegar nelas. A impressão estava certa, a localização não: as
cinco abas nunca estiveram no `<footer>`. Elas ficavam numa barra de ferramentas
**abaixo** dos filtros, e essa barra vinha depois de:

| Bloco antes da lista | Altura aproximada |
|---|---|
| Cabeçalho (marca + 8 botões, quebrando em 2–3 linhas) | 90–150 px |
| Painel de filtros aberto (busca + 18 eixos + 8 seletores) | 300–420 px |
| Barra de ferramentas (contador + simulado + formato + 5 abas) | 100–140 px |
| **Total antes do primeiro cartão** | **≈ 500–700 px no desktop, ≈ 1000 px no celular** |

No celular o painel de filtros sozinho ocupava mais de uma tela. Resultado: a
lista de citações — o conteúdo principal — começava fora do campo de visão, e
as abas ficavam no meio de um corredor de controles. Não era um problema
estético; era o app cobrando rolagem antes de entregar o que a pessoa veio ver.

**Corrigido.** A estrutura agora é:

```
cabeçalho (marca · busca · 3 ações · tema · menu)   ← 1 linha
abas: Cartões Tabela Estatísticas Escrever Aprender  ← 2ª linha, sempre visível
contador · filtros · simulado                        ← 1 linha enxuta
lista de citações                                    ← começa aqui
```

O cabeçalho é `position: sticky` desde antes, então as abas ficam ao alcance
mesmo com a página rolada. Os filtros passaram a nascer **fechados** e abrem
pelo botão "Filtros", logo acima da lista. A busca subiu para o cabeçalho,
porque buscar é a ação mais frequente do app e estava escondida atrás de um
painel que agora é opcional.

**Ganho:** cerca de **350–450 px** no desktop e **700–900 px** no celular entre
o topo da página e a primeira citação.

---

## 2. Problemas objetivos encontrados

### 2.1 Cabeçalho com oito botões e dois níveis de importância

Oito botões competindo: Favoritos, Mesa, Desafio, Treinar, Progresso, Nova,
Dados e tema. "Treinar" era laranja (cor de destaque), "Nova" e "Dados" tinham
o mesmo peso visual de "Mesa". Nada indicava o que era uso diário e o que era
manutenção do acervo.

**Corrigido.** Três ações ficam visíveis (Mesa, Treinar, Progresso — o que se
usa para estudar). Tema é ícone. O resto vive no menu **⋯**, agrupado por
assunto: *Estudar* (Desafio, Favoritos) e *Acervo* (Nova citação, Dados,
formato de cópia). O menu fecha ao escolher, ao clicar fora e com Esc.

### 2.2 Tipografia sem escala

**Medição:** 40 tamanhos de fonte distintos, 229 declarações avulsas, 62 delas
abaixo de 12 px — o menor chegava a **9,9 px** (0,62 rem). Isso não é variedade,
é ausência de sistema: cada ajuste foi feito no lugar, sem referência comum.

**Corrigido.** Escala de cinco degraus (`0.75 / 0.82 / 0.9 / 1.05 / 1.35 rem`)
mais dois usos de destaque. Os 40 tamanhos viraram **11**, e nenhum texto do app
fica abaixo de 12 px. Também subi o corpo de 15 px para 16 px e o entrelinhamento
de 1,5 para 1,55 — a citação é texto longo para ler, não rótulo de painel.

### 2.3 Hierarquia invertida no cartão

O botão **Copiar** era `btn-primary` (bloco escuro sólido) e a citação era texto
serifado comum. Na prática, o elemento mais chamativo de cada cartão era... o
botão de copiar. O cartão é para **ler e decidir**, não para copiar.

**Corrigido.** "Copiar" virou botão de contorno; a citação ganhou o maior corpo
da tela (`clamp` até 1,5 rem) e o peso da serifa. Os metadados (ID, eixo, tipo,
verificação) foram para 12 px e a verificação perdeu opacidade no repouso,
voltando ao normal no hover — informação presente, sem gritar.

### 2.4 Contraste

Medi todos os pares de cor com a fórmula WCAG. Um reprovava AA:

| Par | Antes | Depois |
|---|---|---|
| Texto fraco sobre fundo sutil | **4,44:1** ✗ | **4,99:1** ✓ |
| Texto fraco sobre cartão | 5,28:1 ✓ | 5,94:1 ✓ |
| Destaque laranja sobre branco | 5,02:1 ✓ | mantido |
| Tom escuro: texto fraco sobre cartão | 6,76:1 ✓ | mantido |

**Corrigido.** `--text-faint` mudou de `#5f6d7e` para `#56657a`. É a diferença
entre "quase passa" e passar em todos os fundos que o app usa.

### 2.5 Alvos de toque

`btn-sm` e `btn-mesa` tinham 5 px de padding (altura ≈ 28 px) e `btn-link` 2 px.
O mínimo confortável é ~44 px; abaixo de 34 px o erro de toque fica comum,
principalmente no celular.

**Corrigido.** Botões pequenos com `min-height: 34px`; o botão de favorito
subiu de 32×30 para 34×34; links de texto ganharam área clicável sem inflar o
layout (padding compensado com margem negativa).

### 2.6 Sem affordance para uma base de 295 itens

**Aberto.** Os 295 cartões são renderizados de uma vez. Medi a busca: ~20 ms
por tecla digitada, o que é aceitável — o custo não está na digitação, está na
**memória e no tempo de carga inicial**: cada cartão tem entre 15 e 25 nós, e a
página monta ~6 mil nós antes de pintar qualquer coisa. Também não há como
chegar ao fim da lista de outro jeito que não seja rolar.

Ganho fácil (feito): `content-visibility: auto` nos cartões, que deixa o
navegador pular a pintura dos que estão fora da tela.

Ganho maior (não feito): carregar em blocos de 50 com um botão "Carregar mais"
ou rolagem infinita discreta. Custo: uma mudança pequena em `renderCards` e um
teste. Recomendo fazer se a lista de 295 incomodar no celular.

### 2.7 Rodapé inalcançável

O rodapé informava atalhos de teclado — útil — no fim de 295 cartões, ou seja,
no único lugar onde ninguém chega. Os atalhos foram para o menu **⋯**. O rodapé
ficou com uma linha de crédito da base, que é o que faz sentido estar no fim.

### 2.8 Abas internas do Aprender

Seis abas (Lições, Laboratório, Temas, Revisar, Proposta, Antes de escrever)
cabiam no desktop e **quebravam em duas linhas desalinhadas** no celular.

**Corrigido.** Rolagem horizontal sem barra visível, como as abas de app nativo.

---

## 3. O que ficou bom e não mexi

- **Paleta.** Azul-marinho para estrutura, laranja para ação, verde/âmbar/vermelho só para verificação. Cores com função, não enfeite.
- **Serifa na citação.** A citação parece texto de livro; o resto parece interface. É a distinção certa para este app.
- **Modo escuro.** Não é inversão automática: as cores de destaque e as sete etiquetas foram reajustadas uma a uma. Os contrastes passam AA.
- **Foco e teclado.** Skip link, foco visível, foco preso em modal, retorno de foco ao fechar. A base de acessibilidade era boa e continua.
- **Impressão.** O modo de impressão esconde controles e mantém os cartões em uma coluna. Quem estuda em papel tem a folha limpa.
- **Botão "Copiar" com confirmação.** O estado `copied` verde é claro e some rápido — bom hábito.

---

## 4. O que eu ainda mexeria, em ordem de retorno

1. **Agrupamento por eixo na lista de cartões.** Hoje 295 cartões são um fluxo único. Um cabeçalho de seção por eixo, com contagem, daria a sensação de livro organizado em vez de lista infinita. Custo médio.
2. **Aba Escrever como trilha, não como página.** Ela tem três seções empilhadas (repertório, esqueleto, conferência). Um indicador de "passo 1 de 3" fixo, com o próximo passo sempre visível, reduziria a sensação de página longa. Custo médio.
3. **Tabela no celular.** A tabela tem 10 colunas e `min-width: 1080px`. Funciona por rolagem horizontal, mas uma visão de cartão compacto (citação + autor + eixo) no celular seria melhor. Custo baixo.
4. **Estado vazio da busca.** Quando nada é encontrado, o app diz "nenhuma citação encontrada" e oferece limpar filtros. Poderia sugerir os eixos mais próximos do termo digitado. Custo baixo, valor médio.

---

## 5. Como verifico

- 57 testes automatizados, incluindo quatro novos que travam a estrutura da navegação: abas no cabeçalho antes da lista, filtros recolhidos abrindo abaixo do botão, controles secundários dentro do menu, e o padrão `tablist` com uma única aba no fluxo de tabulação.
- Ferramenta de contraste WCAG rodada sobre todos os pares de cor do tema claro e escuro.
- Contagem de tamanhos de fonte e de alvos de toque verificada por script no CSS.
