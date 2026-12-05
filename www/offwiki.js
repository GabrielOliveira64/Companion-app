// Base offline da Wikipédia (SQLite com busca textual FTS5). O arquivo é gerado no build por scripts/wiki.mjs.
// Dados: Wikipédia em português, licença CC BY-SA.
(function(root){
"use strict";
const N=s=>String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9 ]/g," ").split(/\s+/).filter(Boolean);
const STOP=new Set("o a os as um uma de do da dos das em no na nos nas e que".split(" "));
const words=s=>N(s).filter(w=>!STOP.has(w));
// query(sql, valores) -> Promise<linhas>. Só aceita artigo cujo título realmente é o assunto (melhor não saber do que errar).
async function search(query,topic){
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
root.OffWiki={version:"1.0",init,lookup,search,words,_use(q){query=q},get ready(){return!!query}};
if(typeof module!=="undefined"&&module.exports)module.exports=root.OffWiki;
})(typeof window!=="undefined"?window:globalThis);
