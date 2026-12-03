// Conhecimento do mundo real da Companion. Leve: só texto + regras (sem modelo, sem rede, exceto a Wikipédia opcional).
//  1) BASE: perguntas e respostas curtas (offline). Para ensinar algo novo, adicione uma linha em RAW.
//  2) HANDLERS: hora, data e contas (calculados no aparelho).
//  3) WIKIPÉDIA: quando não souber, consulta o resumo (só o assunto é enviado; precisa de internet).
(function(root){
"use strict";
const N=s=>String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9 ]/g," ").split(/\s+/).filter(Boolean);
const ST=w=>w.length>6?w.slice(0,6):w;   // 6 letras: "austra(lia)" x "austri(a)" não podem virar a mesma palavra
const STOP=new Set("qual quais que e eh o a os as um uma uns umas de do da dos das em no na nos nas por para pra com se sao ser foi era voce vc me mim meu minha sobre tem ter como quando onde quem quanto quantos quantas fica ficam fala diz sabe eu seu sua pode favor ai entao ao aos isso esse essa mais muito la dizer falar explicar contar saber pesquisar procurar".split(" "));
const GENERIC=new Set(["capit","maior","menor","quant","funci","exist","fazer","vive","mundo","grand","pequen","primei","ultim","anima"]);
// "para" costuma ser só preposição, mas em "do Pará" é o nome do estado
const cont=toks=>toks.filter((w,i)=>!STOP.has(w)||(w==="para"&&i>0&&["do","no","o","pelo","ao","estado","de"].includes(toks[i-1]))).map(ST);

/* ---------------- BASE DE CONHECIMENTO ---------------- */
// [ [perguntas...], resposta, (opcional) [palavras-chave obrigatórias] ]
const RAW=[
// Sobre a Yui
[["qual é o significado do seu nome","o que significa yui","por que você se chama yui","o que quer dizer yui"],"Yui é um nome japonês. Dependendo de como se escreve, pode significar coisas como laço ou união, e eu gosto dessa ideia de ligar pessoas e histórias.",["yui","nome"]],
// Geografia
[["qual é o maior país do mundo","maior país do mundo"],"O maior país do mundo em área é a Rússia. O Brasil é o quinto.",["pais"]],
[["qual é o maior oceano","maior oceano do mundo"],"O maior oceano é o Pacífico.",["oceano"]],
[["qual é o maior rio do mundo","maior rio do mundo","qual é o rio mais longo do mundo"],"O Amazonas é o rio com mais água do mundo. Sobre o mais longo, o Nilo e o Amazonas disputam o título.",["rio"]],
[["qual é a maior floresta tropical do mundo","onde fica a floresta amazônica"],"A Amazônia é a maior floresta tropical do mundo, e a maior parte dela fica no Brasil.",["floresta","amazo"]],
[["qual é a montanha mais alta do mundo","maior montanha do mundo"],"O Monte Everest, com cerca de 8.849 metros de altura.",["montanha","everest"]],
[["quantos continentes existem","quantos continentes tem o mundo"],"Depende de como se conta, 6 ou 7. A divisão mais usada no Brasil tem seis: África, América, Antártida, Ásia, Europa e Oceania.",["continente"]],
[["quantos estados tem o brasil","quantos estados brasileiros existem"],"O Brasil tem 26 estados e o Distrito Federal.",["estado"]],
[["quantas regiões tem o brasil","quais são as regiões do brasil"],"O Brasil tem cinco regiões: Norte, Nordeste, Centro-Oeste, Sudeste e Sul.",["regio"]],
[["qual é a maior cidade do brasil","maior cidade do brasil"],"A maior cidade do Brasil em população é São Paulo.",["cidade"]],
[["qual é o ponto mais alto do brasil","qual a montanha mais alta do brasil"],"O Pico da Neblina, no Amazonas, com cerca de 2.995 metros.",["pico","montanha","alto"]],
[["qual é o maior deserto do mundo","maior deserto do mundo"],"O maior deserto do mundo é a Antártida, que é um deserto de gelo. O maior deserto quente é o Saara.",["deserto"]],
[["quantos países existem no mundo","quantos países tem no mundo"],"A ONU tem 193 países-membros.",["paises"]],
[["qual é o país mais populoso do mundo","país mais populoso"],"A Índia e a China são os países mais populosos do mundo, e a Índia passou a China recentemente.",["populo"]],
// Espaço e ciência
[["quantos planetas tem o sistema solar","quantos planetas existem","quais são os planetas do sistema solar"],"São oito planetas: Mercúrio, Vênus, Terra, Marte, Júpiter, Saturno, Urano e Netuno.",["planetas","sistema"]],
[["qual é o maior planeta do sistema solar","maior planeta"],"Júpiter é o maior planeta do sistema solar.",["plane"]],
[["qual é o planeta mais próximo do sol"],"Mercúrio é o planeta mais próximo do Sol.",["plane"]],
[["qual é o menor planeta do sistema solar","menor planeta"],"Mercúrio é o menor planeta do sistema solar.",["plane"]],
[["por que marte é vermelho","qual é o planeta vermelho"],"Marte parece vermelho por causa do óxido de ferro, a ferrugem, na superfície.",["marte","verme"]],
[["o que é a lua","o que é a lua da terra"],"A Lua é o satélite natural da Terra, a cerca de 384 mil quilômetros de distância.",["lua"]],
[["o que é o sol","o que é o sol e de que ele é feito"],"O Sol é uma estrela, uma enorme bola de gás quente. A luz dele leva cerca de 8 minutos para chegar à Terra.",["sol"]],
[["o que é um buraco negro","o que são buracos negros"],"É uma região do espaço onde a gravidade é tão forte que nem a luz consegue escapar.",["buraco","negro"]],
[["plutão é um planeta","por que plutão não é planeta"],"Plutão é considerado um planeta anão desde 2006.",["plutao"]],
[["por que o céu é azul"],"Porque o ar espalha a luz azul do Sol mais do que as outras cores.",["ceu"]],
[["o que é gravidade","o que é a gravidade"],"Gravidade é a força que atrai as massas umas para as outras. Na Terra, ela puxa as coisas para baixo com cerca de 9,8 metros por segundo ao quadrado.",["gravi"]],
[["qual é a velocidade da luz","quão rápida é a luz"],"A luz viaja a cerca de 300 mil quilômetros por segundo.",["luz","veloc"]],
[["por que existem as estações do ano","por que tem verão e inverno"],"Porque o eixo da Terra é inclinado, então cada parte recebe mais ou menos luz do Sol ao longo do ano.",["estaco","verao","inver"]],
[["o que é dna","o que é o dna"],"O DNA é a molécula que guarda as instruções genéticas dos seres vivos.",["dna"]],
[["o que é fotossíntese","como as plantas fazem fotossíntese"],"É o processo em que as plantas usam luz do sol, água e gás carbônico para produzir seu alimento e liberar oxigênio.",["fotos"]],
[["a quantos graus a água ferve","qual é a temperatura de ebulição da água"],"A água ferve a 100 graus Celsius ao nível do mar e congela a 0 grau.",["agua","ferve"]],
[["do que o ar é feito","qual é a composição do ar"],"O ar tem cerca de 78% de nitrogênio e 21% de oxigênio.",["ar"]],
[["o que é um átomo"],"O átomo é a unidade básica da matéria, formado por prótons, nêutrons e elétrons.",["atomo"]],
[["como se forma o arco-íris","o que é o arco-íris"],"O arco-íris aparece quando a luz do Sol é refratada e refletida dentro de gotinhas de água.",["arco","iris"]],
[["o que é um raio","o que é um trovão"],"O raio é uma descarga elétrica na atmosfera. O trovão é o barulho que ela faz.",["raio","trovao"]],
[["qual é a idade da terra","quantos anos tem a terra"],"A Terra tem cerca de 4,5 bilhões de anos.",["terra","idade"]],
[["por que os dinossauros foram extintos","o que matou os dinossauros"],"A explicação mais aceita é a queda de um grande asteroide, há cerca de 66 milhões de anos.",["dinoss"]],
[["por que o mar é salgado"],"Porque a chuva e os rios carregam sais minerais das rochas para o mar, e a água evapora, mas o sal fica.",["mar","salgado"]],
[["por que chove","como se forma a chuva"],"O vapor de água sobe, esfria e vira gotinhas nas nuvens. Quando elas ficam pesadas, caem como chuva.",["chove","chuva"]],
[["como os aviões voam","por que o avião voa"],"As asas têm um formato que gera sustentação quando o avião se move rápido pelo ar.",["aviao","avioes","voam"]],
// Corpo e saúde
[["quantos ossos tem o corpo humano","quantos ossos temos"],"Um adulto tem 206 ossos.",["ossos"]],
[["quantos dentes uma pessoa tem","quantos dentes temos"],"Um adulto tem 32 dentes, contando os sisos. As crianças têm 20 dentes de leite.",["dentes"]],
[["qual é o maior órgão do corpo humano","maior órgão do corpo"],"O maior órgão do corpo humano é a pele.",["orgao"]],
[["o que o coração faz","para que serve o coração"],"O coração bombeia o sangue pelo corpo todo. Ele bate cerca de 100 mil vezes por dia.",["coraca"]],
[["quanto tempo uma pessoa deve dormir","quantas horas devo dormir"],"Em geral, adultos precisam de 7 a 9 horas de sono por noite.",["dormir","sono"]],
[["quanta água devo beber por dia","quanta água beber"],"Uma regra comum é cerca de 2 litros por dia, mas varia de pessoa para pessoa.",["agua","beber"]],
[["qual é a temperatura normal do corpo humano"],"A temperatura normal do corpo fica entre 36 e 37 graus Celsius.",["temperatura","corpo"]],
// Animais
[["qual é o maior animal do mundo","maior animal do mundo"],"A baleia-azul é o maior animal do mundo.",["animal"]],
[["qual é o animal terrestre mais rápido","animal mais rápido do mundo"],"Em terra, o guepardo, que passa de 100 quilômetros por hora. No ar, o falcão-peregrino mergulhando passa de 300.",["animal","rapido"]],
[["qual é o animal mais alto do mundo","maior animal terrestre"],"A girafa é o animal mais alto. O maior animal terrestre é o elefante-africano.",["girafa","terrestre","alto"]],
[["quantos corações tem um polvo"],"O polvo tem três corações.",["polvo"]],
[["o golfinho é um peixe","golfinhos são peixes"],"Não, o golfinho é um mamífero, assim como a baleia.",["golfinho"]],
[["o morcego é um pássaro","morcego é ave"],"Não, o morcego é um mamífero, o único que voa de verdade.",["morcego"]],
[["quantas patas tem uma aranha"],"A aranha tem oito patas e não é inseto, é aracnídeo.",["aranha"]],
[["por que os gatos ronronam"],"Os gatos ronronam quando estão contentes, mas às vezes também para se acalmar.",["gato","gatos","ronron"]],
[["o que tem na corcova do camelo"],"Na corcova o camelo guarda gordura, e não água.",["camelo","corcova"]],
// Brasil: história e cultura
[["quando o brasil foi descoberto","quando os portugueses chegaram ao brasil"],"Os portugueses chegaram ao Brasil em 22 de abril de 1500, com a frota de Pedro Álvares Cabral.",["descob","cabral","chegaram"]],
[["quando foi a independência do brasil","quando o brasil se tornou independente"],"A Independência do Brasil foi proclamada em 7 de setembro de 1822, por Dom Pedro Primeiro.",["indep"]],
[["quando foi proclamada a república","quando começou a república no brasil"],"A República foi proclamada em 15 de novembro de 1889.",["republ"]],
[["quando acabou a escravidão no brasil","o que foi a lei áurea"],"A escravidão foi abolida em 13 de maio de 1888, com a Lei Áurea.",["escrav","aurea","aboli"]],
[["quantas copas do mundo o brasil ganhou","o brasil é pentacampeão"],"O Brasil é pentacampeão mundial: ganhou em 1958, 1962, 1970, 1994 e 2002.",["copas","copa","penta"]],
[["quem foi pelé","quem é pelé"],"Pelé foi um dos maiores jogadores de futebol de todos os tempos e ganhou três Copas do Mundo com o Brasil.",["pele"]],
[["quem foi santos dumont"],"Santos Dumont foi um inventor brasileiro, pioneiro da aviação. O 14-Bis voou em Paris em 1906.",["dumont"]],
[["quem foi machado de assis"],"Machado de Assis foi um dos maiores escritores brasileiros, autor de Dom Casmurro, e fundador da Academia Brasileira de Letras.",["machado"]],
[["o que é o carnaval"],"O Carnaval é uma grande festa popular com desfiles, músicas e fantasias, famosa no Rio, em Salvador, Recife e Olinda.",["carnaval"]],
[["o que é o cristo redentor","onde fica o cristo redentor"],"O Cristo Redentor é uma estátua no alto do Corcovado, no Rio de Janeiro, inaugurada em 1931.",["cristo","redentor"]],
[["o que é feijoada","o que é uma feijoada"],"A feijoada é um prato brasileiro de feijão preto cozido com carnes, servido com arroz, couve e laranja.",["feijoada"]],
[["o que é brigadeiro"],"O brigadeiro é um docinho brasileiro de leite condensado, chocolate e manteiga, enrolado em bolinhas.",["brigadeiro"]],
[["onde nasceu o pão de queijo","de onde vem o pão de queijo"],"O pão de queijo é típico de Minas Gerais.",["queijo"]],
// História geral
[["quando foi a segunda guerra mundial"],"A Segunda Guerra Mundial durou de 1939 a 1945.",["guerra"]],
[["quem pintou a mona lisa"],"A Mona Lisa foi pintada por Leonardo da Vinci.",["mona","lisa"]],
[["quem descobriu a américa","quem chegou à américa em 1492"],"Cristóvão Colombo chegou à América em 1492, mas os povos originários já viviam aqui havia milhares de anos.",["colombo","descobriu","america"]],
[["quantos anos têm as pirâmides do egito","onde ficam as pirâmides"],"As pirâmides de Gizé, no Egito, têm cerca de 4.500 anos.",["piramide","piramides"]],
// Tecnologia
[["o que é realidade aumentada"],"É a tecnologia que coloca objetos virtuais dentro do mundo real através da câmera. Que nem eu!",["reali","aumen"]],
[["o que é realidade virtual"],"É a tecnologia que coloca você dentro de um mundo totalmente criado por computador. Na aumentada, o mundo real continua aparecendo.",["reali","virtu"]],
[["o que é arcore","o que é o arcore"],"O ARCore é a tecnologia do Google que ajuda o celular a entender o ambiente: onde ficam o chão e as paredes, e como a luz está.",["arcore"]],
[["o que é inteligência artificial","o que é ia"],"É a área da computação que cria programas capazes de aprender padrões e fazer tarefas que normalmente exigem inteligência humana.",["intel","artif","ia"]],
[["o que é um pixel"],"O pixel é o menor pontinho de uma imagem digital. Eu sou feita deles!",["pixel","pixels"]],
[["o que é um algoritmo"],"Um algoritmo é uma sequência de passos para resolver um problema.",["algor"]],
[["o que é a internet"],"A internet é a rede mundial que conecta computadores e celulares e permite trocar informações.",["inter"]],
[["o que é gps","como funciona o gps"],"O GPS descobre onde você está usando sinais de satélites que giram em volta da Terra.",["gps"]],
[["o que é wifi","o que é wi-fi"],"Wi-Fi é a tecnologia que conecta aparelhos à internet sem fio.",["wifi","wi"]],
// Matemática e dia a dia
[["qual é o valor de pi","quanto vale pi"],"Pi é aproximadamente 3,14159.",["pi"]],
[["quantos dias tem um ano","quantos dias tem o ano"],"Um ano tem 365 dias, e a cada quatro anos tem 366, o ano bissexto.",["ano"]],
[["quantas horas tem um dia"],"Um dia tem 24 horas.",["horas","dia"]],
[["quantos meses tem um ano"],"Um ano tem 12 meses.",["meses"]],
[["quantas cores tem o arco-íris"],"Tradicionalmente, sete cores.",["cores","arco"]],
[["quais são as cores primárias","o que são cores primárias"],"Na tinta, tradicionalmente vermelho, amarelo e azul. Na luz, vermelho, verde e azul.",["cores","primarias"]],
[["o que é um número primo"],"É um número maior que 1 que só pode ser dividido por 1 e por ele mesmo, como 2, 3, 5 e 7.",["numero","primo"]],
[["por que bocejamos","por que a gente boceja"],"Ninguém sabe ao certo. Uma ideia é que ajuda a regular a temperatura do cérebro.",["bocej","boceja"]]
];

// ---- Tabelas que geram várias perguntas de uma vez ----
const DE={o:"do",a:"da",os:"dos",as:"das","":"de"},EM={o:"no",a:"na",os:"nos",as:"nas","":"em"};
const NA={am_sul:"na América do Sul",am_norte:"na América do Norte",am_cent:"na América Central",eu:"na Europa",as:"na Ásia",af:"na África",oc:"na Oceania"};
const capF=t=>t.charAt(0).toUpperCase()+t.slice(1);
// [artigo, país, capital, moeda, idioma, continente, apelidos, frase-da-capital (opcional)]
const PAIS=[
["o","Brasil","Brasília","o real","português","am_sul"],["a","Argentina","Buenos Aires","o peso argentino","espanhol","am_sul"],["o","Chile","Santiago","o peso chileno","espanhol","am_sul"],
["o","Uruguai","Montevidéu","o peso uruguaio","espanhol","am_sul"],["o","Paraguai","Assunção","o guarani","espanhol e guarani","am_sul"],
["a","Bolívia","","o boliviano","espanhol e línguas indígenas","am_sul",[],"Sucre é a capital constitucional da Bolívia, e La Paz é a sede do governo."],
["o","Peru","Lima","o sol","espanhol, quéchua e aimará","am_sul"],["a","Colômbia","Bogotá","o peso colombiano","espanhol","am_sul"],["a","Venezuela","Caracas","o bolívar","espanhol","am_sul"],
["o","Equador","Quito","o dólar americano","espanhol","am_sul"],["o","México","Cidade do México","o peso mexicano","espanhol","am_norte"],
["os","Estados Unidos","Washington, D.C.","o dólar americano","inglês","am_norte",["eua"]],["o","Canadá","Ottawa","o dólar canadense","inglês e francês","am_norte"],["a","Cuba","Havana","o peso cubano","espanhol","am_cent"],
["","Portugal","Lisboa","o euro","português","eu"],["a","Espanha","Madri","o euro","espanhol","eu"],["a","França","Paris","o euro","francês","eu"],["a","Itália","Roma","o euro","italiano","eu"],["a","Alemanha","Berlim","o euro","alemão","eu"],
["o","Reino Unido","Londres","a libra esterlina","inglês","eu"],["a","Inglaterra","Londres","a libra esterlina","inglês","eu"],["a","Irlanda","Dublin","o euro","inglês e irlandês","eu"],
["a","Holanda","Amsterdã","o euro","holandês","eu",["paises baixos"],"A capital da Holanda é Amsterdã, mas o governo fica em Haia."],
["a","Bélgica","Bruxelas","o euro","holandês, francês e alemão","eu"],["a","Suíça","Berna","o franco suíço","alemão, francês, italiano e romanche","eu"],["a","Áustria","Viena","o euro","alemão","eu"],
["a","Suécia","Estocolmo","a coroa sueca","sueco","eu"],["a","Noruega","Oslo","a coroa norueguesa","norueguês","eu"],["a","Dinamarca","Copenhague","a coroa dinamarquesa","dinamarquês","eu"],
["a","Finlândia","Helsinque","o euro","finlandês e sueco","eu"],["a","Polônia","Varsóvia","o zloty","polonês","eu"],["a","Grécia","Atenas","o euro","grego","eu"],
["a","Turquia","Ancara","a lira turca","turco","entre a Europa e a Ásia"],["a","Rússia","Moscou","o rublo","russo","entre a Europa e a Ásia"],["a","Ucrânia","Kiev","a grívnia","ucraniano","eu"],
["a","China","Pequim","o yuan","mandarim","as"],["o","Japão","Tóquio","o iene","japonês","as"],["a","Coreia do Sul","Seul","o won sul-coreano","coreano","as",["coreia"]],
["a","Índia","Nova Délhi","a rupia indiana","hindi e inglês, entre outros","as"],["a","Tailândia","Bangcoc","o baht","tailandês","as"],["o","Vietnã","Hanói","o dong","vietnamita","as"],
["as","Filipinas","Manila","o peso filipino","filipino e inglês","as"],["a","Arábia Saudita","Riade","o rial saudita","árabe","as"],["o","Irã","Teerã","o rial iraniano","persa","as"],
["o","Iraque","Bagdá","o dinar iraquiano","árabe e curdo","as"],["o","Paquistão","Islamabad","a rupia paquistanesa","urdu e inglês","as"],
["a","Austrália","Camberra","o dólar australiano","inglês","oc"],["a","Nova Zelândia","Wellington","o dólar neozelandês","inglês e maori","oc"],
["o","Egito","o Cairo","a libra egípcia","árabe","af"],
["a","África do Sul","","o rand","onze idiomas oficiais, como o zulu, o xhosa e o inglês","af",[],"A África do Sul tem três capitais: Pretória, Cidade do Cabo e Bloemfontein."],
["a","Nigéria","Abuja","a naira","inglês","af"],["o","Marrocos","Rabat","o dirham marroquino","árabe e berbere","af"],["o","Quênia","Nairóbi","o xelim queniano","suaíli e inglês","af"],
["a","Angola","Luanda","o kwanza","português","af"],["o","Moçambique","Maputo","o metical","português","af"]];
PAIS.forEach(([art,p,cap,moeda,idi,cont,al,capTxt])=>{
  const de=DE[art]+" "+p,em=EM[art]+" "+p,al2=al||[];
  const keys=N(p).map(ST).concat(al2.flatMap(x=>N(x).map(ST)));
  const cv=[`qual é a capital ${de}`,`capital ${de}`,`qual a capital ${de}`].concat(al2.map(x=>`capital ${DE[art]||"de"} ${x}`));
  RAW.push([cv,capTxt||`A capital ${de} é ${cap}${/\.$/.test(cap)?"":"."}`,keys]);
  RAW.push([[`qual é a moeda ${de}`,`qual a moeda ${de}`,`moeda ${de}`,`qual dinheiro se usa ${em}`].concat(al2.map(x=>`moeda ${DE[art]||"de"} ${x}`)),`A moeda ${de} é ${moeda}.`,keys]);
  RAW.push([[`qual idioma se fala ${em}`,`qual é o idioma ${de}`,`qual a língua ${de}`,`qual língua se fala ${em}`].concat(al2.map(x=>`idioma ${DE[art]||"de"} ${x}`)),`${capF(em)} se fala ${idi}.`,keys]);
  RAW.push([[`em que continente fica ${art?art+" ":""}${p}`,`qual é o continente ${de}`].concat(al2.map(x=>`continente ${DE[art]||"de"} ${x}`)),`${capF((art?art+" ":"")+p)} fica ${NA[cont]||cont}.`,keys]);
});
// [de + nome, capital, região]
const ESTADOS=[["do Acre","Rio Branco","Norte"],["de Alagoas","Maceió","Nordeste"],["do Amapá","Macapá","Norte"],["do Amazonas","Manaus","Norte"],["da Bahia","Salvador","Nordeste"],["do Ceará","Fortaleza","Nordeste"],["do Distrito Federal","Brasília","Centro-Oeste"],["do Espírito Santo","Vitória","Sudeste"],["de Goiás","Goiânia","Centro-Oeste"],["do Maranhão","São Luís","Nordeste"],["de Mato Grosso","Cuiabá","Centro-Oeste"],["de Mato Grosso do Sul","Campo Grande","Centro-Oeste"],["de Minas Gerais","Belo Horizonte","Sudeste"],["do Pará","Belém","Norte"],["da Paraíba","João Pessoa","Nordeste"],["do Paraná","Curitiba","Sul"],["de Pernambuco","Recife","Nordeste"],["do Piauí","Teresina","Nordeste"],["do Rio de Janeiro","Rio de Janeiro","Sudeste"],["do Rio Grande do Norte","Natal","Nordeste"],["do Rio Grande do Sul","Porto Alegre","Sul"],["de Rondônia","Porto Velho","Norte"],["de Roraima","Boa Vista","Norte"],["de Santa Catarina","Florianópolis","Sul"],["de São Paulo","São Paulo","Sudeste"],["de Sergipe","Aracaju","Nordeste"],["do Tocantins","Palmas","Norte"]];
ESTADOS.forEach(([de,cap,reg])=>{
  const nome=de.replace(/^(do|da|de) /,""),keys=N(nome).map(ST);
  RAW.push([[`qual é a capital ${de}`,`capital ${de}`,`qual a capital ${de}`],`A capital do estado ${de} é ${cap}.`,keys]);
  RAW.push([[`qual é a região ${de}`,`em qual região fica o estado ${de}`,`região ${de}`],`O estado ${de} fica na região ${reg}.`,keys]);
});
// [de + nome, símbolo, número atômico]
const ELEM=[["do hidrogênio","H",1],["do hélio","He",2],["do lítio","Li",3],["do carbono","C",6],["do nitrogênio","N",7],["do oxigênio","O",8],["do neônio","Ne",10],["do sódio","Na",11],["do magnésio","Mg",12],["do alumínio","Al",13],["do silício","Si",14],["do fósforo","P",15],["do enxofre","S",16],["do cloro","Cl",17],["do argônio","Ar",18],["do potássio","K",19],["do cálcio","Ca",20],["do titânio","Ti",22],["do ferro","Fe",26],["do níquel","Ni",28],["do cobre","Cu",29],["do zinco","Zn",30],["da prata","Ag",47],["do estanho","Sn",50],["do iodo","I",53],["da platina","Pt",78],["do ouro","Au",79],["do mercúrio","Hg",80],["do chumbo","Pb",82],["do urânio","U",92]];
ELEM.forEach(([de,sim,num])=>{
  const nome=de.replace(/^(do|da) /,""),keys=N(nome).map(ST);
  RAW.push([[`qual é o símbolo químico ${de}`,`símbolo químico ${de}`,`qual o símbolo ${de}`],`O símbolo químico ${de} é ${sim}.`,keys]);
  RAW.push([[`qual é o número atômico ${de}`,`número atômico ${de}`,`qual o número atômico ${de}`],`O número atômico ${de} é ${num}.`,keys]);
});

const entries=RAW.map(([qs,a,keys])=>{
  const qn=qs.map(q=>N(q));
  const qstems=qn.map(t=>cont(t));
  let k=(keys&&keys.length)?keys.map(x=>ST(N(x)[0]||x)):[...new Set(qstems[0].filter(s=>!GENERIC.has(s)))];
  if(!k.length)k=qstems[0];
  // chaves escritas à mão com poucas letras ("plane") viram o radical completo que aparece nas perguntas ("planet")
  const allQ=new Set(qstems.flat());
  k=[...new Set(k.flatMap(x=>{const m=[...allQ].filter(q=>q!==x&&q.startsWith(x));return m.length?m.concat(allQ.has(x)?[x]:[]):[x]}))];
  return{qs,a,k:new Set(k),qstems,defs:qn.map(t=>/^(o que|que)\b/.test(t.join(" ")))};
});
const DEF_CUE=/\b(o que|que e|que sao|significa|quer dizer|explica\w*|defin\w*|conceito|me fala|me conta|fale)\b/;

// Procura na base. embMap (opcional): índice da entrada -> similaridade do modelo (0..1).
const INTENT_W=new Set(["maior","menor","primei","ultim","antig","novo","melho","pior","mais","menos","nasceu","morreu","faleceu","idade"].map(ST));
function find(toks,embMap){
  const norm=toks.join(" "),u=cont(toks),us=new Set(u);
  if(!us.size)return null;
  const uI=[...us].filter(x=>INTENT_W.has(x)).sort().join(",");
  const cue=DEF_CUE.test(norm);
  let best=null;
  entries.forEach((e,i)=>{
    if(![...e.k].some(k=>us.has(k)))return;
    let kw=0;
    e.qstems.forEach((qs,j)=>{
      if(!qs.length||(e.defs[j]&&!cue))return;
      if(qs.filter(x=>INTENT_W.has(x)).sort().join(",")!==uI)return;   // "maior" != "quantos"
      let inter=0;qs.forEach(x=>{if(us.has(x))inter++});
      const cq=inter/qs.length,cu=inter/us.size;
      if(cu<.5||cq<.66)return;
      kw=Math.max(kw,2*cq*cu/(cq+cu));
    });
    const em=embMap&&embMap[i]||0;
    if(kw>=.7||em>=.62){const sc=Math.max(kw,em);if(!best||sc>best.score)best={i,score:sc,entry:e}}
  });
  return best;
}

/* ---------------- HORA, DATA, CONTAS ---------------- */
const fmtNum=x=>Number(x.toFixed(6)).toLocaleString("pt-BR",{maximumFractionDigits:6});
const num=s=>parseFloat(String(s).replace(",","."));
function calc(text){
  const t=String(text).toLowerCase();
  const cue=/\b(quanto|quantos|calcul\w+|resultado|conta|soma|vezes|dividido|mais|menos|raiz|por cento|elevado|quadrado)\b|=|^[\s\d.,+\-*x×\/÷()%]+\??$/.test(t);
  let m;
  if((m=t.match(/(\d+(?:[.,]\d+)?)\s*(?:%|por cento)\s*de\s*(\d+(?:[.,]\d+)?)/)))return{r:fmtNum(num(m[1])*num(m[2])/100)};
  if((m=t.match(/raiz quadrada de\s*(\d+(?:[.,]\d+)?)/)))return{r:fmtNum(Math.sqrt(num(m[1])))};
  if((m=t.match(/(\d+(?:[.,]\d+)?)\s*ao quadrado/)))return{r:fmtNum(num(m[1])**2)};
  if(!cue)return null;
  if((m=t.match(/(-?\d+(?:[.,]\d+)?)\s*(\+|-|\*|x|×|\/|÷|mais|menos|vezes|multiplicado por|dividido por)\s*(-?\d+(?:[.,]\d+)?)/))){
    const a=num(m[1]),b=num(m[3]),op=m[2];
    if(/^(\+|mais)$/.test(op))return{r:fmtNum(a+b)};
    if(/^(-|menos)$/.test(op))return{r:fmtNum(a-b)};
    if(/^(\*|x|×|vezes|multiplicado por)$/.test(op))return{r:fmtNum(a*b)};
    if(b===0)return{err:"zero"};
    return{r:fmtNum(a/b)};
  }
  return null;
}
function handle(text,toks){
  const norm=toks.join(" ");
  if(/\bque horas (sao|e)\b|\bhoras sao\b|\bhora certa\b|\bme (diz|fala|da) (as )?horas\b/.test(norm)){
    return{id:"hora",v:new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})};
  }
  if(/\bque dia (e|eh) hoje\b|\bdata de hoje\b|\bqual (e )?a data\b|\bhoje e que dia\b|\bque dia da semana\b|\bem que dia estamos\b|\bque dia e amanha\b/.test(norm)){
    const d=new Date();if(/amanha/.test(norm))d.setDate(d.getDate()+1);
    return{id:"data",v:d.toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long",year:"numeric"}),amanha:/amanha/.test(norm)};
  }
  const c=calc(text);
  if(c)return c.err?{id:"conta",err:c.err}:{id:"conta",v:c.r};
  return null;
}

/* ---------------- WIKIPÉDIA (opcional) ---------------- */
const Q_START=/^(?:(?:voce|vc)?\s*sabe\s+)?(?:me\s+)?(?:o que|que|quem|onde|quando|quanto|quantos|quantas|qual|quais|como funciona\w*|por que|porque|pq|fala sobre|fale sobre|explica\w*|pesquis\w+|procur\w+|conta sobre|me fala|me conta|me explica|me diz)\b/;
function wantsWiki(text){
  let norm=N(text).join(" ");
  // "me fala sobre X", "pesquisa X pra mim" são pedidos de pesquisa; "por que me sinto assim" não é
  norm=norm.replace(/^(voce |vc )?(sabe )?me (fala|conta|explica|diz)\b/,"$1$2fala").replace(/\b(pra|para) mim\b/g,"").replace(/\bpor favor\b/g,"").replace(/\s+/g," ").trim();
  if(/\b(voce|vc|te|seu|sua|teu|tua|meu|minha|eu|comigo|mim|me)\b/.test(norm))return false;
  return Q_START.test(norm)&&norm.split(" ").length>=2;
}
function topic(text){
  let t=" "+String(text).toLowerCase().replace(/[?!.,;:"]/g," ").replace(/\s+/g," ")+" ";
  const rules=[
    /^ (sabe|voc[eê] sabe|vc sabe) /,/^ me (fala|conta|explica|diz) (sobre|de|do|da) /,/^ (fala|fale|conta|explica|explique|pesquisa|pesquise|procura|procure) (sobre|de|do|da)? ?/,
    /^ (o que (é|e|s[aã]o|significa|quer dizer)|que (é|e|s[aã]o)|quem (é|e|foi|era|s[aã]o|foram)|onde (fica|ficam|é|e|foi)|quando (foi|nasceu|morreu|aconteceu|come[cç]ou|acabou)|como funciona\w*|por que|porque|pq|qual (é|e|foi|era)|quais (s[aã]o|foram)|quanto (é|e|custa|mede|pesa)|quantos|quantas) /
  ];
  rules.forEach(r=>{t=t.replace(r," ")});
  return t.replace(/ (pra|para) mim\s*$/," ").replace(/ por favor\s*$/," ").replace(/^ (o|a|os|as|um|uma) /," ").trim();
}
function sentences(extract,keepParens){
  let s=String(extract||"").replace(/\s+/g," ").trim();
  if(!keepParens){let g=0;while(/\([^()]*\)/.test(s)&&g++<6)s=s.replace(/\s*\([^()]*\)/g,"");s=s.replace(/\s*\([^)]*$/,"").replace(/\s+/g," ").trim()}
  if(!s||/\b(pode|podem) (se )?(referir|significar)|\brefere-se a:?$/i.test(s))return null;
  return s.split(/(?<=[.!?])\s+(?=[A-ZÀ-Ú])/);
}
function cut(out){return out.length>320?out.slice(0,317).replace(/\s+\S*$/,"")+"…":out}
// Devolve {text, rest}: as primeiras 1-2 frases e as frases que sobraram (para "me conta mais").
function clean(extract,keepParens){
  const parts=sentences(extract,keepParens);
  if(!parts)return null;
  let n=1;
  if(!keepParens&&parts[1]&&(parts[0]+" "+parts[1]).length<=300)n=2;
  return{text:cut(parts.slice(0,n).join(" ")),rest:parts.slice(n)};
}
const CK="companion_wikic",CMAX=200;let wc=null;
const lsGet=()=>{try{return root.localStorage.getItem(CK)}catch(e){return null}};
function cacheLoad(){if(!wc){try{wc=JSON.parse(lsGet()||"{}")}catch(e){wc={}}}return wc}
function cacheSave(){try{const ks=Object.keys(wc);if(ks.length>CMAX)ks.sort((a,b)=>wc[a].t-wc[b].t).slice(0,ks.length-CMAX).forEach(k=>delete wc[k]);root.localStorage.setItem(CK,JSON.stringify(wc))}catch(e){}}
function clearCache(){wc={};try{root.localStorage.removeItem(CK)}catch(e){}}
async function getJson(url,f,timeout){
  const ctl=typeof AbortController!=="undefined"?new AbortController():null;
  const to=setTimeout(()=>ctl&&ctl.abort(),timeout||4500);
  try{const r=await f(url,ctl?{signal:ctl.signal}:{});if(!r.ok)return null;return await r.json()}
  catch(e){return null}finally{clearTimeout(to)}
}
// Procura um resumo na Wikipédia. Resultados ficam guardados no aparelho (a Yui "aprende" e passa a responder offline).
async function wiki(tp,opts){
  opts=opts||{};
  if(!tp||tp.length<2)return null;
  const key=N(tp).join(" ")+(opts.dates?"|d":""),useCache=opts.cache!==false;
  if(useCache){const c=cacheLoad()[key];if(c){c.t=Date.now();return{title:c.v.title,extract:c.v.extract,rest:c.v.rest.slice(),cached:true}}}
  if(typeof navigator!=="undefined"&&navigator.onLine===false)return null;
  const f=opts.fetch||root.fetch;if(!f)return null;
  const base=opts.base||"https://pt.wikipedia.org/w/api.php";
  const s=await getJson(`${base}?action=query&format=json&formatversion=2&origin=*&list=search&srlimit=1&srsearch=${encodeURIComponent(tp)}`,f,opts.timeout);
  const hit=s&&s.query&&s.query.search&&s.query.search[0];
  if(!hit)return null;
  const e=await getJson(`${base}?action=query&format=json&formatversion=2&origin=*&prop=extracts&exintro=1&explaintext=1&redirects=1&titles=${encodeURIComponent(hit.title)}`,f,opts.timeout);
  const pg=e&&e.query&&e.query.pages&&e.query.pages[0];
  const c=pg&&clean(pg.extract,opts.dates);
  if(!c)return null;
  const out={title:hit.title,extract:c.text,rest:c.rest};
  if(useCache){cacheLoad()[key]={t:Date.now(),v:{title:out.title,extract:out.extract,rest:out.rest.slice(0,4)}};cacheSave()}
  return out;
}
/* ---------------- CLIMA (Open-Meteo, sem chave) E COISAS QUE MUDAM TODA HORA ---------------- */
const WMO={0:"céu limpo",1:"quase sem nuvens",2:"parcialmente nublado",3:"nublado",45:"com neblina",48:"com neblina",51:"com garoa",53:"com garoa",55:"com garoa",56:"com garoa congelante",57:"com garoa congelante",61:"com chuva",63:"com chuva",65:"com chuva forte",66:"com chuva congelante",67:"com chuva congelante",71:"com neve",73:"com neve",75:"com neve forte",77:"com grãos de neve",80:"com pancadas de chuva",81:"com pancadas de chuva",82:"com pancadas de chuva fortes",85:"com pancadas de neve",86:"com pancadas de neve",95:"com trovoada",96:"com trovoada e granizo",99:"com trovoada e granizo"};
const WEATHER_RE=/\b(quantos graus|que temperatura|qual a temperatura|temperatura (em|no|na|de)|como esta o (tempo|clima)|clima (em|no|na|de)|previsao do tempo|vai chover|esta chovendo|esta (calor|frio) (em|no|na)|tempo (em|no|na) )/;
function weatherAsk(text,toks){
  const norm=toks.join(" ");
  if(!WEATHER_RE.test(norm))return null;
  const m=String(text).match(/\b(?:em|no|na|de|para|pra)\s+([A-Za-zÀ-ú'. -]{2,40}?)\s*[?!.]*$/i);
  const city=m?m[1].replace(/\b(hoje|agora|amanh[ãa]|neste momento)\b/ig,"").trim():"";
  return{city:/^(hoje|agora|amanh[ãa]|ai|aí|aqui)?$/i.test(city)?"":city};
}
async function weather(city,opts){
  opts=opts||{};
  if(!city||(typeof navigator!=="undefined"&&navigator.onLine===false))return null;
  const f=opts.fetch||root.fetch;if(!f)return null;
  const g=await getJson(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=pt&format=json`,f,opts.timeout);
  const r=g&&g.results&&g.results[0];if(!r)return null;
  const w=await getJson(`https://api.open-meteo.com/v1/forecast?latitude=${r.latitude}&longitude=${r.longitude}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`,f,opts.timeout);
  const c=w&&w.current;if(!c||typeof c.temperature_2m!=="number")return null;
  return{place:r.name+(r.admin1&&r.admin1!==r.name?", "+r.admin1:""),temp:Math.round(c.temperature_2m),feels:Math.round(c.apparent_temperature),desc:WMO[c.weather_code]||"",wind:Math.round(c.wind_speed_10m)};
}
const REALTIME_RE=/\b(dolar|bitcoin|cotacao|bolsa de valores|placar|resultado do jogo|ultimas noticias|noticias de hoje|preco da gasolina|quanto esta o dolar)\b/;
const realtimeAsk=norm=>REALTIME_RE.test(norm);

const api={version:"1.1",entries,find,handle,wiki,weather,weatherAsk,realtimeAsk,clearCache,cont,ST,wantsWiki,topic,clean,N,
  // frases para o índice do modelo (só as 2 primeiras de cada entrada, para economizar memória/cache)
  items:()=>{const o=[];entries.forEach((e,i)=>e.qs.slice(0,2).forEach(t=>o.push({id:"kb:"+i,t})));return o}};
root.Knowledge=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
