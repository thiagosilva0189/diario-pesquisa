// =====================================================================
// Diário de Pesquisa — tarefas.js: ABA TAREFAS
// Sequência: tudo o que tem data e ainda não foi feito, em ordem (atividades,
// prazos das espécies, agenda, empréstimos, manuscritos e matrizes). Arrastar
// pela alça muda a ordem: as tarefas de prazo flexível trocam as datas entre
// si (as seguintes andam junto) e as de prazo fixo não se movem; soltar em
// cima de outra tarefa = mesmo dia. Bancada: a fila de bancada (bancada.js).
// [v2.8] arquivo novo (a aba Tarefas entrou no lugar da aba Contagem, que
//        virou uma subaba da Agenda)
// Ordem dos arquivos e histórico de versões: js/versao.js
// =====================================================================

// ===== SEQUÊNCIA =====
const WDS=["dom","seg","ter","qua","qui","sex","sáb"],MESL=["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
const LOCK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10.5" width="14" height="10" rx="2.2"/><path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 7 0v2.7"/></svg>';
// ordem dentro do mesmo dia (sqo, guardada no próprio item ao arrastar; sem ela, fica no fim do dia)
const sqO=x=>x.o&&x.o.sqo||999;
const sqCmp=(a,b)=>a.d.localeCompare(b.d)||sqO(a)-sqO(b)||(a.fx?1:0)-(b.fx?1:0)||a.t.localeCompare(b.t,"pt");
// itens: id · d data · t título · w onde (html) · fx prazo flexível · col cor · o objeto · k campo da data · op abrir
function seqItems(){const L=[];
 allT().forEach(x=>{const t=x.t;if(t.d&&t.s!==STAT[2])L.push({id:"t"+t.id,d:t.d,t:t.t,w:where(x),fx:!!t.fx,col:t.p?pc(t.p)||"blue":"blue",o:t,k:"d",xi:t.xi,op:()=>editTask(x.o||x.s||x.g,t)})});
 S.f.forEach(f=>f.g.forEach(g=>g.spp.forEach(s=>{if(s.d&&prepPend(s)&&spStt(g,s)!==DAD)L.push({id:"p"+s.id,d:s.d,t:prepName(s),w:spH(g,s)+" · "+esc(f.n),fx:!!s.dfx,col:"orange",o:s,k:"d",op:()=>prazoSp(f,g,s)})})));
 S.ag.forEach(e=>{if(e.d&&!(e.rp&&e.rp.f)&&!e.gk&&e.s!==STAT[2])L.push({id:"a"+e.id,d:e.d,t:e.t,w:"Agenda"+(e.h?" · "+esc(e.h):""),fx:!!e.fx,col:e.col||"blue",o:e,k:"d",xi:e.xi,op:()=>eagO(e,"")})});
 S.emp.forEach(e=>{if(e.st!==EST[2]&&e.dd)L.push({id:"e"+e.id,d:e.dd,t:"Devolver empréstimo — "+empNome(e),w:"Empréstimo"+(e.cur?" · "+esc(e.cur):""),fx:false,col:"yellow",o:e,k:"dd",xi:1,op:()=>openEmp(e.id)})});
 S.ms.forEach(m=>{if(m.st<1&&m.pz)L.push({id:"m"+m.id,d:m.pz,t:"Prazo do manuscrito — "+m.t,w:"Manuscrito"+(m.rv?" · "+esc(m.rv):""),fx:!!m.fx,col:"blue",o:m,k:"pz",op:()=>openMs(m.id)})});
 S.mx.forEach(m=>{const p=mxPct(m),mol=mxMol(m);if(m.pz&&p<100)L.push({id:"x"+m.id,d:m.pz,t:"Matriz «"+m.n+"»",w:(mol?"Matriz molecular":"Matriz de caracteres")+" · "+p+"% "+(mol?"pronta":"codificada"),fx:!!m.fx,col:"blue",o:m,k:"pz",op:()=>openMx(m.id)})});
 return L.sort(sqCmp)}
// tarefas sem data da Agenda: arrastadas para a sequência, ganham o dia do vizinho (e prazo flexível)
const seqNd=()=>S.ag.filter(e=>!e.d&&!e.gk&&e.s!==STAT[2]).map(e=>({id:"a"+e.id,d:"",t:e.t,w:"Agenda · tarefa sem data",fx:true,col:e.col||"blue",o:e,k:"d",xi:e.xi,nd:1,op:()=>eagO(e,"")}));
// prazo da preparação ou do estudo da espécie (tocar na sequência): data, prazo flexível e "Abrir a espécie"
function prazoSp(f,g,s){form(esc(prepName(s))+" — "+spH(g,s,1),[{k:"d",l:"Prazo",t:"date"},{k:"fx",l:"Prazo flexível (pode mudar quando você reorganizar a sequência)",t:"chk",vis:v=>!!v.d}],{d:s.d,fx:s.dfx?"1":""},
 v=>{s.d=v.d;s.dfx=v.d&&v.fx?1:0;done()},null,"",[{l:"Abrir a espécie",f:()=>{closeM();A.og({dataset:{i:f.id+"|"+g.id+"|"+s.id}})}}])}
// grupo de cada data: atrasadas, esta semana, próxima semana e depois por mês (semana de domingo a sábado, como no calendário)
function sqGrp(d){const td=today(),ws=addD(td,-new Date(td+"T12:00:00").getDay()),f5=x=>fmt(x).slice(0,5);
 if(d<td)return["Atrasadas",""];
 if(d<=addD(ws,6))return["Esta semana",f5(ws)+" a "+f5(addD(ws,6))];
 if(d<=addD(ws,13))return["Próxima semana",f5(addD(ws,7))+" a "+f5(addD(ws,13))];
 const y=d.slice(0,4);return[MESL[+d.slice(5,7)-1]+(y!==td.slice(0,4)?" de "+y:""),""]}
// linha: caixa da data (tracejada = flexível) · título e onde · "era 04/12" quando a data mudou ao arrastar · alça ou cadeado
// sd = mesmo dia da linha de cima
function sqRow(x,prev){const dt=new Date((x.d||today())+"T12:00:00"),was=V.sqc?V.sqc[x.id]:undefined,ch=was!==undefined&&was!==x.d,sd=prev&&prev.d===x.d;
 return`<div class="sqr ${x.fx?"fx":"fix"}${sd?" sd":""}${ch?" chg":""}${x.d&&x.d<today()?" late":""}${x.nd?" nd":""}" style="--c:var(--${x.col})" data-a="sqo" data-i="${x.id}">`
 +`<div class="sqd">${x.d?`<b>${dt.getDate()}</b><small>${WDS[dt.getDay()]}</small>`:"<b>–</b>"}</div>`
 +`<div class="g1"><b>${x.xi?'<span class="xib">‼</span> ':""}${esc(x.t)}</b><small>${x.w}</small>${ch?`<small class="was">${was?"era "+fmt(was).slice(0,5):"era sem data"}</small>`:""}</div>`
 +(x.fx?`<span class="sqh" data-a="nop" aria-label="Arrastar para mudar a ordem">${GRIP}</span>`:`<span class="sqk" title="Prazo fixo: não muda ao arrastar as outras">${LOCK}</span>`)+`</div>`}
function vSeq(){const L=seqItems(),N=seqNd();let last="",prev=null;
 let h=`<p class="note sqn">Arraste <span class="gi">${GRIP}</span> para mudar a ordem: as tarefas de <b>prazo flexível</b> trocam as datas entre si e as seguintes andam junto; soltar <b>em cima</b> de outra tarefa põe as duas no mesmo dia. As de <b>prazo fixo</b> <span class="gi">${LOCK}</span> ficam onde estão.</p>`;
 if(!L.length&&!N.length)return h+`<div class="empty">Nada com data por enquanto. Atividades com prazo, prazos das espécies, das matrizes e dos manuscritos, empréstimos e a agenda aparecem aqui, em ordem.</div>`;
 L.forEach(x=>{const[g,r]=sqGrp(x.d);if(g!==last){h+=(last?"</div>":"")+`<div class="sqg">${g}${r?`<small>${r}</small>`:""}</div><div class="card sqc">`;last=g;prev=null}h+=sqRow(x,prev);prev=x});
 if(last)h+="</div>";
 if(N.length)h+=`<div class="sqg">Sem data<small>arraste para a sequência para dar uma data</small></div><div class="card sqc">`+N.map(x=>sqRow(x)).join("")+`</div>`;
 return h+`<p class="note">Toque numa tarefa para abrir. O prazo flexível se marca na janela da atividade, no prazo da espécie (Editar espécie), na matriz, no manuscrito e na atividade da agenda. Tarefas que se repetem e eventos trazidos do Google ficam só na Agenda.</p>`}
// a aba: subabas Sequência e Bancada (a fila de bancada)
function vTar(){const k=V.tq==="b"?"b":"s",n=seqItems().length,nb=FQ.reduce((a,[q])=>a+filaN(q,""),0);
 return`<div class="seg sub"><button class="${k==="s"?"on":""}" data-a="tqs" data-i="s">Sequência (${n})</button><button class="${k==="b"?"on":""}" data-a="tqs" data-i="b">Bancada (${nb})</button></div>`+(k==="b"?vFila():vSeq())}

// ===== MUDAR A ORDEM =====
// to.join = id da tarefa com quem fica no mesmo dia · to.before = id da tarefa que fica logo depois (null = no fim)
// Regras: as datas flexíveis (com repetição: duas no mesmo dia continuam no mesmo dia) são redistribuídas na nova ordem
// e as fixas não mudam. A tarefa arrastada fica onde foi solta: se a data dela passaria por cima de uma tarefa fixa
// vizinha, ela fica no dia dessa fixa (e as outras não mudam). Mesmo dia, tarefa sem data e tarefa atrasada: só ela
// muda (ganha o dia do vizinho). As atrasadas não entram na troca de datas (senão uma tarefa em dia ficaria atrasada).
function seqApply(id,to){const L=seqItems(),x=L.find(y=>y.id===id)||seqNd().find(y=>y.id===id);if(!x||!x.fx)return render();
 const O=L.filter(y=>y!==x);let j;
 if(to.join){j=O.findIndex(y=>y.id===to.join)+1;if(!j)return render()}
 else{j=to.before?O.findIndex(y=>y.id===to.before):-1;if(j<0)j=O.length}
 O.splice(j,0,x);
 const N={},P=O[j-1],Q=O[j+1],td=today(),fl=y=>y.fx&&y.d>=td;   // fl: entra na troca de datas
 if(to.join)N[x.id]=P.d;
 else if(!fl(x))N[x.id]=P?P.d:Q?Q.d:td;
 else{const F=O.filter(fl),sl=F.map(y=>y.d).sort();F.forEach((y,k)=>{N[y.id]=sl[k]});
  const nx=N[x.id],up=P&&!fl(P)&&nx<P.d,dw=Q&&!fl(Q)&&nx>Q.d;
  if(up||dw){Object.keys(N).forEach(k=>{delete N[k]});N[x.id]=up?P.d:Q.d}}
 const C={};O.forEach(y=>{if(N[y.id]!==undefined&&N[y.id]!==y.d)C[y.id]=y.d});
 const n=Object.keys(C).length,same=!x.nd&&O.map(y=>y.id).join()===L.map(y=>y.id).join();
 if(!n&&same)return render();   // soltou no mesmo lugar
 rm(n?(x.nd?"Agora com data: "+fmt(N[x.id]):pl(n,"data mudou","datas mudaram")):"Ordem do dia mudou",()=>{
  O.forEach((y,k)=>{if(N[y.id]!==undefined)y.o[y.k]=N[y.id];y.o.sqo=k+1});if(x.nd)x.o.fx=1;
  V.sqc=V.sqc||{};Object.keys(C).forEach(k=>{if(!(k in V.sqc))V.sqc[k]=C[k]})})}

// ===== ARRASTAR NA SEQUÊNCIA =====
// SQD = arraste em andamento: linha, buraco (onde ela vai cair), alvo do "mesmo dia" (jn) e rolagem perto das bordas
let SQD=null;
document.addEventListener("pointerdown",e=>{const h=e.target.closest&&e.target.closest(".sqh");if(!h||SQD)return;
 const row=h.closest(".sqr");if(!row)return;e.preventDefault();
 const r=row.getBoundingClientRect(),ph=document.createElement("div");ph.className="sqph";ph.style.height=r.height+"px";row.parentNode.insertBefore(ph,row);
 Object.assign(row.style,{position:"fixed",left:r.left+"px",top:r.top+"px",width:r.width+"px",zIndex:40});row.classList.add("drg");
 SQD={row,ph,id:row.dataset.i,dy:e.clientY-r.top,y:e.clientY,y0:e.clientY,v:0,pid:e.pointerId,jn:null,mv:0};
 try{h.setPointerCapture(e.pointerId)}catch(_){}
 SQD.t=setInterval(()=>{if(SQD&&SQD.v){pane.scrollTop+=SQD.v;sqMove()}},16)});
function sqMove(){const d=SQD;if(!d)return;d.row.style.top=(d.y-d.dy)+"px";if(Math.abs(d.y-d.y0)>6)d.mv=1;
 const R=[...document.querySelectorAll("#app .sqr:not(.nd)")].filter(x=>x!==d.row);let jn=null,bf=null;
 for(const s of R){const b=s.getBoundingClientRect(),m=b.height*.28;
  if(d.y>=b.top+m&&d.y<=b.bottom-m){jn=s;break}          // no meio da linha: mesmo dia
  if(!bf&&d.y<b.top+b.height/2)bf=s}                      // senão: cai antes da primeira linha abaixo do dedo
 document.querySelectorAll("#app .sqr.jn").forEach(x=>{if(x!==jn)x.classList.remove("jn")});
 d.jn=jn?jn.dataset.i:null;
 if(jn)jn.classList.add("jn");
 else if(bf){if(d.ph.nextSibling!==bf)bf.parentNode.insertBefore(d.ph,bf)}
 else if(R.length){const z=R[R.length-1];if(z.nextSibling!==d.ph)z.parentNode.insertBefore(d.ph,z.nextSibling)}
 d.ph.classList.toggle("off",!!jn);
 const a=pane.getBoundingClientRect();d.v=d.y<a.top+70?-9:d.y>a.bottom-70?9:0}
document.addEventListener("pointermove",e=>{if(!SQD||e.pointerId!==SQD.pid)return;SQD.y=e.clientY;sqMove()});
function sqEnd(e){if(!SQD)return;const d=SQD;SQD=null;clearInterval(d.t);
 // a linha que fica logo depois do buraco (sem contar a própria)
 const A2=[...document.querySelectorAll("#app .sqr:not(.nd), #app .sqph")].filter(x=>x!==d.row),k=A2.indexOf(d.ph),nx=k>=0?A2.slice(k+1).find(x=>x.classList.contains("sqr")):null;
 if(!d.mv||(e&&e.type==="pointercancel")||(!d.jn&&k<0))return render();
 if(d.jn)seqApply(d.id,{join:d.jn});else seqApply(d.id,{before:nx?nx.dataset.i:null})}
document.addEventListener("pointerup",sqEnd);document.addEventListener("pointercancel",sqEnd);

// ===== AÇÕES DESTA PARTE (botões com data-a="...") =====
Object.assign(A,{
 // subabas Sequência e Bancada
 tqs(el){V.tq=el.dataset.i==="b"?"b":"s";render();$("#app").scrollTop=0},
 // abrir a tarefa tocada (atividade, prazo da espécie, agenda, empréstimo, manuscrito ou matriz)
 sqo(el){const id=el.dataset.i,x=seqItems().concat(seqNd()).find(y=>y.id===id);if(x&&x.op)x.op()},
 // botão +: nova atividade em Atividades gerais (já com prazo flexível marcado)
 addSeq(){const g=S.ge;form("Nova atividade (Atividades gerais)",tForm(0,1,g),{c:catsFor(g)[0],s:STAT[0],av:String(S.cfg.xi),fx:"1"},v=>{if(!v.t)return toast("Informe a atividade");taskNew(g,v);done();if(!v.d)toast("Sem prazo: a atividade fica em Grupos › Atividades gerais")})},
});
