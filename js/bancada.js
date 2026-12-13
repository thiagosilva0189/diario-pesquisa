// =====================================================================
// Diário de Pesquisa — bancada.js: FILA DE BANCADA E RITMO
// Fila de bancada (o que vem a seguir em todas as espécies: dissecar, montar
// lâmina, ilustrar, fotografar, examinar e habitus), ritmo de trabalho
// (etapas por semana e por dia de bancada) e previsão de término no Painel, no
// gênero e na espécie.
// [v2.7] fila com nome completo, prioridade do gênero, fixar no topo e desempate;
//        ritmo por dia de bancada (automático ou dias fixos por semana), sem folgas
// Ordem dos arquivos e histórico de versões: js/versao.js
// =====================================================================

// ===== FILA DE BANCADA =====
// [v2.6] filas (código, nome) e o texto do aviso ao marcar cada etapa
// [v2.10] uma fila para cada etapa da dissecção ligada (Configurações › Etapas da dissecção), + Examinar e Habitus.
//         Ilustrar e fotografar as estruturas (morfologia externa) entram nas filas Ilustrar/Fotografar das peças quando
//         elas existem (modo Enxuto); senão, em filas próprias (mi, mf). As filas só das estruturas aparecem quando há
//         alguma espécie com estruturas
const fqList=()=>{const L=stgOn().map(x=>[x.k,x.q]),has=k=>L.some(x=>x[0]===k),me=S.f.some(f=>f.g.some(g=>g.spp.some(s=>s.me.length)));
 if(me||!L.length)L.push(["e","Examinar"]);if(me&&!has("i"))L.push(["mi","Ilustrar estruturas"]);if(me&&!has("f"))L.push(["mf","Fotografar estruturas"]);
 L.push(["h","Habitus"]);return L};
const FQV={e:"examinada",i:"ilustrada",f:"fotografada",x:"fotografado"};
const fqv=(k,a)=>{const x=a==="parts"&&S.stg.find(y=>y.k===k);return x?x.v:FQV[k]||"feita"};
// [v2.7] a situação da espécie pode vir do gênero; "Apenas dados" também fica de fora
const filaOn=(g,s)=>{const t=spStt(g,s);return t!=="Pausado"&&t!=="Concluído"&&t!==DAD};   // espécies pausadas, concluídas ou só com dados ficam de fora
// [v2.8] é etapa de bancada? Numa imagem da internet (w) só examinar e ilustrar são trabalho seu: obter a imagem (🌐) é
//        busca, e D e L nem se aplicam. cntB = cntDN só com as etapas de bancada
const isB=(p,k)=>!p.w||k==="i"||k==="e";
const cntB=(L,ST)=>{let d=0,n=0;L.forEach(p=>ST.forEach(x=>{if(!isB(p,x[0]))return;const v=p[x[0]];if(!isNA(v)){n++;if(isD(v))d++}}));return[d,n]};
// [v2.7] desempate (escolhido na tela da fila): prazo, menos itens, mais itens ou ordem alfabética
const FQD=[["p","Prazo"],["m","Menos itens"],["M","Mais itens"],["a","Nome (A–Z)"]];
// [v2.9] prazo que vale em cada fila · [v2.10] cada item leva o seu (z): o da etapa (ou da etapa dona do prazo, se o
//        prazo vai junto), "me" nas estruturas e "h" no habitus; na fila vale o mais cedo dos itens da espécie
const PIN='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M15.5 3.5 20.5 8.5 18.7 9.4 15.6 12.5 15.9 16.3 14.3 17.9 10.8 14.4 5.6 19.6 4.4 18.4 9.6 13.2 6.1 9.7 7.7 8.1 11.5 8.4 14.6 5.3z"/></svg>';
function fqCmp(a,b){const k=S.cfg.fqd||"p",dz=x=>x.z||"9999",nm=x=>nz(fullSp(x.g,x.s));   // [v2.9] x.z = prazo da etapa desta fila
 return(b.s.fq?1:0)-(a.s.fq?1:0)||pIdx(a.g.p)-pIdx(b.g.p)||pIdx(spPri(a.g,a.s))-pIdx(spPri(b.g,b.s))
  ||(k==="m"?a.L.length-b.L.length:k==="M"?b.L.length-a.L.length:k==="a"?nm(a).localeCompare(nm(b)):dz(a).localeCompare(dz(b)))
  ||dz(a).localeCompare(dz(b))||nm(a).localeCompare(nm(b))}
// itens de uma fila (gid = só um gênero): [{f,g,s,L:[{a: lista, i: posição, k: etapa, n: nome, pv: data da etapa anterior}]}]
// ordem: [v2.7] fixadas › prioridade do gênero › prioridade da espécie › desempate escolhido
// [v2.10] peças: a peça entra na fila de uma etapa quando as etapas anteriores que valem para ela já estão resolvidas
//         (feitas ou "não será realizada"; a dissecção precisa estar feita). Um registro não espera pelo outro
//         (ilustrar e fotografar andam juntos). Imagem obtida 🌐: só os registros que não são a própria obtenção, depois
//         de obtida a imagem
function filaItems(q,gid){const R=[],QL=fqList().map(x=>x[0]),MI=QL.includes("i")?"i":"mi",MF=QL.includes("f")?"f":"mf",mk=q==="e"?"e":q===MI?"i":q===MF?"f":"";
 S.f.forEach(f=>f.g.forEach(g=>{if(gid&&gid!==g.id)return;g.spp.forEach(s=>{if(!filaOn(g,s))return;const L=[];
  if(secOn(s,"dp")){const perm=isPerm(s),C=stCols(s,perm),ix=C.findIndex(x=>x.k===q),x=C[ix],zk=x?(pzGrps(C).find(G=>G.includes(x))||[x])[0].k:"";
   if(x)s.parts.forEach((p,i)=>{if(p[q]||!stAp(x,p,perm))return;
    if(p.w){const wk=C.find(y=>WEB.includes(y.k)&&stAp(y,p,perm));if(isB(p,q)&&wk&&isD(p[wk.k]))L.push({a:"parts",i,k:q,n:p.n+" 🌐",pv:isDate(p[wk.k])?p[wk.k]:"",z:zk});return}   // [v2.8] imagem obtida: ilustrar depois de obtida
    let ok=true,pv="";C.slice(0,ix).forEach(y=>{if(!ok||!stAp(y,p,perm)||x.rg&&y.rg)return;const v=p[y.k];if(!v||y.k==="d"&&!isD(v)){ok=false;return}if(isDate(v))pv=v});
    if(ok)L.push({a:"parts",i,k:q,n:p.n,pv,z:zk})})}
  if(secOn(s,"me")&&mk)s.me.forEach((p,i)=>{
   if(p.w){const n=p.n+" (estrutura) 🌐";if(mk==="e"&&isD(p.f)&&!p.e)L.push({a:"me",i,k:"e",n,pv:isDate(p.f)?p.f:"",z:"me"});if(mk==="i"&&isD(p.e)&&!p.i)L.push({a:"me",i,k:"i",n,pv:isDate(p.e)?p.e:"",z:"me"});return}   // [v2.8] na imagem obtida: examinar, depois ilustrar
   if(mk==="e"&&!p.e)L.push({a:"me",i,k:"e",n:p.n,pv:"",z:"me"});
   if(mk!=="e"&&isD(p.e)&&!p[mk])L.push({a:"me",i,k:mk,n:p.n+" (estrutura)",pv:p.e,z:"me"})});
  if(secOn(s,"hb")&&q==="h")s.hab.forEach((h,i)=>{if(!h.x&&!h.w)L.push({a:"hab",i,k:"x",n:"Habitus "+h.n.toLowerCase(),pv:"",z:"h"})});
  const z=[...new Set(L.map(it=>it.z))].filter(k=>stOn(s,k)).map(k=>pzG(s,k).d).filter(Boolean).sort()[0]||"";   // [v2.9] prazo da etapa desta fila
  if(L.length)R.push({f,g,s,L,z})})}));
 return R.sort(fqCmp)}
const filaN=(q,gid)=>filaItems(q,gid).reduce((n,x)=>n+x.L.length,0);
// [v2.6] tela Fila de bancada (aba Tarefas › Bancada [v2.8] e Painel): escolhe a fila, filtra por gênero e marca direto
function vFila(){const C={},FQ=fqList();FQ.forEach(([k])=>{C[k]=filaN(k,V.fqg)});
 const q=FQ.some(([k])=>k===V.fq)?V.fq:(FQ.find(([k])=>C[k])||FQ[0])[0];V.fq=q;
 const G=[];S.f.forEach(f=>f.g.forEach(g=>{if(g.spp.some(s=>filaOn(g,s)))G.push(g)}));
 let h=`<div class="qtabs">${FQ.map(([k,l])=>`<button class="${k===q?"on":""}" data-a="fq" data-i="${k}">${l}<b>${C[k]}</b></button>`).join("")}</div>`;
 h+=`<div class="r flt">${G.length>1?`<label class="kl">Gênero<select data-c="fqg"><option value="">Todos</option>${G.map(g=>`<option value="${g.id}"${g.id===V.fqg?" selected":""}>${esc(g.n)}</option>`).join("")}</select></label>`:""}<label class="kl">Desempate<select data-c="fqd">${FQD.map(([k,l])=>`<option value="${k}"${k===(S.cfg.fqd||"p")?" selected":""}>${l}</option>`).join("")}</select></label></div>`;
 const R=filaItems(q,V.fqg),nm=(FQ.find(x=>x[0]===q)||FQ[0])[1].toLowerCase();
 // [v2.9] prazo da etapa desta fila; com mais de 3 itens, eles ficam numa aba retrátil (fechada até tocar)
 h+=R.map(x=>{const p=spPri(x.g,x.s),big=x.L.length>3,op=!big||!!V.fqx[x.s.id];return`<div class="card fila${big?" flbig":""}"><div class="fl-h" data-a="og" data-i="${x.f.id}|${x.g.id}|${x.s.id}"><span>${spH(x.g,x.s,1)}${p?` <span class="chip ${pc(p)}">${esc(p.toLowerCase())}</span>`:""}${x.z?` <span class="chip ${x.z<today()?"red":"blue"}">📅 ${fmt(x.z).slice(0,5)}</span>`:""}</span><button class="pin${x.s.fq?" on":""}" data-a="fqp" data-i="${x.s.id}" title="${x.s.fq?"Desafixar":"Fixar no topo"}" aria-label="${x.s.fq?"Desafixar":"Fixar no topo"}">${PIN}</button>${big?"":`<small>${pl(x.L.length,"item","itens")} ›</small>`}</div>`
  +(big?`<button class="flx${op?" on":""}" data-a="fqx" data-i="${x.s.id}"><span>${x.L.length} itens: ${esc(nm)}</span><b>${op?"▾":"▸"}</b></button>`:"")
  +(op?x.L.map(it=>`<div class="r flr"><button class="tc" data-a="fqk" data-i="${x.s.id}|${it.a}|${it.i}|${it.k}" title="Marcar como feita hoje" aria-label="Marcar ${esc(it.n)}"></button><span class="g1">${esc(it.n)}</span><small>${it.pv&&isDate(it.pv)?"desde "+fmt(it.pv).slice(0,5):""}</small></div>`).join(""):"")+`</div>`}).join("")
  ||`<div class="empty">Nada para ${nm} agora.</div>`;
 return h+`<p class="note">Ordem: fixadas no topo (📌) › prioridade do gênero › prioridade da espécie › desempate escolhido. Toque na caixinha quando terminar: a etapa fica marcada com a data de hoje e o item passa para a fila seguinte. Espécies pausadas, concluídas ou “Apenas dados” ficam de fora. Imagens obtidas (🌐): entram só para examinar e ilustrar, depois de obtida a imagem.</p>`}
// [v2.6] cartão do Painel: quanto há em cada fila (tocar abre a fila)
function filaH(){const C=fqList().map(([k,l])=>[k,l,filaN(k,"")]).filter(x=>x[2]);
 return`<div class="grp">Fila de bancada</div><div class="card pad">${C.length?`<div class="qtabs" style="margin:0">${C.map(([k,l,n])=>`<button data-a="fqo" data-i="${k}">${l}<b>${n}</b></button>`).join("")}</div>`:`<p class="note" style="margin:0">Nada pendente na bancada.</p>`}</div>`}

// ===== RITMO E PREVISÃO =====
// [v2.6] datas das etapas de bancada já feitas (peças, estruturas e habitus)
function benchDates(){const D=[];S.f.forEach(f=>f.g.forEach(g=>g.spp.forEach(s=>{
 s.parts.forEach(p=>S.stg.forEach(x=>{if(isB(p,x.k)&&isDate(p[x.k]))D.push(p[x.k])}));   // [v2.8] sem as buscas de imagens · [v2.10] todas as etapas
 s.me.forEach(p=>STEPS_ME.forEach(x=>{if(isB(p,x[0])&&isDate(p[x[0]]))D.push(p[x[0]])}));
 s.hab.forEach(h=>{if(!h.w&&isDate(h.x))D.push(h.x)})})));return D}
const wkStart=d=>addD(d,-((new Date(d+"T12:00:00").getDay()+6)%7));   // segunda-feira da semana
const nf1=x=>(Math.round(x*10)/10).toLocaleString("pt-BR");          // 5.2 → "5,2"
const fmtS=d=>d.slice(0,4)===today().slice(0,4)?fmt(d).slice(0,5):fmt(d).slice(0,6)+d.slice(2,4);   // "12/12" ou "12/03/27"
// ritmo das últimas 8 semanas: W = etapas em cada semana (barras), pw = por semana
// [v2.7] ppd = etapas por dia de bancada (dias com alguma etapa marcada); dpw = dias de bancada por semana:
//        automático (média das últimas 8 semanas) ou número fixo (Configurações › Ritmo e previsão)
function ritmo(){const td=today(),D=benchDates(),from=addD(wkStart(td),-49),W=[];
 for(let i=0;i<8;i++){const a=addD(from,7*i),b=addD(a,6);W.push({a,n:D.filter(d=>d>=a&&d<=b).length})}
 const R=D.filter(d=>d>=from&&d<=td),nd=new Set(R).size,first=D.length?D.reduce((m,d)=>d<m?d:m):td,st=first>from?first:from,wks=Math.max(1,(D8(td)-D8(st)+1)/7);
 const auto=S.cfg.rtm!=="f",ppd=nd?R.length/nd:0,dpw=auto?nd/wks:Math.max(.5,Math.min(7,+S.cfg.rtd||3));
 return{W,n:R.length,all:D.length,nd,ppd,dpw,auto,pw:ppd*dpw}}
// etapas de bancada que faltam na espécie (as "não será realizada" não contam) e se ela já começou
function benchRest(s){let n=0;const c=(L,ST)=>{const[d,t]=cntB(L,ST);n+=t-d};if(secOn(s,"dp")){const[d,t]=cntP(s,1);n+=t-d}/* [v2.10] só as etapas que valem */if(secOn(s,"me"))c(s.me,STEPS_ME);if(secOn(s,"hb"))c(s.hab,[["x"]]);return n}   // [v2.8] sem as buscas de imagens
const benchGo=s=>s.parts.some(p=>S.stg.some(x=>isB(p,x.k)&&isD(p[x.k])))||s.me.some(p=>STEPS_ME.some(x=>isB(p,x[0])&&isD(p[x[0]])))||s.hab.some(h=>!h.w&&isD(h.x));
// quando terminam n etapas no ritmo R · null = sem ritmo
// [v2.7] dias de bancada necessários (n ÷ etapas por dia), espalhados pelos dias de bancada da semana
function fcDate(n,R){const td=today();if(n<=0)return{d:td,dd:0};if(!(R.ppd>0&&R.dpw>0))return null;
 const dd=Math.ceil(n/R.ppd);return{d:addD(td,Math.ceil(dd/R.dpw*7)),dd}}
const fcTxt=fc=>fc?"≈ "+fmtS(fc.d):"sem ritmo";
const fcDd=fc=>fc&&fc.dd?" (≈ "+pl(fc.dd,"dia","dias")+" de bancada)":"";
// previsão de cada espécie começada (ou com prazo), uma depois da outra: primeiro as de prazo mais cedo, depois por prioridade
// [v2.9] prazo da espécie na previsão = o último dos três prazos que ainda valem (x.pz)
function prevList(R){const L=[];S.f.forEach(f=>f.g.forEach(g=>g.spp.forEach(s=>{if(!filaOn(g,s))return;const n=benchRest(s),pz=stFinal(s);if(n&&(benchGo(s)||pz))L.push({f,g,s,n,pz})})));
 L.sort((a,b)=>(a.pz||"9999").localeCompare(b.pz||"9999")||pIdx(a.g.p)-pIdx(b.g.p)||pIdx(spPri(a.g,a.s))-pIdx(spPri(b.g,b.s)));
 let acc=0;L.forEach(x=>{acc+=x.n;x.fc=fcDate(acc,R);x.late=!!(x.pz&&x.fc&&x.fc.d>x.pz)});return L}
// [v2.6] cartão do Painel: barras das últimas 8 semanas e previsão de término
function ritH(){const R=ritmo();let h=`<div class="grp">Ritmo e previsão</div><div class="card pad">`;
 if(!R.all)return h+`<p class="note" style="margin:0">O ritmo aparece quando você marca etapas de bancada (peças, estruturas, habitus): o app conta quantas etapas faz por dia de bancada e quantos dias por semana trabalha nelas, e estima quando cada espécie fica pronta.</p></div>`;
 const mx=Math.max(1,...R.W.map(w=>w.n));
 h+=`<div><span class="big">${nf1(R.pw)}</span> <small>etapas por semana</small></div><small class="rtx">${nf1(R.ppd)} por dia de bancada · ${nf1(R.dpw)} ${R.dpw===1?"dia":"dias"} de bancada por semana ${R.auto?"(média das últimas 8 semanas)":"(número fixo)"}</small>`
 +`<div class="wk">${R.W.map((w,i)=>`<div class="${i===7?"cur":""}" title="semana de ${fmt(w.a)}: ${w.n}"><i style="height:${Math.round(w.n/mx*100)}%">${w.n?`<small>${w.n}</small>`:""}</i></div>`).join("")}</div><div class="wkx"><span>${fmt(R.W[0].a).slice(0,5)}</span><span>esta semana</span></div>`;
 const P=prevList(R);
 if(P.length){h+=`<div class="stl">Previsão de término</div>`+P.slice(0,V.rto?999:5).map(x=>`<div class="prv" data-a="og" data-i="${x.f.id}|${x.g.id}|${x.s.id}"><div class="g1"><b>${spH(x.g,x.s)}</b><small>faltam ${pl(x.n,"etapa","etapas")}${fcDd(x.fc)}${x.pz?" · prazo "+fmt(x.pz):""}</small></div><span class="chip ${!x.fc?"gray":x.late?"red":"green"}">${fcTxt(x.fc)}</span></div>`
  +(x.late?`<div class="rwarn">‼ No ritmo atual, o prazo de ${spH(x.g,x.s)} (${fmt(x.pz)}) não fecha.</div>`:"")).join("");
  // por gênero: tudo o que falta nas espécies (sem a ordem acima)
  const G=[];S.f.forEach(f=>f.g.forEach(g=>{const n=g.spp.filter(s=>filaOn(g,s)).reduce((a,s)=>a+benchRest(s),0);if(n&&g.spp.some(benchGo))G.push({f,g,n})}));
  if(G.length>1||(G.length===1&&P.length>1))h+=G.sort((a,b)=>b.n-a.n).slice(0,4).map(x=>{const fc=fcDate(x.n,R);return`<div class="prv" data-a="og" data-i="${x.f.id}|${x.g.id}"><div class="g1"><b>${gl(x.g)}</b><small>todas as espécies · faltam ${pl(x.n,"etapa","etapas")}</small></div><span class="chip ${fc?"blue":"gray"}">${fcTxt(fc)}</span></div>`}).join("");
  h+=`<p class="note" style="margin:8px 0 0">${P.length>5?`<button class="lnk" data-a="rto" style="padding:2px 0">${V.rto?"Mostrar menos":"Ver todas ("+P.length+")"}</button><br>`:""}Previsão fazendo as espécies nesta ordem (prazo, depois prioridade). ${R.auto?"Para usar um número fixo de dias de bancada por semana":"Para voltar ao cálculo automático"}: Configurações › Ritmo e previsão.</p>`}
 return h+`</div>`}
// [v2.6] linha de previsão no gênero e na espécie
function fcLineG(g){if(!S.cfg.rit)return"";const n=g.spp.filter(s=>filaOn(g,s)).reduce((a,s)=>a+benchRest(s),0);if(!n||!benchDates().length)return"";const fc=fcDate(n,ritmo());
 return`<div class="fcl">Bancada: faltam ${pl(n,"etapa","etapas")} nas espécies${fc?` · ${fcTxt(fc)} no ritmo atual`:""}</div>`}
function fcLineS(s,g){g=g||(spById(s.id)||{}).g;if(!S.cfg.rit||!g||!filaOn(g,s))return"";const n=benchRest(s);if(!n||!benchDates().length)return"";const pz=stFinal(s),fc=fcDate(n,ritmo()),late=!!(pz&&fc&&fc.d>pz);   // [v2.9] o último prazo
 return`<div class="fcl${late?" late":""}">Bancada: faltam ${pl(n,"etapa","etapas")}${fc?` · ${fcTxt(fc)} no ritmo atual`:""}${late?" · o prazo ("+fmt(pz)+") não fecha":""}</div>`}

// [v2.6] gênero escolhido na Fila de bancada
// [v2.7] desempate da fila (fica guardado)
document.addEventListener("change",e=>{const el=e.target;if(!el.dataset)return;if(el.dataset.c==="fqg"){V.fqg=el.value;render()}if(el.dataset.c==="fqd"){S.cfg.fqd=el.value;saveUI();render()}});

// ===== AÇÕES DESTA PARTE (botões com data-a="...") =====
Object.assign(A,{
 // [v2.6] fila de bancada: escolher a fila, marcar a etapa (com Desfazer) e abrir a fila a partir do Painel
 fq(el){V.fq=el.dataset.i;render()},
 fqk(el){const[id,a,i,k]=el.dataset.i.split("|"),x=spById(id),o=x&&x.s[a]&&x.s[a][+i];if(!o)return;rm(o.n+": "+fqv(k,a),()=>{o[k]=today()})},
 fqo(el){V.fq=el.dataset.i;V.tq="b";go("q")},   // [v2.8] abre a aba Tarefas › Bancada
 // [v2.6] previsão: mostrar todas as espécies
 rto(){V.rto=!V.rto;render()},
 // [v2.7] fixar a espécie no topo da fila (de novo: desafixa)
 // [v2.9] abrir/fechar a aba dos itens (espécie com mais de 3 itens na fila)
 fqx(el){const id=el.dataset.i;V.fqx[id]=!V.fqx[id];render()},
 fqp(el){const x=spById(el.dataset.i);if(!x)return;x.s.fq=x.s.fq?0:Date.now();save();toast(x.s.fq?"Fixada no topo da fila":"Desafixada");render()},
});
