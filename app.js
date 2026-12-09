(() => {
  "use strict";

  const STORAGE_KEYS = {
    favorites: "citacoes_favoritas_v1",
    theme: "citacoes_tema_v1",
    view: "citacoes_view_v1",
    copyFormat: "citacoes_copy_format_v1",
    drafts: "citacoes_rascunhos_v1",
    srs: "citacoes_srs_v1",
    mesa: "citacoes_mesa_v1",
  };

  const MESA_SLOTS = [
    { key: "intro", label: "Introdução", hint: "Contextualização e abertura do tema" },
    { key: "d1", label: "Desenvolvimento 1", hint: "Tese e primeiro eixo argumentativo" },
    { key: "d2", label: "Desenvolvimento 2", hint: "Segundo argumento ou contrargumento" },
    { key: "conc", label: "Conclusão", hint: "Síntese e proposta de intervenção" },
  ];

  const CHALLENGE_PROMPTS = [
    "Desafios da saúde mental e o esgotamento profissional no Brasil contemporâneo",
    "Caminhos para combater o etarismo e assegurar o envelhecimento digno no Brasil",
    "Capitalismo de vigilância, algoritmos e proteção de dados na democracia",
    "Invisibilidade periférica e desafios para erradicar a insegurança alimentar",
    "Acessibilidade urbana, digital e o combate ao capacitismo na sociedade brasileira",
    "Os limites éticos da inteligência artificial no mercado de trabalho",
    "Desastres socioambientais e justiça climática diante dos limites planetários",
    "O papel da escola pública e da educação crítica na redução das desigualdades",
    "Uberização do trabalho e proteção social na era das plataformas digitais",
    "Segurança pública cidadã e os desafios do sistema prisional brasileiro",
    "A persistência da violência contra crianças e adolescentes no Brasil",
    "Democratização do acesso à cultura e combate à intolerância no Brasil",
    "Transparência pública, impessoalidade e enfrentamento ao patrimonialismo no Estado",
    "Desinformação, esfera pública e preservação da democracia participativa",
    "Efetivação dos direitos humanos diante do racismo estrutural no Brasil",
    "Inclusão produtiva e garantia de autonomia para a pessoa idosa e com deficiência",
    "Desafios para valorizar o trabalho de cuidado e alcançar a equidade de gênero no Brasil",
    "Direito à cidade, especulação imobiliária e déficit habitacional nas metrópoles",
    "Letramento científico e combate à desinformação na esfera pública digital",
  ];

  const TAG_LABELS = {
    "#uso-introducao": "Introdução",
    "#uso-tese": "Tese",
    "#uso-desenvolvimento": "Desenvolvimento",
    "#uso-contrargumento": "Contrargumento",
    "#uso-conclusao": "Conclusão",

    "#tipo-filosofica": "Filosófica",
    "#tipo-cientifica": "Científica",
    "#tipo-juridica": "Jurídica",
    "#tipo-historica": "Histórica",
    "#tipo-literaria": "Literária",
    "#tipo-popular": "Popular",

    "#arg-dignidade-humana": "Dignidade humana",
    "#arg-eficiencia": "Eficiência",
    "#arg-igualdade": "Igualdade",
    "#arg-justica": "Justiça",
    "#arg-liberdade": "Liberdade",
    "#arg-participacao": "Participação",
    "#arg-prevencao": "Prevenção",
    "#arg-solidariedade": "Solidariedade",

    "#tom-critico": "Crítico",
    "#tom-formal": "Formal",
    "#tom-propositivo": "Propositivo",
    "#tom-reflexivo": "Reflexivo",

    "#fonte-confirmada": "Fonte confirmada",
    "#fonte-conferida": "Conceito conferido na obra",
    "#verificar-fonte": "Verificar fonte",

    "#concurso-trt-fcc": "Concurso TRT/FCC",
  };

  const state = {
    baseQuotes: [],
    draftQuotes: [],
    allQuotes: [],
    filteredQuotes: [],

    search: "",
    eixo: "",
    uso: "",
    tipo: "",
    arg: "",
    tom: "",
    autor: "",
    verificacao: "",
    tipoCitacao: "",
    extraTag: "",
    onlyFavorites: false,

    sortOrder: "default",
    tableSort: { col: null, dir: "asc" },

    view: "cards",
    lastView: "cards",
    simulado: false,
    revealedIds: new Set(),
    favorites: new Set(),
    copyFormat: "citation-author",

    srs: {},
    mesa: {
      theme: "",
      slots: { intro: null, d1: null, d2: null, conc: null },
    },

    challenge: {
      active: false,
      running: false,
      secondsLeft: 300,
      intervalId: null,
      prompt: "",
    },

    flashcards: {
      sourceMode: "filtered",
      deck: [],
      index: 0,
      revealed: false,
      knownIds: new Set(),
      reviewIds: new Set(),
    },
  };

  const dom = {};

  function cacheDom() {
    const ids = [
      "poolBadge",
      "offlineBadge",
      "btnFavoritesFilter",
      "favoritesCount",
      "btnOpenMesa",
      "mesaCount",
      "btnToggleChallenge",
      "btnStartFlashcards",
      "srsDueHeaderCount",
      "btnOpenProgress",
      "btnOpenNewModal",
      "btnOpenExportModal",
      "btnThemeToggle",
      "themeIcon",
      "challengeBar",
      "challengePromptInput",
      "btnDrawPrompt",
      "challengeClock",
      "btnTimerToggle",
      "btnTimerAddMin",
      "btnTimerReset",
      "btnFinishChallenge",
      "btnCloseChallenge",
      "searchInput",
      "btnClearSearch",
      "btnToggleFilters",
      "facetsPanel",
      "axesStrip",
      "filterUso",
      "filterTipo",
      "filterArg",
      "filterTom",
      "filterAutor",
      "filterVerificacao",
      "filterTipoCitacao", "btnExportCsv",
      "sortOrder",
      "activeFiltersBar",
      "activeFiltersList",
      "btnCopyFilterLink",
      "btnClearAllFilters",
      "resultsCounter",
      "toggleSimulado",
      "copyFormat",
      "btnViewCards",
      "btnViewTable",
      "btnViewStats",
      "statsView",
      "statsKpis",
      "statsAxes",
      "statsUsage",
      "statsTypes",
      "statsVerif",
      "statsAuthors",
      "statsSrs",
      "statsTiposCitacao",
      "statsConcursos",
      "btnStatsExport",
      "simuladoBanner",
      "btnRevealAll",
      "btnHideAll",
      "errorBanner",
      "manualJsonInput",
      "cardsGrid",
      "tableWrapper",
      "quotesTable",
      "tableBody",
      "emptyState",
      "btnResetFromEmpty",
      "toast",
      "mesaDrawer",
      "btnCloseMesa",
      "mesaThemeInput",
      "mesaSlots",
      "btnClearMesa",
      "btnDownloadMesa",
      "btnCopyMesa",
      "flashcardModal",
      "flashcardDeckInfo",
      "fcDeckSource",
      "btnShuffleDeck",
      "btnCloseFlashcards",
      "fcProgressLabel",
      "fcKnownCount",
      "fcReviewCount",
      "fcProgressBar",
      "fcStage",
      "fcId",
      "fcAxis",
      "fcSrsInfo",
      "fcQuote",
      "fcTags",
      "fcAnswer",
      "fcAuthor",
      "fcAuthorInfo",
      "fcSource",
      "fcConcept",
      "fcTheme",
      "fcHowToUse",
      "btnFcReveal",
      "fcEvalButtons",
      "btnFcReview",
      "btnFcCopy",
      "btnFcKnown",
      "fcSummary",
      "fcSummaryText",
      "btnFcRetryWrong",
      "btnFcRestart",
      "btnFcFinish",
      "progressModal",
      "btnCloseProgress",
      "btnCloseProgressFooter",
      "progressKpis",
      "progressAxesList",
      "btnResetSrs",
      "btnTrainDueFromProgress",
      "exportModal",
      "btnCloseExport",
      "tabExportQuotes",
      "tabUserBackup",
      "panelExportQuotes",
      "panelUserBackup",
      "exportScope",
      "exportFormat",
      "exportPreview",
      "btnCopyExport",
      "btnDownloadExport",
      "backupSummary",
      "btnDownloadBackup",
      "backupMergeMode",
      "backupFileInput",
      "newQuoteModal",
      "btnCloseNewQuote",
      "newQuoteForm",
      "nqId",
      "nqEixo",
      "eixosDatalist",
      "nqConceito",
      "nqCitacao",
      "nqAutor",
      "nqAutorInfo",
      "nqFonte",
      "nqAno",
      "nqTipo",
      "nqUso",
      "nqArg",
      "nqTom",
      "nqTema",
      "nqVerificacao",
      "nqComoUsar",
      "nqJsonPreview",
      "localDraftsInfo",
      "btnCopyNewJson",
    ];
    for (const id of ids) {
      dom[id] = document.getElementById(id);
    }
  }

  function normalizeText(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function slugify(str) {
    return normalizeText(str)
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function formatTagLabel(tag) {
    if (TAG_LABELS[tag]) return TAG_LABELS[tag];
    const clean = tag.replace(/^#(tema|tipo|arg|uso|tom|autor|fonte|verificar)-/, "");
    return clean
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  }

  const TIPO_CITACAO_LABELS = {
    literal: "Literal",
    parafrase: "Paráfrase",
    alusao: "Alusão",
  };

  function formatTipoCitacao(tipo) {
    return TIPO_CITACAO_LABELS[tipo] || "Literal";
  }

  const VERIF_LABELS = {
    "#fonte-confirmada": { texto: "Confirmada", titulo: "Trecho conferido na fonte, pode ser citado entre aspas" },
    "#fonte-conferida": { texto: "Conceito conferido", titulo: "Conceito conferido na obra; é síntese, não citação literal" },
    "#verificar-fonte": { texto: "Verificar", titulo: "Fonte ainda não conferida" },
  };

  function createVerifBadge(verificacao, { short = false } = {}) {
    const meta = VERIF_LABELS[verificacao] || VERIF_LABELS["#verificar-fonte"];
    const span = document.createElement("span");
    const tone =
      verificacao === "#fonte-confirmada"
        ? "verif-confirmed"
        : verificacao === "#fonte-conferida"
          ? "verif-checked"
          : "verif-pending";
    span.className = `verif-badge ${tone}`;
    span.textContent =
      verificacao === "#fonte-confirmada" ? (short ? "Confirmada" : "✓ Confirmada") : meta.texto;
    span.title = meta.titulo;
    return span;
  }

  function createTipoBadge(tipo) {
    const badge = document.createElement("span");
    badge.className = `tipo-badge tipo-${tipo}`;
    badge.textContent = formatTipoCitacao(tipo);
    badge.title =
      tipo === "literal"
        ? "Reprodução literal do trecho original"
        : tipo === "parafrase"
          ? "Síntese conceitual da obra — não é citação textual"
          : "Referência interpretativa à obra — não é citação textual";
    return badge;
  }

  function getTagCategoryClass(tag) {
    if (tag.startsWith("#uso-")) return "tag-uso";
    if (tag.startsWith("#tipo-")) return "tag-tipo";
    if (tag.startsWith("#arg-")) return "tag-arg";
    if (tag.startsWith("#tom-")) return "tag-tom";
    return "tag-default";
  }

  function formatSourceFull(q) {
    const parts = [];
    if (q.fonte) parts.push(q.fonte);
    const meta = [];
    if (q.ano) meta.push(q.ano);
    if (q.pagina) meta.push(q.pagina);
    if (meta.length > 0) parts.push(`(${meta.join(", ")})`);
    return parts.join(" ");
  }

  /* Preferences & Persistent Stores */
  function loadPreferences() {
    try {
      const savedFavs = JSON.parse(localStorage.getItem(STORAGE_KEYS.favorites) || "[]");
      if (Array.isArray(savedFavs)) state.favorites = new Set(savedFavs);
    } catch {
      state.favorites = new Set();
    }

    try {
      const savedDrafts = JSON.parse(localStorage.getItem(STORAGE_KEYS.drafts) || "[]");
      if (Array.isArray(savedDrafts)) {
        state.draftQuotes = savedDrafts.map((q) => ({ ...q, _isDraft: true }));
      }
    } catch {
      state.draftQuotes = [];
    }

    try {
      const savedSrs = JSON.parse(localStorage.getItem(STORAGE_KEYS.srs) || "{}");
      if (savedSrs && typeof savedSrs === "object") state.srs = savedSrs;
    } catch {
      state.srs = {};
    }

    try {
      const savedMesa = JSON.parse(localStorage.getItem(STORAGE_KEYS.mesa) || "null");
      if (savedMesa && typeof savedMesa === "object") {
        state.mesa = {
          theme: String(savedMesa.theme || ""),
          slots: {
            intro: savedMesa.slots?.intro || null,
            d1: savedMesa.slots?.d1 || null,
            d2: savedMesa.slots?.d2 || null,
            conc: savedMesa.slots?.conc || null,
          },
        };
      }
    } catch {
      state.mesa = { theme: "", slots: { intro: null, d1: null, d2: null, conc: null } };
    }

    const savedView = localStorage.getItem(STORAGE_KEYS.view);
    if (savedView === "cards" || savedView === "table" || savedView === "stats") {
      state.view = savedView;
    }

    const savedCopyFormat = localStorage.getItem(STORAGE_KEYS.copyFormat);
    if (["citation-author", "essay", "quote-only", "full", "abnt"].includes(savedCopyFormat)) {
      state.copyFormat = savedCopyFormat;
      dom.copyFormat.value = savedCopyFormat;
    }

    const savedTheme = localStorage.getItem(STORAGE_KEYS.theme);
    const prefersDark =
      window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(savedTheme || (prefersDark ? "dark" : "light"), false);
  }

  function applyUrlParams() {
    if (!window.location || !window.location.search) return;
    const params = new URLSearchParams(window.location.search);

    if (params.has("q")) {
      state.search = params.get("q") || "";
      dom.searchInput.value = state.search;
      dom.btnClearSearch.hidden = state.search.length === 0;
    }
    if (params.has("eixo")) state.eixo = params.get("eixo") || "";
    if (params.has("uso")) state.uso = params.get("uso") || "";
    if (params.has("tipo")) state.tipo = params.get("tipo") || "";
    if (params.has("arg")) state.arg = params.get("arg") || "";
    if (params.has("tom")) state.tom = params.get("tom") || "";
    if (params.has("autor")) state.autor = params.get("autor") || "";
    if (params.has("verif")) state.verificacao = params.get("verif") || "";
    if (params.has("tipo_citacao")) state.tipoCitacao = params.get("tipo_citacao") || "";
    if (params.has("tag")) state.extraTag = params.get("tag") || "";
    if (params.get("fav") === "1") state.onlyFavorites = true;
    if (params.get("simulado") === "1") {
      state.simulado = true;
      dom.toggleSimulado.checked = true;
      dom.simuladoBanner.hidden = false;
    }
    if (["table", "cards", "stats"].includes(params.get("view"))) {
      state.view = params.get("view");
    }
    if (params.has("sort")) {
      state.sortOrder = params.get("sort") || "default";
      dom.sortOrder.value = state.sortOrder;
    }
  }

  function syncUrlParams() {
    if (!window.history || !window.history.replaceState || !window.location) return;
    const params = new URLSearchParams();

    if (state.search.trim()) params.set("q", state.search.trim());
    if (state.eixo) params.set("eixo", state.eixo);
    if (state.uso) params.set("uso", state.uso);
    if (state.tipo) params.set("tipo", state.tipo);
    if (state.arg) params.set("arg", state.arg);
    if (state.tom) params.set("tom", state.tom);
    if (state.autor) params.set("autor", state.autor);
    if (state.verificacao) params.set("verif", state.verificacao);
    if (state.tipoCitacao) params.set("tipo_citacao", state.tipoCitacao);
    if (state.extraTag) params.set("tag", state.extraTag);
    if (state.onlyFavorites) params.set("fav", "1");
    if (state.simulado) params.set("simulado", "1");
    if (state.view !== "cards") params.set("view", state.view);
    if (state.sortOrder !== "default") params.set("sort", state.sortOrder);

    const qs = params.toString();
    const newUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, "", newUrl);
  }

  function applyTheme(theme, persist = true) {
    document.documentElement.setAttribute("data-theme", theme);
    dom.themeIcon.textContent = theme === "dark" ? "☀" : "☾";
    if (persist) localStorage.setItem(STORAGE_KEYS.theme, theme);
  }

  function saveFavorites() {
    localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify([...state.favorites]));
  }

  function saveDrafts() {
    const clean = state.draftQuotes.map(({ _isDraft, ...rest }) => rest);
    localStorage.setItem(STORAGE_KEYS.drafts, JSON.stringify(clean));
  }

  function saveSrs() {
    localStorage.setItem(STORAGE_KEYS.srs, JSON.stringify(state.srs));
  }

  function saveMesa() {
    localStorage.setItem(STORAGE_KEYS.mesa, JSON.stringify(state.mesa));
  }

  let toastTimer = null;
  function showToast(message) {
    dom.toast.textContent = message;
    dom.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      dom.toast.hidden = true;
    }, 2600);
  }

  function copyToClipboard(text, buttonEl = null, customMessage = "Copiado para a área de transferência!") {
    const finish = () => {
      showToast(customMessage);
      if (buttonEl) {
        const original = buttonEl.textContent;
        buttonEl.textContent = "✓ Copiado";
        buttonEl.classList.add("copied");
        setTimeout(() => {
          buttonEl.textContent = original;
          buttonEl.classList.remove("copied");
        }, 1400);
      }
    };

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(finish).catch(() => fallbackCopy(text, finish));
    } else {
      fallbackCopy(text, finish);
    }
  }

  function fallbackCopy(text, onSuccess) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      onSuccess();
    } catch {
      showToast("Não foi possível copiar automaticamente.");
    }
    document.body.removeChild(ta);
  }

  /**
   * Referência no padrão ABNT (NBR 6023), em versão resumida para uso em provas.
   * Para normas e instituições a fonte já traz o ato/veículo; para pessoas o
   * formato é AUTOR. Título. Local: Editora, ano.
   */
  function formatAbntReference(q) {
    const autor = String(q.autor || "").trim();
    const fonte = String(q.fonte || "").trim().replace(/\.$/, "");
    const ano = String(q.ano || "").trim();
    const pag = String(q.pagina || "").trim();

    if (!autor && !fonte) return "";

    const contemAno = (txt, y) => Boolean(y) && new RegExp(`\\b${y}\\b`).test(txt);
    const anoEmAutorOuFonte = contemAno(`${autor} ${fonte}`, ano);
    const anoEmPagina = contemAno(pag, ano);

    if (q.autor_tipo === "norma") {
      // BRASIL. Constituição Federal de 1988, art. 205.
      const nacional = /^(constitui|lei|decreto|c[óo]digo|estatuto|pol[íi]tica|marco|acordo|emenda|resolu[çc][ãa]o|medida|portaria)/i.test(autor);
      const cabeca = nacional ? `BRASIL. ${autor}` : autor.toUpperCase();
      const ato = fonte ? `, ${fonte.charAt(0).toLowerCase()}${fonte.slice(1)}` : "";
      const anoFinal = ano && !anoEmAutorOuFonte && !anoEmPagina ? `, ${ano}` : "";
      const pagFinal = pag ? `, ${pag}` : "";
      return `${cabeca}${ato}${anoFinal}${pagFinal}.`.replace(/\s+/g, " ").trim();
    }

    if (q.autor_tipo === "instituicao") {
      // ORGANIZAÇÃO DAS NAÇÕES UNIDAS (ONU). Década do Envelhecimento Saudável, 2021.
      const ato = fonte ? ` ${fonte}` : "";
      const anoFinal = ano && !anoEmAutorOuFonte && !anoEmPagina ? `, ${ano}` : "";
      const pagFinal = pag ? `, ${pag}` : "";
      return `${autor.toUpperCase()}.${ato}${anoFinal}${pagFinal}.`.replace(/\s+/g, " ").trim();
    }

    // Pessoas: AUTOR. Título, ano. p. X.
    const partes = [`${autor.toUpperCase()}.`];
    if (fonte) {
      const anoFinal = ano && !anoEmAutorOuFonte && !anoEmPagina ? `, ${ano}` : "";
      partes.push(`${fonte}${anoFinal}.`);
    } else {
      partes.push(ano ? `${ano}.` : "[s.d.].");
    }
    if (pag) partes.push(`${pag}.`);
    return partes.join(" ").replace(/\s+/g, " ").trim();
  }

  function formatSourceInline(q) {
    const parts = [];
    if (q.fonte) parts.push(q.fonte);
    if (q.ano) parts.push(q.ano);
    if (q.pagina) parts.push(q.pagina);
    return parts.join(", ");
  }

  function loweredFirst(texto) {
    const limpo = String(texto || "").trim();
    if (!limpo) return "";
    // Mantém siglas e nomes próprios grafados em maiúscula.
    if (/^[A-ZÁÉÍÓÚÂÊÔÃÕÇ]{2,}/.test(limpo) && !/^[A-ZÁÉÍÓÚÂÊÔÃÕÇ]{2,}\s+[a-záéíóúâêôãõç]/.test(limpo)) {
      return limpo;
    }
    return limpo.charAt(0).toLowerCase() + limpo.slice(1);
  }

  function formatEssayQuote(q) {
    const srcInline = formatSourceInline(q);
    const info = (q.autor_info || "").trim();
    const art = (q.autor_artigo || "").trim();
    const isAllusion = /\(Alusão\s+literária\)$/i.test(q.citacao);
    let cleanQuote = q.citacao
      .replace(/\s*\((?:Paráfrase(?:\s+conceitual)?|Alusão\s+literária)\)$/i, "")
      .trim();

    if (isAllusion) {
      if (q.fonte) {
        const escapedFonte = q.fonte.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        cleanQuote = cleanQuote.replace(new RegExp(`^Em\\s+${escapedFonte},\\s*`, "i"), "");
      }
      const lowered = cleanQuote.charAt(0).toLowerCase() + cleanQuote.slice(1);
      const authorWithInfo = info ? `${q.autor} (${info})` : q.autor;
      const ref = srcInline ? `${srcInline}, de ${authorWithInfo}` : authorWithInfo;
      return `Na obra ${ref}, observa-se que ${lowered}`;
    }

    if (q.tipo_citacao === "parafrase") {
      // Paráfrase declarada: o texto é uma síntese conceitual, nunca uma citação textual.
      const authorWithInfo = info ? `${q.autor} (${info})` : q.autor;
      const ref = srcInline ? `${srcInline}, de ${authorWithInfo}` : authorWithInfo;
      return (
        `A obra ${ref} permite sustentar que ${loweredFirst(cleanQuote)} ` +
        `(síntese conceitual, não citação textual).`
      );
    }

    if (q.autor_tipo === "norma") {
      const lead = art ? `${art} ${q.autor}` : q.autor;
      const aposto = info ? `, ${info}` : "";
      const ref = srcInline ? ` (${srcInline})` : "";
      return `Conforme dispõe ${lead}${aposto}${ref}, “${cleanQuote}”`;
    }

    if (q.autor_tipo === "instituicao") {
      const lead = art ? `${art} ${q.autor}` : q.autor;
      const aposto = info ? `, ${info}` : "";
      const ref = srcInline ? ` (${srcInline})` : "";
      return `Segundo ${lead}${aposto}${ref}, “${cleanQuote}”`;
    }

    if (info && !info.includes(",")) {
      const lead = art ? `${art} ${info}` : info;
      const ref = srcInline ? ` (${srcInline})` : "";
      return `Segundo ${lead} ${q.autor}${ref}, “${cleanQuote}”`;
    }

    const aposto = info ? `, ${info}` : "";
    const ref = srcInline ? ` (${srcInline})` : "";
    return `Segundo ${q.autor}${aposto}${ref}, “${cleanQuote}”`;
  }

  function formatQuoteForCopy(q) {
    const srcInline = formatSourceInline(q);
    if (state.copyFormat === "essay") {
      return formatEssayQuote(q);
    }
    if (state.copyFormat === "quote-only") {
      return `“${q.citacao}”`;
    }
    if (state.copyFormat === "full") {
      const abnt = formatAbntReference(q);
      return `“${q.citacao}” — ${q.autor}${q.autor_info ? ` (${q.autor_info})` : ""}${srcInline ? ` · ${srcInline}` : ""}\nConceito-chave: ${q.conceito_chave || q.tema_principal}\nComo usar: ${q.como_usar}${abnt ? `\nReferência ABNT: ${abnt}` : ""}`;
    }
    if (state.copyFormat === "abnt") {
      return formatAbntReference(q) || `“${q.citacao}” — ${q.autor}`;
    }
    return `“${q.citacao}” — ${q.autor}${q.autor_info ? `, ${q.autor_info}` : ""}${srcInline ? ` (${srcInline})` : ""}`;
  }

  /* Data Normalization */
  function inferEixoFromTags(tags) {
    if (!Array.isArray(tags)) return "";
    const t = tags.find((tag) => tag.startsWith("#tema-"));
    return t ? formatTagLabel(t) : "";
  }

  function normalizeQuoteRecord(item, index) {
    return {
      id: String(item.id || `CIT${index + 1}`),
      eixo: String(item.eixo || inferEixoFromTags(item.tags) || "Geral"),
      citacao: String(item.citacao || ""),
      autor: String(item.autor || "Autor"),
      autor_info: String(item.autor_info || ""),
      autor_artigo: String(item.autor_artigo || ""),
      autor_tipo: String(item.autor_tipo || "pessoa"),
      fonte: String(item.fonte || ""),
      ano: item.ano != null ? String(item.ano) : "",
      pagina: item.pagina != null ? String(item.pagina) : "",
      conceito_chave: String(item.conceito_chave || item.tema_principal || ""),
      tags: Array.isArray(item.tags) ? item.tags.map(String) : [],
      tema_principal: String(item.tema_principal || ""),
      como_usar: String(item.como_usar || ""),
      verificacao: String(item.verificacao || "#fonte-confirmada"),
      tipo_citacao: ["literal", "parafrase", "alusao"].includes(item.tipo_citacao)
        ? item.tipo_citacao
        : "literal",
      _isDraft: Boolean(item._isDraft),
      _order: index,
    };
  }

  function mergeAndIndexQuotes(rawArray) {
    state.baseQuotes = rawArray.map((item, idx) => normalizeQuoteRecord(item, idx));
    const merged = [
      ...state.baseQuotes,
      ...state.draftQuotes.map((d, idx) =>
        normalizeQuoteRecord({ ...d, _isDraft: true }, state.baseQuotes.length + idx)
      ),
    ];

    state.allQuotes = merged.map((q) => {
      const searchBlob = normalizeText(
        [
          q.id,
          q.eixo,
          q.citacao,
          q.autor,
          q.autor_info,
          q.fonte,
          q.ano,
          q.conceito_chave,
          q.tema_principal,
          q.como_usar,
          q.tags.join(" "),
        ].join(" ")
      );
      return { ...q, _searchBlob: searchBlob };
    });

    populateFacetOptions();
    renderAxesStrip();
    updatePoolBadge();
    updateFavoritesBadge();
    updateSrsBadges();
    updateMesaBadge();
    applyFilters();
  }

  /* SRS Logic */
  function getSrsStatus(id) {
    const rec = state.srs[id];
    if (!rec) return "new";
    if (rec.lastResult === "review") return "due";
    if (rec.nextReviewAt && rec.nextReviewAt <= Date.now()) return "due";
    return "known";
  }

  function recordSrsReview(id, isKnown) {
    const now = Date.now();
    const prev = state.srs[id] || { reps: 0, lapses: 0, intervalDays: 0 };

    let next;
    if (isKnown) {
      const reps = (prev.reps || 0) + 1;
      let intervalDays = 1;
      if (reps === 2) intervalDays = 3;
      else if (reps === 3) intervalDays = 7;
      else if (reps > 3) intervalDays = Math.min(60, Math.round((prev.intervalDays || 7) * 2));

      next = {
        reps,
        lapses: prev.lapses || 0,
        intervalDays,
        lastResult: "known",
        lastReviewedAt: now,
        nextReviewAt: now + intervalDays * 86400000,
      };
    } else {
      next = {
        reps: 0,
        lapses: (prev.lapses || 0) + 1,
        intervalDays: 0,
        lastResult: "review",
        lastReviewedAt: now,
        nextReviewAt: now,
      };
    }

    state.srs[id] = next;
    saveSrs();
    updateSrsBadges();
    return next;
  }

  function getDueQuotes() {
    return state.allQuotes.filter((q) => getSrsStatus(q.id) === "due");
  }

  function updateSrsBadges() {
    const dueCount = getDueQuotes().length;
    dom.srsDueHeaderCount.textContent = String(dueCount);
    dom.srsDueHeaderCount.hidden = dueCount === 0;
  }

  /* Badges & Facets */
  function updatePoolBadge() {
    const eixosCount = new Set(state.allQuotes.map((q) => q.eixo)).size;
    dom.poolBadge.textContent = `${state.allQuotes.length} citações · ${eixosCount} eixos`;
  }

  function updateFavoritesBadge() {
    const validFavCount = state.allQuotes.filter((q) => state.favorites.has(q.id)).length;
    dom.favoritesCount.textContent = String(validFavCount);
    dom.btnFavoritesFilter.setAttribute("aria-pressed", String(state.onlyFavorites));
  }

  function updateMesaBadge() {
    const filled = MESA_SLOTS.filter((s) => Boolean(state.mesa.slots[s.key])).length;
    dom.mesaCount.textContent = `${filled}/4`;
  }

  function buildTagFacetCounts(prefix) {
    const counts = new Map();
    for (const q of state.allQuotes) {
      for (const tag of q.tags) {
        if (tag.startsWith(prefix)) counts.set(tag, (counts.get(tag) || 0) + 1);
      }
    }
    return [...counts.entries()].sort((a, b) =>
      formatTagLabel(a[0]).localeCompare(formatTagLabel(b[0]), "pt-BR")
    );
  }

  function fillSelect(selectEl, defaultText, entries, labelFormatter, currentVal) {
    selectEl.textContent = "";
    const defOpt = document.createElement("option");
    defOpt.value = "";
    defOpt.textContent = defaultText;
    selectEl.appendChild(defOpt);

    for (const [val, count] of entries) {
      const opt = document.createElement("option");
      opt.value = val;
      opt.textContent = `${labelFormatter(val)} (${count})`;
      selectEl.appendChild(opt);
    }
    selectEl.value = currentVal || "";
  }

  function populateFacetOptions() {
    fillSelect(dom.filterUso, "Todos os momentos", buildTagFacetCounts("#uso-"), formatTagLabel, state.uso);
    fillSelect(dom.filterTipo, "Todos os tipos", buildTagFacetCounts("#tipo-"), formatTagLabel, state.tipo);
    fillSelect(dom.filterArg, "Todos os argumentos", buildTagFacetCounts("#arg-"), formatTagLabel, state.arg);
    fillSelect(dom.filterTom, "Todos os tons", buildTagFacetCounts("#tom-"), formatTagLabel, state.tom);
    fillSelect(
      dom.filterVerificacao,
      "Todas",
      buildTagFacetCounts("#fonte-").concat(buildTagFacetCounts("#verificar-")),
      formatTagLabel,
      state.verificacao
    );

    const authorCounts = new Map();
    for (const q of state.allQuotes) {
      authorCounts.set(q.autor, (authorCounts.get(q.autor) || 0) + 1);
    }
    const sortedAuthors = [...authorCounts.entries()].sort((a, b) =>
      a[0].localeCompare(b[0], "pt-BR")
    );
    fillSelect(dom.filterAutor, "Todos os autores", sortedAuthors, (a) => a, state.autor);

    dom.eixosDatalist.textContent = "";
    const eixos = [...new Set(state.allQuotes.map((q) => q.eixo))];
    for (const eixo of eixos) {
      const opt = document.createElement("option");
      opt.value = eixo;
      dom.eixosDatalist.appendChild(opt);
    }
  }

  function renderAxesStrip() {
    dom.axesStrip.textContent = "";
    const eixoCounts = new Map();
    for (const q of state.allQuotes) {
      eixoCounts.set(q.eixo, (eixoCounts.get(q.eixo) || 0) + 1);
    }

    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = `axis-filter-btn${state.eixo === "" ? " active" : ""}`;
    allBtn.textContent = "Todos ";
    const allCount = document.createElement("span");
    allCount.className = "axis-count";
    allCount.textContent = `(${state.allQuotes.length})`;
    allBtn.appendChild(allCount);
    allBtn.addEventListener("click", () => {
      state.eixo = "";
      applyFilters();
    });
    dom.axesStrip.appendChild(allBtn);

    const concursoCount = state.allQuotes.filter((q) => q.tags.includes("#concurso-trt-fcc")).length;
    if (concursoCount > 0) {
      const cBtn = document.createElement("button");
      cBtn.type = "button";
      cBtn.className = `axis-filter-btn axis-filter-highlight${state.extraTag === "#concurso-trt-fcc" ? " active" : ""}`;
      cBtn.title = "Citações curadas para provas discursivas do TRT (banca FCC)";
      cBtn.textContent = "Concurso TRT/FCC ";
      const cCount = document.createElement("span");
      cCount.className = "axis-count";
      cCount.textContent = `(${concursoCount})`;
      cBtn.appendChild(cCount);
      cBtn.addEventListener("click", () => {
        state.extraTag = state.extraTag === "#concurso-trt-fcc" ? "" : "#concurso-trt-fcc";
        applyFilters();
      });
      dom.axesStrip.appendChild(cBtn);
    }

    for (const [eixo, count] of eixoCounts.entries()) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `axis-filter-btn${state.eixo === eixo ? " active" : ""}`;
      btn.textContent = `${eixo} `;
      const countSpan = document.createElement("span");
      countSpan.className = "axis-count";
      countSpan.textContent = `(${count})`;
      btn.appendChild(countSpan);
      btn.addEventListener("click", () => {
        state.eixo = state.eixo === eixo ? "" : eixo;
        applyFilters();
      });
      dom.axesStrip.appendChild(btn);
    }
  }

  /* Filtering & Sorting */
  function applyFilters() {
    const queryNorm = normalizeText(state.search.trim());
    const terms = queryNorm ? queryNorm.split(/\s+/).filter(Boolean) : [];

    let results = state.allQuotes.filter((q) => {
      if (state.onlyFavorites && !state.favorites.has(q.id)) return false;
      if (state.eixo && q.eixo !== state.eixo) return false;
      if (state.uso && !q.tags.includes(state.uso)) return false;
      if (state.tipo && !q.tags.includes(state.tipo)) return false;
      if (state.arg && !q.tags.includes(state.arg)) return false;
      if (state.tom && !q.tags.includes(state.tom)) return false;
      if (state.autor && q.autor !== state.autor) return false;
      if (state.verificacao && q.verificacao !== state.verificacao && !q.tags.includes(state.verificacao)) {
        return false;
      }
      if (state.tipoCitacao && q.tipo_citacao !== state.tipoCitacao) return false;
      if (state.extraTag && !q.tags.includes(state.extraTag)) return false;

      if (terms.length > 0) {
        for (const term of terms) {
          if (!q._searchBlob.includes(term)) return false;
        }
      }
      return true;
    });

    results = sortQuotes(results);
    state.filteredQuotes = results;

    syncUrlParams();
    renderAxesStrip();
    renderActiveFilters();
    renderResultsCounter();
    renderResults();
  }

  function sortQuotes(list) {
    const arr = [...list];
    const { col, dir } = state.tableSort;
    const factor = dir === "desc" ? -1 : 1;

    if (state.view === "table" && col) {
      arr.sort((a, b) => {
        if (col === "id") return a.id.localeCompare(b.id, "pt-BR") * factor;
        if (col === "eixo") return a.eixo.localeCompare(b.eixo, "pt-BR") * factor;
        if (col === "author") return a.autor.localeCompare(b.autor, "pt-BR") * factor;
        if (col === "year") {
          const ya = parseInt(a.ano, 10) || 0;
          const yb = parseInt(b.ano, 10) || 0;
          return (ya - yb) * factor;
        }
        return (a._order - b._order) * factor;
      });
      return arr;
    }

    switch (state.sortOrder) {
      case "srs-due": {
        const rank = { due: 0, new: 1, known: 2 };
        arr.sort((a, b) => rank[getSrsStatus(a.id)] - rank[getSrsStatus(b.id)] || a._order - b._order);
        break;
      }
      case "author":
        arr.sort((a, b) => a.autor.localeCompare(b.autor, "pt-BR") || a._order - b._order);
        break;
      case "year-desc":
        arr.sort((a, b) => (parseInt(b.ano, 10) || -9999) - (parseInt(a.ano, 10) || -9999));
        break;
      case "length-asc":
        arr.sort((a, b) => a.citacao.length - b.citacao.length);
        break;
      case "favorites":
        arr.sort((a, b) => {
          const fa = state.favorites.has(a.id) ? 0 : 1;
          const fb = state.favorites.has(b.id) ? 0 : 1;
          return fa - fb || a._order - b._order;
        });
        break;
      default:
        arr.sort((a, b) => a._order - b._order);
        break;
    }
    return arr;
  }

  function renderActiveFilters() {
    const active = [];
    if (state.search.trim()) {
      active.push({ label: `Busca: "${state.search.trim()}"`, clear: () => { state.search = ""; dom.searchInput.value = ""; dom.btnClearSearch.hidden = true; } });
    }
    if (state.onlyFavorites) {
      active.push({ label: "Somente Favoritas", clear: () => { state.onlyFavorites = false; updateFavoritesBadge(); } });
    }
    if (state.eixo) {
      active.push({ label: `Eixo: ${state.eixo}`, clear: () => { state.eixo = ""; } });
    }
    if (state.uso) {
      active.push({ label: `Uso: ${formatTagLabel(state.uso)}`, clear: () => { state.uso = ""; dom.filterUso.value = ""; } });
    }
    if (state.tipo) {
      active.push({ label: `Tipo: ${formatTagLabel(state.tipo)}`, clear: () => { state.tipo = ""; dom.filterTipo.value = ""; } });
    }
    if (state.arg) {
      active.push({ label: `Argumento: ${formatTagLabel(state.arg)}`, clear: () => { state.arg = ""; dom.filterArg.value = ""; } });
    }
    if (state.tom) {
      active.push({ label: `Tom: ${formatTagLabel(state.tom)}`, clear: () => { state.tom = ""; dom.filterTom.value = ""; } });
    }
    if (state.autor) {
      active.push({ label: `Autor: ${state.autor}`, clear: () => { state.autor = ""; dom.filterAutor.value = ""; } });
    }
    if (state.tipoCitacao) {
      active.push({
        label: `Tipo de citação: ${formatTipoCitacao(state.tipoCitacao)}`,
        clear: () => {
          state.tipoCitacao = "";
          if (dom.filterTipoCitacao) dom.filterTipoCitacao.value = "";
        },
      });
    }
    if (state.extraTag) {
      active.push({
        label: `Tag: ${state.extraTag}`,
        clear: () => {
          state.extraTag = "";
        },
      });
    }
    if (state.verificacao) {
      active.push({ label: `Verificação: ${formatTagLabel(state.verificacao)}`, clear: () => { state.verificacao = ""; dom.filterVerificacao.value = ""; } });
    }
    if (state.extraTag) {
      active.push({ label: `Tag: ${state.extraTag}`, clear: () => { state.extraTag = ""; } });
    }

    dom.activeFiltersList.textContent = "";
    dom.activeFiltersBar.hidden = active.length === 0;

    for (const item of active) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "active-filter-chip";
      btn.textContent = `${item.label} ×`;
      btn.addEventListener("click", () => {
        item.clear();
        applyFilters();
      });
      dom.activeFiltersList.appendChild(btn);
    }
  }

  function clearAllFilters() {
    state.search = "";
    state.eixo = "";
    state.uso = "";
    state.tipo = "";
    state.arg = "";
    state.tom = "";
    state.autor = "";
    state.verificacao = "";
    state.tipoCitacao = "";
    state.extraTag = "";
    state.onlyFavorites = false;

    dom.searchInput.value = "";
    dom.btnClearSearch.hidden = true;
    dom.filterUso.value = "";
    dom.filterTipo.value = "";
    dom.filterArg.value = "";
    dom.filterTom.value = "";
    dom.filterAutor.value = "";
    dom.filterVerificacao.value = "";
    if (dom.filterTipoCitacao) dom.filterTipoCitacao.value = "";
    updateFavoritesBadge();
    applyFilters();
  }

  function renderResultsCounter() {
    const shown = state.filteredQuotes.length;
    const total = state.allQuotes.length;
    dom.resultsCounter.textContent =
      shown === total
        ? `Exibindo todas as ${total} citações`
        : `Exibindo ${shown} de ${total} citações`;
  }

  /* Safe DOM Highlighting */
  function appendHighlightedText(parentEl, text, rawQuery) {
    const cleanText = String(text || "");
    const q = normalizeText(rawQuery.trim());
    if (!q) {
      parentEl.appendChild(document.createTextNode(cleanText));
      return;
    }

    const terms = [...new Set(q.split(/\s+/).filter((t) => t.length >= 2))];
    if (terms.length === 0) {
      parentEl.appendChild(document.createTextNode(cleanText));
      return;
    }

    const normChars = [];
    const origIndices = [];
    for (let i = 0; i < cleanText.length; i++) {
      const n = normalizeText(cleanText[i]);
      for (let j = 0; j < n.length; j++) {
        normChars.push(n[j]);
        origIndices.push(i);
      }
    }
    const normStr = normChars.join("");
    const ranges = [];

    for (const term of terms) {
      let startIndex = 0;
      while (startIndex < normStr.length) {
        const idx = normStr.indexOf(term, startIndex);
        if (idx === -1) break;
        const origStart = origIndices[idx];
        const origEnd = origIndices[idx + term.length - 1] + 1;
        ranges.push([origStart, origEnd]);
        startIndex = idx + term.length;
      }
    }

    if (ranges.length === 0) {
      parentEl.appendChild(document.createTextNode(cleanText));
      return;
    }

    ranges.sort((a, b) => a[0] - b[0]);
    const merged = [ranges[0]];
    for (let i = 1; i < ranges.length; i++) {
      const prev = merged[merged.length - 1];
      if (ranges[i][0] <= prev[1]) {
        prev[1] = Math.max(prev[1], ranges[i][1]);
      } else {
        merged.push(ranges[i]);
      }
    }

    let cursor = 0;
    for (const [s, e] of merged) {
      if (s > cursor) {
        parentEl.appendChild(document.createTextNode(cleanText.slice(cursor, s)));
      }
      const mark = document.createElement("mark");
      mark.textContent = cleanText.slice(s, e);
      parentEl.appendChild(mark);
      cursor = e;
    }
    if (cursor < cleanText.length) {
      parentEl.appendChild(document.createTextNode(cleanText.slice(cursor)));
    }
  }

  /* Tags & Mesa Helpers */
  function handleTagClick(tag) {
    if (tag.startsWith("#uso-")) {
      state.uso = state.uso === tag ? "" : tag;
      dom.filterUso.value = state.uso;
    } else if (tag.startsWith("#tipo-")) {
      state.tipo = state.tipo === tag ? "" : tag;
      dom.filterTipo.value = state.tipo;
    } else if (tag.startsWith("#arg-")) {
      state.arg = state.arg === tag ? "" : tag;
      dom.filterArg.value = state.arg;
    } else if (tag.startsWith("#tom-")) {
      state.tom = state.tom === tag ? "" : tag;
      dom.filterTom.value = state.tom;
    } else if (tag.startsWith("#tema-")) {
      const matching = state.allQuotes.find((q) => q.tags.includes(tag));
      if (matching) {
        state.eixo = state.eixo === matching.eixo ? "" : matching.eixo;
      }
    } else if (["#fonte-confirmada", "#fonte-conferida", "#verificar-fonte"].includes(tag)) {
      state.verificacao = state.verificacao === tag ? "" : tag;
      dom.filterVerificacao.value = state.verificacao;
    } else {
      state.extraTag = state.extraTag === tag ? "" : tag;
    }
    applyFilters();
  }

  function isTagActive(tag) {
    return (
      state.uso === tag ||
      state.tipo === tag ||
      state.arg === tag ||
      state.tom === tag ||
      state.verificacao === tag ||
      state.extraTag === tag
    );
  }

  function createTagsElement(tags, includeStructural = true, hideAuthorTags = false) {
    const container = document.createElement("div");
    container.className = "tags-row";

    const displayTags = includeStructural
      ? tags.filter((t) => {
          if (t.startsWith("#tema-") || t.startsWith("#fonte-") || t.startsWith("#verificar-")) {
            return false;
          }
          if (hideAuthorTags && t.startsWith("#autor-")) {
            return false;
          }
          return true;
        })
      : tags;

    for (const tag of displayTags) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `tag-chip ${getTagCategoryClass(tag)}${isTagActive(tag) ? " is-active" : ""}`;
      btn.textContent = tag;
      btn.title = `Filtrar por ${formatTagLabel(tag)}`;
      btn.addEventListener("click", () => handleTagClick(tag));
      container.appendChild(btn);
    }
    return container;
  }

  function toggleFavorite(id) {
    if (state.favorites.has(id)) state.favorites.delete(id);
    else state.favorites.add(id);
    saveFavorites();
    updateFavoritesBadge();
    applyFilters();
  }

  function findQuoteSlotInMesa(id) {
    for (const s of MESA_SLOTS) {
      if (state.mesa.slots[s.key] === id) return s.key;
    }
    return null;
  }

  function inferPreferredSlot(q) {
    if (q.tags.includes("#uso-introducao") && !state.mesa.slots.intro) return "intro";
    if ((q.tags.includes("#uso-tese") || q.tags.includes("#uso-desenvolvimento")) && !state.mesa.slots.d1) return "d1";
    if (q.tags.includes("#uso-contrargumento") && !state.mesa.slots.d2) return "d2";
    if (q.tags.includes("#uso-conclusao") && !state.mesa.slots.conc) return "conc";
    const firstEmpty = MESA_SLOTS.find((s) => !state.mesa.slots[s.key]);
    return firstEmpty ? firstEmpty.key : "d1";
  }

  function toggleMesaQuote(q) {
    const existingSlot = findQuoteSlotInMesa(q.id);
    if (existingSlot) {
      state.mesa.slots[existingSlot] = null;
      saveMesa();
      updateMesaBadge();
      renderResults();
      if (!dom.mesaDrawer.hidden) renderMesaDrawer();
      showToast(`${q.id} removida da Mesa de Redação.`);
      return;
    }

    const targetSlot = inferPreferredSlot(q);
    state.mesa.slots[targetSlot] = q.id;
    saveMesa();
    updateMesaBadge();
    renderResults();
    if (!dom.mesaDrawer.hidden) renderMesaDrawer();
    const slotLabel = MESA_SLOTS.find((s) => s.key === targetSlot)?.label || targetSlot;
    showToast(`${q.id} adicionada à Mesa (${slotLabel})!`);
  }

  /* Render Views */
  function renderResults() {
    const list = state.filteredQuotes;
    const isEmpty = list.length === 0 && state.allQuotes.length > 0;
    dom.emptyState.hidden = !isEmpty;

    if (isEmpty) {
      dom.cardsGrid.hidden = true;
      dom.tableWrapper.hidden = true;
      dom.statsView.hidden = true;
      return;
    }

    if (state.view === "stats") {
      dom.cardsGrid.hidden = true;
      dom.tableWrapper.hidden = true;
      dom.statsView.hidden = false;
      renderStats();
      return;
    }

    dom.statsView.hidden = true;

    if (state.view === "cards") {
      dom.cardsGrid.hidden = false;
      dom.tableWrapper.hidden = true;
      renderCards(list);
    } else {
      dom.cardsGrid.hidden = true;
      dom.tableWrapper.hidden = false;
      renderTable(list);
    }
  }

  function renderCards(list) {
    dom.cardsGrid.textContent = "";
    const frag = document.createDocumentFragment();

    for (const q of list) {
      const card = document.createElement("article");
      card.className = "quote-card";

      const hiddenBySimulado = state.simulado && !state.revealedIds.has(q.id);

      const top = document.createElement("div");
      top.className = "card-top";

      const metaLeft = document.createElement("div");
      metaLeft.className = "card-meta-left";

      const idSpan = document.createElement("span");
      idSpan.className = "id-badge";
      idSpan.textContent = q.id;
      metaLeft.appendChild(idSpan);

      const axisBtn = document.createElement("button");
      axisBtn.type = "button";
      axisBtn.className = "axis-pill";
      axisBtn.textContent = q.eixo;
      axisBtn.title = `Filtrar pelo eixo ${q.eixo}`;
      axisBtn.addEventListener("click", () => {
        state.eixo = state.eixo === q.eixo ? "" : q.eixo;
        applyFilters();
      });
      metaLeft.appendChild(axisBtn);

      if (q._isDraft) {
        const draftBadge = document.createElement("span");
        draftBadge.className = "draft-pill";
        draftBadge.textContent = "Rascunho";
        metaLeft.appendChild(draftBadge);
      }

      if (!hiddenBySimulado) {
        const srsStatus = getSrsStatus(q.id);
        if (srsStatus === "known") {
          const srsBadge = document.createElement("span");
          srsBadge.className = "srs-pill is-known";
          srsBadge.textContent = "✓ Dominada";
          metaLeft.appendChild(srsBadge);
        } else if (srsStatus === "due") {
          const srsBadge = document.createElement("span");
          srsBadge.className = "srs-pill is-review";
          srsBadge.textContent = "↻ Revisar";
          metaLeft.appendChild(srsBadge);
        }
      }

      metaLeft.appendChild(createTipoBadge(q.tipo_citacao));
      metaLeft.appendChild(createVerifBadge(q.verificacao));

      const actions = document.createElement("div");
      actions.className = "card-actions";

      const isFav = state.favorites.has(q.id);
      const favBtn = document.createElement("button");
      favBtn.type = "button";
      favBtn.className = `btn-fav${isFav ? " is-fav" : ""}`;
      favBtn.textContent = isFav ? "★" : "☆";
      favBtn.setAttribute("aria-label", isFav ? "Remover dos favoritos" : "Adicionar aos favoritos");
      favBtn.title = isFav ? "Remover dos favoritos" : "Favoritar citação";
      favBtn.addEventListener("click", () => toggleFavorite(q.id));

      const mesaSlotKey = findQuoteSlotInMesa(q.id);
      const mesaBtn = document.createElement("button");
      mesaBtn.type = "button";
      mesaBtn.className = `btn btn-secondary btn-mesa${mesaSlotKey ? " is-in-mesa" : ""}`;
      mesaBtn.textContent = mesaSlotKey ? `✓ Mesa (${mesaSlotKey.toUpperCase()})` : "+ Mesa";
      mesaBtn.title = mesaSlotKey ? "Remover da Mesa de Redação" : "Adicionar à Mesa de Redação";
      mesaBtn.addEventListener("click", () => toggleMesaQuote(q));

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "btn btn-secondary btn-copy";
      copyBtn.textContent = "Copiar";
      copyBtn.addEventListener("click", () => copyToClipboard(formatQuoteForCopy(q), copyBtn));

      actions.appendChild(favBtn);
      actions.appendChild(mesaBtn);
      actions.appendChild(copyBtn);
      top.appendChild(metaLeft);
      top.appendChild(actions);
      card.appendChild(top);

      const blockquote = document.createElement("blockquote");
      blockquote.className = "quote-text";
      blockquote.appendChild(document.createTextNode("“"));
      appendHighlightedText(blockquote, q.citacao, state.search);
      blockquote.appendChild(document.createTextNode("”"));
      card.appendChild(blockquote);

      if (hiddenBySimulado) {
        const hiddenBox = document.createElement("div");
        hiddenBox.className = "simulado-hidden-box";

        const label = document.createElement("span");
        label.textContent = "Autor, fonte, conceito e uso na redação ocultos no Modo Simulado.";

        const revealBtn = document.createElement("button");
        revealBtn.type = "button";
        revealBtn.className = "btn btn-sm btn-primary";
        revealBtn.textContent = "Revelar resposta";
        revealBtn.addEventListener("click", () => {
          state.revealedIds.add(q.id);
          renderResults();
        });

        hiddenBox.appendChild(label);
        hiddenBox.appendChild(revealBtn);
        card.appendChild(hiddenBox);
      } else {
        const attrRow = document.createElement("div");
        attrRow.className = "attribution-row";

        const authorBtn = document.createElement("button");
        authorBtn.type = "button";
        authorBtn.className = "author-btn";
        appendHighlightedText(authorBtn, q.autor, state.search);
        authorBtn.title = `Filtrar citações de ${q.autor}`;
        authorBtn.addEventListener("click", () => {
          state.autor = state.autor === q.autor ? "" : q.autor;
          dom.filterAutor.value = state.autor;
          applyFilters();
        });
        attrRow.appendChild(authorBtn);

        if (q.autor_info) {
          const infoSpan = document.createElement("span");
          infoSpan.className = "author-info-text";
          infoSpan.appendChild(document.createTextNode("("));
          appendHighlightedText(infoSpan, q.autor_info, state.search);
          infoSpan.appendChild(document.createTextNode(")"));
          attrRow.appendChild(infoSpan);
        }

        const srcText = formatSourceFull(q);
        if (srcText) {
          const sep = document.createElement("span");
          sep.textContent = "·";
          const srcSpan = document.createElement("span");
          srcSpan.className = "source-text";
          appendHighlightedText(srcSpan, srcText, state.search);
          attrRow.appendChild(sep);
          attrRow.appendChild(srcSpan);
        }

        if (state.simulado) {
          const hideBtn = document.createElement("button");
          hideBtn.type = "button";
          hideBtn.className = "btn-link";
          hideBtn.textContent = "Ocultar";
          hideBtn.style.marginLeft = "auto";
          hideBtn.addEventListener("click", () => {
            state.revealedIds.delete(q.id);
            renderResults();
          });
          attrRow.appendChild(hideBtn);
        }

        card.appendChild(attrRow);

        const usageBox = document.createElement("div");
        usageBox.className = "usage-box";

        const usageHeader = document.createElement("div");
        usageHeader.className = "usage-header";

        const themeDiv = document.createElement("div");
        themeDiv.className = "usage-theme";
        appendHighlightedText(themeDiv, q.tema_principal, state.search);
        usageHeader.appendChild(themeDiv);

        if (q.conceito_chave) {
          const conceptSpan = document.createElement("span");
          conceptSpan.className = "concept-pill";
          appendHighlightedText(conceptSpan, q.conceito_chave, state.search);
          usageHeader.appendChild(conceptSpan);
        }

        const descP = document.createElement("p");
        descP.className = "usage-desc";
        appendHighlightedText(descP, q.como_usar, state.search);

        usageBox.appendChild(usageHeader);
        usageBox.appendChild(descP);
        card.appendChild(usageBox);
      }

      card.appendChild(createTagsElement(q.tags, true, hiddenBySimulado));
      frag.appendChild(card);
    }

    dom.cardsGrid.appendChild(frag);
  }

  function renderTable(list) {
    dom.tableBody.textContent = "";
    const frag = document.createDocumentFragment();

    const headerCells = dom.quotesTable.querySelectorAll("thead th.sortable");
    headerCells.forEach((th) => {
      th.classList.remove("sort-asc", "sort-desc");
      if (state.tableSort.col === th.dataset.sort) {
        th.classList.add(state.tableSort.dir === "asc" ? "sort-asc" : "sort-desc");
      }
    });

    for (const q of list) {
      const tr = document.createElement("tr");
      const hiddenBySimulado = state.simulado && !state.revealedIds.has(q.id);

      const tdId = document.createElement("td");
      const idBadge = document.createElement("span");
      idBadge.className = "id-badge";
      idBadge.textContent = q.id;
      tdId.appendChild(idBadge);
      tr.appendChild(tdId);

      const tdEixo = document.createElement("td");
      const axisBtn = document.createElement("button");
      axisBtn.type = "button";
      axisBtn.className = "axis-pill";
      axisBtn.textContent = q.eixo;
      axisBtn.addEventListener("click", () => {
        state.eixo = state.eixo === q.eixo ? "" : q.eixo;
        applyFilters();
      });
      tdEixo.appendChild(axisBtn);
      tr.appendChild(tdEixo);

      const tdQuote = document.createElement("td");
      tdQuote.className = "table-quote-cell";
      tdQuote.appendChild(document.createTextNode("“"));
      appendHighlightedText(tdQuote, q.citacao, state.search);
      tdQuote.appendChild(document.createTextNode("”"));
      tr.appendChild(tdQuote);

      const tdAuthor = document.createElement("td");
      if (hiddenBySimulado) {
        const note = document.createElement("span");
        note.className = "hidden-cell-note";
        note.textContent = "[Oculto]";
        tdAuthor.appendChild(note);
      } else {
        const authorBtn = document.createElement("button");
        authorBtn.type = "button";
        authorBtn.className = "author-btn";
        appendHighlightedText(authorBtn, q.autor, state.search);
        authorBtn.addEventListener("click", () => {
          state.autor = state.autor === q.autor ? "" : q.autor;
          dom.filterAutor.value = state.autor;
          applyFilters();
        });
        tdAuthor.appendChild(authorBtn);
        if (q.autor_info) {
          const infoDiv = document.createElement("div");
          infoDiv.className = "table-author-info";
          appendHighlightedText(infoDiv, q.autor_info, state.search);
          tdAuthor.appendChild(infoDiv);
        }
      }
      tr.appendChild(tdAuthor);

      const tdSource = document.createElement("td");
      if (hiddenBySimulado) {
        const note = document.createElement("span");
        note.className = "hidden-cell-note";
        note.textContent = "[Oculto]";
        tdSource.appendChild(note);
      } else {
        appendHighlightedText(tdSource, formatSourceFull(q) || "—", state.search);
      }
      tr.appendChild(tdSource);

      const tdConcept = document.createElement("td");
      if (hiddenBySimulado) {
        const note = document.createElement("span");
        note.className = "hidden-cell-note";
        note.textContent = "[Oculto]";
        tdConcept.appendChild(note);
      } else {
        appendHighlightedText(tdConcept, q.conceito_chave || q.tema_principal, state.search);
      }
      tr.appendChild(tdConcept);

      const tdUsage = document.createElement("td");
      tdUsage.className = "table-usage-cell";
      if (hiddenBySimulado) {
        const revBtn = document.createElement("button");
        revBtn.type = "button";
        revBtn.className = "btn btn-sm btn-primary";
        revBtn.textContent = "Revelar resposta";
        revBtn.addEventListener("click", () => {
          state.revealedIds.add(q.id);
          renderResults();
        });
        tdUsage.appendChild(revBtn);
      } else {
        appendHighlightedText(tdUsage, q.como_usar, state.search);
      }
      tr.appendChild(tdUsage);

      const tdTags = document.createElement("td");
      tdTags.className = "table-tags-cell";
      tdTags.appendChild(createTagsElement(q.tags, true, hiddenBySimulado));
      tr.appendChild(tdTags);

      const tdVerif = document.createElement("td");
      tdVerif.className = "td-verif-badges";
      tdVerif.appendChild(createTipoBadge(q.tipo_citacao));
      tdVerif.appendChild(createVerifBadge(q.verificacao, { short: true }));
      tr.appendChild(tdVerif);

      const tdActions = document.createElement("td");
      const actionsWrap = document.createElement("div");
      actionsWrap.className = "table-actions";

      const isFav = state.favorites.has(q.id);
      const favBtn = document.createElement("button");
      favBtn.type = "button";
      favBtn.className = `btn-fav${isFav ? " is-fav" : ""}`;
      favBtn.textContent = isFav ? "★" : "☆";
      favBtn.setAttribute("aria-label", isFav ? "Remover dos favoritos" : "Favoritar");
      favBtn.addEventListener("click", () => toggleFavorite(q.id));

      const mesaSlotKey = findQuoteSlotInMesa(q.id);
      const mesaBtn = document.createElement("button");
      mesaBtn.type = "button";
      mesaBtn.className = `btn btn-secondary btn-mesa${mesaSlotKey ? " is-in-mesa" : ""}`;
      mesaBtn.textContent = mesaSlotKey ? `✓ ${mesaSlotKey.toUpperCase()}` : "+ Mesa";
      mesaBtn.addEventListener("click", () => toggleMesaQuote(q));

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "btn btn-secondary btn-copy";
      copyBtn.textContent = "Copiar";
      copyBtn.addEventListener("click", () => copyToClipboard(formatQuoteForCopy(q), copyBtn));

      actionsWrap.appendChild(favBtn);
      actionsWrap.appendChild(mesaBtn);
      actionsWrap.appendChild(copyBtn);
      tdActions.appendChild(actionsWrap);
      tr.appendChild(tdActions);

      frag.appendChild(tr);
    }

    dom.tableBody.appendChild(frag);
  }

  /* Estatísticas do acervo */
  function countBy(list, keyFn) {
    const map = new Map();
    for (const item of list) {
      const keys = keyFn(item);
      for (const key of Array.isArray(keys) ? keys : [keys]) {
        if (!key) continue;
        map.set(key, (map.get(key) || 0) + 1);
      }
    }
    return map;
  }

  function renderStats() {
    const filtered = state.filteredQuotes;
    const total = state.allQuotes.length;
    const shown = filtered.length;
    const confirmed = filtered.filter((q) => q.verificacao === "#fonte-confirmada").length;
    const checkedConceito = filtered.filter((q) => q.verificacao === "#fonte-conferida").length;
    const withUso = filtered.filter((q) => q.tags.some((t) => t.startsWith("#uso-"))).length;
    const favorited = filtered.filter((q) => state.favorites.has(q.id)).length;

    /* KPIs */
    dom.statsKpis.textContent = "";
    const kpis = [
      { value: shown, label: shown === total ? "Citações no recorte" : `Recorte de ${total}` },
      { value: `${Math.round((confirmed / (shown || 1)) * 100)}%`, label: "Fonte confirmada" },
      { value: checkedConceito, label: "Conceito conferido" },
      { value: withUso, label: "Com orientação de uso" },
      { value: favorited, label: "Favoritas neste recorte" },
    ];
    for (const item of kpis) {
      const card = document.createElement("div");
      card.className = "kpi-card";
      const val = document.createElement("span");
      val.className = "kpi-value";
      val.textContent = String(item.value);
      const lbl = document.createElement("span");
      lbl.className = "kpi-label";
      lbl.textContent = item.label;
      card.appendChild(val);
      card.appendChild(lbl);
      dom.statsKpis.appendChild(card);
    }

    /* Helper de barras */
    const renderBars = (container, entries, opts = {}) => {
      container.textContent = "";
      const { limit = 20, tone = "", formatLabel = (k) => k, emptyText = "Sem dados no recorte atual." } = opts;
      if (entries.length === 0) {
        const p = document.createElement("p");
        p.className = "stats-empty";
        p.textContent = emptyText;
        container.appendChild(p);
        return;
      }
      const max = Math.max(...entries.map(([, v]) => v)) || 1;
      for (const [key, value] of entries.slice(0, limit)) {
        const row = document.createElement("div");
        row.className = "stats-bar-row";

        const label = document.createElement("span");
        label.className = "stats-bar-label";
        label.textContent = formatLabel(key);
        label.title = formatLabel(key);

        const track = document.createElement("div");
        track.className = "stats-bar-track";
        const fill = document.createElement("div");
        fill.className = `stats-bar-fill${tone ? ` ${tone}` : ""}`;
        fill.style.width = `${Math.max(2, Math.round((value / max) * 100))}%`;
        track.appendChild(fill);

        const val = document.createElement("span");
        val.className = "stats-bar-value";
        val.textContent = String(value);

        row.appendChild(label);
        row.appendChild(track);
        row.appendChild(val);
        container.appendChild(row);
      }
    };

    const sortedEntries = (map, compareFn) => [...map.entries()].sort(compareFn || ((a, b) => b[1] - a[1]));

    /* Eixos */
    renderBars(dom.statsAxes, sortedEntries(countBy(filtered, (q) => q.eixo)));

    /* Uso na redação */
    const usoOrder = ["#uso-introducao", "#uso-tese", "#uso-desenvolvimento", "#uso-contrargumento", "#uso-conclusao"];
    const usoMap = countBy(filtered, (q) => q.tags.filter((t) => t.startsWith("#uso-")));
    renderBars(
      dom.statsUsage,
      usoOrder.filter((t) => usoMap.has(t)).map((t) => [t, usoMap.get(t)]),
      { formatLabel: (t) => formatTagLabel(t) }
    );

    /* Tipos de repertório */
    const tipoMap = countBy(filtered, (q) => q.tags.find((t) => t.startsWith("#tipo-")));
    renderBars(dom.statsTypes, sortedEntries(tipoMap), { formatLabel: (t) => formatTagLabel(t) });

    /* Natureza do texto (literal / paráfrase / alusão) */
    if (dom.statsTiposCitacao) {
      const tipoCitMap = new Map([
        ["literal", 0],
        ["parafrase", 0],
        ["alusao", 0],
      ]);
      for (const q of filtered) {
        tipoCitMap.set(q.tipo_citacao, (tipoCitMap.get(q.tipo_citacao) || 0) + 1);
      }
      renderBars(
        dom.statsTiposCitacao,
        [...tipoCitMap.entries()].filter(([, v]) => v > 0),
        { formatLabel: (k) => `${formatTipoCitacao(k)} (${k})` }
      );
    }

    /* Concursos / bancas */
    if (dom.statsConcursos) {
      const concursosMap = countBy(filtered, (q) =>
        q.tags.filter((t) => t.startsWith("#concurso-")).map((t) => formatTagLabel(t))
      );
      renderBars(dom.statsConcursos, sortedEntries(concursosMap), {
        emptyText: "Nenhuma citação marcada para um concurso no recorte atual.",
      });
    }

    /* Verificação */
    const verifMap = countBy(filtered, (q) => q.verificacao);
    renderBars(
      dom.statsVerif,
      [
        ["#fonte-confirmada", verifMap.get("#fonte-confirmada") || 0],
        ["#fonte-conferida", verifMap.get("#fonte-conferida") || 0],
        ["#verificar-fonte", verifMap.get("#verificar-fonte") || 0],
      ],
      { formatLabel: (t) => formatTagLabel(t), tone: "" }
    );
    /* Cor própria por categoria */
    const verifRows = dom.statsVerif.querySelectorAll(".stats-bar-fill");
    if (verifRows[0]) verifRows[0].classList.add("is-success");
    if (verifRows[1]) verifRows[1].classList.add("is-info");
    if (verifRows[2]) verifRows[2].classList.add("is-warning");

    /* Autores mais frequentes */
    renderBars(dom.statsAuthors, sortedEntries(countBy(filtered, (q) => q.autor)), { limit: 10 });

    /* SRS */
    const srsMap = new Map([
      ["Dominadas", 0],
      ["Para revisar", 0],
      ["Não estudadas", 0],
    ]);
    for (const q of filtered) {
      const status = getSrsStatus(q.id);
      if (status === "known") srsMap.set("Dominadas", srsMap.get("Dominadas") + 1);
      else if (status === "due") srsMap.set("Para revisar", srsMap.get("Para revisar") + 1);
      else srsMap.set("Não estudadas", srsMap.get("Não estudadas") + 1);
    }
    renderBars(dom.statsSrs, [...srsMap.entries()]);
    const srsRows = dom.statsSrs.querySelectorAll(".stats-bar-fill");
    if (srsRows[0]) srsRows[0].classList.add("is-success");
    if (srsRows[1]) srsRows[1].classList.add("is-warning");
  }

  function downloadStatsCsv() {
    const esc = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
    const header = [
      "ID",
      "Eixo",
      "Autor",
      "Fonte",
      "Ano",
      "Pagina",
      "Conceito-chave",
      "Uso na redacao",
      "Tipo",
      "Verificacao",
      "TipoCitacao",
      "Favorita",
      "Status SRS",
      "Revisoes",
      "Proxima revisao",
      "Citacao",
    ];
    const rows = state.filteredQuotes.map((q) => {
      const rec = state.srs[q.id] || {};
      return [
        q.id,
        q.eixo,
        q.autor,
        q.fonte,
        q.ano,
        q.pagina,
        q.conceito_chave || q.tema_principal,
        q.tags.filter((t) => t.startsWith("#uso-")).map((t) => formatTagLabel(t)).join(" / "),
        q.tags.filter((t) => t.startsWith("#tipo-")).map((t) => formatTagLabel(t)).join(" / "),
        q.verificacao === "#fonte-confirmada"
          ? "confirmada"
          : q.verificacao === "#fonte-conferida"
            ? "conceito-conferido"
            : "verificar",
        q.tipo_citacao,
        state.favorites.has(q.id) ? "sim" : "nao",
        getSrsStatus(q.id),
        rec.reps || 0,
        rec.nextReviewAt ? new Date(rec.nextReviewAt).toISOString().slice(0, 10) : "",
        q.citacao,
      ].map(esc);
    });
    // BOM para o Excel abrir acentos corretamente
    const csv = "\ufeff" + [header.map(esc).join(";"), ...rows.map((r) => r.join(";"))].join("\r\n");
    downloadFile(`citacoes-${new Date().toISOString().slice(0, 10)}.csv`, csv, "text/csv;charset=utf-8");
  }

  /* Mesa de Redação Drawer */
  function openMesaDrawer() {
    dom.mesaThemeInput.value = state.mesa.theme || state.challenge.prompt || "";
    renderMesaDrawer();
    openModal(dom.mesaDrawer);
  }

  function getMesaQuotes() {
    return MESA_SLOTS.map((slot) => {
      const id = state.mesa.slots[slot.key];
      const quote = id ? state.allQuotes.find((q) => q.id === id) || null : null;
      return { slot, quote };
    });
  }

  function renderMesaDrawer() {
    dom.mesaSlots.textContent = "";

    for (const { slot, quote } of getMesaQuotes()) {
      const card = document.createElement("div");
      card.className = `mesa-slot-card${quote ? "" : " is-empty"}`;

      const header = document.createElement("div");
      header.className = "mesa-slot-header";

      const title = document.createElement("span");
      title.className = "mesa-slot-title";
      title.textContent = slot.label;
      header.appendChild(title);

      if (quote) {
        const controls = document.createElement("div");
        controls.className = "mesa-slot-controls";

        const moveSelect = document.createElement("select");
        moveSelect.className = "mesa-slot-select";
        moveSelect.setAttribute("aria-label", `Mover ${quote.id} para outro parágrafo`);
        for (const optSlot of MESA_SLOTS) {
          const opt = document.createElement("option");
          opt.value = optSlot.key;
          opt.textContent = optSlot.label;
          opt.selected = optSlot.key === slot.key;
          moveSelect.appendChild(opt);
        }
        moveSelect.addEventListener("change", (e) => {
          const destKey = e.target.value;
          if (destKey === slot.key) return;
          const displacedId = state.mesa.slots[destKey];
          state.mesa.slots[destKey] = quote.id;
          state.mesa.slots[slot.key] = displacedId || null;
          saveMesa();
          updateMesaBadge();
          renderMesaDrawer();
          renderResults();
        });

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "btn btn-sm btn-ghost";
        removeBtn.textContent = "Remover";
        removeBtn.addEventListener("click", () => {
          state.mesa.slots[slot.key] = null;
          saveMesa();
          updateMesaBadge();
          renderMesaDrawer();
          renderResults();
        });

        controls.appendChild(moveSelect);
        controls.appendChild(removeBtn);
        header.appendChild(controls);
        card.appendChild(header);

        const pQuote = document.createElement("p");
        pQuote.className = "mesa-slot-quote";
        pQuote.textContent = `“${quote.citacao}”`;
        card.appendChild(pQuote);

        const pMeta = document.createElement("div");
        pMeta.className = "mesa-slot-meta";
        const authorCred = quote.autor_info ? ` — ${quote.autor_info}` : "";
        pMeta.textContent = `${quote.id} · ${quote.autor}${authorCred} (${quote.conceito_chave || quote.tema_principal})`;
        card.appendChild(pMeta);

        const pSource = document.createElement("div");
        pSource.className = "mesa-slot-source";
        const srcFull = formatSourceFull(quote);
        pSource.textContent = srcFull ? `Fonte: ${srcFull}` : "Fonte não informada";
        card.appendChild(pSource);

        const abnt = formatAbntReference(quote);
        if (abnt) {
          const pAbnt = document.createElement("div");
          pAbnt.className = "mesa-slot-abnt";
          const abntLabel = document.createElement("span");
          abntLabel.className = "mesa-slot-abnt-label";
          abntLabel.textContent = "ABNT";
          const abntText = document.createElement("span");
          abntText.textContent = abnt;
          const abntCopy = document.createElement("button");
          abntCopy.type = "button";
          abntCopy.className = "btn-link";
          abntCopy.textContent = "copiar";
          abntCopy.addEventListener("click", () => copyToClipboard(abnt, null, "Referência ABNT copiada!"));
          pAbnt.appendChild(abntLabel);
          pAbnt.appendChild(abntText);
          pAbnt.appendChild(abntCopy);
          card.appendChild(pAbnt);
        }
      } else {
        card.appendChild(header);
        const hint = document.createElement("p");
        hint.className = "mesa-empty-hint";
        hint.textContent = `${slot.hint}. Clique em "+ Mesa" em qualquer citação do painel para preencher.`;
        card.appendChild(hint);
      }

      dom.mesaSlots.appendChild(card);
    }
  }

  function formatMesaMarkdown() {
    const theme = dom.mesaThemeInput.value.trim() || state.mesa.theme || "Projeto de Redação";
    const lines = [`# ${theme}`, ""];
    for (const { slot, quote } of getMesaQuotes()) {
      lines.push(`## ${slot.label}`);
      if (!quote) {
        lines.push("_Nenhuma citação selecionada._", "");
        continue;
      }
      const src = formatSourceFull(quote);
      const authorLabel = quote.autor_info ? `${quote.autor} (${quote.autor_info})` : quote.autor;
      lines.push(`- **Repertório (${quote.id} — ${quote.eixo}):** “${quote.citacao}”`);
      lines.push(`- **Autor/Fonte:** ${authorLabel}${src ? ` · ${src}` : ""}`);
      const abnt = formatAbntReference(quote);
      if (abnt) lines.push(`- **Referência (ABNT):** ${abnt}`);
      lines.push(`- **Modelo na redação:** ${formatEssayQuote(quote)}`);
      lines.push(`- **Conceito-chave:** ${quote.conceito_chave || quote.tema_principal}`);
      lines.push(`- **Como aplicar:** ${quote.como_usar}`, "");
    }
    return lines.join("\n");
  }

  /* Desafio Cronometrado */
  function formatClock(totalSeconds) {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function updateChallengeClockUi() {
    const s = state.challenge.secondsLeft;
    dom.challengeClock.textContent = formatClock(s);
    dom.challengeClock.classList.toggle("is-urgent", s > 0 && s <= 60);
    dom.challengeClock.classList.toggle("is-done", s === 0);
    dom.btnTimerToggle.textContent = state.challenge.running ? "Pausar" : s < 300 && s > 0 ? "Retomar" : "Iniciar";
  }

  function stopChallengeTimer() {
    if (state.challenge.intervalId) {
      clearInterval(state.challenge.intervalId);
      state.challenge.intervalId = null;
    }
    state.challenge.running = false;
    updateChallengeClockUi();
  }

  function startChallengeTimer() {
    if (state.challenge.secondsLeft <= 0) state.challenge.secondsLeft = 300;
    if (state.challenge.running) return;
    state.challenge.running = true;
    updateChallengeClockUi();

    state.challenge.intervalId = setInterval(() => {
      state.challenge.secondsLeft = Math.max(0, state.challenge.secondsLeft - 1);
      updateChallengeClockUi();
      if (state.challenge.secondsLeft === 0) {
        stopChallengeTimer();
        showToast("Tempo esgotado! Confira seu projeto na Mesa de Redação.");
      }
    }, 1000);
  }

  function drawChallengePrompt() {
    const current = state.challenge.prompt;
    const pool = CHALLENGE_PROMPTS.filter((p) => p !== current);
    const picked = pool[Math.floor(Math.random() * pool.length)] || CHALLENGE_PROMPTS[0];
    state.challenge.prompt = picked;
    dom.challengePromptInput.value = picked;
    state.mesa.theme = picked;
    saveMesa();
  }

  /* Flashcards & SRS */
  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function getSourceQuotesForFlashcards(mode) {
    if (mode === "due") {
      const due = getDueQuotes();
      return due.length > 0 ? due : [];
    }
    if (mode === "unseen") {
      return state.allQuotes.filter((q) => getSrsStatus(q.id) === "new");
    }
    return state.filteredQuotes;
  }

  function startFlashcards(customDeck = null, sourceMode = null) {
    if (sourceMode) {
      state.flashcards.sourceMode = sourceMode;
      dom.fcDeckSource.value = sourceMode;
    }

    const deckSource = customDeck || getSourceQuotesForFlashcards(state.flashcards.sourceMode);
    if (deckSource.length === 0) {
      const emptyMsg =
        state.flashcards.sourceMode === "due"
          ? "Nenhuma citação pendente de revisão no momento!"
          : state.flashcards.sourceMode === "unseen"
          ? "Você já estudou todas as citações do acervo!"
          : "Nenhuma citação selecionada para treinar.";
      showToast(emptyMsg);
      return;
    }

    state.flashcards.deck = shuffleArray(deckSource);
    state.flashcards.index = 0;
    state.flashcards.revealed = false;
    state.flashcards.knownIds = new Set();
    state.flashcards.reviewIds = new Set();

    dom.flashcardDeckInfo.textContent = `${state.flashcards.deck.length} carta(s) no baralho atual`;
    dom.fcStage.hidden = false;
    dom.fcSummary.hidden = true;
    openModal(dom.flashcardModal);
    renderFlashcard();
  }

  function renderFlashcard() {
    const fc = state.flashcards;
    const total = fc.deck.length;

    dom.fcKnownCount.textContent = String(fc.knownIds.size);
    dom.fcReviewCount.textContent = String(fc.reviewIds.size);

    if (fc.index >= total) {
      dom.fcProgressLabel.textContent = `Concluído (${total} de ${total})`;
      dom.fcProgressBar.style.width = "100%";
      dom.fcStage.hidden = true;
      dom.fcSummary.hidden = false;

      const known = fc.knownIds.size;
      const review = fc.reviewIds.size;
      const pct = total > 0 ? Math.round((known / total) * 100) : 0;
      dom.fcSummaryText.textContent = `Você dominou ${known} de ${total} citações (${pct}%) e marcou ${review} para revisão. O cronograma de repetição espaçada (SRS) foi atualizado.`;
      dom.btnFcRetryWrong.hidden = review === 0;
      dom.btnFcRetryWrong.textContent = `Revisar apenas as marcadas (${review})`;
      return;
    }

    const q = fc.deck[fc.index];
    dom.fcStage.hidden = false;
    dom.fcSummary.hidden = true;
    dom.fcProgressLabel.textContent = `Carta ${fc.index + 1} de ${total}`;
    dom.fcProgressBar.style.width = `${Math.round((fc.index / total) * 100)}%`;

    dom.fcId.textContent = q.id;
    dom.fcAxis.textContent = q.eixo;

    const srsRec = state.srs[q.id];
    if (srsRec) {
      const status = getSrsStatus(q.id);
      dom.fcSrsInfo.hidden = false;
      dom.fcSrsInfo.className = `srs-pill ${status === "known" ? "is-known" : "is-review"}`;
      dom.fcSrsInfo.textContent =
        status === "known"
          ? `Revisada (${srsRec.reps}x · interv. ${srsRec.intervalDays}d)`
          : "Pendente de revisão";
    } else {
      dom.fcSrsInfo.hidden = true;
    }

    dom.fcQuote.textContent = `“${q.citacao}”`;

    dom.fcTags.textContent = "";
    const hintTags = q.tags.filter(
      (t) =>
        !t.startsWith("#autor-") &&
        !t.startsWith("#fonte-") &&
        !t.startsWith("#verificar-") &&
        !t.startsWith("#tema-")
    );
    for (const tag of hintTags) {
      const span = document.createElement("span");
      span.className = `tag-chip ${getTagCategoryClass(tag)}`;
      span.textContent = `${formatTagLabel(tag)} (${tag})`;
      dom.fcTags.appendChild(span);
    }

    dom.fcAuthor.textContent = q.autor;
    dom.fcAuthorInfo.textContent = q.autor_info || "";
    dom.fcAuthorInfo.hidden = !q.autor_info;
    dom.fcSource.textContent = formatSourceFull(q) || "Sem fonte específica";
    dom.fcConcept.textContent = q.conceito_chave || q.tema_principal;
    dom.fcTheme.textContent = q.tema_principal;
    dom.fcHowToUse.textContent = q.como_usar;

    dom.fcAnswer.hidden = !fc.revealed;
    dom.btnFcReveal.hidden = fc.revealed;
    dom.fcEvalButtons.hidden = !fc.revealed;
  }

  function revealFlashcard() {
    state.flashcards.revealed = true;
    renderFlashcard();
  }

  function evaluateFlashcard(known) {
    const fc = state.flashcards;
    if (fc.index >= fc.deck.length) return;
    const q = fc.deck[fc.index];
    const updatedSrs = recordSrsReview(q.id, known);

    if (known) {
      fc.knownIds.add(q.id);
      fc.reviewIds.delete(q.id);
      showToast(`${q.id}: próxima revisão em ${updatedSrs.intervalDays} dia(s).`);
    } else {
      fc.reviewIds.add(q.id);
      fc.knownIds.delete(q.id);
    }
    fc.index += 1;
    fc.revealed = false;
    renderFlashcard();
    renderResults();
  }

  /* Progress & SRS Modal */
  function renderProgressModal() {
    let known = 0;
    let due = 0;
    let unseen = 0;
    let totalReps = 0;

    const perAxis = new Map();
    for (const q of state.allQuotes) {
      const status = getSrsStatus(q.id);
      if (status === "known") known += 1;
      else if (status === "due") due += 1;
      else unseen += 1;

      const rec = state.srs[q.id];
      if (rec) totalReps += (rec.reps || 0) + (rec.lapses || 0);

      if (!perAxis.has(q.eixo)) {
        perAxis.set(q.eixo, { total: 0, known: 0, due: 0, quotes: [] });
      }
      const bucket = perAxis.get(q.eixo);
      bucket.total += 1;
      if (status === "known") bucket.known += 1;
      if (status === "due") bucket.due += 1;
      bucket.quotes.push(q);
    }

    dom.progressKpis.textContent = "";
    const kpis = [
      { value: known, label: "Dominadas em dia" },
      { value: due, label: "Pendentes de revisão" },
      { value: unseen, label: "Ainda não estudadas" },
      { value: totalReps, label: "Revisões registradas" },
    ];
    for (const item of kpis) {
      const card = document.createElement("div");
      card.className = "kpi-card";
      const val = document.createElement("span");
      val.className = "kpi-value";
      val.textContent = String(item.value);
      const lbl = document.createElement("span");
      lbl.className = "kpi-label";
      lbl.textContent = item.label;
      card.appendChild(val);
      card.appendChild(lbl);
      dom.progressKpis.appendChild(card);
    }

    dom.progressAxesList.textContent = "";
    for (const [eixo, bucket] of perAxis.entries()) {
      const row = document.createElement("div");
      row.className = "progress-axis-row";

      const info = document.createElement("div");
      const name = document.createElement("div");
      name.className = "progress-axis-name";
      name.textContent = eixo;
      const meta = document.createElement("div");
      meta.className = "progress-axis-meta";
      meta.textContent = `${bucket.known}/${bucket.total} dominadas${bucket.due ? ` · ${bucket.due} revisar` : ""}`;
      info.appendChild(name);
      info.appendChild(meta);

      const bar = document.createElement("div");
      bar.className = "progress-bar";
      const fill = document.createElement("div");
      fill.className = "progress-fill";
      fill.style.width = `${Math.round((bucket.known / bucket.total) * 100)}%`;
      bar.appendChild(fill);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-sm btn-secondary";
      btn.textContent = "Treinar eixo";
      btn.addEventListener("click", () => {
        closeModal(dom.progressModal);
        startFlashcards(bucket.quotes, "filtered");
      });

      row.appendChild(info);
      row.appendChild(bar);
      row.appendChild(btn);
      dom.progressAxesList.appendChild(row);
    }

    dom.btnTrainDueFromProgress.disabled = due === 0;
    dom.btnTrainDueFromProgress.textContent = `Treinar pendentes agora (${due})`;
  }

  /* Export & Backup Modal */
  function getExportItems() {
    const scope = dom.exportScope.value || "filtered";
    let items;
    if (scope === "favorites") {
      items = state.allQuotes.filter((q) => state.favorites.has(q.id));
    } else if (scope === "mesa") {
      items = getMesaQuotes()
        .map((m) => m.quote)
        .filter(Boolean);
    } else if (scope === "all") {
      items = state.allQuotes;
    } else {
      items = state.filteredQuotes;
    }
    return items.map(({ _searchBlob, _order, _isDraft, ...clean }) => clean);
  }

  function formatExportContent() {
    const items = getExportItems();
    const format = dom.exportFormat.value || "json";

    if (format === "markdown") {
      const lines = [
        "| ID | Eixo | Citação | Autor | Fonte/Ano | Conceito-chave | Tags | Tema principal | Como usar na redação | Verificação |",
        "| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |",
      ];
      for (const q of items) {
        const src = formatSourceFull(q) || "-";
        const tags = q.tags.join(" ");
        lines.push(
          `| ${q.id} | ${q.eixo} | “${q.citacao}” | ${q.autor} | ${src} | ${q.conceito_chave || q.tema_principal} | ${tags} | ${q.tema_principal} | ${q.como_usar} | ${q.verificacao} |`
        );
      }
      return lines.join("\n");
    }

    if (format === "txt") {
      return items
        .map((q) => {
          const src = formatSourceFull(q);
          const authorCred = q.autor_info ? ` (${q.autor_info})` : "";
          const abnt = formatAbntReference(q);
          return `[${q.id} · ${q.eixo}] “${q.citacao}”\nAutor: ${q.autor}${authorCred}${src ? ` — ${src}` : ""}${abnt ? `\nReferência (ABNT): ${abnt}` : ""}\nModelo na redação: ${formatEssayQuote(q)}\nConceito-chave: ${q.conceito_chave || q.tema_principal}\nTema: ${q.tema_principal}\nComo usar: ${q.como_usar}\nTags: ${q.tags.join(" ")}\n`;
        })
        .join("\n----------------------------------------\n\n");
    }

    return JSON.stringify(items, null, 2);
  }

  function updateExportPreview() {
    dom.exportPreview.value = formatExportContent();
  }

  function renderBackupSummary() {
    const mesaFilled = MESA_SLOTS.filter((s) => Boolean(state.mesa.slots[s.key])).length;
    const srsCount = Object.keys(state.srs).length;
    const cards = [
      { value: state.favorites.size, label: "Favoritos salvos" },
      { value: srsCount, label: "Cartas no histórico SRS" },
      { value: `${mesaFilled}/4`, label: "Slots na Mesa" },
      { value: state.draftQuotes.length, label: "Rascunhos locais" },
    ];
    dom.backupSummary.textContent = "";
    for (const c of cards) {
      const el = document.createElement("div");
      el.className = "kpi-card";
      const val = document.createElement("span");
      val.className = "kpi-value";
      val.textContent = String(c.value);
      const lbl = document.createElement("span");
      lbl.className = "kpi-label";
      lbl.textContent = c.label;
      el.appendChild(val);
      el.appendChild(lbl);
      dom.backupSummary.appendChild(el);
    }
  }

  function buildUserBackupObject() {
    return {
      version: 1,
      app: "banco-de-citacoes",
      exportedAt: new Date().toISOString(),
      favorites: [...state.favorites],
      srs: state.srs,
      mesa: state.mesa,
      drafts: state.draftQuotes.map(({ _isDraft, ...rest }) => rest),
      preferences: {
        theme: document.documentElement.getAttribute("data-theme") || "light",
        view: state.view,
        copyFormat: state.copyFormat,
      },
    };
  }

  function restoreUserBackup(data, mode = "merge") {
    if (!data || typeof data !== "object" || data.app !== "banco-de-citacoes") {
      throw new Error("Arquivo de backup incompatível.");
    }

    const incomingFavs = Array.isArray(data.favorites) ? data.favorites.map(String) : [];
    const incomingSrs = data.srs && typeof data.srs === "object" ? data.srs : {};
    const incomingDrafts = Array.isArray(data.drafts) ? data.drafts : [];
    const incomingMesa = data.mesa && typeof data.mesa === "object" ? data.mesa : null;

    if (mode === "replace") {
      state.favorites = new Set(incomingFavs);
      state.srs = incomingSrs;
      state.draftQuotes = incomingDrafts.map((d) => ({ ...d, _isDraft: true }));
      if (incomingMesa) {
        state.mesa = {
          theme: String(incomingMesa.theme || ""),
          slots: {
            intro: incomingMesa.slots?.intro || null,
            d1: incomingMesa.slots?.d1 || null,
            d2: incomingMesa.slots?.d2 || null,
            conc: incomingMesa.slots?.conc || null,
          },
        };
      }
    } else {
      for (const id of incomingFavs) state.favorites.add(id);
      for (const [id, rec] of Object.entries(incomingSrs)) {
        const current = state.srs[id];
        if (!current || (rec.lastReviewedAt || 0) >= (current.lastReviewedAt || 0)) {
          state.srs[id] = rec;
        }
      }
      const existingDraftIds = new Set(state.draftQuotes.map((d) => d.id));
      for (const d of incomingDrafts) {
        if (!existingDraftIds.has(d.id)) {
          state.draftQuotes.push({ ...d, _isDraft: true });
        }
      }
      if (incomingMesa) {
        if (!state.mesa.theme && incomingMesa.theme) state.mesa.theme = incomingMesa.theme;
        for (const s of MESA_SLOTS) {
          if (!state.mesa.slots[s.key] && incomingMesa.slots?.[s.key]) {
            state.mesa.slots[s.key] = incomingMesa.slots[s.key];
          }
        }
      }
    }

    saveFavorites();
    saveSrs();
    saveDrafts();
    saveMesa();
    mergeAndIndexQuotes(state.baseQuotes);
    renderBackupSummary();
  }

  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  /* New Quote Modal */
  function buildNewQuoteObject() {
    const id = dom.nqId.value.trim().toUpperCase() || "NOV01";
    const eixo = dom.nqEixo.value.trim() || "Educação";
    const conceito_chave = dom.nqConceito.value.trim();
    const citacao = dom.nqCitacao.value.trim().replace(/^[“"]|[”"]$/g, "");
    const autor = dom.nqAutor.value.trim() || "Autor";
    const autor_info = dom.nqAutorInfo.value.trim();
    const fonte = dom.nqFonte.value.trim() || "Fonte";
    const ano = dom.nqAno.value.trim();
    const tipo = dom.nqTipo.value;
    const uso = dom.nqUso.value;
    const arg = dom.nqArg.value;
    const tom = dom.nqTom.value;
    const tema_principal = dom.nqTema.value.trim();
    const como_usar = dom.nqComoUsar.value.trim();
    const verificacao = dom.nqVerificacao.value;

    const temaTag = `#tema-${slugify(eixo) || "geral"}`;
    const autorTag = `#autor-${slugify(autor) || "especifico"}`;

    return {
      id,
      eixo,
      citacao,
      autor,
      ...(autor_info ? { autor_info } : {}),
      fonte,
      ano,
      conceito_chave: conceito_chave || tema_principal,
      tags: [temaTag, tipo, arg, uso, tom, autorTag, verificacao],
      tema_principal,
      como_usar,
      verificacao,
    };
  }

  function updateNewQuotePreview() {
    const obj = buildNewQuoteObject();
    dom.nqJsonPreview.value = JSON.stringify(obj, null, 2);
  }

  function suggestNextIdForEixo(eixo) {
    const norm = normalizeText(eixo.trim());
    const matching = state.allQuotes.filter((q) => normalizeText(q.eixo) === norm);
    if (matching.length === 0) return;
    const samplePrefix = matching[0].id.replace(/\d+$/, "");
    let maxNum = 0;
    for (const q of matching) {
      const m = q.id.match(/(\d+)$/);
      if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10));
    }
    if (samplePrefix) {
      dom.nqId.value = `${samplePrefix}${String(maxNum + 1).padStart(2, "0")}`;
    }
  }

  function renderLocalDraftsInfo() {
    dom.localDraftsInfo.textContent = "";
    const count = state.draftQuotes.length;
    if (count === 0) {
      dom.localDraftsInfo.textContent = "Nenhum rascunho local salvo.";
      return;
    }
    const span = document.createElement("span");
    span.textContent = `${count} rascunho(s) salvo(s) localmente no navegador.`;
    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "btn-link";
    clearBtn.textContent = "Limpar rascunhos";
    clearBtn.addEventListener("click", () => {
      state.draftQuotes = [];
      saveDrafts();
      mergeAndIndexQuotes(state.baseQuotes);
      renderLocalDraftsInfo();
      showToast("Rascunhos locais removidos.");
    });
    dom.localDraftsInfo.appendChild(span);
    dom.localDraftsInfo.appendChild(clearBtn);
  }

  /* View & Events */
  function setView(view) {
    if (view !== "stats") state.lastView = view;
    state.view = view;
    localStorage.setItem(STORAGE_KEYS.view, view);
    const views = [
      ["cards", dom.btnViewCards],
      ["table", dom.btnViewTable],
      ["stats", dom.btnViewStats],
    ];
    for (const [name, btn] of views) {
      if (!btn) continue;
      const isActive = view === name;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    }
    applyFilters();
    // Ao trocar de visão, mantém o foco no painel de resultados
    if (view === "stats") dom.statsView.focus();
    else if (view === "table") dom.tableWrapper.focus();
    else dom.cardsGrid.focus();
  }

  /* Modal layer manager: foco preso no diálogo, Escape fecha e o foco volta
     ao elemento que abriu o modal. */
  const modalStack = [];

  const FOCUSABLE_SELECTOR = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled]):not([type='hidden'])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    "[tabindex]:not([tabindex='-1'])",
  ].join(",");

  function getFocusable(container) {
    return [...container.querySelectorAll(FOCUSABLE_SELECTOR)].filter(
      (el) => !el.hidden && el.getClientRects().length > 0
    );
  }

  function openModal(el) {
    if (!el || !el.hidden) return;
    modalStack.push({ el, previous: document.activeElement });
    el.hidden = false;
    const focusables = getFocusable(el);
    const target = el.querySelector("[autofocus]") || focusables[0] || el;
    if (target !== el && typeof target.focus === "function") target.focus();
    else {
      if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
      el.focus();
    }
  }

  function closeModal(el) {
    if (!el) return;
    el.hidden = true;
    const idx = modalStack.findIndex((entry) => entry.el === el);
    if (idx === -1) return;
    const [{ previous }] = modalStack.splice(idx, 1);
    if (previous && typeof previous.focus === "function" && previous.isConnected) {
      previous.focus();
    }
  }

  function closeTopModal() {
    const top = modalStack[modalStack.length - 1];
    if (top) closeModal(top.el);
  }

  function trapModalFocus(el, e) {
    if (e.key !== "Tab") return;
    const focusables = getFocusable(el);
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === el)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function bindEvents() {
    dom.btnThemeToggle.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      applyTheme(current === "dark" ? "light" : "dark", true);
    });

    dom.btnFavoritesFilter.addEventListener("click", () => {
      state.onlyFavorites = !state.onlyFavorites;
      updateFavoritesBadge();
      applyFilters();
    });

    dom.searchInput.addEventListener("input", (e) => {
      state.search = e.target.value;
      dom.btnClearSearch.hidden = state.search.length === 0;
      applyFilters();
    });

    dom.btnClearSearch.addEventListener("click", () => {
      state.search = "";
      dom.searchInput.value = "";
      dom.btnClearSearch.hidden = true;
      dom.searchInput.focus();
      applyFilters();
    });

    dom.btnToggleFilters.addEventListener("click", () => {
      const isHidden = !dom.facetsPanel.hidden;
      dom.facetsPanel.hidden = isHidden;
      dom.btnToggleFilters.setAttribute("aria-expanded", String(!isHidden));
    });

    dom.filterUso.addEventListener("change", (e) => { state.uso = e.target.value; applyFilters(); });
    dom.filterTipo.addEventListener("change", (e) => { state.tipo = e.target.value; applyFilters(); });
    dom.filterArg.addEventListener("change", (e) => { state.arg = e.target.value; applyFilters(); });
    dom.filterTom.addEventListener("change", (e) => { state.tom = e.target.value; applyFilters(); });
    dom.filterAutor.addEventListener("change", (e) => { state.autor = e.target.value; applyFilters(); });
    dom.filterVerificacao.addEventListener("change", (e) => { state.verificacao = e.target.value; applyFilters(); });
    dom.filterTipoCitacao.addEventListener("change", (e) => { state.tipoCitacao = e.target.value; applyFilters(); });
    dom.sortOrder.addEventListener("change", (e) => { state.sortOrder = e.target.value; state.tableSort.col = null; applyFilters(); });

    dom.btnClearAllFilters.addEventListener("click", clearAllFilters);
    dom.btnResetFromEmpty.addEventListener("click", clearAllFilters);
    dom.btnCopyFilterLink.addEventListener("click", () => {
      copyToClipboard(window.location.href, null, "Link com os filtros atuais copiado!");
    });

    dom.toggleSimulado.addEventListener("change", (e) => {
      state.simulado = e.target.checked;
      dom.simuladoBanner.hidden = !state.simulado;
      if (!state.simulado) state.revealedIds.clear();
      syncUrlParams();
      renderResults();
    });

    dom.btnRevealAll.addEventListener("click", () => {
      for (const q of state.filteredQuotes) state.revealedIds.add(q.id);
      renderResults();
    });

    dom.btnHideAll.addEventListener("click", () => {
      state.revealedIds.clear();
      renderResults();
    });

    dom.copyFormat.addEventListener("change", (e) => {
      state.copyFormat = e.target.value;
      localStorage.setItem(STORAGE_KEYS.copyFormat, state.copyFormat);
    });

    dom.btnViewCards.addEventListener("click", () => setView("cards"));
    dom.btnViewTable.addEventListener("click", () => setView("table"));
    dom.btnViewStats.addEventListener("click", () => setView("stats"));
    dom.btnStatsExport.addEventListener("click", downloadStatsCsv);
    dom.btnExportCsv.addEventListener("click", downloadStatsCsv);

    dom.quotesTable.querySelectorAll("thead th.sortable").forEach((th) => {
      th.addEventListener("click", () => {
        const col = th.dataset.sort;
        if (state.tableSort.col === col) {
          state.tableSort.dir = state.tableSort.dir === "asc" ? "desc" : "asc";
        } else {
          state.tableSort.col = col;
          state.tableSort.dir = "asc";
        }
        applyFilters();
      });
    });

    /* Mesa de Redação */
    dom.btnOpenMesa.addEventListener("click", openMesaDrawer);
    dom.btnCloseMesa.addEventListener("click", () => closeModal(dom.mesaDrawer));
    dom.mesaDrawer.addEventListener("click", (e) => {
      if (e.target === dom.mesaDrawer) closeModal(dom.mesaDrawer);
    });
    dom.mesaThemeInput.addEventListener("input", (e) => {
      state.mesa.theme = e.target.value;
      saveMesa();
    });
    dom.btnClearMesa.addEventListener("click", () => {
      state.mesa.slots = { intro: null, d1: null, d2: null, conc: null };
      saveMesa();
      updateMesaBadge();
      renderMesaDrawer();
      renderResults();
      showToast("Mesa de Redação limpa.");
    });
    dom.btnCopyMesa.addEventListener("click", () => {
      copyToClipboard(formatMesaMarkdown(), null, "Projeto de texto copiado!");
    });
    dom.btnDownloadMesa.addEventListener("click", () => {
      downloadFile("projeto-de-texto.md", formatMesaMarkdown(), "text/markdown;charset=utf-8");
      showToast("Arquivo projeto-de-texto.md baixado!");
    });

    /* Challenge Bar */
    dom.btnToggleChallenge.addEventListener("click", () => {
      state.challenge.active = !state.challenge.active;
      dom.challengeBar.hidden = !state.challenge.active;
      dom.btnToggleChallenge.setAttribute("aria-pressed", String(state.challenge.active));
      if (state.challenge.active && !state.challenge.prompt) {
        drawChallengePrompt();
      }
      updateChallengeClockUi();
    });
    dom.btnDrawPrompt.addEventListener("click", drawChallengePrompt);
    dom.challengePromptInput.addEventListener("input", (e) => {
      state.challenge.prompt = e.target.value;
      state.mesa.theme = e.target.value;
      saveMesa();
    });
    dom.btnTimerToggle.addEventListener("click", () => {
      if (state.challenge.running) stopChallengeTimer();
      else startChallengeTimer();
    });
    dom.btnTimerAddMin.addEventListener("click", () => {
      state.challenge.secondsLeft += 60;
      updateChallengeClockUi();
    });
    dom.btnTimerReset.addEventListener("click", () => {
      stopChallengeTimer();
      state.challenge.secondsLeft = 300;
      updateChallengeClockUi();
    });
    dom.btnFinishChallenge.addEventListener("click", () => {
      stopChallengeTimer();
      openMesaDrawer();
    });
    dom.btnCloseChallenge.addEventListener("click", () => {
      stopChallengeTimer();
      state.challenge.active = false;
      dom.challengeBar.hidden = true;
      dom.btnToggleChallenge.setAttribute("aria-pressed", "false");
    });

    /* Flashcards */
    dom.btnStartFlashcards.addEventListener("click", () => startFlashcards(null, "filtered"));
    dom.fcDeckSource.addEventListener("change", (e) => startFlashcards(null, e.target.value));
    dom.btnCloseFlashcards.addEventListener("click", () => closeModal(dom.flashcardModal));
    dom.btnShuffleDeck.addEventListener("click", () => startFlashcards(state.flashcards.deck));
    dom.btnFcReveal.addEventListener("click", revealFlashcard);
    dom.btnFcKnown.addEventListener("click", () => evaluateFlashcard(true));
    dom.btnFcReview.addEventListener("click", () => evaluateFlashcard(false));
    dom.btnFcCopy.addEventListener("click", () => {
      const q = state.flashcards.deck[state.flashcards.index];
      if (q) copyToClipboard(formatQuoteForCopy(q));
    });
    dom.btnFcRestart.addEventListener("click", () => startFlashcards(state.flashcards.deck));
    dom.btnFcRetryWrong.addEventListener("click", () => {
      const reviewDeck = state.flashcards.deck.filter((q) => state.flashcards.reviewIds.has(q.id));
      startFlashcards(reviewDeck);
    });
    dom.btnFcFinish.addEventListener("click", () => closeModal(dom.flashcardModal));

    /* Progress & SRS Modal */
    dom.btnOpenProgress.addEventListener("click", () => {
      renderProgressModal();
      openModal(dom.progressModal);
    });
    dom.btnCloseProgress.addEventListener("click", () => closeModal(dom.progressModal));
    dom.btnCloseProgressFooter.addEventListener("click", () => closeModal(dom.progressModal));
    dom.btnTrainDueFromProgress.addEventListener("click", () => {
      closeModal(dom.progressModal);
      startFlashcards(null, "due");
    });
    dom.btnResetSrs.addEventListener("click", () => {
      state.srs = {};
      saveSrs();
      updateSrsBadges();
      renderProgressModal();
      renderResults();
      showToast("Histórico de repetições zerado.");
    });

    /* Export & Backup Modal */
    dom.btnOpenExportModal.addEventListener("click", () => {
      const favCount = state.allQuotes.filter((q) => state.favorites.has(q.id)).length;
      const mesaCount = MESA_SLOTS.filter((s) => Boolean(state.mesa.slots[s.key])).length;
      dom.exportScope.options[0].textContent = `Seleção filtrada atual (${state.filteredQuotes.length})`;
      dom.exportScope.options[1].textContent = `Apenas favoritas (${favCount})`;
      dom.exportScope.options[2].textContent = `Mesa de Redação (${mesaCount})`;
      dom.exportScope.options[3].textContent = `Pool completo (${state.allQuotes.length})`;
      updateExportPreview();
      renderBackupSummary();
      openModal(dom.exportModal);
    });
    dom.btnCloseExport.addEventListener("click", () => closeModal(dom.exportModal));
    dom.tabExportQuotes.addEventListener("click", () => {
      dom.tabExportQuotes.classList.add("active");
      dom.tabExportQuotes.setAttribute("aria-selected", "true");
      dom.tabUserBackup.classList.remove("active");
      dom.tabUserBackup.setAttribute("aria-selected", "false");
      dom.panelExportQuotes.hidden = false;
      dom.panelUserBackup.hidden = true;
    });
    dom.tabUserBackup.addEventListener("click", () => {
      dom.tabUserBackup.classList.add("active");
      dom.tabUserBackup.setAttribute("aria-selected", "true");
      dom.tabExportQuotes.classList.remove("active");
      dom.tabExportQuotes.setAttribute("aria-selected", "false");
      dom.panelUserBackup.hidden = false;
      dom.panelExportQuotes.hidden = true;
      renderBackupSummary();
    });

    dom.exportScope.addEventListener("change", updateExportPreview);
    dom.exportFormat.addEventListener("change", updateExportPreview);
    dom.btnCopyExport.addEventListener("click", () => copyToClipboard(dom.exportPreview.value));
    dom.btnDownloadExport.addEventListener("click", () => {
      const fmt = dom.exportFormat.value || "json";
      const ext = fmt === "json" ? "json" : fmt === "markdown" ? "md" : "txt";
      const mime = fmt === "json" ? "application/json;charset=utf-8" : "text/plain;charset=utf-8";
      downloadFile(`citacoes-export.${ext}`, dom.exportPreview.value, mime);
      showToast(`Arquivo citacoes-export.${ext} baixado!`);
    });

    dom.btnDownloadBackup.addEventListener("click", () => {
      const backupJson = JSON.stringify(buildUserBackupObject(), null, 2);
      const dateStr = new Date().toISOString().slice(0, 10);
      downloadFile(`backup-citacoes-${dateStr}.json`, backupJson, "application/json;charset=utf-8");
      showToast("Backup pessoal baixado!");
    });
    dom.backupFileInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          restoreUserBackup(parsed, dom.backupMergeMode.value);
          showToast("Backup restaurado com sucesso!");
        } catch (err) {
          showToast(err.message || "Falha ao ler arquivo de backup.");
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    });

    /* New Quote Modal */
    dom.btnOpenNewModal.addEventListener("click", () => {
      renderLocalDraftsInfo();
      updateNewQuotePreview();
      openModal(dom.newQuoteModal);
    });
    dom.btnCloseNewQuote.addEventListener("click", () => closeModal(dom.newQuoteModal));
    dom.nqEixo.addEventListener("change", (e) => {
      if (!dom.nqId.value.trim()) suggestNextIdForEixo(e.target.value);
      updateNewQuotePreview();
    });
    dom.newQuoteForm.addEventListener("input", updateNewQuotePreview);
    dom.btnCopyNewJson.addEventListener("click", () => copyToClipboard(dom.nqJsonPreview.value));
    dom.newQuoteForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const obj = buildNewQuoteObject();
      if (state.allQuotes.some((q) => q.id === obj.id)) {
        showToast(`Já existe uma citação com o ID ${obj.id}. Escolha outro ID.`);
        dom.nqId.focus();
        return;
      }
      state.draftQuotes.push({ ...obj, _isDraft: true });
      saveDrafts();
      mergeAndIndexQuotes(state.baseQuotes);
      renderLocalDraftsInfo();
      dom.newQuoteForm.reset();
      updateNewQuotePreview();
      dom.newQuoteModal.hidden = true;
      showToast(`Citação ${obj.id} adicionada como rascunho local!`);
    });

    /* Backdrop closes */
    [dom.flashcardModal, dom.progressModal, dom.exportModal, dom.newQuoteModal].forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeModal(backdrop);
      });
    });

    /* Manual JSON fallback */
    dom.manualJsonInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          const list = Array.isArray(parsed) ? parsed : parsed.citacoes;
          if (!Array.isArray(list)) throw new Error("Formato inválido");
          dom.errorBanner.hidden = true;
          mergeAndIndexQuotes(list);
          showToast(`${list.length} citações carregadas!`);
        } catch {
          showToast("Arquivo JSON inválido.");
        }
      };
      reader.readAsText(file);
    });

    /* Offline / Online status */
    if (typeof navigator !== "undefined" && "onLine" in navigator) {
      const updateOnlineStatus = () => {
        dom.offlineBadge.hidden = navigator.onLine;
      };
      window.addEventListener("online", updateOnlineStatus);
      window.addEventListener("offline", updateOnlineStatus);
      updateOnlineStatus();
    }

    /* Keyboard Shortcuts */
    document.addEventListener("keydown", (e) => {
      const topModal = modalStack[modalStack.length - 1];
      if (topModal) {
        if (e.key === "Escape") {
          e.preventDefault();
          closeTopModal();
          return;
        }
        trapModalFocus(topModal.el, e);
      }

      if (!dom.flashcardModal.hidden) {
        if (dom.fcStage.hidden) return;
        if (e.key === " " || e.key === "Enter") {
          if (!state.flashcards.revealed) {
            e.preventDefault();
            revealFlashcard();
          }
        } else if (state.flashcards.revealed) {
          if (e.key === "1") evaluateFlashcard(false);
          else if (e.key === "2") evaluateFlashcard(true);
          else if (e.key.toLowerCase() === "c") {
            const q = state.flashcards.deck[state.flashcards.index];
            if (q) copyToClipboard(formatQuoteForCopy(q));
          }
        }
        return;
      }

      if (
        !dom.exportModal.hidden ||
        !dom.newQuoteModal.hidden ||
        !dom.progressModal.hidden ||
        !dom.mesaDrawer.hidden
      ) {
        return;
      }

      const tagName = document.activeElement?.tagName;
      const isTyping = tagName === "INPUT" || tagName === "TEXTAREA" || tagName === "SELECT";

      if (e.key === "/" && !isTyping) {
        e.preventDefault();
        dom.searchInput.focus();
      } else if (e.key === "Escape" && document.activeElement === dom.searchInput) {
        state.search = "";
        dom.searchInput.value = "";
        dom.btnClearSearch.hidden = true;
        dom.searchInput.blur();
        applyFilters();
      }
    });
  }

  function registerServiceWorker() {
    if (
      typeof navigator !== "undefined" &&
      "serviceWorker" in navigator &&
      window.location &&
      (window.location.protocol === "https:" || window.location.protocol === "http:")
    ) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
  }

  async function init() {
    cacheDom();
    loadPreferences();
    applyUrlParams();
    bindEvents();
    setView(state.view);
    registerServiceWorker();

    try {
      const response = await fetch("./citacoes.json", { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const json = await response.json();
      const list = Array.isArray(json) ? json : json.citacoes;
      if (!Array.isArray(list)) throw new Error("JSON sem lista de citações");
      mergeAndIndexQuotes(list);
    } catch (err) {
      console.error("Erro ao carregar citacoes.json:", err);
      dom.errorBanner.hidden = false;
      dom.poolBadge.textContent = "Erro ao carregar";
      dom.resultsCounter.textContent = "Aguardando arquivo citacoes.json…";
    }
  }

  document.addEventListener("DOMContentLoaded", init);

  // Exposto apenas em execução fora do navegador (testes automatizados).
  if (typeof module !== "undefined" && module.exports) {
    module.exports.__test__ = {
      formatAbntReference,
      formatEssayQuote,
      formatQuoteForCopy,
      formatMesaMarkdown,
      normalizeText,
      formatTagLabel,
      formatSourceFull,
    };
  }
  if (typeof window !== "undefined") {
    window.__citacoesTestApi = {
      formatAbntReference,
      formatEssayQuote,
      formatQuoteForCopy,
      formatMesaMarkdown,
      normalizeText,
      formatTagLabel,
      formatSourceFull,
    };
  }
})();
