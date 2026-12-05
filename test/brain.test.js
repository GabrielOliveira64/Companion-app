// Testes do cérebro (sem o modelo de compreensão). Rode com: npm test
const assert = require("node:assert");
const store = {};
globalThis.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v) }, removeItem: k => { delete store[k] } };
for (const f of ["personas", "knowledge", "mind", "culture", "create", "arc", "offwiki", "brain"]) require("../www/" + f + ".js");
const B = globalThis.Brain;

const novo = () => { B.reset(); B.newConversation(); B._rand(() => .99); B.setPrefs({ wiki: false, memory: true, arc: true }) };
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

  // arco narrativo e objetivos
  const arc = () => B._mem().arc;
  novo(); B._rand(() => 0); await diga("oi"); assert.strictEqual(arc().stage, 0);
  Object.assign(arc(), { turns: 50, days: 3, asked: { name: true, likes: true, work: true, pet: true }, last: 0 }); self().a = .6; self().conf = 50;
  await diga("oi"); assert.strictEqual(arc().stage, 1); await diga("oi"); assert.strictEqual(arc().stage, 1, "só uma etapa por dia");
  arc().last = -99; arc().shown = null; let falou = "";
  for (let i = 0; i < 8 && !arc().shown; i++) falou = await diga("você é muito fofa");
  assert.ok(globalThis.Arc.LINES[1].some(l => falou.includes(l)), falou);
  await diga("para com isso"); assert.match(rota(), /arco/); assert.ok(arc().pause > Date.now());
  arc().pause = 0; arc().last = -99; arc().today = 0; arc().shown = null;
  await diga("estou muito triste hoje"); assert.strictEqual(arc().shown, null, "nunca quando você está mal");
  novo(); await diga("quero morrer"); assert.ok(arc().pause > Date.now() + 6 * 86400000);
  novo(); B._rand(() => 0); B.setPrefs({ arc: false }); Object.assign(arc() || (await diga("oi"), arc()), { stage: 3, asked: { name: true, likes: true, work: true, pet: true } });
  for (let i = 0; i < 8; i++) await diga("você é muito fofa"); assert.strictEqual(arc().shown, null);

  // base offline (SQLite FTS5 de verdade)
  const { DatabaseSync } = require("node:sqlite"), db = new DatabaseSync(":memory:");
  db.exec('CREATE VIRTUAL TABLE wiki USING fts5(title, body, tokenize="unicode61 remove_diacritics 2")');
  [["Friedrich Nietzsche", "Friedrich Nietzsche foi um filósofo alemão do século dezenove."], ["Código binário", "O código binário representa informações usando apenas dois símbolos, zero e um."], ["Guerra do Paraguai", "A Guerra do Paraguai foi o maior conflito armado da América do Sul."]]
    .forEach((a, i) => db.prepare("INSERT INTO wiki(rowid,title,body) VALUES (?,?,?)").run(i + 1, ...a));
  globalThis.OffWiki._use(async (s, v) => db.prepare(s).all(...v));
  novo(); assert.match(await diga("quem foi Nietzsche?"), /filósofo alemão.*base do app/);
  novo(); assert.match(await diga("Me fala como funciona código binário?"), /dois símbolos/);
  novo(); assert.match(await diga("você sabe o que foi a guerra do Paraguai?"), /conflito armado/);
  assert.strictEqual(await globalThis.OffWiki.search(async (s, v) => db.prepare(s).all(...v), "guerra"), null);
  // conversa real de 05/12 (11h)
  [["Cão", "O cão é um mamífero doméstico, companheiro do ser humano há milhares de anos."], ["Vida extraterrestre", "Vida extraterrestre é a vida que possa existir fora do planeta Terra."], ["JavaScript", "JavaScript é uma linguagem de programação muito usada em páginas da internet."], ["São Paulo Futebol Clube", "O São Paulo Futebol Clube é um clube de futebol da cidade de São Paulo."], ["Andrzej Sapkowski", "Andrzej Sapkowski é um escritor polonês de fantasia, autor da saga do bruxo."]]
    .forEach((a, i) => db.prepare("INSERT INTO wiki(rowid,title,body) VALUES (?,?,?)").run(i + 10, ...a));
  for (const [f, re] of [["Não conhece cachorro?", /mamífero/], ["O que você pode me falar sobre aliens?", /fora do planeta/], ["Extraterrestre?", /fora do planeta/], ["Conhece javascript?", /linguagem/], ["Você conhece o time do são Paulo?", /clube de futebol/], ["Você sabe o que é código binário ?", /dois símbolos/]]) { novo(); assert.match(await diga(f), re, f) }
  novo(); await diga("você conhece o jogo The witcher?"); assert.match(await diga("E quais outras obras esse escritor tem?"), /escritor polonês/);
  novo(); assert.match(await diga("você conhece o xablau?"), /não tenho nada guardado/);
  assert.ok((await globalThis.OffWiki.browse("jav")).length);
  globalThis.OffWiki._use(null);
  for (const f of ["Ah que fofa", "Eu também gosto hehe", "Me faz alguma pergunta", "Não tenho nenhum, mas gostaria de ter um cachorro", "Não quero que me perdoe", "Você tá doidinha né"]) { novo(); await diga(f); assert.match(rota(), /direto/, f) }
  novo(); assert.doesNotMatch(await diga("o meu vizinho pintou a parede de roxo"), /nunca ouvi|brincar/i);
  const qz = C.make({ kind: "quiz" }).game, n = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(Boolean);
  assert.match(C.play(qz, "", n("Quase o que? Não falei nenhum nome. Fala a dica")).text, /^Dica/);
  assert.match(C.play(qz, "", n("Essa última eu não sei. Quem foi?")).text, /Era /);
  assert.ok(C.play(qz, "", n("Você sabe o que é código binário?")).pass);

  const r = await B.selfTest();
  console.log(`auto-teste: ${r.fullOk}/${r.total}`);
  r.rows.filter(x => !x.ok).forEach(x => console.log(`  - "${x.p}": esperado ${x.exp}, deu ${x.full}`));
  console.log("OK: todos os testes passaram.");
})().catch(e => { console.error(e.message || e); process.exit(1) });
