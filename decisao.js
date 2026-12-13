/**
 * Decidir: o roteiro de 5 perguntas que resolve o branco antes da redação.
 *
 * O problema que este módulo ataca não é falta de ideia — é falta de DECISÃO
 * sob pressão. Quem nunca escreveu costuma travar em dois pontos exatos:
 *   1. não saber que tese defender;
 *   2. depois de escolher a tese, não achar um segundo argumento que não seja
 *      a repetição do primeiro com outras palavras.
 *
 * Por isso aqui não há associação livre nem mapa mental. Há uma sequência
 * fechada de escolhas, cada uma com explicação curta e exemplo:
 *   1. Qual é o tema?          (a FCC nem sempre entrega o tema pronto)
 *   2. Qual mecanismo explica? (a causa, não o sintoma)
 *   3. Monte a tese            (esqueleto com dois encaixes, não folha em branco)
 *   4. O segundo eixo          (de natureza DIFERENTE do primeiro)
 *   5. Que repertório sustenta (do acervo, um por eixo)
 *
 * A regra do segundo eixo é a que mais rende: se o primeiro argumento é
 * institucional (falta fiscalização), o segundo não pode ser institucional
 * também. Trocar a esfera — econômica, cultural, social, jurídica — é o que
 * o corretor lê como progressão em vez de repetição.
 *
 * Banco de comandos: os motivadores são escritos no formato da FCC
 * (tema explícito, implícito com texto longo, implícito com texto curto).
 * São peças originais no estilo da banca, com o formato que ela pratica,
 * não reproduções de provas — o usuário treina o procedimento, e já tem as
 * provas impressas para praticar o texto.
 */
(function () {
  "use strict";

  /* Naturezas de argumento. O valor de cada uma é servir de contraste com a
     outra: dois argumentos da mesma natureza soam como repetição. */
  const NATUREZAS = {
    institucional: "Institucional — falha do Estado, da lei ou da fiscalização",
    economico: "Econômico — lógica de mercado, lucro, financiamento",
    cultural: "Cultural — mentalidade, hábito, herança histórica",
    social: "Social — desigualdade de acesso, exclusão, território",
    juridico: "Jurídico — direito que existe no papel e não na prática",
  };

  const PROMPTS = [
    {
      id: "privacidade",
      formato: "explicito",
      rotulo: "Tema explícito",
      motivador:
        "Em troca de serviços gratuitos, o usuário entrega ao mercado aquilo que antes pertencia à esfera mais íntima da vida: seus hábitos, seus deslocamentos, o teor de suas conversas. A gratuidade, nesse arranjo, não é ausência de preço — é o próprio preço.",
      comando: "Com base no texto acima, redija um texto dissertativo-argumentativo sobre o tema:",
      temaExplicito: "A privacidade como mercadoria",
      temaChaves: ["privacidade", "dados", "comercial", "mercadoria"],
      problemaFrase: "a privacidade se converteu em mercadoria",
      candidatos: [
        { texto: "A privacidade como mercadoria", correta: true, porque: "É o próprio tema da prova — quando a banca entrega o tema, repeti-lo é o recorte mínimo esperado." },
        { texto: "O uso comercial dos dados pessoais", correta: true, porque: "Recorte fiel: nomeia o mecanismo (uso comercial) por trás da mercantilização." },
        { texto: "A internet no Brasil", correta: false, porque: "Isto é o assunto, não o tema. Cabe qualquer redação sobre internet sem tocar em privacidade — é tangenciamento." },
        { texto: "A tecnologia e as redes sociais", correta: false, porque: "Assunto ainda mais amplo. A banca pediu privacidade como mercadoria; nada aqui obriga a falar disso." },
      ],
      mecanismos: [
        { id: "modelo-negocio", label: "Extração de dados como modelo de negócio", natureza: "economico", frase: "da extração de dados como modelo de negócio", porque: "Explica o interesse econômico: os dados não são efeito colateral, são o produto vendido." },
        { id: "fiscalizacao-dados", label: "Fiscalização insuficiente das plataformas", natureza: "institucional", frase: "da fiscalização insuficiente sobre o uso de dados pelas plataformas", porque: "Desloca a culpa do usuário para quem tem o dever de regular." },
        { id: "consentimento", label: "Consentimento obtido em letras miúdas", natureza: "cultural", frase: "da naturalização de um consentimento obtido em letras miúdas", porque: "Mostra que o consentimento do usuário é formal, não real — argumento que a banca valoriza." },
        { id: "assimetria", label: "Assimetria de informação", natureza: "social", frase: "da assimetria de informação entre o usuário e a plataforma", porque: "Explica por que a escolha individual não resolve um problema estrutural." },
      ],
      repertorio: {
        "modelo-negocio": ["TEC06", "TEC11"],
        "fiscalizacao-dados": ["TEC03", "ADM10"],
        "consentimento": ["AMB10", "CUL11"],
        "assimetria": ["DES06", "DDH02"],
      },
    },
    {
      id: "limites-liberdade",
      formato: "implicito-longo",
      rotulo: "Tema implícito · texto longo",
      motivador:
        "A liberdade de expressão é apresentada, desde o Iluminismo, como condição de qualquer democracia: sem ela, o cidadão não discute, não fiscaliza, não escolhe. Nas últimas décadas, porém, o mesmo instrumento que garante o debate passou a ser usado para organizar ataques a grupos, negar fatos verificáveis e silenciar quem discorda. A pergunta que os tribunais brasileiros enfrentam hoje não é se a liberdade deve existir, mas onde ela termina.",
      comando: "A partir do que se afirma nos textos acima, redija um texto dissertativo-argumentativo.",
      temaExplicito: "",
      temaChaves: ["liberdade de expressão", "limites", "discurso de ódio", "democracia"],
      problemaFrase: "a liberdade de expressão deixou de ter limites claros",
      candidatos: [
        { texto: "Os limites da liberdade de expressão diante do discurso de ódio", correta: true, porque: "Captura o conflito que o texto monta: a mesma liberdade que sustenta a democracia a ameaça." },
        { texto: "A liberdade de expressão", correta: false, porque: "É o conceito, sem o conflito. A banca construiu um texto inteiro sobre o limite — ignorá-lo é tangenciar." },
        { texto: "A internet e o ódio nas redes", correta: false, porque: "Desloca o problema para a tecnologia. O texto motivador fala de tribunais e de direito, não de algoritmos." },
        { texto: "A censura no Brasil", correta: false, porque: "Inverte o eixo: o texto discute o excesso de expressão, não a falta dela. Fugir do recorte custa ponto em conteúdo." },
      ],
      mecanismos: [
        { id: "regulacao", label: "Ausência de regulação específica", natureza: "institucional", frase: "da ausência de regulação específica sobre discurso de ódio", porque: "Aponta o vazio legal, que é verificável e propositivo." },
        { id: "engajamento", label: "Lógica de engajamento das plataformas", natureza: "economico", frase: "da lógica de engajamento que remunera o conteúdo mais extremo", porque: "Explica por que o ódio circula mais: existe um incentivo econômico." },
        { id: "impunidade", label: "Lentidão da resposta judicial", natureza: "juridico", frase: "da lentidão da resposta judicial diante de ofensas", porque: "Mostra que o direito existe, mas chega tarde: lei que existe no papel e não chega ao caso concreto." },
        { id: "intolerancia", label: "Cultura de intolerância", natureza: "cultural", frase: "de uma cultura de intolerância que trata o diferente como inimigo", porque: "Traz a dimensão histórica, que a FCC costuma cobrar em temas filosóficos." },
      ],
      repertorio: {
        "regulacao": ["COM02", "TEC11"],
        "engajamento": ["TEC06", "TEC13"],
        "impunidade": ["DDH02", "ADM10"],
        "intolerancia": ["CUL10", "DEM13"],
      },
    },
    {
      id: "narrativa-unica",
      formato: "implicito-curto",
      rotulo: "Tema implícito · texto curto",
      motivador:
        "“A história única cria estereótipos, e o problema com os estereótipos não é que sejam mentira, mas que são incompletos.” (Chimamanda Ngozi Adichie, 2009)",
      comando:
        "Com base no que se afirma acima, redija um texto dissertativo-argumentativo no qual você exponha com clareza sua posição crítica sobre o tema nele tratado.",
      temaExplicito: "",
      temaChaves: ["estereótipo", "narrativa", "representação", "mídia"],
      problemaFrase: "a narrativa única molda a forma como a sociedade enxerga grupos inteiros",
      candidatos: [
        { texto: "A construção de estereótipos pela narrativa única na mídia", correta: true, porque: "Transforma a citação em problema: quem conta a história, e com que efeito." },
        { texto: "O preconceito no Brasil", correta: false, porque: "É genérico e não passa pela citação. A banca deu um conceito específico — usá-lo é sinal de leitura." },
        { texto: "A diversidade cultural", correta: false, porque: "Pega o campo semântico e não o argumento: diversidade é o oposto do problema apontado." },
        { texto: "A literatura africana", correta: false, porque: "Reduz a autora ao rótulo. A citação é sobre narrativa e poder, não sobre origem de quem a escreveu." },
      ],
      mecanismos: [
        { id: "concentracao-midia", label: "Concentração da produção midiática", natureza: "economico", frase: "da concentração da produção midiática em poucos grupos", porque: "Quem controla o veículo controla quantas histórias circulam." },
        { id: "ausencia-diversidade", label: "Ausência de diversidade nas redações", natureza: "institucional", frase: "da ausência de diversidade nas equipes que produzem notícia", porque: "Torna o argumento verificável: quem escreve decide o que é notícia." },
        { id: "heranca-colonial", label: "Herança colonial do olhar sobre o outro", natureza: "cultural", frase: "de uma herança colonial que transformou o outro em objeto de relato", porque: "Funda a crítica histórica, muito valorizada pela FCC." },
        { id: "escola", label: "Ausência do tema na escola", natureza: "social", frase: "da ausência de leitura crítica de mídia na formação escolar", porque: "Fecha em política pública concreta, sem abandonar o argumento." },
      ],
      repertorio: {
        "concentracao-midia": ["CUL10", "TEC06"],
        "ausencia-diversidade": ["CUL11", "DDH12"],
        "heranca-colonial": ["DDH12", "CUL10"],
        "escola": ["EDU02", "COM10"],
      },
    },
    {
      id: "direito-cidade",
      formato: "explicito",
      rotulo: "Tema explícito",
      motivador:
        "A cidade é, ao mesmo tempo, o lugar da convivência e o retrato da desigualdade que a organiza. Quem mora na periferia conhece a distância entre o direito de circular e o direito de permanecer: o transporte consome horas, o solo valorizado expulsa, e a política urbana costuma chegar depois que a ocupação já aconteceu.",
      comando: "Com base no texto acima, redija um texto dissertativo-argumentativo sobre o seguinte tema:",
      temaExplicito: "O direito à cidade e a exclusão das periferias",
      temaChaves: ["direito à cidade", "periferia", "exclusão", "urbano"],
      problemaFrase: "o direito à cidade segue negado a quem mora na periferia",
      candidatos: [
        { texto: "O direito à cidade e a exclusão das periferias", correta: true, porque: "É o tema da prova; mantê-lo garante o recorte mínimo." },
        { texto: "A mobilidade urbana nas grandes cidades", correta: false, porque: "Pega uma consequência e a transforma em tema. Mobilidade é parte, não o todo: falta a exclusão." },
        { texto: "A desigualdade social no Brasil", correta: false, porque: "Trocando o tema por outro a frase continua igual — sinal de que o recorte não foi feito." },
        { texto: "A especulação imobiliária e a expulsão da população pobre", correta: true, porque: "Recorte defensável: nomeia o mecanismo que produz a exclusão no território." },
      ],
      mecanismos: [
        { id: "financeirizacao", label: "Financeirização da moradia", natureza: "economico", frase: "da transformação da moradia em ativo financeiro", porque: "Explica a expulsão sem apelar à má vontade de ninguém." },
        { id: "planejamento", label: "Planejamento urbano sem participação", natureza: "institucional", frase: "de um planejamento urbano decidido sem a participação de quem mora", porque: "Aponta falha de procedimento — e permite propor conselho e audiência." },
        { id: "segregacao", label: "Segregação naturalizada", natureza: "cultural", frase: "da naturalização da segregação como se fosse destino", porque: "Mostra que a cidade separada parece normal a quem está no centro." },
        { id: "mobilidade", label: "Transporte como filtro de acesso", natureza: "social", frase: "de um transporte que funciona como filtro de acesso ao trabalho e ao lazer", porque: "Liga território a oportunidade: quem mora longe chega menos." },
      ],
      repertorio: {
        "financeirizacao": ["URB05", "URB03"],
        "planejamento": ["URB06", "URB02"],
        "segregacao": ["URB03", "CUL11"],
        "mobilidade": ["URB07", "DES06"],
      },
    },
    {
      id: "idoso-produtividade",
      formato: "implicito-longo",
      rotulo: "Tema implícito · texto longo",
      motivador:
        "A organização social do trabalho mede valor pelo que se produz em determinado tempo de vida. Quem envelhece deixa de produzir no ritmo esperado e, com isso, passa a ser descrito como custo: pela empresa, pela família, pelo orçamento público. A aposentadoria, que deveria inaugurar uma etapa de direitos, é lida com frequência como saída forçada da vida útil — e o vocabulário do descarte se naturaliza.",
      comando: "Com base no que se afirma acima, redija um texto dissertativo-argumentativo sobre o tema nele tratado.",
      temaExplicito: "",
      temaChaves: ["idoso", "envelhecimento", "produtividade", "descarte"],
      problemaFrase: "a velhice é tratada como perda de utilidade",
      candidatos: [
        { texto: "O lugar do idoso em uma sociedade organizada pela produtividade", correta: true, porque: "Amarra os dois elementos do motivador: idade e valor produtivo." },
        { texto: "A previdência social no Brasil", correta: false, porque: "É um recorte possível, mas o texto fala de valor social, não de contas públicas. Aqui o recorte estreita demais." },
        { texto: "O envelhecimento populacional", correta: false, porque: "É um dado demográfico, não um problema argumentável. Cabe qualquer redação sobre estatística." },
        { texto: "O etarismo e o descarte do idoso no mercado de trabalho", correta: true, porque: "Recorte defensável e coerente com o texto: nomeia o preconceito e o mecanismo." },
      ],
      mecanismos: [
        { id: "cultura-desempenho", label: "Cultura do desempenho", natureza: "cultural", frase: "de uma cultura que mede o valor da pessoa pelo desempenho", porque: "Explica a raiz do preconceito, não só o sintoma." },
        { id: "mercado-idade", label: "Idade como custo para o empregador", natureza: "economico", frase: "de um mercado que trata a experiência como custo", porque: "Mostra o cálculo econômico que produz a exclusão." },
        { id: "cuidado", label: "Ausência de política de cuidado", natureza: "institucional", frase: "da ausência de uma política pública de cuidado que sustente essa etapa", porque: "Devolve ao Estado o que hoje recai sobre a família." },
        { id: "estigma", label: "Estigma que isola", natureza: "social", frase: "do estigma que isola o idoso do convívio e da decisão pública", porque: "Traz o efeito social da exclusão, que a banca cobra em progressão." },
      ],
      repertorio: {
        "cultura-desempenho": ["IDO02", "TRA04"],
        "mercado-idade": ["IDO06", "TRA04"],
        "cuidado": ["IDO08", "GEN06"],
        "estigma": ["IDO02", "DDH02"],
      },
    },
    {
      id: "cuidado-genero",
      formato: "explicito",
      rotulo: "Tema explícito",
      motivador:
        "Cuidar de crianças, de doentes e de idosos é o trabalho que sustenta todos os outros: sem ele, ninguém chega ao escritório. É também o trabalho que não aparece na contabilidade, não entra no PIB e, historicamente, foi atribuído às mulheres como extensão natural da vida doméstica.",
      comando: "Com base no texto acima, redija um texto dissertativo-argumentativo sobre o seguinte tema:",
      temaExplicito: "Trabalho de cuidado e desigualdade de gênero",
      temaChaves: ["cuidado", "gênero", "mulher", "desigualdade"],
      problemaFrase: "o cuidado não remunerado sustenta a desigualdade de gênero",
      candidatos: [
        { texto: "Trabalho de cuidado e desigualdade de gênero", correta: true, porque: "É o tema proposto; ignorá-lo é fugir do comando." },
        { texto: "A desigualdade salarial entre homens e mulheres", correta: false, porque: "É consequência, não o recorte. O texto fala do trabalho que nem salário tem." },
        { texto: "O machismo na sociedade brasileira", correta: false, porque: "Genérico e moralizante: não passa pelo conceito de cuidado, que é o eixo do motivador." },
        { texto: "A dupla jornada da mulher trabalhadora", correta: true, porque: "Recorte defensável: concretiza o cuidado na vida de quem o executa." },
      ],
      mecanismos: [
        { id: "divisao-sexual", label: "Divisão sexual do trabalho", natureza: "cultural", frase: "de uma divisão sexual do trabalho tratada como natural", porque: "Nomeia o mecanismo cultural que transforma tarefa em destino." },
        { id: "creche", label: "Oferta insuficiente de creche", natureza: "institucional", frase: "da oferta insuficiente de creches e equipamentos de cuidado", porque: "Converte o argumento em política pública verificável." },
        { id: "invisibilidade", label: "Trabalho não remunerado e invisível", natureza: "economico", frase: "da invisibilidade econômica do trabalho doméstico não remunerado", porque: "Explica por que a desigualdade não aparece nas estatísticas." },
        { id: "jornada", label: "Jornada dupla", natureza: "social", frase: "da jornada dupla que consome o tempo da trabalhadora", porque: "Liga o cuidado à carreira e ao adoecimento." },
      ],
      repertorio: {
        "divisao-sexual": ["GEN06", "CUL11"],
        "creche": ["GEN06", "DEM09"],
        "invisibilidade": ["GEN06", "DES06"],
        "jornada": ["TRA04", "GEN06"],
      },
    },
  ];

  /* ------------------------------------------------------------------ */
  /* Verificações objetivas                                              */
  /* ------------------------------------------------------------------ */

  function normalizar(t) {
    return String(t || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  /** Quantas palavras-chave do tema o texto do usuário capturou. */
  function conferirTema(prompt, texto) {
    const t = normalizar(texto);
    const chaves = (prompt.temaChaves || []).map((c) => normalizar(c));
    const achadas = chaves.filter((c) => t.includes(c));
    return {
      total: chaves.length,
      achadas,
      faltando: chaves.filter((c) => !t.includes(c)),
      completo: achadas.length === chaves.length,
      minimo: achadas.length >= Math.ceil(chaves.length * 0.5),
    };
  }

  /* Sem \b antes de "é": o acento torna a letra não-palavra, e "\bé" nunca
     casa. É o mesmo tropeço que já apareceu na detecção de crase. */
  const VAGAS = [
    /(?:^|[\s,;:—-])é (?:muito )?importante\b/i,
    /(?:^|[\s,;:—-])é um problema\b/i,
    /(?:^|[\s,;:—-])é uma quest[aã]o\b/i,
    /\bprecisa de aten[çc][ãa]o\b/i,
    /\bprecisa ser resolvid/i,
    /\bdeve ser combatid/i,
    /(?:^|[\s,;:—-])é fundamental\b/i,
    /\bafeta a sociedade\b/i,
    /\bcada um tem sua opiniao\b/i,
  ];

  /* Sem \b no fim de "em razão d": o "d" de "da" não forma fronteira com o
     "a" seguinte, e o teste de mecanismo falhava em toda tese começando por
     "em razão da". */
  const CAUSAIS = /(porque|pois|em raz[aã]o d|devido a|por conta d|uma vez que|visto que|j[áa] que|pela falta|pela aus[eê]ncia|em decorr[eê]ncia)/i;

  /**
   * Avalia a tese escrita pelo usuário. Devolve verificações objetivas
   * (comprimento, fórmula vazia, presença de mecanismo causal, dois núcleos)
   * e NÃO tenta julgar se a tese é boa — isso o app não faz.
   */
  function avaliarTese(prompt, texto, mecanismosEscolhidos) {
    const t = String(texto || "").trim();
    const palavras = (t.match(/\S+/g) || []).length;
    const n = normalizar(t);
    const achs = [];

    if (!t) {
      return { vazia: true, palavras: 0, checagens: [] };
    }

    achs.push({
      chave: "extensao",
      ok: palavras >= 12 && palavras <= 55,
      titulo:
        palavras < 12
          ? `Tese curta (${palavras} palavras)`
          : palavras > 55
          ? `Tese longa (${palavras} palavras)`
          : `Extensão adequada (${palavras} palavras)`,
      detalhe:
        palavras < 12
          ? "Uma tese com menos de doze palavras costuma ser constatação, não posicionamento. Diga o mecanismo e a consequência."
          : palavras > 55
          ? "Passando de três linhas, a tese vira parágrafo e o leitor perde o fio. Guarde o resto para o desenvolvimento."
          : "Cabe em uma ou duas linhas do primeiro parágrafo, que é onde a tese precisa estar.",
    });

    const vaga = VAGAS.find((re) => re.test(t));
    achs.push({
      chave: "vaga",
      ok: !vaga,
      titulo: vaga ? "Fórmula vaga detectada" : "Sem fórmula vaga",
      detalhe: vaga
        ? `A expressão "${(t.match(vaga) || [""])[0]}" serve para qualquer tema. Troque por uma afirmação que só valha para este.`
        : "Não há expressões do tipo “é importante” ou “é um problema” — que funcionariam em qualquer tema.",
    });

    const temCausal = CAUSAIS.test(t);
    achs.push({
      chave: "mecanismo",
      ok: temCausal,
      titulo: temCausal ? "Mecanismo explicitado" : "Falta o mecanismo",
      detalhe: temCausal
        ? "Há um conector causal ligando o problema à sua explicação."
        : "A tese diz o que acontece, mas não por quê. Ligue com “em razão de”, “porque” ou “devido a”.",
    });

    /* Dois núcleos: as duas expressões que o usuário escolheu precisam
       aparecer (mesmo que parafraseadas, checamos as palavras de conteúdo). */
    const nucleos = (mecanismosEscolhidos || []).filter(Boolean);
    const nucleosPresentes = nucleos.filter((m) => {
      const palavrasChave = normalizar(m.label)
        .replace(/[^a-z0-9\s]/g, "")
        .split(/\s+/)
        .filter((p) => p.length >= 5);
      return palavrasChave.some((p) => n.includes(p));
    });
    achs.push({
      chave: "nucleos",
      ok: nucleos.length === 0 || nucleosPresentes.length === nucleos.length,
      titulo:
        nucleos.length === 0
          ? "Escolha os mecanismos antes de avaliar"
          : nucleosPresentes.length === nucleos.length
          ? "Os dois núcleos da tese estão escritos"
          : `Falta escrever ${nucleos.length - nucleosPresentes.length} núcleo na tese`,
      detalhe:
        nucleos.length === 0
          ? "Volte ao passo 2 e marque os mecanismos que explicam o problema."
          : nucleosPresentes.length === nucleos.length
          ? "Cada argumento do desenvolvimento reencontra na tese o seu lugar — é isso que o corretor chama de unidade."
          : "A tese precisa anunciar os dois argumentos que vêm depois; se um deles não aparece aqui, o desenvolvimento parece desconectado.",
    });

    return { vazia: false, palavras, checagens: achs };
  }

  /** Monta um rascunho de tese a partir do prompt e dos dois mecanismos. */
  function montarTese(prompt, mec1, mec2) {
    if (!prompt) return "";
    const base = `No Brasil, ${prompt.problemaFrase}`;
    if (!mec1) return `${base} porque faltam respostas públicas adequadas.`;
    if (!mec2) return `${base} em razão ${mec1.frase}.`;
    return `${base} em razão ${mec1.frase} e ${mec2.frase}.`;
  }

  /** O segundo eixo é de natureza diferente do primeiro? */
  function conferirEixos(mec1, mec2) {
    if (!mec1 || !mec2) {
      return { avaliado: false, bom: false, mensagem: "Escolha os dois mecanismos para conferir." };
    }
    if (mec1.id === mec2.id) {
      return {
        avaliado: true,
        bom: false,
        mensagem: "Você marcou o mesmo mecanismo duas vezes. O segundo argumento precisa ser outro.",
      };
    }
    if (mec1.natureza === mec2.natureza) {
      return {
        avaliado: true,
        bom: false,
        mesmaNatureza: true,
        mensagem: `Os dois são de natureza ${mec1.natureza}. A banca lê isso como o mesmo argumento dito duas vezes: troque um deles por outro campo (econômico, institucional, cultural, social ou jurídico).`,
      };
    }
    return {
      avaliado: true,
      bom: true,
      mensagem: `Um argumento ${mec1.natureza} e outro ${mec2.natureza}: são esferas diferentes, e é isso que o corretor lê como progressão.`,
    };
  }

  function de(id) {
    return PROMPTS.find((p) => p.id === id) || null;
  }

  window.Decisao = {
    PROMPTS,
    NATUREZAS,
    de,
    conferirTema,
    avaliarTese,
    montarTese,
    conferirEixos,
  };
})();
