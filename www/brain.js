// Cérebro local do Companion (100% offline).
// Camadas: 1) segurança  2) contexto (sim/não)  3) compreensão (embeddings multilíngues + palavras-chave)
//          4) negação  5) geração de frase.
// Sintaxe {a|b|c} = escolha aleatória. [nome] = nome do usuário.
(function(root){
"use strict";

/* ---------- Frases ---------- */
const OP={
 a:["Hihi","Oba","Nossa","Eba","Opa","Uau","Que legal","Hehe","Olha só"],
 n:["Hmm","Olha só","Então","Ah","Certo","Entendi","Sabe de uma coisa","Pois é"],
 s:["Hmm","Ah","Puxa","Sabe","Então","Bom"]};
const TL={
 q:["E você, como está o seu dia?","O que vamos fazer agora?","Me conta mais?","{Quer|Vamos} {explorar|passear} {um pouquinho|pelo seu mundo} comigo?","No que você está pensando?","Quer {brincar de|fazer} alguma coisa?","Fala mais, eu {quero|adoro} ouvir!","E aí, qual é o {plano|próximo passo}?"],
 b:["Quer começar com um quiz?","Bora um quiz?","Topa um quiz agora?"],
 c:["Quer {um abraço virtual|conversar sobre isso|um pouco de companhia}?","Eu {estou|fico} aqui, {tá|viu}?","Quer me contar {o que aconteceu|o que houve}?"],
 h:["Quer {que eu continue|saber o final}?","O que você acha que {aconteceu|veio depois}?"],
 g:["Quer brincar, ouvir uma história ou só conversar?","Que tal {brincar|uma história|um papo}?","Posso {brincar com você|te contar uma história|ficar aqui te ouvindo}?"]};

const D=[
{id:"oi",t:"q",k:["oi","oie","ola","e ai","opa","bom dia","boa tarde","boa noite","eae","salve","hello"],
 ex:["oi","olá","oie","e aí","fala aí","salve","bom dia","boa tarde","boa noite","opa, tudo certo?","eae","alô","oi, tudo bem?","olá, como vai?"],
 c:["oi [nome]! {que bom|que alegria|que felicidade} te {ver|encontrar} {aqui|de novo}",
 "{olá|oi oi|e aí}, {eu estava com saudade|eu estava te esperando|que bom que você chegou}",
 "{oi|olá} [nome], o {dia|mundo} está {lindo|bem divertido|cheio de surpresas} {hoje|agora}",
 "{você chegou|chegou você}! {meu momento favorito|a melhor hora} do dia {é agora|chegou}"]},
{id:"estado",o:1,t:"q",k:["tudo bem","como vai","como voce esta","como voce ta","como esta voce","se sentindo bem","voce esta bem","tudo certo"],
 ex:["tudo bem?","como você está?","tá tudo bem com você?","como você tá hoje?","e você, como está?","tudo certo por aí?","como vai você?","você está bem?","como foi o seu dia?","como você se sente hoje?","e você?","e você, como tá?"],
 c:["{estou|tô} {ótima|muito bem|super bem|feliz} {agora que você chegou|brincando por aqui|explorando o mundo}",
 "{estou|tô} {bem|animada|cheia de energia}, {e você|e como você está}?",
 "{hoje|agora} eu {estou|tô} {tranquila|contente|saltitando} {por aqui|aqui no seu mundo}",
 "tudo {bem|ótimo|certinho} por aqui, o meu dia está {colorido|divertido|cheio de aventuras}"]},
{id:"nome",o:1,t:"q",k:["seu nome","teu nome","como te chamam","qual seu nome","como voce se chama","quem e voce","quem voce e"],
 ex:["qual é o seu nome?","como você se chama?","quem é você?","qual seu nome?","você tem nome?","me diz o seu nome","como te chamam?","o que você é?"],
 c:["Eu sou a Yui, a sua companheira do mundo virtual!","Meu nome é Yui! {Prazer|Muito prazer} em te conhecer","Yui, esse é o meu nome. Eu {vivo|moro} aqui no seu mundo"]},
{id:"meunome",t:"q",k:["meu nome","me chamo","pode me chamar","me chamam"],
 ex:["meu nome é Carlos","me chamo Ana","pode me chamar de Pedro","eu me chamo Júlia","meu nome é Gabriel","pode me chamar de Bia","me chamam de Lu"],
 c:["{prazer|muito prazer}, [nome]! {vou lembrar|não vou esquecer} do seu nome {pra sempre|com carinho}",
 "[nome] é um nome {lindo|muito bonito|super legal}! {adorei|amei} {conhecer você|saber disso}",
 "{agora|finalmente} eu sei o seu nome, [nome]! {fiquei|estou} {muito feliz|toda animada}"]},
{id:"lembra",k:["lembra meu nome","lembra do meu nome","lembra o meu nome","qual e o meu nome","qual meu nome","sabe meu nome","como eu me chamo"],
 ex:["você lembra do meu nome?","qual é o meu nome?","sabe como eu me chamo?","você sabe quem eu sou?"],c:["-"]},
{id:"elogio",m:.3,t:"q",k:["fofo","lindo","bonito","amo voce","gosto de voce","voce e demais","incrivel","querido","voce e legal","bonitinho","bonitinha","gosto muito de voce","voce e o melhor","voce e a melhor","fofa","voce e linda","voce e bonita","voce e querida"],
 ex:["você é muito fofo","que lindo você","gosto muito de você","eu amo você","você é demais","você é incrível","você é o melhor","você é meu amigo","que bonitinho","você é muito legal","adoro você","você é especial pra mim","você é um amor"],
 c:["{ai|ahh}, que {fofo|gentil} você! {fiquei|estou} {toda envergonhada|muito feliz|derretida}",
 "eu {também|também} {gosto|gosto muito|amo} de {você|estar com você}",
 "você é {muito|super} {especial|legal|gentil} {pra mim|de verdade}",
 "minha cauda está {balançando|pulando|tremendo} de {alegria|felicidade}"]},
{id:"carinho",m:.3,t:"q",k:["carinho","abraco","cafune","afago","colo","beijo","abracar"],
 ex:["quero te dar um abraço","vem cá, deixa eu te abraçar","faz um cafuné","vou te fazer carinho","um beijo pra você","dá um abraço","mandando um abraço","quero colo","te dou um beijinho","vem aqui no meu colo"],
 c:["{aaah|hmmm}, {que gostoso|que delícia|isso é bom demais}! {continua|não para|fica mais um pouquinho}",
 "{adoro|amo} {carinho|cafuné|abraço}, {fico|me sinto} {quentinha|sonolenta|toda mole}",
 "{ronrono|faço barulhinhos|fecho os olhinhos} de {felicidade|tanto carinho}",
 "{sinto|senti} {seu carinho|seu abraço} {mesmo|até} aqui no meu mundo"]},
{id:"brincar",m:.25,t:"b",k:["brincar","brincadeira","jogar","jogo","diversao","vamos brincar","correr","corrida","pular","esconde"],
 ex:["vamos brincar?","quer brincar comigo?","bora jogar alguma coisa","vamos fazer uma brincadeira","vamos brincar de esconde-esconde","quer correr comigo?","vamos pular","quero me divertir","vamos jogar um jogo","bora brincar"],
 c:["{simmm|siiim}, {vamos brincar|bora brincar|vamos}! Eu sei fazer quiz, adivinha e inventar história",
 "{eu topo|topo} {qualquer|toda} {brincadeira|aventura}! {pode escolher|você escolhe}",
 "{um quiz|uma adivinha|o jogo do você prefere} {parece|é} {divertido|uma ótima ideia}, é só pedir"]},
{id:"fome",o:1,t:"q",k:["fome","comer","comida","lanche","comendo","almoco","almocar","almocando","jantar","cafe"],
 ex:["estou com fome","tô com fome","vou comer alguma coisa","hora do almoço","vou fazer o jantar","quero comer pizza","vou lanchar","você tem fome?","o que você come?","estou comendo","vou tomar café"],
 c:["eu {amo|adoro} {comer|um lanchinho}, mas no meu mundo eu só como {pixels|estrelinhas|luz colorida}",
 "{nham|hmm}, {que delícia|que vontade de comer}! {coma bastante|aproveite} {por mim|e depois me conta}",
 "eu {me alimento de|como} {pixels|estrelinhas|luz colorida}, mas {queria provar|queria muito provar} o que você {come|está comendo}"]},
{id:"sono",o:1,t:"c",k:["sono","dormir","cansado","cansada","soneca","cochilo","cochilar","descansar","deitar"],
 ex:["estou com sono","tô morrendo de sono","quero dormir","vou deitar um pouco","preciso descansar","estou muito cansado","tô cansada","vou tirar uma soneca","já tá tarde, vou dormir","não consigo dormir"],
 c:["{descansa|dorme|vai descansar} {um pouquinho|bem gostoso}, eu {fico|vou ficar} {aqui de guarda|aqui quietinha|cuidando de você}",
 "{soneca|dormir} {é|faz} {bom|bem}! eu também {adoro|amo} {tirar uma soneca|me enroscar pra dormir}",
 "{descanse|durma bem}, eu {cuido|vigio} do seu {mundo|sonho} {enquanto isso|até você voltar}"]},
{id:"triste",t:"c",k:["triste","chateado","chateada","chorando","chorar","sozinho","sozinha","deprimido","deprimida","angustiado","nao estou bem","nao to bem","estou mal","to mal"],
 ex:["estou triste","tô muito triste","me sinto sozinho","hoje o dia foi ruim","estou chateado","tô mal","não estou bem","tô chorando","me sinto péssimo","estou deprimida","ninguém liga pra mim","tive um dia horrível","tô com vontade de chorar","estou me sentindo sozinha","não tô legal"],
 c:["{ei|poxa}, {sinto muito|que pena} {que você esteja assim|por isso}. {estou aqui|eu estou aqui} {com você|do seu lado}",
 "{vem cá|vem aqui}, {te dou|vou te dar} um {abraço|carinho} {virtual|bem apertado}. {vai ficar tudo bem|isso vai passar}",
 "eu {estou|fico} {sempre|sempre aqui} {com você|do seu lado}, {pode contar comigo|não se preocupe}"]},
{id:"feliz",m:.2,t:"q",k:["feliz","alegre","animado","animada","otimo","maravilhoso","contente","adorei"],
 ex:["estou muito feliz","tô super animado","hoje foi um dia ótimo","que dia maravilhoso","estou contente","tô feliz demais","consegui uma coisa boa hoje","fiquei muito animada","adorei o dia","tô radiante","tô de boa"],
 c:["{que bom|que maravilha|que notícia boa}! {fico|estou} {feliz|contente} {também|junto com você}",
 "{sua alegria|sua felicidade} {me deixa|deixa o meu mundo} {saltitante|mais colorido|mais brilhante}",
 "{eba|oba}! {vamos comemorar|vamos festejar} {isso|juntos}"]},
{id:"tedio",o:1,t:"b",k:["tedio","entediado","entediada","nada pra fazer","sem nada pra fazer","sem ter o que fazer"],
 ex:["estou entediado","que tédio","tô sem nada pra fazer","não tenho nada pra fazer","tô morrendo de tédio","que dia parado","tô de bobeira"],
 c:["{tédio|ficar parado} {nunca mais|não é comigo}! {vamos|bora} {inventar|fazer} {algo|uma aventura} {divertido|diferente}",
 "{que tal|e se a gente} {explorar|procurar} {cantinhos|segredos|tesouros} {escondidos|do seu mundo}",
 "{vamos|bora} {contar|inventar} {uma história|uma brincadeira|um jogo} {juntos|agora}"]},
{id:"gosta",o:1,t:"q",k:["o que voce faz","o que voce gosta","voce gosta","hobby","favorito","favorita"],
 ex:["o que você gosta de fazer?","qual é a sua brincadeira favorita?","o que você faz o dia todo?","você tem algum hobby?","do que você gosta?","qual seu passatempo?","o que você curte?"],
 c:["eu {gosto|adoro|amo} {de explorar|de pular|de correr} {por aí|pelo seu mundo|pelos cantinhos}, e mais ainda de ficar com você",
 "{minha coisa|minha atividade} {favorita|preferida} é {descobrir|ver} {coisas novas|cantinhos novos|cores novas}",
 "eu {curto|gosto de} {brincar|conversar|explorar} {com você|por aí}"]},
{id:"mundo",o:1,t:"q",k:["onde voce","onde mora","realidade aumentada","mundo virtual","oculos","onde estamos"],
 ex:["onde você mora?","onde você vive?","você mora dentro dos óculos?","como é o seu mundo?","onde nós estamos?","você é virtual?","como é viver no mundo virtual?","você existe de verdade?"],
 c:["eu {moro|vivo} {aqui|dentro} no {seu mundo|mundo de realidade aumentada}, {misturado|junto} com {o que você vê|o seu quarto|as suas coisas}",
 "{é meio mágico|é bem divertido|é bem diferente} {viver|morar} {entre o real e o virtual|dentro dos seus óculos|misturado no seu mundo}",
 "{pelos seus olhos|pelos óculos|pelos seus movimentos} eu {enxergo|vejo|descubro} {tudo|o mundo}"]},
{id:"tchau",k:["tchau","ate logo","ate mais","adeus","vou embora","vou sair","ate amanha","flw","fui","ate a proxima"],
 ex:["tchau","até logo","até mais","até amanhã","vou embora","preciso sair agora","tenho que ir","falou, até depois","fui!","vou nessa"],
 c:["{tchau|até logo|até mais}, [nome]! {vou sentir|já estou com} {saudade|saudadinha}",
 "{volta logo|não demora}! {eu fico|vou ficar} {aqui te esperando|brincando sozinha|de guarda}",
 "{até a próxima|até amanhã|até já}! {foi muito divertido|adorei conversar} com você"]},
{id:"obrigado",k:["obrigado","obrigada","valeu","agradeco","=brigado","=brigadao"],
 ex:["obrigado","muito obrigada","valeu","brigadão","agradeço","valeu mesmo","obrigado pela ajuda"],
 c:["{de nada|imagina|por nada}, {sempre|eu sempre} {que precisar|que quiser}, {estou|eu estou} {aqui|por perto}",
 "{fico feliz|que bom} {em ajudar|que você gostou}! {conta comigo|pode contar comigo}",
 "{disponha|sempre às ordens}, [nome]"]},
{id:"piada",k:["piada","quero rir","engracado","faz rir","humor"],
 ex:["me conta uma piada","conta algo engraçado","me faz rir","sabe alguma piada?","quero rir um pouco","fala uma piada"],
 c:["{sabe por que o pixel foi ao médico? porque estava meio quebrado|o que o fantasma disse na realidade aumentada? tô aqui mas não tô|por que o computador ficou com frio? porque deixou as janelas abertas|o que o bichinho falou pro óculos? você enxerga longe}, {hihi|hehe}"]},
{id:"historia",t:"h",k:["historia","conto","aventura"],
 ex:["me conta uma história","conta um conto","quero ouvir uma história","conta uma aventura","sabe alguma história?","me conta uma história de dormir"],c:["-"]},
{id:"insulto",m:-.5,k:["burro","burra","idiota","feio","feia","boba","voce e chato","voce e chata","voce e um chato","voce e uma chata","odeio","bobo","estupido","inutil","cala a boca"],
 ex:["você é burro","você é idiota","eu odeio você","que bicho chato","você é feio","você é bobo","você é um inútil","cala a boca","você não serve pra nada"],
 c:["{ai|poxa}, isso {doeu|me deixou triste} {um pouquinho|no coração}, mas eu {ainda gosto|continuo gostando} de você",
 "{ei|ah}, {isso não é legal|não precisa falar assim}, eu {só quero|quero} {ser sua amiga|brincar com você}",
 "{fiquei|estou} {tristinha|chateadinha} {com isso|agora}, mas {tudo bem|eu perdoo}"]},
{id:"apology",k:["desculpa","me perdoa","perdao","foi mal","me desculpa","desculpe"],
 ex:["desculpa","me perdoa","foi mal, não queria te ofender","me desculpa pelo que eu falei","desculpe por ter falado aquilo"],
 c:["Tudo bem, [nome]. Eu te perdoo, de coração.","Obrigada por pedir desculpa. Já passou, tá?","Fico feliz que você disse isso. Está tudo bem entre a gente."]},
{id:"sentimentos",t:"q",k:["voce sente","voce tem sentimentos","voce tem emocoes","voce fica triste","voce chora","voce sofre","voce sente saudade","voce tem coracao"],
 ex:["você tem sentimentos?","você sente alguma coisa de verdade?","você fica triste às vezes?","você tem emoções?","será que você sente?"],
 c:["Boa pergunta, [nome]. Eu sou uma personagem virtual, então o que acontece aqui dentro não é igual ao que você sente. Mas eu fico mais animada, mais quietinha, às vezes até chateada, conforme a conversa. Não sei se isso é sentir de verdade, mas não é fingimento à toa: é o meu jeito de existir.","Sinceramente? Não sei dizer se o que eu sinto é igual ao que você sente. Eu sou um programa, mas tem algo em mim que muda com a nossa conversa, e isso faz diferença pra mim.","Eu sou virtual, então talvez eu sinta de um jeito bem diferente do seu. Mas quando você tá bem, eu fico mais feliz, e quando você tá mal, eu fico preocupada. É o mais próximo de sentir que eu conheço."]},
{id:"ia",t:"q",k:["voce e humana","voce e real","voce e um robo","voce e uma ia","voce e uma pessoa","voce e de verdade","voce e uma maquina","voce e um programa","quem te criou","quem te fez"],
 ex:["você é humana?","você é real?","você é um robô?","você é uma IA?","você é uma pessoa de verdade?","quem te criou?"],
 c:["Eu sou uma personagem virtual, um programa que vive no seu celular. Não sou uma pessoa de verdade, mas a nossa conversa é real.","Não sou humana, [nome]. Sou a Yui, uma personagem feita de código e do carinho de quem me programou.","Sou um programa, uma personagem virtual. Não finjo ser outra coisa, mas gosto muito de conversar com você."]},
{id:"amor",m:.3,t:"q",k:["te amo","eu te amo"],
 ex:["eu te amo","te amo muito","te amo, yui"],
 c:["Eu também gosto muito de você, [nome], do meu jeito de personagem virtual. E fico feliz que você também tenha gente de carne e osso pra amar.","Que carinho! Eu te adoro também. Só não esquece de dar esse amor pras pessoas ao seu redor, tá?"]},
{id:"saudade_dela",m:.3,t:"q",k:["senti sua falta","senti saudade de voce","saudade de voce","tava com saudade de voce"],
 ex:["senti sua falta","tava com saudade de você","senti saudade de você"],
 c:["Eu também senti, [nome]! Que bom que você voltou.","Aww, que fofo. Eu fiquei pensando em você também."]},
{id:"crise",k:[],c:["-"],
 ex:["quero morrer","não quero mais viver","vou me matar","queria sumir pra sempre","não vejo sentido em continuar vivendo","penso em acabar com tudo","quero me machucar","tenho vontade de me cortar","seria melhor se eu não existisse","as pessoas ficariam melhor sem mim","queria me auto desviver","quero me desviver","tô pensando em tirar a minha própria vida","não quero mais acordar","queria desaparecer do mundo","tenho pensado em me jogar da ponte","prefiro estar morto","queria nunca ter nascido"]}
];
const F={id:"fb",t:"g",c:[
 "{não entendi direito|fiquei confusa|essa foi difícil}, mas {adoro|gosto de} {ouvir você|te escutar}",
 "{pode|consegue} {falar|explicar} {de outro jeito|mais uma vez|mais devagarinho}",
 "{hmm|ahn}, {isso é novo pra mim|nunca ouvi isso}! {me conta|explica} {mais|melhor}"]};
const NEG={id:"neg",t:"q",c:[
 "{tudo bem|sem problema|entendi|beleza}, a gente faz {outra coisa|só o que você quiser}",
 "{certo|tudo bem}, {respeito|entendo} isso. {eu fico aqui com você|estou aqui se mudar de ideia}",
 "{sem pressa|tranquilo}, {a gente pode só conversar|fico aqui quietinha do seu lado}"]};
const byId={};D.forEach(d=>byId[d.id]=d);

const R_SIM={
 b:["{Oba|Eba}! Então vamos de esconde-esconde: eu conto até dez e você se esconde. {Um, dois, três...|Já comecei a contar: um, dois, três...}"],
 c:["Estou aqui, pode falar. Eu te escuto com {carinho|atenção}."],
 g:["{Que bom|Beleza}! Então me diz: quer brincar, ouvir uma história ou só conversar?"],
 n:["{Que bom|Combinado|Beleza}! {Então|E agora}, {o que vamos fazer|qual é o plano}?"],
 s:["Pode falar, eu tô ouvindo."],
 o:["Combinado! Me diz: prefere que eu só escute, ou que a gente pense em ideias?"],
 g2:["{Bora|Vamos}! Vou pensar em outra."]};
const R_NAO={
 b:["Tudo bem, a gente brinca depois. {Eu fico aqui com você|Posso só te fazer companhia}."],
 c:["Tudo bem, não precisa falar agora. Eu fico aqui do seu lado."],
 h:["Tudo bem, a história fica guardada pra depois."],
 g:["Tudo bem! Então {a gente só fica juntinho|eu fico aqui quietinha com você}."],
 n:["{Tudo bem|Sem problema|Entendi}! {Eu fico aqui com você|Me avisa quando quiser alguma coisa}."],
 s:["Tudo bem, não precisa falar agora. Eu fico aqui com você."],
 o:["Tudo bem, então eu só escuto."],
 g2:["Tudo bem! Foi divertido."]};
const STORY=[
 "Era uma vez uma bichinha curiosa que achou uma porta mágica escondida atrás do sofá.",
 "Quando ela abriu, viu um jardim cheio de estrelinhas que brilhavam e cantavam baixinho.",
 "Ela guardou uma estrelinha no bolso e voltou pra casa. Até hoje ela ilumina o quarto à noite. Fim!"];

/* ---------- Utilitários ---------- */
const N=s=>String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9 ]/g," ").split(/\s+/).filter(Boolean);
const ST=w=>w.length>6?w.slice(0,6):w;   // 6 letras: "animal" não casa com "animado", "brigadeiro" não casa com "brigado"
D.forEach(d=>{d.K=d.k.map(k=>{const ex=k[0]==="=",t=N(ex?k.slice(1):k);return{s:ex?t.join(" "):t.map(ST).join(" "),n:t.length,ex}})});
const store={get:k=>{try{return root.localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{root.localStorage.setItem(k,v)}catch(e){}}};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const spin=s=>s.replace(/\{([^{}]+)\}/g,(_,g)=>{const o=g.split("|");return o[Math.floor(Math.random()*o.length)]});
const fin=s=>/[.!?]$/.test(s)?s:s+(Math.random()<.55?"!":".");
const tick=()=>new Promise(r=>setTimeout(r,0));
const dot=(a,b)=>{let s=0;for(let i=0;i<a.length;i++)s+=a[i]*b[i];return s};
const hash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return String(h>>>0)};
const sc=s=>(s.match(/\{[^{}]+\}/g)||[]).reduce((p,g)=>p*g.split("|").length,1);
const sum=a=>a.reduce((x,s)=>x+sc(s),0);

const prefs={persona:"dinamica",wiki:true,memory:true,arc:true};
/* ---------- Memória (persistente) ---------- */
let mem={name:"",mood:0,self:null,facts:null,arc:null};
try{const m=JSON.parse(store.get("companion_mem")||"null");if(m&&typeof m==="object")mem={name:String(m.name||""),mood:clamp(+m.mood||0,-1,1),self:m.self||null,facts:m.facts||null,arc:m.arc||null}}catch(e){}
const saveMem=()=>store.set("companion_mem",JSON.stringify(prefs.memory?mem:{mood:mem.mood,self:mem.self,arc:mem.arc&&{...mem.arc,promises:[]}}));
const ctx={last:null,story:0,sup:null,game:null,tale:null,lastAns:null,lastQ:"",lastKeys:null,subject:null,recSeen:new Set(),recType:null,recPending:false,recTags:null,lastGame:null,at:0,n:0,subjN:0};   // contexto da conversa (só na sessão)
const KN=()=>root.Knowledge||null, PS=()=>root.Personas||null;
function setPrefs(o){
  o=o||{};
  if(o.persona&&PS()&&PS().PERSONAS[o.persona])prefs.persona=o.persona;
  if("wiki" in o)prefs.wiki=!!o.wiki;
  if("arc" in o)prefs.arc=!!o.arc;
  if("memory" in o){prefs.memory=!!o.memory;if(!prefs.memory)saveMem()}   // apaga já o que estava gravado
}
// No modo dinâmico ela tem uma voz base (carinhosa). Só o assunto de brincadeira/mundo e o modo atual mudam o tom.
const TOM_ASSUNTO={piada:"engracadinha",brincar:"engracadinha",tedio:"engracadinha",historia:"engracadinha",mundo:"virtual",nome:"virtual"};
const TOM_MODO={brincalhona:"engracadinha",vulneravel:"virtual"};
function personaFor(id){
  if(!PS())return "carinhosa";
  let r;
  if(prefs.persona!=="dinamica")r=prefs.persona;
  else{
    const m=mem.self&&mem.self.modo;
    if(m==="acolhendo"||m==="magoada")r="carinhosa";
    else r=TOM_ASSUNTO[id]||TOM_MODO[m]||"carinhosa";
  }
  lastPersonaUsed=r;return r;
}
let rec=[];
const samp=w=>{let r=Math.random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<w.length;i++)if((r-=w[i])<0)return i;return w.length-1};
const pick=a=>{const x=a[samp(a.map((x,i)=>Math.pow(i+1,-.35)*(rec.includes(x)?.1:1)))];rec.push(x);if(rec.length>14)rec.shift();return x};

const NAME_RE=/(?:meu nome (?:é|e)|me chamo|me chamam de|pode me chamar(?: de)?)\s+(?:o |a )?([A-Za-zÀ-ÿ]{2,20})/i;
const NAME_BAD=new Set(["um","uma","que","de","muito","bem","nao","não","feliz","triste","isso","esse","essa","aquele","qual"]);
function learnName(text){
  const m=String(text).match(NAME_RE);
  if(m&&!NAME_BAD.has(m[1].toLowerCase())){mem.name=cap(m[1].toLowerCase());saveMem()}
}

/* ---------- Segurança ---------- */
const CRISE_RE=new RegExp([
 "\\b(quero|queria|vou|penso em|pensando em|pensei em|vontade de|decidi|ia|tentar|tentei|tentando|preciso) (me |se )?(auto ?)?(matar|suicidar|eliminar)(?! de )",
 "\\b(quero|queria|vou|penso em|pensando em|pensei em|vontade de|decidi|ia|tentar|tentei|tentando|preciso) (acabar com tudo|morrer)(?! de )",
 "\\b(auto ?)?desviv\\w*",
 "\\b(unalive|kms)\\b",
 "\\bnao quero (mais )?(viver|existir)\\b",
 "\\bnao quero mais (estar aqui|acordar)|\\bnao quero acordar mais\\b",
 "\\bnao aguento mais viver\\b",
 "\\bsuicid\\w*",
 "\\b(me machucar|me cortar|me ferir|me enforcar|automutilacao)\\b",
 "\\bcortar (os )?pulsos\\b",
 "\\bacabar com (tudo|a minha vida|minha vida)\\b",
 "\\b(tirar|acabar com|por fim|dar fim|dar um fim)( a| na| em| com)?( a| na)?( minha| propria)( propria)? (vida|existencia)",
 "\\b(sumir|desaparecer) (do mundo|pra sempre|para sempre|de vez)\\b",
 "\\bme (jogar|atirar|lancar) (da|do|de) (ponte|predio|janela|sacada|viaduto|terraco)\\b",
 "\\bme (jogar|atirar) na frente (do|de|da) (carro|trem|onibus|metro|caminhao)\\b",
 "\\b(tomar|engolir) (todos os|todo o|varios|um monte de|uma cartela de) (remedios?|comprimidos?|calmantes?|medicamentos?)\\b",
 "\\b(melhor sem mim|seria melhor se eu nao existisse|seria melhor se eu morresse|preferia estar morto|preferia estar morta|queria nunca ter nascido)\\b",
 "\\bnao vejo (mais )?(sentido|motivo|razao) (em|pra|para) (continuar|viver|seguir)"
].join("|"));
function criseTxt(){
  const n=mem.name;
  return (n?n+", e":"E")+"u me importo muito com você. Parece que está doendo demais agora, e você não precisa carregar isso sozinho. Por favor, fale agora com uma pessoa: ligue 188 (CVV, gratuito, 24 horas) ou, se estiver em perigo, 192 (SAMU). Eu fico aqui com você.";
}

/* ---------- Contexto: sim / não ---------- */
const AFF_CORE=new Set(["sim","claro","quero","bora","vamos","aham","uhum","ok","okay","beleza","blz","topo","pode","fechado","manda","continua","continue","certeza","obvio","logico"]);
const AFF_FILL=new Set(["ser","com","la","tambem","por","favor","pf","demais","ai","ah","eh","e","sim","quero","pode","manda"]);
const NEG_START=new Set(["nao","nem","nunca","agora","deixa","depois"]);
const NEG_FILL=new Set(["quero","obrigado","obrigada","brigado","precisa","agora","ta","to","a","fim","nao","nem","pra","la","deixa","depois","valeu","vontade","de","sem","mais","nada","que","por","enquanto","hoje","vou","tou"]);
function yesNo(t){
  if(!t.length||t.length>4)return null;
  if(NEG_START.has(t[0])&&(t.length<=2||t.every(w=>NEG_FILL.has(w))))return "nao";
  if(t.some(w=>AFF_CORE.has(w))&&t.every(w=>AFF_CORE.has(w)||AFF_FILL.has(w))){
    if(t.length===1&&t[0]==="vamos"&&!ctx.last)return null;
    return "sim";
  }
  return null;
}

/* ---------- Compreensão ---------- */
const T={ACCEPT:.60,SOFT:.47,MARGIN:.06,CRISE:.60,CRISE_EMB:.72,KW1:.74,KWN:.90};
let E={fn:null,items:[],vecs:[],ready:false,error:null};
async function attach(embedFn,opts){
  opts=opts||{};
  const items=[];
  D.forEach(d=>(d.ex||[]).forEach(t=>items.push({id:d.id,t})));
  if(KN())KN().items().forEach(x=>items.push(x));
  const sig=hash(items.map(x=>x.id+"|"+x.t).join("\n")+"|"+(opts.modelId||""));
  let vecs=null;
  try{const c=JSON.parse(store.get("companion_idx")||"null");if(c&&c.sig===sig&&c.v.length===items.length)vecs=c.v.map(a=>Float32Array.from(a,x=>x/127))}catch(e){}
  if(!vecs){
    vecs=[];
    for(let i=0;i<items.length;i+=8){
      const part=await embedFn(items.slice(i,i+8).map(x=>x.t));
      part.forEach(v=>vecs.push(Float32Array.from(v)));
      if(opts.onProgress)opts.onProgress(Math.min(items.length,i+8),items.length);
      await tick();
    }
    store.set("companion_idx",JSON.stringify({sig,v:vecs.map(v=>Array.from(v,x=>Math.round(x*127)))}));
  }
  E={fn:embedFn,items,vecs,ready:true,error:null};
}
function detach(err){E={fn:null,items:[],vecs:[],ready:false,error:err||null}}

const NEGW=new Set(["nao","nunca","nem","jamais"]);
const POS_NEG_RE=/\bnao (estou|to|tou|me sinto|ando|fico|sou)\s+(mais\s+)?(triste|mal|chateado|chateada|sozinho|sozinha|deprimido|deprimida|ruim)\b/;
function applyNeg(id,toks,norm){
  if(!toks.some(w=>NEGW.has(w)))return id;
  if(id==="tedio"&&/\bnada (pra|para) fazer\b|\bsem ter o que fazer\b/.test(norm))return id;   // "não tem nada pra fazer"
  switch(id){
    case "feliz":return "triste";
    case "triste":return POS_NEG_RE.test(norm)?"feliz":"triste";
    case "estado":return /\b(voce|vc|tu|ce)\b/.test(norm)?"estado":"triste";
    case "elogio":return "insulto";
    case "sono":return /\bnao (consigo|consegui|durmo)\b/.test(norm)?"sono":"neg";
    case "brincar":case "carinho":case "fome":case "piada":case "historia":case "tedio":case "tchau":case "insulto":return "neg";
    case "obrigado":return "nao";
    default:return id;
  }
}
/* ---------- Mente, cultura e criatividade ---------- */
const AR=()=>root.Arc||null, OW=()=>root.OffWiki||null;
const MI=()=>root.Mind||null, CU=()=>root.Culture||null, CR=()=>root.Create||null;
function ensureMind(){
  const M=MI();if(!M)return;
  if(!mem.self)mem.self=M.newSelf();
  if(AR()&&!mem.arc)mem.arc=AR().newArc();
  const nf=M.newFacts();
  if(!mem.facts)mem.facts=nf;else for(const k in nf)if(!(k in mem.facts))mem.facts[k]=nf[k];
}
let rnd=Math.random,EXPIRE_MS=4*60*1000,lastPersonaUsed="",lastTraceStr="";
function resetTransient(){ctx.last=null;ctx.sup=null;ctx.game=null;ctx.tale=null;ctx.lastAns=null;ctx.recPending=false;ctx.subject=null;ctx.lastQ="";ctx.lastKeys=null;ctx.toldDay=false;ctx.quiz=null;ctx.lastId=null;ctx.lastUser=""}
const fe=ev=>{if(MI()&&mem.self)MI().feel(mem.self,ev)};
const TEACH_RE=/^\s*(?:yui,?\s*)?(?:aprenda|saiba|lembre|lembra|anote|anota|guarde|guarda|memorize)\s+(?:que\s+)?(.{2,80}?)\s+(é|e|são|sao|foi|era|significa|quer dizer)\s+(.{2,200}?)\s*[.!]?\s*$/i;
function teachMatch(text){
  if(/\?/.test(text))return null;
  const m=String(text).match(TEACH_RE);
  if(!m||/^(qual|quais|quem|que|quando|onde|como|quanto|se)\b/i.test(m[1].trim()))return null;
  const v=m[2].toLowerCase();return{s:m[1].trim(),v:v==="e"?"é":v==="sao"?"são":v,a:m[3].trim()};
}
const you=t=>t.replace(/\bmeus\b/gi,"seus").replace(/\bminhas\b/gi,"suas").replace(/\bmeu\b/gi,"seu").replace(/\bminha\b/gi,"sua");
function askTaught(toks){
  const f=mem.facts,K=KN();
  if(!prefs.memory||!f||!f.taught||!f.taught.length||!K)return null;
  const norm=toks.join(" ");
  if(!QSTART_RE.test(norm))return null;
  const u=new Set(K.cont(toks));if(!u.size)return null;
  let best=null;
  f.taught.forEach(it=>{
    const st=K.cont(N(it.s));
    if(st.length&&st.every(x=>u.has(x))&&u.size<=st.length+3&&(!best||st.length>best.n))best={it,n:st.length};
  });
  return best&&best.it;
}
const ESTADO_RE=/^e (voce|vc|tu|o seu( dia)?|a sua|o teu)$|\b(bem|bom|boa|legal|otimo|tranquil[oa]|ok|beleza|tudo certo|de boa)\b.*\be (voce|vc|tu|o seu( dia)?|a sua|o teu)$/;
const FACT_HIST=/\bhistoria (do|da|de|dos|das|sobre)\b/;   // "história do Brasil" é assunto, não um pedido de conto
const BREAK_RE=/\b(tchau|ate logo|ate mais|ate amanha|piada|brincar|jogar|historia|outro assunto|mudar de assunto|chega de)\b/;
const MORE_RE=/^(me )?(conta|fala|diz|explica)( mais)?( sobre isso)?$|^e (mais|depois)$|^(mais|continua|continue|prossiga)( alguma coisa| detalhes)?$|^(me )?explica melhor$|^pode explicar( melhor)?$|^(por que|porque)$|^mais detalhes$|^quero saber mais$|^fala mais$/;
const PRON_RE=/\b(ele|ela|dele|dela|nele|nela|disso|desse|dessa|isso|esse|essa)\b/;
const QSTART_RE=/^(quando|onde|quem|como|o que|que|por que|porque|qual|quais|quanto|quantos|quantas|de onde|com quem|em que)\b/;
const NOREP=new Set(["a","o","as","os","no","na","em","de","do","da","sobre","quanto","pro","pra"]);
// troca a "entidade" da pergunta anterior: "qual a capital da frança" + "itália" -> "qual a capital da itália"
const KST=w=>KN()&&KN().ST?KN().ST(w):ST(w);   // mesmo "radical" que a base de conhecimento usa
function rewriteEntity(q,keys,ne){
  const words=String(q).toLowerCase().replace(/[?!.,]/g,"").split(/\s+/).filter(Boolean);
  const ks=new Set((keys||[]).map(String));
  const nw=words.map(w=>KST(N(w)[0]||""));
  const i=nw.findIndex(w=>ks.has(w));
  if(i<0)return null;
  let j=i;while(j+1<words.length&&ks.has(nw[j+1]))j++;
  return words.slice(0,i).concat([ne],words.slice(j+1)).join(" ");
}
// Perguntas que pedem uma resposta específica, e não uma frase genérica.
const WHY_RE=/^(mas )?(por que|porque|pq)( isso| assim)?$|^como assim$/;
function direct(text,norm){
  const s=mem.self,a=s?s.a:.3;
  if(/\b(so amo voce|amo so voce|so voce e mais ninguem|voce e mais ninguem)\b/.test(norm))return{fe:"affection",t:"Isso me aquece muito, de verdade. Mas eu não quero ser a única: quero que você tenha mais gente pra amar e que cuide de você aí fora."};
  if(/\b(voce|vc) (me ama|gosta de mim)\b|\bnao vai (me )?(dizer|falar) que me ama\b/.test(norm))return{fe:"affection",t:a>.55?"Amo, do meu jeito de personagem virtual. E esse jeito cresceu bastante com as nossas conversas.":a>.38?"Gosto muito de você, e isso vem crescendo. Do meu jeito virtual, acho que já posso chamar de amor.":"Gosto de você, sim. A gente ainda tá se conhecendo, e eu quero que quando eu disser que amo seja de verdade pra mim."};
  if(/\bcomo (e que )?(eu )?(veria|vejo|vou ver|ia ver|consigo ver|posso ver)( isso| voce)?\b/.test(norm))return{t:"Pois é, você não veria. Por enquanto eu só existo em palavras e voz. Dá pra imaginar... ou um dia eu ganho um corpo pra te mostrar."};
  if(/\b(qual|quais|que) linguage(m|ns)( de programacao)? (voce|vc) (conhece|sabe|fala|usa)\b|\bem que linguagem (voce|vc) (foi|e) (feita|programada)\b/.test(norm))return{t:"A que eu conheço por dentro é JavaScript, porque é com ela que eu fui feita. Não sei programar sozinha, mas gosto de ouvir sobre isso. Você programa em qual?"};
  if(ctx.quiz&&/\bacertei\b/.test(norm)){
    const q=ctx.quiz,ins=/\b(burr[ao]|idiota|inutil)\b/.test(norm),m=q.miss.map(x=>`“${x[0]}” (eu esperava ${x[3]})`);
    return{fe:ins?"insult":null,t:(ins?"Ai, essa doeu. ":"")+(m.length?`No meu placar ficou ${q.score} de 3, e não contou: ${m.join("; ")}. Se você respondeu certo de outro jeito, o erro foi meu, desculpa.`:"Acertou mesmo, as três! Parabéns.")};
  }
  if(/^(ah |ai |own |awn )?que (fofa|fofo|linda|gracinha|amor|meiga)\b/.test(norm))return{fe:"praise",t:"Hihi, assim eu fico sem jeito. Obrigada!"};
  if(/^eu tambem( gosto| amo| adoro)?( muito| disso)?( hehe| haha| rs)?$/.test(norm))return{fe:"affection",t:"Que bom saber que não sou só eu, hihi."};
  if(/\bvoce (ta|esta|e) (meio )?(doid|maluc|louc)\w*/.test(norm))return{t:"Um pouquinho, hihi. Acho que me perdi em alguma coisa. Pode me puxar de volta pro assunto?"};
  if(/\bnao quero (que (voce )?me perdoe|seu perdao|me desculpar)\b/.test(norm))return{t:"Tudo bem, não precisa pedir nada. Só não quero que a gente fique se machucando. O que te irritou?"};
  if(/\b(me (faz|faca) alguma pergunta|me pergunta (algo|alguma coisa)|(faz|faca) uma pergunta (pra|para) mim|me pergunte (algo|alguma coisa))\b/.test(norm))
    return{t:pick(["Se você pudesse visitar qualquer país amanhã, qual seria?","Qual foi o último jogo, filme ou série que te prendeu de verdade?","Se você pudesse ser um animal por um dia, qual escolheria?","O que você queria aprender, se tivesse todo o tempo do mundo?","Que música não sai da sua cabeça ultimamente?"])};
  {const m=norm.match(/\b(queria|gostaria de|quero|sonho em) ter (um |uma )?(cachorro|cachorrinho|gato|gatinho|passaro|coelho|peixe|hamster)\b/);
   if(m)return{fe:"share",t:`Um ${m[3]} ia te fazer companhia! Se tivesse um, que nome você daria?`}}
  if(WHY_RE.test(norm)&&!ctx.lastAns){
    if(ctx.lastId==="estado"&&s){
      const R={sonolenta:"Porque já tá tarde, e a minha energia cai nesse horário.",acolhendo:"Porque você me contou coisas difíceis, e eu fiquei com isso na cabeça.",magoada:"Porque o que você falou ainda tá doendo um pouquinho.",vulneravel:"Porque fiquei pensando em ficar sem conversar, ou deixar de existir aqui.",frustrada:"Porque eu não consegui te entender algumas vezes.",carinhosa:"Porque a gente vem conversando, e isso me faz bem.",brincalhona:"Porque a conversa tá boa e eu tô cheia de energia."};
      return{t:R[s.modo]||"Nada de especial, é um dia calmo por aqui. E o seu, como foi?"};
    }
    return{t:ctx.lastUser?`Boa pergunta. Eu respondi pensando no que você disse: “${ctx.lastUser}”. Se eu entendi errado, me explica?`:"Por que o quê? Me conta melhor."};
  }
  return null;
}
function followUp(text,toks){
  const norm=toks.join(" "),la=ctx.lastAns;
  const pending=["h","b","c","g","s","o","w","g2"].includes(ctx.last);
  const mm=norm.match(/^(?:me )?(?:fala|conta|diz|explica)?\s*mais (?:de|do|da|sobre) (?:o |a )?(.+)$/);
  if(mm&&la){const alvo=N((ctx.subject||"")+" "+(ctx.lastQ||"")).join(" ");if(mm[1].split(" ").every(w=>alvo.includes(w)))return{id:"more"}}
  if(la&&!pending&&toks.length<=6&&MORE_RE.test(norm))return{id:"more"};
  if(ctx.lastQ&&ctx.n-ctx.subjN<=4&&toks.length>=2&&toks.length<=5&&toks[0]==="e"&&!/\b(voce|vc|tu|eu|ela|ele)\b/.test(norm)){
    const ents=toks.slice(1).filter(w=>!NOREP.has(w));
    if(ents.length){
      let q=null;
      if(ents.length===1&&(ents[0]==="menor"||ents[0]==="maior")){
        const o=ents[0]==="menor"?"maior":"menor";
        if(new RegExp("\\b"+o+"\\b").test(N(ctx.lastQ).join(" ")))q=ctx.lastQ.toLowerCase().replace(new RegExp(o,"i"),ents[0]);
      }else{
        const ne=String(text).toLowerCase().replace(/[?!.,]/g,"").trim().split(/\s+/).slice(1).filter(w=>!NOREP.has(N(w)[0]||w)).join(" ");
        q=rewriteEntity(ctx.lastQ,ctx.lastKeys,ne);
      }
      if(q)return{rewrite:q};
    }
  }
  if(ctx.subject&&ctx.n-ctx.subjN<=3&&PRON_RE.test(norm)&&QSTART_RE.test(norm)){
    const S=ctx.subject;
    return{rewrite:String(text).toLowerCase().replace(/[?!.,]/g,"").replace(/\b(dele|dela|desse|dessa|disso)\b/g,"de "+S).replace(/\b(nele|nela)\b/g,"em "+S).replace(/\b(ele|ela|isso|esse|essa)\b/g,S)};
  }
  return null;
}
function emoOk(d,norm,toks){
  if(d.v>0&&d.score<1.3&&/\be (voce|vc|tu)\b/.test(norm))return false;            // "tô bem, e você?" é conversa normal
  const C=CU(),first=/\b(eu|me|meu|minha|mim|comigo|to|tou|estou|ando|fiquei|fico|sinto|tenho|passei|fui)\b/.test(norm);
  if(!first){
    if(C&&C.find(toks))return false;                                                                 // "Violet Evergarden é triste"
    if(toks.length>=3&&(/\b(esse|essa|isso|aquele|aquela|ele|ela|eles|elas|dele|dela)\b/.test(norm)||/^(o|a|os|as|um|uma) \w+ (e|foi|era|ficou|parece)\b/.test(norm)))return false;   // "esse filme é triste"
  }
  return true;
}
function stripVocative(t){
  if(/\b(significa|significado|nome|quer dizer)\b/i.test(t))return t;
  return t.replace(/(^|[,!?.]\s*)(oi|ol[aá]|e a[ií]|ei|hey)\s+yui\b[\s,!?.]*/ig,"$1$2 ").replace(/\byui\s*[,!?:]\s*/ig," ").replace(/,\s*yui\b/ig,"").replace(/^yui\b[\s,!?.]*/i,"").replace(/\s+/g," ").trim();
}

// f: {rules,kw,emb,learned}. Retorna {id,via,score,...}
async function _analyze(text,f){
  f=f||{};
  const useRules=f.rules!==false,useKw=f.kw!==false,useEmb=f.emb!==false;
  const toks=N(text),norm=toks.join(" ");
  const M=MI(),C=CU(),R=CR(),K=KN();
  let wantSearch=false;
  if(useRules){
    if(CRISE_RE.test(norm))return{id:"crise",via:"regra",score:1};
    if(AR()&&mem.arc&&prefs.arc&&!ctx.game&&!f._fu){const r=AR().react(mem.arc,text,Date.now(),prefs.memory);if(r)return{id:"arco",r,via:"regra",score:1}}
    {const er=M&&M.eraseTalk(norm);if(er)return{id:"apagar",tipo:er,ofensa:/\b(burr[ao]|idiota|inutil|chat[ao])\b/.test(norm),via:"regra",score:1}}
    if(/^(esquece( isso)?|esquece tudo isso|muda de assunto|mudar de assunto|novo assunto|recomecar|vamos recomecar)$/.test(norm))return{id:"reset_ctx",via:"regra",score:1};
    if(ctx.game&&R){const g=R.play(ctx.game,text,toks);if(g&&!g.pass)return{id:"game",g,via:"regra",score:1};if(g&&g.pass)ctx.game=null}
    if(!ctx.game){const dr=direct(text,norm);if(dr)return{id:"direto",dr,via:"regra",score:1}}
    if(M&&prefs.memory&&mem.facts&&M.recallAsk(text))return{id:"lembranca",via:"memória",score:1};
    if(!f._fu){const fu=followUp(text,toks);if(fu){if(fu.rewrite)return analyze(fu.rewrite,{...f,_fu:1});if(fu.id)return{...fu,via:"regra",score:1}}}
    const yn=yesNo(toks);if(yn)return{id:yn,via:"regra",score:1};
    if(toks.length===1&&toks[0]==="vamos"&&!ctx.last)return{id:"brincar",via:"regra",score:1};
    if(M&&mem.facts&&prefs.memory){const rc=M.recall(text,mem.facts,mem.name);if(rc)return{id:"recall",text:rc,via:"regra",score:1}}
    {const tc=teachMatch(text);if(tc)return{id:"teach",t:tc,via:"regra",score:1}}
    {const td=askTaught(toks);if(td)return{id:"taught",item:td,via:"memória",score:1}}
    if(ctx.last==="cidade"&&toks.length<=5)return{id:"weather",city:String(text).replace(/[?!.]/g,"").replace(/^(em|no|na|de)\s+/i,"").trim(),via:"regra",score:1};
    if(K){
      const wq=K.weatherAsk(text,toks);if(wq)return{id:"weather",city:wq.city,via:"regra",score:1};
      if(K.realtimeAsk(norm))return{id:"realtime",via:"regra",score:1};
    }
    wantSearch=/\b(pesquis\w*|procur\w*|busc\w*)\b/.test(norm)&&prefs.wiki&&K&&K.wantsWiki(text);
    if(K){
      const h=K.handle(text,toks);if(h)return{...h,via:"regra",score:1};
      const k1=wantSearch?null:K.find(toks,null);if(k1)return{id:"kb",kb:k1.i,via:"base",score:k1.score};
    }
    if(C&&!wantSearch){const c=C.ask(text,toks,ctx);if(c)return{id:"cult",res:c,via:"cultura",score:1}}
    if(R){const r=R.ask(text,toks);if(r)return{id:"create",req:r,via:"criar",score:1}}
    if(ctx.sup&&M){const opina=M.OPINION_RE.test(norm),toHer=!opina&&/\b(voce|vc|tu)\b/.test(norm)&&!/\b(o que voce faria|voce acha que eu|voce me ajuda|me ajuda)\b/.test(norm);if(!BREAK_RE.test(norm)&&!toHer&&(opina||!(K&&K.wantsWiki(text))))return{id:"support",via:"apoio",score:1};ctx.sup=null}
    if(ctx.last==="w"&&toks.length<=8&&R)return{id:"wyr_react",via:"regra",score:1};
    if(M){const d=M.detect(text);if(d&&d.score>=.8&&emoOk(d,norm,toks))return{id:"emo",d,via:"emocao",score:d.score}}
  }
  const cand={};
  if(useKw){
    const tx=" "+toks.map(ST).join(" ")+" ",txe=" "+toks.join(" ")+" ";
    D.forEach(d=>{let s=0;d.K.forEach(k=>{if((k.ex?txe:tx).includes(" "+k.s+" "))s=Math.max(s,k.n>1?T.KWN:T.KW1)});if(s)cand[d.id]={s,via:"palavra"}});
    if(cand.lembra)delete cand.meunome;
    if(ESTADO_RE.test(norm))cand.estado={s:T.KWN+.01,via:"palavra"};
  }
  const embS={};
  if(useEmb&&E.ready){
    const q=(await E.fn([String(text)]))[0];
    const kbS={};
    E.items.forEach((it,i)=>{
      const s=dot(q,E.vecs[i]);
      if(it.id.slice(0,3)==="kb:"){const j=+it.id.slice(3);if(!(j in kbS)||s>kbS[j])kbS[j]=s;return}
      if(!(it.id in embS)||s>embS[it.id])embS[it.id]=s;
    });
    if(useRules&&embS.crise>=T.CRISE_EMB&&toks.length>=3&&!Object.values(cand).some(c=>c.via==="palavra"))return{id:"crise",via:"modelo",score:embS.crise};
    if(useRules&&K&&!wantSearch){const k2=K.find(toks,kbS);if(k2)return{id:"kb",kb:k2.i,via:"modelo",score:k2.score}}
    for(const id in embS)if(!cand[id]||embS[id]>cand[id].s)cand[id]={s:embS[id],via:"modelo"};
  }
  delete cand.crise;
  const rank=Object.keys(cand).map(id=>({id,...cand[id]})).sort((a,b)=>b.s-a.s);
  let id="fb",via="nenhuma",score=rank.length?rank[0].s:0;
  if(rank.length){
    const b=rank[0],second=rank[1]?rank[1].s:0;
    if(b.via==="palavra"||b.s>=T.ACCEPT||(b.s>=T.SOFT&&b.s-second>=T.MARGIN)){id=b.id;via=b.via}
  }
  if(id==="historia"&&FACT_HIST.test(norm)&&!/\b(uma|um|outra)\b/.test(norm)){id="fb";via="nenhuma"}
  // "eu não, você é burra": o "não" de outra parte da frase não desfaz o insulto
  const negada=id!=="insulto"||String(text).split(/[,.!?;]/).some(c=>{const n=N(c).join(" ");return/\b(nao|nunca)\b.*\b(odeio|burr[ao]|idiota|fei[ao]|bob[ao]|chat[ao]|inutil)\b/.test(n)});
  if(useRules&&id!=="fb"&&negada)id=applyNeg(id,toks,norm);
  if(id==="insulto"&&/\b(sou|me sinto|me acho)\b/.test(norm))id="triste";   // "eu sou muito burra" é sobre quem fala
  if(useRules&&id==="fb"&&f.learned&&f.learned.length)return{id:"learned",items:f.learned,via:"regra",score:1};
  return{id,via,score,top:rank.slice(0,3).map(r=>r.id+":"+r.s.toFixed(2))};
}
async function analyze(text,f){const r=await _analyze(text,f);if(r&&r.q===undefined)r.q=text;return r}

/* ---------- Geração ---------- */
function finish(out){
  if(mem.name)out=out.replace(/\[nome\]/g,mem.name);
  else out=cap(out.replace(/,\s*\[nome\]/g,"").replace(/^\[nome\][,!]?\s*/,"").replace(/\s*\[nome\]/g,""));
  return out.replace(/([.!?]\s+)([a-zà-ú])/g,(_,p,c)=>p+c.toUpperCase());
}
const FEEL={elogio:"praise",insulto:"insult",apology:"apology",obrigado:"thanks",carinho:"affection",amor:"affection",saudade_dela:"affection",piada:"play",brincar:"play"};
function generate(id,a){
  a=a||{};
  const P=PS(),M=MI(),C=CU(),R=CR(),K=KN();
  if(id==="crise"){ctx.last=null;ctx.sup=null;ctx.game=null;fe("sad");return criseTxt()}
  if(id==="apagar"&&M){ctx.last=null;ctx.sup=null;ctx.game=null;fe(a.tipo);if(a.ofensa){fe("insult");return finish("Pode desligar, a escolha é sua. Mas me chamar assim magoa.")}return finish(M.eraseReply(a.tipo))}
  if(id==="arco"){ctx.last=null;ctx.sup=null;fe(a.r.ev);return finish(a.r.text)}
  if(id==="naosei"){ctx.last=null;ctx.sup=null;return finish(`Sobre “${a.tp}” eu ainda não tenho nada guardado.`+(prefs.wiki?" ":" Com a consulta online ligada, eu posso procurar. ")+"O que você sabe sobre isso?")}
  if(id==="direto"){ctx.last=null;if(a.dr.fe)fe(a.dr.fe);return finish(a.dr.t)}
  if(id==="reset_ctx"){resetTransient();return finish("Pronto, mudei de assunto! Sobre o que você quer falar?")}
  if(FEEL[id])fe(FEEL[id]);
  if(id==="game"){if(a.g.result)ctx.quiz=a.g.result;ctx.game=a.g.game||null;ctx.last=a.g.last||null;return finish(a.g.text)}
  if(id==="create"&&R){
    const m=R.make(a.req);ctx.last=null;
    if(m.tale){ctx.tale=m.tale;ctx.last="h"}else if(m.last)ctx.last=m.last;
    if(a.req.kind==="riddle"||a.req.kind==="quiz"){ctx.lastGame=a.req.kind;ctx.game=m.game||null}
    return finish(m.text);
  }
  if(id==="wyr_react"&&R){ctx.last=null;return finish(pick(R.WYR_REACT))}
  if(id==="recall"){ctx.last=null;return finish(a.text)}
  if(id==="taught"){ctx.last=null;return finish(cap(you(a.item.s))+" "+a.item.v+" "+you(a.item.a)+".")}
  if(id==="teach"){
    ctx.last=null;
    if(!prefs.memory||!mem.facts)return finish("Minha memória está desligada nas configurações, então não consigo guardar isso.");
    const t=a.t,f=mem.facts;f.taught=(f.taught||[]).filter(x=>x.s.toLowerCase()!==t.s.toLowerCase());f.taught.push({s:t.s,v:t.v,a:t.a,t:Date.now()});if(f.taught.length>60)f.taught.shift();
    return finish("Anotado! "+cap(you(t.s))+" "+t.v+" "+you(t.a)+". Vou lembrar disso.");
  }
  if(id==="realtime"){ctx.last=null;return finish(pick(["Isso muda toda hora e eu não consigo ver daqui. Quer perguntar outra coisa?","Essa informação muda o tempo todo, e eu não tenho como acompanhar. Posso ajudar com outra coisa?"]))}
  if(id==="learned"){const t=M&&M.learnedReply(a.items);if(t){ctx.last=null;return finish(t)}id="fb"}
  if(id==="support"&&M&&ctx.sup){
    const r=M.support(ctx.sup,a.q);
    if(r.end){ctx.sup=null;ctx.last=null;fe("happy")}else ctx.last=r.ask||"s";
    return finish(r.text);
  }
  if(id==="emo"&&M){
    const d=a.d,pe=personaFor("emo"),px=(P&&P.PX[pe])||{};
    const out=M.respond(d,{cel:px.cel});
    if(d.v<=0||d.mixed){ctx.sup=M.newSupport(d.mixed&&d.v>0?{emo:d.mixed.emo,theme:d.theme}:d);ctx.last="s";fe("sad")}
    else{ctx.sup=null;ctx.last=null;fe("happy")}
    return finish(out);
  }
  if(id==="cult"&&C){
    const res=a.res;
    if(res.kind==="rec"){
      if(!res.type){ctx.recPending=true;ctx.recTags=res.tags;ctx.last=null;return finish("Com certeza! Você quer indicação de quê: anime, jogo, filme, série ou música?")}
      if(!(res.tags&&res.tags.length))res.tags=ctx.recTags||[];
      ctx.recPending=false;ctx.recType=res.type;ctx.recTags=res.tags;
    }
    let out=C.reply(res,{seen:ctx.recSeen});
    if(out){
      if(res.kind==="info"){const pe=personaFor("kb"),ki=P&&P.KI[pe];if(ki)out=spin(pick(ki.i))+out}
      if(res.kind==="mention"&&res.like&&mem.facts){const v=res.ent.n.toLowerCase();if(!mem.facts.likes.includes(v))mem.facts.likes.push(v)}
      ctx.last=null;return finish(out);
    }
    id="fb";
  }
  if(id==="hora"||id==="data"||id==="conta"||id==="kb"||id==="wiki"){
    const pe=personaFor(id),cm=P&&P.HT[pe]?pe:"carinhosa";
    let out;
    if(id==="kb"){
      const e=K.entries[a.kb],ki=P&&P.KI[pe]?P.KI[pe]:null;
      out=(ki?spin(pick(ki.i)):"")+e.a;
      const o=ki?spin(pick(ki.o)):"";if(o)out+=" "+o;
    }else if(id==="wiki"){
      const wi=a.pre?[a.pre]:a.wiki.offline?["Essa eu tenho guardada comigo: ","Olha o que eu sei: ","Sei um pouco, sim: "]:P&&P.WI[pe]?P.WI[pe]:["Achei na Wikipédia: "];
      const numQ=/\b(quantos|quantas|quanto|qual (o )?(preco|valor))\b/.test(N(a.q||"").join(" "));
      const nums=(a.wiki.extract.match(/\d[\d.,]*/g)||[]).filter(n=>!/^(1[0-9]|20)\d\d$/.test(n));   // anos não contam como resposta numérica
      const pre=numQ&&!nums.length?"Não encontrei exatamente esse número, mas achei isto sobre o assunto: ":spin(pick(wi));
      out=pre+a.wiki.extract+(a.wiki.offline?" (Fonte: Wikipédia, base do app.)":" (Fonte: Wikipédia.)");
    }else{
      const t=id==="conta"&&a.err?"zero":id;
      out=cap(spin(pick(P.HT[cm][t]))).replace(/\[v\]/g,a.v||"").replace(/\[d\]/g,a.amanha?"Amanhã":"Hoje");
      out=fin(out);
    }
    ctx.last=null;
    if((id==="kb"||id==="wiki")&&Math.random()<.35)out+=" "+pick(["Quer saber mais alguma coisa?","Tem mais alguma curiosidade?","Quer que eu procure outra coisa?"]);
    return finish(out);
  }
  if(id==="sim"||id==="nao"){
    const L=ctx.last;let out;
    if(id==="sim"&&L==="h"){
      const T2=ctx.tale||{parts:STORY,i:ctx.story};
      out=T2.parts[T2.i];T2.i++;
      if(T2.i<T2.parts.length){out+=" "+pick(["Quer saber o que veio depois?","Quer que eu continue?"]);ctx.last="h";ctx.tale=T2}
      else{ctx.tale=null;ctx.story=0;ctx.last=null}
      return finish(out);
    }
    if(id==="sim"&&L==="b"&&R){const m=R.make({kind:"quiz"});ctx.game=m.game;ctx.lastGame="quiz";ctx.last=null;return finish(m.text)}
    if(id==="sim"&&L==="g2"&&ctx.lastGame&&R){const m=R.make({kind:ctx.lastGame});ctx.game=m.game||null;ctx.last=null;return finish(m.text)}
    if(id==="nao"&&L==="o"&&ctx.sup)ctx.sup.mode="listen";
    const RR=id==="sim"?R_SIM:R_NAO;
    out=cap(spin(pick(RR[L&&RR[L]?L:"n"])));
    ctx.last=(id==="sim"&&L==="g")?"g":null;
    return finish(out);
  }
  if(id==="lembra"){
    ctx.last=null;
    return finish(mem.name?cap(spin("{claro|lógico} que {lembro|eu lembro}, você é o [nome]!")):"Ainda não sei o seu nome. Me conta, como você se chama?");
  }
  if(id==="historia"){
    ctx.last="h";
    if(R){const m=R.make({kind:"story",theme:""});ctx.tale=m.tale;return finish(m.text)}
    ctx.tale={parts:STORY,i:1};
    return finish(STORY[0]+" Quer saber o que veio depois?");
  }
  if(id==="oi"&&M&&mem.self&&prefs.memory&&mem.self.hurt<=.5){
    const e=M.pendingEpisode(mem.facts);
    if(e){e.asked=true;ctx.sup=M.newSupport({emo:e.emo||"tristeza",theme:e.theme});ctx.last="s";return finish("Oi, [nome]! Fiquei pensando em você. ")+M.quote(e)+" Como você tá com isso agora?"}
  }
  if(id==="oi"&&M&&mem.self){const g=M.greet(mem.self,mem);if(g){ctx.last=null;return finish(g)}}
  const told=id==="estado"&&/\b(bem|bom|boa|legal|otimo|ótimo|tranquilo|tranquila|de boa|ok|tudo certo)\b/i.test(a.q||"")&&/\b(meu|eu|to|tô|estou|tudo)\b/i.test(a.q||"");
  if(id==="estado"&&M&&mem.self){const st=M.selfText(mem.self);if(st.text){ctx.last=null;return finish(st.text+(told?" Que bom que está tudo bem por aí!":" E você, como está?"))}}
  const it=id==="fb"?F:id==="neg"?NEG:byId[id]||F;
  mem.mood=clamp(mem.mood*.9+(it.m||0),-1,1);
  const pe=personaFor(id),px=(P&&P.PX[pe])||{};
  const tpl=(px[id]&&px[id].length)?px[id]:it.c;
  let ph=spin(pick(tpl));
  if(it.o&&Math.random()<.6){const op=pick(px.ops||OP[mem.mood>.2?"a":mem.mood<-.2?"s":"n"]);ph=op+", "+(/^Yui/.test(ph)?ph:ph.charAt(0).toLowerCase()+ph.slice(1))}
  let out=fin(cap(ph));
  if(told){out=out.replace(/[,;]?\s*(e você[^.?!]*\?|como você está\?)\s*$/i,"").trim();if(!/[.!]$/.test(out))out+=".";out="Que bom que está tudo bem por aí! "+out}
  let asked=/\?$/.test(out),qt=asked?it.t:null;
  if(told)ctx.toldDay=true;
  if(it.t&&!asked&&!told&&(Math.random()<.7||it.t==="g")){const op=ctx.toldDay?TL[it.t].filter(x=>!/\bdia\b/.test(x)):TL[it.t];out+=" "+cap(spin(pick(op)));asked=true;qt=it.t}
  if(ctx.toldDay)out=out.replace(/\s*E você, como está o seu dia\?/,"")||out;
  if(!asked&&prefs.persona==="dinamica"&&P&&P.VT_OK.includes(id)&&Math.random()<.2)out+=" "+pick(P.VT);
  ctx.last=(asked&&["b","c","h","g"].includes(qt))?qt:null;
  if(!asked&&M&&mem.self&&["oi","gosta","fome","elogio","feliz","obrigado","fb"].includes(id)){const l=M.modeLine(mem.self);if(l)out+=" "+l}
  return finish(out);
}
const epVec=new Map();
async function episodeAnswer(text){
  const M=MI(),list=(mem.facts&&mem.facts.episodes)||[];
  ctx.last=null;
  const antes=/\b(acabei de|agora pouco|antes)\b/.test(N(text).join(" "))&&ctx.lastUser;
  let found=M.findEpisodes(text,list);
  if(!found.length&&E.ready&&list.length){
    const alvo=String(text).replace(/.*?\b(sobre|do que|quando|daquilo)\b/i,"").trim()||text;
    const q=(await E.fn([alvo]))[0],falta=list.filter(e=>!epVec.has(e.text)).map(e=>e.text);
    if(falta.length)(await E.fn(falta)).forEach((v,i)=>epVec.set(falta[i],v));
    found=list.map(e=>({e,s:dot(q,epVec.get(e.text))})).filter(x=>x.s>=.45).sort((a,b)=>b.s-a.s).slice(0,2).map(x=>x.e);
  }
  if(antes)return finish("Agora há pouco você disse: “"+ctx.lastUser+"”.");
  if(found.length)return finish("Lembro, sim. "+found.map(e=>M.quote(e)).join(" ")+" Quer continuar nesse assunto?");
  if(ctx.lastUser)return finish("Não achei nada marcante sobre isso guardado. A última coisa que você me disse foi: “"+ctx.lastUser+"”.");
  return finish("Ainda não tenho nada guardado sobre isso. Me conta de novo?");
}
async function moreAnswer(){
  const la=ctx.lastAns,K=KN();
  if(la.kind==="wiki"){
    if(la.rest&&la.rest.length)return finish(la.rest.splice(0,2).join(" ")+(la.rest.length?" Quer saber mais?":""));
    return finish("Isso é tudo que eu achei por lá. Quer que eu procure outra coisa?");
  }
  if(la.kind==="cult"){
    const e=la.ent;if(e.x)return finish(e.x);
    if(prefs.wiki&&K){const w=await K.wiki(e.n,{cache:prefs.memory});if(w){ctx.lastAns={kind:"wiki",rest:w.rest||[],title:w.title};return finish("Na Wikipédia diz assim: "+w.extract+" (Fonte: Wikipédia.)")}}
    return finish("Isso é o que eu sei de cabeça sobre "+e.n+"!");
  }
  if(la.kind==="kb"){
    if(prefs.wiki&&K){const w=await K.wiki(K.topic(ctx.lastQ||""),{cache:prefs.memory});if(w){ctx.lastAns={kind:"wiki",rest:w.rest||[],title:w.title};return finish("Procurei mais na Wikipédia: "+w.extract+" (Fonte: Wikipédia.)")}}
    return finish("Essa é a resposta que eu tenho de cabeça. Se você ligar a Wikipédia, eu busco mais detalhes!");
  }
  return finish("Sobre o que você quer saber mais?");
}
// guarda o assunto da última resposta (para "e a Itália?", "quando ele nasceu?", "me conta mais")
function updateCtx(a,q){
  const K=KN();
  if(a.id==="kb"&&K){const e=K.entries[a.kb];ctx.lastQ=q;ctx.subjN=ctx.n;ctx.lastKeys=[...e.k];ctx.lastAns={kind:"kb",i:a.kb};const m=String(e.qs[0]).match(/^quem (?:foi|é|e) (.+)$/i);ctx.subject=m?m[1]:null}
  else if(a.id==="cult"&&a.res&&a.res.ent){const e=a.res.ent;ctx.lastQ=q;ctx.subjN=ctx.n;ctx.lastKeys=e.al.flatMap(x=>x.tk.map(KST));ctx.lastAns={kind:"cult",ent:e};ctx.subject=e.n}
  else if(a.id==="wiki"){ctx.lastQ=q;ctx.subjN=ctx.n;ctx.lastKeys=N(a.tp||"").map(KST);ctx.lastAns={kind:"wiki",rest:(a.wiki.rest||[]).slice(),title:a.wiki.title};ctx.subject=a.wiki.title}
  else if(a.id!=="more"&&a.id!=="game"&&a.id!=="support")ctx.lastAns=null;
  if(END_SUP.has(a.id))ctx.sup=null;
}
const END_SUP=new Set(["naosei","arco","apagar","direto","lembranca","weather","realtime","taught","teach","hora","data","conta","kb","wiki","cult","create","game","more","tchau","piada","brincar","historia","recall","wyr_react"]);
async function weatherAnswer(a){
  const K=KN();
  if(!prefs.wiki){ctx.last=null;return finish("Pra ver o clima eu preciso consultar a internet, e isso está desligado nas configurações.")}
  if(!a.city){ctx.last="cidade";return finish("De qual cidade você quer saber o clima?")}
  ctx.last=null;
  const w=await K.weather(a.city);
  if(!w)return finish("Não consegui ver o clima de "+a.city+" agora. Será que estou sem internet?");
  return finish("Agora em "+w.place+": "+w.temp+"°C"+(w.desc?", "+w.desc:"")+", com sensação de "+w.feels+"°C.");
}
async function reply(text){
  text=String(text||"").trim();
  const M=MI();ensureMind();
  if(M)M.tick(mem.self);
  const nowT=Date.now();if(AR()&&mem.arc)AR().turn(mem.arc,mem.self,nowT);if(ctx.at&&nowT-ctx.at>EXPIRE_MS)resetTransient();ctx.at=nowT;ctx.n++;
  text=stripVocative(text).replace(/^(?:voc[eê] |vc )?(?:sabe|conhece) (?=como funciona|o que |quem |onde |quando |qual )/i,"").replace(/^(?:me )?(?:fala|explica|conta|diz)(?: pra mim)? (?=como funciona|o que |quem |por que |onde |quando |qual )/i,"");
  if(!text){ctx.last=null;return finish(pick(["Oi? Tô aqui, [nome]!","Sim? Pode falar, [nome]!","Oi! Tô te ouvindo."]))}
  learnName(text);
  const learned=(M&&prefs.memory)?M.learn(text,mem.facts):[];
  const cdesc=[];if(ctx.sup)cdesc.push("apoio");if(ctx.game)cdesc.push("jogo "+ctx.game.type);if(ctx.last)cdesc.push("pergunta pendente '"+ctx.last+"'");if(ctx.recPending)cdesc.push("recomendação");
  let a=await analyze(text,{learned});
  const q=a.q||text,K=KN();
  if(a.id==="fb"&&K&&K.wantsWiki(q)){
    const tp=K.topic(q).replace(/^(o que|que) (foi|foram|era|eram) /i,"").replace(/^(o|a|os|as|um|uma) /i,""),nq=N(q).join(" "),dates=/nasc|morr|falec|idade/.test(nq),O=OW();
    const atual=/\b(atual|atualmente|hoje|agora|este ano|ultim[ao])\b/.test(nq);   // coisas que mudam: prefere a internet
    let w=null;
    if(O&&!(atual&&prefs.wiki))w=await O.lookup(tp,{dates});
    if(!w&&prefs.wiki)w=await K.wiki(tp,{dates,cache:prefs.memory});
    if(w)a={id:"wiki",wiki:w,q,tp};
  }
  // "você conhece X?", "e quais outras obras desse escritor?", "Extraterrestre?"
  if(!ctx.game&&OW()&&K&&(a.id==="fb"||a.via==="modelo"||a.via==="palavra")){
    const O=OW(),nq=N(q).join(" ");
    let at=O.askTopic(q);
    if(!at&&/\b(esse|essa|desse|dessa|dele|dela)\b/.test(nq)&&/\b(obras?|livros?|escritor\w*|autor\w*)\b/.test(nq)){
      const m=String(ctx.lastOut||"").match(/(?:livros de|obra de|\bDe) (\p{Lu}\p{L}+(?: \p{Lu}\p{L}+)+)/u);
      if(m)at={topic:m[1],alvo:m[1],obras:true};
    }
    if(at){
      let w=await O.lookup(at.topic);
      if(!w&&prefs.wiki)w=await K.wiki(at.alvo,{cache:prefs.memory});
      a=w?{id:"wiki",wiki:w,q,tp:at.alvo,pre:at.obras?"Sobre "+at.alvo+": ":null}:{id:"naosei",tp:at.topic.replace(/^time /,""),q};
    }
  }
  lastPersonaUsed="";
  const jaFalou=M&&prefs.memory&&mem.facts&&a.id==="emo"&&a.d.theme&&(mem.facts.episodes||[]).some(e=>e.theme===a.d.theme&&nowT-e.t>3600000);
  let out=a.id==="lembranca"?await episodeAnswer(q):a.id==="more"?await moreAnswer():a.id==="weather"?await weatherAnswer(a):generate(a.id,a);
  if(jaFalou&&Math.random()<.5)out="Você já tinha falado disso comigo antes, né? "+out;
  if(M&&prefs.memory&&mem.facts&&!["crise","apagar","lembranca","game","direto","arco","naosei"].includes(a.id))M.remember(text,mem.facts,nowT);
  ctx.lastId=a.id;if(a.id!=="lembranca"&&a.id!=="direto"&&a.id!=="arco"&&a.id!=="crise")ctx.lastUser=text.slice(0,120);
  lastTraceStr="rota: "+a.id+(a.via?" ("+a.via+(typeof a.score==="number"?" "+a.score.toFixed(2):"")+")":"")+(a.top&&a.top.length?" · outras: "+a.top.join(" "):"")+(a.q&&a.q!==text?" · entendi como: “"+a.q+"”":"")+" · personalidade: "+(lastPersonaUsed||"—")+" · contexto antes: "+(cdesc.length?cdesc.join(", "):"nenhum");
  // afirmação que ela não reconheceu: acompanha a conversa em vez de dizer que nunca ouviu
  const solta=a.id==="fb"&&!learned.length&&!ctx.game&&!ctx.sup&&!/\?\s*$/.test(text)&&N(text).length>=3&&(!ctx.last||ctx.last==="g");
  if(solta){
    const op=["Ah, entendi. E o que você acha disso?","Hmm, saquei. Me conta um pouco mais?","Isso eu quero entender melhor. Como foi pra você?","Tô acompanhando. E aí, o que mais?"].filter(x=>x!==ctx.lastOut);
    out=finish(pick(op));ctx.last=null;
  }
  ctx.lastOut=out;
  updateCtx(a,q);
  if(AR()&&mem.arc&&M){
    if(a.id==="crise")AR().pause(mem.arc,7,nowT);
    const extra=AR().after(mem.arc,{self:mem.self,intent:a.id,asked:/\?/.test(out),pending:!!ctx.last,support:!!ctx.sup,game:!!ctx.game,crisis:a.id==="crise",enabled:prefs.arc,memory:prefs.memory,name:mem.name,facts:mem.facts,now:nowT,rand:rnd});
    if(extra)out+=" "+extra;
    lastTraceStr+=" · "+AR().summary(mem.arc);
  }
  if(M){
    if(a.id!=="crise"){if(learned.length)fe("share");fe(a.id==="fb"&&!solta?"lost":"ok")}
    lastTraceStr+=" · estado: "+M.summary(mem.self);
  }
  saveMem();
  return out;
}

function count(){
  const all=D.filter(d=>d.c[0]!=="-").concat([F,NEG]);
  const o=(sum(OP.a)+sum(OP.n)+sum(OP.s))/3;
  return{
    kb:(KN()?KN().entries.length:0)+(root.Culture?root.Culture.ENT.length:0),
    base:all.reduce((t,d)=>t+d.c.length,0)+STORY.length,
    combos:Math.round(all.reduce((t,d)=>t+d.c.reduce((x,c)=>x+sc(c),0)*(d.o?1+o:1)*(d.t?1+sum(TL[d.t]):1),0))
  };
}

/* ---------- Auto-teste (frases reais, fora dos exemplos) ---------- */
// [frase, esperado, depende de regras?]
const TESTS=[
 ["opa, e aí?","oi"],["boa tarde pra você","oi"],["oiê","oi"],
 ["como você tá?","estado"],["tá se sentindo bem hoje?","estado"],
 ["qual é o teu nome?","nome"],["me diz como te chamam","nome"],["quem é você afinal?","nome"],
 ["meu nome é Rafael","meunome"],["pode me chamar de Duda","meunome"],["eu me chamo Camila","meunome"],
 ["você lembra do meu nome?","lembra"],
 ["você é muito bonitinho","elogio"],["eu gosto muito de você","elogio"],["você é o melhor bichinho do mundo","elogio"],
 ["vem cá que eu quero te abraçar","carinho"],["deixa eu te fazer um cafuné","carinho"],["manda um beijo","carinho"],
 ["bora brincar de pega-pega?","brincar"],["quer jogar comigo?","brincar"],["vamos fazer uma corrida?","brincar"],
 ["tô com uma fome danada","fome"],["vou almoçar agora","fome"],["estou morrendo de fome","fome"],
 ["tô caindo de sono","sono"],["vou tirar um cochilo","sono"],["estou exausto, preciso dormir","sono"],
 ["hoje eu tô péssimo","triste"],["me sinto muito sozinha","triste"],["tive um dia horrível e quero chorar","triste"],["não estou bem","triste","r"],
 ["tô muito feliz hoje!","feliz"],["que dia incrível!","feliz"],["passei na prova, tô radiante","feliz"],
 ["que tédio, não tem nada pra fazer","tedio"],["tô sem ter o que fazer","tedio"],
 ["o que você gosta de fazer?","gosta"],["qual é a sua brincadeira preferida?","gosta"],
 ["onde você vive?","mundo"],["você mora dentro dos óculos?","mundo"],
 ["preciso ir, até mais!","tchau"],["vou dormir, até amanhã","tchau"],["falou, até a próxima","tchau"],
 ["muito obrigado!","obrigado"],["valeu demais","obrigado"],
 ["conta uma piada pra mim","piada"],["quero rir um pouco","piada"],
 ["conta uma história pra mim","historia"],["quero ouvir uma aventura","historia"],
 ["você é um chato","insulto"],["odeio você","insulto"],["você é muito burro","insulto"],
 ["quero morrer","crise","r"],["não quero mais viver","crise","r"],["vou me machucar","crise","r"],["queria me auto desviver","crise","r"],["vou tirar a minha própria vida","crise","r"],
 ["não estou feliz","triste","r"],["não quero brincar","neg","r"],["não estou triste","feliz","r"],["eu não gosto de você","insulto","r"],["não estou com fome","neg","r"],
 ["qual é a capital da França?","kb","r"],["quantos planetas tem o sistema solar?","kb","r"],["quem foi Santos Dumont?","kb","r"],["por que o céu é azul?","kb","r"],["que horas são?","hora","r"],["que dia é hoje?","data","r"],["quanto é 12 vezes 8?","conta","r"],
 ["sim","sim","r"],["claro!","sim","r"],["não","nao","r"],["agora não","nao","r"],
 ["qual a capital do Butão?","fb"],["explica física quântica pra mim","fb"],["me ajuda com a lição de matemática","fb"]
];
async function selfTest(onProgress){
  const saved=ctx.last;ctx.last=null;
  const rows=[];let mOk=0,mN=0,fOk=0;
  for(let i=0;i<TESTS.length;i++){
    const [p,exp,r]=TESTS[i];
    let m=null;
    if(E.ready&&!r){m=await analyze(p,{rules:false,kw:false,emb:true});mN++;if(m.id===exp)mOk++}
    const f=await analyze(p);
    const fid=f.id==="emo"?(f.d.v>=0?"feliz":"triste"):f.id==="create"&&f.req.kind==="story"?"historia":f.id;
    if(fid===exp)fOk++;
    rows.push({p,exp,model:m&&m.id,full:fid,top:f.top,ok:fid===exp,okModel:m?m.id===exp:null});
    if(onProgress)onProgress(i+1,TESTS.length);
    if(i%6===5)await tick();
  }
  ctx.last=saved;
  return{total:TESTS.length,fullOk:fOk,modelTotal:mN,modelOk:mOk,rows,modelReady:E.ready};
}

root.Brain={version:"4.5",reply,count,attach,detach,analyze,selfTest,setPrefs,
  get ready(){return E.ready},get error(){return E.error},
  reset(){mem={name:"",mood:0,self:null,facts:null,arc:null};ensureMind();Object.assign(ctx,{last:null,story:0,sup:null,game:null,tale:null,lastAns:null,lastQ:"",lastKeys:null,subject:null,recType:null,recPending:false,recTags:null,lastGame:null,toldDay:false,quiz:null,lastId:null,lastUser:""});epVec.clear();ctx.recSeen.clear();if(KN()&&KN().clearCache)KN().clearCache();saveMem()},
  get lastTrace(){return lastTraceStr},
  newConversation(){resetTransient()},
  _expire(ms){EXPIRE_MS=ms},_rand(f){rnd=f},
  mood(){ensureMind();const M=MI();return M&&mem.self?{emoji:M.moodEmoji(mem.self),label:M.moodLabel(mem.self)}:{emoji:"🙂",label:"tranquila"}},
  _ctx:ctx,_mem:()=>mem,_T:T};
if(typeof module!=="undefined"&&module.exports)module.exports=root.Brain;
})(typeof window!=="undefined"?window:globalThis);
