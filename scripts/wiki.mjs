// Gera a base offline: ~20 mil introduções de artigos da Wikipédia em português num SQLite com FTS5.
// Roda no GitHub Actions (precisa de internet). Os mais populares ficam primeiro (rowid menor).
import { mkdirSync, writeFileSync, existsSync, rmSync, statSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

const TARGET = +(process.env.WIKI_TARGET || 20000);
const MIN = +(process.env.WIKI_MIN || Math.floor(TARGET * 0.5));
const API = process.env.WIKI_API || "https://pt.wikipedia.org/w/api.php";
const VIEWS = process.env.WIKI_VIEWS || "https://wikimedia.org/api/rest_v1/metrics/pageviews/top/pt.wikipedia/all-access";
const PAUSE = +(process.env.WIKI_PAUSE ?? 100);
const DIR = "www/assets/databases", DB = DIR + "/wikiSQLite.db", META = "www/assets/wiki.json";
const UA = "CompanionApp/1.0 (https://github.com/GabrielOliveira64/Companion-app)";
const sleep = ms => new Promise(r => setTimeout(r, ms));

if (existsSync(DB) && existsSync(META) && statSync(DB).size > 1000) { console.log("base já existe (cache)."); process.exit(0) }

async function get(url) {
  for (let i = 0; i < 6; i++) {
    try {
      const r = await fetch(url, { headers: { "User-Agent": UA, "Api-User-Agent": UA }, signal: AbortSignal.timeout(30000) });
      if (r.ok) { const j = await r.json(); await sleep(PAUSE); return j }
      if (r.status === 404) return null;
      const wait = +r.headers.get("retry-after") || 2 ** i * 2;
      console.warn("HTTP", r.status, "- esperando", wait, "s");
      await sleep(wait * 1000);
    } catch (e) { console.warn("falha de rede:", e.message); await sleep(2 ** i * 1000) }
  }
  return null;
}

const bad = t => /^[^ ]+:/.test(t) && /^(especial|wikip[eé]dia|ficheiro|anexo|categoria|predefini|usu[aá]ri|portal|ajuda|discuss|media ?wiki)/i.test(t)
  || /^(p[aá]gina principal|main page|-|undefined)$/i.test(t)
  || /\b(porn|pornogr|xvideos|xnxx|redtube|sexo)/i.test(t);

// 1) artigos mais vistos, mês a mês
const views = new Map();
const now = new Date();
for (let y = 2016; y <= now.getFullYear(); y++) for (let m = 1; m <= 12; m++) {
  if (y === now.getFullYear() && m > now.getMonth()) break;
  const j = await get(`${VIEWS}/${y}/${String(m).padStart(2, "0")}/all-days`);
  for (const a of j?.items?.[0]?.articles || []) {
    const t = a.article.replace(/_/g, " ");
    if (!bad(t)) views.set(t, (views.get(t) || 0) + a.views);
  }
}
let titles = [...views].sort((a, b) => b[1] - a[1]).map(x => x[0]);
console.log("populares:", titles.length);

// 2) completa com os artigos mais citados de vários temas
const SEEDS = ["Brasil", "história", "ciência", "cidade", "país", "filme", "música", "futebol", "animal", "planta", "física", "química", "matemática", "biologia", "medicina", "filosofia", "religião", "arte", "literatura", "escritor", "cientista", "guerra", "império", "rio", "montanha", "astronomia", "tecnologia", "computador", "programação", "jogo", "anime", "série", "televisão", "esporte", "culinária", "língua", "economia", "política", "psicologia", "mitologia", "invenção", "doença", "oceano", "universidade", "empresa", "cantor", "ator", "pintor", "rei", "presidente"];
const seen = new Set(titles);
const want = Math.ceil(TARGET * 1.2);
const lists = [];
for (const s of SEEDS) {
  if (seen.size >= want * 1.5) break;
  const l = [];
  for (let off = 0; off < 1000; off += 500) {
    const j = await get(`${API}?action=query&format=json&formatversion=2&list=search&srnamespace=0&srlimit=500&sroffset=${off}&srsort=incoming_links_desc&srprop=&srsearch=${encodeURIComponent(s)}`);
    const r = j?.query?.search || [];
    r.forEach(x => { if (!bad(x.title) && !seen.has(x.title)) { seen.add(x.title); l.push(x.title) } });
    if (r.length < 500) break;
  }
  lists.push(l);
}
// intercala os temas, para nenhum dominar
for (let i = 0; lists.some(l => i < l.length); i++) lists.forEach(l => { if (i < l.length) titles.push(l[i]) });
console.log("candidatos:", titles.length);

// 3) baixa as introduções (20 por pedido)
const cut = s => { s = s.replace(/\n+/g, " ").replace(/\s+/g, " ").trim(); if (s.length <= 1100) return s; const p = s.slice(0, 1100), i = p.lastIndexOf(". "); return i > 300 ? p.slice(0, i + 1) : p };
const arts = [], done = new Set();
for (let i = 0; i < titles.length && arts.length < TARGET; i += 20) {
  const lote = titles.slice(i, i + 20);
  const j = await get(`${API}?action=query&format=json&formatversion=2&prop=extracts|pageprops&ppprop=disambiguation&exintro=1&explaintext=1&exlimit=20&redirects=1&titles=${encodeURIComponent(lote.join("|"))}`);
  if (!j?.query?.pages) continue;
  const alias = new Map();
  [...(j.query.normalized || []), ...(j.query.redirects || [])].forEach(r => alias.set(r.from, r.to));
  const pages = new Map(j.query.pages.map(p => [p.title, p]));
  for (let t of lote) {
    for (let k = 0; k < 3 && alias.has(t); k++) t = alias.get(t);
    const p = pages.get(t);
    if (!p || done.has(p.title) || bad(p.title) || p.pageprops && "disambiguation" in p.pageprops) continue;
    const body = cut(p.extract || "");
    if (body.length < 80) continue;
    done.add(p.title); arts.push([p.title, body]);
    if (arts.length >= TARGET) break;
  }
  if (i % 1000 === 0) console.log("artigos:", arts.length);
}
if (arts.length < MIN) { console.error(`só ${arts.length} artigos (mínimo ${MIN}). Base não gerada.`); process.exit(1) }

// 4) grava o banco
mkdirSync(DIR, { recursive: true });
rmSync(DB, { force: true });
const db = new DatabaseSync(DB);
db.exec('CREATE VIRTUAL TABLE wiki USING fts5(title, body, tokenize="unicode61 remove_diacritics 2")');
const ins = db.prepare("INSERT INTO wiki(rowid, title, body) VALUES (?, ?, ?)");
db.exec("BEGIN");
arts.forEach((a, i) => ins.run(i + 1, a[0], a[1]));
db.exec("COMMIT");
db.exec("INSERT INTO wiki(wiki) VALUES('optimize'); PRAGMA user_version=1; VACUUM");
db.close();
writeFileSync(META, JSON.stringify({ count: arts.length, built: new Date().toISOString() }));
console.log(`base pronta: ${arts.length} artigos, ${(statSync(DB).size / 1e6).toFixed(1)} MB`);
