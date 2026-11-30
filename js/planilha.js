// =====================================================================
// Diário de Pesquisa — planilha.js: PLANILHAS (IMPORTAR E EXPORTAR) [v2.7]
// Importa uma lista de táxons de uma planilha (Excel .xlsx, CSV ou linhas
// coladas), com prévia antes de importar (nada muda até confirmar, e dá para
// desfazer), e exporta os gêneros e espécies do app para .xlsx ou como
// tabela para colar no Excel/Google Planilhas. Lê e escreve o .xlsx sem
// bibliotecas de fora (o arquivo .xlsx é um .zip com textos XML dentro).
// Ordem dos arquivos e histórico de versões: js/versao.js
// =====================================================================

// ===== COLUNAS =====
// [v2.7] [código, nome da coluna, nomes aceitos no cabeçalho (sem acento, separados por |)]
const PLC=[["fam","Família","familia|family|familias"],["sfam","Subfamília","subfamilia|subfamily"],["tri","Tribo","tribo|tribe"],["stri","Subtribo","subtribo|subtribe"],["ggr","Grupo de gêneros","grupo de generos|genus group"],
 ["gen","Gênero","genero|genus|generos|genera"],["gau","Autor do gênero","autor do genero|autores do genero|autoria do genero|autor genero|genus author"],["gan","Ano do gênero","ano do genero|ano genero|genus year"],
 ["sp","Espécie","especie|especies|species|epiteto|epiteto especifico|nome da especie|taxon|nome cientifico"],["au","Autor","autor|autores|author|authors|authority|autoria|autor da especie"],["an","Ano","ano|year|ano da especie|ano de descricao"],["cn","Nova combinação","nova combinacao|comb nov|combinacao|parenteses"],
 ["st","Situação","situacao|status"],["p","Prioridade","prioridade|priority"],["tp","Tipo de estudo","tipo de estudo|estudo"],["ac","Acesso ao material","acesso ao material|acesso|material disponivel|material indisponivel"],["tsp","Espécie-tipo","especie tipo|especie tipo do genero|type species|tipo do genero"],
 ["dist","Distribuição","distribuicao|distribution|ocorrencia|paises|pais"],["lt","Localidade-tipo","localidade tipo|type locality|loc tipo"],["ty","Tipo primário","tipo primario|tipo|type|material tipo|holotipo"],["dep","Depositário","depositario|colecao|deposito|repository|depository|museu"],["nt","Notas","notas|nota|observacoes|observacao|obs|notes|comentarios"]];
const PRK=[["sfam","Subfamília"],["tri","Tribo"],["stri","Subtribo"],["ggr","Grupo de gêneros"]];   // subgrupos, do maior para o menor
const PLMO=[["k","Não mexer"],["c","Completar só os campos vazios"],["s","Substituir pelos dados da planilha"]];
const hz=s=>nz(s).replace(/[^a-z0-9]+/g," ").trim();
// reconhece as colunas pelo cabeçalho: primeiro nomes exatos, depois nomes que contêm um dos aceitos
function plAuto(H){const M=H.map(()=>""),A=PLC.map(c=>[c[0],c[2].split("|").map(hz).concat(hz(c[1]))]);
 H.forEach((h,i)=>{const z=hz(h);if(!z)return;const c=A.find(([k,L])=>!M.includes(k)&&L.includes(z));if(c)M[i]=c[0]});
 const L2=[];A.forEach(([k,L])=>L.forEach(x=>L2.push([k,x])));L2.sort((a,b)=>b[1].length-a[1].length);
 H.forEach((h,i)=>{if(M[i])return;const z=" "+hz(h)+" ";if(z.trim().length<2)return;const c=L2.find(([k,x])=>!M.includes(k)&&x.length>2&&z.includes(" "+x+" "));if(c)M[i]=c[0]});
 return M}

// ===== LER OS VALORES =====
const plSt=x=>{const z=hz(x);if(!z)return"";if(/dados|lista|catalog/.test(z))return DAD;return GST.find(g=>hz(g)===z)||GST.find(g=>z.startsWith(hz(g).slice(0,5)))||""};
const plPr=x=>({"muito alta":"Muito alta","altissima":"Muito alta","alta":"Alta","media":"Média","baixa":"Baixa","muito baixa":"Muito baixa","baixissima":"Muito baixa","1":"Muito alta","2":"Alta","3":"Média","4":"Baixa","5":"Muito baixa"})[hz(x)]||"";
const plTp=x=>{const z=hz(x);if(!z)return"";if(/imag|foto/.test(z))return IMG;if(z.includes("extern"))return ME;if(z.includes("parc"))return"Parcial";if(z.includes("complet"))return"Completa";return TPO[0][0]};
// [v2.8] material indisponível: só imagens da internet (iw), só fotografias (if) ou só literatura (no)
// [v2.9] material indisponível pode ter mais de uma opção (ex.: "Imagens da internet + Literatura" → "iw,no")
const plAc=x=>{const z=hz(x);if(!z)return"";const L=[];if(/imag|internet|web/.test(z))L.push("iw");if(/foto/.test(z))L.push("if");if(/nenhum|literat|sem material|^nao$|^no$/.test(z))L.push("no");
 if(L.length)return L.join(",");if(/indispon/.test(z))return"iw";if(/exempl|dispon|^sim$|^s$|^yes$|^x$/.test(z))return"ex";return""};
const plTy=x=>{const z=hz(x);return/holo/.test(z)?"Holótipo":/lecto/.test(z)?"Lectótipo":/neo/.test(z)?"Neótipo":/sint|synt|cotip|cotyp/.test(z)?"Síntipos":""};
const plYes=x=>/^(sim|s|x|1|yes|y|true|verdadeiro|comb nov|nova combinacao)$/.test(hz(x));
// autor e ano: "(Fabricius, 1787)" → nova combinação; "Reitter, 1880" na mesma célula também serve
function plAuth(au,an,c){let a=String(au||"").trim(),y=String(an||"").trim(),cn=plYes(c)?1:0;
 if(a.startsWith("(")){cn=1;a=a.replace(/^\(\s*/,"").replace(/\s*\)$/,"");y=y.replace(/\)$/,"")}
 if(y.endsWith(")")){cn=1;y=y.replace(/\)$/,"")}
 if(!y){const m=a.match(/^(.*?)[,\s]+(\d{4}[a-z]?)\)?$/);if(m){a=m[1].trim();y=m[2]}}
 return{au:a.replace(/[,\s]+$/,""),an:y.replace(/\.0+$/,"").trim(),cn}}
// nome com o autor na mesma célula ("punctatus Reitter, 1880", "Biphyllus Dejean, 1821"): separa só quando há autor
const PART=["de","da","do","du","van","von","der","den","le","la","d'","del","dos","das"];
function plSplit(x,gen){x=String(x||"").replace(/\s+/g," ").trim();const T=x.split(" "),r={n:x,au:"",an:"",cn:0};if(T.length<2||(!gen&&SPUN.test(x)))return r;
 let k=-1;
 if(gen){if(/^(g[eê]n(ero)?\.?|gen\.?\s*nov)/i.test(x))return r;if(/^[A-ZÀ-Ý(]/.test(T[1])||PART.includes(T[1].toLowerCase()))k=1}
 else{let low=0;for(let i=0;i<T.length;i++){const t=T[i];if(/^[a-zà-ÿ]/.test(t)&&!(low&&PART.includes(t.toLowerCase())&&T[i+1]&&/^[A-ZÀ-Ý]/.test(T[i+1]))){low=1;continue}if(low){k=i;break}}}
 if(k<1)return r;const rest=T.slice(k).join(" ");if(!/^[A-ZÀ-Ý(]/.test(rest)&&!PART.includes(T[k].toLowerCase()))return r;
 const a=plAuth(rest,"","");return{n:T.slice(0,k).join(" "),au:a.au,an:a.an,cn:a.cn}}

// ===== LER ARQUIVOS =====
// texto: UTF-8 ou, se não for, Windows-1252 (CSV salvo pelo Excel em português)
function plDec(buf){let t;try{t=new TextDecoder("utf-8",{fatal:true}).decode(buf)}catch(e){t=new TextDecoder("windows-1252").decode(buf)}return t.replace(/^﻿/,"")}
// CSV, TSV ou linhas coladas: descobre o separador (tabulação, ponto e vírgula ou vírgula) e respeita as aspas
function plCSV(t){const h=(t.split(/\r\n|\n|\r/).find(x=>x.trim())||"");const cnt=c=>{let n=0,q=false;for(const ch of h){if(ch==='"')q=!q;else if(ch===c&&!q)n++}return n};
 const d=["\t",";",","].reduce((a,c)=>cnt(c)>cnt(a)?c:a,"\t"),R=[];let row=[],f="",q=false,i=0;
 while(i<t.length){const c=t[i];
  if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i+=2;continue}q=false;i++;continue}f+=c;i++;continue}
  if(c==='"'&&f.trim()===""){q=true;f="";i++;continue}
  if(c===d){row.push(f);f="";i++;continue}
  if(c==="\r"||c==="\n"){row.push(f);R.push(row);row=[];f="";if(c==="\r"&&t[i+1]==="\n")i++;i++;continue}
  f+=c;i++}
 if(f!==""||row.length){row.push(f);R.push(row)}
 return R}
// .xlsx = .zip: lê o índice do zip e descompacta cada parte (DecompressionStream do navegador)
function unzipX(buf){const u=new Uint8Array(buf),dv=new DataView(buf),F={},td=new TextDecoder();let e=-1;
 for(let i=u.length-22;i>=Math.max(0,u.length-65558);i--)if(dv.getUint32(i,true)===0x06054b50){e=i;break}
 if(e<0)throw new Error("zip");
 let p=dv.getUint32(e+16,true);const n=dv.getUint16(e+10,true);
 for(let k=0;k<n;k++){if(dv.getUint32(p,true)!==0x02014b50)break;
  const m=dv.getUint16(p+10,true),cs=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true),name=td.decode(u.subarray(p+46,p+46+nl));
  const s=lo+30+dv.getUint16(lo+26,true)+dv.getUint16(lo+28,true);F[name]={m,d:u.subarray(s,s+cs)};p+=46+nl+xl+cl}
 return F}
async function unzT(f){if(!f)return"";if(f.m===0)return new TextDecoder().decode(f.d);if(f.m!==8||typeof DecompressionStream==="undefined")throw new Error("deflate");
 return new Response(new Blob([f.d]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text()}
const xDoc=t=>new DOMParser().parseFromString(t,"application/xml");
const xAll=(d,n)=>Array.from(d.getElementsByTagNameNS("*",n));
const colN=ref=>{let n=0;for(const ch of ref.replace(/[0-9$]/g,""))n=n*26+ch.toUpperCase().charCodeAt(0)-64;return n-1};   // "AB12" → 27
const colL=i=>{let s="";i++;while(i>0){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}return s};   // 27 → "AB"
async function plXlsx(buf){const F=unzipX(buf),wb=xDoc(await unzT(F["xl/workbook.xml"])),rl=xDoc(await unzT(F["xl/_rels/workbook.xml.rels"])),R={};
 xAll(rl,"Relationship").forEach(r=>{R[r.getAttribute("Id")]=r.getAttribute("Target")});
 const SS=F["xl/sharedStrings.xml"]?xAll(xDoc(await unzT(F["xl/sharedStrings.xml"])),"si").map(si=>xAll(si,"t").filter(t=>t.parentNode.localName!=="rPh").map(t=>t.textContent).join("")):[];
 const out=[];for(const s of xAll(wb,"sheet")){const id=s.getAttribute("r:id")||s.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships","id"),tg=R[id]||"";
  const path=tg.startsWith("/")?tg.slice(1):"xl/"+tg.replace(/^\.\//,"");if(!F[path])continue;
  const d=xDoc(await unzT(F[path])),rows=[];
  xAll(d,"row").forEach(row=>{const ri=(+row.getAttribute("r")||rows.length+1)-1,a=[];
   xAll(row,"c").forEach(c=>{const ref=c.getAttribute("r"),ci=ref?colN(ref):a.length,t=c.getAttribute("t"),v=xAll(c,"v")[0];let x="";
    if(t==="s")x=SS[+(v&&v.textContent)]||"";else if(t==="inlineStr")x=xAll(c,"t").map(e=>e.textContent).join("");else if(t==="b")x=v&&v.textContent==="1"?"sim":"";else x=v?v.textContent:"";
    a[ci]=x});rows[ri]=a});
  out.push({n:s.getAttribute("name")||"Planilha",R:Array.from(rows,r=>r?Array.from(r,x=>x==null?"":String(x)):[])})}
 return out}
// abre o arquivo escolhido (ou o texto colado) e prepara a prévia
async function plOpen(nm,buf){let sh;const u=new Uint8Array(buf.slice(0,4));
 try{if(u[0]===0x50&&u[1]===0x4b){if(/\.ods$/i.test(nm))throw new Error("ods");sh=await plXlsx(buf)}
  else if(u[0]===0xd0&&u[1]===0xcf)throw new Error("xls");
  else sh=[{n:nm,R:plCSV(plDec(buf))}]}
 catch(e){const m=String(e&&e.message);return toast(m==="xls"||m==="ods"?"Esse formato não abre aqui: no Excel ou no LibreOffice, salve como .xlsx ou CSV":m==="deflate"?"Este navegador não abre .xlsx: salve a planilha como CSV":"Não consegui ler o arquivo. Ele é .xlsx ou CSV?")}
 sh=sh.filter(s=>s.R.some(r=>r.some(x=>String(x).trim())));if(!sh.length)return toast("A planilha está vazia");
 V.pl={nm,sh,si:0,fam:(S.f[0]||{}).n||"",gst:DAD,sst:"",mo:"k"};plMap();render();$("#app").scrollTop=0}
// cabeçalho = primeira linha com algo escrito; colunas reconhecidas automaticamente
// D = [{r: células, ln: nº da linha na planilha}] · P.hr = linha do cabeçalho escolhida (senão, a 1ª com algo escrito)
function plRows(P){const R=P.sh[P.si].R,i0=R.findIndex(r=>r&&r.some(x=>String(x).trim())),i=P.hr>0&&P.hr<=R.length?P.hr-1:i0,H=(R[i]||[]).map(x=>String(x).trim()),D=R.slice(i+1).map((r,k)=>({r:r||[],ln:i+k+2})).filter(x=>x.r.some(y=>String(y).trim()));
 const n=Math.min(60,D.reduce((m,x)=>Math.max(m,x.r.length),H.length));while(H.length<n)H.push("");return{H:H.slice(0,n),D,hr:i+1}}
function plMap(){const P=V.pl;P.M=plAuto(plRows(P).H)}

// ===== IMPORTAR: a mesma rotina faz a prévia (numa cópia) e a importação (nos dados) =====
function plDo(T,P){const{D}=plRows(P),IX={};P.M.forEach((k,i)=>{if(k&&IX[k]===undefined)IX[k]=i});
 const st={nf:0,ngr:0,ng:0,nge:0,ns:0,nx:0,nu:0,ni:0,nr:0},out=[],seen=new Set(),gs=new Set(),mo=P.mo,ordD=(ORD.find(x=>x[1]===figK())||[""])[0];
 const SH=["hb","dp","me","mo"],TS=[];   // [v2.8] TS = espécies-tipo indicadas na linha do gênero (marcadas no fim)
 D.forEach(({r,ln})=>{const v=k=>IX[k]===undefined?"":String(r[IX[k]]==null?"":r[IX[k]]).replace(/\s+/g," ").trim(),o={ln,fam:"",gen:"",sp:"",au:"",an:""};out.push(o);
  const fn=v("fam")||P.fam;if(!fn){o.t="i";o.why="sem família";st.ni++;return}o.fam=fn;
  let gc=v("gen");if(!gc&&IX.gen===undefined){const t=v("sp").split(" ");if(t.length>1&&/^[A-ZÀ-Ý][a-zà-ÿ]+$/.test(t[0]))gc=t[0]}   // sem coluna Gênero: vem do nome completo da espécie
  const ga=IX.gau===undefined?plSplit(gc,1):{n:gc,au:"",an:""};if(!ga.n){o.t="i";o.why="sem gênero";st.ni++;return}
  let f=T.f.find(x=>nz(x.n)===nz(fn));if(!f){f={id:uid(),n:fn,ord:ordD,nt:"",o:0,g:[],grp:[],tasks:[],nts:[],vw:""};T.f.push(f);st.nf++}
  const spRaw=v("sp"),gRow=!spRaw,gau=v("gau")||ga.au,gan=v("gan")||ga.an;
  let g=f.g.find(x=>nz(x.n)===nz(ga.n));
  let gr="";if(!g||mo==="s"||(mo==="c"&&!g.gr))PRK.forEach(([k,rk])=>{const n=v(k);if(!n)return;let x=f.grp.find(y=>y.r===rk&&nz(y.n)===nz(n));if(!x){x={id:uid(),n,r:rk,pa:gr,nt:"",tasks:[],nts:[]};f.grp.push(x);st.ngr++}gr=x.id});
  if(!g){const s0=gRow&&plSt(v("st"))||P.gst;g={id:uid(),n:ga.n,un:/^(g[eê]n(ero)?\.?\s|gen\.?\s*nov)/i.test(ga.n)?1:0,est:TPO[0][0],au:gau,an:gan,st:s0,p:s0===DAD?"":gRow&&plPr(v("p"))||PMED,sp:"",dist:gRow?v("dist"):"",dsp:1,nt:gRow?v("nt"):"",gr,tasks:[],spp:[],nts:[]};f.g.push(g);st.ng++;gs.add(g.id);o.gn=1}
  else{if(!gs.has(g.id)){gs.add(g.id);st.nge++}
   if(mo!=="k"){const put=(k,x)=>{if(x&&(mo==="s"||!g[k]))g[k]=x};put("au",gau);put("an",gan);if(gr&&(mo==="s"||!g.gr))g.gr=gr;
    if(gRow){put("dist",v("dist"));put("nt",v("nt"));if(mo==="s"){const s1=plSt(v("st")),p1=plPr(v("p"));if(s1)g.st=s1;if(g.st===DAD)g.p="";else if(p1)g.p=p1;else if(!g.p)g.p=PMED}}}}
  o.gen=g.n;o.gu=g.un;
  if(gRow){o.t=o.gn?"g":"G";o.au=g.au;o.an=g.an;const t=v("tsp");if(t&&!plYes(t))TS.push([g,t]);return}
  // espécie
  const sa=IX.au===undefined&&IX.an===undefined?plSplit(spRaw,0):{n:spRaw,au:"",an:"",cn:0};let n=sa.n;
  if(nz(n).startsWith(nz(g.n)+" "))n=n.slice(g.n.length+1).trim();else n=n.replace(/^[A-ZÀ-Ý][a-zà-ÿ]{0,2}\.\s+/,"");
  const a=IX.au===undefined&&IX.an===undefined?{au:sa.au,an:sa.an,cn:sa.cn||(plYes(v("cn"))?1:0)}:plAuth(v("au"),v("an"),v("cn"));
  o.sp=n;o.au=a.au;o.an=a.an;o.cn=a.cn;
  const key=g.id+"|"+epN(n);if(seen.has(key)){o.t="r";o.why="repetida na planilha";st.nr++;return}seen.add(key);
  const s1=plSt(v("st")),p1=plPr(v("p")),tp=plTp(v("tp")),ac=plAc(v("ac")),ty=plTy(v("ty")),dep=v("dep"),lt=v("lt"),dist=v("dist"),nt=v("nt"),tsp=plYes(v("tsp"));
  const mi=ac==="iw"||ac==="if";   // [v2.8] material indisponível com imagens
  let s=g.spp.find(x=>epN(x.n)===epN(n));
  if(!s){const st0=s1||P.sst,sv=st0===g.st?"":st0;s={id:uid(),n,un:SPUN.test(n)?1:0,au:a.au,an:a.an,cn:a.cn,st:sv,p:"",tp:tp||(mi?IMG:tpMais(g)),d:"",ac,nt,dist,parts:[],hab:[],me:[],tasks:[],nts:[],hid:{},ty:{pr:"",L:[],lt,nt:""}};
   const sr=sv||g.st;if(sr!==DAD&&p1&&p1!==g.p)s.p=p1;
   if(ty)s.ty={pr:ty,L:[{id:uid(),r:"p",n:ty==="Síntipos"?"":"1",sx:SEXO[0],dep}],lt,nt:""};else if(dep)s.ty.nt="Depositário do tipo: "+dep;
   (sr===DAD||ac==="no"?SH:mi?["dp","mo"]:[]).forEach(k=>{s.hid[k]=1});
   if(tsp){g.spp.forEach(x=>{x.tsp=0});s.tsp=1}   // [v2.8] espécie-tipo (só uma por gênero)
   g.spp.push(s);o.t="n";st.ns++;return}
  if(mo==="k"){o.t="e";st.nx++;return}
  const b=JSON.stringify(s),put=(k,x)=>{if(x&&(mo==="s"||!s[k]))s[k]=x};
  if(a.au||a.an){if(mo==="s"||(!s.au&&!s.an)){s.au=a.au;s.an=a.an;s.cn=a.cn}}
  put("dist",dist);put("nt",nt);if(tp&&(mo==="s"||!s.tp||s.tp===TPO[0][0]))s.tp=tp;if(ac&&(mo==="s"||!s.ac))s.ac=ac;
  s.ty=s.ty||{pr:"",L:[],lt:"",nt:""};if(lt&&(mo==="s"||!s.ty.lt))s.ty.lt=lt;
  if(ty&&(mo==="s"||!s.ty.pr)){s.ty.pr=ty;if(!s.ty.L.some(x=>x.r==="p"))s.ty.L.unshift({id:uid(),r:"p",n:ty==="Síntipos"?"":"1",sx:SEXO[0],dep:""})}
  if(dep){const pr=s.ty.L.find(x=>x.r==="p");if(pr&&(mo==="s"||!pr.dep))pr.dep=dep}
  if(mo==="s"){if(s1)s.st=s1===g.st?"":s1;if(p1)s.p=p1===g.p?"":p1}
  if(tsp&&!s.tsp&&(mo==="s"||!g.spp.some(x=>x.tsp))){g.spp.forEach(x=>{x.tsp=0});s.tsp=1}   // [v2.8]
  if(JSON.stringify(s)!==b){o.t="u";st.nu++}else{o.t="e";st.nx++}});
 // [v2.8] espécie-tipo escrita na linha do gênero (ex.: "Biphyllus lunatus (Fabricius, 1787)"): marca a espécie com esse epíteto
 TS.forEach(([g,t])=>{const w=t.replace(/\(.*$/,"").trim().split(/\s+/),ep=w.length>1&&nz(w[0])===nz(g.n)?w[1]:w.length>1&&/^[A-ZÀ-Ý][a-zà-ÿ]{0,2}\.$/.test(w[0])?w[1]:w[0],s=g.spp.find(x=>epN(x.n)===epN(ep));
  if(s&&!s.tsp&&(mo==="s"||!g.spp.some(x=>x.tsp))){g.spp.forEach(x=>{x.tsp=0});s.tsp=1}});
 return{st,out}}
const plSim=P=>plDo(JSON.parse(JSON.stringify({f:S.f})),P);

// ===== TELA PLANILHAS (aba Mais) =====
const PLT={n:"nova",e:"já existe",u:"",g:"gênero novo",G:"gênero",i:"ignorada",r:"repetida"};
function vPla(){if(V.pl)return plPrev(V.pl);
 const FS=S.f.filter(f=>f.g.length),nG=FS.reduce((n,f)=>n+f.g.length,0);
 return`<p class="note">Traga para o app uma lista de táxons que está numa planilha (catálogo, checklist, lista do projeto) e leve a lista do app para o Excel ou o Google Planilhas.</p>`
 +`<div class="grp">Importar</div><div class="card kbox"><p style="margin-top:0">Escolha um arquivo do Excel (.xlsx) ou CSV, ou cole as linhas copiadas da planilha. A primeira linha deve ter os nomes das colunas. Antes de importar aparece uma prévia: nada muda até você confirmar, e dá para desfazer depois.</p>`
 +`<label class="pri kfile">Escolher arquivo (.xlsx ou .csv)<input type="file" id="plf" accept=".xlsx,.csv,.tsv,.txt"></label>`
 +`<details class="lg pls"><summary>Ou colar da planilha</summary><textarea id="plt" placeholder="Na planilha, selecione as células (com a linha dos nomes das colunas), copie e cole aqui"></textarea><div class="tools"><button class="sec" data-a="plp">Ver prévia</button></div></details>`
 +`<details class="lg pls"><summary>Colunas que o app reconhece</summary><p class="note"><b>Família</b>, <b>Subfamília</b>, <b>Tribo</b>, <b>Subtribo</b> e <b>Grupo de gêneros</b>: onde fica o gênero (o que não existir é criado).<br><b>Gênero</b> (a única obrigatória), <b>Autor do gênero</b> e <b>Ano do gênero</b>.<br><b>Espécie</b> (só o epíteto ou o nome completo; vazia = linha só com dados do gênero), <b>Autor</b>, <b>Ano</b> e <b>Nova combinação</b> (sim/não; autor entre parênteses também vale).<br><b>Espécie-tipo</b> (sim na linha da espécie, ou o nome da espécie na linha do gênero).<br><b>Situação</b> (Potencial, Planejado, Em andamento, Pausado, Concluído, Apenas dados), <b>Prioridade</b> (Muito alta a Muito baixa), <b>Tipo de estudo</b> (inclusive Por imagens) e <b>Acesso ao material</b> (Exemplares disponíveis ou, para material indisponível, Só imagens da internet, Só fotografias, Só literatura).<br><b>Distribuição</b> (áreas separadas por ;), <b>Localidade-tipo</b>, <b>Tipo primário</b> (Holótipo, Lectótipo, Neótipo, Síntipos), <b>Depositário</b> e <b>Notas</b>.<br>Os nomes não precisam ser exatos (sem acento, em inglês...): na prévia dá para escolher o que é cada coluna. Colunas que não estão na lista são ignoradas.</p></details>`
 +`<div class="tools"><button class="sec" data-a="plmd">Baixar planilha modelo</button></div></div>`
 +`<div class="grp">Exportar</div><div class="card kbox">`+(nG?`<p style="margin-top:0">Os gêneros e espécies do app numa planilha: uma linha para cada gênero (com os dados dele) e uma para cada espécie. Na espécie, situação e prioridade em branco = igual ao gênero. O arquivo pode ser editado e importado de volta.</p>${FS.length>1?`<label class="kl">Família<select id="plxf"><option value="">Todas as famílias</option>${FS.map(f=>`<option value="${f.id}">${esc(f.n)}</option>`).join("")}</select></label>`:""}<div class="tools" style="flex-wrap:wrap"><button class="pri" data-a="plx">Baixar planilha (.xlsx)</button><button class="sec" data-a="plcp">Copiar como tabela</button></div><p class="note" style="margin:0">“Copiar como tabela”: depois é só colar no Excel ou no Google Planilhas.</p>`:`<p class="note" style="margin:0">Ainda não há gêneros no app.</p>`)+`</div>`}
// prévia: colunas, opções, resumo e as primeiras linhas
function plPrev(P){const{H,D,hr}=plRows(P),{st,out}=plSim(P),fams=S.f.map(f=>f.n),noFam=!P.M.includes("fam")||out.some(o=>o.t==="i"&&o.why==="sem família");
 const opt=(L,v)=>L.map(([k,l])=>`<option value="${esc(k)}"${k===v?" selected":""}>${esc(l)}</option>`).join("");
 let h=`<div class="r" style="justify-content:space-between"><div class="grp">Prévia da importação</div><button class="lnk" data-a="plq">Cancelar</button></div>`
 +`<div class="card kbox"><p style="margin-top:0"><b>${esc(P.nm)}</b><br><small>${pl(D.length,"linha","linhas")} com dados${P.sh.length>1?" · aba "+esc(P.sh[P.si].n):""}</small></p>`
 +(P.sh.length>1?`<label class="kl">Aba da planilha<select data-c="plsh">${opt(P.sh.map((s,i)=>[String(i),s.n]),String(P.si))}</select></label>`:"")
 +`<label class="kl">Linha com os nomes das colunas (se a planilha tem um título em cima, mude aqui)<input type="number" min="1" data-c="plhr" value="${hr}"></label>`
 +`<div class="stl">O que é cada coluna</div><div class="plm">${H.map((x,i)=>`<label class="kl"><span>${esc(x||"(coluna "+colL(i)+")")}</span><select data-c="plcol" data-i="${i}"><option value="">— ignorar —</option>${opt(PLC.map(c=>[c[0],c[1]]),P.M[i])}</select></label>`).join("")}</div>`
 +(P.M.includes("gen")?"":P.M.includes("sp")?`<p class="note">Sem coluna de Gênero: o gênero vem do nome completo da espécie (ex.: Biphyllus punctatus).</p>`:`<p class="rwarn">Escolha acima qual coluna tem o Gênero (ou o nome completo da espécie).</p>`)
 +`<div class="stl">Opções</div>`
 +(noFam?`<label class="kl">Família das linhas sem família<input data-c="plfa" list="plfl" value="${esc(P.fam)}" placeholder="Nome da família"><datalist id="plfl">${fams.map(n=>`<option value="${esc(n)}">`).join("")}</datalist></label>`:"")
 +`<label class="kl">Situação dos gêneros novos<select data-c="plgs">${opt(GST.map(x=>[x,x]),P.gst)}</select></label>`
 +`<label class="kl">Situação das espécies novas (quando a planilha não diz)<select data-c="plss">${opt([["","Igual à do gênero"]].concat(GST.map(x=>[x,x])),P.sst)}</select></label>`
 +`<label class="kl">Gêneros e espécies que já estão no app<select data-c="plmo">${opt(PLMO,P.mo)}</select></label></div>`;
 const C=[[st.nf,"família nova","famílias novas"],[st.ngr,"subgrupo novo","subgrupos novos"],[st.ng,"gênero novo","gêneros novos"],[st.ns,"espécie nova","espécies novas"],[st.nu,P.mo==="c"?"espécie completada":"espécie atualizada",P.mo==="c"?"espécies completadas":"espécies atualizadas"],[st.nx,"já existe (sem mudança)","já existem (sem mudança)"],[st.nr,"repetida na planilha","repetidas na planilha"],[st.ni,"linha ignorada","linhas ignoradas"]];
 h+=`<div class="plsum">${C.filter(c=>c[0]).map((c,i)=>`<span class="chip ${["green","green","green","green","blue","gray","orange","red"][C.indexOf(c)]}">${pl(c[0],c[1],c[2])}</span>`).join("")||'<span class="chip gray">Nada para importar</span>'}</div>`;
 const tag=o=>o.t==="u"?(P.mo==="c"?"completar":"atualizar"):PLT[o.t],cls={n:"green",u:"blue",e:"gray",g:"green",G:"gray",i:"red",r:"orange"};
 const L=out.slice(0,25),Lx=out.filter(o=>o.t==="i"||o.t==="r").filter(o=>!L.includes(o)).slice(0,5);
 h+=`<div class="card plt">${L.concat(Lx).map(o=>`<div class="plr"><span class="chip ${cls[o.t]}">${tag(o)}</span><span class="g1">${o.gen?(o.sp?(o.gu?esc(o.gen):`<em>${esc(o.gen)}</em>`)+" "+(SPUN.test(o.sp)?esc(o.sp):`<em>${esc(o.sp)}</em>`):"Gênero "+(o.gu?esc(o.gen):`<em>${esc(o.gen)}</em>`)):"—"}${o.au||o.an?` <span class="au">${esc((o.cn?"(":"")+[o.au,o.an].filter(Boolean).join(", ")+(o.cn?")":""))}</span>`:""}<small>${esc(o.fam||"")}${o.why?" · "+esc(o.why):""}</small></span><small>linha ${o.ln}</small></div>`).join("")}${out.length>L.length+Lx.length?`<p class="note" style="padding:8px 12px;margin:0">… e mais ${pl(out.length-L.length-Lx.length,"linha","linhas")}.</p>`:""}</div>`;
 const n=st.nf+st.ngr+st.ng+st.ns+st.nu;
 return h+`<div class="tools"><button class="pri" data-a="pli"${n?"":" disabled"}>${n?"Importar":"Nada para importar"}</button><button class="sec" data-a="plq">Cancelar</button></div><p class="note">Depois de importar, o aviso no pé da tela tem o botão Desfazer.</p>`}

// ===== EXPORTAR =====
const PLX=[["fam","Família"]].concat(PRK,[["gen","Gênero"],["gau","Autor do gênero"],["gan","Ano do gênero"],["sp","Espécie"],["au","Autor"],["an","Ano"],["cn","Nova combinação"],["tsp","Espécie-tipo"],["st","Situação"],["p","Prioridade"],["tp","Tipo de estudo"],["ac","Acesso ao material"],["dist","Distribuição"],["lt","Localidade-tipo"],["ty","Tipo primário"],["dep","Depositário"],["nt","Notas"]]);
function plTab(fid){const F=S.f.filter(f=>!fid||f.id===fid),rk=PRK.filter(([k,r])=>F.some(f=>f.g.some(g=>{let x=g.gr&&grById(f,g.gr),n=0;while(x&&n++<12){if(x.r===r)return true;x=x.pa?grById(f,x.pa):null}return false})));
 const C=PLX.filter(([k])=>!PRK.some(x=>x[0]===k)||rk.some(x=>x[0]===k)),rows=[];
 F.forEach(f=>f.g.forEach(g=>{const ch={};let x=g.gr&&grById(f,g.gr),n=0;while(x&&n++<12){ch[x.r]=ch[x.r]||x.n;x=x.pa?grById(f,x.pa):null}
  const b={fam:f.n,gen:g.n,gau:g.au||"",gan:g.an||""};PRK.forEach(([k,r])=>{b[k]=ch[r]||""});
  rows.push(Object.assign({},b,{st:g.st,p:g.p||"",dist:g.dist||"",nt:g.nt||""}));
  g.spp.forEach(s=>{const t=s.ty||{L:[]};rows.push(Object.assign({},b,{sp:s.n,au:s.au||"",an:s.an||"",cn:s.cn?"sim":"",tsp:s.tsp?"sim":"",st:s.st||"",p:s.p||"",tp:s.tp&&s.tp!==TPO[0][0]?tpL(s.tp):"",ac:s.ac?acL(s.ac):"",dist:s.dist||"",lt:t.lt||"",ty:t.pr||"",dep:uniqA((t.L||[]).filter(r=>r.r==="p").map(r=>r.dep).filter(Boolean)).join(", "),nt:s.nt||""}))})}));
 return{C,rows}}
// .xlsx mínimo (zip sem compressão + CRC32): cabeçalho em negrito e congelado, anos como número
let CRCT=null;
function crc32(u){if(!CRCT){CRCT=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;CRCT[n]=c>>>0}}let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CRCT[(c^u[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
function zipS(files){const en=new TextEncoder(),P=[],CD=[];let off=0;
 files.forEach(([n,s])=>{const nb=en.encode(n),d=en.encode(s),crc=crc32(d),h=new Uint8Array(30+nb.length),v=new DataView(h.buffer),c=new Uint8Array(46+nb.length),w=new DataView(c.buffer);
  v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x0800,true);v.setUint16(12,0x21,true);v.setUint32(14,crc,true);v.setUint32(18,d.length,true);v.setUint32(22,d.length,true);v.setUint16(26,nb.length,true);h.set(nb,30);
  w.setUint32(0,0x02014b50,true);w.setUint16(4,20,true);w.setUint16(6,20,true);w.setUint16(8,0x0800,true);w.setUint16(14,0x21,true);w.setUint32(16,crc,true);w.setUint32(20,d.length,true);w.setUint32(24,d.length,true);w.setUint16(28,nb.length,true);w.setUint32(42,off,true);c.set(nb,46);
  P.push(h,d);CD.push(c);off+=h.length+d.length});
 const cs=CD.reduce((a,c)=>a+c.length,0),e=new Uint8Array(22),x=new DataView(e.buffer);x.setUint32(0,0x06054b50,true);x.setUint16(8,files.length,true);x.setUint16(10,files.length,true);x.setUint32(12,cs,true);x.setUint32(16,off,true);
 return new Blob(P.concat(CD,[e]),{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"})}
const xE=s=>String(s==null?"":s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
// abas: [[nome, linhas (a 1ª é o cabeçalho), larguras, colunas numéricas]]
function xlsx(sheets){const NS='xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"',RNS="http://schemas.openxmlformats.org/officeDocument/2006/relationships",X='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
 const ws=sheets.map(([nm,R,W,num])=>X+`<worksheet ${NS}><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>${W.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join("")}</cols><sheetData>${R.map((r,i)=>`<row r="${i+1}">${r.map((v,j)=>{const ref=colL(j)+(i+1),s=String(v==null?"":v);if(!s)return"";if(i&&num&&num.includes(j)&&/^\d{1,6}$/.test(s))return`<c r="${ref}"><v>${s}</v></c>`;return`<c r="${ref}" t="inlineStr"${i?"":' s="1"'}><is><t xml:space="preserve">${xE(s)}</t></is></c>`}).join("")}</row>`).join("")}</sheetData></worksheet>`);
 return zipS([["[Content_Types].xml",X+`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${ws.map((x,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`],
  ["_rels/.rels",X+`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${RNS}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
  ["xl/workbook.xml",X+`<workbook ${NS} xmlns:r="${RNS}"><sheets>${sheets.map(([nm],i)=>`<sheet name="${xE(String(nm).replace(/[\[\]:*?\/\\]/g," ").slice(0,31))}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join("")}</sheets></workbook>`],
  ["xl/_rels/workbook.xml.rels",X+`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((s,i)=>`<Relationship Id="rId${i+1}" Type="${RNS}/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join("")}<Relationship Id="rId${sheets.length+1}" Type="${RNS}/styles" Target="styles.xml"/></Relationships>`],
  ["xl/styles.xml",X+`<styleSheet ${NS}><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`]]
  .concat(ws.map((x,i)=>["xl/worksheets/sheet"+(i+1)+".xml",x])))}
const PLW={fam:16,sfam:16,tri:16,stri:14,ggr:16,gen:16,gau:20,gan:8,sp:18,au:22,an:8,cn:10,st:14,p:12,tp:22,ac:24,tsp:12,dist:30,lt:30,ty:13,dep:14,nt:40};
function plSheet(C,rows){return[C.map(c=>c[1])].concat(rows.map(r=>C.map(([k])=>r[k]||"")))}
const plNum=C=>C.map((c,i)=>c[0]==="an"||c[0]==="gan"?i:-1).filter(i=>i>=0);

// ===== AÇÕES DESTA PARTE (botões com data-a="...") =====
// [v2.7] escolher o arquivo e mudar as opções da prévia
document.addEventListener("change",async e=>{const el=e.target;
 if(el.id==="plf"&&el.files&&el.files[0]){const f=el.files[0];el.value="";try{await plOpen(f.name,await f.arrayBuffer())}catch(x){toast("Não consegui ler o arquivo")}return}
 const c=el.dataset&&el.dataset.c,P=V.pl;if(!c||!P||!c.startsWith("pl"))return;
 if(c==="plsh"){P.si=+el.value||0;P.hr=0;plMap()}
 if(c==="plhr"){P.hr=Math.max(1,+el.value||1);plMap()}
 if(c==="plcol")P.M[+el.dataset.i]=el.value;
 if(c==="plfa")P.fam=el.value.trim();
 if(c==="plgs")P.gst=el.value;
 if(c==="plss")P.sst=el.value;
 if(c==="plmo")P.mo=el.value;
 const y=$("#app").scrollTop;render();$("#app").scrollTop=y});
Object.assign(A,{
 // ler o texto colado
 plp(){const t=($("#plt")||{}).value||"";if(!t.trim())return toast("Cole as linhas da planilha primeiro");plOpen("Texto colado",new TextEncoder().encode(t).buffer)},
 // cancelar a prévia
 plq(){V.pl=null;render()},
 // importar (com Desfazer)
 pli(){const P=V.pl;if(!P)return;const{st}=plSim(P),L=[];
  if(st.ns)L.push(pl(st.ns,"espécie nova","espécies novas"));if(st.ng)L.push(pl(st.ng,"gênero novo","gêneros novos"));if(st.nu)L.push(pl(st.nu,"espécie atualizada","espécies atualizadas"));if(!L.length&&st.nf)L.push(pl(st.nf,"família nova","famílias novas"));
  V.pl=null;rm("Importado: "+(L.join(", ")||"nada mudou"),()=>{plDo(S,P)})},
 // exportar
 plx(){const sel=$("#plxf"),{C,rows}=plTab(sel?sel.value:"");if(!rows.length)return toast("Nada para exportar");
  baixar("diario-taxons-"+today()+".xlsx",xlsx([["Táxons",plSheet(C,rows),C.map(([k])=>PLW[k]||14),plNum(C)]]),"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");toast("Planilha baixada")},
 plcp(){const sel=$("#plxf"),{C,rows}=plTab(sel?sel.value:"");if(!rows.length)return toast("Nada para copiar");
  copyText(plSheet(C,rows).map(r=>r.map(x=>String(x).replace(/[\t\r\n]+/g," ")).join("\t")).join("\n"),"Tabela copiada: cole no Excel ou no Google Planilhas")},
 // planilha modelo: aba Táxons (só o cabeçalho) e aba Instruções
 plmd(){const C=PLX,I=[["Coluna","O que colocar"],["Família","Nome da família. Sem esta coluna, o app pergunta a família na prévia."],["Subfamília, Tribo, Subtribo, Grupo de gêneros","Opcionais: onde o gênero fica. O que não existir no app é criado."],["Gênero","Obrigatória. Pode ter o autor junto (ex.: Biphyllus Dejean, 1821) se não usar as colunas do autor."],["Autor do gênero / Ano do gênero","Opcionais."],["Espécie","Só o epíteto (punctatus) ou o nome completo. Em branco: a linha traz só dados do gênero (situação, prioridade, distribuição e notas do gênero)."],["Autor / Ano","Autor e ano da espécie. Autor entre parênteses = nova combinação."],["Nova combinação","sim ou em branco."],["Espécie-tipo","sim na linha da espécie-tipo do gênero (ou, na linha do gênero, o nome da espécie-tipo)."],["Situação","Potencial, Planejado, Em andamento, Pausado, Concluído ou Apenas dados. Na espécie, em branco = igual ao gênero."],["Prioridade","Muito alta, Alta, Média, Baixa ou Muito baixa. Na espécie, em branco = igual ao gênero."],["Tipo de estudo","Dissecção completa, Dissecção parcial, Morfologia externa ou Por imagens."],["Acesso ao material","Exemplares disponíveis ou, quando não há exemplares (material indisponível), Só imagens da internet, Só fotografias ou Só literatura."],["Distribuição","Áreas separadas por ponto e vírgula (ex.: Brasil; Argentina)."],["Localidade-tipo","Texto livre."],["Tipo primário","Holótipo, Lectótipo, Neótipo ou Síntipos."],["Depositário","Sigla da coleção do tipo primário (ex.: MZSP)."],["Notas","Texto livre."]];
  baixar("diario-modelo-planilha.xlsx",xlsx([["Táxons",[C.map(c=>c[1])],C.map(([k])=>PLW[k]||14),[]],["Instruções",I,[34,90],[]]]),"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");toast("Modelo baixado")},
});
