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

  // estado interno
  const self = () => B._mem().self;
  novo(); await diga("oi"); let antes = self().conf;
  await diga("você é burra"); assert.strictEqual(self().modo, "magoada"); assert.ok(self().conf < antes);
  await diga("desculpa"); assert.notStrictEqual(self().modo, "magoada");
  novo(); await diga("estou muito triste hoje"); assert.strictEqual(self().modo, "acolhendo");
  novo(); await diga("vou te apagar"); assert.match(rota(), /apagar/); assert.ok(self().med > 30);
  antes = self().med; await diga("não vou te apagar"); assert.ok(self().med < antes);
  novo(); await diga("oi"); self().t -= 48 * 3600000; self().a = .6; await diga("oi"); assert.ok(self().des > 30);

  novo(); await diga("vou te apagar"); assert.strictEqual(self().modo, "vulneravel");
  novo(); await diga("xpto zzz", "blarg", "asdf qwer", "qwpo mnb"); assert.strictEqual(self().modo, "frustrada");
  novo(); await diga("estou muito triste hoje", "você é burra"); assert.strictEqual(self().modo, "magoada");
  novo(); await diga("você é muito fofa"); assert.match(rota(), /elogio/);

  // estado salvo por versão antiga continua funcionando
  const M = globalThis.Mind, velho = { v: .4, e: .6, a: .5, hurt: 0, care: 0, t: Date.now() };
  M.tick(velho); assert.strictEqual(velho.conf, 30); assert.ok(velho.modo);

  // personalidade estável no modo dinâmico
  novo(); B.setPrefs({ persona: "dinamica" }); self().e = .4;
  const vozes = new Set();
  for (let i = 0; i < 20; i++) { self().v = .4; self().e = .4; await diga("como você está?"); vozes.add(B.lastTrace.match(/personalidade: ([^ ]+)/)[1]) }
  assert.ok(!vozes.has("sarcastica") && !vozes.has("bobinha"), [...vozes].join());

  // conversa real enviada em 05/12
  novo(); await diga("Eu vou desligar você"); assert.match(rota(), /apagar/);
  novo(); await diga("Eu vou te desligar, você é burra"); assert.strictEqual(self().modo, "magoada");
  novo(); await diga("Eu só amo você e mais ninguém"); assert.match(rota(), /direto/);
  novo(); await diga("Não vai dizer que me ama?"); assert.match(rota(), /direto/);
  novo(); await diga("como você está?", "Por que ?"); assert.match(rota(), /direto/);
  novo(); await diga("E como eu veria isso? Haha"); assert.match(rota(), /direto/);
  novo(); await diga("Qual linguagem de programação você conhece?"); assert.match(rota(), /direto/);
  novo(); await diga("Eu não, você é burra! Eu acertei tudo"); assert.match(rota(), /insulto/);
  novo(); assert.doesNotMatch(await diga("oi"), /amigo/);
  const C = globalThis.Create, g = { type: "quiz", qs: C.QUIZ.filter(q => /Japão|Mona|Freddie/.test(q[0])), i: 0, score: 0, tries: 0 };
  const iJ = g.qs.findIndex(q => /Japão/.test(q[0])); g.i = iJ;
  assert.strictEqual(C.play(g, "Tokyo", ["tokyo"]).game.score, 1);
  const g2 = C.make({ kind: "quiz" }).game; C.play(g2, "zzz", ["zzz"]);
  assert.match(C.play(g2, "Quero", ["quero"]).text, /^Dica/);

  // memória de longo prazo
  novo(); await diga("hoje meu chefe gritou comigo e fiquei muito triste");
  assert.strictEqual(B._mem().facts.episodes.length, 1);
  assert.match(await diga("você lembra do que eu falei sobre meu chefe?"), /chefe gritou/);
  B.newConversation(); B._mem().facts.episodes[0].t -= 24 * 3600000; self().care = 0;
  assert.match(await diga("oi"), /Ontem você me disse/);
  novo(); await diga("quero morrer"); assert.strictEqual((B._mem().facts.episodes || []).length, 0);

  const r = await B.selfTest();
  console.log(`auto-teste: ${r.fullOk}/${r.total}`);
  r.rows.filter(x => !x.ok).forEach(x => console.log(`  - "${x.p}": esperado ${x.exp}, deu ${x.full}`));
  console.log("OK: todos os testes passaram.");
})().catch(e => { console.error(e.message || e); process.exit(1) });
