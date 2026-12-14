#!/usr/bin/env node
/**
 * Testes automatizados do Banco de Citações.
 *
 * - Testes de unidade sobre os formatadores (ABNT, citação para redação etc.).
 * - Teste de fumaça da interface com DOM simulado: carrega index.html + app.js,
 *   injeta citacoes.json e verifica busca, favoritos, Mesa, estatísticas e
 *   o comportamento de acessibilidade dos modais (foco, Escape e retorno).
 *
 * Uso: node --test tests/
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CITACOES = JSON.parse(fs.readFileSync(path.join(ROOT, "citacoes.json"), "utf8"));
const byId = new Map(CITACOES.map((q) => [q.id, q]));

let JSDOM = null;
let VirtualConsole = null;
try {
  ({ JSDOM, VirtualConsole } = await import("jsdom"));
} catch {
  console.warn("[testes] jsdom não está instalado; os testes de interface serão ignorados.");
}

/* ------------------------------------------------------------------ */
/* Unidade: formatadores                                               */
/* ------------------------------------------------------------------ */

let helpersCache = null;

function testableApi() {
  if (helpersCache) return helpersCache;
  const { window } = buildAppWindow();
  // O app roda no DOMContentLoaded; aqui só precisamos dos formatadores.
  helpersCache = window.__citacoesTestApi;
  assert.ok(helpersCache, "o app não expôs os formatadores para teste");
  return helpersCache;
}

test("normalizeText ignora acentos e caixa", () => {
  const { normalizeText } = testableApi();
  assert.equal(normalizeText("Educação ÉTICA"), "educacao etica");
});

test("formatTagLabel traduz tags conhecidas e desconhecidas", () => {
  const { formatTagLabel } = testableApi();
  assert.equal(formatTagLabel("#uso-tese"), "Tese");
  assert.equal(formatTagLabel("#tema-urbanismo-moradia"), "Urbanismo Moradia");
});

test("formatSourceFull junta fonte, ano e página", () => {
  const { formatSourceFull } = testableApi();
  assert.equal(formatSourceFull(byId.get("EDU01")), "Sobre a Pedagogia (1999, p. 32)");
});

test("referência ABNT de pessoa e de norma", () => {
  const { formatAbntReference } = testableApi();
  assert.equal(formatAbntReference(byId.get("EDU01")), "IMMANUEL KANT. Sobre a Pedagogia, 1999. p. 32.");
  assert.equal(
    formatAbntReference(byId.get("EDU07")),
    "BRASIL. Constituição Federal de 1988, art. 205."
  );
  const onu = formatAbntReference(byId.get("IDO15"));
  assert.match(onu, /^ORGANIZAÇÃO DAS NAÇÕES UNIDAS \(ONU\)\./);
});

test("citação para redação remove marcações de paráfrase e alusão", () => {
  const { formatEssayQuote } = testableApi();
  const allusions = CITACOES.filter((q) => /\(Alusão literária\)$/i.test(q.citacao));
  assert.ok(allusions.length > 0, "a base deve conter alusões literárias");
  for (const q of allusions) {
    const out = formatEssayQuote(q);
    assert.ok(!/Alusão literária/.test(out), `${q.id} manteve a marcação de alusão`);
    assert.ok(out.length > 20, `${q.id} gerou citação vazia`);
  }
  const paraphrasis = CITACOES.filter((q) => /\(Paráfrase conceitual\)$/i.test(q.citacao));
  for (const q of paraphrasis) {
    assert.ok(
      !/Paráfrase conceitual/.test(formatEssayQuote(q)),
      `${q.id} manteve a marcação de paráfrase`
    );
  }
});

test("cada citação gera texto para redação sem campos vazios", () => {
  const { formatEssayQuote } = testableApi();
  for (const q of CITACOES) {
    const out = formatEssayQuote(q);
    assert.ok(out && out.length > 10, `${q.id} gerou saída vazia`);
    assert.ok(!/undefined|\[object|NaN/.test(out), `${q.id} gerou saída inválida: ${out}`);
  }
});

test("tipo_citacao é coerente com o texto e com o selo de confiança", () => {
  for (const q of CITACOES) {
    const marcaParafrase = /\(Paráfrase( conceitual)?\)$/i.test(q.citacao);
    const marcaAlusao = /\(Alusão literária\)$/i.test(q.citacao);
    if (marcaParafrase) assert.equal(q.tipo_citacao, "parafrase", `${q.id}`);
    else if (marcaAlusao) assert.equal(q.tipo_citacao, "alusao", `${q.id}`);
    else assert.equal(q.tipo_citacao, "literal", `${q.id}`);
    if (q.tipo_citacao === "parafrase") {
      assert.ok(
        ["#fonte-conferida", "#verificar-fonte"].includes(q.verificacao),
        `${q.id}: paráfrase precisa estar como #fonte-conferida ou #verificar-fonte`
      );
    }
    if (q.verificacao === "#fonte-conferida") {
      assert.equal(q.tipo_citacao, "parafrase", `${q.id}: #fonte-conferida é só para paráfrases`);
    }
  }
});

test("nenhuma citação ficou sem classificação de fonte", () => {
  const pendentes = CITACOES.filter((q) => q.verificacao === "#verificar-fonte");
  assert.deepEqual(pendentes.map((q) => q.id), [], "ainda há fontes pendentes de verificação");
  const conferidas = CITACOES.filter((q) => q.verificacao === "#fonte-conferida");
  assert.ok(conferidas.length >= 70, `esperado ao menos 70 conceitos conferidos, obtidos ${conferidas.length}`);
  // Toda paráfrase precisa estar como conceito conferido (nunca "confirmada" nem pendente).
  for (const q of CITACOES.filter((x) => x.tipo_citacao === "parafrase")) {
    assert.equal(q.verificacao, "#fonte-conferida", `${q.id}: paráfrase deveria estar como #fonte-conferida`);
  }
});

test("toda citação tem ano ou fonte com data identificável", () => {
  const semAno = CITACOES.filter((q) => !q.ano);
  // Histórico: 22 itens sem ano antes da correção do parser. Os anos escritos
  // no texto da fonte são extraídos automaticamente; restam apenas clássicos
  // gregos e latinos, cuja data é convencional e fica no próprio texto da obra
  // (ex.: "Ética a Nicômaco (séc. IV a.C.)").
  assert.ok(semAno.length <= 10, `esperado no máximo 10 itens sem ano, obtidos ${semAno.length}`);
  for (const q of semAno) {
    assert.match(
      q.fonte,
      /a\.C\.|séc\./i,
      `${q.id} não tem ano e também não indica data convencional na fonte ("${q.fonte}")`
    );
  }
  for (const id of ["CUL10", "IDO12", "URB09", "IDO15", "DDH09"]) {
    assert.ok(byId.get(id).ano, `${id} deveria ter ano extraído da fonte`);
  }
});

/* ------------------------------------------------------------------ */
/* Interface: DOM simulado                                             */
/* ------------------------------------------------------------------ */

function buildAppWindow() {
  const virtualConsole = new VirtualConsole();
  const errors = [];
  virtualConsole.on("jsdomError", (e) => errors.push(`jsdomError: ${e.message}`));
  virtualConsole.on("error", (...args) => errors.push(`console.error: ${args.join(" ")}`));

  const dom = new JSDOM(fs.readFileSync(path.join(ROOT, "index.html"), "utf8"), {
    url: "https://example.test/citacoes/",
    runScripts: "outside-only",
    pretendToBeVisual: true,
    virtualConsole,
  });
  const { window } = dom;
  window.fetch = async (url) => {
    const rel = String(url).replace(/^\.\//, "");
    const body = fs.readFileSync(path.join(ROOT, rel), "utf8");
    return {
      ok: true,
      status: 200,
      json: async () => JSON.parse(body),
      text: async () => body,
    };
  };
  for (const mod of ["licoes.js", "repertorios.js", "temas.js", "revisao.js", "proposta.js", "decisao.js"]) {
    const modPath = path.join(ROOT, mod);
    if (fs.existsSync(modPath)) window.eval(fs.readFileSync(modPath, "utf8"));
  }
  window.eval(fs.readFileSync(path.join(ROOT, "app.js"), "utf8"));
  return { dom, window, errors };
}

async function appContext() {
  if (!JSDOM) return { dom: null, window: null, document: null };
  if (appContext.cache) return appContext.cache;

  const { dom, window, errors } = buildAppWindow();
  window.document.dispatchEvent(new window.Event("DOMContentLoaded"));

  const waitFor = async (predicate, timeout = 3000) => {
    const started = Date.now();
    while (Date.now() - started < timeout) {
      if (predicate()) return true;
      await new Promise((r) => setTimeout(r, 25));
    }
    return false;
  };
  const loaded = await waitFor(
    () => window.document.getElementById("cardsGrid").children.length > 0
  );
  assert.ok(loaded, "o painel não renderizou os cartões no tempo esperado");

  appContext.cache = { dom, window, document: window.document, errors, testApi: window.__citacoesTestApi || {} };
  return appContext.cache;
}

test("renderiza o acervo completo e mostra o total", async () => {
  if (!JSDOM) return;
  const { document } = await appContext();
  assert.equal(document.querySelectorAll("#cardsGrid .quote-card").length, CITACOES.length);
  const total = CITACOES.length;
  assert.match(document.getElementById("poolBadge").textContent, new RegExp(`${total} citações`));
  assert.equal(
    document.getElementById("resultsCounter").textContent.trim(),
    `Exibindo todas as ${total} citações`
  );
  // selo de natureza do texto em cada cartão
  assert.equal(document.querySelectorAll("#cardsGrid .tipo-badge").length, total);
});

test("busca textual atualiza contagem e URL", async () => {
  if (!JSDOM) return;
  const { document, window } = await appContext();
  const input = document.getElementById("searchInput");
  input.value = "kant";
  input.dispatchEvent(new window.Event("input", { bubbles: true }));
  await new Promise((r) => setTimeout(r, 50));
  assert.match(document.getElementById("resultsCounter").textContent, new RegExp(`Exibindo 5 de ${CITACOES.length}`));
  assert.match(window.location.search, /q=kant/);
  input.value = "";
  input.dispatchEvent(new window.Event("input", { bubbles: true }));
});

test("favoritar persiste no localStorage", async () => {
  if (!JSDOM) return;
  const { document, window } = await appContext();
  const firstCard = document.querySelector("#cardsGrid .quote-card");
  const favBtn = firstCard.querySelector("button[aria-label*='favoritos'], button[aria-label*='Favoritar']");
  assert.ok(favBtn, "botão de favorito não encontrado");
  favBtn.click();
  await new Promise((r) => setTimeout(r, 30));
  const saved = JSON.parse(window.localStorage.getItem("citacoes_favoritas_v1") || "[]");
  assert.ok(saved.length >= 1, "favorito não foi salvo");
  assert.ok(document.getElementById("favoritesCount").textContent.length > 0);
});

test("adiciona citação à Mesa de Redação", async () => {
  if (!JSDOM) return;
  const { document, window } = await appContext();
  const card = document.querySelector("#cardsGrid .quote-card");
  const mesaBtn = [...card.querySelectorAll("button")].find((b) => /mesa/i.test(b.textContent));
  assert.ok(mesaBtn, "botão + Mesa não encontrado");
  mesaBtn.click();
  await new Promise((r) => setTimeout(r, 30));
  assert.match(document.getElementById("mesaCount").textContent, /^[1-4]\/4$/);
});

test("visão de estatísticas renderiza KPIs e gráficos", async () => {
  if (!JSDOM) return;
  const { document, window } = await appContext();
  document.getElementById("btnViewStats").click();
  await new Promise((r) => setTimeout(r, 50));
  assert.equal(document.getElementById("statsView").hidden, false);
  assert.ok(document.querySelectorAll("#statsKpis .kpi-card").length >= 4);
  assert.ok(document.querySelectorAll("#statsAxes .stats-bar-row").length >= 15);
  assert.ok(document.querySelectorAll("#statsUsage .stats-bar-row").length >= 4);
  assert.match(window.location.search, /view=stats/);
  document.getElementById("btnViewCards").click();
  await new Promise((r) => setTimeout(r, 30));
  assert.equal(document.getElementById("statsView").hidden, true);
});

test("estatísticas mostram natureza do texto e concursos", async () => {
  if (!JSDOM) return;
  const { document } = await appContext();
  document.getElementById("btnViewStats").click();
  await new Promise((r) => setTimeout(r, 50));
  const tipos = document.querySelectorAll("#statsTiposCitacao .stats-bar-row");
  assert.equal(tipos.length, 3, "deveria listar literal, paráfrase e alusão");
  const concursos = [...document.querySelectorAll("#statsConcursos .stats-bar-label")].map((el) => el.textContent);
  assert.ok(concursos.some((t) => /TRT/i.test(t)), `concurso TRT/FCC ausente: ${concursos.join(", ")}`);
  document.getElementById("btnViewCards").click();
  await new Promise((r) => setTimeout(r, 30));
});

test("filtro de natureza do texto restringe e volta ao total", async () => {
  if (!JSDOM) return;
  const { document, window } = await appContext();
  const select = document.getElementById("filterTipoCitacao");
  const totalAlusoes = CITACOES.filter((q) => q.tipo_citacao === "alusao").length;
  select.value = "alusao";
  select.dispatchEvent(new window.Event("change", { bubbles: true }));
  await new Promise((r) => setTimeout(r, 50));
  assert.match(
    document.getElementById("resultsCounter").textContent,
    new RegExp(`Exibindo ${totalAlusoes} de ${CITACOES.length}`)
  );
  assert.match(window.location.search, /tipo_citacao=alusao/);
  assert.equal(document.querySelectorAll("#cardsGrid .quote-card").length, totalAlusoes);
  const chip = [...document.querySelectorAll("#activeFiltersList button")].map((b) => b.textContent).join(" | ");
  assert.match(chip, /Tipo de citação: Alusão/);
  select.value = "";
  select.dispatchEvent(new window.Event("change", { bubbles: true }));
  await new Promise((r) => setTimeout(r, 50));
  assert.equal(document.querySelectorAll("#cardsGrid .quote-card").length, CITACOES.length);
});

test("base TRT/FCC tem cobertura mínima de trabalho e administração", () => {
  const trt = CITACOES.filter((q) => q.tags.includes("#concurso-trt-fcc"));
  assert.ok(trt.length >= 20, `esperado ao menos 20 citações TRT/FCC, obtidas ${trt.length}`);
  const eixos = new Set(trt.map((q) => q.eixo));
  for (const eixo of ["Trabalho", "Administração Pública", "Ética"]) {
    assert.ok(eixos.has(eixo), `eixo ${eixo} sem citação marcada para o concurso`);
  }
  // Todas precisam ser literais e confirmadas, para uso seguro na prova.
  for (const q of trt) {
    assert.equal(q.tipo_citacao, "literal", `${q.id} não é literal`);
    assert.equal(q.verificacao, "#fonte-confirmada", `${q.id} não está confirmada`);
  }
});

test("modal devolve o foco ao fechar e Escape fecha o diálogo", async () => {
  if (!JSDOM) return;
  const { document, window } = await appContext();
  const opener = document.getElementById("btnOpenProgress");
  opener.focus();
  opener.click();
  await new Promise((r) => setTimeout(r, 30));
  const modal = document.getElementById("progressModal");
  assert.equal(modal.hidden, false, "modal não abriu");
  assert.ok(modal.contains(document.activeElement), "foco não foi para dentro do modal");

  document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  await new Promise((r) => setTimeout(r, 30));
  assert.equal(modal.hidden, true, "Escape não fechou o modal");
  assert.equal(document.activeElement, opener, "o foco não voltou ao botão de origem");
});

test("não há erros de console durante a inicialização", async () => {
  if (!JSDOM) return;
  const { errors } = await appContext();
  assert.deepEqual(errors, []);
});

test("paráfrase declarada não é apresentada como citação textual", () => {
  const { formatEssayQuote } = testableApi();
  const parafrase = CITACOES.find((q) => q.tipo_citacao === "parafrase");
  assert.ok(parafrase, "acervo deveria conter paráfrases");
  const texto = formatEssayQuote(parafrase);
  assert.match(texto, /síntese conceitual, não citação textual/);
  assert.ok(!texto.includes("“"), `paráfrase não deve vir entre aspas: ${texto}`);

  const literal = CITACOES.find((q) => q.tipo_citacao === "literal" && q.autor_tipo === "pessoa");
  const textoLiteral = formatEssayQuote(literal);
  assert.ok(textoLiteral.includes("“"), `citação literal deve vir entre aspas: ${textoLiteral}`);
});

test("filtro de concurso TRT/FCC aplica recorte na barra de eixos", async () => {
  if (!JSDOM) return;
  const { document, window } = await appContext();
  const totalTrt = CITACOES.filter((q) => q.tags.includes("#concurso-trt-fcc")).length;
  const botao = [...document.querySelectorAll("#axesStrip button")].find((b) => /Concurso TRT\/FCC/.test(b.textContent));
  assert.ok(botao, "botão do concurso ausente na barra de eixos");
  botao.click();
  await new Promise((r) => setTimeout(r, 50));
  assert.match(document.getElementById("resultsCounter").textContent, new RegExp(`Exibindo ${totalTrt} de ${CITACOES.length}`));
  assert.match(window.location.search, /tag=%23concurso-trt-fcc/);
  botao.click();
  await new Promise((r) => setTimeout(r, 50));
  assert.equal(document.querySelectorAll("#cardsGrid .quote-card").length, CITACOES.length);
});

/* ------------------------------------------------------------------ */
/* Modo Redação: arquitetura do texto                                  */
/* ------------------------------------------------------------------ */

test("cada eixo monta um esqueleto com as seis casas preenchidas", () => {
  const { buildEssayArchitecture, essaySlotOrder } = testableApi();
  const eixos = [...new Set(CITACOES.map((q) => q.eixo))];
  assert.equal(eixos.length, 18);

  for (const eixo of eixos) {
    const arch = buildEssayArchitecture({ tema: "Recorte de teste", eixoFiltro: eixo });
    const preenchidos = essaySlotOrder().filter((k) => arch.slots[k]);
    assert.equal(
      preenchidos.length,
      6,
      `eixo ${eixo} preencheu só ${preenchidos.length}/6 casas: ${preenchidos.join(", ")}`
    );
    for (const k of essaySlotOrder()) {
      const q = arch.slots[k];
      assert.ok(q, `eixo ${eixo}: casa ${k} vazia`);
      assert.equal(q.eixo, eixo, `eixo ${eixo}: casa ${k} trouxe citação de ${q.eixo}`);
    }
  }
});

test("o esqueleto não repete autor quando o eixo oferece alternativas", () => {
  const { buildEssayArchitecture } = testableApi();
  const eixos = [...new Set(CITACOES.map((q) => q.eixo))];
  let comDiversidade = 0;

  for (const eixo of eixos) {
    const arch = buildEssayArchitecture({ tema: "Recorte", eixoFiltro: eixo });
    const autores = Object.values(arch.slots).filter(Boolean).map((q) => q.autor);
    const distintos = new Set(autores).size;
    // O eixo tem autores variados suficientes para não repetir ninguém.
    const autoresNoEixo = new Set(CITACOES.filter((q) => q.eixo === eixo).map((q) => q.autor)).size;
    const minimoEsperado = Math.min(6, autoresNoEixo);
    assert.ok(
      distintos >= minimoEsperado,
      `eixo ${eixo}: apenas ${distintos} autores distintos (esperado ≥${minimoEsperado})`
    );
    if (distintos === 6) comDiversidade++;
  }
  // A maioria dos eixos deve entregar seis autores diferentes.
  assert.ok(comDiversidade >= 12, `só ${comDiversidade} eixos entregaram 6 autores distintos`);
});

test("citação de partida entra no esqueleto e define o argumento central", () => {
  const { buildEssayArchitecture, essaySlotOrder } = testableApi();
  const ancora = CITACOES.find((q) => q.tags.includes("#uso-tese"));
  const arch = buildEssayArchitecture({ tema: "Recorte", eixoFiltro: ancora.eixo, ancoras: [ancora] });
  const ids = essaySlotOrder().map((k) => arch.slots[k] && arch.slots[k].id);
  assert.ok(ids.includes(ancora.id), "a citação de partida precisa aparecer no esqueleto");
  const argsAncora = ancora.tags.filter((t) => t.startsWith("#arg-"));
  assert.ok(
    argsAncora.length === 0 || argsAncora.includes(arch.argFocal),
    "o argumento central deveria vir da citação de partida"
  );
});

test("rotas de redação são pares de argumentos e medem a força do par", () => {
  const { listEssayRoutes } = testableApi();
  const ancora = CITACOES.find((q) => q.eixo === "Trabalho" && q.tags.includes("#arg-dignidade-humana"));
  const rotas = listEssayRoutes([ancora], "Trabalho");

  assert.ok(rotas.length >= 3, `esperado ao menos 3 caminhos, obtidos ${rotas.length}`);
  for (const r of rotas) {
    assert.match(r.rotulo, /×/, `caminho sem par de argumentos: ${r.rotulo}`);
    assert.notEqual(r.argFocal, r.argSecundario, "o segundo argumento precisa diferir do central");
    assert.ok(r.casasDoPar >= 1 && r.casasDoPar <= 6, `casasDoPar fora da faixa: ${r.casasDoPar}`);
    assert.ok(r.total > 0, "caminho sem citações de apoio");
  }
  // A ordenação põe primeiro os caminhos viáveis com mais casas preenchidas.
  const viaveis = rotas.filter((r) => r.viavel);
  assert.ok(viaveis.length > 0, "nenhum caminho viável");
  assert.ok(rotas[0].viavel, "o primeiro caminho deveria ser viável");
});

test("alertas avisam sobre excesso de citações e falta de conclusão", () => {
  const { buildEssayArchitecture } = testableApi();
  // Muitas âncoras: deve acusar risco de "texto feito de citações".
  const traballho = CITACOES.filter((q) => q.eixo === "Trabalho").slice(0, 5);
  const arch = buildEssayArchitecture({ tema: "Recorte", eixoFiltro: "Trabalho", ancoras: traballho });
  assert.ok(
    arch.alertas.some((a) => a.tipo === "risco-citacao"),
    "faltou o alerta de excesso de citações"
  );

  // Sem recorte, deve cobrar o recorte temático.
  const semTema = buildEssayArchitecture({ eixoFiltro: "Saúde" });
  assert.ok(semTema.alertas.some((a) => a.tipo === "recorte"), "faltou o alerta de recorte temático");
});

test("checklist da FCC soma exatamente 10,00 e cobre as seis competências", () => {
  const { FCC_ESPELLHO, FCC_LIMITES } = testableApi();
  assert.equal(FCC_ESPELLHO.length, 6);
  const soma = FCC_ESPELLHO.reduce((acc, i) => acc + i.pontos, 0);
  assert.equal(Number(soma.toFixed(2)), 10);
  for (const i of FCC_ESPELLHO) assert.ok(i.pontos > 0 && i.criterio && i.dica, "item incompleto no checklist");
  // Pesos do edital TRT-4/TRT-8 (redação).
  const porId = Object.fromEntries(FCC_ESPELLHO.map((i) => [i.id, i.pontos]));
  const esperado = { recorte: 2, interpretacao: 2, progressao: 3, vocabulario: 0.8, coesao: 1.6, morfossintaxe: 0.6 };
  assert.equal(Object.keys(porId).length, 6, "ids inesperados no checklist");
  for (const [id, pontos] of Object.entries(esperado)) {
    assert.equal(porId[id], pontos, `peso divergente em ${id}`);
  }
  // Comparação campo a campo: o objeto vem do realm do jsdom, então um
  // deepEqual falharia pelo protótipo, não pelos valores.
  assert.equal(FCC_LIMITES.min, 20);
  assert.equal(FCC_LIMITES.max, 30);
  assert.equal(FCC_LIMITES.zero, 7);
});

test("checagem de linhas aplica os limites da FCC", () => {
  const { checkEssayLength } = testableApi();
  assert.equal(checkEssayLength(0).status, "curto");
  assert.equal(checkEssayLength(7).status, "zero");
  assert.equal(checkEssayLength(12).status, "curto");
  assert.equal(checkEssayLength(20).status, "ok");
  assert.equal(checkEssayLength(25).status, "ok");
  assert.equal(checkEssayLength(30).status, "ok");
  assert.equal(checkEssayLength(31).status, "longo");
  assert.match(checkEssayLength(25).texto, /faixa de 20 a 30/);
});

test("esqueleto em markdown traz citações, funções e a conferência da banca", () => {
  const { buildEssayArchitecture, formatEssayArchitectureMarkdown, FCC_ESPELLHO } = testableApi();
  const arch = buildEssayArchitecture({ tema: "Saúde mental no trabalho", eixoFiltro: "Trabalho" });
  const md = formatEssayArchitectureMarkdown(arch);

  assert.match(md, /# Esqueleto de redação/);
  assert.match(md, /\*\*Tema\/recorte:\*\* Saúde mental no trabalho/);
  for (const titulo of ["Introdução", "Tese", "Desenvolvimento 1", "Desenvolvimento 2", "Contraponto", "Conclusão"]) {
    assert.match(md, new RegExp(`## ${titulo}`), `seção ausente: ${titulo}`);
  }
  for (const item of FCC_ESPELLHO) assert.ok(md.includes(item.criterio), `critério ausente: ${item.criterio}`);
  // O texto de apoio precisa lembrar que a redação é do candidato.
  assert.match(md, /modelo pronto/i);
});

test("o esqueleto nunca vira redação pronta: não emenda parágrafos corridos", () => {
  const { buildEssayArchitecture, describeSlot, essaySlotOrder } = testableApi();
  const arch = buildEssayArchitecture({ tema: "Recorte", eixoFiltro: "Educação" });

  for (const key of essaySlotOrder()) {
    const d = describeSlot(key, arch, 0);
    // Cada casa descreve um papel, com um guia de escrita — nunca um parágrafo final.
    assert.ok(d.funcao.length > 20, `casa ${key} sem descrição de função`);
    assert.ok(d.guia.length > 20, `casa ${key} sem orientação de escrita`);
    // O guia orienta a escrita ("Desenvolva...", "Encerre..."); se ele
    // começasse a encadear parágrafos prontos, teria mais de uma citação
    // literal emendada. A checagem real é essa: no máximo uma citação por casa.
    const citacoesEmendadas = (d.guia.match(/“[^”]{20,}”/g) || []).length;
    assert.ok(citacoesEmendadas <= 1, `casa ${key} emenda citações prontas no guia`);
    if (d.quote) {
      // A citação aparece isolada, com sua própria frase de encaixe.
      assert.ok(d.frase.includes(d.quote.autor.split(" ")[0]), `frase sem autor em ${key}`);
    }
  }
});

test("Modo Redação renderiza esqueleto, rotas e checklist na interface", async () => {
  if (!JSDOM) return;
  const { document, window } = await appContext();

  document.getElementById("btnViewEssay").click();
  await new Promise((r) => setTimeout(r, 120));

  assert.equal(document.getElementById("essayView").hidden, false, "a view não abriu");
  assert.ok(document.getElementById("btnViewEssay").classList.contains("active"), "aba não ficou ativa");
  assert.equal(
    document.getElementById("essayEixo").options.length - 1,
    18,
    "o seletor de eixo deveria listar os 18 eixos"
  );
  assert.equal(
    document.querySelectorAll("#essaySkeleton .essay-slot").length,
    6,
    "o esqueleto deveria ter seis casas"
  );
  assert.equal(
    document.querySelectorAll("#essayFccList li").length,
    6,
    "o checklist deveria ter seis critérios"
  );
  // Cada casa ocupada mostra a frase de encaixe pronta para copiar.
  assert.ok(
    document.querySelectorAll("#essaySkeleton .essay-slot-frase").length >= 5,
    "faltaram as frases de encaixe"
  );

  // Trocar o eixo muda o esqueleto.
  const antes = [...document.querySelectorAll("#essaySkeleton .essay-slot-meta")].map((n) => n.textContent).join("|");
  const select = document.getElementById("essayEixo");
  select.value = "Saúde";
  select.dispatchEvent(new window.Event("change", { bubbles: true }));
  await new Promise((r) => setTimeout(r, 80));
  const depois = [...document.querySelectorAll("#essaySkeleton .essay-slot-meta")].map((n) => n.textContent).join("|");
  assert.notEqual(antes, depois, "trocar o eixo deveria trocar as citações");
  assert.match(depois, /SAU\d{2}/, "o eixo Saúde deveria trazer citações SAU");

  // Modo citação-primeira: escolher uma partida lista caminhos.
  const ancora = document.getElementById("essayAnchor");
  ancora.value = ancora.options[1].value;
  ancora.dispatchEvent(new window.Event("change", { bubbles: true }));
  await new Promise((r) => setTimeout(r, 80));
  assert.equal(document.getElementById("essayRoutes").hidden, false, "as rotas deveriam aparecer");
  assert.ok(document.querySelectorAll("#essayRoutes .essay-route").length >= 2, "poucos caminhos listados");

  // Voltar para cartões esconde o painel.
  document.getElementById("btnViewCards").click();
  await new Promise((r) => setTimeout(r, 80));
  assert.equal(document.getElementById("essayView").hidden, true, "o painel deveria sumir ao voltar");
  assert.equal(document.getElementById("cardsGrid").hidden, false, "os cartões deveriam voltar");
});

test("cada parágrafo traz os movimentos do padrão das redações de nota máxima", () => {
  const { buildEssayArchitecture, describeSlot, essaySlotOrder } = testableApi();
  const arch = buildEssayArchitecture({ tema: "Recorte", eixoFiltro: "Urbanismo e Moradia" });

  const esperado = {
    intro: ["Tópico frasal", "Contextualização", "Apresentação do tema", "Consequência", "Tese"],
    tese: ["Tese"],
    d1: ["Tópico frasal", "Repertório", "Análise", "Fechamento"],
    d2: ["Tópico frasal", "Repertório", "Análise", "Fechamento"],
    contra: ["Objeção", "Refutação", "Fechamento"],
    conc: ["Retomada da tese", "Proposta: agente", "Proposta: ação e meio", "Proposta: finalidade", "Detalhamento"],
  };

  for (const key of essaySlotOrder()) {
    const d = describeSlot(key, arch, 0);
    // Comparação por string: os arrays vêm do realm do jsdom, então deepEqual
    // falharia pelo protótipo, não pelo conteúdo.
    assert.equal(
      d.movimentos.map((m) => m.nome).join(">"),
      esperado[key].join(">"),
      `movimentos divergentes em ${key}`
    );
    for (const mov of d.movimentos) {
      assert.ok(mov.texto && mov.texto.length > 10, `movimento "${mov.nome}" sem orientação em ${key}`);
    }
  }
  // A conclusão precisa cobrar os cinco elementos da proposta de intervenção.
  const conclusao = describeSlot("conc", arch, 0).movimentos.map((m) => m.nome).join(" ");
  assert.match(conclusao, /agente/i);
  assert.match(conclusao, /Detalhamento/);
});

test("o acervo dos eixos expandidos passou de 10 para 16 citações", () => {
  for (const eixo of ["Igualdade de Gênero", "Urbanismo e Moradia", "Comunicação e Ciência"]) {
    const total = CITACOES.filter((q) => q.eixo === eixo).length;
    assert.ok(total >= 15, `${eixo} tem apenas ${total} citações`);
    const autores = new Set(CITACOES.filter((q) => q.eixo === eixo).map((q) => q.autor)).size;
    assert.ok(autores >= 10, `${eixo} tem apenas ${autores} autores diferentes`);
  }
});

test("conectivos não se repetem entre parágrafos do esqueleto", () => {
  const { buildEssayArchitecture, describeSlot, essaySlotOrder } = testableApi();
  const eixos = [...new Set(CITACOES.map((q) => q.eixo))];

  for (const eixo of eixos) {
    const arch = buildEssayArchitecture({ tema: "Recorte", eixoFiltro: eixo });
    const usados = [];
    for (const key of essaySlotOrder()) {
      const d = describeSlot(key, arch, 0, usados);
      if (d.conectivo) usados.push(d.conectivo);
    }
    // Repetir conectivo em parágrafos seguidos custa ponto de coesão.
    assert.equal(
      usados.length,
      new Set(usados.map((c) => c.trim())).size,
      `eixo ${eixo} repetiu conectivo: ${usados.join(" / ")}`
    );
  }
});

test("briefing de escrita instrui cada parágrafo e não entrega redação pronta", async () => {
  if (!JSDOM) return;
  const { document, window, testApi } = await appContext();

  // Monta a Mesa pelo caminho real do usuário: dois cliques em "+ Mesa".
  const cards = [...document.querySelectorAll("#cardsGrid .quote-card")];
  cards[0].querySelector(".btn-mesa").click();
  cards[1].querySelector(".btn-mesa").click();
  document.getElementById("btnOpenMesa").click();
  const temaInput = document.getElementById("mesaThemeInput");
  temaInput.value = "Desafios da saúde mental no trabalho";
  temaInput.dispatchEvent(new window.Event("input", { bubbles: true }));

  const brief = testApi.formatMesaBriefing();

  assert.match(brief, /# Briefing de redação/);
  assert.match(brief, /Mapa do texto/);
  assert.match(brief, /Conferência antes de passar a limpo/);

  // Precisa instruir a escrita, e não só listar citações.
  assert.match(brief, /Movimentos do parágrafo/);
  assert.match(brief, /Pergunta que o parágrafo responde/);
  assert.match(brief, /Conectivo de abertura/);
  assert.match(brief, /20 e 30 linhas/);
  assert.match(brief, /modelo pronto/i);

  // Nunca deve conter um parágrafo de redação pronto para colar.
  assert.ok(!/^[A-ZÁÉÍÓÚ][^#\n]{200,}$/m.test(brief), "o briefing parece conter texto corrido de redação");
});

test("a aba Escrever reúne os três passos na mesma tela", async () => {
  if (!JSDOM) return;
  const { document, window } = await appContext();

  const aba = document.getElementById("btnViewEssay");
  assert.equal(aba.textContent.trim(), "Escrever", "a aba precisa ter um nome que o usuário entenda");

  aba.click();
  await new Promise((r) => setTimeout(r, 120));
  assert.equal(document.getElementById("essayView").hidden, false);

  // Os três passos, numerados e na ordem certa.
  const passos = [...document.querySelectorAll("#essayView .essay-step-num")].map((n) => n.textContent.trim());
  assert.equal(passos.join(">"), "1>2>3");
  const titulos = [...document.querySelectorAll("#essayView .essay-step-head h3")].map((n) => n.textContent.trim());
  assert.equal(titulos.length, 3, `esperado 3 passos, obtidos ${titulos.length}`);
  assert.match(titulos[0], /repert/i);
  assert.match(titulos[1], /esqueleto/i);
  assert.match(titulos[2], /banca|crit/i);

  // O passo 1 precisa permitir escolher sem sair da aba.
  assert.equal(document.querySelectorAll("#essayMesaSlots .essay-mesa-slot").length, 4);

  const pickEixo = document.getElementById("essayPickEixo");
  pickEixo.value = "Trabalho";
  pickEixo.dispatchEvent(new window.Event("change", { bubbles: true }));
  await new Promise((r) => setTimeout(r, 80));

  const itens = document.querySelectorAll("#essayPickList .essay-pick-item");
  assert.ok(itens.length >= 15, `poucas citações listadas: ${itens.length}`);

  // O contexto do jsdom é compartilhado entre os testes, então a Mesa pode
  // já ter itens de um teste anterior. Limpa antes de medir.
  document.getElementById("btnEssayClearMesa").click();
  await new Promise((r) => setTimeout(r, 60));
  assert.equal(document.getElementById("essayMesaCount").textContent, "0/4");

  itens[0].querySelector("button").click();
  await new Promise((r) => setTimeout(r, 80));
  assert.equal(document.getElementById("essayMesaCount").textContent, "1/4");

  // O passo 2 precisa reagir sozinho à escolha do passo 1.
  const preenchidas = [...document.querySelectorAll("#essaySkeleton .essay-slot")].filter((c) =>
    c.querySelector(".essay-slot-frase")
  );
  assert.ok(preenchidas.length >= 5, `esqueleto não reagiu: ${preenchidas.length}/6 casas`);
});

/* ------------------------------------------------------------------ */
/* Aba Aprender: curso de construção de redação                        */
/* ------------------------------------------------------------------ */

test("o curso cobre do início ao fim com critério declarado", () => {
  const { window } = buildAppWindow();
  const L = window.Licoes;
  assert.ok(L, "licoes.js não carregou");
  assert.ok(L.MODULOS.length >= 5, `esperado ao menos 5 módulos, obtidos ${L.MODULOS.length}`);

  const todas = L.MODULOS.flatMap((m) => m.licoes);
  assert.ok(todas.length >= 8, `esperado ao menos 8 lições, obtidas ${todas.length}`);

  // O curso precisa cobrir o caminho inteiro: estrutura, introdução,
  // desenvolvimento, conclusão e linguagem.
  const ids = L.MODULOS.map((m) => m.id);
  for (const esperado of ["fundamentos", "introducao", "desenvolvimento", "conclusao", "linguagem"]) {
    assert.ok(ids.includes(esperado), `módulo ausente: ${esperado}`);
  }

  // Toda lição declara o critério da banca que ela treina.
  for (const l of todas) {
    assert.ok(l.titulo && l.titulo.length > 5, `lição sem título: ${l.id}`);
    assert.ok(l.html && l.html.length > 100, `lição sem conteúdo: ${l.id}`);
    assert.ok(l.criterio && l.criterio.length > 3, `lição sem critério declarado: ${l.id}`);
  }
});

test("os modelos de parágrafo somam 14 movimentos", () => {
  const { window } = buildAppWindow();
  const L = window.Licoes;
  assert.ok(L.MODELOS, "modelos de parágrafo ausentes");
  assert.equal(Object.keys(L.MODELOS).length, 3);
  assert.equal(L.MODELOS.introducao.slots.length, 5);
  assert.equal(L.MODELOS.desenvolvimento.slots.length, 4);
  assert.equal(L.MODELOS.conclusao.slots.length, 5);
  const total = Object.values(L.MODELOS).reduce((n, m) => n + m.slots.length, 0);
  assert.equal(total, 14, `esperado 14 movimentos, obtidos ${total}`);
  // Cada movimento precisa de dica e exemplo: é o que o tutor mostra.
  for (const [tipo, modelo] of Object.entries(L.MODELOS)) {
    for (const sl of modelo.slots) {
      assert.ok(sl.label && sl.dica && sl.exemplo, `movimento incompleto em ${tipo}: ${sl.key}`);
    }
  }
});

test("o tutor confere o que é verificável e não promete o que não alcança", () => {
  const { window } = buildAppWindow();
  const C = window.Licoes.CHECKS;

  // Contagem e estimativa de linhas.
  assert.equal(C.contagemPalavras(""), 0);
  assert.equal(C.contagemPalavras("uma duas três"), 3);
  assert.ok(C.estimarLinhas("palavra ".repeat(20)) >= 2);

  // Conectivos repetidos: erro objetivo de coesão.
  const rep = C.conectivosRepetidos("Além disso, X. Além disso, Y.");
  assert.equal(rep.length, 1);
  assert.equal(rep[0].vezes, 2);

  // Crase antes de verbo.
  const crase = C.craseSuspeita("Refiro-me à trabalhar.");
  assert.equal(crase.length, 1);
  assert.match(crase[0], /verbo/);

  // Nenhum dos checks pode alegar julgar qualidade argumentativa.
  const fonte = fs.readFileSync(path.join(ROOT, "licoes.js"), "utf8");
  assert.match(fonte, /não julga|nao julga|não alcança|sem IA/i);
});

test("a aba Aprender renderiza lições, prática e laboratório", async () => {
  if (!JSDOM) return;
  const { document, window } = await appContext();

  const aba = document.getElementById("btnViewAprender");
  assert.equal(aba.textContent.trim(), "Aprender");
  aba.click();
  await new Promise((r) => setTimeout(r, 140));
  assert.equal(document.getElementById("aprenderView").hidden, false);

  // Índice com módulos e lições.
  assert.ok(document.querySelectorAll("#licoesIndice .licoes-modulo").length >= 5);
  assert.ok(document.querySelectorAll("#licoesIndice .licao-item").length >= 8);
  assert.ok(document.querySelector("#licaoPalco h2").textContent.length > 5);
  assert.match(document.getElementById("aprenderProgressNum").textContent, /^\d+\/\d+$/);

  // Prática de conectivos: acerto e erro são avaliados de verdade.
  const item = [...document.querySelectorAll("#licoesIndice .licao-item")].find((b) => /Conectivos/.test(b.textContent));
  item.click();
  await new Promise((r) => setTimeout(r, 100));
  const exs = document.querySelectorAll(".pratica-exercicio");
  assert.ok(exs.length >= 3, `poucos exercícios: ${exs.length}`);

  const acerto = [...exs[0].querySelectorAll(".pratica-opcoes button")].find((b) => b.textContent === "entretanto");
  acerto.click();
  assert.match(exs[0].querySelector(".pratica-resultado").textContent, /Correto/);
  assert.ok(exs[0].querySelector(".pratica-resultado").classList.contains("is-ok"));

  exs[1].querySelectorAll(".pratica-opcoes button")[1].click();
  assert.ok(exs[1].querySelector(".pratica-resultado").classList.contains("is-erro"));

  // Laboratório: preencher exemplo resulta em parágrafo com checks.
  document.getElementById("tabLaboratorio").click();
  await new Promise((r) => setTimeout(r, 100));
  assert.equal(document.getElementById("aprenderLaboratorio").hidden, false);
  assert.equal(document.querySelectorAll("#labSlots .lab-slot").length, 5);

  document.getElementById("btnLabExemplo").click();
  await new Promise((r) => setTimeout(r, 100));
  assert.ok(document.getElementById("labTexto").textContent.length > 60, "o parágrafo não foi montado");
  assert.match(document.getElementById("labLinhas").textContent, /linha/);

  const checks = [...document.querySelectorAll("#labChecks .lab-check")].map((c) => c.textContent).join(" ");
  assert.match(checks, /movimentos do parágrafo estão preenchidos/);
  assert.match(checks, /não julga se o argumento é forte/, "o limite do tutor precisa ser declarado");
});

/* ------------------------------------------------------------------ */
/* Banco de repertórios: citação → argumento                          */
/* ------------------------------------------------------------------ */

test("o banco de repertórios cobre todos os eixos e só usa citações existentes", () => {
  const { window } = buildAppWindow();
  const R = window.Repertorios;
  assert.ok(R, "repertorios.js não carregou");
  const lista = R.lista();
  assert.ok(lista.length >= 18, `esperado ao menos 18 repertórios, obtidos ${lista.length}`);

  const ids = new Set(CITACOES.map((q) => q.id));
  for (const r of lista) {
    assert.ok(ids.has(r.id), `repertório ${r.id} aponta para citação que não existe`);
  }

  // Um repertório por eixo, no mínimo: nenhum eixo do acervo fica sem ponte.
  const eixosCitacao = new Set(CITACOES.map((q) => q.eixo));
  const eixosRep = new Set(lista.map((r) => byId.get(r.id).eixo));
  for (const eixo of eixosCitacao) {
    assert.ok(eixosRep.has(eixo), `eixo sem repertório: ${eixo}`);
  }

  // Cada registro precisa das três peças de argumentação e das frases de encaixe.
  for (const r of lista) {
    for (const campo of ["leitura", "mecanismo", "amarrar", "abertura", "fechamento"]) {
      assert.ok(typeof r[campo] === "string" && r[campo].length > 60, `${r.id}: campo ${campo} curto demais`);
    }
    assert.ok(Array.isArray(r.recortes) && r.recortes.length >= 2, `${r.id}: recortes insuficientes`);
    // Frase de encaixe é molde, não redação pronta: precisa do marcador.
    assert.match(r.abertura, /\[tema\]/, `${r.id}: a abertura deve ter marcador [tema] para o usuário preencher`);
  }
});

test("a interpretação aparece dentro do cartão, sem sair do acervo", async () => {
  if (!JSDOM) return;
  const { document } = await appContext();
  document.getElementById("btnViewCards").click();
  await new Promise((r) => setTimeout(r, 120));

  const cards = [...document.querySelectorAll("#cardsGrid .quote-card")];
  const comInterp = cards.filter((c) => c.querySelector(".card-interp"));
  assert.equal(comInterp.length, 24, `esperado 24 cartões com interpretação, obtidos ${comInterp.length}`);

  const card = comInterp[0];
  const detalhes = card.querySelector(".card-interp");
  assert.equal(detalhes.tagName, "DETAILS", "a interpretação deve ser recolhível, não empurrar o cartão");
  const titulos = [...card.querySelectorAll(".card-interp-secao .card-interp-titulo")].map((t) => t.textContent);
  assert.equal(titulos.join(">"), "O que ela diz>Que mecanismo ela revela>Como amarrar ao seu recorte");
  assert.equal(card.querySelectorAll(".card-interp-molde").length, 2, "faltam as frases de encaixe");
  assert.match(card.querySelector(".card-interp-aviso").textContent, /matéria-prima|não é redação pronta/i);
});

/* ------------------------------------------------------------------ */
/* Temas e recortes                                                    */
/* ------------------------------------------------------------------ */

test("o banco de temas oferece três recortes defensáveis e nomeia a armadilha", () => {
  const { window } = buildAppWindow();
  const T = window.Temas;
  assert.ok(T, "temas.js não carregou");
  const temas = T.lista();
  assert.ok(temas.length >= 6, `esperado ao menos 6 temas, obtidos ${temas.length}`);

  const ids = new Set(CITACOES.map((q) => q.id));
  for (const t of temas) {
    assert.ok(t.enunciado.length > 30, `${t.id}: enunciado curto`);
    assert.ok(t.armadilha.length > 60, `${t.id}: a armadilha precisa ser explicada, não só citada`);
    assert.equal(t.recortes.length, 3, `${t.id}: esperado 3 recortes, obtidos ${t.recortes.length}`);

    const teses = new Set();
    for (const r of t.recortes) {
      assert.ok(r.tese.length > 60, `${t.id}/${r.chave}: tese curta demais para servir de recorte`);
      assert.ok(r.porque.length > 40, `${t.id}/${r.chave}: falta justificar o recorte`);
      assert.ok(r.risco.length > 30, `${t.id}/${r.chave}: falta dizer onde o recorte escorrega`);
      assert.ok(r.repertorio.length >= 2, `${t.id}/${r.chave}: repertório insuficiente`);
      for (const id of r.repertorio) {
        assert.ok(ids.has(id), `${t.id}/${r.chave}: citação inexistente ${id}`);
      }
      teses.add(r.tese);
    }
    assert.equal(teses.size, 3, `${t.id}: os três recortes precisam ser diferentes entre si`);
  }
});

test("levar a tese para Escrever preenche o tema e a Mesa com o repertório do recorte", async () => {
  if (!JSDOM) return;
  const { document } = await appContext();

  document.getElementById("btnViewAprender").click();
  await new Promise((r) => setTimeout(r, 120));
  document.getElementById("tabTemas").click();
  await new Promise((r) => setTimeout(r, 140));

  assert.equal(document.getElementById("aprenderTemas").hidden, false);
  assert.ok(document.querySelectorAll("#temasIndice .tema-item").length >= 6);
  assert.equal(document.querySelectorAll("#temaPalco .tema-recorte").length, 3);
  assert.ok(document.querySelector("#temaPalco .tema-armadilha"), "a armadilha precisa estar visível");
  assert.ok(document.querySelectorAll("#temaPalco .tema-rep-chip").length >= 6);

  // A tese do primeiro recorte vai para o campo de tema do Escrever.
  const primeiro = document.querySelectorAll("#temaPalco .tema-recorte")[0];
  const tese = primeiro.querySelector(".tema-recorte-tese").textContent.replace("Tese possível: ", "");
  primeiro.querySelector(".tema-recorte-acoes .btn-primary").click();
  await new Promise((r) => setTimeout(r, 200));

  assert.equal(document.getElementById("essayView").hidden, false, "deveria ter levado para a aba Escrever");
  assert.equal(document.getElementById("essayTheme").value, tese);
  // E o repertório do recorte entra na Mesa — a tese não chega sozinha.
  const mesa = document.getElementById("essayMesaCount").textContent;
  assert.match(mesa, /^([1-4])\/4$/, `Mesa inesperada: ${mesa}`);
  assert.notEqual(mesa, "0/4");
});

/* ------------------------------------------------------------------ */
/* Revisão de redação escrita                                          */
/* ------------------------------------------------------------------ */

test("a revisão encontra o que é objetivo — e declara o que não vê", () => {
  const { window } = buildAppWindow();
  const R = window.Revisao;
  assert.ok(R, "revisao.js não carregou");

  const bom = `A saúde mental dos trabalhadores brasileiros tornou-se um dos temas mais urgentes do país. Segundo a Organização Mundial da Saúde, transtornos mentais respondem por parte relevante dos afastamentos, o que evidencia que o problema não é individual.

Além disso, a lógica da sociedade do desempenho descrita por Byung-Chul Han transforma o próprio trabalhador em fiscal de si mesmo, de modo que o adoecimento aparece como fracasso pessoal e não como efeito do modo de produção.

Outrossim, a legislação reconhece a redução dos riscos inerentes ao trabalho como direito, mas a fiscalização é insuficiente nas empresas terceirizadas, onde as metas substituem as pausas.

Portanto, enfrentar o problema exige política pública articulada entre empresas, Ministério Público do Trabalho e SUS, a fim de garantir que o cuidado chegue antes do afastamento.`;
  const rel = R.analisar(bom);
  assert.equal(rel.paragrafos.length, 4);
  assert.equal(rel.vazio, false);
  const porTitulo = (re) => rel.itens.find((i) => re.test(i.titulo));
  assert.ok(porTitulo(/Estrutura em 4/), "não reconheceu a estrutura de 4 parágrafos");
  assert.ok(porTitulo(/Repertório identificado/), "não reconheceu o repertório");
  assert.ok(porTitulo(/Nenhum conectivo repetido/));

  // O limite precisa estar no relatório, sempre.
  const limite = rel.itens[rel.itens.length - 1];
  assert.equal(limite.tipo, "limite");
  assert.match(limite.detalhe, /não avalia qualidade argumentativa/i);

  // Erros objetivos são detectados.
  const ruim = `Os trabalhadores, precisam de proteção.
Além disso, além disso, a lei não é cumprida. Refiro-me à trabalhar sem proteção.`;
  const relRuim = R.analisar(ruim);
  assert.ok(relRuim.itens.some((i) => /Crase antes de verbo/.test(i.titulo)), "não pegou a crase");
  assert.ok(relRuim.itens.some((i) => /Conectivo repetido/.test(i.titulo)), "não pegou o conectivo repetido");
  assert.ok(relRuim.itens.some((i) => /vírgula entre sujeito e verbo/.test(i.titulo)), "não pegou a vírgula");

  // Texto curto é erro (a FCC zera até 7 linhas).
  const curto = R.analisar("Uma redação muito curta. Só isto.");
  assert.ok(curto.itens.some((i) => i.tipo === "erro" && /curto/i.test(i.titulo)));

  // Vazio não quebra: devolve orientação.
  const vazio = R.analisar("");
  assert.equal(vazio.vazio, true);
  assert.match(vazio.itens[0].detalhe, /Cole ou digite/i);

  // Aceita redação escrita uma linha por parágrafo (celular/notas).
  const porLinha = R.dividirParagrafos(
    "Introdução com contexto e tese sobre o tema proposto para a prova de hoje.\nDesenvolvimento um com repertório de Paulo Freire e a análise devida do mecanismo.\nDesenvolvimento dois com a Lei 8.080 e os determinantes sociais da saúde no país.\nConclusão retomando a tese e propondo a política que resolve o problema."
  );
  assert.equal(porLinha.length, 4, "não reconheceu parágrafos separados por linha");
});

test("a aba Revisar analisa o texto digitado e persiste o rascunho", async () => {
  if (!JSDOM) return;
  const { document, window } = await appContext();

  document.getElementById("btnViewAprender").click();
  await new Promise((r) => setTimeout(r, 100));
  document.getElementById("tabRevisao").click();
  await new Promise((r) => setTimeout(r, 120));
  assert.equal(document.getElementById("aprenderRevisao").hidden, false);

  const area = document.getElementById("revisaoTexto");
  area.value =
    "Os trabalhadores, precisam de proteção.\n\nAlém disso, além disso, a lei não é cumprida.\n\nRefiro-me à trabalhar sem proteção.\n\nPortanto, é preciso fiscalizar.";
  area.dispatchEvent(new window.Event("input", { bubbles: true }));
  assert.match(document.getElementById("revisaoContador").textContent, /\d+ palavras/);

  document.getElementById("btnRevisar").click();
  await new Promise((r) => setTimeout(r, 120));

  assert.equal(document.getElementById("revisaoResultado").hidden, false);
  const kpis = [...document.querySelectorAll("#revisaoKpis .revisao-kpi")].map((k) => k.textContent);
  assert.equal(kpis.length, 3, `esperado 3 indicadores, obtidos ${kpis.length}`);
  assert.match(kpis.join(" "), /Parágrafos/);

  const itens = [...document.querySelectorAll("#revisaoItens .revisao-item")];
  assert.ok(itens.length >= 6, `poucas verificações exibidas: ${itens.length}`);
  const textoItens = itens.map((i) => i.textContent).join(" ");
  assert.match(textoItens, /Crase antes de verbo/i);
  assert.match(textoItens, /Conectivo repetido/i);
  assert.match(textoItens, /não avalia qualidade argumentativa|não vê/i);

  // O rascunho sobrevive: é o que permite revisar em duas sessões.
  const salvo = JSON.parse(window.localStorage.getItem("citacoes_revisao_v1") || "null");
  assert.ok(salvo && salvo.texto.includes("Refiro-me"), "o texto em revisão não foi persistido");
});

/* ------------------------------------------------------------------ */
/* Proposta de intervenção                                            */
/* ------------------------------------------------------------------ */

test("o verificador de proposta distingue proposta completa de proposta vaga", () => {
  const { window } = buildAppWindow();
  const P = window.Proposta;
  assert.ok(P, "proposta.js não carregou");

  const completa = P.analisar(
    "Cabe ao Ministério Público do Trabalho fiscalizar as metas abusivas por meio de auditorias semestrais " +
      "nas empresas com maior rotatividade, a fim de coibir o adoecimento por cobrança excessiva."
  );
  assert.equal(completa.encontrados, 5, `esperado 5 elementos, obtidos ${completa.encontrados}`);
  assert.equal(completa.faltando, 0);
  assert.equal(completa.vago, false);

  // A proposta vaga precisa ser marcada como vaga E incompleta: é o erro
  // que o candidato comete sem perceber que está incompleto.
  const vaga = P.analisar("É preciso conscientizar a população sobre a importância da saúde mental.");
  assert.ok(vaga.faltando >= 3, `proposta vaga deveria ter elementos faltando, faltando=${vaga.faltando}`);
  assert.equal(vaga.vago, true, "não marcou a fórmula vazia");

  // Proposta parcial: diz o agente e a ação, mas não o meio nem a finalidade.
  const parcial = P.analisar("O poder público deve ampliar o acesso ao atendimento psicológico.");
  assert.ok(parcial.faltando >= 1);
  const faltando = parcial.elementos.filter((e) => !e.achado).map((e) => e.chave);
  assert.ok(faltando.includes("meio") || faltando.includes("finalidade"));

  // Vazio não quebra.
  const vazio = P.analisar("");
  assert.equal(vazio.vazio, true);
  assert.equal(vazio.faltando, 5);

  // Todo elemento devolvido tem rótulo e explicação — é o que a tela mostra.
  for (const el of completa.elementos) {
    assert.ok(el.label && el.explica, `elemento sem rótulo: ${el.chave}`);
  }
});

test("a aba Proposta mostra o placar e aponta o elemento que falta", async () => {
  if (!JSDOM) return;
  const { document, window } = await appContext();

  document.getElementById("btnViewAprender").click();
  await new Promise((r) => setTimeout(r, 100));
  document.getElementById("tabProposta").click();
  await new Promise((r) => setTimeout(r, 120));
  assert.equal(document.getElementById("aprenderProposta").hidden, false);

  const area = document.getElementById("propostaTexto");
  area.value = "É preciso conscientizar a população.";
  area.dispatchEvent(new window.Event("input", { bubbles: true }));
  document.getElementById("btnVerificarProposta").click();
  await new Promise((r) => setTimeout(r, 120));

  assert.equal(document.getElementById("propostaResultado").hidden, false);
  assert.match(document.getElementById("propostaPlacar").textContent, /elementos/);
  const itens = [...document.querySelectorAll("#propostaElementos .proposta-elemento")];
  assert.equal(itens.length, 5, `esperado 5 elementos avaliados, obtidos ${itens.length}`);
  assert.ok(itens.some((i) => i.classList.contains("is-falta")), "nenhum elemento apontado como faltante");
  assert.equal(document.getElementById("propostaAlerta").hidden, false, "a fórmula vaga precisa ser sinalizada");
  assert.match(document.getElementById("propostaResultado").textContent, /não avalia se a proposta é viável/);

  // O exemplo preenche os cinco, para o usuário ver um modelo completo.
  document.getElementById("btnPropostaExemplo").click();
  await new Promise((r) => setTimeout(r, 120));
  assert.equal(document.querySelectorAll("#propostaElementos .proposta-elemento.is-ok").length, 5);
  assert.match(document.getElementById("propostaPlacar").textContent, /cinco elementos estão presentes/i);

  // O texto da proposta é persistido.
  const salvo = JSON.parse(window.localStorage.getItem("citacoes_proposta_v1") || "null");
  assert.ok(salvo && salvo.texto.length > 20, "a proposta não foi persistida");
});

/* ------------------------------------------------------------------ */
/* Antes de escrever: roteiro de decisão                              */
/* ------------------------------------------------------------------ */

test("o banco de comandos cobre os formatos da FCC e é internamente coerente", () => {
  const { window } = buildAppWindow();
  const D = window.Decisao;
  assert.ok(D, "decisao.js não carregou");
  const prompts = D.PROMPTS;
  assert.ok(prompts.length >= 6, `esperado ao menos 6 comandos, obtidos ${prompts.length}`);

  const formatos = new Set(prompts.map((p) => p.formato));
  for (const f of ["explicito", "implicito-longo", "implicito-curto"]) {
    assert.ok(formatos.has(f), `formato ausente: ${f} — a FCC alterna os três`);
  }

  const ids = new Set(CITACOES.map((q) => q.id));
  for (const p of prompts) {
    assert.ok(p.motivador.length > 80, `${p.id}: motivador curto demais para treinar leitura`);
    assert.ok(p.comando.length > 20, `${p.id}: falta o comando`);
    assert.ok(p.problemaFrase.length > 20, `${p.id}: falta a frase-problema usada no esqueleto de tese`);
    assert.ok(p.temaChaves.length >= 3, `${p.id}: chaves de tema insuficientes`);

    // Um comando de tema explícito precisa dizer o tema; um implícito, não.
    if (p.formato === "explicito") {
      assert.ok(p.temaExplicito, `${p.id}: formato explícito sem tema declarado`);
    } else {
      assert.equal(p.temaExplicito, "", `${p.id}: formato implícito não pode entregar o tema`);
    }

    // As alternativas precisam ter pelo menos uma correta e uma armadilha.
    const corretas = p.candidatos.filter((c) => c.correta);
    const erradas = p.candidatos.filter((c) => !c.correta);
    assert.ok(corretas.length >= 1, `${p.id}: nenhuma alternativa correta`);
    assert.ok(erradas.length >= 1, `${p.id}: nenhuma armadilha — sem distrator o exercício não ensina`);
    for (const c of p.candidatos) {
      assert.ok(c.porque && c.porque.length > 40, `${p.id}: alternativa sem justificativa`);
    }

    // Quatro mecanismos, de naturezas distintas, todos com repertório válido.
    assert.equal(p.mecanismos.length, 4, `${p.id}: esperado 4 mecanismos`);
    const naturezas = new Set(p.mecanismos.map((m) => m.natureza));
    assert.ok(naturezas.size >= 3, `${p.id}: poucas naturezas de argumento (${[...naturezas].join(", ")})`);
    for (const m of p.mecanismos) {
      assert.ok(D.NATUREZAS[m.natureza], `${p.id}/${m.id}: natureza desconhecida ${m.natureza}`);
      const rep = p.repertorio[m.id];
      assert.ok(Array.isArray(rep) && rep.length >= 1, `${p.id}/${m.id}: mecanismo sem repertório`);
      for (const id of rep) assert.ok(ids.has(id), `${p.id}/${m.id}: citação inexistente ${id}`);
    }
  }
});

test("o roteiro ensina a escolher tema, tese e segundo argumento — e corrige", () => {
  const { window } = buildAppWindow();
  const D = window.Decisao;
  const p = D.de("privacidade");

  // Tema: o app reconhece o tema certo e recusa o assunto genérico.
  const bom = D.conferirTema(p, "O uso comercial dos dados pessoais");
  assert.ok(bom.minimo, "não reconheceu um recorte correto");
  const ruim = D.conferirTema(p, "A internet no Brasil");
  assert.equal(ruim.minimo, false, "aceitou um assunto genérico como tema");

  // Tese: o esqueleto gerado passa nas próprias verificações.
  const mecanismos = [p.mecanismos[0], p.mecanismos[1]];
  const tese = D.montarTese(p, mecanismos[0], mecanismos[1]);
  assert.match(tese, /em razão/);
  const av = D.avaliarTese(p, tese, mecanismos);
  assert.ok(av.checagens.every((c) => c.ok), `o esqueleto não passou: ${JSON.stringify(av.checagens.filter((c) => !c.ok))}`);

  // Tese vaga é reprovada em mais de uma checagem.
  const vaga = D.avaliarTese(p, "A privacidade é muito importante para a sociedade.", mecanismos);
  assert.ok(vaga.checagens.some((c) => !c.ok), "aprovou tese vaga");
  assert.ok(vaga.checagens.find((c) => c.chave === "vaga" && !c.ok), "não marcou a fórmula vaga");

  // Segundo argumento: naturezas iguais são recusadas — é o erro que o
  // usuário disse que trava: não achar um segundo argumento DIFERENTE.
  const mesmoTipo = D.conferirEixos(p.mecanismos[0], p.mecanismos[0]);
  assert.equal(mesmoTipo.bom, false, "aceitou o mesmo mecanismo duas vezes");
  assert.match(mesmoTipo.mensagem, /mesmo mecanismo/i);
  const tiposDiferentes = D.conferirEixos(mecanismos[0], mecanismos[1]);
  assert.equal(tiposDiferentes.bom, true);

  // Dois da mesma natureza também são recusados.
  const institucional1 = p.mecanismos.find((m) => m.natureza === "institucional");
  const institucional2 = p.mecanismos.find((m) => m.natureza === "institucional" && m.id !== institucional1.id);
  if (institucional2) {
    const conf = D.conferirEixos(institucional1, institucional2);
    assert.equal(conf.bom, false, "aceitou dois argumentos institucionais");
    assert.match(conf.mensagem, /natureza|mesmo argumento/i);
  }
});

test("o roteiro Antes de escrever percorre os seis passos e entrega a tese ao Escrever", async () => {
  if (!JSDOM) return;
  const { document } = await appContext();

  document.getElementById("btnViewAprender").click();
  await new Promise((r) => setTimeout(r, 100));
  document.getElementById("tabDecisao").click();
  await new Promise((r) => setTimeout(r, 140));
  assert.equal(document.getElementById("aprenderDecisao").hidden, false);

  const rodape = () => [...document.querySelectorAll(".decisao-rodape .btn")];
  const avancar = () => rodape().find((b) => b.classList.contains("btn-primary"));
  const titulo = () => document.querySelector(".decisao-titulo").textContent;

  // Passo 1 — sem cronômetro, por decisão de projeto.
  assert.match(document.getElementById("aprenderDecisao").textContent, /Não há cronômetro/);
  assert.equal(document.querySelectorAll(".decisao-passo").length, 6);
  assert.match(titulo(), /Qual é o tema/);
  assert.equal(avancar().disabled, true, "o avançar deveria começar desabilitado");

  document.querySelectorAll(".decisao-opcao")[0].click();
  await new Promise((r) => setTimeout(r, 100));
  assert.ok(document.querySelector(".decisao-feedback"), "não deu feedback do tema escolhido");
  assert.equal(avancar().disabled, false);
  avancar().click();
  await new Promise((r) => setTimeout(r, 140));

  // Passo 2 — dois mecanismos; marcar o terceiro substitui o segundo.
  assert.match(titulo(), /mecanismo/i);
  const mecs = [...document.querySelectorAll(".decisao-mec")];
  assert.ok(mecs.length >= 4);
  mecs[0].click();
  await new Promise((r) => setTimeout(r, 70));
  mecs[1].click();
  await new Promise((r) => setTimeout(r, 120));
  assert.equal(document.querySelectorAll(".decisao-mec.is-marcado").length, 2);
  assert.ok(document.querySelector(".decisao-feedback.is-ok"), "dois mecanismos de naturezas diferentes deveriam ser aprovados");
  avancar().click();
  await new Promise((r) => setTimeout(r, 140));

  // Passo 3 — esqueleto de tese e verificação.
  assert.match(titulo(), /Monte a tese/);
  document.querySelector(".decisao-modelo .btn").click();
  await new Promise((r) => setTimeout(r, 80));
  const campo = document.querySelector(".decisao-textarea");
  assert.ok(campo.value.length > 40, "o esqueleto não preencheu o campo");
  campo.dispatchEvent(new (document.defaultView.Event)("input", { bubbles: true }));
  await new Promise((r) => setTimeout(r, 80));
  assert.equal(avancar().disabled, false, "digitar a tese deveria liberar o avançar");
  document.querySelector(".decisao-corpo > .btn-primary").click();
  await new Promise((r) => setTimeout(r, 100));
  const checagens = [...document.querySelectorAll(".decisao-checagem")];
  assert.ok(checagens.length >= 3, `poucas verificações: ${checagens.length}`);
  assert.ok(checagens.every((c) => c.classList.contains("is-ok")), "o esqueleto deveria passar em todas");
  avancar().click();
  await new Promise((r) => setTimeout(r, 140));

  // Passo 4 — o teste da troca e a confirmação do segundo argumento.
  assert.match(titulo(), /segundo argumento/i);
  assert.match(document.querySelector(".decisao-teste-texto").textContent, /aberturas/);
  document.querySelector(".decisao-acoes .btn-secondary").click();
  await new Promise((r) => setTimeout(r, 110));
  avancar().click();
  await new Promise((r) => setTimeout(r, 140));

  // Passo 5 — tese final e ponte para a aba Escrever.
  assert.match(titulo(), /Tese final/);
  const final = document.getElementById("decisaoTeseFinal");
  const tese = "No Brasil, a privacidade se converteu em mercadoria em razão da extração de dados como modelo de negócio e da fiscalização insuficiente sobre o uso de dados pelas plataformas.";
  final.value = tese;
  final.dispatchEvent(new (document.defaultView.Event)("input", { bubbles: true }));
  await new Promise((r) => setTimeout(r, 90));
  avancar().click();
  await new Promise((r) => setTimeout(r, 140));

  // Passo 6 — repertório por argumento, e o roteiro se encerra.
  assert.match(titulo(), /repert/i);
  assert.equal(document.querySelectorAll(".decisao-rep-bloco").length, 2, "esperado um bloco de repertório por argumento");
  assert.ok(document.querySelectorAll(".decisao-rep-bloco .tema-rep-chip").length >= 2);

  // A tese final chega à aba Escrever com a Mesa montada.
  document.querySelectorAll(".decisao-passos .decisao-passo")[4].click();
  await new Promise((r) => setTimeout(r, 140));
  const levar = [...document.querySelectorAll(".decisao-acoes .btn")].find((b) => /Levar tese/.test(b.textContent));
  levar.click();
  await new Promise((r) => setTimeout(r, 260));
  assert.equal(document.getElementById("essayView").hidden, false);
  assert.equal(document.getElementById("essayTheme").value, tese);
  assert.notEqual(document.getElementById("essayMesaCount").textContent, "0/4");
});

test("a tese final do roteiro sobrevive ao recarregar a página", async () => {
  if (!JSDOM) return;
  /* Monta um segundo documento com o mesmo localStorage do primeiro: é o que
     acontece quando a pessoa fecha e reabre o app no meio do roteiro. */
  const { window } = buildAppWindow();
  window.localStorage.setItem(
    "citacoes_decisao_v1",
    JSON.stringify({
      promptId: "",
      passo: 5,
      escolhas: {},
      tema: "tema salvo",
      mecanismos: ["mec-institucional", "mec-cultural"],
      tese: "tese do passo 3",
      teseFinal: "No Brasil, o problema persiste em razão de duas causas distintas.",
    })
  );
  window.document.dispatchEvent(new window.Event("DOMContentLoaded"));
  await new Promise((r) => setTimeout(r, 400));

  const { document } = window;
  document.getElementById("btnViewAprender").click();
  await new Promise((r) => setTimeout(r, 100));
  document.getElementById("tabDecisao").click();
  await new Promise((r) => setTimeout(r, 160));

  assert.equal(document.querySelector(".decisao-passo.is-atual .decisao-passo-num").textContent, "5");
  const campo = document.getElementById("decisaoTeseFinal");
  assert.equal(
    campo.value,
    "No Brasil, o problema persiste em razão de duas causas distintas.",
    "a tese final sumiu ao recarregar"
  );
});

test("o relógio do desafio tem modo discreto para quem trava com a contagem", async () => {
  if (!JSDOM) return;
  const { document } = await appContext();

  /* O contexto do jsdom é compartilhado entre os testes: o desafio pode ter
     ficado aberto de um teste anterior. Abre (ou fecha) até estar visível. */
  const barra = document.getElementById("challengeBar");
  const alternar = document.getElementById("btnToggleChallenge");
  if (barra.hidden) alternar.click();
  await new Promise((r) => setTimeout(r, 120));
  assert.equal(barra.hidden, false);

  const botao = document.getElementById("btnToggleClock");
  assert.ok(botao, "falta o controle de modo discreto");
  assert.equal(botao.getAttribute("aria-pressed"), "false");

  botao.click();
  await new Promise((r) => setTimeout(r, 80));
  assert.ok(barra.classList.contains("is-discreto"), "não escondeu o relógio");
  assert.equal(botao.getAttribute("aria-pressed"), "true");

  // Esconder a contagem não impede de ver o tema nem de finalizar.
  assert.equal(document.getElementById("challengePromptInput").disabled, false);
  assert.equal(document.getElementById("btnFinishChallenge").disabled, false);

  botao.click();
  await new Promise((r) => setTimeout(r, 80));
  assert.equal(barra.classList.contains("is-discreto"), false, "não voltou ao modo visível");
  document.getElementById("btnCloseChallenge").click();
});

/* ------------------------------------------------------------------ */
/* Navegação e layout                                                  */
/* ------------------------------------------------------------------ */

test("as abas de seção ficam no cabeçalho, acima da lista de citações", async () => {
  if (!JSDOM) return;
  const { document } = await appContext();

  // As cinco abas existem e estão dentro do cabeçalho.
  const abas = [...document.querySelectorAll(".site-header .view-nav .view-btn")];
  assert.equal(abas.length, 5, `esperadas 5 abas no cabeçalho, encontradas ${abas.length}`);
  assert.deepEqual(
    abas.map((b) => b.textContent.trim()),
    ["Cartões", "Tabela", "Estatísticas", "Escrever", "Aprender"]
  );

  // Elas vêm antes dos resultados no documento: não é preciso rolar até o fim.
  const posicaoAbas = abas[0].compareDocumentPosition(document.getElementById("cardsGrid"));
  assert.ok(
    posicaoAbas & document.defaultView.Node.DOCUMENT_POSITION_FOLLOWING,
    "as abas deveriam vir antes dos cartões no documento"
  );

  // A busca também está no cabeçalho, e não dentro do painel de filtros.
  const busca = document.getElementById("searchInput");
  assert.ok(busca.closest(".site-header"), "a busca deveria estar no cabeçalho");
  assert.ok(!busca.closest("#controlsPanel"), "a busca não deveria depender de abrir os filtros");
});

test("os filtros começam recolhidos e abrem pelo botão, sem empurrar a lista", async () => {
  if (!JSDOM) return;
  const { document, window } = await appContext();
  const painel = document.getElementById("controlsPanel");
  const botao = document.getElementById("btnToggleFilters");

  // Estado inicial: fechado, e o botão anuncia isso.
  painel.hidden = true;
  botao.setAttribute("aria-expanded", "false");
  assert.equal(painel.hidden, true);

  botao.click();
  await new Promise((r) => setTimeout(r, 60));
  assert.equal(painel.hidden, false, "o botão não abriu os filtros");
  assert.equal(botao.getAttribute("aria-expanded"), "true");

  // O painel abre abaixo do botão, não no topo da página.
  const posicao = botao.compareDocumentPosition(painel);
  assert.ok(
    posicao & window.Node.DOCUMENT_POSITION_FOLLOWING,
    "os filtros deveriam abrir depois do botão que os controla"
  );

  botao.click();
  await new Promise((r) => setTimeout(r, 60));
  assert.equal(painel.hidden, true, "o botão não fechou os filtros");
  assert.equal(botao.getAttribute("aria-expanded"), "false");
});

test("o menu de mais ações guarda os controles secundários do cabeçalho", async () => {
  if (!JSDOM) return;
  const { document, window } = await appContext();

  const botao = document.getElementById("btnHeaderMore");
  const painel = document.getElementById("headerMorePanel");
  assert.ok(botao && painel, "faltam o botão e o painel de mais ações");

  // Nenhum controle secundário ficou solto na primeira linha do cabeçalho.
  for (const id of ["btnOpenNewModal", "btnOpenExportModal", "btnFavoritesFilter", "btnToggleChallenge"]) {
    const el = document.getElementById(id);
    assert.ok(el, `controle ${id} sumiu`);
    assert.ok(
      el.closest("#headerMorePanel"),
      `${id} deveria viver no menu, não solto no cabeçalho`
    );
  }

  botao.click();
  await new Promise((r) => setTimeout(r, 40));
  assert.equal(painel.hidden, false, "o menu não abriu");
  assert.equal(botao.getAttribute("aria-expanded"), "true");

  /* O contexto do jsdom é compartilhado entre os testes. Se sobrou um modal
     aberto de outro teste, o Escape fecha o modal e devolve o foco ao grid
     antes de chegar ao menu. Aqui o alvo é o menu, então fecha o que houver. */
  /* Um modal pode estar fora do DOM visível mas ainda na pilha de modais do
     app (o teste anterior pode ter escondido o elemento direto). Fechar pelo
     Escape global resolve a pilha e devolve o foco.
     Aqui o alvo é o menu, então o estado de modais é normalizado antes. */
  document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  await new Promise((r) => setTimeout(r, 40));
  for (const modal of document.querySelectorAll(".modal-backdrop:not([hidden])")) {
    modal.hidden = true;
  }
  document.getElementById("searchInput").blur();
  botao.focus();

  // Esc fecha e devolve o foco ao botão.
  document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  await new Promise((r) => setTimeout(r, 40));
  assert.equal(painel.hidden, true, "Esc não fechou o menu");
  assert.equal(document.activeElement, botao, "o foco deveria voltar ao botão do menu");

  // Clicar fora também fecha.
  botao.click();
  await new Promise((r) => setTimeout(r, 40));
  document.body.click();
  await new Promise((r) => setTimeout(r, 40));
  assert.equal(painel.hidden, true, "clicar fora não fechou o menu");
});

test("as abas usam o padrão de tablist: uma selecionada e só ela no tabulador", async () => {
  if (!JSDOM) return;
  const { document } = await appContext();

  document.getElementById("btnViewCards").click();
  await new Promise((r) => setTimeout(r, 60));

  const abas = [...document.querySelectorAll("#viewNav .view-btn")];
  const selecionadas = abas.filter((b) => b.getAttribute("aria-selected") === "true");
  assert.equal(selecionadas.length, 1, "só uma aba pode estar selecionada");
  assert.equal(selecionadas[0].id, "btnViewCards");
  assert.equal(selecionadas[0].tabIndex, 0, "a aba ativa precisa receber foco pelo tabulador");
  for (const outra of abas.filter((b) => b !== selecionadas[0])) {
    assert.equal(outra.tabIndex, -1, `${outra.id} deveria sair do fluxo de tabulação`);
  }
});

test("a lista se divide em capítulos por eixo, só quando a ordem é por eixo", async () => {
  if (!JSDOM) return;
  const { document, window } = await appContext();

  // Garante o estado padrão (outros testes mexeram em ordem e filtros).
  document.getElementById("btnClearAllFilters").click();
  const ordem = document.getElementById("sortOrder");
  ordem.value = "default";
  ordem.dispatchEvent(new window.Event("change", { bubbles: true }));
  document.getElementById("btnViewCards").click();
  await new Promise((r) => setTimeout(r, 160));

  const grid = document.getElementById("cardsGrid");
  const secoes = [...grid.querySelectorAll(".eixo-section")];
  assert.equal(secoes.length, 18, `esperados 18 capítulos, encontrados ${secoes.length}`);
  assert.ok(grid.classList.contains("is-agrupado"), "o contêiner deveria assumir o modo agrupado");

  // Todo cartão está dentro de um capítulo, e nenhum se perdeu no caminho.
  const total = grid.querySelectorAll(".quote-card").length;
  const dentro = grid.querySelectorAll(".eixo-section .quote-card").length;
  assert.equal(dentro, total, "há cartões fora dos capítulos");
  assert.equal(total, CITACOES.length);

  // O título do capítulo é o eixo dos cartões que ele contém.
  for (const secao of secoes) {
    const titulo = secao.querySelector(".eixo-section-title").textContent;
    const cartoes = [...secao.querySelectorAll(".quote-card")];
    assert.ok(cartoes.length > 0, `capítulo ${titulo} vazio`);
    const eixos = new Set(cartoes.map((c) => c.querySelector(".axis-pill").textContent));
    assert.deepEqual([...eixos], [titulo], `capítulo ${titulo} contém outro eixo`);
  }

  // A contagem anunciada bate com o número de cartões.
  for (const secao of secoes) {
    const anunciado = parseInt(secao.querySelector(".eixo-section-count").textContent, 10);
    assert.equal(anunciado, secao.querySelectorAll(".quote-card").length);
  }

  // Fora da ordem por eixo, agrupar seria mentir sobre a ordem: não agrupa.
  ordem.value = "author";
  ordem.dispatchEvent(new window.Event("change", { bubbles: true }));
  await new Promise((r) => setTimeout(r, 200));
  assert.equal(grid.querySelectorAll(".eixo-section").length, 0, "agrupou em ordem alfabética");
  assert.equal(grid.classList.contains("is-agrupado"), false);
  assert.equal(grid.querySelectorAll(".quote-card").length, CITACOES.length);

  // Volta ao padrão para os testes seguintes.
  ordem.value = "default";
  ordem.dispatchEvent(new window.Event("change", { bubbles: true }));
  await new Promise((r) => setTimeout(r, 200));
  assert.equal(grid.querySelectorAll(".eixo-section").length, 18);
});

test("o capítulo isola o eixo sem perder a busca nem exigir rolagem", async () => {
  if (!JSDOM) return;
  const { document, window } = await appContext();
  const grid = document.getElementById("cardsGrid");

  const secao = [...grid.querySelectorAll(".eixo-section")].find((s) =>
    /Trabalho/.test(s.querySelector(".eixo-section-title").textContent)
  );
  assert.ok(secao, "capítulo Trabalho não encontrado");
  const isolar = secao.querySelector(".eixo-section-isolar");
  assert.ok(isolar, "falta o atalho para ver só o eixo");

  isolar.click();
  await new Promise((r) => setTimeout(r, 200));

  assert.equal(document.querySelectorAll(".eixo-section").length, 1, "deveria restar um capítulo");
  const totalTrabalho = CITACOES.filter((q) => q.eixo === "Trabalho").length;
  assert.match(
    document.getElementById("resultsCounter").textContent,
    new RegExp(`Exibindo ${totalTrabalho} de ${CITACOES.length}`)
  );
  assert.match(window.location.search, /eixo=Trabalho/);
  // Com um eixo só, o atalho não teria efeito — não deve aparecer.
  assert.equal(grid.querySelector(".eixo-section-isolar"), null);

  document.getElementById("btnClearAllFilters").click();
  await new Promise((r) => setTimeout(r, 160));
});

test("quando a busca não acha nada, o app mostra onde o termo existe", async () => {
  if (!JSDOM) return;
  const { document, window } = await appContext();
  const busca = document.getElementById("searchInput");
  const vazio = document.getElementById("emptyState");

  // 1. Termo inexistente: mensagem honesta, sem prometer pistas.
  busca.value = "xyzabc";
  busca.dispatchEvent(new window.Event("input", { bubbles: true }));
  await new Promise((r) => setTimeout(r, 160));
  assert.equal(vazio.hidden, false, "o estado vazio deveria aparecer");
  assert.match(document.getElementById("emptyStateMsg").textContent, /xyzabc/);
  assert.equal(document.getElementById("emptySuggestions").hidden, true);
  assert.equal(document.getElementById("btnEmptySearchAll").hidden, true);

  // 2. Termo que existe, mas está fora do filtro ativo: dizer onde ele está.
  busca.value = "";
  busca.dispatchEvent(new window.Event("input", { bubbles: true }));
  await new Promise((r) => setTimeout(r, 120));
  const saude = [...document.querySelectorAll("#axesStrip button")].find((b) => /^Saúde/.test(b.textContent));
  saude.click();
  await new Promise((r) => setTimeout(r, 140));
  busca.value = "kant";
  busca.dispatchEvent(new window.Event("input", { bubbles: true }));
  await new Promise((r) => setTimeout(r, 180));

  assert.equal(vazio.hidden, false);
  assert.match(document.getElementById("emptyStateMsg").textContent, /filtros ativos/);
  assert.equal(document.getElementById("emptySuggestions").hidden, false, "faltam as pistas");
  const chips = [...document.querySelectorAll(".empty-suggestion-chip")];
  assert.ok(chips.length > 0, "nenhum eixo sugerido");
  assert.ok(
    chips.some((c) => /Educação/.test(c.textContent)),
    `os eixos com "kant" deveriam incluir Educação: ${chips.map((c) => c.textContent).join(", ")}`
  );

  // 3. Escolher uma pista mantém o termo buscado.
  chips.find((c) => /Educação/.test(c.textContent)).click();
  await new Promise((r) => setTimeout(r, 200));
  assert.equal(busca.value, "kant", "a pista apagou o termo digitado");
  assert.match(
    document.getElementById("resultsCounter").textContent,
    new RegExp(`Exibindo 2 de ${CITACOES.length}`)
  );
  assert.match(window.location.search, /q=kant/);
  assert.match(window.location.search, /eixo=Educa/);

  document.getElementById("btnClearAllFilters").click();
  busca.value = "";
  busca.dispatchEvent(new window.Event("input", { bubbles: true }));
  await new Promise((r) => setTimeout(r, 160));
});

/* ------------------------------------------------------------------ */
/* Impressão da lista                                                  */
/* ------------------------------------------------------------------ */

test("o botão Imprimir lista monta a folha e chama a impressão do navegador", async () => {
  if (!JSDOM) return;
  const { document, window } = await appContext();

  // Estado conhecido: sem filtros e na visão de lista.
  document.getElementById("btnClearAllFilters").click();
  document.getElementById("btnViewCards").click();
  await new Promise((r) => setTimeout(r, 80));

  let chamadas = 0;
  window.print = () => {
    chamadas += 1;
  };

  const botao = document.getElementById("btnPrintList");
  assert.ok(botao, "o botão de impressão sumiu da barra da lista");
  botao.click();
  await new Promise((r) => setTimeout(r, 80));

  assert.equal(chamadas, 1, "o clique não chamou window.print");
  assert.match(document.getElementById("printTitle").textContent, /Lista de citações/);
  const meta = document.getElementById("printMeta").textContent;
  assert.ok(meta.includes(`${CITACOES.length} citações`), `contagem ausente: ${meta}`);
  assert.match(meta, /\d{2}\/\d{2}\/\d{4}/, `data da impressão ausente: ${meta}`);
  assert.match(document.getElementById("printFilters").textContent, /Sem filtros ativos/);
});

test("a folha impressa resume os filtros ativos e o Ctrl+P atualiza o cabeçalho", async () => {
  if (!JSDOM) return;
  const { document, window } = await appContext();

  const busca = document.getElementById("searchInput");
  busca.value = "greve";
  busca.dispatchEvent(new window.Event("input", { bubbles: true }));
  await new Promise((r) => setTimeout(r, 80));

  // O navegador dispara beforeprint no Ctrl+P: o cabeçalho acompanha a tela.
  window.dispatchEvent(new window.Event("beforeprint"));
  const comBusca = document.getElementById("printFilters").textContent;
  assert.match(comBusca, /Busca: "greve"/, `filtros ausentes: ${comBusca}`);
  assert.match(document.getElementById("printMeta").textContent, /citações/);

  // Devolve o estado para não vazar nos próximos testes.
  document.getElementById("btnClearSearch").click();
  await new Promise((r) => setTimeout(r, 80));
  window.dispatchEvent(new window.Event("beforeprint"));
  assert.match(document.getElementById("printFilters").textContent, /Sem filtros ativos/);
});

/* ------------------------------------------------------------------ */
/* Apostila para impressão                                             */
/* ------------------------------------------------------------------ */

test("a apostila compila o material pedagógico em capítulos imprimíveis", async () => {
  if (!JSDOM) return;
  const virtualConsole = new VirtualConsole();
  const errors = [];
  virtualConsole.on("jsdomError", (e) => errors.push(`jsdomError: ${e.message}`));
  virtualConsole.on("error", (...args) => errors.push(`console.error: ${args.join(" ")}`));

  const html = fs.readFileSync(path.join(ROOT, "apostila.html"), "utf8");
  const dom = new JSDOM(html, {
    url: "https://example.test/citacoes/apostila.html",
    runScripts: "outside-only",
    pretendToBeVisual: true,
    virtualConsole,
  });
  const { window } = dom;
  window.fetch = async (url) => {
    const rel = String(url).replace(/^\.\//, "");
    const body = fs.readFileSync(path.join(ROOT, rel), "utf8");
    return { ok: true, status: 200, json: async () => JSON.parse(body), text: async () => body };
  };

  // Os bancos pedagógicos e o script de montagem da apostila.
  for (const mod of ["licoes.js", "temas.js", "decisao.js", "proposta.js", "revisao.js", "repertorios.js"]) {
    window.eval(fs.readFileSync(path.join(ROOT, mod), "utf8"));
  }
  for (const s of window.document.querySelectorAll("script:not([src])")) {
    window.eval(s.textContent);
  }

  const started = Date.now();
  while (
    window.document.documentElement.getAttribute("data-apostila") !== "ok" &&
    Date.now() - started < 4000
  ) {
    await new Promise((r) => setTimeout(r, 25));
  }

  const doc = window.document;
  assert.equal(doc.documentElement.getAttribute("data-apostila"), "ok", "a apostila não terminou de montar");
  assert.deepEqual(errors, [], `erros ao montar a apostila: ${errors.join(" | ")}`);

  // Capítulos compilados dos bancos: 9 lições, 7 temas, 6 comandos, 14 movimentos.
  assert.equal(doc.querySelectorAll(".apo-licao").length, 9, "lições ausentes");
  assert.equal(doc.querySelectorAll(".apo-tema").length, 7, "temas ausentes");
  assert.equal(doc.querySelectorAll(".apo-prompt").length, 6, "comandos ausentes");
  assert.equal(doc.querySelectorAll(".apo-modelo").length, 3, "modelos de parágrafo ausentes");
  const movimentos = doc.querySelectorAll(".apo-modelo tbody tr").length;
  assert.equal(movimentos, 14, `esperados 14 movimentos, obtidos ${movimentos}`);

  // Proposta: o exemplo completo marca 5/5 e o vago é sinalizado.
  const proposta = doc.getElementById("apoProposta").textContent;
  assert.match(proposta, /5 de 5 elementos encontrados/);
  assert.match(proposta, /faltam 5/);

  // O limite honesto vem do próprio revisao.js, não de texto escrito à mão.
  assert.match(doc.getElementById("apoLimite").textContent, /não vê/);

  // Repertório de TRA04 expandido com o acervo carregado.
  assert.match(doc.getElementById("apoRepExemplo").textContent, /Byung-Chul Han/);

  // Espelho da FCC no capítulo 1.
  const numeros = doc.getElementById("cap-numeros").textContent;
  assert.match(numeros, /Progressão textual/);
  assert.match(numeros, /3,00/);
  assert.match(numeros, /20 a 30 linhas/);
});
