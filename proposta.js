/**
 * Verificador de proposta de intervenção.
 *
 * Existe porque a proposta é o trecho que mais perde ponto por ESQUECIMENTO,
 * não por fraqueza de ideia: o candidato escreve "é preciso conscientizar a
 * população" e não diz quem executa, por qual meio, para quê, nem como
 * executar concretamente. A banca lê a ausência como proposta incompleta.
 *
 * O que este módulo faz: procura no texto as marcas linguísticas de cada um
 * dos cinco elementos (agente, ação, meio, finalidade, detalhamento) e diz
 * quais foram encontrados e quais faltaram. O que ele NÃO faz: julgar se a
 * proposta é boa, viável ou adequada ao problema. Isso exige leitor.
 *
 * Marcas usadas aqui:
 *   - Agente:      sujeito institucional explícito (poder público, ministério,
 *                  conselho, escola, plataforma, "cabe ao", "deve o").
 *   - Ação:        verbo de intervenção no infinitivo ou futuro (ampliar,
 *                  criar, fiscalizar, implementar, destinar...).
 *   - Meio:        instrumento ("por meio de", "mediante", "via", "com base
 *                  em", "a partir de", "através de").
 *   - Finalidade:  "a fim de", "para que", "com o objetivo de", "de modo a".
 *   - Detalhamento: marca de precisão — percentual, prazo, público-alvo,
 *                  periodicidade, recorte territorial, órgão específico.
 */
(function () {
  "use strict";

  const AGENTES = [
    /poder p[úu]blico/i, /\bEstado\b/, /\bUni[ãa]o\b/, /\bmunic[íi]pios?\b/, /\bgovernos?\b/i,
    /minist[ée]rio/i, /secretaria/i, /conselho/i, /congresso/i, /\bSTF\b/, /tribunal/i,
    /defensoria/i, /minist[ée]rio p[úu]blico/i, /escolas?/i, /universidades?/i, /\bSUS\b/,
    /empresas?/i, /plataformas?/i, /\bm[íi]dia\b/i, /imprensa/i, /ONGs?\b/i,
    /organiza[çc][õo]es/i, /sociedade civil/i, /\bfam[íi]lia/i, /\bJusti[çc]a\b/,
    /cabe ao/i, /cabe [àa]/i, /deve o/i, /devem os/i, /[àa]s? (?:autoridades|institui[çc][õo]es)/i,
  ];

  const ACOES = [
    /\b(ampliar|aumentar|reduzir|diminuir|criar|criarem|instituir|implementar|fiscalizar|punir|destinar|investir|capacitar|formar|promover|garantir|assegurar|regulamentar|regulamenta[çr]|expandir|universalizar|fortalecer|integrar|articular|construir|oferecer|estabelecer|incluir|regular|normatizar|treinar|contratar)\b/i,
    /\b(amplia[çc][ãa]o|redu[çc][ãa]o|cria[çc][ãa]o|implementa[çc][ãa]o|fiscaliza[çc][ãa]o|destina[çc][ãa]o|investimento|capacita[çc][ãa]o|regulamenta[çc][ãa]o|oferta|amplia[çc][ãa]o)\b/i,
    /\bdever[áa]|dever[ãa]o|deve ser|devem ser\b/i,
  ];

  const MEIOS = [
    /por meio d[eoa]s?\b/i, /\bmediante\b/i, /\bpor interm[ée]dio\b/i, /\batrav[ée]s d[eoa]s?\b/i,
    /\bvia\b/i, /\bcom base em\b/i, /\ba partir d[eoa]s?\b/i, /\bpor via d[eoa]s?\b/i,
    /\bem parceria com\b/i, /\bpor crit[ée]rios?\b/i, /\bsegundo crit[ée]rios?\b/i,
    /\bde forma\b/i, /\bpor meio de campanhas\b/i,
  ];

  const FINALIDADES = [
    /\ba fim de\b/i, /\bpara que\b/i, /\bcom o objetivo de\b/i, /\bcom a finalidade de\b/i,
    /\bde modo a\b/i, /\bde forma a\b/i, /\bcom vistas a\b/i, /\ba fim de que\b/i,
    /\bobjetivando\b/i, /,\s*para\s+(?:garantir|assegurar|reduzir|ampliar|combater|evitar|prevenir|conter)\b/i,
  ];

  const DETALHAMENTOS = [
    /\b\d{1,3}(?:[.,]\d+)?\s*%/,
    /\b\d+\s*(?:dias|meses|anos|semanas|horas)\b/i,
    /\b(?:prazo|periodicidade|semestral|anual|mensal|trimestral|bimestral)\b/i,
    /\b(?:p[úu]blico-alvo|cidad[ãa]os de baixa renda|jovens|idosos|crian[çc]as|mulheres|popula[çc][ãa]o negra|periferia|zona rural|regi[ãa]o metropolitana)\b/i,
    /\b(?:municipal|estadual|federal|nacional|regional|local)\b/i,
    /\b(?:em escolas|nas escolas|nas empresas|nos postos|nas unidades|nos pres[íi]dios|nas plataformas)\b/i,
    /\b(?:trimestralmente|anualmente|semestralmente|mensalmente)\b/i,
  ];

  const VAGOS = [
    /\bconscientiza(?:r|[çc][ãa]o)\b/i,
    /\bpopula[çc][ãa]o (?:precisa|deve) (?:ser|se)\b/i,
    /\b[ée] preciso que a sociedade\b/i,
    /\bdeve(?:m)? haver mais\b/i,
    /\bmais investimento\b/i,
    /\bcada um (?:deve|precisa|tem que)\b/i,
  ];

  /** Procura um dos padrões e devolve o trecho que casou (ou ""). */
  function achar(padroes, texto) {
    for (const re of padroes) {
      const m = texto.match(re);
      if (m) return m[0];
    }
    return "";
  }

  /**
   * Analisa a proposta contida num texto (geralmente a conclusão).
   * Devolve { elementos: [...], encontrados: n, faltando: n, vago: bool }
   */
  function analisar(texto) {
    const t = String(texto || "").trim();
    if (!t) {
      return {
        vazio: true,
        elementos: [],
        encontrados: 0,
        faltando: 5,
        vago: false,
        linhas: 0,
      };
    }

    const elementos = [
      { chave: "agente", label: "Agente", explica: "quem executa a ação", achado: achar(AGENTES, t) },
      { chave: "acao", label: "Ação", explica: "o que será feito", achado: achar(ACOES, t) },
      { chave: "meio", label: "Meio", explica: "por qual instrumento", achado: achar(MEIOS, t) },
      { chave: "finalidade", label: "Finalidade", explica: "para quê", achado: achar(FINALIDADES, t) },
      { chave: "detalhamento", label: "Detalhamento", explica: "um detalhe concreto de execução", achado: achar(DETALHAMENTOS, t) },
    ];

    const encontrados = elementos.filter((e) => e.achado).length;
    const vago = VAGOS.some((re) => re.test(t));

    return {
      vazio: false,
      elementos,
      encontrados,
      faltando: 5 - encontrados,
      vago,
      linhas: Math.max(1, Math.round((t.match(/\S+/g) || []).length / 10)),
    };
  }

  window.Proposta = { analisar, elementos: () => ["agente", "acao", "meio", "finalidade", "detalhamento"] };
})();
