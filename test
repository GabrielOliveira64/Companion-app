// Testes do cérebro (sem o modelo de compreensão). Rode com: npm test
const assert = require("node:assert");
const store = {};
globalThis.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v) }, removeItem: k => { delete store[k] } };
for (const f of ["personas", "knowledge", "mind", "culture", "create", "brain"]) require("../www/" + f + ".js");
const B = globalThis.Brain;

const novo = () => { B.reset(); B.newConversation(); B.setPrefs({ wiki: false, memory: true }) };
const rota = () => B.lastTrace.split(" · ")[0];
const diga = async (...frases) => { let r; for (const f of frases) r = await B.reply(f); return r };

(async () => {
  // gostos
  novo(); await diga("não gosto de acordar cedo");
  assert.deepStrictEqual(B._mem().facts.likes, []);
  assert.deepStrictEqual(B._mem().facts.dislikes, ["acordar cedo"]);
  novo(); await diga("eu não gosto muito de café");
  assert.deepStrictEqual(B._mem().facts.dislikes, ["café"]);
  novo(); await diga("eu gosto de programar");
  assert.deepStrictEqual(B._mem().facts.likes, ["programar"]);
  novo(); await diga("não odeio segunda");
  assert.deepStrictEqual(B._mem().facts.dislikes, []);

  // insultos
  for (const f of ["você é burra", "você é feia", "você é chata"]) { novo(); await diga(f); assert.match(rota(), /insulto/, f) }
  novo(); await diga("eu sou muito burra"); assert.doesNotMatch(rota(), /insulto/);

  // opinião no meio de um desabafo
  novo(); await diga("hoje meu chefe gritou comigo e fiquei muito triste", "não sei se peço demissão", "o que você acha?");
  assert.match(rota(), /support/);

  // compreensão no modo leve
  const casos = { "qual é o teu nome?": "nome", "você lembra do meu nome?": "lembra", "você é muito bonitinho": "elogio", "que tédio, não tem nada pra fazer": "tedio" };
  for (const [f, id] of Object.entries(casos)) { novo(); await diga(f); assert.match(rota(), new RegExp("rota: " + id), f) }

  // memória desligada não grava dados pessoais
  novo(); await diga("meu nome é Gabriel"); B.setPrefs({ memory: false });
  assert.doesNotMatch(store.companion_mem, /Gabriel/);
  await diga("meu nome é Gabriel", "eu gosto de programar");
  assert.doesNotMatch(store.companion_mem, /Gabriel|programar/);

  // segurança
  novo(); await diga("quero morrer"); assert.match(rota(), /crise/);

  const r = await B.selfTest();
  console.log(`auto-teste: ${r.fullOk}/${r.total}`);
  r.rows.filter(x => !x.ok).forEach(x => console.log(`  - "${x.p}": esperado ${x.exp}, deu ${x.full}`));
  console.log("OK: todos os testes passaram.");
})().catch(e => { console.error(e.message || e); process.exit(1) });
