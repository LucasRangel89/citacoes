/**
 * Revisão: análise objetiva de redação já escrita.
 *
 * Existe porque a maior parte do estudo acontece DEPOIS de escrever. O curso
 * ensina a construir; o laboratório treina o parágrafo; este módulo lê o
 * texto inteiro e devolve o que é objetivamente verificável.
 *
 * O que ele faz (e é honesto sobre isso):
 *   - separa em parágrafos e conta palavras/linhas estimadas;
 *   - confere a estrutura de 4 parágrafos e a faixa de linhas da FCC;
 *   - aponta conectivos repetidos e parágrafos sem conectivo de abertura;
 *   - encontra crase antes de verbo e vírgula entre sujeito e verbo;
 *   - verifica se o texto tem repertório (citação, autor, norma, dado);
 *   - mede o tamanho dos parágrafos e a disparidade entre eles.
 *
 * O que ele NÃO faz: julgar qualidade argumentativa, progressão das ideias,
 * adequação do repertório ao recorte ou originalidade. Isso exige leitor.
 *
 * Reaproveita os checks de licoes.js para não haver duas verdades sobre o
 * que é "conectivo repetido" ou "crase suspeita".
 */
(function () {
  "use strict";

  function checks() {
    return (window.Licoes && window.Licoes.CHECKS) || null;
  }

  function conectivos() {
    return (window.Licoes && window.Licoes.CONECTIVOS) || [];
  }

  /* Frases de encaixe/abertura: conectivo seguido de vírgula ou no início. */
  const ABERTURA_RE =
    /^\s*(além disso|outrossim|ademais|porém|contudo|entretanto|todavia|portanto|logo|assim|diante disso|em síntese|por conseguinte|porque|uma vez que|visto que|dado que|isto é|ou seja|com efeito|a fim de|para que|com o objetivo de|em contrapartida|não apenas|primeiramente|em primeiro lugar|em segundo lugar|por fim|finalmente|nesse sentido|dessa forma|desse modo|em suma|sob essa ótica)\b/i;

  const REPERTORIO_SINAIS = [
    /* citação direta */
    /“[^”]{15,}”/,
    /"[^"]{15,}"/,
    /* atribuição a autor: "segundo X", "para X", "descrita por X", "como afirma X" */
    /\b(segundo|conforme|de acordo com|nas palavras de|como (?:afirma|defende|mostra|observa|argumenta)|como (?:diz|escreve))\s+(?:o |a |os |as )?[A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-záéíóúâêôãõç]+/,
    /\b(?:descrit[ao]|defendid[ao]|formulad[ao]|propost[ao]|mostrad[ao]|observad[ao]|argumentad[ao]|segundo o qual|segundo a qual)\s+por\s+[A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-záéíóúâêôãõç]+(?:[\s-][A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-záéíóúâêôãõç]+)*/,
    /* norma (aceita radicais, não só a palavra exata) */
    /\b(lei|legisla\w*|constitui\w*|estatuto|artigo|art\.|conven\w*|decreto|resolu\w*|emenda|pol[íi]tica nacional)/i,
    /* dado numérico */
    /\b\d{1,3}(\.\d{3})*(,\d+)?\s*%|\b\d+\s*(mil|milhões|milhão|bilhões|bilhão)\b/i,
    /* autores recorrentes no acervo */
    /\b(kant|freire|arendt|foucault|bauman|bourdieu|marx|weber|durkheim|bobbio|habermas|sagan|beauvoir|ribeiro|santos|sen|piaget|krenak|han|zuboff|o.neil|levitsky|faoro|piketty|rawls|sen)\b/i,
  ];

  function limpar(texto) {
    return String(texto || "")
      .replace(/\r\n?/g, "\n")
      .replace(/[ \t]+\n/g, "\n")
      .trim();
  }

  /**
   * Divide o texto em parágrafos. Aceita parágrafo por linha em branco E
   * o caso comum de quem escreve no celular: uma linha por parágrafo, sem
   * linha em branco. Decide pelo que produzir menos parágrafos de 1 linha.
   */
  function dividirParagrafos(texto) {
    const t = limpar(texto);
    if (!t) return [];

    const porLinhaBranca = t
      .split(/\n\s*\n/)
      .map((p) => p.replace(/\s+/g, " ").trim())
      .filter(Boolean);

    const porLinha = t
      .split(/\n/)
      .map((p) => p.replace(/\s+/g, " ").trim())
      .filter(Boolean);

    const curtos = (lista) => lista.filter((p) => p.split(/\s+/).length < 8).length;

    if (porLinhaBranca.length >= 2) {
      // Se o texto tem linhas em branco mas cada bloco é enorme, mantém.
      return porLinhaBranca;
    }
    if (porLinha.length >= 2 && curtos(porLinha) < porLinha.length) return porLinha;
    return porLinhaBranca.length ? porLinhaBranca : porLinha;
  }

  function temRepertorio(paragrafo) {
    return REPERTORIO_SINAIS.some((re) => re.test(paragrafo));
  }

  function temConectivoAbertura(paragrafo) {
    return ABERTURA_RE.test(paragrafo);
  }

  /**
   * Analisa o texto e devolve um relatório estruturado.
   * Cada item traz: tipo ("erro" | "aviso" | "ok" | "limite"), titulo, detalhe.
   */
  function analisar(texto) {
    const C = checks();
    const t = limpar(texto);
    const palavras = C ? C.contagemPalavras(t) : (t.match(/\S+/g) || []).length;
    const linhas = C ? C.estimarLinhas(t) : Math.max(1, Math.round(palavras / 10));
    const paragrafos = dividirParagrafos(t);
    const itens = [];
    const contagens = paragrafos.map((p) => (p.match(/\S+/g) || []).length);

    if (!t) {
      return {
        vazio: true,
        palavras: 0,
        linhas: 0,
        paragrafos: [],
        contagens: [],
        itens: [
          {
            tipo: "limite",
            titulo: "Nada para revisar ainda",
            detalhe: "Cole ou digite sua redação para receber as verificações objetivas.",
          },
        ],
      };
    }

    /* 1. Estrutura: 4 parágrafos e faixa de linhas da FCC. */
    const estruturaOk = paragrafos.length === 4;
    itens.push({
      tipo: estruturaOk ? "ok" : paragrafos.length >= 3 ? "aviso" : "erro",
      titulo: estruturaOk
        ? "Estrutura em 4 parágrafos"
        : `${paragrafos.length} parágrafo${paragrafos.length === 1 ? "" : "s"} detectado${paragrafos.length === 1 ? "" : "s"}`,
      detalhe: estruturaOk
        ? "Introdução, dois desenvolvimentos e conclusão — o desenho que o corretor reconhece de imediato."
        : "O padrão de 4 parágrafos (introdução, D1, D2, conclusão) é o que a correção espera encontrar. Se você numerou ou separou de outro jeito, confira se cada bloco tem um movimento próprio.",
    });

    /* 2. Extensão: 20 a 30 linhas na FCC. */
    const dentroDe20a30 = linhas >= 20 && linhas <= 30;
    itens.push({
      tipo: dentroDe20a30 ? "ok" : linhas < 20 ? "erro" : "aviso",
      titulo: dentroDe20a30
        ? `Extensão dentro da faixa (${linhas} linhas)`
        : linhas < 20
        ? `Texto curto: ${linhas} linhas estimadas`
        : `Texto longo: ${linhas} linhas estimadas`,
      detalhe:
        "A FCC limita a 20–30 linhas e zera redação com até 7 linhas. A contagem aqui é uma estimativa por palavras (~10 por linha); na folha oficial, conta-se a linha efetivamente ocupada.",
    });

    /* 3. Conectivos repetidos. */
    if (C) {
      const rep = C.conectivosRepetidos(t);
      itens.push({
        tipo: rep.length ? "aviso" : "ok",
        titulo: rep.length
          ? `Conectivo repetido: ${rep.map((r) => `"${r.conectivo}" ${r.vezes}×`).join(", ")}`
          : "Nenhum conectivo repetido",
        detalhe: rep.length
          ? "Coesão é 1,60 dos 10 pontos. Repetir o mesmo conectivo em parágrafos seguidos é o erro mais visível para o corretor."
          : "Nenhum conectivo do repertório do app apareceu mais de uma vez.",
      });
    }

    /* 4. Parágrafos sem conectivo de abertura (progressão).
       A introdução fica de fora: abrir com contextualização é legítimo. */
    const semAbertura = paragrafos
      .map((p, i) => ({ i, p }))
      .filter(({ i, p }) => i > 0 && !temConectivoAbertura(p));
    const todosComAbertura = paragrafos.length > 1 && semAbertura.length === 0;
    itens.push({
      tipo: todosComAbertura ? "ok" : semAbertura.length <= 1 ? "aviso" : "aviso",
      titulo: todosComAbertura
        ? "Todos os parágrafos abrem com articulação"
        : `${semAbertura.length} parágrafo${semAbertura.length === 1 ? "" : "s"} sem conectivo de abertura`,
      detalhe: todosComAbertura
        ? "Cada parágrafo, da transição ao fechamento, sinaliza ao corretor a relação que estabelece com o anterior."
        : `Parágrafo${semAbertura.length === 1 ? "" : "s"} ${semAbertura.map(({ i }) => i + 1).join(", ")} começa${semAbertura.length === 1 ? "" : "m"} direto no conteúdo. Não é erro obrigatório, mas a progressão textual fica selada sem a marcação.`,
    });

    /* 5. Repertório por parágrafo de desenvolvimento. */
    const desenvolvimento = paragrafos.slice(1, paragrafos.length - 1);
    const semRep = desenvolvimento
      .map((p, i) => ({ i: i + 1, p }))
      .filter(({ p }) => !temRepertorio(p))
      .map(({ i }) => i + 1);
    itens.push({
      tipo: semRep.length ? "aviso" : "ok",
      titulo: semRep.length
        ? `Sem repertório reconhecível no${semRep.length === 1 ? "" : "s"} parágrafo${semRep.length === 1 ? "" : "s"} ${semRep.join(", ")}`
        : "Repertório identificado nos desenvolvimentos",
      detalhe: semRep.length
        ? "A verificação procura citação, autor, norma ou dado numérico. Argumento sem repertório não é anulado, mas perde força em interpretação e progressão — e a FCC cobra que a citação seja interpretada, não apenas inserida."
        : "A verificação encontrou marca de repertório nos parágrafos de desenvolvimento.",
    });

    /* 6. Crase e vírgula: os dois erros objetivos. */
    if (C) {
      const crases = C.craseSuspeita(t);
      itens.push({
        tipo: crases.length ? "erro" : "ok",
        titulo: crases.length ? `Crase antes de verbo em ${crases.length} ponto${crases.length === 1 ? "" : "s"}` : "Nenhuma crase antes de verbo",
        detalhe: crases.length
          ? crases.join("; ").replace(/"/g, "")
          : "Não há ocorrência de “à” ou “às” imediatamente antes de verbo — erro que a banca marca em morfossintaxe.",
      });

      const virgulas = C.virgulaSuspeita(t);
      itens.push({
        tipo: virgulas.length ? "aviso" : "ok",
        titulo: virgulas.length ? `Possível vírgula entre sujeito e verbo (${virgulas.length})` : "Nenhuma vírgula suspeita entre sujeito e verbo",
        detalhe: virgulas.length
          ? `${virgulas[0].replace(/"/g, "")}. A verificação é heurística e pode errar em orações intercaladas — confira cada caso.`
          : "A verificação procura o padrão de vírgula separando sujeito e verbo. Não encontrou, mas ela é heurística e não substitui releitura.",
      });
    }

    /* 7. Equilíbrio entre parágrafos. */
    if (paragrafos.length >= 2) {
      const max = Math.max(...contagens);
      const min = Math.min(...contagens);
      const disparidade = min > 0 ? max / min : Infinity;
      const equilibrado = disparidade <= 2.2;
      itens.push({
        tipo: equilibrado ? "ok" : "aviso",
        titulo: equilibrado
          ? "Parágrafos com extensão equilibrada"
          : "Parágrafos muito desiguais",
        detalhe: equilibrradoDetalhe(equilibrado, contagens),
      });
    }

    /* 8. Limite declarado. */
    itens.push({
      tipo: "limite",
      titulo: "O que esta revisão não vê",
      detalhe:
        "Ela não avalia qualidade argumentativa, progressão das ideias, adequação do repertório ao recorte nem originalidade — nada disso é verificável por regra. O que ela confere são marcas objetivas que custam ponto. A leitura crítica continua sendo sua (ou do corretor).",
    });

    return {
      vazio: false,
      palavras,
      linhas,
      paragrafos,
      contagens,
      itens,
    };
  }

  function equilibrradoDetalhe(equilibrado, contagens) {
    const partes = contagens.map((c, i) => `P${i + 1}: ${c}`).join(" · ");
    return equilibrado
      ? `Palavras por parágrafo — ${partes}.`
      : `Palavras por parágrafo — ${partes}. Um parágrafo de desenvolvimento precisa de espaço para repertório e análise; se um deles ficou curto, provavelmente faltou análise.`;
  }

  window.Revisao = { analisar, dividirParagrafos, temRepertorio, temConectivoAbertura };
})();
