/**
 * Repertórios: a ponte entre a citação e o argumento.
 *
 * O acervo (citacoes.json) guarda 295 citações com o campo "como_usar", que
 * diz em que tipo de tese a citação serve. Isso não basta para escrever: o
 * que separa repertório produtivo de repertório decorado é a INTERPRETAÇÃO —
 * o candidato precisa saber o que a citação AFIRMA, que mecanismo ela revela
 * e como ela se liga ao recorte do tema.
 *
 * Este módulo guarda, para uma citação por eixo, três peças:
 *   - leitura:     o que a citação diz, em linguagem de estudante;
 *   - mecanismo:   o "porque" sociológico/jurídico que a torna argumento;
 *   - amarrar:     como ligá-la ao tema sem citar e sair correndo;
 * mais duas frases de encaixe (abertura e fechamento de parágrafo) e uma
 * lista de recortes temáticos em que ela funciona.
 *
 * Regra editorial: nada aqui é redação pronta. São matérias-primas de
 * argumentação — a FCC pune texto que "se detém predominantemente na
 * citação de autores" e zera cópia de modelo. As frases de encaixe são
 * moldes com marcador [tema], para o candidato preencher.
 *
 * A ligação com o acervo é pelo ID: se a citação não existir em
 * citacoes.json, o registro não é exibido (e o validador reclama).
 */
(function () {
  "use strict";

  const REPERTORIOS = [
    /* ---------------------------------------------------------------- */
    /* Educação                                                          */
    /* ---------------------------------------------------------------- */
    {
      id: "EDU06",
      leitura:
        "Arendt inverte a pergunta comum sobre educação. Em vez de perguntar “para que serve a escola?”, ela pergunta o que a escola revela sobre nós: educar é a decisão prática de assumir responsabilidade por um mundo que não é nosso, mas que entregamos adiante.",
      mecanismo:
        "O raciocínio é o de que nenhuma sociedade herda a própria continuidade: ela precisa transmitir. Onde a transmissão falha, o mundo comum se desfaz — e o custo recai sobre quem chega depois. Por isso educação é infraestrutura da vida pública, não serviço acessório.",
      amarrar:
        "Sirva para abrir uma introdução sobre evasão, financiamento ou qualidade do ensino sem cair em “a educação é importante”. Ligue ao recorte: “se educar é assumir responsabilidade pelo mundo, deixar de financiar a escola é uma forma de abandoná-lo”.",
      abertura:
        "Quando Hannah Arendt afirma que a educação é o ponto em que decidimos se amamos o mundo o bastante para assumir responsabilidade por ele, ela desloca o debate de [tema] para o campo das escolhas públicas.",
      fechamento:
        "Se educar é decidir sobre o mundo que será entregue, [recorte] deixa de ser questão pedagógica e passa a ser decisão política sobre o que consideramos comum.",
      recortes: ["evasão escolar e desigualdade de oferta", "financiamento e valorização docente", "educação integral e tempo integral"],
    },
    {
      id: "EDU02",
      leitura:
        "Freire não diz que a educação transforma a sociedade — diz que ela é necessária, mas insuficiente. A frase tem duas metades e é a segunda que sustenta a tese: sem educação, nada muda; com ela sozinha, também não.",
      mecanismo:
        "A ideia é a de que transformação social exige simultaneidade de fatores (educação, renda, saneamento, trabalho). Tratar a escola como solução única é uma forma de transferir a ela um problema que ela não pode resolver sozinha — e depois culpá-la pelo fracasso.",
      amarrar:
        "Serve para quem vai defender que a escola não resolve pobreza, mas que nenhuma política de redução de pobreza funciona sem ela. É uma citação que ENCOSTA na tese, não a substitui.",
      abertura:
        "“Se a educação sozinha não transforma a sociedade, sem ela tampouco a sociedade muda”: a formulação de Paulo Freire resume o impasse de [tema], que não se resolve apenas na escola.",
      fechamento:
        "A educação não é a solução de [tema], mas é a condição sem a qual nenhuma solução chega a ser compreendida pela população.",
      recortes: ["educação como política de redução de desigualdade", "analfabetismo funcional e mundo do trabalho", "formação para a cidadania"],
    },
    /* ---------------------------------------------------------------- */
    /* Saúde                                                             */
    /* ---------------------------------------------------------------- */
    {
      id: "SAU02",
      leitura:
        "O artigo 3º da Lei 8.080 é uma das passagens mais úteis do direito sanitário brasileiro: a lei reconhece que o nível de saúde de uma população expressa sua organização social e econômica. Saúde, aqui, é indicador de estrutura, não de comportamento individual.",
      mecanismo:
        "Ao elencar alimentação, moradia, saneamento, renda e educação como determinantes, a norma desloca a política de saúde do hospital para o território. É o fundamento jurídico da ideia de interseccionalidade setorial: saúde se faz com saneamento, comida e emprego.",
      amarrar:
        "Serve para introduzir temas de saúde pública e foi feita para ser citada com o número do artigo — a banca lê como repertório jurídico. Ligue ao recorte mostrando quais determinantes estão no seu problema específico.",
      abertura:
        "A Lei Orgânica da Saúde (Lei nº 8.080/1990) determina, em seu art. 3º, que os níveis de saúde expressam a organização social e econômica do país — o que torna [tema] um problema de infraestrutura, não de escolha individual.",
      fechamento:
        "Se a saúde exprime a organização social, enfrentar [recorte] exige agir sobre saneamento, renda e moradia, e não apenas sobre a fila de atendimento.",
      recortes: ["saneamento básico e doenças evitáveis", "saúde mental e desigualdade", "regionalização do SUS e vazios assistenciais"],
    },
    {
      id: "SAU14",
      leitura:
        "Nise da Silveira recusa a lógica do isolamento: cuidado em saúde mental, para ela, é construção de vínculo, escuta e expressão. É uma frase que discute método, não apenas sentimento.",
      mecanismo:
        "O modelo manicomial separa para “proteger”; o modelo psicossocial aproxima para tratar. A Lei 10.216/2001 reorganizou o sistema em torno da rede de atenção psicossocial justamente porque o isolamento produzia cronificação, e não reabilitação.",
      amarrar:
        "Boa para recorte de saúde mental no SUS, reforma psiquiátrica e atenção a pessoas em sofrimento psíquico. Evite usá-la como elogio genérico a “ter empatia” — ela é uma tese sobre modelo assistencial.",
      abertura:
        "Para Nise da Silveira, o cuidado em saúde mental exige escuta, afeto e liberdade — não isolamento. É essa mudança de método que está em jogo em [tema].",
      fechamento:
        "Tratar [recorte] exige substituir o isolamento por rede: o cuidado começa onde a pessoa é tratada como sujeito, e não como caso.",
      recortes: ["saúde mental na atenção básica", "reforma psiquiátrica e serviços substitutivos", "sofrimento psíquico e vínculo comunitário"],
    },
    /* ---------------------------------------------------------------- */
    /* Tecnologia                                                        */
    /* ---------------------------------------------------------------- */
    {
      id: "TEC06",
      leitura:
        "Zuboff descreve um modelo de negócio, não uma metáfora: a experiência humana — o que você faz, onde vai, com quem fala — é captada como matéria-prima e convertida em previsões vendidas a terceiros.",
      mecanismo:
        "O mecanismo é a assimetria de informação: o usuário fornece comportamento, a plataforma detém o modelo preditivo. A consequência não é apenas perda de privacidade, mas a possibilidade de modificar comportamento sem que o sujeito perceba que está sendo conduzido.",
      amarrar:
        "Em tema de dados, IA ou plataformas, use para mostrar que o problema não é o aparelho, é o arranjo econômico em torno dele. Cite a obra, não o adjetivo.",
      abertura:
        "A expressão “capitalismo de vigilância”, de Shoshana Zuboff, descreve o arranjo em que a experiência humana é capturada como matéria-prima: é esse modelo de negócio que sustenta [tema].",
      fechamento:
        "Enfrentar [recorte] significa regular a extração de dados, e não apenas conscientizar o usuário sobre o uso do celular.",
      recortes: ["proteção de dados e uso comercial da informação", "regulação de plataformas digitais", "inteligência artificial e autonomia"],
    },
    {
      id: "TEC13",
      leitura:
        "Cathy O'Neil não diz que algoritmos erram — diz que eles acertam o que aprenderam. Treinados com dados de uma sociedade desigual, reproduzem a desigualdade com aparência de precisão matemática.",
      mecanismo:
        "A opacidade é o problema central: decisões sobre crédito, emprego e reconhecimento facial são tomadas por modelos que ninguém — nem o operador, nem o afetado — consegue auditar. A aparência de objetividade transfere a decisão política para um sistema que não presta contas.",
      amarrar:
        "Ótima para temas de IA e seleção automatizada. A força argumentativa está em mostrar que “é a máquina que decidiu” é uma forma de esconder um critério humano que continua ali.",
      abertura:
        "Algoritmos não são neutros: como argumenta Cathy O'Neil, modelos opacos reproduzem discriminações históricas sob aparência de objetividade — o que dá a [tema] uma dimensão de justiça, e não só de tecnologia.",
      fechamento:
        "Se a decisão automatizada herda as desigualdades do passado, regular [recorte] exige auditoria e transparência, não apenas inovação.",
      recortes: ["reconhecimento facial e segurança", "automação do trabalho e triagem de currículos", "crédito algorítmico e exclusão financeira"],
    },
    /* ---------------------------------------------------------------- */
    /* Meio Ambiente                                                     */
    /* ---------------------------------------------------------------- */
    {
      id: "AMB13",
      leitura:
        "Krenak trata a destruição ambiental como perda de pertencimento: quando rios e montanhas viram mercadoria, a humanidade perde a condição de parte da natureza e passa a se ver como sócia do extrativismo.",
      mecanismo:
        "O argumento desloca a discussão de “preservar recursos para o futuro” para “reconhecer que somos parte do sistema”. É a base da crítica à lógica que separa economia e biosfera — e que trata a floresta como estoque.",
      amarrar:
        "Use em temas de desmatamento, mineração e crise climática. Se o seu recorte é urbano, a frase ainda serve: a cidade também é biosfera.",
      abertura:
        "Para Ailton Krenak, destruir rios e florestas como mercadorias ameaça a própria continuidade da vida: é essa lógica extrativista que está na raiz de [tema].",
      fechamento:
        "O enfrentamento de [recorte] exige reconhecer que a economia é parte da biosfera — e não o contrário.",
      recortes: ["garimpo ilegal e povos indígenas", "crise climática e eventos extremos", "economia extrativista e desenvolvimento regional"],
    },
    {
      id: "AMB10",
      leitura:
        "Bauman liga consumo e insatisfação: a sociedade de consumo não funciona apesar do descarte, funciona à custa dele. Tornar o desejo permanente é o mecanismo que mantém a engrenagem girando.",
      mecanismo:
        "Se o produto é feito para ser substituído, o lixo é parte do produto. Aí está o elo entre obsolescência programada, poluição e a dificuldade de implementar logística reversa: o problema nasce no design, não na embalagem.",
      amarrar:
        "Perfeita para temas de resíduos sólidos e consumo. Faça o elo explícito: “o lixo não é efeito colateral; é o produto funcionando como foi projetado”.",
      abertura:
        "Zygmunt Bauman observa que a sociedade de consumo prospera ao tornar perpétua a não satisfação de seus membros: [tema] é uma consequência desse arranjo, não um acidente do descuido individual.",
      fechamento:
        "Reduzir [recorte] exige incidir sobre o design da produção — não apenas sobre o gesto de separar o lixo em casa.",
      recortes: ["resíduos sólidos e logística reversa", "obsolescência programada e consumo", "poluição por plástico e educação ambiental"],
    },
    /* ---------------------------------------------------------------- */
    /* Direitos Humanos                                                  */
    /* ---------------------------------------------------------------- */
    {
      id: "DDH12",
      leitura:
        "Silvio Almeida define racismo estrutural: o racismo não é um conjunto de atos de pessoas más, é uma lógica que organiza a economia e as instituições e fornece coerência à reprodução das desigualdades.",
      mecanismo:
        "A consequência prática é metodológica: se o racismo é estrutural, combatê-lo exige política institucional (cotas, formação, controle), não apenas campanha de conscientização. A frase desmonta a saída individualista.",
      amarrar:
        "Use em qualquer recorte racial — trabalho, segurança, saúde, educação. A força está em nomear o mecanismo e exigir política correspondente.",
      abertura:
        "Como define Silvio Almeida, o racismo é sempre estrutural: integra a organização econômica e política da sociedade. É nesse nível que [tema] precisa ser discutido.",
      fechamento:
        "Se o racismo é estrutural, combater [recorte] exige reforma institucional — não apenas a recusa individual ao preconceito.",
      recortes: ["violência policial e juventude negra", "desigualdade racial no mercado de trabalho", "acesso à saúde da população negra"],
    },
    {
      id: "DDH02",
      leitura:
        "Bobbio resume a história dos direitos humanos como conquista incremental: eles não nasceram todos juntos e não estão garantidos de uma vez. Cada geração de direitos abre uma nova agenda.",
      mecanismo:
        "O argumento é útil contra o fatalismo: se os direitos são construídos, também podem ser retirados — e por isso precisam de garantia institucional permanente. Serve para direitos digitais, ambientais e de grupos historicamente excluídos.",
      amarrar:
        "Boa para introduzir temas de novos direitos sem soar ingênuo. Ligue ao recorte mostrando que tipo de direito está sendo conquistado ou perdido agora.",
      abertura:
        "Norberto Bobbio lembra que os direitos humanos não nascem todos de uma vez nem de uma vez por todas: [tema] faz parte de uma construção em curso, não de uma concessão definitiva.",
      fechamento:
        "Se os direitos são construídos e podem retroceder, [recorte] exige garantia institucional — não confiança na boa vontade.",
      recortes: ["direitos digitais e privacidade", "direitos da população LGBTQIA+", "efetivação de direitos de minorias"],
    },
    /* ---------------------------------------------------------------- */
    /* Desigualdade Social                                               */
    /* ---------------------------------------------------------------- */
    {
      id: "DES06",
      leitura:
        "Amartya Sen redefine pobreza: não é só renda baixa, é privação de capacidades — a impossibilidade real de fazer escolhas que a pessoa tem razão para valorizar.",
      mecanismo:
        "A consequência é que transferência de renda, sozinha, não basta: é preciso acesso a saneamento, educação, saúde e liberdade política. O conceito desloca a política social do repasse para a expansão de liberdades.",
      amarrar:
        "Excelente para temas de pobreza e política social. A citação sustenta a tese de que o critério de sucesso de um programa não é a quantia transferida, é a capacidade que ela desbloqueia.",
      abertura:
        "Para Amartya Sen, pobreza é privação de capacidades básicas, não apenas baixa renda: é esse conceito que permite medir o que está em jogo em [tema].",
      fechamento:
        "Superar [recorte] exige ampliar liberdades concretas — saneamento, escola e saúde —, e não apenas elevar a renda de quem já está na base.",
      recortes: ["pobreza multidimensional e política social", "insegurança alimentar", "mobilidade social e acesso a serviços"],
    },
    /* ---------------------------------------------------------------- */
    /* Democracia                                                        */
    /* ---------------------------------------------------------------- */
    {
      id: "DEM13",
      leitura:
        "Levitsky e Ziblatt descrevem a morte lenta da democracia: ela raramente cai num golpe visível, e sim pela erosão de normas — tolerância mútua e contenção institucional.",
      mecanismo:
        "O mecanismo é acumulativo: cada exceção aceita normaliza a próxima. Quando o código é quebrado sem consequência, a instituição perde o efeito de sanção mesmo sem mudar a lei.",
      amarrar:
        "Use em temas de desinformação, liberdade de imprensa e integridade eleitoral. Cite a obra e mostre a erosão concreta, não o susto genérico.",
      abertura:
        "Como mostram Levitsky e Ziblatt, democracias morrem pela erosão gradual de suas normas: [tema] precisa ser lido como parte desse desgaste, e não como episódio isolado.",
      fechamento:
        "Defender a democracia em [recorte] significa restaurar normas e sanções — o oposto de confiar que a instituição se salva sozinha.",
      recortes: ["desinformação e integridade eleitoral", "liberdade de imprensa e censura", "erosão das instituições e confiança pública"],
    },
    /* ---------------------------------------------------------------- */
    /* Administração Pública                                             */
    /* ---------------------------------------------------------------- */
    {
      id: "ADM04",
      leitura:
        "Faoro descreve o patrimonialismo brasileiro: a confusão entre o patrimônio público e os interesses privados daqueles que controlam o Estado. Não é desvio pontual, é herança de formação.",
      mecanismo:
        "O conceito explica por que clientelismo, fisiologismo e captura orçamentária persistem apesar das leis: a prática encontrou raiz antes do Estado de direito e aprendeu a sobreviver dentro dele.",
      amarrar:
        "Serve para temas de corrupção, transparência e serviço público. Evite “os políticos são corruptos”; o argumento é o inverso — a estrutura produz o desvio.",
      abertura:
        "A confusão entre o público e o privado que Raymundo Faoro chamou de patrimonialismo ajuda a explicar por que [tema] resiste a reformas, mesmo quando a lei muda.",
      fechamento:
        "Superar [recorte] exige controle institucional e transparência — porque o problema herdado é estrutural, não individual.",
      recortes: ["corrupção e transparência pública", "captura do orçamento e clientelismo", "modernização do serviço público"],
    },
    {
      id: "ADM15",
      leitura:
        "Bresser-Pereira descreve o deslocamento da administração burocrática para a gerencial: menos controle de procedimento, mais foco no resultado e no atendimento ao cidadão.",
      mecanismo:
        "A ideia é a de que o Estado precisa ser avaliado pelo serviço que entrega, não pela pilha de normas que respeita. O risco — que a própria obra reconhece — é confundir eficiência com privatização ou desmonte.",
      amarrar:
        "Boa para temas de desburocratização, digitalização e avaliação de políticas. O contraponto é útil: eficiência sem direito é retrocesso.",
      abertura:
        "A administração gerencial descrita por Bresser-Pereira desloca o foco do procedimento para o resultado: é esse deslocamento que [tema] coloca à prova.",
      fechamento:
        "Modernizar [recorte] exige medir o serviço entregue ao cidadão — sem, no entanto, transformar eficiência em justificativa para redução de direitos.",
      recortes: ["digitalização do serviço público", "avaliação de políticas públicas", "desburocratização e acesso a direitos"],
    },
    /* ---------------------------------------------------------------- */
    /* Ética                                                             */
    /* ---------------------------------------------------------------- */
    {
      id: "ETI09",
      leitura:
        "Arendt não descreve monstros, descreve funcionários: a banalidade do mal é a adesão irrefletida a rotinas destrutivas. O mal pode ser executado por quem apenas cumpre o expediente.",
      mecanismo:
        "O conceito explica a persistência de práticas cruéis em instituições: cada pessoa faz a parte que lhe cabe, ninguém se sente responsável pelo conjunto. O antidoto é o pensamento crítico e a responsabilidade individual.",
      amarrar:
        "Serve para temas de violência institucional, corrupção cotidiana e preconceito. É uma citação que exige ligação concreta — sem ela, vira frase de efeito.",
      abertura:
        "A banalidade do mal, como descreveu Hannah Arendt, é a execução irrefletida de rotinas destrutivas: [tema] se sustenta na naturalização, e não no monstro.",
      fechamento:
        "Romper com [recorte] exige que os agentes públicos pensem sobre o efeito do próprio expediente — é aí que a ética deixa de ser ornamento.",
      recortes: ["violência institucional", "corrupção cotidiana e pequenos desvios", "preconceito e naturalização"],
    },
    /* ---------------------------------------------------------------- */
    /* Cultura                                                           */
    /* ---------------------------------------------------------------- */
    {
      id: "CUL11",
      leitura:
        "Bourdieu mostra que capital cultural se herda: gosto, repertório e acesso à arte funcionam como mecanismos de distinção entre classes, e não como talento natural.",
      mecanismo:
        "Se museu, teatro e livro circulam em famílias escolarizadas, a política cultural gratuita não basta: é preciso mediação — escola, biblioteca, formação de público. Sem isso, o acesso formal esconde a barreira simbólica.",
      amarrar:
        "Use em temas de acesso à cultura e elite artística. A citação sustenta a tese de que democratizar é criar público, não apenas abrir a porta.",
      abertura:
        "O capital cultural, como demonstrou Pierre Bourdieu, distribui-se desigualmente entre as classes: [tema] não é questão de gosto, é de acesso.",
      fechamento:
        "Democratizar [recorte] exige mediação e formação de público — abrir as portas não basta quando o corredor é estreito.",
      recortes: ["acesso à cultura e equipamentos públicos", "financiamento cultural e diversidade", "literatura e formação de leitores"],
    },
    /* ---------------------------------------------------------------- */
    /* Trabalho                                                          */
    /* ---------------------------------------------------------------- */
    {
      id: "TRA04",
      leitura:
        "Byung-Chul Han descreve o trabalhador que se explora: na sociedade do desempenho, a pessoa assume as metas da empresa como projeto próprio e se cobra por elas.",
      mecanismo:
        "O mecanismo é a internalização da vigilância: não há mais gerente apontando o relógio, há o próprio sujeito se avaliando. Por isso o adoecimento mental aparece como fracasso pessoal, e não como efeito do arranjo produtivo.",
      amarrar:
        "Perfeita para saúde mental no trabalho, uberização e metas abusivas. O argumento é que a pressão não vem de fora, vem de um jeito de trabalhar que colonizou o descanso.",
      abertura:
        "Na sociedade do desempenho descrita por Byung-Chul Han, o trabalhador é simultaneamente explorador e explorado de si mesmo: é essa lógica que está por trás de [tema].",
      fechamento:
        "Enfrentar [recorte] exige limite coletivo — jornada, meta e direito —, porque a automotivação não protege ninguém do próprio cansaço.",
      recortes: ["saúde mental e metas abusivas", "uberização e direitos trabalhistas", "jornada excessiva e desconexão"],
    },
    /* ---------------------------------------------------------------- */
    /* Segurança Pública                                                 */
    /* ---------------------------------------------------------------- */
    {
      id: "SEG04",
      leitura:
        "Foucault não diz que a prisão é inútil; diz que ela produz aquilo que finge combater — reincidência e seleção dos punidos. A instituição funciona para outra finalidade.",
      mecanismo:
        "O argumento é sobre efeito, não intenção: se a pena não ressocializa e o preso sai pior, o sistema penal está operando como filtro social. Isso explica por que o encarceramento em massa não reduz crime.",
      amarrar:
        "Use em temas de encarceramento, ressocialização e política de drogas. Ligue ao recorte com dado: a crítica ganha força quando mostra o número.",
      abertura:
        "Michel Foucault observou que a prisão não diminui a criminalidade; antes, fabrica a reincidência: [tema] não se resolve apenas endurecendo a pena.",
      fechamento:
        "Se a prisão seleciona em vez de ressocializar, [recorte] exige alternativa penal e política social — não mais muro.",
      recortes: ["encarceramento em massa e reincidência", "política de drogas e seletividade penal", "ressocialização e trabalho no cárcere"],
    },
    /* ---------------------------------------------------------------- */
    /* Infância e Juventude                                              */
    /* ---------------------------------------------------------------- */
    {
      id: "INF01",
      leitura:
        "Piaget descreve o adolescente como alguém que se insere no mundo adulto por projetos: é o programa de vida, e não o diploma, que dá direção ao desejo de pertencer.",
      mecanismo:
        "Se o projeto é o meio de entrada, a ausência de horizonte — escola que expulsa, primeiro emprego que não vem — produz exclusão subjetiva, não apenas econômica. Política para juventude é política de projeto.",
      amarrar:
        "Boa para temas de evasão no ensino médio, primeiro emprego e juventude. A citação sustenta a tese de que faltar projeto é o mecanismo da evasão.",
      abertura:
        "Jean Piaget observou que o adolescente se insere na sociedade adulta por meio de projetos: quando [tema] impede esse projeto, a exclusão atinge a própria construção do futuro.",
      fechamento:
        "Garantir [recorte] exige oferecer horizonte — escola, cultura e trabalho com sentido —, porque é pelo projeto que a juventude entra na vida pública.",
      recortes: ["evasão no ensino médio", "primeiro emprego e aprendizagem", "juventude e políticas de cultura e esporte"],
    },
    /* ---------------------------------------------------------------- */
    /* Idoso                                                             */
    /* ---------------------------------------------------------------- */
    {
      id: "IDO02",
      leitura:
        "Beauvoir escreve “os velhos são os outros”: envelhecer é sempre algo que se atribui a alguém distante de nós. A frase expõe o etarismo como recusa de reconhecer a própria finitude.",
      mecanismo:
        "O mecanismo é a projeção: ao tratar o idoso como estrangeiro, a sociedade se autoriza a afastá-lo do convívio, do trabalho e das decisões. O etarismo não é falta de respeito; é uma forma de organização.",
      amarrar:
        "Abertura para temas de etarismo, envelhecimento e cuidado. Serve para deslocar o problema do “cuidar dos velhos” para o “como tratamos quem envelhece”.",
      abertura:
        "“Os velhos são os outros”, escreveu Simone de Beauvoir: o etarismo começa quando a velhice é empurrada para longe de nós — e é isso que sustenta [tema].",
      fechamento:
        "Enfrentar [recorte] exige reconhecer a velhice como parte da vida comum, e não como problema de outra pessoa.",
      recortes: ["etarismo e mercado de trabalho", "envelhecimento e políticas de cuidado", "solidão e convivência intergeracional"],
    },
    /* ---------------------------------------------------------------- */
    /* Pessoa com Deficiência                                            */
    /* ---------------------------------------------------------------- */
    {
      id: "PCD08",
      leitura:
        "Debora Diniz apresenta o modelo social da deficiência: a deficiência não é tragédia pessoal, é resultado de barreiras que a sociedade ergue e mantém.",
      mecanismo:
        "O deslocamento é decisivo: se a barreira é social, a solução é acessibilidade e não caridade. A LBI (Lei 13.146/2015) adota esse modelo ao tratar acessibilidade como direito, e não como favor.",
      amarrar:
        "Use em temas de inclusão, acessibilidade e capacitismo. A citação exige que o recorte seja lido como questão de desenho institucional.",
      abertura:
        "Pelo modelo social, como explica Debora Diniz, a deficiência não é tragédia pessoal, mas o resultado de barreiras sociais: é isso que [tema] expõe.",
      fechamento:
        "Garantir [recorte] exige eliminar barreiras — arquitetônicas, atitudinais e digitais —, porque o problema está no ambiente, não na pessoa.",
      recortes: ["acessibilidade urbana e transporte", "inclusão no mercado de trabalho", "educação inclusiva e capacitismo"],
    },
    /* ---------------------------------------------------------------- */
    /* Igualdade de Gênero                                               */
    /* ---------------------------------------------------------------- */
    {
      id: "GEN06",
      leitura:
        "Silvia Federici mostra que o trabalho de cuidado — casa, filhos, cozinha — é o que sustenta a economia formal, e que ele foi historicamente atribuído às mulheres sem remuneração.",
      mecanismo:
        "Se o cuidado não é pago, não é contabilizado; se não é contabilizado, a desigualdade de gênero permanece uma medida invisível. Licença parental e creche, mais que discurso, são o que altera esse arranjo.",
      amarrar:
        "Serve para temas de desigualdade salarial, jornada dupla e economia do cuidado. A citação exige amarração numérica: sem ela, o argumento fica abstrato.",
      abertura:
        "O trabalho de cuidado não remunerado, como mostra Silvia Federici, sustenta a economia formal: sem ele, [tema] não se explica.",
      fechamento:
        "Corrigir [recorte] exige reconhecer o cuidado — creche, licença e remuneração —, e não apenas campanha sobre divisão de tarefas.",
      recortes: ["desigualdade salarial de gênero", "economia do cuidado e creche", "jornada dupla e carreira feminina"],
    },
    /* ---------------------------------------------------------------- */
    /* Urbanismo e Moradia                                               */
    /* ---------------------------------------------------------------- */
    {
      id: "URB03",
      leitura:
        "Lefebvre define o direito à cidade como direito coletivo de usufruir e transformar o espaço urbano — não apenas de circular por ele. É um direito político, não uma servidão de mobilidade.",
      mecanismo:
        "O contra-argumento é a gentrificação: quando o espaço é tratado como ativo, quem produz a cidade não pode habitá-la. O direito à cidade pede planejamento participativo e função social da propriedade.",
      amarrar:
        "Use em temas de gentrificação, moradia e mobilidade. A citação alinha-se ao Estatuto da Cidade (Lei 10.257/2001) e a escrever “direito à cidade” já sinaliza leitura.",
      abertura:
        "Para Henri Lefebvre, o direito à cidade é o direito coletivo de usufruir e transformar o espaço urbano — é esse direito que [tema] coloca em xeque.",
      fechamento:
        "Garantir [recorte] exige planejamento participativo e função social da propriedade, não apenas mais viaduto.",
      recortes: ["gentrificação e expulsão da população pobre", "déficit habitacional", "mobilidade urbana e periferias"],
    },
    /* ---------------------------------------------------------------- */
    /* Comunicação e Ciência                                             */
    /* ---------------------------------------------------------------- */
    {
      id: "COM01",
      leitura:
        "Sagan separa ciência de enciclopédia: ela é um modo de pensar — duvidar, testar, corrigir. Quem confunde ciência com coleção de fatos confunde também a autoridade que ela tem.",
      mecanismo:
        "O argumento é epistemológico: sem método público, não há como distinguir evidência de opinião. É esse vácuo que a desinformação ocupa — não falta de informação, falta de critério para avaliá-la.",
      amarrar:
        "Boa para temas de negacionismo, desinformação e educação científica. Ligue ao recorte mostrando a disputa por critério, não apenas por conteúdo.",
      abertura:
        "Para Carl Sagan, a ciência é mais do que um corpo de conhecimentos: é um modo de pensar — e é esse modo que [tema] coloca em disputa.",
      fechamento:
        "Combater [recorte] exige ensinar critério, não só transmitir informação — porque a dúvida metódica é o que a desinformação não suporta.",
      recortes: ["negacionismo científico", "desinformação e checagem de fatos", "educação midiática e letramento digital"],
    },
  ];

  /**
   * Índice rápido por id. O app combina com citacoes.json em tempo de execução;
   * aqui não há cópia da citação, apenas a interpretação.
   */
  const POR_ID = Object.create(null);
  for (const r of REPERTORIOS) POR_ID[r.id] = r;

  function de(id) {
    return POR_ID[id] || null;
  }

  function lista() {
    return REPERTORIOS.slice();
  }

  /* Quais ids do banco existem no acervo? Usado pelo validador e pelos testes. */
  function comCitacao(citacoes) {
    const ids = new Set((citacoes || []).map((q) => q.id));
    return REPERTORIOS.filter((r) => ids.has(r.id));
  }

  window.Repertorios = { REPERTORIOS, POR_ID, de, lista, comCitacao };
})();
