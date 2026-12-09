#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const DADOS_DIR = path.join(ROOT, "dados");
const AUTORES_JSON = path.join(DADOS_DIR, "autores.json");
const OUTPUT_JSON = path.join(ROOT, "citacoes.json");

const EIXO_LABELS = {
  "EDUCACAO": "Educação",
  "EDUCAÇÃO": "Educação",
  "SAUDE": "Saúde",
  "SAÚDE": "Saúde",
  "TECNOLOGIA": "Tecnologia",
  "MEIO AMBIENTE": "Meio Ambiente",
  "DIREITOS HUMANOS": "Direitos Humanos",
  "DESIGUALDADE SOCIAL": "Desigualdade Social",
  "DEMOCRACIA": "Democracia",
  "ADMINISTRACAO PUBLICA": "Administração Pública",
  "ADMINISTRAÇÃO PÚBLICA": "Administração Pública",
  "ETICA": "Ética",
  "ÉTICA": "Ética",
  "CULTURA": "Cultura",
  "TRABALHO": "Trabalho",
  "SEGURANCA PUBLICA": "Segurança Pública",
  "SEGURANÇA PÚBLICA": "Segurança Pública",
  "INFANCIA E JUVENTUDE": "Infância e Juventude",
  "INFÂNCIA E JUVENTUDE": "Infância e Juventude",
  "IDOSO": "Idoso",
  "PESSOA COM DEFICIENCIA": "Pessoa com Deficiência",
  "PESSOA COM DEFICIÊNCIA": "Pessoa com Deficiência",
  "IGUALDADE DE GENERO": "Igualdade de Gênero",
  "IGUALDADE DE GÊNERO": "Igualdade de Gênero",
  "URBANISMO E MORADIA": "Urbanismo e Moradia",
  "COMUNICACAO E CIENCIA": "Comunicação e Ciência",
  "COMUNICAÇÃO E CIÊNCIA": "Comunicação e Ciência",
};

function formatEixo(raw) {
  const key = raw.trim().toUpperCase();
  if (EIXO_LABELS[key]) return EIXO_LABELS[key];
  return raw
    .trim()
    .toLowerCase()
    .replace(/\b([a-záéíóúâêôãõç])/g, (m) => m.toUpperCase());
}

function cleanQuote(raw) {
  let s = raw.trim();
  let suffix = "";
  const suffixMatch = s.match(/\((Paráfrase(?:\s+conceitual)?|Alusão\s+literária)\)$/i);
  if (suffixMatch) {
    suffix = suffixMatch[1];
    s = s.replace(/\s*\((?:Paráfrase(?:\s+conceitual)?|Alusão\s+literária)\)$/i, "").trim();
  }
  if ((s.startsWith("“") && s.endsWith("”")) || (s.startsWith('"') && s.endsWith('"'))) {
    s = s.slice(1, -1).trim();
  }
  if (suffix) {
    s = `${s} (${suffix})`;
  }
  return s;
}

/**
 * Classifica o registro quanto à natureza do texto citado:
 * - "literal": reprodução fiel do trecho original;
 * - "parafrase": síntese conceitual marcada com "(Paráfrase conceitual)";
 * - "alusao": referência interpretativa a uma obra marcada com "(Alusão literária)".
 */
export function deriveTipoCitacao(citacao) {
  if (/\(Alusão\s+literária\)\s*$/i.test(citacao)) return "alusao";
  if (/\(Paráfrase(?:\s+conceitual)?\)\s*$/i.test(citacao)) return "parafrase";
  return "literal";
}

function parseFonte(raw) {
  let clean = raw.replace(/\*/g, "").trim();
  if (/^Dominio público$/i.test(clean)) {
    clean = "Domínio público";
  }

  let fonte = clean;
  let ano = "";
  let pagina = "";

  // Formato canônico: "Obra (1996)" ou "Obra (1996, p. 32)".
  const yearPageMatch = clean.match(/^(.*?)\s*\((\d{4})(?:,\s*([^)]+))?\)\s*$/);
  if (yearPageMatch) {
    fonte = yearPageMatch[1].trim();
    ano = yearPageMatch[2].trim();
    pagina = (yearPageMatch[3] || "").trim();
    return { fonte, ano, pagina };
  }

  // Fallback: último parêntese com um ano identificável, por exemplo
  // "Obra (TED Talk, 2009)", "Art. 6º (EC nº 26/2000)" ou "(década de 2010)".
  const trailingGroup = clean.match(/^(.*?)\s*\(([^()]*)\)\s*$/);
  if (trailingGroup) {
    const inner = trailingGroup[2];
    const rangeMatch = inner.match(/\b(\d{4})\s*[–—-]\s*(\d{4})\b/);
    const décadaMatch = inner.match(/d[ée]cada\s+de\s+(\d{4})/i);
    const yearMatch = inner.match(/\b(\d{4})\b/);
    const found = rangeMatch ? rangeMatch[1] : décadaMatch ? décadaMatch[1] : yearMatch ? yearMatch[1] : "";
    // Mantém o parêntese original em `fonte` (ex.: "TED Talk, 2009", "EC nº 26/2000")
    // e apenas preenche `ano`, que é o campo usado para ordenação e citação ABNT.
    if (found) {
      ano = found;
    }
  }

  return { fonte, ano, pagina };
}

const COLUMN_ALIASES = [
  ["eixo", /^eixo\b/],
  ["id", /^id$/],
  ["citacao", /citacao|citação/],
  ["autor", /^autor\b/],
  ["fonte", /fonte|obra/],
  ["conceito", /conceito/],
  ["tags", /^tags\b/],
  ["tema", /tema/],
  ["como", /como usar/],
  ["verificacao", /verifica/],
];

function parseHeaderColumns(cells) {
  const map = {};
  cells.forEach((cell, index) => {
    const norm = cell
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
    for (const [key, regex] of COLUMN_ALIASES) {
      if (map[key] == null && regex.test(norm)) {
        map[key] = index;
        return;
      }
    }
  });
  return map;
}

export function parseMarkdownFile(filePath) {
  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split(/\r?\n/);
  const items = [];
  let currentEixo = "";
  let columnMap = null;

  for (const line of lines) {
    const trimmed = line.trim();
    const eixoMatch = trimmed.match(/^#{2,4}\s*EIXO:\s*(.+)$/i);
    if (eixoMatch) {
      currentEixo = formatEixo(eixoMatch[1]);
      continue;
    }

    if (!trimmed.startsWith("|")) continue;

    const cols = trimmed.split("|").slice(1, -1).map((c) => c.trim());

    // Cabeçalho: qualquer linha de tabela que declare as colunas ID e Citação
    // (aceita tanto o formato de dados/ com 9 colunas quanto o Markdown exportado
    // pelo app com 10 colunas, em que "Eixo" aparece antes da citação).
    const isHeader = cols.some((c) => /^id$/i.test(c)) && cols.some((c) => /citac|citaç/i.test(c));
    if (isHeader) {
      columnMap = parseHeaderColumns(cols);
      continue;
    }
    if (/^:?-+:?$/.test(cols[0] || "")) continue;
    if (cols.length < 8) continue;

    const get = (key, fallbackIndex) =>
      columnMap && columnMap[key] != null ? cols[columnMap[key]] : cols[fallbackIndex];

    const id = get("id", 0);
    const citacaoRaw = get("citacao", 1);
    const autor = get("autor", 2);
    const fonteRaw = get("fonte", 3);
    const conceitoChave = get("conceito", 4) || get("tema", 6);
    const tagsRaw = get("tags", 5);
    const temaPrincipal = get("tema", 6);
    const comoUsar = get("como", 7);
    const verificacao = get("verificacao", 8);

    const { fonte, ano, pagina } = parseFonte(fonteRaw);
    const tags = tagsRaw.split(/\s+/).filter(Boolean);

    const citacao = cleanQuote(citacaoRaw);

    const record = {
      id,
      eixo: currentEixo,
      citacao,
      tipo_citacao: deriveTipoCitacao(citacao),
      autor,
      fonte,
      ano,
      ...(pagina ? { pagina } : {}),
      conceito_chave: conceitoChave,
      tags,
      tema_principal: temaPrincipal,
      como_usar: comoUsar,
      verificacao,
    };

    items.push(record);
  }

  return items;
}

export function loadAuthorsMetadata() {
  if (!fs.existsSync(AUTORES_JSON)) {
    return {};
  }
  return JSON.parse(fs.readFileSync(AUTORES_JSON, "utf8"));
}

export function buildCitationsFromMarkdown() {
  if (!fs.existsSync(DADOS_DIR)) {
    throw new Error("Diretório dados/ não encontrado.");
  }

  const authorsMeta = loadAuthorsMetadata();
  const mdFiles = fs
    .readdirSync(DADOS_DIR)
    .filter((f) => f.endsWith(".md"))
    .sort();

  const allItems = [];
  const seenIds = new Set();

  for (const file of mdFiles) {
    const parsed = parseMarkdownFile(path.join(DADOS_DIR, file));
    for (const item of parsed) {
      if (seenIds.has(item.id)) {
        throw new Error(`ID duplicado encontrado: ${item.id} (em ${file})`);
      }
      seenIds.add(item.id);
      const authorEntry = authorsMeta[item.autor];
      allItems.push({
        ...item,
        autor_info: authorEntry?.info || "",
        autor_artigo: authorEntry?.artigo || "",
        autor_tipo: authorEntry?.tipo || "pessoa",
      });
    }
  }

  const groupedByEixo = new Map();
  for (const item of allItems) {
    if (!groupedByEixo.has(item.eixo)) {
      groupedByEixo.set(item.eixo, []);
    }
    groupedByEixo.get(item.eixo).push(item);
  }

  const orderedItems = [];
  for (const group of groupedByEixo.values()) {
    orderedItems.push(...group);
  }

  return { allItems: orderedItems, fileCount: mdFiles.length };
}

function main() {
  const { allItems, fileCount } = buildCitationsFromMarkdown();
  fs.writeFileSync(OUTPUT_JSON, JSON.stringify(allItems, null, 2) + "\n", "utf8");
  console.log(
    `Sincronizado com sucesso: ${allItems.length} citações geradas em citacoes.json a partir de ${fileCount} arquivo(s).`
  );
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
