/**
 * Temas: o treino do recorte, que é onde mais gente perde nota.
 *
 * A FCC pune fuga total ao tema com zero e tangenciamento com perda em
 * "recorte temático" (2,00 dos 10). O que raramente se treina é a decisão
 * anterior à redação: dado um tema largo, QUAL recorte eu vou defender?
 *
 * Cada tema aqui traz:
 *   - enunciado: como a banca costuma formular;
 *   - armadilha:  o recorte fácil que tangencia (e por quê);
 *   - recortes:   três caminhos defensáveis, cada um com:
 *       tese     — a frase que a introdução vai fechar;
 *       porque   — o que torna o recorte defensável;
 *       repertorio — IDs do acervo que sustentam esse recorte;
 *       risco    — onde esse caminho pode escorregar.
 *
 * Nada aqui escreve a redação: são decisões de projeto, para o candidato
 * escolher e depois montar com o próprio texto.
 */
(function () {
  "use strict";

  const TEMAS = [
    {
      id: "saude-mental-trabalho",
      eixo: "Saúde",
      enunciado: "Desafios para a promoção da saúde mental no ambiente de trabalho no Brasil contemporâneo",
      armadilha:
        "“As pessoas precisam se cuidar mais.” Esse recorte culpa o trabalhador e não chega à banca como problema público — tangencia o tema, porque a proposta era discutir o ambiente, não o indivíduo.",
      recortes: [
        {
          chave: "metas",
          titulo: "A meta como mecanismo de adoecimento",
          tese: "A gestão por metas transformou o adoecimento psíquico em fracasso individual, quando ele é efeito de um modelo produtivo.",
          porque:
            "Sustenta progressão clara: descreve o mecanismo (meta internalizada), mostra o efeito (sofrimento lido como incompetência) e cobra a política (limite de jornada, fiscalização).",
          repertorio: ["TRA04", "SAU14", "TRA22"],
          risco: "Não transformar a análise em desabafo: sem dado ou norma, a frase fica no senso comum.",
        },
        {
          chave: "afastamento",
          titulo: "O afastamento como indicador de política pública",
          tese: "O crescimento dos afastamentos por transtornos mentais expõe a insuficiência da fiscalização das condições de trabalho, não a fragilidade dos trabalhadores.",
          porque:
            "Desloca o debate para o que o Estado mede e regula. Permite usar dado, norma e conceito de determinantes sociais no mesmo parágrafo.",
          repertorio: ["SAU02", "TRA04", "TRA08"],
          risco: "Dado sem interpretação vira enfeite: diga o que o número revela, não só o número.",
        },
        {
          chave: "genero-cuidado",
          titulo: "A jornada dupla como recorte de gênero",
          tese: "A saúde mental da trabalhadora brasileira é agravada pela dupla jornada: o cuidado não remunerado consome o tempo que o descanso exigiria.",
          porque:
            "Recorte específico e defensável, com repertório sólido de gênero e trabalho. Mostra que o tema tem camadas — e que você sabe escolher uma.",
          repertorio: ["GEN06", "TRA04", "SAU02"],
          risco: "Precisa amarrar explicitamente ao enunciado, senão escorrega para “desigualdade de gênero” em geral.",
        },
      ],
    },
    {
      id: "desinformacao",
      eixo: "Comunicação e Ciência",
      enunciado: "Caminhos para conter a desinformação e preservar a qualidade do debate público no Brasil",
      armadilha:
        "“A internet é perigosa.” Colocar a culpa na tecnologia não é recorte: é constatação vaga. A banca cobra o mecanismo — quem se beneficia e como a informação circula.",
      recortes: [
        {
          chave: "modelo-negocio",
          titulo: "O modelo de negócio da atenção",
          tese: "A desinformação é rentável: o modelo de negócio que converte atenção em receita remunera o conteúdo mais extremo, e não o mais verificado.",
          porque:
            "Explica o mecanismo econômico, permite usar Zuboff e O'Neil e termina em regulação de plataformas — uma proposta concreta, não um apelo moral.",
          repertorio: ["TEC06", "COM09", "COM10"],
          risco: "Não confundir regulação com censura: diga o que se regula (a circulação paga e o algoritmo), não a opinião.",
        },
        {
          chave: "esfera-publica",
          titulo: "A erosão da esfera pública",
          tese: "Sem imprensa livre e critério público de verificação, o debate se degrada em disputa de versões — e a democracia perde a base comum para decidir.",
          porque:
            "Recorte político e conceitual, com Habermas, Arendt e a Constituição. Bom para quem domina a parte de democracia do acervo.",
          repertorio: ["DEM09", "COM02", "COM07"],
          risco: "Fica abstrato se não descer ao exemplo concreto de circulação de conteúdo falso.",
        },
        {
          chave: "letramento",
          titulo: "O letramento midiático como política educacional",
          tese: "Ensinar a checar fonte e a reconhecer algoritmo é política de longo prazo, e não paliativo: sem formação, a checagem não alcança quem mais precisa.",
          porque:
            "Defende o longo prazo contra a saída fácil do bloqueio. Permite usar Sagan e a UNESCO e fechar com educação.",
          repertorio: ["COM01", "COM10", "EDU02"],
          risco: "Não pode virar “a educação resolve tudo”: lembre que Freire diz que ela é necessária, não suficiente.",
        },
      ],
    },
    {
      id: "etarismo",
      eixo: "Idoso",
      enunciado: "Desafios para combater o etarismo e garantir o envelhecimento digno no Brasil",
      armadilha:
        "“Precisamos respeitar os idosos.” Respeito é disposição individual; a banca pede o arranjo institucional que produz o abandono — previdência, cidade, trabalho, cuidado.",
      recortes: [
        {
          chave: "trabalho",
          titulo: "A expulsão do idoso do mercado de trabalho",
          tese: "O etarismo opera como filtro econômico: ao tratar a idade como obsolescência, o mercado expulsa quem ainda tem projeto e transforma experiência em custo.",
          porque:
            "Recorte concreto com repertório de Beauvoir, Butler (Why Survive) e do artigo 230 da Constituição.",
          repertorio: ["IDO02", "IDO13", "IDO09"],
          risco: "Não generalizar a partir de experiência pessoal: o argumento precisa valer para qualquer leitor.",
        },
        {
          chave: "cidade",
          titulo: "A cidade que não cabe no corpo idoso",
          tese: "A cidade foi desenhada para o corpo jovem e produtivo: calçada quebrada, banco removido e transporte inacessível transformam envelhecer em confinamento.",
          porque:
            "Ótimo encaixe com urbanismo e acessibilidade, temas que dividem eixo com o acervo. Fecha em política urbana concreta.",
          repertorio: ["URB03", "URB04", "IDO08"],
          risco: "Precisa voltar ao tema do etarismo, senão a redação passa a ser sobre mobilidade.",
        },
        {
          chave: "cuidado",
          titulo: "O cuidado como direito, não como dever de família",
          tese: "Tratar o cuidado como obrigação privada empurra as famílias — sobretudo as mulheres — para uma tarefa que o Estado não assume, e a conta recai sobre quem envelhece e quem cuida.",
          porque:
            "Cruza idoso, gênero e serviço público; permite usar Beauvoir, a OMS (envelhecimento ativo) e Federici.",
          repertorio: ["IDO02", "IDO08", "GEN06"],
          risco: "É o recorte mais denso: se o tempo for curto, os dois primeiros custam menos.",
        },
      ],
    },
    {
      id: "desigualdade-racial",
      eixo: "Direitos Humanos",
      enunciado: "Caminhos para enfrentar o racismo estrutural e ampliar a igualdade racial no Brasil",
      armadilha:
        "“O racismo é uma questão de educação familiar.” Reduzir a estrutura à criação individual é o inverso do que o enunciado pede — e o corretor reconhece o desvio.",
      recortes: [
        {
          chave: "trabalho",
          titulo: "O mercado de trabalho como reprodutor",
          tese: "A desigualdade racial se reproduz no mercado: a triagem de currículos e a distribuição de cargos transformam cor em destino profissional.",
          porque:
            "Concreto, mensurável e com repertório jurídico disponível (Constituição, Lei 9.029/1995, igualdade salarial).",
          repertorio: ["DDH12", "TRA18", "DES13"],
          risco: "Sem dado que sustente a afirmação, a frase parece opinião. Use um número.",
        },
        {
          chave: "seguranca",
          titulo: "A seletividade da violência estatal",
          tese: "A violência estatal tem cor: a seletividade das abordagens e do encarceramento mostra que o racismo estrutura a política de segurança.",
          porque:
            "Permite usar Foucault, Silvio Almeida e a ADPF 635 com amarração precisa entre mecanismo e política pública.",
          repertorio: ["DDH12", "SEG04", "SEG14"],
          risco: "Exige cuidado com generalizações: sem número, a assertiva fica fácil de contestar.",
        },
        {
          chave: "memoria",
          titulo: "O mito da democracia racial como obstáculo",
          tese: "O mito da democracia racial não é ingenuidade: é o mecanismo que impede o país de reconhecer a própria herança escravista e, com isso, de corrigi-la.",
          porque:
            "Recorte histórico-argumentativo forte, com Abdias do Nascimento e Jessé Souza. Permite uma conclusão sobre memória e política pública.",
          repertorio: ["DES13", "DDH02", "DDH15"],
          risco: "Cuidado para não ficar só no passado: o recorte precisa explicar o presente.",
        },
      ],
    },
    {
      id: "dados-ia",
      eixo: "Tecnologia",
      enunciado: "Os limites éticos da inteligência artificial e da proteção de dados na sociedade brasileira",
      armadilha:
        "“A tecnologia facilita a vida.” Não é sequer tese, é constatação. Se o enunciado fala em limites éticos, a redação precisa dizer quais limites e por que eles importam.",
      recortes: [
        {
          chave: "vigilancia",
          titulo: "A vigilância como modelo de negócio",
          tese: "A coleta massiva de dados não é efeito colateral da inovação: é o produto. Sem regra que limite a extração, o usuário financia a própria vigilância.",
          porque: "Tem mecanismo, repertório e proposta (LGPD, fiscalização) — a tríade que fecha uma redação.",
          repertorio: ["TEC06", "TEC03", "TEC11"],
          risco: "Não citar lei sem dizer o que ela garante: a leitura do artigo vale mais que o número.",
        },
        {
          chave: "algoritmo",
          titulo: "A opacidade que decide",
          tese: "Algoritmos opacos decidem crédito, vaga e visibilidade sem prestar contas, o que desloca uma decisão pública para um sistema que ninguém audita.",
          porque:
            "Poderoso em temas de reconhecimento facial e triagem. Permite usar O'Neil e fechar em transparência algorítmica.",
          repertorio: ["TEC13", "TEC03", "TEC12"],
          risco: "É o recorte mais técnico: use a tecnologia só na medida em que ela produz um efeito social.",
        },
        {
          chave: "trabalho",
          titulo: "A automação e o trabalhador sem lugar",
          tese: "A automação não elimina só tarefas: ela reposiciona pessoas. Sem política de requalificação, a inovação distribui o ganho para o capital e a perda para quem trabalha.",
          porque: "Encosta no eixo Trabalho, que tem 26 citações, e permite conclusão propositiva.",
          repertorio: ["TEC13", "TRA07", "TRA04"],
          risco: "Evite determinismo (“as máquinas vão acabar com tudo”): mostre o arranjo político, não a fatalidade.",
        },
      ],
    },
    {
      id: "moradia-rua",
      eixo: "Urbanismo e Moradia",
      enunciado: "Desafios para enfrentar o déficit habitacional e a população em situação de rua nas metrópoles brasileiras",
      armadilha:
        "“Construir mais casas.” Sem dizer onde, para quem e com que critério, o recorte não sustenta a proposta — porque o déficit não é só de unidades, é de localização e acesso.",
      recortes: [
        {
          chave: "aluguel",
          titulo: "O aluguel como porta de saída",
          tese: "O déficit habitacional hoje é de aluguel, não só de propriedade: sem locação social, a política pública continuará atendendo apenas quem já foi muito excluído.",
          porque: "Recorte preciso, com repertório novo (Rolnik) e proposta que não se confunde com construção de conjuntos.",
          repertorio: ["URB05", "URB03", "URB02"],
          risco: "É o mais fácil de confundir com programa de governo: foque no mecanismo de exclusão, não na sigla.",
        },
        {
          chave: "financeirizacao",
          titulo: "A moradia como ativo financeiro",
          tese: "Quando a moradia vira ativo, a cidade produz despejo: o que se valoriza no balanço se desvaloriza na vida de quem mora.",
          porque: "Permite usar Lefebvre e Rolnik e fecha em função social da propriedade.",
          repertorio: ["URB03", "URB05", "URB09"],
          risco: "Precisa amarrar ao déficit: o argumento financeiro só vale se mostrar quem fica sem casa.",
        },
        {
          chave: "cidade-ilegal",
          titulo: "A cidade que não cabe no mapa",
          tese: "A informalidade urbana não é acaso: é o resultado de uma cidade legal que exclui quem constrói sem escritura — e que depois trata essa construção como problema.",
          porque:
            "Traz Maricato e Milton Santos e permite discutir regularização fundiária como política pública, não favor.",
          repertorio: ["URB06", "URB15", "URB14"],
          risco: "É o mais conceitual — ótimo para quem tem repertório, perigoso para quem tem pressa.",
        },
      ],
    },
    {
      id: "educacao-financiamento",
      eixo: "Educação",
      enunciado: "Caminhos para reduzir a evasão escolar e garantir a permanência no ensino médio no Brasil",
      armadilha:
        "“O aluno desiste porque não quer estudar.” A explicação individual esconde o mecanismo: se a escola não sustenta a permanência, a evasão é resposta, não falha moral.",
      recortes: [
        {
          chave: "renda",
          titulo: "A permanência como política de renda",
          tese: "O jovem não abandona a escola por desinteresse: abandona quando precisa trabalhar. Sem auxílio que substitua a renda, a frequência é um luxo.",
          porque: "Direto, com dado possível e proposta clara (bolsa, transporte, alimentação).",
          repertorio: ["EDU02", "DES06", "INF01"],
          risco: "Sem dado local, soa genérico: use a relação entre renda e evasão com número ou exemplo concreto.",
        },
        {
          chave: "projeto",
          titulo: "A escola sem projeto de futuro",
          tese: "O adolescente entra na vida adulta por projetos: quando a escola não oferece horizonte — arte, esporte, primeiro emprego —, ela perde a razão para quem precisa escolher.",
          porque: "Permite Piaget e um encaixe com cultura e juventude; rende uma conclusão sobre o sentido da escola.",
          repertorio: ["INF01", "INF03", "EDU09"],
          risco: "Evite romantizar “dar sentido”: proponha o que a escola faz concretamente.",
        },
        {
          chave: "docente",
          titulo: "A precarização que empurra o aluno",
          tese: "A evasão tem endereço profissional: rotatividade docente e turmas superlotadas tornam impossível construir vínculo — e sem vínculo não há permanência.",
          porque: "Traz o repertório de valorização de professores e permite uma proposição orçamentária concreta.",
          repertorio: ["EDU06", "EDU13", "EDU05"],
          risco: "Não transformar em defesa corporativa: o argumento é sobre o aluno, não sobre o salário em si.",
        },
      ],
    },
  ];

  const POR_ID = Object.create(null);
  for (const t of TEMAS) POR_ID[t.id] = t;

  function lista() {
    return TEMAS.slice();
  }

  function de(id) {
    return POR_ID[id] || null;
  }

  window.Temas = { TEMAS, POR_ID, lista, de };
})();
