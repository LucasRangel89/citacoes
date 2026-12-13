#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import {
  buildCitationsFromMarkdown,
  deriveTipoCitacao,
  loadAuthorsMetadata,
  parseMarkdownFile,
} from "./sync-markdown.mjs";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const JSON_PATH = path.join(ROOT, "citacoes.json");

function normalizeForDupCheck(str) {
  return String(str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Valida os bancos pedagógicos (repertorios.js, temas.js, revisao.js), que o
 * app carrega como scripts comuns. Usa vm para avaliá-los num contexto com
 * "window" mínimo, sem importar o app.js.
 */
async function validatePedagogico(data, errors) {
  const vm = await import("node:vm");
  const sandbox = { window: {} };
  sandbox.window.window = sandbox.window;
  const context = vm.createContext(sandbox);

  const lerModulo = (arquivo) => {
    const caminho = path.join(ROOT, arquivo);
    if (!fs.existsSync(caminho)) {
      errors.push(`Arquivo pedagógico ausente: ${arquivo}`);
      return false;
    }
    try {
      vm.runInContext(fs.readFileSync(caminho, "utf8"), context, { filename: arquivo });
      return true;
    } catch (err) {
      errors.push(`Falha ao avaliar ${arquivo}: ${err.message}`);
      return false;
    }
  };

  for (const mod of ["licoes.js", "repertorios.js", "temas.js", "revisao.js", "proposta.js", "decisao.js"]) {
    if (!lerModulo(mod)) return;
  }

  const win = sandbox.window;
  const ids = new Set(data.map((q) => q.id));
  const porId = new Map(data.map((q) => [q.id, q]));

  /* Repertórios: apontam para citações existentes e cobrem todos os eixos. */
  const reps = win.Repertorios ? win.Repertorios.lista() : [];
  if (reps.length < 18) errors.push(`repertorios.js: esperado ao menos 18 registros, obtidos ${reps.length}`);
  const eixosCobertos = new Set();
  for (const r of reps) {
    if (!ids.has(r.id)) {
      errors.push(`repertorios.js: ${r.id} não existe em citacoes.json`);
      continue;
    }
    eixosCobertos.add(porId.get(r.id).eixo);
    for (const campo of ["leitura", "mecanismo", "amarrar", "abertura", "fechamento"]) {
      if (typeof r[campo] !== "string" || r[campo].trim().length < 60) {
        errors.push(`repertorios.js [${r.id}]: campo "${campo}" ausente ou curto demais`);
      }
    }
    if (!Array.isArray(r.recortes) || r.recortes.length < 2) {
      errors.push(`repertorios.js [${r.id}]: ao menos dois recortes por citação`);
    }
    if (!/\[tema\]/.test(r.abertura || "")) {
      errors.push(`repertorios.js [${r.id}]: a abertura deve ter o marcador [tema]`);
    }
    /* A interpretação não pode virar redação pronta: nada de parágrafo corrido
       com mais de três frases nos campos de análise. */
    for (const campo of ["leitura", "mecanismo", "amarrar"]) {
      const frases = String(r[campo] || "").split(/[.!?]\s/).filter((f) => f.trim().length > 2);
      if (frases.length > 4) {
        errors.push(`repertorios.js [${r.id}]: "${campo}" tem ${frases.length} frases — virou texto pronto?`);
      }
    }
  }
  const eixosAcervo = new Set(data.map((q) => q.eixo));
  for (const eixo of eixosAcervo) {
    if (!eixosCobertos.has(eixo)) errors.push(`repertorios.js: nenhum repertório para o eixo "${eixo}"`);
  }

  /* Temas: três recortes distintos, com repertório existente. */
  const temas = win.Temas ? win.Temas.lista() : [];
  if (temas.length < 6) errors.push(`temas.js: esperado ao menos 6 temas, obtidos ${temas.length}`);
  for (const t of temas) {
    if (!t.enunciado || t.enunciado.length < 30) errors.push(`temas.js [${t.id}]: enunciado curto`);
    if (!t.armadilha || t.armadilha.length < 60) errors.push(`temas.js [${t.id}]: armadilha não explicada`);
    if (!Array.isArray(t.recortes) || t.recortes.length !== 3) {
      errors.push(`temas.js [${t.id}]: esperado exatamente 3 recortes`);
      continue;
    }
    const teses = new Set();
    for (const r of t.recortes) {
      for (const campo of ["titulo", "tese", "porque", "risco"]) {
        if (!r[campo] || String(r[campo]).trim().length < 20) {
          errors.push(`temas.js [${t.id}/${r.chave}]: campo "${campo}" ausente ou curto`);
        }
      }
      if (teses.has(r.tese)) errors.push(`temas.js [${t.id}/${r.chave}]: tese repetida`);
      teses.add(r.tese);
      if (!Array.isArray(r.repertorio) || r.repertorio.length < 2) {
        errors.push(`temas.js [${t.id}/${r.chave}]: repertório insuficiente`);
        continue;
      }
      for (const id of r.repertorio) {
        if (!ids.has(id)) errors.push(`temas.js [${t.id}/${r.chave}]: citação inexistente ${id}`);
      }
    }
  }

  /* Revisão: precisa funcionar e declarar o próprio limite. */
  if (!win.Revisao) {
    errors.push("revisao.js não expôs window.Revisao");
    return;
  }
  const rel = win.Revisao.analisar("Texto curto. Sem estrutura.");
  if (!rel || !Array.isArray(rel.itens) || rel.itens.length === 0) {
    errors.push("revisao.js: analisar não devolveu verificações");
    return;
  }
  if (!rel.itens.some((i) => i.tipo === "limite")) {
    errors.push("revisao.js: o relatório precisa declarar o que não consegue avaliar");
  }

  /* Proposta: a referência de proposta completa precisa marcar 5/5, e a
     proposta vaga precisa ser reconhecida como vaga. Se qualquer um dos dois
     falhar, o verificador está enganando o usuário. */
  if (!win.Proposta) {
    errors.push("proposta.js não expôs window.Proposta");
    return;
  }
  const completa = win.Proposta.analisar(
    "Cabe ao Ministério Público do Trabalho fiscalizar as metas abusivas por meio de auditorias semestrais " +
      "nas empresas com maior rotatividade, a fim de coibir o adoecimento por cobrança excessiva."
  );
  if (completa.encontrados !== 5) {
    errors.push(
      `proposta.js: a proposta de referência deveria marcar 5/5 elementos, marcou ${completa.encontrados}`
    );
  }
  const vaga = win.Proposta.analisar("É preciso conscientizar a população.");
  if (!vaga.vago) errors.push("proposta.js: a fórmula \"conscientizar a população\" deveria ser marcada como vaga");
  if (vaga.faltando < 3) errors.push("proposta.js: a proposta vaga deveria ter ao menos 3 elementos faltando");

  /* Roteiro de decisão: o esqueleto de tese precisa passar nas verificações
     do próprio app, e dois mecanismos da mesma natureza precisam ser
     recusados. Sem isso, o roteiro ensinaria errado. */
  if (!win.Decisao) {
    errors.push("decisao.js não expôs window.Decisao");
    return;
  }
  const prompts = win.Decisao.PROMPTS;
  if (prompts.length < 6) errors.push(`decisao.js: esperado ao menos 6 comandos, obtidos ${prompts.length}`);
  const formatos = new Set(prompts.map((p) => p.formato));
  for (const f of ["explicito", "implicito-longo", "implicito-curto"]) {
    if (!formatos.has(f)) errors.push(`decisao.js: formato "${f}" ausente`);
  }
  for (const p of prompts) {
    if (p.formato === "explicito" && !p.temaExplicito) {
      errors.push(`decisao.js [${p.id}]: formato explícito sem tema declarado`);
    }
    if (p.formato !== "explicito" && p.temaExplicito) {
      errors.push(`decisao.js [${p.id}]: formato implícito não pode entregar o tema`);
    }
    if (!p.candidatos.some((c) => c.correta)) errors.push(`decisao.js [${p.id}]: nenhuma alternativa correta`);
    if (!p.candidatos.some((c) => !c.correta)) errors.push(`decisao.js [${p.id}]: nenhuma armadilha`);
    if (p.mecanismos.length !== 4) errors.push(`decisao.js [${p.id}]: esperado 4 mecanismos`);
    const naturezas = new Set(p.mecanismos.map((m) => m.natureza));
    if (naturezas.size < 3) errors.push(`decisao.js [${p.id}]: naturezas insuficientes`);
    for (const m of p.mecanismos) {
      if (!win.Decisao.NATUREZAS[m.natureza]) {
        errors.push(`decisao.js [${p.id}/${m.id}]: natureza desconhecida ${m.natureza}`);
      }
      const rep = p.repertorio[m.id];
      if (!Array.isArray(rep) || rep.length === 0) {
        errors.push(`decisao.js [${p.id}/${m.id}]: mecanismo sem repertório`);
        continue;
      }
      for (const id of rep) {
        if (!ids.has(id)) errors.push(`decisao.js [${p.id}/${m.id}]: citação inexistente ${id}`);
      }
    }
  }

  const ref = prompts[0];
  const mec = [ref.mecanismos[0], ref.mecanismos[1]];
  const esqueleto = win.Decisao.montarTese(ref, mec[0], mec[1]);
  const aval = win.Decisao.avaliarTese(ref, esqueleto, mec);
  const reprovadas = aval.checagens.filter((c) => !c.ok);
  if (reprovadas.length) {
    errors.push(
      `decisao.js: o esqueleto de tese não passou nas próprias verificações (${reprovadas
        .map((c) => c.chave)
        .join(", ")})`
    );
  }
  const mesmo = win.Decisao.conferirEixos(ref.mecanismos[0], ref.mecanismos[0]);
  if (mesmo.bom) errors.push("decisao.js: conferirEixos aceitou o mesmo mecanismo duas vezes");
}

async function main() {
  const checkSync = process.argv.includes("--check-sync");

  if (!fs.existsSync(JSON_PATH)) {
    console.error("Erro: citacoes.json não encontrado.");
    process.exit(1);
  }

  let data;
  try {
    data = JSON.parse(fs.readFileSync(JSON_PATH, "utf8"));
  } catch (err) {
    console.error("Erro ao ler JSON de citacoes.json:", err.message);
    process.exit(1);
  }

  if (!Array.isArray(data) || data.length === 0) {
    console.error("Erro: citacoes.json deve ser um array não vazio.");
    process.exit(1);
  }

  const requiredStringFields = [
    "id",
    "eixo",
    "citacao",
    "autor",
    "autor_info",
    "fonte",
    "conceito_chave",
    "tema_principal",
    "como_usar",
    "verificacao",
  ];

  const seenIds = new Set();
  const seenQuotes = new Map();
  const errors = [];
  const warnings = [];

  data.forEach((item, index) => {
    const label = item?.id || `#${index + 1}`;
    for (const field of requiredStringFields) {
      if (typeof item[field] !== "string" || item[field].trim() === "") {
        errors.push(`[${label}] Campo obrigatório ausente ou vazio: ${field}`);
      }
    }

    if (typeof item.ano !== "string") {
      errors.push(`[${label}] Campo 'ano' deve ser string (pode ser vazia "").`);
    }

    if (seenIds.has(item.id)) {
      errors.push(`[${label}] ID duplicado.`);
    }
    seenIds.add(item.id);

    const normQuote = normalizeForDupCheck(item.citacao);
    if (seenQuotes.has(normQuote)) {
      errors.push(`[${label}] Citação duplicada em relação a ${seenQuotes.get(normQuote)}.`);
    } else {
      seenQuotes.set(normQuote, label);
    }

    if (!["#fonte-confirmada", "#fonte-conferida", "#verificar-fonte"].includes(item.verificacao)) {
      errors.push(`[${label}] Verificação inválida: ${item.verificacao}`);
    }

    if (!["literal", "parafrase", "alusao"].includes(item.tipo_citacao)) {
      errors.push(`[${label}] tipo_citacao inválido: ${item.tipo_citacao}`);
    } else {
      const esperado = deriveTipoCitacao(item.citacao);
      if (item.tipo_citacao !== esperado) {
        errors.push(
          `[${label}] tipo_citacao "${item.tipo_citacao}" não corresponde ao texto da citação (esperado "${esperado}").`
        );
      }
      // Uma paráfrase nunca pode ser apresentada como reprodução literal confirmada:
      // ou o conceito foi conferido na obra (#fonte-conferida) ou ainda falta conferir.
      if (item.tipo_citacao === "parafrase" && item.verificacao === "#fonte-confirmada") {
        errors.push(
          `[${label}] Paráfrase marcada como #fonte-confirmada; use #fonte-conferida ou #verificar-fonte.`
        );
      }
      if (item.tipo_citacao !== "parafrase" && item.verificacao === "#fonte-conferida") {
        errors.push(
          `[${label}] #fonte-conferida é exclusivo de paráfrases; citações literais usam #fonte-confirmada.`
        );
      }
    }

    if (!Array.isArray(item.tags) || item.tags.length === 0) {
      errors.push(`[${label}] Campo 'tags' deve ser um array não vazio.`);
    } else {
      for (const tag of item.tags) {
        if (typeof tag !== "string" || !tag.startsWith("#")) {
          errors.push(`[${label}] Tag inválida: ${tag}`);
        }
      }
      if (!item.tags.some((t) => t.startsWith("#tema-"))) {
        errors.push(`[${label}] Deve conter pelo menos uma tag #tema-...`);
      }
      if (!item.tags.includes(item.verificacao)) {
        errors.push(`[${label}] A verificação (${item.verificacao}) deve constar nas tags.`);
      }
      if (item.tags.includes("#autor-generico")) {
        errors.push(`[${label}] Tag #autor-generico encontrada; utilize autoria específica verificável.`);
      }
    }

    if (item.verificacao === "#verificar-fonte") {
      warnings.push(`[${label}] Marcada como #verificar-fonte (${item.autor}).`);
    }
  });

  await validatePedagogico(data, errors);

  if (checkSync) {
    try {
      const authorsMeta = loadAuthorsMetadata();
      for (const item of data) {
        if (!authorsMeta[item.autor]?.info) {
          errors.push(`[${item.id}] Autor "${item.autor}" ausente ou sem descrição em dados/autores.json.`);
        }
      }
      const { allItems } = buildCitationsFromMarkdown();
      const expected = JSON.stringify(allItems, null, 2) + "\n";
      const actual = fs.readFileSync(JSON_PATH, "utf8");
      if (expected !== actual) {
        errors.push(
          "citacoes.json está fora de sincronia com dados/*.md / dados/autores.json. Execute `node scripts/sync-markdown.mjs`."
        );
      }

      // Round-trip: o Markdown exportado pelo próprio painel (10 colunas, com "Eixo")
      // precisa ser lido corretamente pelo parser, senão o usuário exporta um arquivo
      // que não pode ser reimportado em dados/*.md.
      const header =
        "| ID | Eixo | Citação | Autor | Fonte/Ano | Conceito-chave | Tags | Tema principal | Como usar na redação | Verificação |\n" +
        "| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |";
      const rows = data.map((q) => {
        const src = [q.fonte, q.ano ? `(${[q.ano, q.pagina].filter(Boolean).join(", ")})` : ""]
          .filter(Boolean)
          .join(" ");
        return `| ${q.id} | ${q.eixo} | “${q.citacao}” | ${q.autor} | ${src || "-"} | ${q.conceito_chave} | ${q.tags.join(" ")} | ${q.tema_principal} | ${q.como_usar} | ${q.verificacao} |`;
      });
      const tmpFile = path.join(ROOT, ".export-roundtrip.tmp.md");
      fs.writeFileSync(tmpFile, `### EIXO: Educação\n\n${header}\n${rows.join("\n")}\n`, "utf8");
      try {
        const reparsed = parseMarkdownFile(tmpFile);
        if (reparsed.length !== data.length) {
          errors.push(
            `Round-trip da exportação: esperadas ${data.length} linhas, o parser reconheceu ${reparsed.length}.`
          );
        }
        const byId = new Map(reparsed.map((r) => [r.id, r]));
        for (const q of data) {
          const r = byId.get(q.id);
          if (!r) continue;
          const problems = [];
          if (r.citacao !== q.citacao) problems.push("citação");
          if (r.autor !== q.autor) problems.push("autor");
          if (r.conceito_chave !== q.conceito_chave) problems.push("conceito-chave");
          if (r.tema_principal !== q.tema_principal) problems.push("tema principal");
          if (r.como_usar !== q.como_usar) problems.push("como usar");
          if (r.verificacao !== q.verificacao) problems.push("verificação");
          if (r.tipo_citacao !== q.tipo_citacao) problems.push("tipo_citacao");
          if (JSON.stringify(r.tags) !== JSON.stringify(q.tags)) problems.push("tags");
          if (problems.length > 0) {
            errors.push(`[${q.id}] Round-trip da exportação perdeu/alterou: ${problems.join(", ")}.`);
          }
        }
      } finally {
        fs.rmSync(tmpFile, { force: true });
      }
    } catch (err) {
      errors.push(`Falha ao verificar sincronia com dados/*.md: ${err.message}`);
    }
  }

  if (warnings.length > 0) {
    console.log(`Avisos (${warnings.length}):`);
    for (const w of warnings) console.log(" !", w);
  }

  if (errors.length > 0) {
    console.error(`Validação falhou com ${errors.length} erro(s):`);
    for (const err of errors) console.error(" -", err);
    process.exit(1);
  }

  const eixos = new Set(data.map((d) => d.eixo));
  const confirmedCount = data.filter((d) => d.verificacao === "#fonte-confirmada").length;
  const checkedCount = data.filter((d) => d.verificacao === "#fonte-conferida").length;
  const literais = data.filter((d) => d.tipo_citacao === "literal").length;
  const parafrases = data.filter((d) => d.tipo_citacao === "parafrase").length;
  const alusoes = data.filter((d) => d.tipo_citacao === "alusao").length;
  console.log(
    `Validação concluída com sucesso: ${data.length} citações válidas em ${eixos.size} eixos temáticos ` +
      `(${confirmedCount} confirmadas, ${checkedCount} conceitos conferidos, ` +
      `${data.length - confirmedCount - checkedCount} para verificação; ` +
      `${literais} literais, ${parafrases} paráfrases, ${alusoes} alusões).`
  );
}

await main();
