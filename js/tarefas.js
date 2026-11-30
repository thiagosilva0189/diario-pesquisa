// =====================================================================
// Diário de Pesquisa — tarefas.js: ABA TAREFAS E ESPÉCIES A PLANEJAR
// Sequência: tudo o que tem data e ainda não foi feito, em ordem (atividades,
// prazos das espécies, agenda, empréstimos, manuscritos e matrizes). Arrastar
// pela alça muda a ordem: as tarefas de prazo flexível trocam as datas entre
// si (as seguintes andam junto) e as trancadas não se movem. Bancada: a fila de
// bancada (bancada.js). Espécies a planejar: as em andamento com alguma
// etapa ainda sem prazo ou sem as tabelas abertas.
// [v2.8] arquivo novo (a aba Tarefas entrou no lugar da aba Contagem, que
//        virou uma subaba da Agenda)
// [v2.9] sem "soltar em cima" (mesmo dia); repetições da agenda na sequência,
//        trancadas; tocar no cadeado destranca; espécie em destaque (com o
//        gênero por extenso); três prazos por espécie; Espécies a planejar
// Ordem dos arquivos e histórico de versões: js/versao.js
// =====================================================================

// ===== SEQUÊNCIA =====
const WDS=["dom","seg","ter","qua","qui","sex","sáb"],MESL=["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
const LOCK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10.5" width="14" height="10" rx="2.2"/><path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 7 0v2.7"/></svg>';
// ordem dentro do mesmo dia (sqo, guardada no próprio item ao arrastar; sem ela, fica no fim do dia)
const sqO=x=>x.o&&x.o.sqo||999;
const sqCmp=(a,b)=>a.d.localeCompare(b.d)||sqO(a)-sqO(b)||(a.fx?1:0)-(b.fx?1:0)||a.t.localeCompare(b.t,"pt");
// fim da próxima semana (sábado): até aí as repetições aparecem em todas as datas
const sqLim=()=>{const td=today();return addD(td,13-new Date(td+"T12:00:00").getDay())};
// itens: id · d data · t título · w linha de baixo (html) · sp espécie em destaque (html) · fx prazo flexível · col cor
//        o objeto que guarda a data · k campo da data · rec = repetição (sempre trancada) · op abrir
function seqItems(){const L=[],td=today(),lim=sqLim();
 // [v2.9] atividade de espécie: a espécie (gênero por extenso) em destaque e a atividade embaixo
 allT().forEach(x=>{const t=x.t;if(t.d&&t.s!==STAT[2])L.push(Object.assign({id:"t"+t.id,d:t.d,t:t.t,w:where(x),fx:!!t.fx,col:t.p?pc(t.p)||"blue":"blue",o:t,k:"d",xi:t.xi,op:()=>editTask(x.o||x.s||x.g,t)},x.s?{sp:spH(x.g,x.s,1),w:esc(t.t)+" · "+esc(x.f.n)}:{}))});
 // [v2.9] os três prazos de cada espécie (habitus, dissecção e lâminas, ilustração e fotos), enquanto falta algo na etapa
 S.f.forEach(f=>f.g.forEach(g=>g.spp.forEach(s=>{if(spStt(g,s)===DAD)return;STG.forEach(k=>{const z=s.pz[k];if(z.d&&stOn(s,k)&&stPend(s,k))L.push({id:"p"+k+s.id,d:z.d,t:stName(s,k),sp:spH(g,s,1),w:esc(stName(s,k))+" · "+esc(f.n),fx:!!z.fx,col:"orange",o:z,k:"d",op:()=>prazoSp(f,g,s)})})})));
 S.ag.forEach(e=>{if(e.d&&!(e.rp&&e.rp.f)&&!e.gk&&e.s!==STAT[2])L.push({id:"a"+e.id,d:e.d,t:e.t,w:"Agenda"+(e.h?" · "+esc(e.h):""),fx:!!e.fx,col:e.col||"blue",o:e,k:"d",xi:e.xi,op:()=>eagO(e,"")})});
 // [v2.9] repetições da agenda: todas as datas até o fim da próxima semana (se não houver nenhuma, só a próxima), trancadas
 S.ag.forEach(e=>{if(!(e.rp&&e.rp.f&&e.d)||e.gk)return;let D=occ(e,td,lim).filter(d=>!e.dd.includes(d));if(!D.length){const n=nextOcc(e);if(n)D=[n]}
  D.forEach(oc=>L.push({id:"r"+e.id+"_"+oc,d:oc,t:e.t,w:"Agenda · repete "+esc(rptL(e.rp))+(e.h?" · "+esc(e.h):""),fx:false,rec:1,col:e.col||"blue",o:e,k:"d",xi:e.xi,ag:e,oc,op:()=>eagO(e,oc)}))});
 S.emp.forEach(e=>{if(e.st!==EST[2]&&e.dd)L.push({id:"e"+e.id,d:e.dd,t:"Devolver empréstimo — "+empNome(e),w:"Empréstimo"+(e.cur?" · "+esc(e.cur):""),fx:false,col:"yellow",o:e,k:"dd",xi:1,emp:1,op:()=>openEmp(e.id)})});
 S.ms.forEach(m=>{if(m.st<1&&m.pz)L.push({id:"m"+m.id,d:m.pz,t:"Prazo do manuscrito — "+m.t,w:"Manuscrito"+(m.rv?" · "+esc(m.rv):""),fx:!!m.fx,col:"blue",o:m,k:"pz",op:()=>openMs(m.id)})});
 S.mx.forEach(m=>{const p=mxPct(m),mol=mxMol(m);if(m.pz&&p<100)L.push({id:"x"+m.id,d:m.pz,t:"Matriz «"+m.n+"»",w:(mol?"Matriz molecular":"Matriz de caracteres")+" · "+p+"% "+(mol?"pronta":"codificada"),fx:!!m.fx,col:"blue",o:m,k:"pz",op:()=>openMx(m.id)})});
 return L.sort(sqCmp)}
// tarefas sem data da Agenda: arrastadas para a sequência, ganham uma data (e prazo flexível)
const seqNd=()=>S.ag.filter(e=>!e.d&&!e.gk&&e.s!==STAT[2]).map(e=>({id:"a"+e.id,d:"",t:e.t,w:"Agenda · tarefa sem data",fx:true,col:e.col||"blue",o:e,k:"d",xi:e.xi,nd:1,op:()=>eagO(e,"")}));
// [v2.9] tocar num prazo de espécie na sequência: os três prazos dela (data, ✕ e flexível) e "Abrir a espécie"
function prazoSp(f,g,s){form("Prazos — "+spH(g,s,1),pzF(null,s).concat([{k:"pzn",t:"note",l:"<b>↔ flexível</b>: a data pode mudar quando você reorganizar a sequência. O ✕ apaga o prazo."}]),pzVals(s,{}),
 v=>{pzSave(s,v);done()},null,"",[{l:"Abrir a espécie",f:()=>{closeM();A.og({dataset:{i:f.id+"|"+g.id+"|"+s.id}})}}])}
// grupo de cada data: atrasadas, esta semana, próxima semana e depois por mês (semana de domingo a sábado, como no calendário)
function sqGrp(d){const td=today(),ws=addD(td,-new Date(td+"T12:00:00").getDay()),f5=x=>fmt(x).slice(0,5);
 if(d<td)return["Atrasadas",""];
 if(d<=addD(ws,6))return["Esta semana",f5(ws)+" a "+f5(addD(ws,6))];
 if(d<=addD(ws,13))return["Próxima semana",f5(addD(ws,7))+" a "+f5(addD(ws,13))];
 const y=d.slice(0,4);return[MESL[+d.slice(5,7)-1]+(y!==td.slice(0,4)?" de "+y:""),""]}
// linha: caixa da data (tracejada = flexível) · espécie ou título em destaque e a linha de baixo · "era 04/12" quando a
// data mudou ao arrastar · alça (flexível) ou cadeado (trancada: tocar destranca)
// sd = mesmo dia da linha de cima
function sqRow(x,prev){const dt=new Date((x.d||today())+"T12:00:00"),was=V.sqc?V.sqc[x.id]:undefined,ch=was!==undefined&&was!==x.d,sd=prev&&prev.d===x.d;
 return`<div class="sqr ${x.fx?"fx":"fix"}${x.rec?" rec":""}${x.sp?" spr":""}${sd?" sd":""}${ch?" chg":""}${x.d&&x.d<today()?" late":""}${x.nd?" nd":""}" style="--c:var(--${x.col})" data-a="sqo" data-i="${x.id}">`
 +`<div class="sqd">${x.d?`<b>${dt.getDate()}</b><small>${WDS[dt.getDay()]}</small>`:"<b>–</b>"}</div>`
 +`<div class="g1"><b>${x.xi?'<span class="xib">‼</span> ':""}${x.sp||esc(x.t)}</b><small>${x.rec?'<span class="rep">↻</span> ':""}${x.w}</small>${ch?`<small class="was">${was?"era "+fmt(was).slice(0,5):"era sem data"}</small>`:""}</div>`
 +(x.fx?`<span class="sqh" data-a="nop" aria-label="Arrastar para mudar a ordem">${GRIP}</span>`:`<button class="sqk" data-a="sqk" data-i="${x.id}" title="${x.emp?"Data fixa (devolução)":"Trancada: toque para destrancar"}" aria-label="${x.emp?"Data fixa":"Destrancar"}">${LOCK}</button>`)+`</div>`}
function vSeq(){const L=seqItems(),N=seqNd(),np=planList().length;let last="",prev=null;
 let h=`<p class="note sqn">Arraste <span class="gi">${GRIP}</span> para mudar a ordem: as tarefas de <b>prazo flexível</b> trocam as datas entre si e as seguintes andam junto. As <b>trancadas</b> <span class="gi">${LOCK}</span> ficam onde estão; toque no cadeado para destrancar.</p>`;
 if(np)h+=`<button class="sqpl" data-a="tab" data-i="n"><span>⚑</span>${pl(np,"espécie em andamento","espécies em andamento")} a planejar<b>›</b></button>`;   // [v2.9]
 if(!L.length&&!N.length)return h+`<div class="empty">Nada com data por enquanto. Atividades com prazo, prazos das espécies, das matrizes e dos manuscritos, empréstimos e a agenda aparecem aqui, em ordem.</div>`;
 L.forEach(x=>{const[g,r]=sqGrp(x.d);if(g!==last){h+=(last?"</div>":"")+`<div class="sqg">${g}${r?`<small>${r}</small>`:""}</div><div class="card sqc">`;last=g;prev=null}h+=sqRow(x,prev);prev=x});
 if(last)h+="</div>";
 if(N.length)h+=`<div class="sqg">Sem data<small>arraste para a sequência para dar uma data</small></div><div class="card sqc">`+N.map(x=>sqRow(x)).join("")+`</div>`;
 return h+`<p class="note">Toque numa tarefa para abrir. O prazo flexível se marca na janela da atividade, nos prazos da espécie, na matriz, no manuscrito e na atividade da agenda. As tarefas que se repetem <span class="rep">↻</span> aparecem até o fim da próxima semana (ou só na próxima data) e ficam trancadas. Eventos trazidos do Google ficam só na Agenda.</p>`}
// a aba: subabas Sequência e Bancada (a fila de bancada)
function vTar(){const k=V.tq==="b"?"b":"s",n=seqItems().length,nb=FQ.reduce((a,[q])=>a+filaN(q,""),0);
 return`<div class="seg sub"><button class="${k==="s"?"on":""}" data-a="tqs" data-i="s">Sequência (${n})</button><button class="${k==="b"?"on":""}" data-a="tqs" data-i="b">Bancada (${nb})</button></div>`+(k==="b"?vFila():vSeq())}

// ===== MUDAR A ORDEM =====
// before = id da tarefa que fica logo depois (null = no fim)
// Regras [v2.9]: soltar sempre põe a tarefa ENTRE duas (acabou o "soltar em cima" = mesmo dia).
// · As datas flexíveis em dia são redistribuídas na nova ordem: cada uma fica com a data de quem estava naquela
//   posição. Se essa data já era dividida com outra tarefa, as duas ficam no mesmo dia (a substituição pode juntar).
// · As trancadas não mudam.
// · A arrastada que estava atrasada ou sem data, ou que ficaria fora de ordem em relação a uma trancada vizinha, vai
//   para o dia livre mais perto da posição escolhida, entre as vizinhas (as repetições não ocupam o dia). Sem dia livre
//   entre elas, fica no dia da vizinha. As atrasadas não entram na troca de datas (senão uma tarefa em dia ficaria
//   atrasada).
function seqApply(id,before){const L=seqItems(),x=L.find(y=>y.id===id)||seqNd().find(y=>y.id===id);if(!x||!x.fx)return render();
 const O=L.filter(y=>y!==x);let j=before?O.findIndex(y=>y.id===before):-1;if(j<0)j=O.length;
 O.splice(j,0,x);
 const N={},P=O[j-1],Q=O[j+1],td=today(),fl=y=>y.fx&&y.d>=td,late=y=>!!(y&&y.d&&y.d<td);   // fl: entra na troca de datas
 if(late(Q)&&!late(x)){toast("Entre as atrasadas só ficam tarefas atrasadas");return render()}
 const busy=new Set(O.filter(y=>y!==x&&!y.rec&&y.d).map(y=>y.d));
 // dia livre entre as vizinhas: dr = 1 procura logo depois da de cima; dr = -1 logo antes da de baixo
 let jt=0;const free=dr=>{const a=P&&P.d>=td?P.d:addD(td,-1),b=Q&&Q.d?Q.d:"9999-12-31";
  if(dr>0){for(let d=addD(a,1),i=0;d<b&&i<400;d=addD(d,1),i++)if(!busy.has(d))return d}
  else{for(let d=addD(b,-1),i=0;d>a&&i<400;d=addD(d,-1),i++)if(!busy.has(d))return d}
  jt=1;return dr<0&&Q?Q.d:P&&P.d>=td?P.d:Q?Q.d:td};   // sem dia livre: o dia da vizinha
 if(late(x)&&late(Q))N[x.id]=P?P.d:Q.d;   // só mudou de lugar entre as atrasadas
 else if(!fl(x))N[x.id]=free(1);
 else{const F=O.filter(fl),sl=F.map(y=>y.d).sort();F.forEach((y,k)=>{N[y.id]=sl[k]});
  const nx=N[x.id],up=P&&!fl(P)&&nx<P.d,dw=Q&&!fl(Q)&&nx>Q.d;
  if(up||dw){Object.keys(N).forEach(k=>{delete N[k]});N[x.id]=free(dw?-1:1)}}
 const C={};O.forEach(y=>{if(N[y.id]!==undefined&&N[y.id]!==y.d)C[y.id]=y.d});
 const n=Object.keys(C).length,same=!x.nd&&O.map(y=>y.id).join()===L.map(y=>y.id).join();
 if(!n&&same)return render();   // soltou no mesmo lugar
 rm(()=>(n?(x.nd?"Agora com data: "+fmt(N[x.id]):pl(n,"data mudou","datas mudaram")):"Ordem do dia mudou")+(jt?" · sem dia livre entre as vizinhas":""),()=>{
  O.forEach((y,k)=>{if(N[y.id]!==undefined)y.o[y.k]=N[y.id];if(!y.rec)y.o.sqo=k+1});if(x.nd)x.o.fx=1;
  V.sqc=V.sqc||{};Object.keys(C).forEach(k=>{if(!(k in V.sqc))V.sqc[k]=C[k]})})}

// ===== ARRASTAR NA SEQUÊNCIA =====
// SQD = arraste em andamento: linha, buraco (onde ela vai cair) e rolagem perto das bordas
// [v2.9] o buraco fica sempre entre duas linhas (não existe mais o "mesmo dia" ao soltar em cima)
let SQD=null;
document.addEventListener("pointerdown",e=>{const h=e.target.closest&&e.target.closest(".sqh");if(!h||SQD)return;
 const row=h.closest(".sqr");if(!row)return;e.preventDefault();
 const r=row.getBoundingClientRect(),ph=document.createElement("div");ph.className="sqph";ph.style.height=r.height+"px";row.parentNode.insertBefore(ph,row);
 Object.assign(row.style,{position:"fixed",left:r.left+"px",top:r.top+"px",width:r.width+"px",zIndex:40});row.classList.add("drg");
 SQD={row,ph,id:row.dataset.i,dy:e.clientY-r.top,y:e.clientY,y0:e.clientY,v:0,pid:e.pointerId,mv:0};
 try{h.setPointerCapture(e.pointerId)}catch(_){}
 SQD.t=setInterval(()=>{if(SQD&&SQD.v){pane.scrollTop+=SQD.v;sqMove()}},16)});
function sqMove(){const d=SQD;if(!d)return;d.row.style.top=(d.y-d.dy)+"px";if(Math.abs(d.y-d.y0)>6)d.mv=1;
 const R=[...document.querySelectorAll("#app .sqr:not(.nd)")].filter(x=>x!==d.row);let bf=null;
 for(const s of R){const b=s.getBoundingClientRect();if(d.y<b.top+b.height/2){bf=s;break}}   // cai antes da primeira linha abaixo do dedo
 if(bf){if(d.ph.nextSibling!==bf)bf.parentNode.insertBefore(d.ph,bf)}
 else if(R.length){const z=R[R.length-1];if(z.nextSibling!==d.ph)z.parentNode.insertBefore(d.ph,z.nextSibling)}
 const a=pane.getBoundingClientRect();d.v=d.y<a.top+70?-9:d.y>a.bottom-70?9:0}
document.addEventListener("pointermove",e=>{if(!SQD||e.pointerId!==SQD.pid)return;SQD.y=e.clientY;sqMove()});
function sqEnd(e){if(!SQD)return;const d=SQD;SQD=null;clearInterval(d.t);
 // a linha que fica logo depois do buraco (sem contar a própria)
 const A2=[...document.querySelectorAll("#app .sqr:not(.nd), #app .sqph")].filter(x=>x!==d.row),k=A2.indexOf(d.ph),nx=k>=0?A2.slice(k+1).find(x=>x.classList.contains("sqr")):null;
 if(!d.mv||(e&&e.type==="pointercancel")||k<0)return render();
 seqApply(d.id,nx?nx.dataset.i:null)}
document.addEventListener("pointerup",sqEnd);document.addEventListener("pointercancel",sqEnd);

// ===== ESPÉCIES A PLANEJAR [v2.9] =====
// espécies "Em andamento" (menos as de prioridade muito baixa) em que ainda falta: tipo de estudo, abrir as tabelas
// (habitus, peças, morfologia externa ou estruturas) ou o prazo de alguma etapa que ainda tem o que fazer
function planMiss(s){const M=[];if(!s.tp||s.tp===TPO[0][0])M.push("tipo de estudo");
 if(secShown(s,"hb")&&!s.hab.length)M.push("imagens de habitus");if(secShown(s,"dp")&&!s.parts.length)M.push("peças");
 if(secShown(s,"me")&&!s.me.length)M.push(s.tp===IMG?"estruturas nas imagens":"morfologia externa");
 const Z=STG.filter(k=>stOn(s,k)&&stPend(s,k)&&!s.pz[k].d).map(k=>stShort(s,k));if(Z.length)M.push("prazo: "+Z.join(", "));return M}
function planList(){const R=[];S.f.forEach(f=>f.g.forEach(g=>g.spp.forEach(s=>{if(spStt(g,s)!==GST[2])return;const p=spPri(g,s);if(p===PRIO[4])return;const M=planMiss(s);if(M.length)R.push({f,g,s,p,M})})));
 return R.sort((a,b)=>pIdx(a.p)-pIdx(b.p)||nz(fullSp(a.g,a.s)).localeCompare(nz(fullSp(b.g,b.s))))}
function vPlan(){const R=planList();
 const h=`<p class="note">Espécies <b>em andamento</b> (menos as de prioridade muito baixa) em que ainda falta definir alguma coisa. Toque para abrir a espécie; a seta volta para esta lista.</p>`;
 if(!R.length)return h+`<div class="empty">Tudo planejado nas espécies em andamento.</div>`;
 return h+`<div class="card pnc">`+R.map(x=>`<div class="pnr" data-a="og" data-i="${x.f.id}|${x.g.id}|${x.s.id}"><div class="g1"><b>${spH(x.g,x.s,1)}</b><small>${esc(x.f.n)}${x.p?"":" · sem prioridade"}</small><div class="pnk"><small>Falta definir:</small>${x.M.map(m=>`<span class="chip pnx">${esc(m)}</span>`).join("")}</div></div>${x.p?`<span class="chip ${pc(x.p)}">${esc(x.p.toLowerCase())}</span>`:""}</div>`).join("")+`</div>`
 +`<p class="note">Entra na lista a espécie sem tipo de estudo, com imagens de habitus, peças ou morfologia externa ainda sem nenhuma linha, ou com alguma etapa por fazer sem prazo (fotografia de habitus, dissecção e lâminas, ilustração e fotos).</p>`}

// ===== AÇÕES DESTA PARTE (botões com data-a="...") =====
Object.assign(A,{
 // subabas Sequência e Bancada
 tqs(el){V.tq=el.dataset.i==="b"?"b":"s";render();$("#app").scrollTop=0},
 // abrir a tarefa tocada (atividade, prazo da espécie, agenda, empréstimo, manuscrito ou matriz)
 sqo(el){const id=el.dataset.i,x=seqItems().concat(seqNd()).find(y=>y.id===id);if(x&&x.op)x.op()},
 // [v2.9] tocar no cadeado: destranca (prazo flexível, com Desfazer); numa repetição, pergunta antes e só aquela data
 //        vira uma tarefa avulsa (a repetição pula esse dia); empréstimo não destranca
 sqk(el){const x=seqItems().find(y=>y.id===el.dataset.i);if(!x)return;
  if(x.emp)return toast("A devolução do empréstimo tem data fixa");
  if(x.rec){const e=x.ag,oc=x.oc,dt=new Date(oc+"T12:00:00");
   return ask("Destrancar esta repetição?","“"+e.t+"” de "+WDS[dt.getDay()]+", "+fmt(oc).slice(0,5)+" vira uma tarefa avulsa, com prazo flexível, que você pode arrastar. A repetição continua igual nas outras datas.","Destrancar",
    ()=>rm("Só "+fmt(oc).slice(0,5)+" ficou avulsa e flexível",()=>{e.ex.push(oc);const c=JSON.parse(JSON.stringify(e));Object.assign(c,{id:uid(),d:oc,rp:null,dd:[],ex:[],fx:1,s:STAT[0],dc:""});delete c.sqo;S.ag.push(c)}))}
  rm("Destrancada: agora dá para arrastar",()=>{x.o.fx=1})},
 // botão +: nova atividade em Atividades gerais (já com prazo flexível marcado)
 addSeq(){const g=S.ge;form("Nova atividade (Atividades gerais)",tForm(0,1,g),{c:catsFor(g)[0],s:STAT[0],av:String(S.cfg.xi),fx:"1"},v=>{if(!v.t)return toast("Informe a atividade");taskNew(g,v);done();if(!v.d)toast("Sem prazo: a atividade fica em Grupos › Atividades gerais")})},
});
