/**
 * Aprender: curso de construção de redação.
 *
 * Módulo independente de app.js. Todo o conteúdo pedagógico vive aqui, para
 * que o acervo (app.js) e o ensino (licoes.js) evoluam sem se misturar.
 *
 * Princípio editorial: cada lição termina em uma verificação que o app
 * CONSEGUE fazer — contar linhas, conferir se um conectivo combina com a
 * relação pedida, verificar se um slot do parágrafo foi preenchido. Nada
 * aqui promete julgar qualidade argumentativa, que exigiria um modelo de
 * linguagem. Onde o app não alcança, a lição diz isso ao usuário.
 */
(function () {
  "use strict";

  /* ---------------------------------------------------------------- */
  /* Conteúdo                                                          */
  /* ---------------------------------------------------------------- */

  const MODULOS = [
    {
      id: "fundamentos",
      titulo: "O que a banca quer",
      resumo: "Antes de escrever: a estrutura que a FCC pontua de fato.",
      licoes: [
        {
          id: "estrutura-fcc",
          titulo: "A redação em 4 parágrafos",
          criterio: "progressão textual — 3,00 dos 10 pontos",
          html: `
            <p>A redação do TRT é um <strong>texto dissertativo-argumentativo</strong> de 20 a 30 linhas.
            Não existe estrutura obrigatória em lei, mas existe uma que os corretores reconhecem em segundos:</p>
            <table class="licao-tabela">
              <thead><tr><th>Parágrafo</th><th>Função</th><th>Linhas</th></tr></thead>
              <tbody>
                <tr><td>Introdução</td><td>Contextualiza, apresenta o recorte e fecha com a tese</td><td>5–7</td></tr>
                <tr><td>Desenvolvimento 1</td><td>Primeiro argumento, explicado</td><td>8–10</td></tr>
                <tr><td>Desenvolvimento 2</td><td>Segundo argumento, <em>diferente</em> do primeiro</td><td>8–10</td></tr>
                <tr><td>Conclusão</td><td>Retoma a tese e fecha ligando a síntese aos argumentos</td><td>5–7</td></tr>
              </tbody>
            </table>
            <p class="licao-alerta"><strong>O que mais pesa:</strong> o Tema vale 7,00 dos 10 pontos. A gramática inteira vale 0,60.
            Escrever "bonito" com um recorte fraco perde para escrever simples com um recorte preciso.</p>
            <p>Um estudo de caso (Analista Judiciária e Oficial de Justiça) <strong>não</strong> exige introdução e conclusão:
            o que pontua é a solução do caso, na ordem problema → fundamento → solução.</p>
          `,
        },
        {
          id: "tema-recorte",
          titulo: "Recorte temático: o erro que custa mais caro",
          criterio: "recorte temático — 2,00 + interpretação — 2,00",
          html: `
            <p>Tangenciar o tema é tratá-lo pela metade. A banca reduz a nota proporcionalmente quando a abordagem
            é <em>tangencial, parcial ou diluída em divagações</em>.</p>
            <div class="licao-comparacao">
              <div class="licao-ruim">
                <h4>Tema: "Desafios da saúde mental no trabalho"</h4>
                <p><strong>Tangencial:</strong> "A saúde no Brasil enfrenta graves problemas, e o SUS atende milhões..."</p>
                <p class="licao-porque">Falou de saúde, não de <em>saúde mental</em>, e não de <em>trabalho</em>.</p>
              </div>
              <div class="licao-bom">
                <h4>Mesmo tema</h4>
                <p><strong>Preciso:</strong> "O adoecimento psíquico ligado ao trabalho cresceu com a cobrança por produtividade..."</p>
                <p class="licao-porque">Cobre as duas palavras-chave do tema e já aponta a causa.</p>
              </div>
            </div>
            <p class="licao-truque"><strong>Teste de 10 segundos:</strong> liste as palavras-chave do tema. Se a sua tese
            não contém todas elas (ou sinônimos diretos), o recorte está incompleto.</p>
          `,
        },
      ],
    },
    {
      id: "introducao",
      titulo: "Introdução",
      resumo: "Cinco movimentos em um parágrafo, terminando na tese.",
      licoes: [
        {
          id: "movimentos-intro",
          titulo: "Os cinco movimentos da introdução",
          criterio: "progressão textual — 3,00",
          html: `
            <p>As introduções de nota máxima não são criativas: são <strong>completas</strong>. Cinco movimentos, nesta ordem:</p>
            <ol class="licao-passos">
              <li><strong>Tópico frasal</strong> — a ideia do parágrafo em uma frase, sem rodeio.</li>
              <li><strong>Contextualização</strong> — o dado, o fato ou a obra que situa o problema.</li>
              <li><strong>Apresentação do tema</strong> — a tradução do repertório para o recorte pedido.</li>
              <li><strong>Consequência</strong> — por que isso importa para a vida coletiva.</li>
              <li><strong>Tese</strong> — o ponto de vista que os dois desenvolvimentos vão provar.</li>
            </ol>
            <div class="licao-exemplo">
              <p class="licao-exemplo-titulo">Exemplo comentado</p>
              <p><span class="licao-marca">①</span> O trabalho deixou de ser apenas fonte de renda para se tornar fonte de adoecimento.
              <span class="licao-marca">②</span> Segundo a OMS, não há saúde sem saúde mental.
              <span class="licao-marca">③</span> No Brasil, essa relação aparece no aumento dos afastamentos por transtornos psíquicos.
              <span class="licao-marca">④</span> O custo recai sobre o trabalhador, sua família e o sistema previdenciário.
              <span class="licao-marca">⑤</span> É preciso reconhecer que a cobrança ilimitada por produtividade transforma o adoecimento em método de gestão.</p>
            </div>
            <p class="licao-alerta"><strong>Não anuncie dois argumentos e desenvolva só um.</strong> Se a introdução
            promete dois caminhos, os dois precisam aparecer.</p>
          `,
        },
      ],
    },
    {
      id: "desenvolvimento",
      titulo: "Desenvolvimento",
      resumo: "O parágrafo que ganha ou perde a redação inteira.",
      licoes: [
        {
          id: "estrutura-paragrafo",
          titulo: "Tópico frasal, repertório, análise, fechamento",
          criterio: "progressão textual + interpretação crítica",
          html: `
            <p>Todo parágrafo de desenvolvimento tem quatro movimentos:</p>
            <ol class="licao-passos">
              <li><strong>Tópico frasal</strong> — anuncia o <em>argumento</em>, não o tema.</li>
              <li><strong>Repertório</strong> — a citação, o dado ou a lei que sustenta o argumento.</li>
              <li><strong>Análise</strong> — a explicação que liga o repertório ao recorte. <strong>É aqui que se ganha nota.</strong></li>
              <li><strong>Fechamento</strong> — amarra o parágrafo e prepara o próximo.</li>
            </ol>
            <div class="licao-comparacao">
              <div class="licao-ruim">
                <h4>Só citar</h4>
                <p>"Como disse Marx, o trabalho aliena. Portanto, o problema é grave."</p>
                <p class="licao-porque">Repertório legitimado, mas <em>não produtivo</em>: a citação não foi interpretada.</p>
              </div>
              <div class="licao-bom">
                <h4>Interpretar</h4>
                <p>"Como disse Marx, o trabalho aliena. Trazendo para o debate atual, a mesma lógica aparece na
                exigência de produtividade que trata o adoecimento psíquico como fraqueza individual."</p>
                <p class="licao-porque">A análise transforma a citação em argumento sobre o tema.</p>
              </div>
            </div>
            <p class="licao-alerta"><strong>A banca corta ponto</strong> do texto que "se detém predominantemente na citação
            de autores". Duas ou três citações bem interpretadas valem mais que seis citadas de passagem.</p>
          `,
        },
        {
          id: "d1-d2-diferentes",
          titulo: "D1 e D2 precisam ser diferentes de verdade",
          criterio: "progressão textual — 3,00",
          html: `
            <p>O erro mais comum: os dois desenvolvimentos cobrem a <strong>mesma dimensão</strong> com palavras diferentes.</p>
            <div class="licao-comparacao">
              <div class="licao-ruim">
                <h4>Repetição disfarçada</h4>
                <p><strong>D1:</strong> "As empresas cobram metas abusivas."</p>
                <p><strong>D2:</strong> "As corporações exigem resultados excessivos dos funcionários."</p>
                <p class="licao-porque">Mesma ideia, sinônimos trocados. Não houve progressão.</p>
              </div>
              <div class="licao-bom">
                <h4>Dimensões diferentes</h4>
                <p><strong>D1 (institucional):</strong> "As empresas cobram metas abusivas."</p>
                <p><strong>D2 (cultural):</strong> "A sociedade associa descanso a preguiça, e isso legitima a cobrança."</p>
                <p class="licao-porque">Um argumento econômico, outro cultural — o texto avança.</p>
              </div>
            </div>
            <p class="licao-truque"><strong>Teste:</strong> troque os parágrafos de lugar. Se o texto continuar fazendo sentido,
            eles não eram dois argumentos, eram um só repetido.</p>
          `,
        },
      ],
    },
    {
      id: "conclusao",
      titulo: "Conclusão",
      resumo: "A proposta de intervenção e o detalhamento que quase todos esquecem.",
      licoes: [
        {
          id: "proposta-completa",
          titulo: "Os cinco elementos da proposta",
          criterio: "progressão textual + conclusão ligada aos argumentos",
          html: `
            <p>A conclusão retoma a tese e apresenta a solução. Uma proposta completa responde a cinco perguntas:</p>
            <table class="licao-tabela">
              <thead><tr><th>Elemento</th><th>Pergunta</th><th>Exemplo</th></tr></thead>
              <tbody>
                <tr><td>Agente</td><td>Quem executa?</td><td>O Ministério Público do Trabalho</td></tr>
                <tr><td>Ação</td><td>O que será feito?</td><td>fiscalizar metas de produtividade abusivas</td></tr>
                <tr><td>Meio</td><td>Como?</td><td>por meio de auditorias periódicas nas empresas</td></tr>
                <tr><td>Finalidade</td><td>Para quê?</td><td>a fim de coibir o adoecimento por cobrança excessiva</td></tr>
                <tr><td>Detalhamento</td><td>Um detalhe concreto</td><td>com prioridade para setores de alta rotatividade</td></tr>
              </tbody>
            </table>
            <p class="licao-alerta"><strong>O detalhamento é o item mais esquecido</strong> e o que mais separa a nota
            máxima da mediana. Uma expressão basta: "com prioridade para...", "em parceria com...", "com monitoramento anual".</p>
            <p><strong>Proposta solta perde ponto.</strong> A intervenção precisa responder ao que foi argumentado nos
            desenvolvimentos, não a um problema genérico.</p>
          `,
        },
      ],
    },
    {
      id: "linguagem",
      titulo: "Conectivos e pontuação",
      resumo: "Coesão vale 1,60 — quase o triplo da morfossintaxe.",
      licoes: [
        {
          id: "conectivos",
          titulo: "Conectivos por relação de sentido",
          criterio: "coesão textual — 1,60",
          html: `
            <p>Conectivo não é enfeite: ele <strong>declara a relação lógica</strong> entre as ideias.
            Usar "portanto" sem conclusão real, ou "porém" sem oposição, custa pontos.</p>
            <table class="licao-tabela licao-tabela-conectivos">
              <thead><tr><th>Relação</th><th>Conectivos</th></tr></thead>
              <tbody>
                <tr><td>Adição</td><td>além disso, soma-se a isso, outrossim, não apenas... mas também</td></tr>
                <tr><td>Causa</td><td>porque, uma vez que, visto que, dado que, por conseguinte</td></tr>
                <tr><td>Contraste</td><td>entretanto, contudo, todavia, se de um lado... de outro, em contrapartida</td></tr>
                <tr><td>Conclusão</td><td>portanto, logo, assim, diante disso, em síntese</td></tr>
                <tr><td>Explicação</td><td>isto é, ou seja, vale dizer, com efeito</td></tr>
                <tr><td>Finalidade</td><td>a fim de, para que, com o objetivo de</td></tr>
              </tbody>
            </table>
            <p class="licao-alerta"><strong>Não repita o mesmo conectivo em parágrafos seguidos.</strong>
            Três "além disso" seguidos derrubam a nota de coesão, mesmo que cada um esteja correto isoladamente.</p>
          `,
          pratica: "conectivos",
        },
        {
          id: "pontuacao",
          titulo: "Pontuação: os erros que a banca marca",
          criterio: "morfossintaxe — 0,60",
          html: `
            <p>Pontuação vale pouco em pontos, mas é o critério mais <strong>visível</strong>: erros se repetem
            e chamam atenção na leitura.</p>
            <h4>Vírgula — onde NÃO usar</h4>
            <ul class="licao-lista">
              <li><strong>Entre sujeito e verbo.</strong> ✗ "Os trabalhadores, precisam de proteção."</li>
              <li><strong>Entre verbo e complemento.</strong> ✗ "A lei garante, o direito ao descanso."</li>
              <li><strong>Antes de "que" em oração restritiva.</strong> ✗ "As empresas, que cobram metas, adoecem." (com vírgulas, o sentido muda: todas as empresas)</li>
            </ul>
            <h4>Vírgula — onde USAR</h4>
            <ul class="licao-lista">
              <li><strong>Entre orações coordenadas ligadas por conjunção adversativa.</strong> "A lei existe, mas não é cumprida."</li>
              <li><strong>Isolando adjunto deslocado.</strong> "No Brasil, o adoecimento cresceu."</li>
              <li><strong>Isolando aposto explicativo.</strong> "A CLT, criada em 1943, já previa proteção."</li>
            </ul>
            <h4>Crase</h4>
            <p>Antes de substantivo feminino, quando o termo anterior exige a preposição <em>a</em>:
            "referente <strong>à</strong> lei", mas "obedecer <strong>a</strong> normas" (sem artigo, sem crase).
            <strong>Nunca</strong> antes de verbo, palavra masculina ou pronome pessoal.</p>
            <p class="licao-alerta"><strong>Regra prática:</strong> troque por "para a". Se "para a" funcionar, é crase.</p>
          `,
          pratica: "pontuacao",
        },
      ],
    },
    {
      id: "erros",
      titulo: "O que zera ou derruba",
      resumo: "Conhecer as regras de exclusão antes de treinar.",
      licoes: [
        {
          id: "zeros",
          titulo: "Nota zero: as causas previstas em edital",
          criterio: "eliminatório",
          html: `
            <ul class="licao-lista licao-lista-zero">
              <li>Fuga completa ao tema ou à modalidade de texto pedida</li>
              <li>Até 7 linhas escritas (o máximo é 30, o mínimo é 20)</li>
              <li>Texto em branco, ilegível ou não articulado verbalmente</li>
              <li>Assinatura ou qualquer marca que identifique o candidato</li>
              <li>Impropérios, desenhos ou formas propositais de anulação</li>
              <li><strong>Texto copiado de modelo disponível ao público</strong></li>
              <li>Não atender à grade de correção da banca</li>
            </ul>
            <p class="licao-alerta"><strong>Consequência prática:</strong> uma redação memorizada de um site é
            risco de zero. A sua redação precisa ser escrita por você, com a sua progressão de ideias.</p>
            <h4>Perdem ponto, mas não zeram</h4>
            <ul class="licao-lista">
              <li>Passar de 30 linhas ou ficar abaixo de 20</li>
              <li>Paráfrase dos textos de apoio em vez de discussão</li>
              <li>Conclusão com proposta desligada dos argumentos</li>
              <li>Sinais para marcar recuo de parágrafo</li>
            </ul>
          `,
        },
      ],
    },
  ];

  /* ---------------------------------------------------------------- */
  /* Laboratório de parágrafos: a "base genérica" que o usuário edita  */
  /* ---------------------------------------------------------------- */

  const MODELOS = {
    introducao: {
      titulo: "Introdução",
      linhas: "5 a 7 linhas",
      slots: [
        { key: "topico", label: "Tópico frasal", dica: "A ideia central em uma frase, sem rodeio.", exemplo: "O trabalho deixou de ser apenas fonte de renda para se tornar fonte de adoecimento." },
        { key: "contexto", label: "Contextualização", dica: "O dado, o fato ou a obra que situa o problema.", exemplo: "Segundo a OMS, não há saúde sem saúde mental." },
        { key: "tema", label: "Apresentação do tema", dica: "Traduza o repertório para o recorte pedido.", exemplo: "No Brasil, isso aparece no aumento dos afastamentos por transtornos psíquicos." },
        { key: "consequencia", label: "Consequência", dica: "Por que importa para a vida coletiva.", exemplo: "O custo recai sobre o trabalhador, sua família e a previdência." },
        { key: "tese", label: "Tese", dica: "O ponto de vista que os dois desenvolvimentos vão provar.", exemplo: "É preciso reconhecer que a cobrança ilimitada por produtividade transforma o adoecimento em método de gestão." },
      ],
    },
    desenvolvimento: {
      titulo: "Desenvolvimento",
      linhas: "8 a 10 linhas",
      slots: [
        { key: "topico", label: "Tópico frasal", dica: "Anuncie o ARGUMENTO, não o tema.", exemplo: "A cobrança por metas transformou o sofrimento psíquico em problema individual." },
        { key: "repertorio", label: "Repertório", dica: "A citação, o dado ou a lei que sustenta o argumento.", exemplo: "Para Marx, a desvalorização do mundo humano cresce com a valorização do mundo das coisas." },
        { key: "analise", label: "Análise", dica: "A explicação que liga repertório ao recorte. É aqui que se ganha nota.", exemplo: "Trazendo para o debate atual, a mesma lógica aparece quando o adoecimento é tratado como fraqueza de quem adoece." },
        { key: "fechamento", label: "Fechamento", dica: "Amarre o parágrafo e prepare o próximo.", exemplo: "Assim, o problema deixa de ser clínico e passa a ser de organização do trabalho." },
      ],
    },
    conclusao: {
      titulo: "Conclusão",
      linhas: "5 a 7 linhas",
      slots: [
        { key: "retomada", label: "Retomada da tese", dica: "Uma linha que recapitula o percurso.", exemplo: "Fica evidente, portanto, que o adoecimento psíquico é produzido pela forma de organizar o trabalho." },
        { key: "agente", label: "Agente", dica: "Quem executa a ação.", exemplo: "O Ministério Público do Trabalho" },
        { key: "acao", label: "Ação e meio", dica: "O que será feito e por qual via.", exemplo: "deve fiscalizar metas de produtividade abusivas por meio de auditorias periódicas" },
        { key: "finalidade", label: "Finalidade", dica: "O efeito esperado, ligado ao que foi argumentado.", exemplo: "a fim de coibir o adoecimento por cobrança excessiva" },
        { key: "detalhamento", label: "Detalhamento", dica: "O item mais esquecido: um detalhe concreto de execução.", exemplo: "com prioridade para setores de alta rotatividade" },
      ],
    },
  };

  /* Verificações objetivas: o que o app consegue conferir sem IA. */
  const CHECKS = {
    /* A pessoa escreveu alguma coisa? */
    preenchido(texto) {
      return String(texto || "").trim().length > 0;
    },

    contagemPalavras(texto) {
      const t = String(texto || "").trim();
      if (!t) return 0;
      return t.split(/\s+/).filter(Boolean).length;
    },

    /* Estimativa de linhas: ~10 palavras por linha manuscrita é o padrão
       de folha de concurso. Serve para alertar, não para medir. */
    estimarLinhas(texto) {
      return Math.max(1, Math.round(this.contagemPalavras(texto) / 10));
    },

    /* Conectivos repetidos: erro que a banca marca em coesão. */
    conectivosRepetidos(texto) {
      const lista = (window.Licoes && window.Licoes.CONECTIVOS) || [];
      const t = String(texto || "").toLowerCase();
      const achados = lista.filter((c) => t.includes(c.toLowerCase()));
      const contagem = {};
      for (const c of achados) contagem[c] = (t.match(new RegExp(c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")) || []).length;
      return Object.entries(contagem)
        .filter(([, n]) => n > 1)
        .map(([c, n]) => ({ conectivo: c, vezes: n }));
    },

    /* Crase antes de verbo ou palavra masculina: erro objetivo. */
    craseSuspeita(texto) {
      const t = String(texto || "");
      const achados = [];
      /* Cuidado: \b não funciona antes de caractere acentuado em JavaScript
         (à não é \w), então ancoramos em início ou espaço. */
      const antesDeVerbo = /(^|\s)(à|às)\s+([a-záéíóúâêôãõç]+(?:ar|er|ir|or))(?=\s|[.,;!?]|$)/gi;
      let m;
      while ((m = antesDeVerbo.exec(t))) {
        achados.push(`"${m[2]} ${m[3]}" — não se usa crase antes de verbo`);
      }
      return achados;
    },

    /* Vírgula entre sujeito e verbo.
       Heurística: procura "sujeito, verbo" dentro da mesma oração. Como toda
       regra de superfície, erra — por isso o app a apresenta como ALERTA, nunca
       como erro, e diz que pode falhar em orações intercaladas.
       A versão anterior só pegava sujeito com inicial maiúscula, o que deixava
       passar o caso mais comum ("os trabalhadores, precisam"). */
    virgulaSuspeita(texto) {
      const t = String(texto || "");
      const achados = [];

      /* Palavras que, antes da vírgula, sinalizam adjunto ou conectivo —
         não sujeito. */
      const ANTES_OK =
        /^(além|disso|outrossim|ademais|porém|contudo|entretanto|todavia|portanto|logo|assim|síntese|suma|fim|primeiro|primeira|segundo|segunda|lugar|sentido|forma|modo|ótica|contrapartida|geral|exemplo|caso|entanto|fato|verdade|seguida|vezes|momento|época|país|brasil|mundo|sociedade|estado|governo|hoje|ontem|amanhã|nunca|sempre)$/i;

      /* Palavras que, depois da vírgula, indicam que não vem verbo. */
      const DEPOIS_STOP = new Set([
        "a","o","as","os","um","uma","e","é","em","no","na","nos","nas","para","por","de","do",
        "da","dos","das","com","sem","que","se","não","mais","também","assim","como","entre",
        "sobre","até","já","ainda","muito","pouco","sempre","nunca","todo","toda","todos",
        "todas","este","esta","esse","essa","isso","aquilo","ele","ela","eles","elas","ao",
        "aos","à","às","pelo","pela","num","numa","porém","contudo","entretanto","todavia",
        "embora","quando","onde","porque","pois",
      ]);

      const segmentos = t.split(/[.!?;:\n]+/);
      for (const seg of segmentos) {
        /* Um segmento pode ter mais de uma vírgula ("Dessa forma, os jovens,
           precisam de apoio"): testa cada par consecutivo, não só o primeiro. */
        const partes = seg.split(",");
        for (let i = 0; i < partes.length - 1; i++) {
          const fim = (partes[i].trim().match(/([A-Za-zÁ-ÿ]+)$/) || [])[1];
          const inicio = (partes[i + 1].trim().match(/^([A-Za-zÁ-ÿ]+)/) || [])[1];
          if (!fim || !inicio) continue;
          const antes = fim;
          const depois = inicio;
        if (ANTES_OK.test(antes)) continue;
        if (DEPOIS_STOP.has(depois.toLowerCase())) continue;
        if (depois.length < 4) continue;
        /* Desinências que sugerem verbo (e não substantivo ou adjetivo). */
        if (!/(am|em|ou|ar|er|ir|ou|aram|eram|iram|ava|iam|eu|iu)$/i.test(depois)) continue;
        /* Particípio e advérbio não são verbo finito: "os dados, coletados". */
        if (/(ado|ada|idos|idas|mente)$/i.test(depois)) continue;
        achados.push(`"${antes}, ${depois}" — possível vírgula entre sujeito e verbo`);
        }
      }
      return achados;
    },
  };

  const CONECTIVOS = [
    "além disso", "outrossim", "ademais", "porém", "contudo", "entretanto", "todavia",
    "portanto", "logo", "assim", "diante disso", "em síntese", "por conseguinte",
    "porque", "uma vez que", "visto que", "dado que", "isto é", "ou seja", "com efeito",
    "a fim de", "para que", "com o objetivo de", "em contrapartida", "não apenas",
  ];

  window.Licoes = { MODULOS, MODELOS, CHECKS, CONECTIVOS };
})();
