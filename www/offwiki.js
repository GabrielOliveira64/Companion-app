// Base offline da Wikipédia (SQLite com busca textual FTS5). O arquivo é gerado no build por scripts/wiki.mjs.
// Dados: Wikipédia em português, licença CC BY-SA.
(function(root){
"use strict";
const N=s=>String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9 ]/g," ").split(/\s+/).filter(Boolean);
const STOP=new Set("o a os as um uma de do da dos das em no na nos nas e que".split(" "));
const words=s=>N(s).filter(w=>!STOP.has(w));
// Nomes do dia a dia -> título do artigo
const ALIAS={cachorro:"Cão",cachorros:"Cão",cao:"Cão",caes:"Cão",gato:"Gato",gatos:"Gato",alien:"Vida extraterrestre",aliens:"Vida extraterrestre",alienigena:"Vida extraterrestre",alienigenas:"Vida extraterrestre",extraterrestre:"Vida extraterrestre",extraterrestres:"Vida extraterrestre",
  js:"JavaScript",javascript:"JavaScript",programacao:"Programação de computadores",programar:"Programação de computadores",binario:"Código binário",java:"Java (linguagem de programação)",python:"Python",html:"HTML",
  witcher:"The Witcher","the witcher":"The Witcher",flamengo:"Clube de Regatas do Flamengo",corinthians:"Sport Club Corinthians Paulista",palmeiras:"Sociedade Esportiva Palmeiras",vasco:"Club de Regatas Vasco da Gama",gremio:"Grêmio Foot-Ball Porto Alegrense",
  "time sao paulo":"São Paulo Futebol Clube","sao paulo futebol clube":"São Paulo Futebol Clube",futebol:"Futebol",volei:"Voleibol",basquete:"Basquetebol",serie:"Série de televisão",anime:"Anime",dinossauro:"Dinossauros",dinossauros:"Dinossauros"};
const BANNED=/\b(voce|vc|te|ti|eu|me|mim|meu|minha|seu|sua|isso|isto|esse|essa|desse|dessa|disso|ele|ela|dele|dela|que|como|quando|porque|nada|tudo|algo|comigo)\b/;
const ASK=[
  /^(?:(?:voce|vc) )?(?:nao )?(?:ja )?(?:conhece|conhecia|entende(?: de| sobre)?|manja de|sabe (?:o que (?:e|eh|sao|foi)|quem (?:e|foi|sao|eh)|sobre|algo sobre|alguma coisa sobre)|ouviu falar (?:de|em|do|da)) (.+)$/,
  /^(?:o que )?(?:voce |vc )?(?:pode |sabe |consegue )(?:me )?(?:falar|dizer|contar)(?: algo| alguma coisa)? (?:sobre|de|do|da) (.+)$/,
  /^(?:me )?(?:fala|conta|explica|fale|conte|explique)(?: pra mim)?(?: algo| um pouco| mais)? sobre (.+)$/,
  /^(?:(?:voce|vc) )?(?:conhece |sabe )?(?:o )?animal (.+)$/
];
function cleanTopic(t){
  t=t.replace(/ (ne|entao|tambem|ai|hein)$/,"").replace(/^(o |a |os |as |um |uma |do |da |de )+/,"");
  const m=t.match(/^(jogo|animal|time|filme|serie|anime|escritor|escritora|banda|cantor|cantora|pais|linguagem|livro)(?: de| do| da)? (?:o |a )?(.+)$/);
  let cat=null;if(m){cat=m[1];t=m[2]}
  if(cat==="time"&&ALIAS["time "+t])t="time "+t;
  return t.trim();
}
// "você conhece X?", "o que pode falar sobre X?", "Extraterrestre?" -> {topic, alvo} ou null
function askTopic(text){
  const raw=String(text);
  let n=N(raw).join(" ").replace(/^(?:(?:yui|entao|mas|sim|ah|e|deixa pra la) )+/,"").replace(/ yui$/,"");
  let t=null;
  for(const r of ASK){const m=n.match(r);if(m){t=m[1];break}}
  if(t===null&&/\?\s*$/.test(raw)){const w=n.split(" ");if(w.length<=2&&n.length>3&&!/\b(que|como|porque|pq|voce|vc|tudo|bem|serio|mesmo|quem|onde|qual|sim|nao|ne|oi|ola|certeza|verdade|agora|hoje|entendeu|e|eu)\b/.test(n))t=n}
  if(t===null)return null;
  t=cleanTopic(t);
  if(!t||BANNED.test(t)||t.split(" ").length>5)return null;
  return{topic:t,alvo:ALIAS[t]||t.replace(/^time /,"")};
}
// query(sql, valores) -> Promise<linhas>. Só aceita artigo cujo título realmente é o assunto (melhor não saber do que errar).
async function search(query,topic){
  const apelido=ALIAS[N(topic).join(" ")];
  if(apelido){const r=await find(query,apelido);if(r)return r}
  return find(query,String(topic).replace(/^time /,""));
}
async function find(query,topic){
  let q=words(topic);
  if(!q.length||q.length>6||q.join("").length<2)return null;
  const tries=[q];
  if(q.some(w=>w.length>3&&w.endsWith("s")))tries.push(q.map(w=>w.length>3?w.replace(/s$/,""):w));
  for(const t of tries){
    const rows=await query("SELECT rowid AS id, title, body FROM wiki WHERE wiki MATCH ? ORDER BY rowid LIMIT 60",["title : ("+t.map(w=>'"'+w+'"').join(" ")+")"]);
    const ok=(rows||[]).map(r=>{const w=words(String(r.title).replace(/\(.*?\)/g,""));return{r,extra:w.length-t.length,all:t.every(x=>w.includes(x))}})
      // com uma palavra só, "Nietzsche" vale para "Friedrich Nietzsche", mas "guerra" não vale para "Guerra do Paraguai"
      .filter(x=>x.all&&(x.extra===0||(x.extra===1&&!(t.length===1&&/ (de|do|da|dos|das|e|em|no|na) /i.test(x.r.title))))).sort((a,b)=>a.extra-b.extra||a.r.id-b.r.id);
    if(ok.length)return{title:ok[0].r.title,body:ok[0].r.body};
  }
  return null;
}
let query=null,info=null;
// Para olhar a base dentro do app
async function browse(term){
  if(!query)return[];
  const t=words(term);
  if(!t.length)return await query("SELECT title, body FROM wiki ORDER BY rowid LIMIT 20",[]);
  const m=t.map(w=>'"'+w+'"*').join(" ");
  const a=await query("SELECT title, body FROM wiki WHERE wiki MATCH ? ORDER BY rowid LIMIT 20",["title : ("+m+")"]);
  return a.length?a:await query("SELECT title, body FROM wiki WHERE wiki MATCH ? ORDER BY rank LIMIT 20",[m]);
}
async function titles(){return query?(await query("SELECT title FROM wiki ORDER BY title",[])).map(r=>r.title):[]}
async function lookup(topic,opts){
  if(!query)return null;
  try{
    const hit=await search(query,topic);
    if(!hit||!root.Knowledge)return null;
    const c=root.Knowledge.clean(hit.body,opts&&opts.dates);
    return c?{title:hit.title,extract:c.text,rest:c.rest,offline:true}:null;
  }catch(e){return null}
}
// Copia a base do APK para o aparelho (só quando muda) e abre.
async function init(){
  const P=root.Capacitor&&root.Capacitor.Plugins&&root.Capacitor.Plugins.CapacitorSQLite;
  let meta=null;
  try{const r=await fetch("assets/wiki.json");if(r.ok)meta=await r.json()}catch(e){}
  if(!meta)return{ok:false,msg:"este APK foi gerado sem a base (veja o passo da Wikipédia no build)."};
  if(!P)return{ok:false,msg:"plugin SQLite não encontrado."};
  const db="wiki";
  let have=null;try{have=localStorage.getItem("wiki_built")}catch(e){}
  if(have!==meta.built){
    try{await P.closeConnection({database:db,readonly:false})}catch(e){}
    await P.copyFromAssets({overwrite:true});
  }
  try{await P.createConnection({database:db,version:1,encrypted:false,mode:"no-encryption",readonly:false})}catch(e){if(!/already exists/i.test(String(e&&e.message||e)))throw e}
  await P.open({database:db,readonly:false});
  const q=async(statement,values)=>(await P.query({database:db,statement,values,readonly:false})).values||[];
  const n=await q("SELECT count(*) AS n FROM wiki",[]);
  query=q;info={ok:true,count:n[0].n};
  try{localStorage.setItem("wiki_built",meta.built)}catch(e){}
  return info;
}
root.OffWiki={version:"1.1",init,lookup,search,words,askTopic,browse,titles,_use(q){query=q},get ready(){return!!query}};
if(typeof module!=="undefined"&&module.exports)module.exports=root.OffWiki;
})(typeof window!=="undefined"?window:globalThis);
