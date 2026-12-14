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
    aprender: "citacoes_aprender_v1",
    lab: "citacoes_lab_v1",
    temas: "citacoes_temas_v1",
    revisao: "citacoes_revisao_v1",
    proposta: "citacoes_proposta_v1",
    decisao: "citacoes_decisao_v1",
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
    essay: { tema: "", eixo: "", anchorId: "", modo: "slots", linhas: "", pickEixo: "" },
    aprender: { secao: "licoes", atual: "estrutura-fcc", feitas: [], conferido: false },
    lab: { modelo: "introducao", slots: {} },
    temas: { atual: "" },
    revisao: { texto: "" },
    proposta: { texto: "" },
    decisao: { promptId: "", passo: 1, escolhas: {}, tema: "", mecanismos: [], tese: "", teseFinal: "" },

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
      discreto: false,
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
      "btnToggleClock",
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
      "controlsPanel",
      "btnHeaderMore",
      "headerMorePanel",
      "resultsCounter",
      "btnPrintList",
      "printTitle",
      "printMeta",
      "printFilters",
      "toggleSimulado",
      "copyFormat",
      "btnViewCards",
      "btnViewTable",
      "btnViewStats",
      "btnViewEssay",
      "statsView",
      "essayView",
      "essayTheme",
      "essayEixo",
      "essayAnchor",
      "btnEssayModeSlots",
      "btnEssayModeRoutes",
      "essayRoutes",
      "essayAlerts",
      "essaySkeleton",
      "essayLines",
      "essayLengthStatus",
      "essayFccList",
      "btnEssayReset",
      "essayPickEixo",
      "essayPickList",
      "essayMesaCount",
      "essayMesaSlots",
      "btnEssayClearMesa",
      "btnViewAprender",
      "aprenderView",
      "aprenderProgressNum",
      "tabLicoes",
      "tabLaboratorio",
      "tabTemas",
      "tabRevisao",
      "aprenderLicoes",
      "aprenderLaboratorio",
      "licoesIndice",
      "licaoPalco",
      "labModelo",
      "labSlots",
      "labResult",
      "labTexto",
      "labLinhas",
      "labChecks",
      "btnLabExemplo",
      "btnLabLimpar",
      "btnLabCopiar",
      "aprenderTemas",
      "temasIndice",
      "temaPalco",
      "aprenderRevisao",
      "revisaoTexto",
      "revisaoContador",
      "btnRevisar",
      "btnRevisaoLimpar",
      "revisaoResultado",
      "revisaoKpis",
      "revisaoItens",
      "tabProposta",
      "aprenderProposta",
      "propostaTexto",
      "propostaContador",
      "btnVerificarProposta",
      "btnPropostaExemplo",
      "btnPropostaLimpar",
      "propostaResultado",
      "propostaPlacar",
      "propostaElementos",
      "propostaAlerta",
      "tabDecisao",
      "aprenderDecisao",
      "decisaoPrompt",
      "decisaoFormato",
      "decisaoProgresso",
      "decisaoPalco",
      "decisaoRodape",
      "btnEssayCopy",
      "btnEssayDownload",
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
      "emptyStateMsg",
      "emptySuggestions",
      "emptySuggestionsList",
      "btnEmptySearchAll",
      "btnResetFromEmpty",
      "toast",
      "mesaDrawer",
      "btnCloseMesa",
      "mesaThemeInput",
      "mesaSlots",
      "btnClearMesa",
      "btnDownloadMesa",
      "btnMesaToEssay",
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

    /* Progresso do curso e rascunho do laboratório. */
    try {
      const savedAprender = JSON.parse(localStorage.getItem(STORAGE_KEYS.aprender) || "null");
      if (savedAprender && typeof savedAprender === "object") {
        const SECOES = ["licoes", "laboratorio", "temas", "revisao"];
        state.aprender = {
          secao: SECOES.includes(savedAprender.secao) ? savedAprender.secao : "licoes",
          atual: String(savedAprender.atual || "estrutura-fcc"),
          feitas: Array.isArray(savedAprender.feitas) ? savedAprender.feitas.filter((x) => typeof x === "string") : [],
          conferido: false,
        };
      }
      const savedLab = JSON.parse(localStorage.getItem(STORAGE_KEYS.lab) || "null");
      if (savedLab && typeof savedLab === "object") {
        state.lab = {
          modelo: ["introducao", "desenvolvimento", "conclusao"].includes(savedLab.modelo)
            ? savedLab.modelo
            : "introducao",
          slots: savedLab.slots && typeof savedLab.slots === "object" ? savedLab.slots : {},
        };
      }
    } catch {
      state.aprender = { secao: "licoes", atual: "estrutura-fcc", feitas: [], conferido: false };
      state.lab = { modelo: "introducao", slots: {} };
    }

    /* Tema escolhido no treino de recorte e texto em revisão. */
    try {
      const savedTema = JSON.parse(localStorage.getItem(STORAGE_KEYS.temas) || "null");
      if (savedTema && typeof savedTema === "object" && typeof savedTema.atual === "string") {
        state.temas = { atual: savedTema.atual };
      }
      const savedRevisao = JSON.parse(localStorage.getItem(STORAGE_KEYS.revisao) || "null");
      if (savedRevisao && typeof savedRevisao === "object" && typeof savedRevisao.texto === "string") {
        state.revisao = { texto: savedRevisao.texto };
      }
      const savedProposta = JSON.parse(localStorage.getItem(STORAGE_KEYS.proposta) || "null");
      if (savedProposta && typeof savedProposta === "object" && typeof savedProposta.texto === "string") {
        state.proposta = { texto: savedProposta.texto };
      }
      const savedDecisao = JSON.parse(localStorage.getItem(STORAGE_KEYS.decisao) || "null");
      if (savedDecisao && typeof savedDecisao === "object") {
        state.decisao = {
          promptId: String(savedDecisao.promptId || ""),
          passo: [1, 2, 3, 4, 5, 6].includes(savedDecisao.passo) ? savedDecisao.passo : 1,
          escolhas: savedDecisao.escolhas && typeof savedDecisao.escolhas === "object" ? savedDecisao.escolhas : {},
          tema: String(savedDecisao.tema || ""),
          mecanismos: Array.isArray(savedDecisao.mecanismos) ? savedDecisao.mecanismos.filter((x) => typeof x === "string") : [],
          tese: String(savedDecisao.tese || ""),
          /* a tese do passo 5 é o que a pessoa levou para o Escrever:
             recarregar a página não pode apagar isso */
          teseFinal: String(savedDecisao.teseFinal || ""),
        };
      }
    } catch {
      state.temas = { atual: "" };
      state.revisao = { texto: "" };
      state.proposta = { texto: "" };
      state.decisao = { promptId: "", passo: 1, escolhas: {}, tema: "", mecanismos: [], tese: "", teseFinal: "" };
    }

    const savedView = localStorage.getItem(STORAGE_KEYS.view);
    if (["cards", "table", "stats", "essay", "aprender"].includes(savedView)) {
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

  function saveAprender() {
    localStorage.setItem(STORAGE_KEYS.aprender, JSON.stringify(state.aprender));
  }

  function saveLab() {
    localStorage.setItem(STORAGE_KEYS.lab, JSON.stringify(state.lab));
  }

  function saveTemas() {
    localStorage.setItem(STORAGE_KEYS.temas, JSON.stringify(state.temas));
  }

  function saveRevisao() {
    localStorage.setItem(STORAGE_KEYS.revisao, JSON.stringify(state.revisao));
  }

  function saveProposta() {
    localStorage.setItem(STORAGE_KEYS.proposta, JSON.stringify(state.proposta));
  }

  function saveDecisao() {
    localStorage.setItem(STORAGE_KEYS.decisao, JSON.stringify(state.decisao));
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

  /* --------------------------------------------------------------------- */
  /* Arquitetura de Redação: do recorte temático ao esqueleto              */
  /*                                                                        */
  /* A FCC premia arquitetura, não erudição: "progressão textual" vale 3,00 */
  /* e "coesão" 1,60, enquanto morfossintaxe vale 0,60. O espelho da banca  */
  /* também avisa que o texto perde ponto quando "se detém                */
  /* predominantemente na citação de autores". Por isso este módulo NÃO    */
  /* redige o texto final: ele monta o esqueleto com o papel de cada       */
  /* parágrafo, o argumento que cada citação sustenta e o conectivo        */
  /* adequado, deixando a redação para quem vai assinar o texto.           */
  /* --------------------------------------------------------------------- */

  /* Rampa de conectivos: cobrem as relações que a FCC chama de "progressão
     textual" e "coesão". A escolha é determinística (derivada do id da
     citação), para que o mesmo projeto reapareça igual a cada abertura. */
  const CONECTIVOS = {
    adicao: ["Além disso,", "Somado a isso,", "A esse cenário soma-se que", "Não basta: também"],
    causa: ["Por consequência,", "Como resultado,", "Daí decorre que", "Não por acaso,"],
    contraste: ["Em contrapartida,", "Se, de um lado, é verdade que", "Entretanto,", "Ainda assim,"],
    conclusao: ["Diante disso,", "Dessa forma,", "Em síntese,", "Por tudo isso,"],
    explicacao: ["Isso porque", "Afinal,", "Com efeito,", "Vale notar que"],
  };

  /* Função resumida de cada argumento-chave, quando aplicada à conclusão.
     Não decide a solução: nada aqui pode ser confundido com proposta pronta,
     porque o edital zera/interdita texto copiado de modelo público. */
  const ARGUMENT_INTENT = {
    "#arg-justica": "reparar a injustiça",
    "#arg-igualdade": "igualar o acesso",
    "#arg-liberdade": "preservar a autonomia",
    "#arg-eficiencia": "tornar a resposta efetiva",
    "#arg-participacao": "ampliar a participação",
    "#arg-prevencao": "prevenir antes que se repita",
    "#arg-solidariedade": "reforçar a responsabilidade coletiva",
    "#arg-dignidade-humana": "assegurar a dignidade",
  };

  /* Locuções em minúsculas para usar no meio de frase: "Sustente que ...";
     os rótulos nominais ("Justiça") ficam só para títulos e badges. */
  const RELATION_LABEL = {
    adicao: "adição",
    causa: "causa e consequência",
    contraste: "contraste",
    conclusao: "conclusão",
    explicacao: "explicação",
  };

  const ARGUMENT_PHRASE = {
    "#arg-justica": "a justiça",
    "#arg-igualdade": "a igualdade de acesso",
    "#arg-liberdade": "a liberdade individual",
    "#arg-eficiencia": "a eficiência da resposta pública",
    "#arg-participacao": "a participação da sociedade",
    "#arg-prevencao": "a prevenção",
    "#arg-solidariedade": "a solidariedade",
    "#arg-dignidade-humana": "a dignidade humana",
  };

  const ARGUMENT_LABELS = {
    "#arg-justica": "Justiça",
    "#arg-igualdade": "Igualdade",
    "#arg-liberdade": "Liberdade",
    "#arg-eficiencia": "Eficiência",
    "#arg-participacao": "Participação",
    "#arg-prevencao": "Prevenção",
    "#arg-solidariedade": "Solidariedade",
    "#arg-dignidade-humana": "Dignidade humana",
  };

  /* Relação argumentativa entre dois argumentos-chave: define o conectivo
     do parágrafo de desenvolvimento 2. */
  function relationBetweenArgs(argA, argB) {
    if (!argA || !argB) return "adicao";
    const par = [argA, argB].sort().join("|");
    if (argA === argB) return "explicacao";
    if (par.includes("#arg-eficiencia") && par.includes("#arg-justica")) return "contraste";
    if (par.includes("#arg-prevencao") && par.includes("#arg-justica")) return "causa";
    if (par.includes("#arg-liberdade") && par.includes("#arg-igualdade")) return "contraste";
    if (par.includes("#arg-participacao") && par.includes("#arg-eficiencia")) return "contraste";
    if (par.includes("#arg-solidariedade") && par.includes("#arg-dignidade-humana")) return "causa";
    return "adicao";
  }

  /* Escolhe um conectivo evitando os já usados no mesmo esqueleto: repetir o
     mesmo conectivo em parágrafos seguidos é um dos erros que mais custa
     pontos na competência de coesão. `evitar` recebe a lista já escolhida. */
  function pickConectivo(relacao, seed, evitar) {
    const lista = CONECTIVOS[relacao] || CONECTIVOS.adicao;
    const n = String(seed || "")
      .split("")
      .reduce((acc, c) => acc + c.charCodeAt(0), 0);
    const usados = new Set((evitar || []).map((c) => c.trim()));
    for (let i = 0; i < lista.length; i++) {
      const candidato = lista[(n + i) % lista.length];
      if (!usados.has(candidato.trim())) return candidato;
    }
    return lista[n % lista.length];
  }

  function argTagsOf(q) {
    return (q.tags || []).filter((t) => t.startsWith("#arg-"));
  }

  function primaryArg(q, fallback) {
    const tags = argTagsOf(q);
    if (tags.includes(fallback)) return fallback;
    return tags[0] || fallback || "";
  }

  /* Cobertura de uma citação para cada casa do esqueleto. */
  function slotFit(q) {
    const t = q.tags || [];
    return {
      intro: t.includes("#uso-introducao"),
      tese: t.includes("#uso-tese"),
      desenvolvimento: t.includes("#uso-desenvolvimento") || t.includes("#uso-convargumento"),
      contra: t.includes("#uso-contrargumento"),
      conclusao: t.includes("#uso-conclusao"),
    };
  }

  /* Quantas casas do esqueleto a citação preenche — usada para ordenar
     candidatas no "modo citação-primeira". */
  function anchorStrength(q) {
    const f = slotFit(q);
    return Number(f.intro) + Number(f.tese) + Number(f.desenvolvimento) + Number(f.contra) + Number(f.conclusao);
  }

  /* Núcleo do recurso: recebe as citações escolhidas e devolve a arquitetura.
     - tema: recorte temático digitado pelo usuário (opcional)
     - eixoFiltro: eixo que restringe as sugestões
     - ancoras: citações obrigatórias (citação-primeira)
     Retorna { parametros, slots, alertas, cobertura }. */
  function buildEssayArchitecture(options) {
    const opts = options || {};
    const ancoras = (opts.ancoras || []).filter(Boolean);
    const eixoFiltro = opts.eixoFiltro || "";
    /* Sem eixo escolhido, o eixo vem das próprias citações selecionadas:
       quem selecionou já disse qual é o recorte, e ignorar isso faria o
       esqueleto trocar as escolhas do usuário por sugestões automáticas. */
    const eixo = eixoFiltro || (ancoras[0] && ancoras[0].eixo) || "";

    const doEixo = state.allQuotes.filter((q) => !eixo || q.eixo === eixo);
    const pool = (eixo || ancoras.length ? doEixo : state.allQuotes).slice();
    const usados = new Set(ancoras.map((q) => q.id));

    /* Escolha com diversidade de autor: repetir o mesmo nome em todos os
       parágrafos é justamente o "texto que se detém na citação de autores"
       que o espelho da FCC manda evitar. Prefere autor ainda não usado,
       desde que a citação cubra a função pedida. */
    const autoresUsados = () => {
      const set = new Set();
      for (const q of Object.values(slots)) if (q) set.add(q.autor);
      for (const q of ancoras) set.add(q.autor);
      return set;
    };

    const escolher = (valor, fit, opts) => {
      const opcoes = opts || {};
      const cands = pool.filter(
        (q) => !usados.has(q.id) && fit(q) && (!valor || argTagsOf(q).includes(valor))
      );
      if (!cands.length) return null;
      const jaCitados = autoresUsados();
      const ineditos = cands.filter((q) => !jaCitados.has(q.autor));
      const lista = opcoes.exigirNovoAutor ? ineditos : ineditos.length ? ineditos : cands;
      if (!lista.length) return null;
      const q = lista[0];
      usados.add(q.id);
      return q;
    };

    /* 1. Argumento focal: o da âncora (que já foi encaixado), ou o argumento
          do eixo com melhor cobertura de tese/desenvolvimento/conclusão. */
    const contagem = new Map();
    const peso = (q) => (slotFit(q).tese ? 2 : 0) + (slotFit(q).desenvolvimento ? 2 : 0) + (slotFit(q).conclusao ? 1 : 0);
    for (const q of pool) {
      for (const a of argTagsOf(q)) contagem.set(a, (contagem.get(a) || 0) + peso(q));
    }
    const argAncora = ancoras.length ? primaryArg(ancoras[0], "") : "";
    const argFocal =
      argAncora && contagem.has(argAncora)
        ? argAncora
        : [...contagem.entries()].sort((a, b) => b[1] - a[1]).map(([a]) => a)[0] || "";

    /* 2. Segundo argumento: o que mais rende citações no eixo e difere do
          focal — é ele que sustenta o parágrafo de desenvolvimento 2. */
    const argSecundario =
      (opts.forcarSecundario && contagem.has(opts.forcarSecundario) && opts.forcarSecundario !== argFocal
        ? opts.forcarSecundario
        : [...contagem.entries()]
            .filter(([a]) => a !== argFocal)
            .sort((a, b) => b[1] - a[1])
            .map(([a]) => a)[0]) || argFocal;

    const relacao = relationBetweenArgs(argFocal, argSecundario);

    /* Distribuição das âncoras pelo papel mais adequado a cada uma. */
    const inventario = essaySlotInventory();
    const slots = inventario;
    const encaixar = (q) => {
      const f = slotFit(q);
      if (f.intro && !inventario.intro) return (inventario.intro = q);
      if (f.tese && !inventario.tese) return (inventario.tese = q);
      if (f.desenvolvimento && !inventario.d1) return (inventario.d1 = q);
      if (f.contra && !inventario.contra) return (inventario.contra = q);
      if (f.conclusao && !inventario.conc) return (inventario.conc = q);
      if (!inventario.d2) return (inventario.d2 = q);
      if (!inventario.d1) return (inventario.d1 = q);
      if (!inventario.intro) return (inventario.intro = q);
      return null;
    };

    for (const q of ancoras) encaixar(q);

    /* 4. Preenche as casas vazias respeitando argumento e função de uso. */
    if (!inventario.tese) {
      inventario.tese =
        escolher(argFocal, (q) => slotFit(q).tese, { exigirNovoAutor: true }) ||
        escolher(argFocal, () => true);
    }
    if (!inventario.d1) {
      inventario.d1 =
        escolher(argFocal, (q) => slotFit(q).desenvolvimento, { exigirNovoAutor: true }) ||
        escolher(argFocal, () => true);
    }
    if (!inventario.d2) {
      inventario.d2 =
        escolher(argSecundario, (q) => slotFit(q).desenvolvimento, { exigirNovoAutor: true }) ||
        escolher(argSecundario, () => true) ||
        escolher("", (q) => slotFit(q).desenvolvimento, { exigirNovoAutor: true });
    }
    if (!inventario.intro) {
      inventario.intro =
        escolher(argFocal, (q) => slotFit(q).intro, { exigirNovoAutor: true }) ||
        escolher("", (q) => slotFit(q).intro, { exigirNovoAutor: true });
    }
    if (!inventario.contra) {
      inventario.contra =
        escolher(argSecundario, (q) => slotFit(q).contra, { exigirNovoAutor: true }) ||
        escolher("", (q) => slotFit(q).contra, { exigirNovoAutor: true });
    }
    if (!inventario.conc) {
      inventario.conc =
        escolher(argFocal, (q) => slotFit(q).conclusao, { exigirNovoAutor: true }) ||
        escolher("", (q) => slotFit(q).conclusao, { exigirNovoAutor: true });
    }

    /* 5. Alertas que a banca cobraria. */
    const alertas = [];
    const totalCitacoes = Object.values(slots).filter(Boolean).length;
    if (totalCitacoes > 3) {
      alertas.push({
        tipo: "risco-citacao",
        texto: `${totalCitacoes} citações no esqueleto. O espelho da FCC corta ponto do texto que "se detém predominantemente na citação de autores": use no máximo 2 ou 3 e desenvolva o argumento com palavras próprias.`,
      });
    }
    const eixosUsados = new Set(Object.values(slots).filter(Boolean).map((q) => q.eixo));
    if (eixosUsados.size > 1) {
      alertas.push({
        tipo: "coerencia",
        texto: `O esqueleto mistura ${eixosUsados.size} eixos (${[...eixosUsados].join(", ")}). Confira se o recorte temático cobre os dois, ou a banca pode ler como fuga parcial ao tema.`,
      });
    }
    if (!slots.conc) {
      alertas.push({
        tipo: "conclusao",
        texto: "Nenhuma citação do eixo tem marcação de conclusão. Encerre retomando a tese e ligue a síntese ao que foi argumentado: proposta desligada dos argumentos perde ponto.",
      });
    }
    if (!opts.tema) {
      alertas.push({
        tipo: "recorte",
        texto: "Sem recorte temático digitado, o esqueleto é genérico. O recorte vale 2,00 dos 10 pontos: escreva a tese em uma frase antes de começar.",
      });
    }

    return {
      tema: opts.tema || "",
      eixo,
      argFocal,
      argSecundario,
      relacao,
      slots: inventario,
      alertas,
      cobertura: {
        citacoes: totalCitacoes,
        preenchidos: Object.values(slots).filter(Boolean).length,
        total: Object.keys(slots).length,
      },
    };
  }

  /* Texto de cada casa do esqueleto: papel, argumento, conectivo e a frase
     de encaixe da citação. É deliberadamente um roteiro, não uma redação. */
  function describeSlot(key, arch, index, conectivosUsados) {
    const q = arch.slots[key];
    const foco = ARGUMENT_PHRASE[arch.argFocal] || "o argumento central";
    const segundo = ARGUMENT_PHRASE[arch.argSecundario] || foco;
    const intent = ARGUMENT_INTENT[arch.argFocal] || "sustentar a tese";
    const seed = q ? q.id : key;

    const mapa = {
      intro: {
        titulo: "Introdução",
        funcao: "Contextualizar o tema e anunciar o recorte, sem antecipar a solução.",
        conectivo: "",
        guia: `Abra com um dado, um fato ou a própria citação. Termine o parágrafo deixando claro o recorte: ${arch.tema || "[escreva seu recorte]"} — e mostre por que ele importa para ${foco}.`,
      },
      tese: {
        titulo: "Tese",
        funcao: "Uma frase que assume um ponto de vista e que os dois desenvolvimentos provam.",
        conectivo: "",
        guia: `Assuma uma posição sobre ${foco} e defenda-a numa única frase. A citação abaixo serve de fundamento; escreva a tese com suas palavras antes de citá-la, porque a banca cobra interpretação, não paráfrase.`,
      },
      d1: {
        titulo: "Desenvolvimento 1",
        funcao: "Primeiro argumento, explicado e ilustrado — não apenas citado.",
        conectivo: pickConectivo("adicao", seed, conectivosUsados),
        guia: `Desenvolva ${foco} em 5 a 7 linhas: apresente o argumento, explique o mecanismo e só então ancore na citação.`,
      },
      d2: {
        titulo: "Desenvolvimento 2",
        funcao: "Segundo argumento, em relação explícita com o primeiro.",
        conectivo: pickConectivo(arch.relacao, seed, conectivosUsados),
        guia: `Avança para ${segundo}. O conectivo sugerido marca a relação "${RELATION_LABEL[arch.relacao] || arch.relacao}" com o parágrafo anterior — ajuste se a sua leitura for outra.`,
      },
      contra: {
        titulo: "Contraponto",
        funcao: "Reconhecer a objeção mais forte e responder a ela (opcional, mas rende progressão).",
        conectivo: pickConectivo("contraste", seed, conectivosUsados),
        guia: "Exponha a objeção em uma frase, refute-a com o argumento central e siga. Não deixe o contraponto maior que a defesa.",
      },
      conc: {
        titulo: "Conclusão",
        funcao: "Retomar a tese e fechar ligando a síntese aos argumentos já defendidos.",
        conectivo: pickConectivo("conclusao", seed, conectivosUsados),
        guia: `Encerre mostrando como os dois argumentos levam a ${intent}. Se propuser intervenção, amarre-a ao que foi discutido: o edital corta proposta solta.`,
      },
    };

    const base = mapa[key] || { titulo: key, funcao: "", conectivo: "", guia: "" };
    return Object.assign(
      { key, index, quote: q, frase: q ? formatEssayQuote(q) : "", movimentos: ESSAY_PARAGRAPH_MOVES[key] || [] },
      base
    );
  }

  function essaySlotOrder() {
    return ["intro", "tese", "d1", "d2", "contra", "conc"];
  }

  /* Esqueleto vazio: as seis casas que a arquitetura preenche. */
  function essaySlotInventory() {
    return { intro: null, tese: null, d1: null, d2: null, contra: null, conc: null };
  }

  /* Modo citação-primeira: dado o que o usuário escolheu, lista as rotas de
     redação possíveis. Cada rota é um argumento-chave que a citação sustenta,
     com as citações que já existem no acervo para completar o esqueleto. */
  function listEssayRoutes(selecionadas, eixoFiltro) {
    const lista = (selecionadas || []).filter(Boolean);
    if (!lista.length) return [];

    const ancoras = lista.slice(0, 3);
    const eixo = eixoFiltro || ancoras[0].eixo;
    const doEixo = state.allQuotes.filter((q) => q.eixo === eixo);

    /* O argumento da citação de partida é fixo: ela precisa sustentá-lo.
       O que varia é o SEGUNDO argumento — é esse par que dá a "cara" da
       redação. Por isso cada rota é um par (focal × secundário), e não um
       argumento solto: uma redação se define pela relação entre dois
       argumentos, não por um tema colado a uma citação. */
    const argsAncora = [...new Set(ancoras.flatMap(argTagsOf))];
    const argFocal = argsAncora[0] || "";
    if (!argFocal) return [];

    const cobertura = (arg) => {
      const qs = doEixo.filter((q) => argTagsOf(q).includes(arg));
      return {
        arg,
        total: qs.length,
        tese: qs.filter((q) => slotFit(q).tese).length,
        des: qs.filter((q) => slotFit(q).desenvolvimento).length,
        con: qs.filter((q) => slotFit(q).conclusao).length,
      };
    };

    const outros = [...new Set(doEixo.flatMap(argTagsOf))].filter((a) => a !== argFocal);
    const rotas = outros.map((argSec) => {
      const cSec = cobertura(argSec);
      const cFoc = cobertura(argFocal);
      const arch = buildEssayArchitecture({
        tema: "",
        eixoFiltro: eixo,
        ancoras,
      });
      // Simula a rota: força o par de argumentos e mede o preenchimento.
      const simulada = buildEssayArchitecture({
        tema: "",
        eixoFiltro: eixo,
        ancoras,
        forcarSecundario: argSec,
      });
      const preenchidos = Object.values(simulada.slots).filter(Boolean).length;
      /* "Força" da rota: quantas casas são preenchidas por citações do par de
         argumentos, e não por fallback. É isso que diferencia uma rota da
         outra — o preenchimento total empata, porque o algoritmo sempre
         completa o esqueleto. */
      const casasDoPar = Object.values(simulada.slots).filter(
        (q) => q && argTagsOf(q).some((a) => a === argFocal || a === argSec)
      ).length;
      return {
        arg: `${argFocal}|${argSec}`,
        argFocal,
        argSecundario: argSec,
        rotulo: `${ARGUMENT_LABELS[argFocal] || argFocal} × ${ARGUMENT_LABELS[argSec] || argSec}`,
        relacao: relationBetweenArgs(argFocal, argSec),
        total: cFoc.total + cSec.total,
        tese: cFoc.tese + cSec.tese,
        des: cFoc.des + cSec.des,
        con: cFoc.con + cSec.con,
        preenchidos,
        casasDoPar,
        viavel: cSec.tese > 0 || cSec.des > 0 || cSec.total >= 2,
      };
    });

    return rotas.sort((a, b) => {
      if (a.viavel !== b.viavel) return a.viavel ? -1 : 1;
      if (b.casasDoPar !== a.casasDoPar) return b.casasDoPar - a.casasDoPar;
      return b.total - a.total;
    });
  }

  /* Movimentos internos de cada parágrafo, extraídos do padrão que se repete
     nas redações de nota máxima (ENEM 1000 e espelhos FCC): as aprovadas não
     são "melhores escritas", são construídas na mesma ordem — tópico frasal,
     repertório, análise, fechamento. A introdução tem cinco movimentos e a
     conclusão substitui o fechamento pela proposta de intervenção. */
  const ESSAY_PARAGRAPH_MOVES = {
    intro: [
      { nome: "Tópico frasal", texto: "A ideia do parágrafo em uma frase, sem rodeio." },
      { nome: "Contextualização", texto: "O dado, o fato ou a obra que situa o problema." },
      { nome: "Apresentação do tema", texto: "A tradução do repertório para o recorte pedido." },
      { nome: "Consequência", texto: "Por que isso importa para a vida coletiva." },
      { nome: "Tese", texto: "O ponto de vista que os dois desenvolvimentos vão provar." },
    ],
    tese: [
      { nome: "Tese", texto: "Uma única frase, com posição clara e verificável." },
    ],
    d1: [
      { nome: "Tópico frasal", texto: "Anuncia o argumento — não o tema." },
      { nome: "Repertório", texto: "A citação ou o dado que sustenta o argumento." },
      { nome: "Análise", texto: "A explicação que liga repertório ao recorte. É aqui que se ganha progressão." },
      { nome: "Fechamento", texto: "Amarra o parágrafo e prepara o próximo." },
    ],
    d2: [
      { nome: "Tópico frasal", texto: "Anuncia o SEGUNDO argumento, diferente do primeiro." },
      { nome: "Repertório", texto: "Um repertório de natureza diferente do usado em D1." },
      { nome: "Análise", texto: "Aprofunda em vez de repetir o argumento anterior com outras palavras." },
      { nome: "Fechamento", texto: "Retoma a tese pelo segundo ângulo." },
    ],
    contra: [
      { nome: "Objeção", texto: "A melhor razão contrária, em uma frase, sem caricatura." },
      { nome: "Refutação", texto: "A resposta, apoiada no argumento central." },
      { nome: "Fechamento", texto: "Retorno à tese, já considerando a objeção." },
    ],
    conc: [
      { nome: "Retomada da tese", texto: "Uma linha que recapitula o percurso." },
      { nome: "Proposta: agente", texto: "Quem executa a ação — órgão, escola, mídia, sociedade." },
      { nome: "Proposta: ação e meio", texto: "O que será feito e por qual via." },
      { nome: "Proposta: finalidade", texto: "O efeito esperado, ligado ao que foi argumentado." },
      { nome: "Detalhamento", texto: "O elemento que mais separa a nota máxima da mediana: um detalhe concreto de execução." },
    ],
  };

  /* Checklist do espelho da FCC (TRT-4/TRT-8 2026, redação). Serve de
     conferência objetiva antes de passar o texto a limpo. */
  const FCC_ESPELLHO = [
    { id: "recorte", criterio: "Recorte temático", pontos: 2.0, dica: "A tese responde exatamente ao tema, em uma frase?" },
    { id: "interpretacao", criterio: "Interpretação crítica dos textos de apoio", pontos: 2.0, dica: "Você discutiu as ideias ou só as parafraseou?" },
    { id: "progressao", criterio: "Progressão textual", pontos: 3.0, dica: "Cada parágrafo avança a partir do anterior?" },
    { id: "vocabulario", criterio: "Propriedade vocabular", pontos: 0.8, dica: "Palavras precisas, sem repetição e sem coloquialismo?" },
    { id: "coesao", criterio: "Coesão textual", pontos: 1.6, dica: "Conectivos e retomadas guiam a leitura?" },
    { id: "morfossintaxe", criterio: "Morfossintaxe", pontos: 0.6, dica: "Ortografia, concordância, regência e crase revisadas?" },
  ];

  const FCC_LIMITES = { min: 20, max: 30, zero: 7 };

  function checkEssayLength(linhas) {
    const n = Number(linhas) || 0;
    if (n > 0 && n <= FCC_LIMITES.zero) {
      return { status: "zero", texto: `Até ${FCC_LIMITES.zero} linhas a nota é zero.` };
    }
    if (n < FCC_LIMITES.min) {
      return { status: "curto", texto: `Faltam ${FCC_LIMITES.min - n} linha(s) para o mínimo de ${FCC_LIMITES.min}.` };
    }
    if (n > FCC_LIMITES.max) {
      return { status: "longo", texto: `${n - FCC_LIMITES.max} linha(s) acima do máximo de ${FCC_LIMITES.max}: há perda de pontos.` };
    }
    return { status: "ok", texto: `${n} linhas: dentro da faixa de ${FCC_LIMITES.min} a ${FCC_LIMITES.max}.` };
  }

  /* Versão em texto do esqueleto, para copiar/baixar. */
  function formatEssayArchitectureMarkdown(arch) {
    const tema = arch.tema || "[recorte temático não definido]";
    const linhas = [`# Esqueleto de redação`, "", `**Tema/recorte:** ${tema}`, `**Eixo:** ${arch.eixo || "não definido"}`, ""];
    const conectivosMd = [];
    for (const key of essaySlotOrder()) {
      const d = describeSlot(key, arch, 0, conectivosMd);
      if (d.conectivo) conectivosMd.push(d.conectivo);
      linhas.push(`## ${d.titulo}`);
      if (!d.quote) {
        linhas.push(`_Vaga._ ${d.guia}`, "");
        continue;
      }
      linhas.push(`- **Função:** ${d.funcao}`);
      if (d.conectivo) linhas.push(`- **Conectivo sugerido:** ${d.conectivo}`);
      if (key === "d1") linhas.push(`- **Argumento:** ${ARGUMENT_LABELS[arch.argFocal] || arch.argFocal}`);
      if (key === "d2") linhas.push(`- **Argumento:** ${ARGUMENT_LABELS[arch.argSecundario] || arch.argSecundario}`);
      linhas.push(`- **Citação (${d.quote.id}):** ${d.frase}`);
      linhas.push(`- **Como usar:** ${d.quote.como_usar}`);
      if (d.movimentos && d.movimentos.length) {
        linhas.push(`- **Movimentos do parágrafo:** ${d.movimentos.map((m) => m.nome).join(" → ")}`);
      }
      linhas.push("");
    }
    linhas.push("## Conferência (espelho FCC)", "");
    for (const item of FCC_ESPELLHO) {
      linhas.push(`- [ ] ${item.criterio} (${item.pontos.toFixed(2)}) — ${item.dica}`);
    }
    linhas.push("", "> Esqueleto de apoio. A FCC zera redação copiada de modelo pronto e corta ponto do texto que se detém na citação de autores: escreva o texto com suas palavras.");
    return linhas.join("\n");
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

  /* Rótulos dos filtros ativos: servem tanto aos chips da barra quanto ao
     cabeçalho da folha impressa, que precisa dizer o que foi filtrado. */
  function buildActiveFilters() {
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
    return active;
  }

  function renderActiveFilters() {
    const active = buildActiveFilters();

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

  /* Título da folha impressa acompanha a visão: imprimir não pode prometer
     "lista" e entregar estatísticas. */
  const PRINT_TITLES = {
    cards: "Lista de citações",
    table: "Tabela de citações",
    stats: "Estatísticas do acervo",
    essay: "Projeto de redação",
    aprender: "Trilha de aprendizagem",
  };

  /* Cabeçalho da folha: o que está sendo impresso — visão, contagem, filtros
     ativos e data. Atualiza no clique do botão e também no Ctrl+P. */
  function updatePrintHeader() {
    if (!dom.printTitle) return;
    const shown = state.filteredQuotes.length;
    const total = state.allQuotes.length;
    const contagem = shown === total ? `${total} citações` : `${shown} de ${total} citações`;
    dom.printTitle.textContent = PRINT_TITLES[state.view] || PRINT_TITLES.cards;
    dom.printMeta.textContent = `${contagem} · impresso em ${new Date().toLocaleString("pt-BR")}`;
    const labels = buildActiveFilters().map((f) => f.label);
    dom.printFilters.textContent = labels.length
      ? `Filtros ativos: ${labels.join(" · ")}`
      : "Sem filtros ativos — acervo completo";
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

  /* Escolhe a vaga da Mesa levando em conta o que já está lá.
     A versão anterior pegava a primeira vaga vazia: com um tema de saúde
     mental no trabalho, duas citações de Educação aterrissavam na
     Introdução e no Desenvolvimento 1 sem nenhum aviso. Agora o encaixe
     respeita o eixo das citações já escolhidas e avisa quando mistura
     eixos, que é o que a banca lê como fuga parcial ao tema. */
  function inferPreferredSlot(q) {
    const jaNaMesa = MESA_SLOTS.map((slot) => state.mesa.slots[slot.key])
      .filter(Boolean)
      .map((id) => state.allQuotes.find((x) => x.id === id))
      .filter(Boolean);

    const eixosNaMesa = new Set(jaNaMesa.map((x) => x.eixo));
    const mesmoEixo = eixosNaMesa.size === 0 || eixosNaMesa.has(q.eixo);

    /* Ordem de preferência pela função declarada da citação. Quando o eixo
       confere, aceita a função principal; quando não confere, ainda aceita,
       mas a Mesa sinaliza a mistura. */
    const prefs = ["intro", "d1", "d2", "conc"];
    const funcao = prefs.filter((k) => slotFit(q)[k === "d1" || k === "d2" ? "desenvolvimento" : k === "conc" ? "conclusao" : k]);
    const ordem = funcao.concat(prefs.filter((k) => !funcao.includes(k)));

    const vagaLivre = ordem.find((k) => !state.mesa.slots[k]);
    if (vagaLivre) return { slot: vagaLivre, mesmoEixo };

    // Mesa cheia: substitui a vaga da mesma função, se houver.
    const primeira = ordem[0] || "d1";
    return { slot: primeira, mesmoEixo };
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

    const escolha = inferPreferredSlot(q);
    const targetSlot = escolha.slot;
    state.mesa.slots[targetSlot] = q.id;
    saveMesa();
    updateMesaBadge();
    renderResults();
    if (!dom.mesaDrawer.hidden) renderMesaDrawer();
    const slotLabel = MESA_SLOTS.find((s) => s.key === targetSlot)?.label || targetSlot;
    showToast(
      escolha.mesmoEixo
        ? `${q.id} adicionada à Mesa (${slotLabel}).`
        : `${q.id} é do eixo ${q.eixo}, diferente das demais da Mesa. Confira o recorte temático.`
    );
  }

  /* Render Views */
  /* --------------------------------------------------------------------- */
  /* Aprender: curso de construção de redação                               */
  /*                                                                        */
  /* O conteúdo vive em licoes.js; aqui fica só a interface. O tutor é por  */
  /* regras: ele faz a pergunta certa e confere o que é verificável — não   */
  /* julga qualidade argumentativa, que exigiria um modelo de linguagem.    */
  /* --------------------------------------------------------------------- */

  function licoesTodas() {
    const L = window.Licoes;
    if (!L) return [];
    return L.MODULOS.flatMap((mod) => mod.licoes.map((l) => ({ ...l, modulo: mod.titulo, moduloId: mod.id })));
  }

  function renderAprenderProgress() {
    const todas = licoesTodas();
    const feitas = todas.filter((l) => state.aprender.feitas.includes(l.id)).length;
    dom.aprenderProgressNum.textContent = `${feitas}/${todas.length}`;
  }

  function renderLicoesIndice() {
    const L = window.Licoes;
    dom.licoesIndice.textContent = "";
    if (!L) return;

    for (const mod of L.MODULOS) {
      const bloco = document.createElement("section");
      bloco.className = "licoes-modulo";

      const titulo = document.createElement("h3");
      titulo.className = "licoes-modulo-titulo";
      titulo.textContent = mod.titulo;
      bloco.appendChild(titulo);

      const resumo = document.createElement("p");
      resumo.className = "licoes-modulo-resumo";
      resumo.textContent = mod.resumo;
      bloco.appendChild(resumo);

      const lista = document.createElement("ul");
      lista.className = "licoes-lista";
      for (const licao of mod.licoes) {
        const li = document.createElement("li");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `licao-item${state.aprender.atual === licao.id ? " is-active" : ""}${
          state.aprender.feitas.includes(licao.id) ? " is-done" : ""
        }`;
        btn.setAttribute("aria-current", state.aprender.atual === licao.id ? "true" : "false");

        const marca = document.createElement("span");
        marca.className = "licao-item-marca";
        marca.setAttribute("aria-hidden", "true");
        marca.textContent = state.aprender.feitas.includes(licao.id) ? "✓" : "○";

        const nome = document.createElement("span");
        nome.textContent = licao.titulo;

        btn.appendChild(marca);
        btn.appendChild(nome);
        btn.addEventListener("click", () => {
          state.aprender.atual = licao.id;
          state.aprender.conferido = false;
          renderAprenderView();
          // jsdom não implementa scrollIntoView; o app real implementa.
          if (dom.licaoPalco && typeof dom.licaoPalco.scrollIntoView === "function") {
            dom.licaoPalco.scrollIntoView({ block: "nearest", behavior: "smooth" });
          }
        });
        li.appendChild(btn);
        lista.appendChild(li);
      }
      bloco.appendChild(lista);
      dom.licoesIndice.appendChild(bloco);
    }
  }

  function renderLicaoAtual() {
    const todas = licoesTodas();
    const licao = todas.find((l) => l.id === state.aprender.atual) || todas[0];
    dom.licaoPalco.textContent = "";
    if (!licao) return;

    const cabecalho = document.createElement("div");
    cabecalho.className = "licao-head";

    const mod = document.createElement("p");
    mod.className = "licao-modulo";
    mod.textContent = licao.modulo;
    cabecalho.appendChild(mod);

    const titulo = document.createElement("h2");
    titulo.textContent = licao.titulo;
    cabecalho.appendChild(titulo);

    if (licao.criterio) {
      const criterio = document.createElement("p");
      criterio.className = "licao-criterio";
      criterio.textContent = `Critério: ${licao.criterio}`;
      cabecalho.appendChild(criterio);
    }
    dom.licaoPalco.appendChild(cabecalho);

    const corpo = document.createElement("div");
    corpo.className = "licao-corpo";
    corpo.innerHTML = licao.html || "";
    dom.licaoPalco.appendChild(corpo);

    /* Prática interativa, quando a lição tiver. */
    if (licao.pratica) {
      dom.licaoPalco.appendChild(renderPratica(licao.pratica));
    }

    /* Rodapé: marcar como concluída + navegação. */
    const rodape = document.createElement("div");
    rodape.className = "licao-rodape";

    const indice = todas.findIndex((l) => l.id === licao.id);
    const anterior = todas[indice - 1];
    const proxima = todas[indice + 1];

    const nav = document.createElement("div");
    nav.className = "licao-nav";

    if (anterior) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "btn btn-secondary btn-sm";
      b.textContent = `← ${anterior.titulo}`;
      b.addEventListener("click", () => {
        state.aprender.atual = anterior.id;
        state.aprender.conferido = false;
        renderAprenderView();
      });
      nav.appendChild(b);
    }

    if (proxima) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "btn btn-primary btn-sm";
      b.textContent = `Próxima: ${proxima.titulo} →`;
      b.addEventListener("click", () => {
        state.aprender.atual = proxima.id;
        state.aprender.conferido = false;
        renderAprenderView();
      });
      nav.appendChild(b);
    }

    const feito = state.aprender.feitas.includes(licao.id);
    const marcar = document.createElement("button");
    marcar.type = "button";
    marcar.className = `btn btn-sm ${feito ? "btn-ghost" : "btn-secondary"}`;
    marcar.textContent = feito ? "✓ Concluída — desmarcar" : "Marcar como concluída";
    marcar.addEventListener("click", () => {
      if (feito) state.aprender.feitas = state.aprender.feitas.filter((id) => id !== licao.id);
      else state.aprender.feitas.push(licao.id);
      saveAprender();
      renderAprenderView();
    });
    nav.appendChild(marcar);

    rodape.appendChild(nav);
    dom.licaoPalco.appendChild(rodape);
  }

  /* Práticas: exercícios que o app consegue corrigir de verdade. */
  function renderPratica(tipo) {
    const box = document.createElement("div");
    box.className = "licao-pratica";

    const titulo = document.createElement("h3");
    titulo.className = "licao-pratica-titulo";
    titulo.textContent = "Pratique";
    box.appendChild(titulo);

    if (tipo === "conectivos") {
      const enunciado = document.createElement("p");
      enunciado.className = "licao-pratica-enunciado";
      enunciado.textContent =
        "Escolha o conectivo que expressa a relação pedida. O app corrige na hora.";
      box.appendChild(enunciado);

      const EXERCICIOS = [
        { frase: "A lei existe ___ não é cumprida.", relacao: "contraste", correta: "entretanto", opcoes: ["entretanto", "portanto", "além disso"] },
        { frase: "O adoecimento cresceu ___ as metas se tornaram inalcançáveis.", relacao: "causa", correta: "porque", opcoes: ["porque", "contudo", "assim"] },
        { frase: "___ a fiscalização, é necessário punir as empresas reincidentes.", relacao: "adição", correta: "Além disso", opcoes: ["Além disso", "Portanto", "Ou seja"] },
        { frase: "Perdeu o emprego; ___ , precisou mudar de cidade.", relacao: "conclusão", correta: "por conseguinte", opcoes: ["por conseguinte", "porém", "isto é"] },
      ];

      const exercicios = EXERCICIOS.map((ex) => {
        const linha = document.createElement("div");
        linha.className = "pratica-exercicio";

        const pergunta = document.createElement("p");
        pergunta.className = "pratica-frase";
        pergunta.textContent = ex.frase;
        linha.appendChild(pergunta);

        const rel = document.createElement("p");
        rel.className = "pratica-relacao";
        rel.textContent = `Relação pedida: ${ex.relacao}`;
        linha.appendChild(rel);

        const opcoes = document.createElement("div");
        opcoes.className = "pratica-opcoes";
        const resultado = document.createElement("p");
        resultado.className = "pratica-resultado";
        resultado.setAttribute("role", "status");

        for (const op of ex.opcoes) {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "btn btn-secondary btn-sm";
          b.textContent = op;
          b.addEventListener("click", () => {
            const acertou = op === ex.correta;
            resultado.textContent = acertou
              ? `Correto. "${op}" expressa ${ex.relacao}.`
              : `Não é "${op}". Para ${ex.relacao}, o conectivo adequado é "${ex.correta}".`;
            resultado.className = `pratica-resultado ${acertou ? "is-ok" : "is-erro"}`;
            for (const outro of opcoes.querySelectorAll("button")) {
              outro.disabled = false;
              outro.classList.remove("is-ok", "is-erro");
            }
            b.classList.add(acertou ? "is-ok" : "is-erro");
          });
          opcoes.appendChild(b);
        }
        linha.appendChild(opcoes);
        linha.appendChild(resultado);
        return linha;
      });

      for (const e of exercicios) box.appendChild(e);
      return box;
    }

    if (tipo === "pontuacao") {
      const enunciado = document.createElement("p");
      enunciado.className = "licao-pratica-enunciado";
      enunciado.textContent = "Corrija a frase como ela deveria ser escrita e confira.";
      box.appendChild(enunciado);

      const EX = [
        { errada: "Os trabalhadores, precisam de proteção.", certa: "Os trabalhadores precisam de proteção.", dica: "Não se separa sujeito de verbo por vírgula." },
        { errada: "A empresa garantiu, o direito ao descanso.", certa: "A empresa garantiu o direito ao descanso.", dica: "Não se separa verbo de complemento." },
        { errada: "Refiro-me à trabalhar com proteção.", certa: "Refiro-me a trabalhar com proteção.", dica: "Nunca há crase antes de verbo." },
      ];

      for (const ex of EX) {
        const bloco = document.createElement("div");
        bloco.className = "pratica-exercicio";

        const frase = document.createElement("p");
        frase.className = "pratica-frase";
        frase.textContent = ex.errada;
        bloco.appendChild(frase);

        const campo = document.createElement("input");
        campo.type = "text";
        campo.className = "pratica-input";
        campo.placeholder = "Escreva a frase corrigida";
        bloco.appendChild(campo);

        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "btn btn-secondary btn-sm";
        botao.textContent = "Conferir";
        bloco.appendChild(botao);

        const res = document.createElement("p");
        res.className = "pratica-resultado";
        res.setAttribute("role", "status");

        botao.addEventListener("click", () => {
          const norm = (t) =>
            String(t || "")
              .toLowerCase()
              .replace(/[.,;!?]+/g, "")
              .replace(/\s+/g, " ")
              .trim();
          const acertou = norm(campo.value) === norm(ex.certa);
          res.textContent = acertou ? `Correto. ${ex.dica}` : `Ainda não. Dica: ${ex.dica}`;
          res.className = `pratica-resultado ${acertou ? "is-ok" : "is-erro"}`;
        });

        bloco.appendChild(res);
        box.appendChild(bloco);
      }
      return box;
    }

    return box;
  }

  /* Laboratório de parágrafos */
  function renderLab() {
    const L = window.Licoes;
    if (!L) return;
    const modelo = L.MODELOS[state.lab.modelo] || L.MODELOS.introducao;

    dom.labModelo.value = state.lab.modelo;
    dom.labSlots.textContent = "";

    for (const slot of modelo.slots) {
      const campo = document.createElement("div");
      campo.className = "lab-slot";

      const label = document.createElement("label");
      label.className = "lab-slot-label";
      label.setAttribute("for", `lab-${slot.key}`);
      label.textContent = slot.label;
      campo.appendChild(label);

      const dica = document.createElement("p");
      dica.className = "lab-slot-dica";
      dica.textContent = slot.dica;
      campo.appendChild(dica);

      const input = document.createElement("textarea");
      input.id = `lab-${slot.key}`;
      input.className = "lab-slot-input";
      input.rows = 2;
      input.placeholder = "Escreva este movimento com suas palavras...";
      input.value = state.lab.slots[slot.key] || "";
      input.addEventListener("input", (e) => {
        state.lab.slots[slot.key] = e.target.value;
        saveLab();
        atualizarLabResultado();
      });
      campo.appendChild(input);

      dom.labSlots.appendChild(campo);
    }

    atualizarLabResultado();
  }

  function atualizarLabResultado() {
    const L = window.Licoes;
    if (!L || !dom.labResult) return;
    const modelo = L.MODELOS[state.lab.modelo] || L.MODELOS.introducao;
    const C = L.CHECKS;

    const partes = modelo.slots.map((sl) => (state.lab.slots[sl.key] || "").trim()).filter(Boolean);
    const texto = partes.join(" ");
    dom.labTexto.textContent = texto || "Seu parágrafo aparece aqui conforme você preenche os campos.";

    const linhas = C.estimarLinhas(texto);
    dom.labLinhas.textContent = `${linhas} linha${linhas === 1 ? "" : "s"} estimada${linhas === 1 ? "" : "s"} (~${C.contagemPalavras(texto)} palavras)`;

    dom.labChecks.textContent = "";

    /* 1. Campos vazios: o tutor aponta o movimento que falta. */
    const faltando = modelo.slots.filter((sl) => !C.preenchido(state.lab.slots[sl.key]));
    const checkCampos = document.createElement("p");
    checkCampos.className = `lab-check ${faltando.length ? "is-erro" : "is-ok"}`;
    checkCampos.textContent = faltando.length
      ? `Faltam ${faltando.length} movimento(s): ${faltando.map((f) => f.label).join(", ")}.`
      : "Todos os movimentos do parágrafo estão preenchidos.";
    dom.labChecks.appendChild(checkCampos);

    /* 2. Conectivos repetidos. */
    const repetidos = C.conectivosRepetidos(texto);
    const checkCon = document.createElement("p");
    if (repetidos.length) {
      checkCon.className = "lab-check is-aviso";
      checkCon.textContent = `Conectivo repetido: ${repetidos.map((r) => `"${r.conectivo}" (${r.vezes}×)`).join(", ")}. Em coesão, repetir custa ponto.`;
    } else {
      checkCon.className = "lab-check is-ok";
      checkCon.textContent = "Nenhum conectivo repetido.";
    }
    dom.labChecks.appendChild(checkCon);

    /* 3. Crase suspeita. */
    const crases = C.craseSuspeita(texto);
    if (crases.length) {
      const p = document.createElement("p");
      p.className = "lab-check is-erro";
      p.textContent = `Crase: ${crases.join("; ")}.`;
      dom.labChecks.appendChild(p);
    }

    /* 4. Vírgula suspeita — apresentada como alerta, nunca como erro. */
    const virgulas = C.virgulaSuspeita(texto);
    if (virgulas.length) {
      const p = document.createElement("p");
      p.className = "lab-check is-aviso";
      p.textContent = `Possível problema de vírgula: ${virgulas[0]}. Confira se o sujeito está separado do verbo.`;
      dom.labChecks.appendChild(p);
    }

    /* 5. Extensão: para desenvolvimento, comparar com a faixa. */
    const alvo = state.lab.modelo === "desenvolvimento" ? [8, 10] : [5, 7];
    if (linhas > 0) {
      const p = document.createElement("p");
      const dentro = linhas >= alvo[0] && linhas <= alvo[1];
      p.className = `lab-check ${dentro ? "is-ok" : "is-aviso"}`;
      p.textContent = dentro
        ? `Extensão adequada: ${linhas} linhas (faixa do parágrafo: ${alvo[0]} a ${alvo[1]}).`
        : `Extensão fora da faixa: ${linhas} linha(s), quando o esperado para este parágrafo é ${alvo[0]} a ${alvo[1]}. A estimativa é aproximada.`;
      dom.labChecks.appendChild(p);
    }

    /* Limite honesto do tutor. */
    const limite = document.createElement("p");
    limite.className = "lab-check is-limite";
    limite.textContent =
      "O tutor confere estrutura, repetição e erros objetivos. Ele não julga se o argumento é forte — isso depende de leitura, e é o que a banca avalia.";
    dom.labChecks.appendChild(limite);
  }

  /* --------------------------------------------------------------------- */
  /* Temas e recortes: treinar a decisão que vem antes da redação           */
  /* --------------------------------------------------------------------- */

  function temaAtual() {
    const T = window.Temas;
    if (!T) return null;
    return T.de(state.temas.atual) || T.lista()[0] || null;
  }

  function renderTemasIndice() {
    const T = window.Temas;
    if (!T || !dom.temasIndice) return;
    dom.temasIndice.textContent = "";

    const atual = temaAtual();
    const titulo = document.createElement("p");
    titulo.className = "temas-indice-titulo";
    titulo.textContent = "Temas";
    dom.temasIndice.appendChild(titulo);

    for (const tema of T.lista()) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `tema-item${atual && tema.id === atual.id ? " is-active" : ""}`;
      btn.setAttribute("aria-current", atual && tema.id === atual.id ? "true" : "false");

      const eixo = document.createElement("span");
      eixo.className = "tema-item-eixo";
      eixo.textContent = tema.eixo;

      const nome = document.createElement("span");
      nome.className = "tema-item-nome";
      nome.textContent = tema.enunciado;

      btn.appendChild(eixo);
      btn.appendChild(nome);
      btn.addEventListener("click", () => {
        state.temas.atual = tema.id;
        saveTemas();
        renderTemasView();
        if (dom.temaPalco && typeof dom.temaPalco.scrollIntoView === "function") {
          dom.temaPalco.scrollIntoView({ block: "nearest", behavior: "smooth" });
        }
      });
      dom.temasIndice.appendChild(btn);
    }
  }

  function renderTemaPalco() {
    if (!dom.temaPalco) return;
    const tema = temaAtual();
    dom.temaPalco.textContent = "";
    if (!tema) return;

    const head = document.createElement("div");
    head.className = "tema-head";
    const eixo = document.createElement("p");
    eixo.className = "tema-eixo";
    eixo.textContent = tema.eixo;
    const h = document.createElement("h2");
    h.textContent = tema.enunciado;
    head.appendChild(eixo);
    head.appendChild(h);
    dom.temaPalco.appendChild(head);

    /* A armadilha: o recorte preguiçoso. Apresentada antes dos bons, porque
       reconhecer o desvio é metade do trabalho de recortar. */
    const armadilha = document.createElement("div");
    armadilha.className = "tema-armadilha";
    const tituloArm = document.createElement("h3");
    tituloArm.textContent = "O recorte fácil — e por que ele não serve";
    const textoArm = document.createElement("p");
    textoArm.textContent = tema.armadilha;
    armadilha.appendChild(tituloArm);
    armadilha.appendChild(textoArm);
    dom.temaPalco.appendChild(armadilha);

    const intro = document.createElement("p");
    intro.className = "tema-intro";
    intro.textContent =
      "Três recortes defensáveis. Escolha um e leve a tese para a aba Escrever — o esqueleto de lá já monta os parágrafos a partir do seu recorte.";
    dom.temaPalco.appendChild(intro);

    const contagemRepertorio = (() => {
      const mapa = new Map();
      for (const q of state.allQuotes) mapa.set(q.id, q);
      return mapa;
    })();

    for (const recorte of tema.recortes) {
      const card = document.createElement("section");
      card.className = "tema-recorte";

      const titulo = document.createElement("h3");
      titulo.className = "tema-recorte-titulo";
      titulo.textContent = recorte.titulo;
      card.appendChild(titulo);

      const tese = document.createElement("p");
      tese.className = "tema-recorte-tese";
      tese.textContent = `Tese possível: ${recorte.tese}`;
      card.appendChild(tese);

      const porque = document.createElement("p");
      porque.className = "tema-recorte-porque";
      porque.innerHTML = `<strong>Por que sustenta a nota:</strong> ${recorte.porque}`;
      card.appendChild(porque);

      const risco = document.createElement("p");
      risco.className = "tema-recorte-risco";
      risco.innerHTML = `<strong>Onde escorrega:</strong> ${recorte.risco}`;
      card.appendChild(risco);

      const repTitulo = document.createElement("p");
      repTitulo.className = "tema-recorte-repTitulo";
      repTitulo.textContent = "Repertório do acervo para este recorte";
      card.appendChild(repTitulo);

      const lista = document.createElement("div");
      lista.className = "tema-recorte-rep";
      for (const id of recorte.repertorio) {
        const q = contagemRepertorio.get(id);
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "tema-rep-chip";
        chip.title = q ? `Abrir ${id} no acervo` : id;
        chip.textContent = q ? `${id} · ${q.autor}` : id;
        chip.addEventListener("click", () => {
          state.search = id;
          dom.searchInput.value = id;
          dom.btnClearSearch.hidden = false;
          setView("cards");
          showToast(`Mostrando ${id} no acervo.`);
        });
        lista.appendChild(chip);
      }
      card.appendChild(lista);

      const acoes = document.createElement("div");
      acoes.className = "tema-recorte-acoes";

      const usar = document.createElement("button");
      usar.type = "button";
      usar.className = "btn btn-primary btn-sm";
      usar.textContent = "Levar esta tese para Escrever";
      usar.addEventListener("click", () => {
        state.essay.tema = recorte.tese;
        state.essay.eixo = tema.eixo;
        state.essay.modo = "slots";
        state.essay.swaps = {};
        state.essay.routeArg = "";
        // Coloca os repertórios do recorte na Mesa, respeitando os slots.
        for (const slot of MESA_SLOTS) state.mesa.slots[slot.key] = null;
        const ids = recorte.repertorio
          .map((id) => state.allQuotes.find((q) => q.id === id))
          .filter(Boolean);
        const ordem = ["intro", "d1", "d2", "conc"];
        ids.slice(0, 4).forEach((q, i) => {
          state.mesa.slots[ordem[i]] = q.id;
        });
        saveMesa();
        updateMesaBadge();
        setView("essay");
        if (dom.essayTheme) dom.essayTheme.value = state.essay.tema;
        renderEssayPanel();
        showToast("Recorte levado para a aba Escrever, com os repertórios na Mesa.");
      });

      const copiar = document.createElement("button");
      copiar.type = "button";
      copiar.className = "btn btn-secondary btn-sm";
      copiar.textContent = "Copiar tese";
      copiar.addEventListener("click", () => {
        copyToClipboard(recorte.tese, copiar, "Tese copiada.");
      });

      acoes.appendChild(usar);
      acoes.appendChild(copiar);
      card.appendChild(acoes);

      dom.temaPalco.appendChild(card);
    }
  }

  function renderTemasView() {
    renderTemasIndice();
    renderTemaPalco();
  }

  /* --------------------------------------------------------------------- */
  /* Revisão: o que dá para conferir em um texto já escrito                 */
  /* --------------------------------------------------------------------- */

  function atualizarContadorRevisao() {
    if (!dom.revisaoContador) return;
    const R = window.Revisao;
    const t = state.revisao.texto || "";
    const palavras = R ? (t.match(/\S+/g) || []).length : 0;
    dom.revisaoContador.textContent = `${palavras} palavra${palavras === 1 ? "" : "s"}`;
  }

  function renderRevisao(textoForcado) {
    const R = window.Revisao;
    if (!R || !dom.revisaoResultado) return;

    if (typeof textoForcado === "string") state.revisao.texto = textoForcado;
    const rel = R.analisar(state.revisao.texto);

    dom.revisaoResultado.hidden = false;
    dom.revisaoKpis.textContent = "";
    dom.revisaoItens.textContent = "";

    if (rel.vazio) {
      const vazio = document.createElement("p");
      vazio.className = "revisao-vazio";
      vazio.textContent = rel.itens[0].detalhe;
      dom.revisaoKpis.appendChild(vazio);
      return;
    }

    const kpis = [
      { rotulo: "Palavras", valor: String(rel.palavras) },
      { rotulo: "Linhas estimadas", valor: String(rel.linhas), nota: "20–30 na FCC" },
      { rotulo: "Parágrafos", valor: String(rel.paragrafos.length), nota: "4 é o padrão" },
    ];
    for (const k of kpis) {
      const box = document.createElement("div");
      box.className = "revisao-kpi";
      const valor = document.createElement("span");
      valor.className = "revisao-kpi-valor";
      valor.textContent = k.valor;
      const rotulo = document.createElement("span");
      rotulo.className = "revisao-kpi-rotulo";
      rotulo.textContent = k.rotulo;
      box.appendChild(valor);
      box.appendChild(rotulo);
      if (k.nota) {
        const nota = document.createElement("span");
        nota.className = "revisao-kpi-nota";
        nota.textContent = k.nota;
        box.appendChild(nota);
      }
      dom.revisaoKpis.appendChild(box);
    }

    for (const item of rel.itens) {
      const li = document.createElement("li");
      li.className = `revisao-item is-${item.tipo}`;

      const marca = document.createElement("span");
      marca.className = "revisao-marca";
      marca.setAttribute("aria-hidden", "true");
      marca.textContent =
        item.tipo === "ok" ? "✓" : item.tipo === "erro" ? "✗" : item.tipo === "aviso" ? "!" : "i";

      const corpo = document.createElement("div");
      const titulo = document.createElement("p");
      titulo.className = "revisao-item-titulo";
      titulo.textContent = item.titulo;
      const detalhe = document.createElement("p");
      detalhe.className = "revisao-item-detalhe";
      detalhe.textContent = item.detalhe;

      corpo.appendChild(titulo);
      corpo.appendChild(detalhe);
      li.appendChild(marca);
      li.appendChild(corpo);
      dom.revisaoItens.appendChild(li);
    }
  }

  /* --------------------------------------------------------------------- */
  /* Proposta de intervenção: os cinco elementos, um por um                */
  /* --------------------------------------------------------------------- */

  const EXEMPLO_PROPOSTA =
    "Cabe ao Ministério Público do Trabalho fiscalizar as metas de produtividade abusivas por meio de " +
    "auditorias semestrais nas empresas com maior rotatividade, a fim de coibir o adoecimento por cobrança excessiva.";

  function atualizarContadorProposta() {
    if (!dom.propostaContador) return;
    const palavras = (String(state.proposta.texto || "").match(/\S+/g) || []).length;
    dom.propostaContador.textContent = `${palavras} palavra${palavras === 1 ? "" : "s"}`;
  }

  function renderProposta() {
    const P = window.Proposta;
    if (!P || !dom.propostaResultado) return;

    const rel = P.analisar(state.proposta.texto);
    dom.propostaResultado.hidden = false;
    dom.propostaPlacar.textContent = "";
    dom.propostaElementos.textContent = "";
    dom.propostaAlerta.hidden = true;

    if (rel.vazio) {
      const vazio = document.createElement("p");
      vazio.className = "proposta-vazio-texto";
      vazio.textContent = "Escreva a proposta para ver quais elementos já estão lá.";
      dom.propostaPlacar.appendChild(vazio);
      return;
    }

    const placar = document.createElement("p");
    placar.className = `proposta-placar-texto${rel.faltando === 0 ? " is-completo" : ""}`;
    placar.textContent =
      rel.faltando === 0
        ? "Os cinco elementos estão presentes."
        : `${rel.encontrados} de 5 elementos. ${rel.faltando === 1 ? "Falta um." : `Faltam ${rel.faltando}.`}`;
    dom.propostaPlacar.appendChild(placar);

    for (const el of rel.elementos) {
      const li = document.createElement("li");
      li.className = `proposta-elemento ${el.achado ? "is-ok" : "is-falta"}`;

      const marca = document.createElement("span");
      marca.className = "proposta-marca";
      marca.setAttribute("aria-hidden", "true");
      marca.textContent = el.achado ? "✓" : "✗";

      const corpo = document.createElement("div");
      const titulo = document.createElement("p");
      titulo.className = "proposta-elemento-titulo";
      titulo.textContent = `${el.label} — ${el.explica}`;
      corpo.appendChild(titulo);

      if (el.achado) {
        const achado = document.createElement("p");
        achado.className = "proposta-elemento-achado";
        achado.textContent = `Encontrado: "${el.achado}"`;
        corpo.appendChild(achado);
      } else {
        const dica = document.createElement("p");
        dica.className = "proposta-elemento-dica";
        dica.textContent = DICAS_PROPOSTA[el.chave];
        corpo.appendChild(dica);
      }

      li.appendChild(marca);
      li.appendChild(corpo);
      dom.propostaElementos.appendChild(li);
    }

    if (rel.vago) {
      const alerta = document.createElement("p");
      alerta.className = "proposta-alerta-texto";
      alerta.textContent =
        "Sua proposta usa fórmulas como \"conscientizar a população\" ou \"mais investimento\" sem dizer como. " +
        "A banca costuma considerar proposta vaga insuficiente, mesmo quando o agente e a finalidade estão corretos.";
      dom.propostaAlerta.textContent = alerta.textContent;
      dom.propostaAlerta.hidden = false;
    }
  }

  const DICAS_PROPOSTA = {
    agente:
      "Nomeie quem executa. \"A sociedade\" não executa nada: prefira o órgão, a instituição ou a instância com competência para agir.",
    acao:
      "Diga o que será feito com um verbo de intervenção: ampliar, criar, fiscalizar, destinar, regulamentar.",
    meio:
      "Explique por qual instrumento: por meio de campanhas, de auditorias, de lei específica, de convênio.",
    finalidade:
      "Feche com \"a fim de\" ou \"para que\" ligando a ação ao problema que você argumentou — não a um benefício genérico.",
    detalhamento:
      "Acrescente o detalhe que mostra concretude: prazo, periodicidade, critério, público-alvo ou recorte territorial.",
  };


  /* --------------------------------------------------------------------- */
  /* Antes de escrever: roteiro de decisão em seis passos                   */
  /*                                                                        */
  /* Sem cronômetro, de propósito. O usuário disse que o relógio trava:     */
  /* aqui o objetivo é formar o hábito do procedimento, e a pressão de      */
  /* tempo entra depois, quando ele já souber o que fazer.                  */
  /* --------------------------------------------------------------------- */

  function decisaoPromptAtual() {
    const D = window.Decisao;
    if (!D) return null;
    const id = state.decisao.promptId || (D.PROMPTS[0] && D.PROMPTS[0].id);
    return D.de(id) || D.PROMPTS[0] || null;
  }

  function decisaoMecanismosEscolhidos(prompt) {
    if (!prompt) return [];
    return state.decisao.mecanismos
      .map((id) => prompt.mecanismos.find((m) => m.id === id))
      .filter(Boolean);
  }

  function renderDecisaoProgresso() {
    if (!dom.decisaoProgresso) return;
    const passos = ["Tema", "Mecanismo", "Tese", "2º eixo", "Tese final", "Repertório"];
    dom.decisaoProgresso.textContent = "";
    const lista = document.createElement("ol");
    lista.className = "decisao-passos";
    passos.forEach((nome, i) => {
      const li = document.createElement("li");
      const num = i + 1;
      li.className = `decisao-passo${num === state.decisao.passo ? " is-atual" : ""}${
        num < state.decisao.passo ? " is-feito" : ""
      }`;
      const marca = document.createElement("span");
      marca.className = "decisao-passo-num";
      marca.textContent = num < state.decisao.passo ? "✓" : String(num);
      const rotulo = document.createElement("span");
      rotulo.textContent = nome;
      li.appendChild(marca);
      li.appendChild(rotulo);
      li.addEventListener("click", () => {
        // Só permite voltar a um passo já alcançado.
        if (num <= state.decisao.passo) {
          state.decisao.passo = num;
          renderDecisaoView();
        }
      });
      lista.appendChild(li);
    });
    dom.decisaoProgresso.appendChild(lista);
  }

  /** Atualiza só o rodapé: re-renderizar o palco a cada tecla tiraria o foco
      do campo em que a pessoa está escrevendo. */
  function atualizarRodapeDecisao() {
    const prompt = decisaoPromptAtual();
    if (!prompt) return;
    decisaoRodape(decisaoPassos(prompt));
  }

  function decisaoRodape(passos) {
    if (!dom.decisaoRodape) return;
    dom.decisaoRodape.textContent = "";
    const atual = state.decisao.passo;

    /* O botão de voltar só existe a partir do passo 2; o de avançar, sempre.
       (A versão anterior saía da função no passo 1 e deixava o usuário sem
       saída — o primeiro passo ficava travado.) */
    if (atual > 1) {
      const voltar = document.createElement("button");
      voltar.type = "button";
      voltar.className = "btn btn-secondary btn-sm";
      voltar.textContent = "← Voltar";
      voltar.addEventListener("click", () => {
        state.decisao.passo = atual - 1;
        saveDecisao();
        renderDecisaoView();
      });
      dom.decisaoRodape.appendChild(voltar);
    }

    const avancar = document.createElement("button");
    avancar.type = "button";
    avancar.className = "btn btn-primary btn-sm";
    const proximo = passos[atual - 1];
    const pronto = proximo ? proximo.pronto() : true;
    if (atual >= passos.length) {
      avancar.textContent = "Roteiro concluído ✓";
      avancar.disabled = true;
      avancar.classList.remove("btn-primary");
      avancar.classList.add("btn-ghost");
    } else {
      avancar.disabled = !pronto;
      avancar.textContent = proximo ? proximo.rotulo : "Avançar →";
    }
    avancar.addEventListener("click", () => {
      if (!pronto) {
        showToast(proximo ? proximo.aviso : "Complete o passo antes de seguir.");
        return;
      }
      state.decisao.passo = atual + 1;
      saveDecisao();
      renderDecisaoView();
    });

    const refazer = document.createElement("button");
    refazer.type = "button";
    refazer.className = "btn btn-ghost btn-sm";
    refazer.textContent = "Recomeçar este comando";
    refazer.addEventListener("click", () => {
      state.decisao = { ...state.decisao, passo: 1, escolhas: {}, tema: "", mecanismos: [], tese: "" };
      saveDecisao();
      renderDecisaoView();
      showToast("Recomeçado. O comando continua o mesmo.");
    });

    dom.decisaoRodape.appendChild(avancar);
    dom.decisaoRodape.appendChild(refazer);
  }

  function renderDecisaoView() {
    if (!dom.aprenderDecisao || !dom.decisaoPalco) return;
    const D = window.Decisao;
    if (!D) return;
    const prompt = decisaoPromptAtual();
    if (!prompt) return;
    if (!state.decisao.promptId) {
      state.decisao.promptId = prompt.id;
      saveDecisao();
    }

    /* Seletor de comando */
    if (dom.decisaoPrompt && dom.decisaoPrompt.options.length !== D.PROMPTS.length) {
      dom.decisaoPrompt.textContent = "";
      for (const p of D.PROMPTS) {
        const opt = document.createElement("option");
        opt.value = p.id;
        opt.textContent = p.rotulo;
        dom.decisaoPrompt.appendChild(opt);
      }
    }
    if (dom.decisaoPrompt) dom.decisaoPrompt.value = prompt.id;
    if (dom.decisaoFormato) dom.decisaoFormato.textContent = prompt.rotulo;

    renderDecisaoProgresso();

    dom.decisaoPalco.textContent = "";
    const passos = decisaoPassos(prompt);
    const atual = passos[state.decisao.passo - 1];
    if (atual) {
      const cartao = document.createElement("section");
      cartao.className = "decisao-cartao";
      const titulo = document.createElement("h3");
      titulo.className = "decisao-titulo";
      titulo.textContent = `${state.decisao.passo}. ${atual.titulo}`;
      const porque = document.createElement("p");
      porque.className = "decisao-porque";
      porque.textContent = atual.porque;
      cartao.appendChild(titulo);
      cartao.appendChild(porque);
      const corpo = document.createElement("div");
      corpo.className = "decisao-corpo";
      cartao.appendChild(corpo);
      dom.decisaoPalco.appendChild(cartao);
      atual.render(corpo, prompt);
    }

    decisaoRodape(passos);
  }

  /** Os seis passos: título, porquê, como renderizar e quando está pronto. */
  function decisaoPassos(prompt) {
    const D = window.Decisao;
    const escolhas = state.decisao.escolhas;

    return [
      {
        titulo: "Qual é o tema?",
        porque:
          "A FCC nem sempre entrega o tema pronto. Quando entrega, repeti-lo é o recorte mínimo; quando não, você precisa deduzi-lo do texto motivador. Escolher errado aqui contamina tudo o que vem depois — é o zero por fuga ao tema.",
        rotulo: "Confirmar tema →",
        pronto: () => Boolean(escolhas.tema && escolhas.tema !== "ruim"),
        aviso: "Escolha o tema do comando antes de seguir.",
        render(corpo, p) {
          const motivador = document.createElement("blockquote");
          motivador.className = "decisao-motivador";
          motivador.textContent = p.motivador;
          corpo.appendChild(motivador);

          if (p.temaExplicito) {
            const tema = document.createElement("p");
            tema.className = "decisao-tema-explicito";
            tema.innerHTML = `<strong>Tema dado pela banca:</strong> ${p.temaExplicito}`;
            corpo.appendChild(tema);
          }

          const instrucao = document.createElement("p");
          instrucao.className = "decisao-instrucao";
          instrucao.textContent = p.temaExplicito
            ? "Qual destas frases serve como tema para este comando?"
            : "A banca não nomeou o tema. Qual destas frases o traduz?";
          corpo.appendChild(instrucao);

          for (const c of p.candidatos) {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "decisao-opcao";
            if (escolhas.tema === c.texto) b.classList.add(c.correta ? "is-certo" : "is-errado");
            const rotulo = document.createElement("span");
            rotulo.className = "decisao-opcao-texto";
            rotulo.textContent = c.texto;
            b.appendChild(rotulo);
            b.addEventListener("click", () => {
              state.decisao.escolhas = { ...state.decisao.escolhas, tema: c.texto, temaStatus: c.correta ? "bom" : "ruim" };
              if (c.correta) state.decisao.tema = c.texto;
              saveDecisao();
              renderDecisaoView();
            });
            corpo.appendChild(b);
            if (escolhas.tema === c.texto) {
              const fb = document.createElement("p");
              fb.className = `decisao-feedback ${c.correta ? "is-ok" : "is-erro"}`;
              fb.textContent = c.porque;
              corpo.appendChild(fb);
            }
          }
        },
      },
      {
        titulo: "Que mecanismo explica o problema?",
        porque:
          "Tese não é opinião solta: é a afirmação de um mecanismo. “A privacidade é violada” descreve; “a privacidade é violada porque o modelo de negócio da extração de dados transforma experiência em produto” explica. Marque dois mecanismos de naturezas diferentes — são os dois argumentos do seu texto.",
        rotulo: "Montar a tese →",
        pronto: () => state.decisao.mecanismos.length === 2,
        aviso: "Marque exatamente dois mecanismos.",
        render(corpo, p) {
          const instrucao = document.createElement("p");
          instrucao.className = "decisao-instrucao";
          instrucao.textContent = "Marque dois. O app avisa se os dois forem do mesmo tipo.";
          corpo.appendChild(instrucao);

          for (const m of p.mecanismos) {
            const marcado = state.decisao.mecanismos.includes(m.id);
            const b = document.createElement("button");
            b.type = "button";
            b.className = `decisao-mec${marcado ? " is-marcado" : ""}`;
            b.setAttribute("aria-pressed", String(marcado));

            const topo = document.createElement("span");
            topo.className = "decisao-mec-topo";
            const nome = document.createElement("span");
            nome.className = "decisao-mec-nome";
            nome.textContent = m.label;
            const nat = document.createElement("span");
            nat.className = `decisao-natureza is-${m.natureza}`;
            nat.textContent = m.natureza;
            topo.appendChild(nome);
            topo.appendChild(nat);

            const expl = document.createElement("span");
            expl.className = "decisao-mec-porque";
            expl.textContent = m.porque;

            b.appendChild(topo);
            b.appendChild(expl);
            b.addEventListener("click", () => {
              const lista = state.decisao.mecanismos.slice();
              const i = lista.indexOf(m.id);
              if (i >= 0) lista.splice(i, 1);
              else if (lista.length < 2) lista.push(m.id);
              else lista[1] = m.id; // substitui o segundo, mantendo o primeiro
              state.decisao.mecanismos = lista;
              saveDecisao();
              renderDecisaoView();
            });
            corpo.appendChild(b);
          }

          const escolhidos = decisaoMecanismosEscolhidos(p);
          if (escolhidos.length === 2) {
            const conf = D.conferirEixos(escolhidos[0], escolhidos[1]);
            const fb = document.createElement("p");
            fb.className = `decisao-feedback ${conf.bom ? "is-ok" : "is-erro"}`;
            fb.textContent = conf.mensagem;
            corpo.appendChild(fb);
          }
        },
      },
      {
        titulo: "Monte a tese",
        porque:
          "Tese vaga é a que funciona em qualquer tema (“é importante”, “é um problema”). Uma tese de verdade responde ao recorte, nomeia o mecanismo e anuncia os dois argumentos que vêm depois. Comece do esqueleto e reescreva com suas palavras — o texto final precisa ser seu.",
        rotulo: "Ver os eixos →",
        pronto: () => Boolean(state.decisao.tese && state.decisao.tese.trim().length > 20),
        aviso: "Escreva a tese antes de seguir.",
        render(corpo, p) {
          const mecs = decisaoMecanismosEscolhidos(p);
          const sugestao = D.montarTese(p, mecs[0], mecs[1]);

          const modelo = document.createElement("div");
          modelo.className = "decisao-modelo";
          const rotuloModelo = document.createElement("p");
          rotuloModelo.className = "decisao-modelo-rotulo";
          rotuloModelo.textContent = "Esqueleto de tese (adapte com suas palavras)";
          const textoModelo = document.createElement("p");
          textoModelo.className = "decisao-modelo-texto";
          textoModelo.textContent = sugestao;
          const usar = document.createElement("button");
          usar.type = "button";
          usar.className = "btn btn-secondary btn-sm";
          usar.textContent = "Usar como ponto de partida";
          usar.addEventListener("click", () => {
            const campo = dom.decisaoPalco.querySelector(".decisao-textarea");
            if (campo) {
              campo.value = sugestao;
              campo.focus();
            }
          });
          modelo.appendChild(rotuloModelo);
          modelo.appendChild(textoModelo);
          modelo.appendChild(usar);
          corpo.appendChild(modelo);

          const label = document.createElement("label");
          label.className = "revisao-label";
          label.setAttribute("for", "decisaoTese");
          label.textContent = "Sua tese";
          corpo.appendChild(label);

          const campo = document.createElement("textarea");
          campo.id = "decisaoTese";
          campo.className = "revisao-textarea decisao-textarea";
          campo.rows = 3;
          campo.value = state.decisao.tese;
          campo.placeholder = "Escreva a tese que você defenderia...";
          campo.addEventListener("input", () => {
            state.decisao.tese = campo.value;
            saveDecisao();
            atualizarRodapeDecisao();
          });
          corpo.appendChild(campo);

          const avaliar = document.createElement("button");
          avaliar.type = "button";
          avaliar.className = "btn btn-primary btn-sm";
          avaliar.textContent = "Conferir a tese";
          corpo.appendChild(avaliar);

          const resultado = document.createElement("div");
          resultado.className = "decisao-avaliacao";
          corpo.appendChild(resultado);

          const rodar = () => {
            state.decisao.tese = campo.value;
            saveDecisao();
            const rel = D.avaliarTese(p, campo.value, mecs);
            resultado.textContent = "";
            if (rel.vazia) return;
            for (const c of rel.checagens) {
              const linha = document.createElement("p");
              linha.className = `decisao-checagem ${c.ok ? "is-ok" : "is-erro"}`;
              linha.textContent = `${c.ok ? "✓" : "✗"} ${c.titulo} — ${c.detalhe}`;
              resultado.appendChild(linha);
            }
          };
          avaliar.addEventListener("click", () => {
            rodar();
            atualizarRodapeDecisao();
          });
          if (state.decisao.tese.trim()) rodar();
        },
      },
      {
        titulo: "O segundo argumento é outro argumento?",
        porque:
          "Este é o passo em que quase todos travam — e o erro não é não ter ideia, é repetir a primeira com sinônimos. O teste é simples: se trocar o argumento 2 pelo 1 o texto continuar igual, você escreveu o mesmo parágrafo duas vezes.",
        rotulo: "Escrever a tese final →",
        pronto: () => Boolean(escolhas.segundoEixo),
        aviso: "Confirme o segundo argumento antes de seguir.",
        render(corpo, p) {
          const mecs = decisaoMecanismosEscolhidos(p);
          if (mecs.length < 2) {
            const aviso = document.createElement("p");
            aviso.className = "decisao-instrucao";
            aviso.textContent = "Volte ao passo 2 e escolha os dois mecanismos.";
            corpo.appendChild(aviso);
            return;
          }
          const conf = D.conferirEixos(mecs[0], mecs[1]);
          const resumo = document.createElement("div");
          resumo.className = "decisao-eixos";
          const par = document.createElement("p");
          par.className = `decisao-feedback ${conf.bom ? "is-ok" : "is-erro"}`;
          par.textContent = conf.mensagem;
          resumo.appendChild(par);

          const teste = document.createElement("div");
          teste.className = "decisao-teste";
          const rotulo = document.createElement("p");
          rotulo.className = "decisao-teste-rotulo";
          rotulo.textContent = "Teste da troca";
          const descricao = document.createElement("p");
          descricao.className = "decisao-teste-texto";
          descricao.textContent = `Leia em sequência só as aberturas dos dois desenvolvimentos: “${mecs[0].label}” e “${mecs[1].label}”. Se a segunda frase parecer a continuação da primeira, e não outro assunto, troque o segundo mecanismo por um de natureza diferente.`;
          teste.appendChild(rotulo);
          teste.appendChild(descricao);
          resumo.appendChild(teste);

          const confirmar = document.createElement("div");
          confirmar.className = "decisao-acoes";
          const sim = document.createElement("button");
          sim.type = "button";
          sim.className = "btn btn-secondary btn-sm";
          sim.textContent = "Os dois se sustentam sozinhos";
          sim.addEventListener("click", () => {
            state.decisao.escolhas = { ...state.decisao.escolhas, segundoEixo: true };
            saveDecisao();
            renderDecisaoView();
          });
          const nao = document.createElement("button");
          nao.type = "button";
          nao.className = "btn btn-ghost btn-sm";
          nao.textContent = "Quero trocar o segundo";
          nao.addEventListener("click", () => {
            state.decisao.passo = 2;
            state.decisao.escolhas = { ...state.decisao.escolhas, segundoEixo: false };
            saveDecisao();
            renderDecisaoView();
          });
          confirmar.appendChild(sim);
          confirmar.appendChild(nao);
          resumo.appendChild(confirmar);
          corpo.appendChild(resumo);

          if (state.decisao.escolhas.segundoEixo) {
            const ok = document.createElement("p");
            ok.className = "decisao-feedback is-ok";
            ok.textContent = "Segundo argumento confirmado. Agora a tese final precisa anunciar os dois.";
            corpo.appendChild(ok);
          }
        },
      },
      {
        titulo: "Tese final com os dois argumentos",
        porque:
          "A tese que a introdução vai fechar precisa anunciar os dois argumentos — é isso que faz o corretor enxergar unidade entre introdução e desenvolvimento. Se um deles não aparece aqui, o parágrafo correspondente vai parecer desconectado.",
        rotulo: "Escolher repertório →",
        pronto: () => Boolean(state.decisao.teseFinal && state.decisao.teseFinal.trim().length > 20),
        aviso: "Escreva a tese final.",
        render(corpo, p) {
          const mecs = decisaoMecanismosEscolhidos(p);
          const label = document.createElement("label");
          label.className = "revisao-label";
          label.setAttribute("for", "decisaoTeseFinal");
          label.textContent = "Tese final";
          corpo.appendChild(label);

          const campo = document.createElement("textarea");
          campo.id = "decisaoTeseFinal";
          campo.className = "revisao-textarea decisao-textarea";
          campo.rows = 3;
          campo.value = state.decisao.teseFinal || state.decisao.tese;
          campo.addEventListener("input", () => {
            state.decisao.teseFinal = campo.value;
            saveDecisao();
            atualizarRodapeDecisao();
          });
          corpo.appendChild(campo);

          const acoes = document.createElement("div");
          acoes.className = "decisao-acoes";
          const conferir = document.createElement("button");
          conferir.type = "button";
          conferir.className = "btn btn-primary btn-sm";
          conferir.textContent = "Conferir a tese final";
          acoes.appendChild(conferir);
          const irEscrever = document.createElement("button");
          irEscrever.type = "button";
          irEscrever.className = "btn btn-secondary btn-sm";
          irEscrever.textContent = "Levar tese para Escrever";
          irEscrever.addEventListener("click", () => {
            state.decisao.teseFinal = campo.value;
            saveDecisao();
            state.essay.tema = campo.value;
            state.essay.eixo = "";
            state.essay.modo = "slots";
            for (const slot of MESA_SLOTS) state.mesa.slots[slot.key] = null;
            const ids = state.decisao.mecanismos
              .flatMap((id) => (p.repertorio[id] || []))
              .filter((id, i, arr) => arr.indexOf(id) === i)
              .slice(0, 4);
            const ordem = ["intro", "d1", "d2", "conc"];
            const cit = ids.map((id) => state.allQuotes.find((q) => q.id === id)).filter(Boolean);
            cit.forEach((q, i) => { state.mesa.slots[ordem[i]] = q.id; });
            saveMesa();
            updateMesaBadge();
            setView("essay");
            if (dom.essayTheme) dom.essayTheme.value = state.essay.tema;
            renderEssayPanel();
            showToast("Tese levada para Escrever, com o repertório do seu roteiro na Mesa.");
          });
          acoes.appendChild(irEscrever);
          corpo.appendChild(acoes);

          const resultado = document.createElement("div");
          resultado.className = "decisao-avaliacao";
          corpo.appendChild(resultado);

          conferir.addEventListener("click", () => {
            state.decisao.teseFinal = campo.value;
            saveDecisao();
            atualizarRodapeDecisao();
            const rel = D.avaliarTese(p, campo.value, mecs);
            resultado.textContent = "";
            if (rel.vazia) return;
            for (const c of rel.checagens) {
              const linha = document.createElement("p");
              linha.className = `decisao-checagem ${c.ok ? "is-ok" : "is-erro"}`;
              linha.textContent = `${c.ok ? "✓" : "✗"} ${c.titulo} — ${c.detalhe}`;
              resultado.appendChild(linha);
            }
          });
        },
      },
      {
        titulo: "Que repertório sustenta cada argumento?",
        porque:
          "Repertório não é enfeite: cada citação precisa sustentar um dos argumentos. Aqui estão as que o acervo oferece para os mecanismos que você escolheu — uma por argumento basta, desde que você a interprete no parágrafo.",
        rotulo: "Concluir roteiro",
        pronto: () => true,
        render(corpo, p) {
          const mecs = decisaoMecanismosEscolhidos(p);
          if (!mecs.length) {
            const aviso = document.createElement("p");
            aviso.className = "decisao-instrucao";
            aviso.textContent = "Escolha os mecanismos no passo 2 para ver o repertório.";
            corpo.appendChild(aviso);
            return;
          }
          for (const m of mecs) {
            const bloco = document.createElement("div");
            bloco.className = "decisao-rep-bloco";
            const h = document.createElement("p");
            h.className = "decisao-rep-titulo";
            h.textContent = m.label;
            bloco.appendChild(h);
            for (const id of p.repertorio[m.id] || []) {
              const q = state.allQuotes.find((x) => x.id === id);
              const chip = document.createElement("button");
              chip.type = "button";
              chip.className = "tema-rep-chip";
              chip.textContent = q ? `${id} · ${q.autor}` : id;
              chip.addEventListener("click", () => {
                state.search = id;
                dom.searchInput.value = id;
                dom.btnClearSearch.hidden = false;
                setView("cards");
              });
              bloco.appendChild(chip);
            }
            corpo.appendChild(bloco);
          }

          const fecho = document.createElement("p");
          fecho.className = "decisao-instrucao";
          fecho.textContent =
            "Com a tese final e o repertório escolhido, você já sabe o que vai escrever em cada parágrafo. O texto é seu: o app não monta a redação.";
          corpo.appendChild(fecho);
        },
      },
    ];
  }

  function renderAprenderView() {
    if (!dom.aprenderView) return;
    renderAprenderProgress();

    const secoes = ["licoes", "laboratorio", "temas", "revisao", "proposta", "decisao"];
    const atual = secoes.includes(state.aprender.secao) ? state.aprender.secao : "licoes";

    const abas = [
      ["licoes", dom.tabLicoes, dom.aprenderLicoes],
      ["laboratorio", dom.tabLaboratorio, dom.aprenderLaboratorio],
      ["temas", dom.tabTemas, dom.aprenderTemas],
      ["revisao", dom.tabRevisao, dom.aprenderRevisao],
      ["proposta", dom.tabProposta, dom.aprenderProposta],
      ["decisao", dom.tabDecisao, dom.aprenderDecisao],
    ];
    for (const [nome, botao, painel] of abas) {
      if (!botao || !painel) continue;
      const ativo = nome === atual;
      botao.classList.toggle("active", ativo);
      botao.setAttribute("aria-selected", String(ativo));
      painel.hidden = !ativo;
    }

    if (atual === "licoes") {
      renderLicoesIndice();
      renderLicaoAtual();
    } else if (atual === "laboratorio") {
      renderLab();
    } else if (atual === "temas") {
      renderTemasView();
    } else if (atual === "revisao") {
      if (dom.revisaoTexto && dom.revisaoTexto.value !== state.revisao.texto) {
        dom.revisaoTexto.value = state.revisao.texto;
      }
      atualizarContadorRevisao();
      if (state.revisao.texto.trim()) renderRevisao();
    } else if (atual === "proposta") {
      if (dom.propostaTexto && dom.propostaTexto.value !== state.proposta.texto) {
        dom.propostaTexto.value = state.proposta.texto;
      }
      atualizarContadorProposta();
      if (state.proposta.texto.trim()) renderProposta();
    } else if (atual === "decisao") {
      renderDecisaoView();
    }
  }

  /* Modo Redação: renderização */

  function essayAnchors() {
    // Âncoras vêm da Mesa (seleção explícita) ou da citação de partida.
    const daMesa = MESA_SLOTS.map((s) => state.mesa.slots[s.key])
      .filter(Boolean)
      .map((id) => state.allQuotes.find((q) => q.id === id))
      .filter(Boolean);
    if (state.essay.anchorId) {
      const partida = state.allQuotes.find((q) => q.id === state.essay.anchorId);
      if (partida && !daMesa.some((q) => q.id === partida.id)) return [partida].concat(daMesa);
    }
    return daMesa;
  }

  function renderEssayEixoOptions() {
    const eixos = [...new Set(state.allQuotes.map((q) => q.eixo))].sort((a, b) => a.localeCompare(b, "pt-BR"));
    const atual = state.essay.eixo;
    dom.essayEixo.textContent = "";
    const optTodos = document.createElement("option");
    optTodos.value = "";
    optTodos.textContent = "Todos os eixos";
    dom.essayEixo.appendChild(optTodos);
    for (const eixo of eixos) {
      const opt = document.createElement("option");
      opt.value = eixo;
      opt.textContent = eixo;
      opt.selected = eixo === atual;
      dom.essayEixo.appendChild(opt);
    }
    dom.essayEixo.value = atual;
  }

  function renderEssayAnchorOptions() {
    // Candidatas: as do eixo escolhido, com as que mais preenchem casas primeiro.
    const base = state.essay.eixo ? state.allQuotes.filter((q) => q.eixo === state.essay.eixo) : state.allQuotes;
    const ordenadas = base.slice().sort((a, b) => anchorStrength(b) - anchorStrength(a));
    const atual = state.essay.anchorId;
    dom.essayAnchor.textContent = "";
    const vazio = document.createElement("option");
    vazio.value = "";
    vazio.textContent = "Sem citação de partida";
    dom.essayAnchor.appendChild(vazio);
    for (const q of ordenadas) {
      const opt = document.createElement("option");
      opt.value = q.id;
      opt.textContent = `${q.id} · ${q.autor} — ${(q.citacao || "").slice(0, 60)}${q.citacao.length > 60 ? "…" : ""}`;
      opt.selected = q.id === atual;
      dom.essayAnchor.appendChild(opt);
    }
    if (!ordenadas.some((q) => q.id === atual)) state.essay.anchorId = "";
    dom.essayAnchor.value = state.essay.anchorId;
  }

  function renderEssayRoutes() {
    const temAncora = Boolean(state.essay.anchorId);
    dom.essayRoutes.hidden = !(state.essay.modo === "routes" && temAncora);
    if (dom.essayRoutes.hidden) {
      dom.essayRoutes.textContent = "";
      return;
    }
    dom.essayRoutes.textContent = "";

    const titulo = document.createElement("h3");
    titulo.className = "essay-routes-title";
    titulo.textContent = "Caminhos de redação a partir desta citação";
    dom.essayRoutes.appendChild(titulo);

    const selecionadas = essayAnchors();
    const rotas = listEssayRoutes(selecionadas, state.essay.eixo);

    if (!rotas.length) {
      const aviso = document.createElement("p");
      aviso.className = "essay-routes-empty";
      aviso.textContent = "Escolha uma citação de partida para ver os caminhos possíveis.";
      dom.essayRoutes.appendChild(aviso);
      return;
    }

    const lista = document.createElement("div");
    lista.className = "essay-routes-list";
    rotas.forEach((rota) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = `essay-route${rota.viavel ? "" : " is-weak"}${rota.arg === state.essay.routeArg ? " is-active" : ""}`;
      card.setAttribute("aria-pressed", String(rota.arg === state.essay.routeArg));

      const nome = document.createElement("strong");
      nome.textContent = rota.rotulo;
      card.appendChild(nome);

      const meta = document.createElement("span");
      meta.className = "essay-route-meta";
      meta.textContent = rota.viavel
        ? `${rota.casasDoPar} de 6 casas com citações do par · ${RELATION_LABEL[rota.relacao] || rota.relacao}`
        : "Par sem citações de tese ou desenvolvimento neste eixo";
      card.appendChild(meta);

      const args = document.createElement("span");
      args.className = "essay-route-args";
      args.textContent = `${ARGUMENT_LABELS[rota.argFocal] || rota.argFocal} + ${
        ARGUMENT_LABELS[rota.argSecundario] || rota.argSecundario
      }`;
      card.appendChild(args);

      card.addEventListener("click", () => {
        state.essay.routeArg = rota.arg;
        renderEssayPanel();
      });
      lista.appendChild(card);
    });
    dom.essayRoutes.appendChild(lista);
  }

  function renderEssayAlerts(arch) {
    dom.essayAlerts.textContent = "";
    const visiveis = (arch.alertas || []).filter((a) => a.tipo !== "recorte" || arch.tema === "");
    dom.essayAlerts.hidden = visiveis.length === 0;
    for (const alerta of visiveis) {
      const box = document.createElement("p");
      box.className = `essay-alert is-${alerta.tipo}`;
      box.textContent = alerta.texto;
      dom.essayAlerts.appendChild(box);
    }
  }

  function renderEssaySkeleton(arch) {
    dom.essaySkeleton.textContent = "";

    const cabecalho = document.createElement("div");
    cabecalho.className = "essay-skeleton-head";
    const foco = document.createElement("p");
    foco.className = "essay-skeleton-thesis";
    foco.textContent = arch.tema
      ? `Recorte: ${arch.tema}`
      : "Sem recorte digitado: escreva sua tese em uma frase antes de usar as citações.";
    cabecalho.appendChild(foco);
    const mapa = document.createElement("p");
    mapa.className = "essay-skeleton-map";
    mapa.textContent = `Argumento central: ${ARGUMENT_LABELS[arch.argFocal] || "—"} · segundo argumento: ${
      ARGUMENT_LABELS[arch.argSecundario] || "—"
    }`;
    cabecalho.appendChild(mapa);
    dom.essaySkeleton.appendChild(cabecalho);

    const conectivosUsados = [];
    for (const key of essaySlotOrder()) {
      const d = describeSlot(key, arch, 0, conectivosUsados);
      if (d.conectivo) conectivosUsados.push(d.conectivo);
      const card = document.createElement("article");
      card.className = `essay-slot${d.quote ? "" : " is-empty"}`;

      const head = document.createElement("div");
      head.className = "essay-slot-head";
      const titulo = document.createElement("h4");
      titulo.textContent = d.titulo;
      head.appendChild(titulo);
      if (d.conectivo) {
        const con = document.createElement("span");
        con.className = "essay-conectivo";
        con.textContent = d.conectivo;
        con.title = "Conectivo sugerido para abrir o parágrafo";
        head.appendChild(con);
      }
      card.appendChild(head);

      const funcao = document.createElement("p");
      funcao.className = "essay-slot-funcao";
      funcao.textContent = d.funcao;
      card.appendChild(funcao);

      if (d.quote) {
        const quote = document.createElement("p");
        quote.className = "essay-slot-quote";
        quote.textContent = `“${d.quote.citacao}”`;
        card.appendChild(quote);

        const meta = document.createElement("p");
        meta.className = "essay-slot-meta";
        meta.textContent = `${d.quote.id} · ${d.quote.autor}${d.quote.autor_info ? ` (${d.quote.autor_info})` : ""} · ${
          d.quote.conceito_chave || d.quote.tema_principal
        }`;
        card.appendChild(meta);

        const fraseLabel = document.createElement("p");
        fraseLabel.className = "essay-frase-label";
        fraseLabel.textContent = "Frase de encaixe:";
        card.appendChild(fraseLabel);

        const frase = document.createElement("p");
        frase.className = "essay-slot-frase";
        frase.textContent = d.frase;
        card.appendChild(frase);

        const acoes = document.createElement("div");
        acoes.className = "essay-slot-actions";
        const copiarFrase = document.createElement("button");
        copiarFrase.type = "button";
        copiarFrase.className = "btn-link";
        copiarFrase.textContent = "copiar frase";
        copiarFrase.addEventListener("click", () =>
          copyToClipboard(d.frase, copiarFrase, "Frase de encaixe copiada!")
        );
        acoes.appendChild(copiarFrase);

        const trocar = document.createElement("button");
        trocar.type = "button";
        trocar.className = "btn-link";
        trocar.textContent = "outra citação";
        trocar.addEventListener("click", () => swapEssaySlot(key, arch));
        acoes.appendChild(trocar);

        card.appendChild(acoes);
      } else {
        const vazio = document.createElement("p");
        vazio.className = "essay-slot-empty";
        vazio.textContent = "Casa vaga — o eixo não tem citação com essa função.";
        card.appendChild(vazio);
      }

      const guia = document.createElement("p");
      guia.className = "essay-slot-guia";
      guia.textContent = d.guia;
      card.appendChild(guia);

      // Movimentos internos do parágrafo (padrão das redações de nota máxima).
      if (d.movimentos && d.movimentos.length) {
        const movTitulo = document.createElement("p");
        movTitulo.className = "essay-moves-title";
        movTitulo.textContent = "Movimentos do parágrafo";
        card.appendChild(movTitulo);

        const lista = document.createElement("ol");
        lista.className = "essay-moves";
        for (const mov of d.movimentos) {
          const li = document.createElement("li");
          const nome = document.createElement("strong");
          nome.textContent = mov.nome;
          const txt = document.createElement("span");
          txt.textContent = ` — ${mov.texto}`;
          li.appendChild(nome);
          li.appendChild(txt);
          lista.appendChild(li);
        }
        card.appendChild(lista);
      }

      dom.essaySkeleton.appendChild(card);
    }
  }

  /* Troca a citação de uma casa por outra do mesmo eixo e mesma função. */
  function swapEssaySlot(key, arch) {
    const atual = arch.slots[key];
    const pool = state.allQuotes.filter((q) => q.eixo === arch.eixo && q.id !== (atual && atual.id));
    if (!pool.length) return;
    state.essay.swaps = state.essay.swaps || {};
    const usados = new Set(Object.values(arch.slots).filter(Boolean).map((q) => q.id));
    const fit = {
      intro: (q) => slotFit(q).intro,
      tese: (q) => slotFit(q).tese,
      d1: (q) => slotFit(q).desenvolvimento,
      d2: (q) => slotFit(q).desenvolvimento,
      contra: (q) => slotFit(q).contra,
      conc: (q) => slotFit(q).conclusao,
    }[key];
    const candidatas = pool.filter((q) => !usados.has(q.id) && fit(q));
    if (!candidatas.length) {
      showToast("Não há outra citação com essa função neste eixo.");
      return;
    }
    state.essay.swaps[key] = candidatas[0].id;
    renderEssayPanel();
  }

  function renderEssayFccChecklist() {
    dom.essayFccList.textContent = "";
    for (const item of FCC_ESPELLHO) {
      const li = document.createElement("li");
      const label = document.createElement("label");
      const check = document.createElement("input");
      check.type = "checkbox";
      check.className = "essay-fcc-check";
      const texto = document.createElement("span");
      texto.className = "essay-fcc-text";
      const nome = document.createElement("strong");
      nome.textContent = item.criterio;
      const peso = document.createElement("span");
      peso.className = "essay-fcc-peso";
      peso.textContent = ` ${item.pontos.toFixed(2)}`;
      const dica = document.createElement("em");
      dica.className = "essay-fcc-dica";
      dica.textContent = item.dica;
      texto.appendChild(nome);
      texto.appendChild(peso);
      texto.appendChild(document.createElement("br"));
      texto.appendChild(dica);
      label.appendChild(check);
      label.appendChild(texto);
      li.appendChild(label);
      dom.essayFccList.appendChild(li);
    }
  }

  function updateEssayLength() {
    const n = parseInt(dom.essayLines.value, 10);
    const r = checkEssayLength(n);
    dom.essayLengthStatus.textContent = n ? r.texto : `Faixa da FCC: ${FCC_LIMITES.min} a ${FCC_LIMITES.max} linhas.`;
    dom.essayLengthStatus.className = `essay-length-status is-${n ? r.status : "neutral"}`;
  }

  function buildEssayaArchForUi() {
    const ancoras = essayAnchors();
    const arch = buildEssayArchitecture({
      tema: state.essay.tema,
      eixoFiltro: state.essay.eixo,
      ancoras,
    });
    // Swap manual: substitui a escolha automática da casa, se houver.
    if (state.essay.swaps) {
      for (const [key, id] of Object.entries(state.essay.swaps)) {
        const q = state.allQuotes.find((x) => x.id === id);
        if (q) arch.slots[key] = q;
      }
    }
    if (state.essay.routeArg && state.essay.routeArg.includes("|")) {
      const [focal, secundario] = state.essay.routeArg.split("|");
      const rota = buildEssayArchitecture({
        tema: state.essay.tema,
        eixoFiltro: state.essay.eixo,
        ancoras,
        forcarSecundario: secundario,
      });
      Object.assign(arch, rota);
    }
    return arch;
  }

  /* Passo 1 dentro de "Escrever": escolher o repertório sem sair da tela.
     Antes a seleção vivia noutro lugar (um drawer no topo), o que fazia o
     usuário achar que o fluxo terminava na Mesa. Agora a escolha, o
     esqueleto e a conferência estão na mesma aba, em ordem. */

  function essayPickPool() {
    const eixo = state.essay.pickEixo || "";
    return state.allQuotes.filter((q) => !eixo || q.eixo === eixo);
  }

  function renderEssayPickEixo() {
    const eixos = [...new Set(state.allQuotes.map((q) => q.eixo))].sort((a, b) => a.localeCompare(b, "pt-BR"));
    const atual = state.essay.pickEixo || "";
    dom.essayPickEixo.textContent = "";
    const todos = document.createElement("option");
    todos.value = "";
    todos.textContent = "Todos os eixos";
    dom.essayPickEixo.appendChild(todos);
    for (const eixo of eixos) {
      const opt = document.createElement("option");
      opt.value = eixo;
      opt.textContent = eixo;
      opt.selected = eixo === atual;
      dom.essayPickEixo.appendChild(opt);
    }
    dom.essayPickEixo.value = atual;
  }

  function renderEssayPickList() {
    dom.essayPickList.textContent = "";
    const naMesa = new Set(Object.values(state.mesa.slots).filter(Boolean));
    const pool = essayPickPool();

    if (!pool.length) {
      const vazio = document.createElement("p");
      vazio.className = "essay-pick-empty";
      vazio.textContent = "Nenhuma citação neste eixo.";
      dom.essayPickList.appendChild(vazio);
      return;
    }

    for (const q of pool) {
      const item = document.createElement("div");
      item.className = `essay-pick-item${naMesa.has(q.id) ? " is-picked" : ""}`;
      item.setAttribute("role", "listitem");

      const texto = document.createElement("div");
      texto.className = "essay-pick-text";

      const cit = document.createElement("p");
      cit.className = "essay-pick-quote";
      cit.textContent = `“${q.citacao}”`;
      texto.appendChild(cit);

      const meta = document.createElement("p");
      meta.className = "essay-pick-meta";
      meta.textContent = `${q.id} · ${q.autor} · ${q.conceito_chave || q.tema_principal}`;
      texto.appendChild(meta);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `btn btn-sm ${naMesa.has(q.id) ? "btn-ghost" : "btn-secondary"}`;
      btn.textContent = naMesa.has(q.id) ? "Remover" : "+ Mesa";
      btn.setAttribute("aria-pressed", String(naMesa.has(q.id)));
      btn.addEventListener("click", () => {
        toggleMesaQuote(q);
        renderEssayPanel();
      });

      item.appendChild(texto);
      item.appendChild(btn);
      dom.essayPickList.appendChild(item);
    }
  }

  function renderEssayMesaSlots() {
    dom.essayMesaSlots.textContent = "";
    const preenchidos = MESA_SLOTS.filter((sl) => state.mesa.slots[sl.key]).length;
    dom.essayMesaCount.textContent = `${preenchidos}/4`;

    for (const slot of MESA_SLOTS) {
      const id = state.mesa.slots[slot.key];
      const q = id ? state.allQuotes.find((x) => x.id === id) : null;
      const card = document.createElement("div");
      card.className = `essay-mesa-slot${q ? "" : " is-empty"}`;

      const head = document.createElement("div");
      head.className = "essay-mesa-slot-head";
      const titulo = document.createElement("strong");
      titulo.textContent = slot.label;
      head.appendChild(titulo);
      if (q) {
        const remover = document.createElement("button");
        remover.type = "button";
        remover.className = "btn-link";
        remover.textContent = "Remover";
        remover.addEventListener("click", () => {
          state.mesa.slots[slot.key] = null;
          saveMesa();
          updateMesaBadge();
          renderEssayPanel();
        });
        head.appendChild(remover);
      }
      card.appendChild(head);

      const corpo = document.createElement("p");
      corpo.className = q ? "essay-mesa-slot-quote" : "essay-mesa-slot-hint";
      corpo.textContent = q ? `“${q.citacao}”` : slot.hint;
      card.appendChild(corpo);

      if (q) {
        const autor = document.createElement("p");
        autor.className = "essay-mesa-slot-meta";
        autor.textContent = `${q.id} · ${q.autor}`;
        card.appendChild(autor);
      }

      dom.essayMesaSlots.appendChild(card);
    }
  }

  function renderEssayPanel() {
    if (!dom.essaySkeleton) return;
    /* Se o usuário nunca escolheu eixo mas já selecionou citações na Mesa,
       assume o eixo delas — evita que o seletor mostre "Todos" enquanto o
       esqueleto trabalha num eixo só. */
    if (!state.essay.eixo) {
      const daMesa = essayAnchors();
      if (daMesa.length) state.essay.eixo = daMesa[0].eixo;
    }
    renderEssayEixoOptions();
    renderEssayAnchorOptions();
    renderEssayPickEixo();
    renderEssayPickList();
    renderEssayMesaSlots();

    const routesActive = state.essay.modo === "routes";
    dom.btnEssayModeSlots.classList.toggle("active", !routesActive);
    dom.btnEssayModeSlots.setAttribute("aria-pressed", String(!routesActive));
    dom.btnEssayModeRoutes.classList.toggle("active", routesActive);
    dom.btnEssayModeRoutes.setAttribute("aria-pressed", String(routesActive));

    renderEssayRoutes();

    const arch = buildEssayaArchForUi();
    renderEssayAlerts(arch);
    renderEssaySkeleton(arch);
    renderEssayFccChecklist();
    updateEssayLength();
    state.essay._arch = arch;
  }

  /**
   * Quando a busca não devolve nada, a pergunta real da pessoa é "esse termo
   * existe no acervo?". O app responde com os eixos em que ele aparece e um
   * botão que refaz a busca sem os filtros — em vez de só dizer "nada".
   */
  function renderEmptyState() {
    const queryNorm = normalizeText(state.search.trim());
    const temBusca = queryNorm.length > 0;
    const temFiltro = Boolean(
      state.eixo || state.uso || state.tipo || state.arg || state.tom || state.autor ||
      state.verificacao || state.tipoCitacao || state.extraTag || state.onlyFavorites
    );

    dom.emptySuggestions.hidden = true;
    dom.emptySuggestionsList.textContent = "";
    dom.btnEmptySearchAll.hidden = true;

    if (temBusca) {
      dom.emptyStateMsg.textContent = `Nenhuma citação combina com “${state.search.trim()}”${
        temFiltro ? " dentro dos filtros ativos." : "."
      }`;
    } else {
      dom.emptyStateMsg.textContent = "Nenhuma citação corresponde aos filtros atuais.";
    }

    if (!temBusca) return;

    /* Onde o termo existe, ignorando filtros: é a informação que falta. */
    const termos = queryNorm.split(/\s+/).filter(Boolean);
    const porEixo = new Map();
    for (const q of state.allQuotes) {
      if (!termos.every((t) => q._searchBlob.includes(t))) continue;
      porEixo.set(q.eixo, (porEixo.get(q.eixo) || 0) + 1);
    }
    if (porEixo.size === 0) return;

    /* Sem filtros, o botão de limpar já resolve: as pistas seriam repetidas. */
    if (temFiltro) {
      dom.btnEmptySearchAll.hidden = false;
      dom.emptySuggestions.hidden = false;
      const eixos = [...porEixo.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
      for (const [eixo, total] of eixos) {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "empty-suggestion-chip";
        chip.textContent = `${eixo} (${total})`;
        chip.title = `Remover os filtros e buscar em ${eixo}`;
        const termo = dom.searchInput.value.trim();
        chip.addEventListener("click", () => {
          /* clearAllFilters zera a busca; devolvemos o termo depois, senão o
             chip levaria a um eixo sem o termo que a pessoa digitou. */
          clearAllFilters();
          state.search = termo;
          dom.searchInput.value = termo;
          dom.btnClearSearch.hidden = !termo;
          state.eixo = eixo;
          applyFilters();
        });
        dom.emptySuggestionsList.appendChild(chip);
      }
    }
  }

  function renderResults() {
    const list = state.filteredQuotes;
    const isEmpty = list.length === 0 && state.allQuotes.length > 0;
    dom.emptyState.hidden = !isEmpty;

    if (isEmpty) {
      renderEmptyState();
      dom.cardsGrid.hidden = true;
      dom.tableWrapper.hidden = true;
      dom.statsView.hidden = true;
      dom.essayView.hidden = true;
      dom.aprenderView.hidden = true;
      return;
    }

    if (state.view === "stats") {
      dom.cardsGrid.hidden = true;
      dom.tableWrapper.hidden = true;
      dom.essayView.hidden = true;
      dom.aprenderView.hidden = true;
      dom.statsView.hidden = false;
      renderStats();
      return;
    }

    if (state.view === "essay") {
      dom.cardsGrid.hidden = true;
      dom.tableWrapper.hidden = true;
      dom.statsView.hidden = true;
      dom.aprenderView.hidden = true;
      dom.essayView.hidden = false;
      renderEssayPanel();
      return;
    }

    if (state.view === "aprender") {
      dom.cardsGrid.hidden = true;
      dom.tableWrapper.hidden = true;
      dom.statsView.hidden = true;
      dom.essayView.hidden = true;
      dom.aprenderView.hidden = false;
      renderAprenderView();
      return;
    }

    dom.statsView.hidden = true;
    dom.essayView.hidden = true;
    dom.aprenderView.hidden = true;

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

  /**
   * Bloco "Interpretação" do cartão: leitura, mecanismo, amarração e frases
   * de encaixe. Colapsado por padrão — quem quer só a citação não é obrigado
   * a ler; quem quer argumentar abre ali mesmo, sem sair do acervo.
   */
  function createInterpretacao(rep, q) {
    const box = document.createElement("details");
    box.className = "card-interp";

    const resumo = document.createElement("summary");
    resumo.className = "card-interp-summary";
    resumo.textContent = "Interpretação — como transformar em argumento";
    box.appendChild(resumo);

    const corpo = document.createElement("div");
    corpo.className = "card-interp-body";

    const secao = (titulo, texto) => {
      const bloco = document.createElement("div");
      bloco.className = "card-interp-secao";
      const h = document.createElement("p");
      h.className = "card-interp-titulo";
      h.textContent = titulo;
      const p = document.createElement("p");
      p.className = "card-interp-texto";
      p.textContent = texto;
      bloco.appendChild(h);
      bloco.appendChild(p);
      corpo.appendChild(bloco);
    };

    secao("O que ela diz", rep.leitura);
    secao("Que mecanismo ela revela", rep.mecanismo);
    secao("Como amarrar ao seu recorte", rep.amarrar);

    const encaixeTitulo = document.createElement("p");
    encaixeTitulo.className = "card-interp-titulo";
    encaixeTitulo.textContent = "Frases de encaixe (moldes com [tema])";
    corpo.appendChild(encaixeTitulo);

    for (const [rotulo, texto] of [
      ["Abertura de parágrafo", rep.abertura],
      ["Fechamento de parágrafo", rep.fechamento],
    ]) {
      const linha = document.createElement("div");
      linha.className = "card-interp-molde";
      const p = document.createElement("p");
      p.className = "card-interp-molde-texto";
      p.textContent = texto;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-secondary btn-sm";
      btn.textContent = `Copiar ${rotulo.toLowerCase()}`;
      btn.addEventListener("click", () => copyToClipboard(texto, btn, `${rotulo} copiada.`));
      linha.appendChild(p);
      linha.appendChild(btn);
      corpo.appendChild(linha);
    }

    if (Array.isArray(rep.recortes) && rep.recortes.length) {
      const rt = document.createElement("p");
      rt.className = "card-interp-titulo";
      rt.textContent = "Funciona bem com estes recortes";
      corpo.appendChild(rt);
      const ul = document.createElement("ul");
      ul.className = "card-interp-recortes";
      for (const r of rep.recortes) {
        const li = document.createElement("li");
        li.textContent = r;
        ul.appendChild(li);
      }
      corpo.appendChild(ul);
    }

    const aviso = document.createElement("p");
    aviso.className = "card-interp-aviso";
    aviso.textContent =
      "Isto é matéria-prima de argumentação, não redação pronta: escreva com suas palavras. A banca zera texto copiado de modelo e desconta quem apenas acumula citações.";
    corpo.appendChild(aviso);

    box.appendChild(corpo);
    box.dataset.quoteId = q.id;
    return box;
  }

  /**
   * A lista mostra os eixos como capítulos quando — e somente quando — a
   * ordem escolhida é a de eixo. Agrupar em ordem alfabética de autor ou por
   * pendência de revisão seria rótulo mentindo sobre a ordem: a pessoa pediu
   * uma sequência e receberia outra, fatiada.
   */
  function cardsAgrupadosPorEixo() {
    if (state.view !== "cards") return false;
    if (state.tableSort.col) return false;
    return state.sortOrder === "default";
  }

  function renderCards(list) {
    dom.cardsGrid.textContent = "";
    const frag = document.createDocumentFragment();

    const agrupar = cardsAgrupadosPorEixo();
    dom.cardsGrid.classList.toggle("is-agrupado", agrupar);

    let secaoAtual = null;
    let eixoAtual = "";

    for (const q of list) {
      if (agrupar && q.eixo !== eixoAtual) {
        eixoAtual = q.eixo;
        secaoAtual = createEixoSection(eixoAtual, list);
        frag.appendChild(secaoAtual);
      }

      const card = createQuoteCard(q);
      /* Dentro da seção, o cabeçalho fica preso só enquanto o eixo dura. */
      (secaoAtual || frag).appendChild(card);
    }

    dom.cardsGrid.appendChild(frag);
  }

  /**
   * Cabeçalho de capítulo do eixo: nome, quantas citações existem e o atalho
   * para isolar o eixo. É sticky, então enquanto se rola, o eixo em que se
   * está continua à vista — sem precisar voltar ao topo para se orientar.
   */
  function createEixoSection(eixo, list) {
    const total = list.filter((q) => q.eixo === eixo).length;

    const secao = document.createElement("section");
    secao.className = "eixo-section";
    secao.setAttribute("aria-label", `Eixo ${eixo}`);

    const cabecalho = document.createElement("div");
    cabecalho.className = "eixo-section-head";

    const titulo = document.createElement("h2");
    titulo.className = "eixo-section-title";
    titulo.textContent = eixo;

    const contagem = document.createElement("span");
    contagem.className = "eixo-section-count";
    contagem.textContent = total === 1 ? "1 citação" : `${total} citações`;

    cabecalho.appendChild(titulo);
    cabecalho.appendChild(contagem);

    /* Com um eixo já filtrado, "ver só este eixo" não teria efeito. */
    if (!state.eixo) {
      const isolar = document.createElement("button");
      isolar.type = "button";
      isolar.className = "btn-link eixo-section-isolar";
      isolar.textContent = "Ver só este eixo";
      isolar.addEventListener("click", () => {
        state.eixo = eixo;
        applyFilters();
        dom.cardsGrid.focus();
      });
      cabecalho.appendChild(isolar);
    }

    secao.appendChild(cabecalho);
    return secao;
  }

  function createQuoteCard(q) {
    {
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

        /* Interpretação: o que a citação afirma, que mecanismo revela e como
           amarrá-la ao recorte. Só aparece nas citações que têm o banco em
           repertorios.js — e o próprio bloco diz que é matéria-prima, não
           redação pronta. */
        const rep = window.Repertorios ? window.Repertorios.de(q.id) : null;
        if (rep) card.appendChild(createInterpretacao(rep, q));
      }

      card.appendChild(createTagsElement(q.tags, true, hiddenBySimulado));
      return card;
    }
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

  /* Briefing de escrita: o que "Copiar Projeto" deveria entregar.
     Um bloco de citações não ajuda a escrever. Este documento diz, em cada
     parágrafo, o que fazer com o repertório: os movimentos do parágrafo, o
     conectivo de abertura, a frase de encaixe e a pergunta que o parágrafo
     precisa responder. É instrução de escrita, não texto pronto — a FCC zera
     redação copiada de modelo, então nada aqui pode ser colado como redação. */
  function formatMesaBriefing() {
    const tema = (dom.mesaThemeInput && dom.mesaThemeInput.value.trim()) || state.mesa.theme || "";
    const citadas = getMesaQuotes().filter((x) => x.quote);

    const linhas = [];
    linhas.push("# Briefing de redação");
    linhas.push("");
    linhas.push(`**Recorte temático:** ${tema || "[defina o recorte antes de escrever]"}`);
    linhas.push("**Banca:** FCC — texto dissertativo-argumentativo, 20 a 30 linhas, nota 0 a 10 (mínimo 6,00).");
    linhas.push("**Tema vale 7,00 dos 10 pontos**; coesão vale 1,60 e morfossintaxe, 0,60.");
    linhas.push("");
    linhas.push("> Este briefing é um roteiro de escrita, não uma redação. A FCC dá nota zero a texto copiado de modelo pronto e corta ponto do texto que se detém na citação de autores. Escreva com suas palavras.");
    linhas.push("");

    if (!citadas.length) {
      linhas.push("_Nenhuma citação na Mesa. Escolha de 2 a 3 citações do mesmo eixo antes de começar._");
      return linhas.join("\n");
    }

    const eixos = new Set(citadas.map((x) => x.quote.eixo));

    linhas.push("## Mapa do texto");
    linhas.push("");
    linhas.push("| Parágrafo | Linhas | O que precisa acontecer |");
    linhas.push("| :--- | :--- | :--- |");
    linhas.push("| Introdução | 5 a 7 | Contextualize, apresente o recorte e feche com a tese |");
    linhas.push("| Desenvolvimento 1 | 8 a 10 | Primeiro argumento, explicado — não apenas citado |");
    linhas.push("| Desenvolvimento 2 | 8 a 10 | Segundo argumento, de natureza diferente do primeiro |");
    linhas.push("| Conclusão | 5 a 7 | Retome a tese e feche ligando a síntese aos argumentos |");
    linhas.push("");

    if (eixos.size > 1) {
      linhas.push(`> **Atenção:** a Mesa mistura ${eixos.size} eixos (${[...eixos].join(", ")}). Se o recorte não cobrir os dois, a banca pode ler como abordagem parcial do tema.`);
      linhas.push("");
    }

    const porKey = {};
    for (const { slot, quote } of getMesaQuotes()) if (quote) porKey[slot.key] = quote;

    const ROTEIRO = {
      intro: {
        movimentos: ["Contextualização", "Apresentação do tema", "Tese"],
        conectivoIntro: "",
        pergunta: "Que problema este texto vai discutir, e qual é a sua posição sobre ele?",
      },
      d1: {
        movimentos: ["Tópico frasal", "Repertório", "Análise", "Fechamento"],
        conectivoIntro: "Primeiramente,",
        pergunta: "Qual é o primeiro argumento, e como a citação acima o sustenta?",
      },
      d2: {
        movimentos: ["Tópico frasal", "Repertório", "Análise", "Fechamento"],
        conectivoIntro: "Além disso,",
        pergunta: "Qual é o segundo argumento, e por que ele NÃO repete o primeiro?",
      },
      conc: {
        movimentos: ["Retomada da tese", "Proposta: agente", "Proposta: ação e meio", "Proposta: finalidade", "Detalhamento"],
        conectivoIntro: "Diante disso,",
        pergunta: "Quem faz o quê, como, para quê — e qual detalhe concreto de execução?",
      },
    };

    const ordem = ["intro", "d1", "d2", "conc"];
    for (const key of ordem) {
      const slot = MESA_SLOTS.find((s) => s.key === key);
      const quote = porKey[key];
      const roteiro = ROTEIRO[key];
      linhas.push(`## ${slot.label}`);
      linhas.push("");

      if (!quote) {
        linhas.push(`_Vaga. ${roteiro.pergunta}_`);
        linhas.push("");
        continue;
      }

      if (roteiro.conectivoIntro) {
        linhas.push(`**Conectivo de abertura:** ${roteiro.conectivoIntro}`);
        linhas.push("");
      }
      linhas.push(`**Movimentos do parágrafo:** ${roteiro.movimentos.join(" → ")}`);
      linhas.push("");
      linhas.push(`**Pergunta que o parágrafo responde:** ${roteiro.pergunta}`);
      linhas.push("");
      linhas.push(`**Repertório (${quote.id} · ${quote.eixo}):** ${formatEssayQuote(quote)}`);
      linhas.push("");
      linhas.push(`**Conceito-chave:** ${quote.conceito_chave || quote.tema_principal}`);
      linhas.push("");
      linhas.push(`**Como usar:** ${quote.como_usar}`);
      linhas.push("");
      const abnt = formatAbntReference(quote);
      if (abnt) {
        linhas.push(`**Referência (ABNT):** ${abnt}`);
        linhas.push("");
      }
    }

    linhas.push("## Conferência antes de passar a limpo");
    linhas.push("");
    linhas.push("- [ ] O recorte do tema aparece na tese, em uma frase? (2,00)");
    linhas.push("- [ ] Interpretei o repertório, em vez de apenas citá-lo? (2,00)");
    linhas.push("- [ ] Cada parágrafo avança a partir do anterior? (3,00)");
    linhas.push("- [ ] Variei os conectivos, sem repetir o mesmo em parágrafos seguidos? (1,60)");
    linhas.push("- [ ] O texto tem entre 20 e 30 linhas? (fora disso há perda de pontos)");
    linhas.push("- [ ] A conclusão propõe algo ligado ao que foi argumentado, com um detalhe concreto?");
    linhas.push("");
    linhas.push("---");
    linhas.push("");
    linhas.push("Quer sugestões para cada parágrafo? Abra a aba **Modo Redação**, que monta o esqueleto completo com o papel de cada parágrafo e as alternativas de repertório.");

    return linhas.join("\n");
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
    if (dom.challengeBar) dom.challengeBar.classList.toggle("is-discreto", Boolean(state.challenge.discreto));
    if (dom.btnToggleClock) {
      dom.btnToggleClock.setAttribute("aria-pressed", String(Boolean(state.challenge.discreto)));
      dom.btnToggleClock.textContent = state.challenge.discreto ? "◉" : "◌";
      dom.btnToggleClock.title = state.challenge.discreto
        ? "Modo discreto ativo: o relógio segue correndo e avisa no fim."
        : "Modo discreto: esconde a contagem, que segue correndo. O relógio apita no fim.";
    }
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
      ["essay", dom.btnViewEssay],
      ["aprender", dom.btnViewAprender],
    ];
    for (const [name, btn] of views) {
      if (!btn) continue;
      const isActive = view === name;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
      btn.setAttribute("aria-selected", String(isActive));
      btn.tabIndex = isActive ? 0 : -1;
    }
    applyFilters();
    // Ao trocar de visão, mantém o foco no painel de resultados
    if (view === "stats") dom.statsView.focus();
    else if (view === "essay") dom.essayView.focus();
    else if (view === "aprender") dom.aprenderView.focus();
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
      const abrir = dom.controlsPanel.hidden;
      dom.controlsPanel.hidden = !abrir;
      dom.btnToggleFilters.setAttribute("aria-expanded", String(abrir));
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
    dom.btnEmptySearchAll.addEventListener("click", () => {
      const termo = dom.searchInput.value.trim();
      clearAllFilters();
      state.search = termo;
      dom.searchInput.value = termo;
      dom.btnClearSearch.hidden = !termo;
      applyFilters();
    });
    dom.btnCopyFilterLink.addEventListener("click", () => {
      copyToClipboard(window.location.href, null, "Link com os filtros atuais copiado!");
    });

    /* Imprimir: a folha sai com cabeçalho (visão, contagem, filtros, data) e
       com a lista tal como está filtrada. Fora das visões de lista, o botão
       volta para Cartões antes de imprimir — ele promete uma lista. */
    dom.btnPrintList.addEventListener("click", () => {
      if (state.view !== "cards" && state.view !== "table") setView("cards");
      updatePrintHeader();
      if (typeof window.print === "function") window.print();
    });
    window.addEventListener("beforeprint", updatePrintHeader);

    /* Menu "mais ações": fecha ao escolher um item, ao clicar fora e com Esc.
       Os botões secundários moram aqui para o cabeçalho caber em uma linha. */
    const fecharHeaderMore = () => {
      if (dom.headerMorePanel.hidden) return;
      dom.headerMorePanel.hidden = true;
      dom.btnHeaderMore.setAttribute("aria-expanded", "false");
    };
    const alternarHeaderMore = () => {
      const abrir = dom.headerMorePanel.hidden;
      dom.headerMorePanel.hidden = !abrir;
      dom.btnHeaderMore.setAttribute("aria-expanded", String(abrir));
    };
    dom.btnHeaderMore.addEventListener("click", (e) => {
      e.stopPropagation();
      alternarHeaderMore();
    });
    dom.headerMorePanel.addEventListener("click", (e) => {
      if (e.target.closest("button, a")) fecharHeaderMore();
    });
    document.addEventListener("click", (e) => {
      if (dom.headerMorePanel.hidden) return;
      if (e.target.closest("#headerMorePanel, #btnHeaderMore")) return;
      fecharHeaderMore();
    });
    /* Fase de captura: o atalho global de Escape (que fecha modais e devolve
       o foco ao grid) está registrado em bubble no document. Um menu aberto é
       o alvo mais próximo, então ele precisa responder antes e marcar o evento
       como tratado — senão o Escape fecha um modal invisível e move o foco. */
    document.addEventListener(
      "keydown",
      (e) => {
        if (e.key !== "Escape" || dom.headerMorePanel.hidden) return;
        fecharHeaderMore();
        dom.btnHeaderMore.focus();
        e.preventDefault();
      },
      true
    );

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
    dom.btnViewEssay.addEventListener("click", () => setView("essay"));
    /* Aba Aprender */
    dom.btnViewAprender.addEventListener("click", () => setView("aprender"));
    for (const [tab, secao] of [
      [dom.tabLicoes, "licoes"],
      [dom.tabLaboratorio, "laboratorio"],
      [dom.tabTemas, "temas"],
      [dom.tabRevisao, "revisao"],
      [dom.tabProposta, "proposta"],
      [dom.tabDecisao, "decisao"],
    ]) {
      if (!tab) continue;
      tab.addEventListener("click", () => {
        state.aprender.secao = secao;
        saveAprender();
        renderAprenderView();
      });
    }

    /* Revisão da redação escrita */
    if (dom.revisaoTexto) {
      dom.revisaoTexto.addEventListener("input", (e) => {
        state.revisao.texto = e.target.value;
        saveRevisao();
        atualizarContadorRevisao();
      });
    }
    if (dom.btnRevisar) {
      dom.btnRevisar.addEventListener("click", () => {
        state.revisao.texto = dom.revisaoTexto ? dom.revisaoTexto.value : state.revisao.texto;
        saveRevisao();
        atualizarContadorRevisao();
        renderRevisao();
        if (!state.revisao.texto.trim()) {
          showToast("Cole a redação para revisar.");
          return;
        }
        const R = window.Revisao;
        const rel = R ? R.analisar(state.revisao.texto) : null;
        const problemas = rel ? rel.itens.filter((i) => i.tipo === "erro" || i.tipo === "aviso").length : 0;
        showToast(
          problemas
            ? `Revisão pronta: ${problemas} ponto(s) para conferir.`
            : "Revisão pronta: nenhum problema objetivo encontrado."
        );
        if (dom.revisaoResultado && typeof dom.revisaoResultado.scrollIntoView === "function") {
          dom.revisaoResultado.scrollIntoView({ block: "nearest", behavior: "smooth" });
        }
      });
    }
    if (dom.btnRevisaoLimpar) {
      dom.btnRevisaoLimpar.addEventListener("click", () => {
        state.revisao.texto = "";
        saveRevisao();
        if (dom.revisaoTexto) dom.revisaoTexto.value = "";
        if (dom.revisaoResultado) {
          dom.revisaoResultado.hidden = true;
          dom.revisaoItens.textContent = "";
          dom.revisaoKpis.textContent = "";
        }
        atualizarContadorRevisao();
        showToast("Revisão limpa.");
      });
    }
    dom.labModelo.addEventListener("change", (e) => {
      state.lab.modelo = e.target.value;
      state.lab.slots = {};
      saveLab();
      renderLab();
    });
    dom.btnLabExemplo.addEventListener("click", () => {
      const L = window.Licoes;
      const modelo = L.MODELOS[state.lab.modelo];
      state.lab.slots = {};
      for (const slot of modelo.slots) state.lab.slots[slot.key] = slot.exemplo || "";
      saveLab();
      renderLab();
      showToast("Exemplo preenchido. Agora reescreva com suas palavras.");
    });
    dom.btnLabLimpar.addEventListener("click", () => {
      state.lab.slots = {};
      saveLab();
      renderLab();
      showToast("Laboratório limpo.");
    });
    dom.btnLabCopiar.addEventListener("click", () => {
      const L = window.Licoes;
      const modelo = L.MODELOS[state.lab.modelo];
      const texto = modelo.slots.map((sl) => (state.lab.slots[sl.key] || "").trim()).filter(Boolean).join(" ");
      if (!texto) {
        showToast("Preencha o parágrafo antes de copiar.");
        return;
      }
      copyToClipboard(texto, null, "Parágrafo copiado!");
    });

    /* Roteiro "Antes de escrever" */
    if (dom.decisaoPrompt) {
      dom.decisaoPrompt.addEventListener("change", (e) => {
        state.decisao = {
          ...state.decisao,
          promptId: e.target.value,
          passo: 1,
          escolhas: {},
          tema: "",
          mecanismos: [],
          tese: "",
          teseFinal: "",
        };
        saveDecisao();
        renderDecisaoView();
      });
    }

    /* Proposta de intervenção */
    if (dom.propostaTexto) {
      dom.propostaTexto.addEventListener("input", (e) => {
        state.proposta.texto = e.target.value;
        saveProposta();
        atualizarContadorProposta();
      });
    }
    if (dom.btnVerificarProposta) {
      dom.btnVerificarProposta.addEventListener("click", () => {
        state.proposta.texto = dom.propostaTexto ? dom.propostaTexto.value : state.proposta.texto;
        saveProposta();
        atualizarContadorProposta();
        renderProposta();
        const P = window.Proposta;
        const rel = P ? P.analisar(state.proposta.texto) : null;
        if (!rel || rel.vazio) {
          showToast("Escreva a proposta para verificar.");
          return;
        }
        showToast(
          rel.faltando === 0
            ? "Os cinco elementos estão presentes. Agora confira se a proposta é viável."
            : `Faltam ${rel.faltando} elemento(s): ${rel.elementos.filter((e) => !e.achado).map((e) => e.label).join(", ")}.`
        );
      });
    }
    if (dom.btnPropostaExemplo) {
      dom.btnPropostaExemplo.addEventListener("click", () => {
        state.proposta.texto = EXEMPLO_PROPOSTA;
        saveProposta();
        if (dom.propostaTexto) dom.propostaTexto.value = EXEMPLO_PROPOSTA;
        atualizarContadorProposta();
        renderProposta();
        showToast("Exemplo de proposta completa. Agora adapte ao seu tema — o texto precisa ser seu.");
      });
    }
    if (dom.btnPropostaLimpar) {
      dom.btnPropostaLimpar.addEventListener("click", () => {
        state.proposta.texto = "";
        saveProposta();
        if (dom.propostaTexto) dom.propostaTexto.value = "";
        if (dom.propostaResultado) dom.propostaResultado.hidden = true;
        atualizarContadorProposta();
        showToast("Proposta limpa.");
      });
    }

    /* Passo 1 da aba Escrever */
    dom.essayPickEixo.addEventListener("change", (e) => {
      state.essay.pickEixo = e.target.value;
      renderEssayPanel();
    });
    dom.btnEssayClearMesa.addEventListener("click", () => {
      for (const slot of MESA_SLOTS) state.mesa.slots[slot.key] = null;
      saveMesa();
      updateMesaBadge();
      renderEssayPanel();
      showToast("Mesa limpa.");
    });

    /* Ponte Mesa → Modo Redação: o fluxo não termina no botão de copiar. */
    dom.btnMesaToEssay.addEventListener("click", () => {
      const tema = (dom.mesaThemeInput.value || "").trim();
      if (tema) state.essay.tema = tema;
      const daMesa = essayAnchors();
      if (daMesa.length && !state.essay.eixo) state.essay.eixo = daMesa[0].eixo;
      if (daMesa.length) state.essay.modo = "slots";
      state.essay.swaps = {};
      state.essay.routeArg = "";
      closeModal(dom.mesaDrawer);
      setView("essay");
      dom.essayTheme.value = state.essay.tema;
      renderEssayPanel();
      showToast("Esqueleto montado a partir das citações da Mesa.");
    });

    /* Modo Redação */
    dom.essayTheme.addEventListener("input", (e) => {
      state.essay.tema = e.target.value;
      renderEssayPanel();
    });
    dom.essayEixo.addEventListener("change", (e) => {
      state.essay.eixo = e.target.value;
      state.essay.anchorId = "";
      state.essay.swaps = {};
      state.essay.routeArg = "";
      renderEssayPanel();
    });
    dom.essayAnchor.addEventListener("change", (e) => {
      state.essay.anchorId = e.target.value;
      state.essay.routeArg = "";
      state.essay.swaps = {};
      if (e.target.value) {
        const q = state.allQuotes.find((x) => x.id === e.target.value);
        if (q && !state.essay.eixo) state.essay.eixo = q.eixo;
        state.essay.modo = "routes";
      }
      renderEssayPanel();
    });
    dom.btnEssayModeSlots.addEventListener("click", () => {
      state.essay.modo = "slots";
      renderEssayPanel();
    });
    dom.btnEssayModeRoutes.addEventListener("click", () => {
      state.essay.modo = "routes";
      renderEssayPanel();
    });
    dom.essayLines.addEventListener("input", updateEssayLength);
    dom.btnEssayReset.addEventListener("click", () => {
      state.essay = { tema: "", eixo: "", anchorId: "", modo: "slots", linhas: "", swaps: {}, routeArg: "" };
      dom.essayTheme.value = "";
      dom.essayLines.value = "";
      updateEssayLength();
      renderEssayPanel();
      showToast("Modo Redação recomeçado.");
    });
    dom.btnEssayCopy.addEventListener("click", () => {
      const arch = state.essay._arch || buildEssayaArchForUi();
      copyToClipboard(formatEssayArchitectureMarkdown(arch), null, "Esqueleto copiado!");
    });
    dom.btnEssayDownload.addEventListener("click", () => {
      const arch = state.essay._arch || buildEssayaArchForUi();
      downloadFile("esqueleto-de-redacao.md", formatEssayArchitectureMarkdown(arch), "text/markdown;charset=utf-8");
      showToast("Arquivo esqueleto-de-redacao.md baixado!");
    });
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
      copyToClipboard(formatMesaBriefing(), null, "Briefing copiado! Ele diz o que escrever em cada parágrafo.");
    });
    dom.btnDownloadMesa.addEventListener("click", () => {
      downloadFile("briefing-de-redacao.md", formatMesaBriefing(), "text/markdown;charset=utf-8");
      showToast("Briefing baixado: roteiro de escrita parágrafo por parágrafo.");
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
    dom.btnToggleClock.addEventListener("click", () => {
      state.challenge.discreto = !state.challenge.discreto;
      updateChallengeClockUi();
      showToast(
        state.challenge.discreto
          ? "Relógio em modo discreto: a contagem segue correndo e avisa no fim."
          : "Relógio visível novamente."
      );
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
      /* Um Escape já tratado (menu fechado, por exemplo) não deve ser
         reaproveitado para limpar a busca e tirar o foco de onde ele está. */
      if (e.defaultPrevented) return;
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

  /**
   * O cabeçalho é sticky e tem duas linhas: sua altura muda com a largura da
   * tela. O cabeçalho de eixo precisa parar logo abaixo dele, então a altura
   * real é medida e publicada como variável CSS — em vez de um número mágico
   * que quebra em outra tela.
   */
  function medirCabecalho() {
    const header = document.querySelector(".site-header");
    if (!header) return;
    const altura = Math.round(header.getBoundingClientRect().height);
    if (altura > 0) document.documentElement.style.setProperty("--header-h", `${altura}px`);
  }

  function observeCabecalho() {
    medirCabecalho();
    window.addEventListener("resize", medirCabecalho);
    if (typeof ResizeObserver === "function") {
      const header = document.querySelector(".site-header");
      if (header) new ResizeObserver(medirCabecalho).observe(header);
    }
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

  /* O init precisa ser idempotente: no navegador o evento dispara uma vez,
     mas em qualquer contexto em que o documento seja reavaliado (testes com
     jsdom, scripts reinjetados) ele pode disparar duas vezes — e aí cada
     listener é registrado em dobro, fazendo toggles ligarem e desligarem no
     mesmo clique. */
  let iniciado = false;

  async function init() {
    if (iniciado) return;
    iniciado = true;
    cacheDom();
    loadPreferences();
    applyUrlParams();
    bindEvents();
    if (dom.revisaoTexto && state.revisao.texto) dom.revisaoTexto.value = state.revisao.texto;
    if (dom.propostaTexto && state.proposta.texto) dom.propostaTexto.value = state.proposta.texto;
    setView(state.view);
    observeCabecalho();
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
    formatMesaBriefing,
      formatMesaBriefing,
      buildEssayArchitecture,
      describeSlot,
      listEssayRoutes,
      essaySlotOrder,
      formatEssayArchitectureMarkdown,
      checkEssayLength,
      relationBetweenArgs,
      pickConectivo,
      FCC_ESPELLHO,
      FCC_LIMITES,
      normalizeText,
      formatTagLabel,
      formatSourceFull,
      dividirParagrafos: (t) => window.Revisao.dividirParagrafos(t),
      analisarRedacao: (t) => window.Revisao.analisar(t),
      temaAtual,
      renderTemaPalco,
    };
  }
  if (typeof window !== "undefined") {
    window.__citacoesTestApi = {
      formatAbntReference,
      formatEssayQuote,
      formatQuoteForCopy,
      formatMesaMarkdown,
    formatMesaBriefing,
      formatMesaBriefing,
      buildEssayArchitecture,
      describeSlot,
      listEssayRoutes,
      essaySlotOrder,
      formatEssayArchitectureMarkdown,
      checkEssayLength,
      relationBetweenArgs,
      pickConectivo,
      FCC_ESPELLHO,
      FCC_LIMITES,
      normalizeText,
      formatTagLabel,
      formatSourceFull,
      dividirParagrafos: (t) => window.Revisao.dividirParagrafos(t),
      analisarRedacao: (t) => window.Revisao.analisar(t),
      temaAtual,
      renderTemaPalco,
    };
  }
})();
