// =====================================================================
// Diário de Pesquisa — tarefas.js: ABA TAREFAS E ESPÉCIES A PLANEJAR
// Sequência: tudo o que tem data e ainda não foi feito, em ordem (atividades,
// prazos das espécies, agenda, empréstimos, manuscritos e matrizes). O botão ↕
// muda a tarefa de lugar por toques: as tarefas de prazo flexível trocam as
// datas entre si (as seguintes andam junto, e as que dividiam um dia continuam
// juntas) e as trancadas não se movem. O cadeado tranca e destranca com um
// toque. Bancada: a fila de bancada (bancada.js). Espécies a planejar: as em
// andamento com alguma etapa ainda sem prazo ou sem as tabelas abertas.
// [v2.8] arquivo novo (a aba Tarefas entrou no lugar da aba Contagem, que
//        virou uma subaba da Agenda)
// [v2.9] sem "soltar em cima" (mesmo dia); repetições da agenda na sequência,
//        trancadas; tocar no cadeado destranca; espécie em destaque (com o
//        gênero por extenso); três prazos por espécie; Espécies a planejar
// [v2.9.3] mudar de lugar por TOQUES (↕, "Colocar aqui" e ▲▼) no lugar de
//        arrastar; dias em BLOCO (tarefas do mesmo dia andam juntas); cadeado
//        tranca e destranca com um toque; repetições até a última tarefa da
//        sequência, com ✕ para excluir uma data
// Ordem dos arquivos e histórico de versões: js/versao.js
// =====================================================================

// ===== SEQUÊNCIA =====
const WDS=["dom","seg","ter","qua","qui","sex","sáb"],MESL=["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
const LOCK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10.5" width="14" height="10" rx="2.2"/><path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 7 0v2.7"/></svg>';
// [v2.9.3] cadeado aberto (prazo flexível: tocar tranca), setas de mudar de lugar e setas de um passo
const LOCKO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10.5" width="14" height="10" rx="2.2"/><path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 6.7-1.4"/></svg>';
const MOVE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v16M8 8l4-4 4 4M8 16l4 4 4-4"/></svg>';
const UPA='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg>';
const DNA='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
// ordem dentro do mesmo dia (sqo, guardada no próprio item ao mudar de lugar; sem ela, fica no fim do dia)
const sqO=x=>x.o&&x.o.sqo||999;
const sqCmp=(a,b)=>a.d.localeCompare(b.d)||sqO(a)-sqO(b)||(a.fx?1:0)-(b.fx?1:0)||a.t.localeCompare(b.t,"pt");
// fim da próxima semana (sábado): até aí as repetições aparecem sempre
const sqLim=()=>{const td=today();return addD(td,13-new Date(td+"T12:00:00").getDay())};
// [v2.9.3] até onde vão as repetições: a data da última tarefa da sequência (no mínimo o fim da próxima semana e no
//         máximo 6 meses a partir de hoje, para uma repetição diária não encher a lista)
const sqHor=L=>{const lo=sqLim(),hi=addD(today(),183),m=L.reduce((a,x)=>x.d>a?x.d:a,"");return m>lo?(m<hi?m:hi):lo};
// itens: id · d data · t título · w linha de baixo (html) · sp espécie em destaque (html) · fx prazo flexível · col cor
//        o objeto que guarda a data · k campo da data · rec = repetição (sempre trancada) · op abrir
function seqItems(){const L=[],td=today();
 // [v2.9] atividade de espécie: a espécie (gênero por extenso) em destaque e a atividade embaixo
 allT().forEach(x=>{const t=x.t;if(t.d&&t.s!==STAT[2])L.push(Object.assign({id:"t"+t.id,d:t.d,t:t.t,w:where(x),fx:!!t.fx,col:t.p?pc(t.p)||"blue":"blue",o:t,k:"d",xi:t.xi,op:()=>editTask(x.o||x.s||x.g,t)},x.s?{sp:spH(x.g,x.s,1),w:esc(t.t)+" · "+esc(x.f.n)}:{}))});
 // [v2.9] os três prazos de cada espécie (habitus, dissecção e lâminas, ilustração e fotos), enquanto falta algo na etapa
 S.f.forEach(f=>f.g.forEach(g=>g.spp.forEach(s=>{if(spStt(g,s)===DAD)return;STG.forEach(k=>{const z=s.pz[k];if(z.d&&stOn(s,k)&&stPend(s,k))L.push({id:"p"+k+s.id,d:z.d,t:stName(s,k),sp:spH(g,s,1),w:esc(stName(s,k))+" · "+esc(f.n),fx:!!z.fx,col:"orange",o:z,k:"d",op:()=>prazoSp(f,g,s)})})})));
 S.ag.forEach(e=>{if(e.d&&!(e.rp&&e.rp.f)&&!e.gk&&e.s!==STAT[2])L.push({id:"a"+e.id,d:e.d,t:e.t,w:"Agenda"+(e.h?" · "+esc(e.h):""),fx:!!e.fx,col:e.col||"blue",o:e,k:"d",xi:e.xi,op:()=>eagO(e,"")})});
 S.emp.forEach(e=>{if(e.st!==EST[2]&&e.dd)L.push({id:"e"+e.id,d:e.dd,t:"Devolver empréstimo — "+empNome(e),w:"Empréstimo"+(e.cur?" · "+esc(e.cur):""),fx:false,col:"yellow",o:e,k:"dd",xi:1,emp:1,op:()=>openEmp(e.id)})});
 S.ms.forEach(m=>{if(m.st<1&&m.pz)L.push({id:"m"+m.id,d:m.pz,t:"Prazo do manuscrito — "+m.t,w:"Manuscrito"+(m.rv?" · "+esc(m.rv):""),fx:!!m.fx,col:"blue",o:m,k:"pz",op:()=>openMs(m.id)})});
 S.mx.forEach(m=>{const p=mxPct(m),mol=mxMol(m);if(m.pz&&p<100)L.push({id:"x"+m.id,d:m.pz,t:"Matriz «"+m.n+"»",w:(mol?"Matriz molecular":"Matriz de caracteres")+" · "+p+"% "+(mol?"pronta":"codificada"),fx:!!m.fx,col:"blue",o:m,k:"pz",op:()=>openMx(m.id)})});
 // [v2.9] repetições da agenda, trancadas · [v2.9.3] todas as datas até a última tarefa da sequência (sqHor); se não
 //        houver nenhuma nesse intervalo, só a próxima. O ✕ da linha exclui só aquela data (vai para os dias pulados)
 const lim=sqHor(L);
 S.ag.forEach(e=>{if(!(e.rp&&e.rp.f&&e.d)||e.gk)return;let D=occ(e,td,lim).filter(d=>!e.dd.includes(d));if(!D.length){const n=nextOcc(e);if(n)D=[n]}
  D.forEach(oc=>L.push({id:"r"+e.id+"_"+oc,d:oc,t:e.t,w:"Agenda · repete "+esc(rptL(e.rp))+(e.h?" · "+esc(e.h):""),fx:false,rec:1,col:e.col||"blue",o:e,k:"d",xi:e.xi,ag:e,oc,op:()=>eagO(e,oc)}))});
 return L.sort(sqCmp)}
// tarefas sem data da Agenda: colocadas na sequência, ganham uma data (e prazo flexível)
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
const wd5=d=>{const t=new Date(d+"T12:00:00");return WDS[t.getDay()]+" "+fmt(d).slice(0,5)};
// linha: caixa da data (tracejada = flexível) · espécie ou título em destaque e a linha de baixo · "era 04/12" quando a
// data mudou · botões à direita [v2.9.3]:
//   flexível: cadeado aberto (tocar tranca) e ↕ (mudar de lugar) · trancada: cadeado fechado (tocar destranca)
//   repetição: cadeado fechado e ✕ (excluir só esta data) · sem data: só o ↕ · empréstimo: cadeado (data fixa)
//   a que está mudando de lugar: ▲ ▼ (um passo para cima ou para baixo)
// sd = mesmo dia da linha de cima
function sqRow(x,prev){const dt=new Date((x.d||today())+"T12:00:00"),was=V.sqc?V.sqc[x.id]:undefined,ch=was!==undefined&&was!==x.d,sd=prev&&prev.d===x.d,M=V.sqm,mv=M===x.id;
 const k1=`<button class="sqk" data-a="sqk" data-i="${x.id}" title="${x.emp?"Data fixa (devolução)":"Trancada: toque para destrancar"}" aria-label="${x.emp?"Data fixa":"Destrancar"}">${LOCK}</button>`,sp='<span class="sqsp"></span>';
 const bt=mv?(x.nd?sp:`<button class="sqa" data-a="squp" data-i="${x.id}" title="Um passo para cima" aria-label="Subir">${UPA}</button>`)+(x.nd?sp:`<button class="sqa" data-a="sqdn" data-i="${x.id}" title="Um passo para baixo" aria-label="Descer">${DNA}</button>`)
  :M?sp+sp
  :x.rec?k1+`<button class="sqx" data-a="sqx" data-i="${x.id}" title="Excluir só esta data" aria-label="Excluir esta data">✕</button>`
  :x.fx?(x.nd?sp:`<button class="sqk op" data-a="sql" data-i="${x.id}" title="Prazo flexível: toque para trancar" aria-label="Trancar">${LOCKO}</button>`)+`<button class="sqm" data-a="sqm" data-i="${x.id}" title="Mudar de lugar" aria-label="Mudar de lugar">${MOVE}</button>`
  :k1+sp;
 return`<div class="sqr ${x.fx?"fx":"fix"}${x.rec?" rec":""}${x.sp?" spr":""}${sd?" sd":""}${ch?" chg":""}${x.d&&x.d<today()?" late":""}${x.nd?" nd":""}${mv?" mvg":""}" style="--c:var(--${x.col})"${M?"":` data-a="sqo"`} data-i="${x.id}">`
 +`<div class="sqd">${x.d?`<b>${dt.getDate()}</b><small>${WDS[dt.getDay()]}</small>`:"<b>–</b>"}</div>`
 +`<div class="g1"><b>${x.xi?'<span class="xib">‼</span> ':""}${x.sp||esc(x.t)}</b><small>${x.rec?'<span class="rep">↻</span> ':""}${x.w}</small>${ch?`<small class="was">${was?"era "+fmt(was).slice(0,5):"era sem data"}</small>`:""}</div>`
 +`<span class="sqb">${bt}</span></div>`}
// [v2.9.3] "Colocar aqui": a data que a tarefa vai ter e quantas outras mudam
const sqSlot=z=>`<button class="sqs" data-a="sqput" data-i="${z.b}"><span>Colocar aqui</span><small>→ ${wd5(z.d)}${z.o?` · ${pl(z.o,"outra muda","outras mudam")}`:""}</small></button>`;
function vSeq(){const L=seqItems(),N=seqNd(),np=planList().length;let last="",prev=null;
 // [v2.9.3] tarefa mudando de lugar (some se ela não existe mais, por exemplo depois de concluída)
 const mx=V.sqm?L.find(y=>y.id===V.sqm)||N.find(y=>y.id===V.sqm):null;if(V.sqm&&!mx)V.sqm=null;
 const Z={};if(mx)sqSlots(mx,L,N).forEach(z=>{Z[z.i]=z});
 let h=mx?`<div class="sqbar"><div class="g1"><small>Mudando de lugar</small><b>${mx.sp||esc(mx.t)}</b></div><button class="pri" data-a="sqm" data-i="">Pronto</button></div>`
  +`<p class="note sqn">Toque em <b>Colocar aqui</b> onde ela deve ficar${mx.nd?"":", ou use ▲ ▼ para andar um passo de cada vez"}. As tarefas que dividem um dia andam juntas; as trancadas não mudam. Dá para desfazer.</p>`
  :`<p class="note sqn">Toque em <span class="gi">${MOVE}</span> para mudar uma tarefa de lugar: as de <b>prazo flexível</b> <span class="gi">${LOCKO}</span> trocam as datas entre si e as seguintes andam junto (as do mesmo dia continuam juntas). O cadeado tranca <span class="gi">${LOCK}</span> e destranca com um toque.</p>`;
 if(np&&!mx)h+=`<button class="sqpl" data-a="tab" data-i="n"><span>⚑</span>${pl(np,"espécie em andamento","espécies em andamento")} a planejar<b>›</b></button>`;   // [v2.9]
 if(!L.length&&!N.length)return h+`<div class="empty">Nada com data por enquanto. Atividades com prazo, prazos das espécies, das matrizes e dos manuscritos, empréstimos e a agenda aparecem aqui, em ordem.</div>`;
 L.forEach((x,i)=>{const[g,r]=sqGrp(x.d);if(g!==last){h+=(last?"</div>":"")+`<div class="sqg">${g}${r?`<small>${r}</small>`:""}</div><div class="card sqc${mx?" sqmv":""}">`;last=g;prev=null}if(Z[i])h+=sqSlot(Z[i]);h+=sqRow(x,prev);prev=x});
 if(Z[L.length])h+=sqSlot(Z[L.length]);
 if(last)h+="</div>";
 if(N.length)h+=`<div class="sqg">Sem data<small>toque em <span class="gi">${MOVE}</span> para dar uma data</small></div><div class="card sqc${mx?" sqmv":""}">`+N.map(x=>sqRow(x)).join("")+`</div>`;
 return h+(mx?"":`<p class="note">Toque numa tarefa para abrir. O prazo flexível também se marca na janela da atividade, nos prazos da espécie, na matriz, no manuscrito e na atividade da agenda. As tarefas que se repetem <span class="rep">↻</span> aparecem até a última tarefa da sequência (no máximo 6 meses) e ficam trancadas; o ✕ exclui só aquela data. Eventos trazidos do Google ficam só na Agenda.</p>`)}
// a aba: subabas Sequência e Bancada (a fila de bancada)
function vTar(){const k=V.tq==="b"?"b":"s",n=seqItems().length,nb=FQ.reduce((a,[q])=>a+filaN(q,""),0);
 return`<div class="seg sub"><button class="${k==="s"?"on":""}" data-a="tqs" data-i="s">Sequência (${n})</button><button class="${k==="b"?"on":""}" data-a="tqs" data-i="b">Bancada (${nb})</button></div>`+(k==="b"?vFila():vSeq())}

// ===== MUDAR A ORDEM =====
// seqPlan(id, before): calcula as datas novas sem mudar nada (before = id da tarefa que fica logo depois; vazio = no fim)
// Regras:
// · [v2.9.3] DIAS EM BLOCO: as datas das tarefas flexíveis em dia são "casas"; as tarefas que dividem um dia formam um
//   bloco e andam juntas. A tarefa que sobe fica com a data do bloco onde entrou, e cada bloco seguinte passa para a
//   data do bloco de baixo, até a casa que ela deixou (descendo, ao contrário). Se ela dividia o dia com outra, quem
//   ocupa a casa dela passa a dividir esse dia (como antes: a substituição pode juntar).
// · As trancadas não mudam.
// · A tarefa que estava atrasada ou sem data, ou que ficaria fora de ordem em relação a uma trancada vizinha, vai
//   para o dia livre mais perto do lugar escolhido, entre as vizinhas (as repetições não ocupam o dia). Sem dia livre
//   entre elas, fica no dia da vizinha. As atrasadas não entram na troca de datas (senão uma tarefa em dia ficaria
//   atrasada), e uma tarefa em dia não entra no meio das atrasadas.
function seqPlan(id,before,L,ND){L=L||seqItems();const x=L.find(y=>y.id===id)||(ND||seqNd()).find(y=>y.id===id);if(!x||!x.fx)return{err:"Esta tarefa está trancada"};
 const O=L.filter(y=>y!==x);let j=before?O.findIndex(y=>y.id===before):-1;if(j<0)j=O.length;
 O.splice(j,0,x);
 const N={},P=O[j-1],Q=O[j+1],td=today(),fl=y=>y.fx&&!y.nd&&y.d>=td,late=y=>!!(y&&y.d&&y.d<td);   // fl: entra na troca de datas
 if(late(Q)&&!late(x))return{err:"Entre as atrasadas só ficam tarefas atrasadas"};
 const busy=new Set(O.filter(y=>y!==x&&!y.rec&&y.d).map(y=>y.d));
 // dia livre entre as vizinhas: dr = 1 procura logo depois da de cima; dr = -1 logo antes da de baixo
 let jt=0;const free=dr=>{const a=P&&P.d>=td?P.d:addD(td,-1),b=Q&&Q.d?Q.d:"9999-12-31";
  if(dr>0){for(let d=addD(a,1),i=0;d<b&&i<400;d=addD(d,1),i++)if(!busy.has(d))return d}
  else{for(let d=addD(b,-1),i=0;d>a&&i<400;d=addD(d,-1),i++)if(!busy.has(d))return d}
  jt=1;return dr<0&&Q?Q.d:P&&P.d>=td?P.d:Q?Q.d:td};   // sem dia livre: o dia da vizinha
 if(late(x)&&late(Q))N[x.id]=P?P.d:Q.d;   // só mudou de lugar entre as atrasadas
 else if(!fl(x))N[x.id]=free(1);
 else{// [v2.9.3] blocos: D = datas (casas) das flexíveis em dia; m = bloco de onde ela sai; a e b = flexíveis vizinhas no lugar novo
  const F0=L.filter(fl),D=[...new Set(F0.map(y=>y.d))].sort(),bi=y=>D.indexOf(y.d),m=bi(x);
  const F1=O.filter(fl),p=F1.indexOf(x),a=F1[p-1],b=F1[p+1],ka=a?bi(a):-1,kb=b?bi(b):D.length;
  if(a&&b&&a.d===b.d&&a.d!==x.d)N[x.id]=a.d;                                                         // no meio de um bloco: entra nesse dia
  else if(kb<m){N[x.id]=D[kb];F0.forEach(y=>{const k=bi(y);if(y!==x&&k>=kb&&k<m)N[y.id]=D[k+1]})}   // subiu
  else if(ka>m){N[x.id]=D[ka];F0.forEach(y=>{const k=bi(y);if(y!==x&&k>m&&k<=ka)N[y.id]=D[k-1]})}   // desceu
  const nx=N[x.id];if(nx){const up=P&&!fl(P)&&P.d&&nx<P.d,dw=Q&&!fl(Q)&&Q.d&&nx>Q.d;
   if(up||dw){Object.keys(N).forEach(k=>{delete N[k]});N[x.id]=free(dw?-1:1)}}}
 const C={};O.forEach(y=>{if(N[y.id]!==undefined&&N[y.id]!==y.d)C[y.id]=y.d});
 return{x,O,N,C,n:Object.keys(C).length,jt,same:!x.nd&&O.map(y=>y.id).join()===L.map(y=>y.id).join()}}
// [v2.9.3] lugares onde dá para colocar a tarefa x: entre duas linhas de dias diferentes (um dia em bloco não se separa),
//         fora das duas vizinhas dela (não mudaria nada) e só onde alguma data muda (trocar de lugar dentro do mesmo
//         dia, ao lado de uma trancada, não serve para nada e faria o ▲ ▼ "parar" sem mudar a data)
function sqSlots(x,L,ND){const R=[],p=L.indexOf(x);
 for(let i=0;i<=L.length;i++){const a=L[i-1],b=L[i];
  if(p>=0&&(i===p||i===p+1))continue;
  if(a&&b&&a.d===b.d)continue;
  const P=seqPlan(x.id,b?b.id:"",L,ND);if(P.err||!P.n)continue;
  R.push({i,b:b?b.id:"",d:P.N[x.id]||x.d,o:Object.keys(P.C).filter(k=>k!==x.id).length})}
 return R}
// aplica a mudança (com Desfazer); keep = continua mudando de lugar (▲ ▼)
function seqApply(id,before,keep){const Pl=seqPlan(id,before);if(Pl.err){toast(Pl.err);return render()}
 const{x,O,N,C,n,jt,same}=Pl;if(!n&&same)return render();   // mesmo lugar
 if(!keep)V.sqm=null;
 rm(()=>(n?(x.nd?"Agora com data: "+fmt(N[x.id]):pl(n,"data mudou","datas mudaram")):"Ordem do dia mudou")+(jt?" · sem dia livre entre as vizinhas":""),()=>{
  O.forEach((y,k)=>{if(N[y.id]!==undefined)y.o[y.k]=N[y.id];if(!y.rec)y.o.sqo=k+1});if(x.nd)x.o.fx=1;
  V.sqc=V.sqc||{};Object.keys(C).forEach(k=>{if(!(k in V.sqc))V.sqc[k]=C[k]})})}
// [v2.9.3] um passo (▲ ▼): o lugar válido mais perto, acima ou abaixo; a linha continua no mesmo ponto da tela
function sqStep(id,dr){const L=seqItems(),x=L.find(y=>y.id===id);if(!x)return;const p=L.indexOf(x),Z=sqSlots(x,L,seqNd());
 const z=dr<0?Z.filter(z=>z.i<p).pop():Z.find(z=>z.i>p+1);if(!z)return toast(dr<0?"Ela já está no primeiro lugar possível":"Ela já está no último lugar possível");
 const r0=document.querySelector(`#app .sqr[data-i="${id}"]`),t0=r0?r0.getBoundingClientRect().top:0;
 seqApply(id,z.b,1);
 const r1=document.querySelector(`#app .sqr[data-i="${id}"]`);if(r0&&r1)pane.scrollTop+=r1.getBoundingClientRect().top-t0}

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
 tqs(el){V.tq=el.dataset.i==="b"?"b":"s";V.sqm=null;render();$("#app").scrollTop=0},
 // abrir a tarefa tocada (atividade, prazo da espécie, agenda, empréstimo, manuscrito ou matriz)
 sqo(el){const id=el.dataset.i,x=seqItems().concat(seqNd()).find(y=>y.id===id);if(x&&x.op)x.op()},
 // [v2.9.3] ↕ escolhe a tarefa que vai mudar de lugar (tocar de novo, ou em Pronto, termina)
 sqm(el){const id=el.dataset.i;V.sqm=id&&V.sqm!==id?id:null;render()},
 sqput(el){if(V.sqm)seqApply(V.sqm,el.dataset.i)},
 squp(el){sqStep(el.dataset.i,-1)},
 sqdn(el){sqStep(el.dataset.i,1)},
 // [v2.9.3] cadeado aberto: tranca com um toque (com Desfazer)
 sql(el){const x=seqItems().find(y=>y.id===el.dataset.i);if(!x)return;rm("Trancada: a data não muda mais ao reorganizar",()=>{x.o.fx=0})},
 // [v2.9] tocar no cadeado: destranca (prazo flexível, com Desfazer); numa repetição, pergunta antes e só aquela data
 //        vira uma tarefa avulsa (a repetição pula esse dia); empréstimo não destranca
 sqk(el){const x=seqItems().find(y=>y.id===el.dataset.i);if(!x)return;
  if(x.emp)return toast("A devolução do empréstimo tem data fixa");
  if(x.rec){const e=x.ag,oc=x.oc;
   return ask("Destrancar esta repetição?","“"+e.t+"” de "+wd5(oc)+" vira uma tarefa avulsa, com prazo flexível, que você pode mudar de lugar. A repetição continua igual nas outras datas.","Destrancar",
    ()=>rm("Só "+fmt(oc).slice(0,5)+" ficou avulsa e flexível",()=>{e.ex.push(oc);const c=JSON.parse(JSON.stringify(e));Object.assign(c,{id:uid(),d:oc,rp:null,dd:[],ex:[],fx:1,s:STAT[0],dc:""});delete c.sqo;S.ag.push(c)}))}
  rm("Destrancada: agora dá para mudar de lugar",()=>{x.o.fx=1})},
 // [v2.9.3] ✕ numa repetição: exclui só aquela data (a repetição pula esse dia; as outras continuam)
 sqx(el){const x=seqItems().find(y=>y.id===el.dataset.i);if(!x||!x.rec)return;const e=x.ag,oc=x.oc;
  conf("Excluir “"+e.t+"” de "+wd5(oc)+"? Só esta data sai; a repetição continua nas outras.","Excluir esta data",()=>rm("Data excluída da repetição",()=>{e.ex.push(oc)}))},
 // botão +: nova atividade em Atividades gerais (já com prazo flexível marcado)
 addSeq(){const g=S.ge;form("Nova atividade (Atividades gerais)",tForm(0,1,g),{c:catsFor(g)[0],s:STAT[0],av:String(S.cfg.xi),fx:"1"},v=>{if(!v.t)return toast("Informe a atividade");taskNew(g,v);done();if(!v.d)toast("Sem prazo: a atividade fica em Grupos › Atividades gerais")})},
});
