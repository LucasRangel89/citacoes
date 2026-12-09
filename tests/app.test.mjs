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
