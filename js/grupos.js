// =====================================================================
// Diário de Pesquisa — grupos.js: ABA GRUPOS
// Lista de famílias com busca, subgrupos (subfamília, tribo...) em lista ou em
// tela própria, tela do gênero com suas espécies e "Atividades gerais".
// Ordem dos arquivos e histórico de versões: js/versao.js
// =====================================================================

// ===== GÊNERO: formulário e tela (com a lista de espécies) =====
// [v1.0] campos do gênero (nome, situação, prioridade, nº de espécies, notas) · [v1.3] agrupamento · [v2.1] autor, ano e agrupamento aninhado
// [v2.3] caixinha "gênero sem nome" e tipo de estudo das espécies
// [v2.7] prioridade em 5 níveis (pílulas coloridas); sem o tipo de estudo (agora só nas espécies);
//        "Apenas dados" esconde a prioridade
// [v2.9.3] seções do gênero e das espécies dele (ligar as desligadas nas Configurações, ou esconder algumas)
const gSecVals=(g,o)=>{SECS.forEach(([k])=>{o["s_"+k]=(g?secG(g,k):secCfg(k))?"1":""});return o};
const gSecSave=(g,v)=>{g.hid=g.hid||{};g.son=g.son||{};SECS.forEach(([k])=>{if(!(("s_"+k) in v))return;const on=!!v["s_"+k],u=secCfg(k);delete g.hid[k];delete g.son[k];if(on&&!u)g.son[k]=1;if(!on&&u)g.hid[k]=1})};
const gForm=f=>[{k:"n",l:"Nome do gênero"},{k:"un",l:"Gênero ainda sem nome (gen. nov., gênero A): o nome não fica em itálico",t:"chk"},{k:"au",l:"Autor (opcional)"},{k:"an",l:"Ano (opcional)"}].concat(f.grp.length?[{k:"gr",l:"Agrupamento (opcional)",t:"sel",o:["(nenhum)"].concat(grAll(f).map(x=>grPath(f,x)))}]:[],[{k:"st",l:"Situação",t:"sel",o:GST},{k:"p",l:"Prioridade",t:"pick",o:PRIO.map((x,i)=>[x,x,PCOL[i]]),vis:v=>v.st!==DAD},{k:"dn",t:"note",l:"<b>Apenas dados:</b> o gênero fica só como registro (lista de espécies, nomes, distribuição, notas). Não tem prioridade nem progresso e não entra na fila de bancada, no ritmo nem nos prazos.",vis:v=>v.st===DAD},{k:"sp",l:"Nº de espécies (aprox.)"},{k:"dist",l:"Distribuição do gênero (áreas separadas por ; — opcional)",t:"area"},{k:"dsp",l:"Somar também a distribuição das espécies",t:"chk"},
 {k:"secs",l:"Seções do gênero e das espécies dele",t:"cks",o:secCks(secCfg,()=>"nas Configurações"),x:"As desligadas nas Configurações aparecem aqui para você ligar só neste gênero. Valem para o gênero (atos, checklist e distribuição) e para todas as espécies dele; cada espécie ainda pode mudar as suas em Editar espécie."},   // [v2.9.3]
 {k:"nt",l:"Notas",t:"area"}]);   // [v2.4] distribuição
// [v1.0] tela do gênero · [v1.2] lista de espécies · [v1.6] espécies em abas + Abrir/Fechar todas
// [v1.8] botões + Espécie / Editar gênero antes da lista · [v1.10] "Gênero" automático e espécie abreviada
// [v2.1] autor e ano, chip do agrupamento, botão Ordenar e diário de notas
// [v2.3] chip do tipo de estudo do gênero; espécie sem nome fora do itálico (spH) · [v2.4] distribuição do gênero
// [v2.5] atos nomenclaturais do gênero e checklist do gênero novo (seções retráteis antes das espécies)
// [v2.7] "Apenas dados" (sem prioridade nem progresso), manuscritos associados (📄) e resumo das espécies
//        por tipo de estudo e por situação (só aparece com o gênero aberto)
function gResumo(g){if(!g.spp.length)return"";
 const T={},Z={};g.spp.forEach(s=>{const st=spStt(g,s);Z[st]=(Z[st]||0)+1;if(st!==DAD){const t=s.tp&&s.tp!==TPO[0][0]?s.tp:"";T[t]=(T[t]||0)+1}});
 const tk=Object.keys(T).sort((a,b)=>(a===""?9:TPO.findIndex(x=>x[0]===a))-(b===""?9:TPO.findIndex(x=>x[0]===b)));
 let h=tk.length?`<div class="tps"><small>Tipo de estudo das espécies</small>${tk.map(t=>`<span class="chip ${t?"blue":"gray"}">${esc(t?tpChip(t):"Não definido")} · ${T[t]}</span>`).join("")}</div>`:"";
 return h+`<div class="tps"><small>Situação das espécies</small>${GST.filter(st=>Z[st]).map(st=>`<span class="chip ${gc(st)}">${esc(st)} · ${Z[st]}</span>`).join("")}</div>`}
// [v2.9.1] DISTRIBUIÇÃO DO GÊNERO numa seção retrátil: a do próprio gênero e, se marcado, a das espécies
function gdH(g){const L=gDist(g),n=uniqA([].concat(...g.spp.map(s=>areas(s.dist)))).length;
 return(L.length?`<div>${distChips(L)}</div>`:`<p class="note">Ainda não informada.</p>`)+(g.dsp&&n?`<p class="note">Inclui ${pl(n,"área informada nas espécies","áreas informadas nas espécies")}.</p>`:"")+`<div class="tools"><button class="sec" data-a="edgd">${L.length?"Editar distribuição":"+ Informar distribuição"}</button></div>`}
// [v2.8] linha "Espécie-tipo" no alto do gênero
const tspH=g=>{const t=g.spp.find(s=>s.tsp);return t?`<div class="gdist gtsp"><small>Espécie-tipo</small><span>${spH(g,t,1)}${authH(t)}</span></div>`:""};
// [v2.8] o que falta no gênero para ficar Concluído: atividades do gênero e pendências das espécies (as "Apenas dados"
//        ficam de fora; as que seguem o gênero passariam a Concluído junto com ele)
function pendGen(g){const R=[],T=g.tasks.filter(t=>t.s!==STAT[2]).map(t=>"“"+t.t+"”");
 if(T.length)R.push(pl(T.length,"atividade do gênero em aberto","atividades do gênero em aberto")+": "+T.join("; "));
 const L=g.spp.filter(s=>(s.st||GST[4])!==DAD&&pendSp(s).length).map(s=>abbr(g,s.n));
 if(L.length)R.push(pl(L.length,"espécie com pendências","espécies com pendências")+": "+L.join(", ")+" (abra cada uma para ver o que falta, ou mude para Apenas dados)");
 return R}
function vGen(){
 const F=fam(V.f),g=gen(V.f,V.g);if(!g){V.g=null;return vGroups()}
 const x=grById(F,g.gr),dd=g.st===DAD;
 let h=`<h2>${gl(g)}${authH(g)}</h2><div>${x?`<span class="chip">${esc(grl(x))}</span>`:""}<span class="chip ${gc(g.st)}">${esc(g.st)}</span>${!dd&&g.p?`<span class="chip ${pc(g.p)}">Prioridade ${esc(g.p.toLowerCase())}</span>`:""}${atChips(g)}${msChips(g)}${g.sp?`<span class="chip">${esc(g.sp)} spp. (estimado)</span>`:""}</div>${tspH(g)}${g.nt?`<p class="note">${esc(g.nt)}</p>`:""}${dd?"":prog(g)+fcLineG(g)}${gResumo(g)}`;   // [v2.6] previsão de término da bancada
 h+=`<div class="tools"><button class="sec" data-a="addSp">+ Espécie</button><button class="sec" data-a="editGen">Editar gênero</button></div>`;
 h+=accH(g,"at","Atos nomenclaturais do gênero",atSum(g),()=>atH(g))+(atHas(g,"gnn")?accH(g,"nv","Checklist do gênero novo",nvSum(g),()=>nvH(g)):"");   // [v2.5]
 h+=accH(g,"di","Distribuição geográfica",esc(gDist(g).join("; "))||"não informada",()=>gdH(g));   // [v2.9.1] antes ficava sempre aberta no alto
 // [v2.8] lista de espécies numa faixa (fica presa no alto ao rolar) e numa bandeja própria; cor da situação na lateral
 //        (aberta, só no cabeçalho) e selo da espécie-tipo
 // [v2.9.1] ordem automática refeita antes de mostrar (prazos e situações podem ter mudado); "tocar na ordem" troca a
 //          lista por uma lista numerada; o botão Ordenar mostra a ordem automática escolhida; espécie fechada mostra a nota
 if(g.so&&g.so.k)spSort(g);if(V.num&&V.num.g!==g.id)V.num=null;
 if(V.num)return h+numH(g,V.num.L)+`<div class="grp gft">Atividades do gênero</div>`+tasksH(g)+notesH(g);
 h+=`<div class="splh"><span class="spt">Espécies de ${gnH(g)}<b>${g.spp.length}</b></span>${g.spp.length>1?`<button class="lnk" data-a="ordG">${g.so&&g.so.k?"↕ "+SOL[g.so.k]:"Ordenar"}</button>`:""}${g.spp.length?`<button class="lnk" data-a="tgs">${g.spp.some(s=>s.o)?"Fechar todas":"Abrir todas"}</button>`:""}</div><div class="spl">`+(g.spp.map(s=>`<section class="card spc st-${gc(spStt(g,s))}"><div class="fh" data-a="os" data-i="${s.id}"><b>${spH(g,s)}${authH(s)}${s.tsp?'<span class="tsp" title="Espécie-tipo do gênero">espécie-tipo</span>':""}</b><span>${s.o?"▾":"▸"}</span></div>${s.o?`<div class="spb" data-sp="${s.id}">${vSp(s,g)}</div>`:`<div class="gen" style="border-top:0;padding-top:0" data-a="os" data-i="${s.id}">${s.nt?`<p class="spnt">${esc(s.nt)}</p>`:""}${spChips(g,s)}${spStt(g,s)===DAD?"":prog(s)}</div>`}</section>`).join("")||'<div class="empty">Nenhuma espécie ainda. Toque no + para adicionar.</div>')+`</div>`;
 return h+`<div class="grp gft">Atividades do gênero</div>`+tasksH(g)+notesH(g);
}

// ===== SUBGRUPO EM TELA PRÓPRIA, ATIVIDADES GERAIS E DA FAMÍLIA =====
// [v1.3] de quem são as atividades da tela aberta: gerais (*), da família ou de um subgrupo
const supOwn=()=>{if(V.u==="*")return S.ge;const[f,r]=V.u.split("|"),F=fam(f);return F&&(r?grById(F,r):F)};
// [v2.4] SUBGRUPO EM TELA PRÓPRIA (como o gênero): caminho, gêneros, subgrupos de dentro, atividades e notas
const crumb=(f,x)=>{const p=[];let y=x.pa?grById(f,x.pa):null,k=0;while(y&&k++<9){p.unshift(esc(grl(y)));y=y.pa?grById(f,y.pa):null}return[esc(f.n)].concat(p).join(" › ")};
const grStat=(f,x)=>{const ids=grDesc(f,x),G=f.g.filter(g=>ids.includes(g.gr));return{ng:G.length,ns:G.reduce((n,g)=>n+g.spp.length,0),nk:grKids(f,x.id).length}};
const grCard=(f,x)=>{const c=grStat(f,x);return`<div class="grpc" data-a="ou" data-i="${f.id}|${x.id}"><span class="chip blue">${esc(x.r)}</span><b>${esc(x.n)}</b><span class="oc">›</span><small>${c.nk?pl(c.nk,"subgrupo","subgrupos")+" · ":""}${pl(c.ng,"gênero","gêneros")} · ${pl(c.ns,"espécie","espécies")}</small></div>`};
const navMode=f=>(f.vw||S.cfg.grpv)==="nav";   // a família mostra os subgrupos como cartões (que abrem em nova tela)?
function vGrp(f,x){const c=grStat(f,x),gs=f.g.filter(g=>g.gr===x.id),kids=grKids(f,x.id),nav=navMode(f);
 let h=`<p class="crumb">${crumb(f,x)}</p><h2>${esc(x.r)} ${esc(x.n)}</h2><div><span class="chip">${pl(c.ng,"gênero","gêneros")}</span><span class="chip">${pl(c.ns,"espécie","espécies")}</span></div>${x.nt?`<p class="note">${esc(x.nt)}</p>`:""}`;
 h+=`<div class="tools" style="flex-wrap:wrap"><button class="sec" data-a="addGen" data-i="${f.id}|${x.id}">+ Gênero</button><button class="sec" data-a="addGrp" data-i="${f.id}|${x.id}">+ Subgrupo</button><button class="sec" data-a="editGrp" data-i="${f.id}|${x.id}">Editar</button></div>`;
 if(kids.length)h+=`<div class="grp">Subgrupos (${kids.length})</div><div class="fam">`+(nav?kids.map(y=>grCard(f,y)).join(""):kids.map(y=>secH(f,y,f.g,"",0)).join(""))+`</div>`;
 h+=`<div class="grp">Gêneros (${gs.length})</div>`+(gs.length?`<div class="fam">${gs.map(g=>genRow(f,g)).join("")}</div>`:'<div class="note" style="margin:0 2px 8px">Nenhum gênero direto aqui. Toque em + Gênero.</div>');
 return h+`<div class="grp">Atividades (${x.tasks.filter(t=>t.s!==STAT[2]).length} em aberto)</div>`+tasksH(x)+notesH(x);
}
// [v1.3] tela de atividades gerais / da família / do subgrupo · [v2.1] diário de notas
function vSup(){
 const o=supOwn();if(!o){V.u=null;return vGroups()}
 if(o.r)return vGrp(fam(V.u.split("|")[0]),o);   // [v2.4] subgrupo: tela própria, como a do gênero
 return`<h2>${V.u==="*"?"Atividades gerais":esc(o.r?grl(o):o.n)}</h2><p class="note">${V.u==="*"?"Atividades sem família: coletas, triagem de várias famílias, montagem de material...":esc(o.nt||"")}</p>${prog(o)}`+tasksH(o)+notesH(o);
}
// ----- família: ordem e ícone [v2.1] -----
const famForm=[{k:"n",l:"Nome da família"},{k:"ord",l:"Ordem",t:"sel",o:ORD.map(o=>o[0]).concat([OUTRA])},{k:"nt",l:"Notas",t:"area"}];
// [v2.7] família sem ordem da lista: usa a figura do grupo de estudo (Aparência) quando ela não é de inseto
const figIns=k=>["col","lep","dip","hym","hem","oth"].includes(k);
const ordIco=f=>{const o=ORD.find(x=>x[0]===f.ord),k=o?o[1]:figIns(figK())?"oth":figK();return`<span class="ordic ${k}" title="${esc(f.ord||OUTRA)}">${ICO[k]}</span>`};
// ----- agrupamentos supragenéricos (subfamília > tribo > subtribo...) [v2.1: um dentro do outro] -----
// [v1.3] subfamília, tribo, subtribo e grupo de gêneros dentro da família · [v2.1] um dentro do outro (pa = "dentro de")
const RANKS=["Subfamília","Tribo","Subtribo","Grupo de gêneros"];
const NOPA="(direto na família)";
const grl=x=>x.r+" "+x.n;
const grById=(f,id)=>f.grp.find(x=>x.id===id);
const grKids=(f,pa)=>f.grp.filter(x=>(x.pa||"")===pa);                                   // subgrupos logo abaixo de pa ("" = direto na família)
function grDesc(f,x,k=0){return k>8?[x.id]:[x.id].concat(...grKids(f,x.id).map(y=>grDesc(f,y,k+1)))}   // x e tudo que está dentro dele
function grAll(f){const r=[],w=(pa,k)=>{if(k>8)return;grKids(f,pa).forEach(x=>{r.push(x);w(x.id,k+1)})};w("",0);return r}   // todos, na ordem de exibição
const grPath=(f,x)=>{const p=[];let y=x,k=0;while(y&&k++<9){p.unshift(grl(y));y=y.pa?grById(f,y.pa):null}return p.join(" › ")};
const grLab=(f,id)=>{const x=grById(f,id);return x?grPath(f,x):"(nenhum)"};
const grId=(f,l)=>{const x=f.grp.find(y=>grPath(f,y)===l);return x?x.id:""};
const grForm=(f,x)=>{const ex=x?grDesc(f,x):[];return[{k:"n",l:"Nome"},{k:"r",l:"Categoria",t:"sel",o:RANKS},{k:"pa",l:"Dentro de",t:"sel",o:[NOPA].concat(grAll(f).filter(y=>!ex.includes(y.id)).map(y=>grPath(f,y)))},{k:"nt",l:"Notas",t:"area"}]};

// ===== LISTA DE FAMÍLIAS (aba Grupos) =====
// [v1.0] linha do gênero na família · [v1.6] nº de espécies no app · [v1.7] nº à direita e bandeja separada · [v2.1] autor e ano · [v2.5] atos
// [v2.7] "Apenas dados": bandeja tracejada, sem prioridade nem progresso; sem o chip do tipo de estudo
const genRow=(f,g)=>{const dd=g.st===DAD;return`<div class="gen${dd?" dad":""}" data-a="og" data-i="${f.id}|${g.id}"><div class="r"><b class="g1">${gl(g)}${authH(g)}</b><small>${pl(g.spp.length,"espécie","espécies")}</small></div><div><span class="chip ${gc(g.st)}">${esc(g.st)}</span>${!dd&&g.p?`<span class="chip ${pc(g.p)}">Prioridade ${esc(g.p.toLowerCase())}</span>`:""}${atChips(g)}${g.sp?`<span class="chip">${esc(g.sp)} spp.</span>`:""}</div>${dd?"":prog(g)}</div>`};
// [v2.1] texto de um item para a busca (nome, autor, notas, atividades, subitens e diário)
const txt=o=>[o.n,o.au,o.an,o.nt,o.dist,o.ty&&o.ty.lt].concat((o.tasks||[]).map(t=>[t.t,t.nt].concat(t.b.map(b=>b.t)).join(" ")),(o.nts||[]).map(n=>n.tx),((o.mol||{}).ms||[]).map(m=>m.m+" "+(m.acc||"")),(o.at||[]).map(a=>(ATD[a.c]?ATD[a.c].l:"")+" "+(a.x||"")),(o.lo||[]).map(l=>(l.nt||"")+(l.o==="e"?" "+empNome(empById(l.e)):""))).join(" ");   // [v2.4] + distribuição, localidade-tipo, marcadores · [v2.5] + atos e material
// [v1.3] bloco do subgrupo com seus gêneros e botão Atividades · [v2.1] subgrupos de dentro · [v2.4] a faixa abre a tela do subgrupo (✎ edita)
function secH(f,x,gs,q,dep){ // um subgrupo, seus gêneros e os subgrupos de dentro
 const ids=grDesc(f,x),m=gs.filter(g=>g.gr===x.id),tot=f.g.filter(g=>ids.includes(g.gr)).length,inner=grKids(f,x.id).map(y=>secH(f,y,gs,q,dep+1)).join("");
 if(q&&!m.length&&!inner)return"";
 return`<div class="grpbox"><div class="sub" data-a="ou" data-i="${f.id}|${x.id}"><span class="chip blue">${esc(x.r)}</span><b>${esc(x.n)}</b><small>${pl(tot,"gênero","gêneros")}${x.tasks.length?" · "+pl(x.tasks.length,"atividade","atividades"):""}</small><button class="ic" data-a="editGrp" data-i="${f.id}|${x.id}" title="Editar">✎</button><span class="oc">›</span></div>${m.map(g=>genRow(f,g)).join("")}${inner}</div>`;
}
// [v1.0] lista de famílias e gêneros (com busca) · [v1.3] Atividades da família e + Subgrupo
// [v1.6] abrir uma família fecha as outras; nº de gêneros e de espécies · [v1.7] botões da família antes dos gêneros
// [v1.10] botões compactos numa linha · [v2.1] ícone da ordem e busca sem acentos (também em notas e atividades)
// [v2.4] exibição "lista completa" ou "por subgrupos" (botão Ver tudo / Ver por subgrupo)
// [v2.7] filtro "Em estudo" esconde os gêneros "Apenas dados" (a busca sempre procura em todos)
const gvE=()=>S.cfg.gvw==="e"&&S.f.some(f=>f.g.some(g=>g.st===DAD));
function list(){
 const q=nz(V.q.trim()),fe=!q&&gvE();let h="";
 const ge=$("#gecard");if(ge)ge.hidden=!!q&&!nz("atividades gerais "+txt(S.ge)).includes(q);
 for(const f of S.f){
  const fq=!q||nz(txt(f)+" "+(f.ord||"")).includes(q);   // a família inteira combina com a busca?
  const gs=f.g.filter(g=>{if(fe&&g.st===DAD)return false;if(fq)return true;const x=grById(f,g.gr);return nz(txt(g)+" "+g.spp.map(txt).join(" ")+(x?" "+grPath(f,x)+" "+txt(x):"")).includes(q)});
  if(q&&!fq&&!gs.length)continue;
  const open=q||f.o,nsp=f.g.reduce((n,g)=>n+g.spp.length,0);
  h+=`<section class="card fam"><div class="fh" data-a="tf" data-i="${f.id}">${ordIco(f)}<b>${esc(f.n)}</b><small>${f.ord?esc(f.ord)+" · ":""}${pl(f.g.length,"gênero","gêneros")} · ${pl(nsp,"espécie","espécies")}</small><span>${open?"▾":"▸"}</span></div>`;
  if(open){
   h+=`<div class="acts fb"><button class="sec" data-a="addGen" data-i="${f.id}">+ Gênero</button><button class="sec" data-a="ou" data-i="${f.id}">Atividades (${f.tasks.length})</button><button class="sec" data-a="editFam" data-i="${f.id}">Editar</button><button class="lnk" data-a="addGrp" data-i="${f.id}" title="Nova subfamília, tribo ou grupo de gêneros">+ Subgrupo</button>${f.grp.length?`<button class="lnk" data-a="fvw" data-i="${f.id}">${navMode(f)?"Ver tudo":"Ver por subgrupo"}</button>`:""}</div>${f.nt?`<div class="acts note">${esc(f.nt)}</div>`:""}`;
   h+=gs.filter(g=>!grById(f,g.gr)).map(g=>genRow(f,g)).join("");
   const nh=fe?f.g.filter(g=>g.st===DAD).length:0;if(nh)h+=`<div class="acts note">${pl(nh,"gênero “Apenas dados” oculto","gêneros “Apenas dados” ocultos")} (toque em Todos para ver)</div>`;
   h+=navMode(f)&&!q?grKids(f,"").map(x=>grCard(f,x)).join(""):grKids(f,"").map(x=>secH(f,x,gs,q,0)).join("");   // [v2.4] por subgrupos: cartões
  }
  h+="</section>";
 }
 $("#list").innerHTML=h||(q?'<div class="empty">Nada encontrado.</div>':'<div class="empty">Nenhuma família ainda. Toque no + para criar.</div>');
}
// [v1.0] tela Grupos: busca e lista · [v1.3] cartão "Atividades gerais" · [v1.6] botão Abrir/Fechar todas
// [v2.7] botões Em estudo | Todos (só aparecem quando há algum gênero "Apenas dados")
function vGroups(){const sg=S.f.some(f=>f.g.some(g=>g.st===DAD)),e=S.cfg.gvw==="e";return`${sg?`<div class="seg" style="margin-top:0"><button class="${e?"on":""}" data-a="gvw" data-i="e">Em estudo</button><button class="${e?"":"on"}" data-a="gvw" data-i="t">Todos</button></div>`:""}<div class="tools"><input id="q" type="search" placeholder="Buscar família, gênero ou espécie" value="${esc(V.q)}" style="flex:1;min-width:0"><button class="sec" data-a="tgf" style="white-space:nowrap">${S.f.some(f=>f.o)?"Fechar todas":"Abrir todas"}</button></div><div class="card gen" id="gecard" style="border-top:0" data-a="ou" data-i="*"><b>📌 Atividades gerais</b> <small>sem família</small><div><span class="chip">${S.ge.tasks.filter(t=>t.s!==STAT[2]).length} em aberto</span></div>${prog(S.ge)}</div><div id="list"></div>`}
// [v1.0] busca enquanto digita
document.addEventListener("input",e=>{if(e.target.id==="q"){V.q=e.target.value;list()}});

// ===== AÇÕES DESTA PARTE (botões com data-a="...") =====
Object.assign(A,{
 // [v1.6] abrir uma família fecha as outras; Abrir/Fechar todas (famílias e espécies)
 tf(el){const f=fam(el.dataset.i);if(f.o)f.o=0;else{S.f.forEach(x=>x.o=0);f.o=1}saveUI();render()},   // [v2.3] abrir/fechar não conta como mudança
 tgf(){const a=!S.f.some(f=>f.o);S.f.forEach(f=>f.o=a?1:0);saveUI();render()},
 tgs(){const g=gen(V.f,V.g),a=!g.spp.some(s=>s.o);g.spp.forEach(s=>s.o=a?1:0);saveUI();render()},
 // [v1.0] abrir um gênero · [v1.6] já abre na aba da espécie certa · [v1.3] ou = abrir atividades gerais/família/subgrupo · [v2.4] guardam o caminho para o voltar
 og(el){const[f,g,s]=el.dataset.i.split("|");if(V.tab==="g")V.hs.push({u:V.u,f:V.f,g:V.g});else{V.hs=[];V.gret={tab:V.tab,ret:V.ret}}   // [v2.9] lembra a tela de onde veio (a seta volta para ela)
  V.tab="g";V.u=null;V.f=f;V.g=g;if(s)gen(f,g).spp.forEach(x=>x.o=x.id===s?1:0);dir=1;render();const a=$("#app");a.scrollTop=0;
  // [v2.9] com espécie: a tela já desce até ela (logo abaixo da faixa "Espécies de...")
  const e=s&&a.querySelector(`.fh[data-i="${s}"]`);if(e)a.scrollTop+=e.getBoundingClientRect().top-a.getBoundingClientRect().top-62},
 ou(el){if(V.tab==="g")V.hs.push({u:V.u,f:V.f,g:V.g});else{V.hs=[];V.gret={tab:V.tab,ret:V.ret}}   // [v2.9] idem
  V.tab="g";V.u=el.dataset.i;V.f=V.g=V.s=null;dir=1;render();$("#app").scrollTop=0},
 // [v1.3] criar e editar subfamília/tribo · [v2.1] campo "Dentro de" e exclusão que mantém os gêneros · [v2.4] criar dentro de um subgrupo (já sugere a categoria seguinte)
 addGrp(el){const[fi,pi]=el.dataset.i.split("|"),f=fam(fi),q=pi&&grById(f,pi);form("Novo agrupamento (subfamília, tribo...)",grForm(f),{r:q?RANKS[Math.min(RANKS.indexOf(q.r)+1,RANKS.length-1)]:RANKS[0],pa:q?grPath(f,q):NOPA},v=>{if(!v.n)return;f.grp.push({id:uid(),n:v.n,r:v.r,pa:grId(f,v.pa),nt:v.nt,tasks:[],nts:[]});f.o=1;done()})},
 editGrp(el){const[fi,gi]=el.dataset.i.split("|"),f=fam(fi),x=grById(f,gi);form("Editar agrupamento",grForm(f,x),{n:x.n,r:x.r,pa:x.pa?grLab(f,x.pa):NOPA,nt:x.nt},v=>{if(!v.n)return;Object.assign(x,{n:v.n,r:v.r,pa:grId(f,v.pa),nt:v.nt});done()},()=>rm("Agrupamento excluído (os gêneros foram mantidos)",()=>{f.g.forEach(g=>{if(g.gr===x.id)g.gr=x.pa||""});f.grp.forEach(y=>{if(y.pa===x.id)y.pa=x.pa||""});f.grp=f.grp.filter(y=>y!==x)}))},
 // [v1.0] criar e editar família e gênero · [v1.3] agrupamento do gênero · [v1.6] nova família abre e fecha as outras · [v2.1] ordem, autor e ano, confirmação ao excluir
 addFam(){const o=ORD.find(x=>x[1]===figK());form("Nova família",famForm,{ord:o?o[0]:figIns(figK())?ORD[0][0]:OUTRA},v=>{if(!v.n)return;S.f.forEach(x=>x.o=0);S.f.push({id:uid(),n:v.n,ord:v.ord===OUTRA?"":v.ord,nt:v.nt,o:1,g:[],grp:[],tasks:[],nts:[]});done()})},
 editFam(el){const f=fam(el.dataset.i);form("Editar família",famForm,{n:f.n,ord:f.ord||OUTRA,nt:f.nt},v=>{if(!v.n)return;f.n=v.n;f.ord=v.ord===OUTRA?"":v.ord;f.nt=v.nt;done()},()=>conf("Excluir a família "+f.n+" e todos os seus "+f.g.length+" gênero(s), espécies e atividades?","Excluir",()=>rm("Família excluída",()=>{S.f=S.f.filter(x=>x!==f)})))},
 // [v2.3] gênero sem nome (un) e tipo de estudo das espécies (est); mudar o tipo atualiza as espécies sem tipo definido
 // [v2.7] prioridade média por padrão; "Apenas dados" fica sem prioridade; o tipo de estudo é de cada espécie
 addGen(el){const[fi,xi]=el.dataset.i.split("|"),f=fam(fi),x=xi&&grById(f,xi);form("Novo gênero",gForm(f),gSecVals(null,{st:GST[0],p:PMED,dsp:"1",gr:x?grPath(f,x):"(nenhum)"}),v=>{if(!v.n)return;if(f.g.some(y=>nz(y.n)===nz(v.n))&&!(cb&&cb.dupOk===nz(v.n))){if(cb)cb.dupOk=nz(v.n);return toast("Já existe o gênero "+v.n+" nesta família. Toque em Salvar de novo para continuar assim mesmo.")}f.g.push({id:uid(),n:v.n,un:v.un?1:0,est:TPO[0][0],au:v.au,an:v.an,st:v.st,p:v.st===DAD?"":v.p||PMED,sp:v.sp,dist:v.dist,dsp:v.dsp?1:0,nt:v.nt,gr:grId(f,v.gr),tasks:[],spp:[],nts:[],hid:{},son:{}});gSecSave(f.g[f.g.length-1],v);f.o=1;done()})},
 editGen(){const f=fam(V.f),g=gen(V.f,V.g);form("Editar gênero",gForm(f),gSecVals(g,{n:g.n,un:g.un?"1":"",au:g.au,an:g.an,st:g.st,p:g.p||PMED,sp:g.sp,dist:g.dist,dsp:g.dsp?"1":"",nt:g.nt,gr:grLab(f,g.gr)}),v=>{if(!v.n)return;if(v.st===GST[4]&&g.st!==GST[4]){const P=pendGen(g);if(P.length)return pendWarn(P)}Object.assign(g,{n:v.n,un:v.un?1:0,au:v.au,an:v.an,st:v.st,p:v.st===DAD?"":v.p||PMED,sp:v.sp,dist:v.dist,dsp:v.dsp?1:0,nt:v.nt,gr:grId(f,v.gr)});gSecSave(g,v);done()},()=>conf("Excluir o gênero "+g.n+", com "+g.spp.length+" espécie(s) e todo o progresso?","Excluir",()=>rm("Gênero excluído",()=>{f.g=f.g.filter(x=>x!==g);V.g=null})))},
 // [v2.9.1] distribuição do gênero direto da seção retrátil (os mesmos campos do Editar gênero)
 edgd(){const g=gen(V.f,V.g);if(!g)return;form("Distribuição do gênero",[{k:"dist",l:"Áreas do gênero, separadas por ponto e vírgula ou uma por linha (ex.: Neotropical; Brasil: SP, RJ)",t:"area"},{k:"dsp",l:"Somar também a distribuição das espécies",t:"chk"}],{dist:g.dist,dsp:g.dsp?"1":""},v=>{g.dist=v.dist;g.dsp=v.dsp?1:0;done()})},
 // [v2.4] família: ver tudo numa tela ou por subgrupos
 fvw(el){const f=fam(el.dataset.i);f.vw=navMode(f)?"lista":"nav";saveUI();render()},
 // [v2.7] Grupos: Em estudo | Todos
 gvw(el){S.cfg.gvw=el.dataset.i;saveUI();render()},
});
