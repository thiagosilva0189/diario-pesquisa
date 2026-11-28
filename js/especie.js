// =====================================================================
// Diário de Pesquisa — especie.js: ESPÉCIE
// Formulário e tela da espécie em seções retráteis: material-tipo, distribuição,
// habitus, dissecção (peças D L I F), morfologia externa e dados moleculares.
// (Atos nomenclaturais e checklist: nomenclatura.js · material: emprestimos.js)
// Ordem dos arquivos e histórico de versões: js/versao.js
// =====================================================================

// ===== LISTAS FIXAS DA ESPÉCIE =====
// [v2.4] MATERIAL-TIPO (Código Internacional de Nomenclatura Zoológica): tipo primário e, quando existe, a série secundária
const TYP=["Holótipo","Lectótipo","Neótipo","Síntipos"];
const TYS={"Holótipo":"Parátipos","Lectótipo":"Paralectótipos"};   // neótipo e síntipos não têm tipos secundários
const TYST=[["img","Img","Imagem disponível"],["ex","Ex","Examinado"],["f","F","Fotografado"],["d","D","Dissecado"]];
const SEXO=["Não informado","♂","♀","♂ e ♀"];
// [v2.4] DADOS MOLECULARES: amostra e extração (uma vez por espécie) e, para cada marcador, amplificação, sequenciamento e alinhamento
const MOLA=[["a","Tecido (amostra)"],["e","Extração de DNA"]];
const MOLST=[["p","P","Amplificação"],["s","S","Sequenciamento"],["l","L","Alinhamento"]];
const LAB="Sequenciado por mim (laboratório)",GBK="Baixado do GenBank",OUTRO="Outro (digitar abaixo)";
// [v2.4] seções da espécie, na ordem em que aparecem (cada uma pode ser desligada nas Configurações)
// [v2.5] + atos nomenclaturais, checklist da espécie nova e material (as duas primeiras valem também no gênero)
const SECS=[["at","Atos nomenclaturais (espécie e gênero)"],["nv","Checklist da espécie nova e do gênero novo"],["ty","Material-tipo"],["lo","Material (próprio e de empréstimo)"],["di","Distribuição geográfica"],["hb","Imagens de habitus"],["dp","Dissecção e preparação das peças"],["me","Morfologia externa"],["mo","Dados moleculares"],["ta","Atividades da espécie"],["nt","Diário de notas"]];
// [v2.7] ACESSO AO MATERIAL da espécie: [código, texto no formulário, etiqueta (vazia = não aparece)]
const ACS=[["","Não informado",""],["ex","Exemplares disponíveis",""],["ti","Só imagens do tipo","Só imagens do tipo"],["im","Só imagens de outros exemplares (não tipo)","Só imagens (não tipo)"],["no","Nenhum (só literatura)","Sem material (só literatura)"]];
const acL=k=>(ACS.find(x=>x[0]===k)||ACS[0])[1],acV=l=>(ACS.find(x=>x[1]===l)||ACS[0])[0];
// [v2.7] seções que cada espécie pode esconder (as outras aparecem sempre) e se a seção está ligada (Configurações + espécie)
const SVO=[["at","Atos nomenclaturais"],["hb","Imagens de habitus"],["dp","Dissecção e preparação das peças"],["me","Morfologia externa"],["mo","Dados moleculares"]];
const secOn=(s,k)=>!!S.cfg["s"+k]&&!(s&&s.hid&&s.hid[k]);

// ===== TELA DA ESPÉCIE (seções retráteis) =====
// [v1.8] chips da espécie: situação e prioridade · resumo da espécie fechada: material e dissecção [v1.2], prazo [v1.5]
// [v2.5] atos nomenclaturais e material próprio/de empréstimo no lugar do antigo "material disponível"
// [v2.7] situação e prioridade valendo (as do gênero quando a espécie segue o gênero), acesso ao material;
//        "Apenas dados": sem prioridade, sem tipo de estudo e sem prazo
const spSt=(g,s)=>{const st=spStt(g,s),p=spPri(g,s),a=(ACS.find(x=>x[0]===s.ac)||ACS[0])[2];return`<span class="chip ${gc(st)}">${esc(st)}</span>${p?`<span class="chip ${pc(p)}">Prioridade ${esc(p.toLowerCase())}</span>`:""}${a?`<span class="chip acs">${esc(a)}</span>`:""}`};
const spChips=(g,s)=>{const dd=spStt(g,s)===DAD;return`${spSt(g,s)}${atChips(s)}${loChips(s)}${dd?"":`<span class="chip blue">${esc(tpChip(s.tp))}</span>`}${s.d&&!dd?`<span class="chip ${s.d<today()?"red":"blue"}">📅 ${fmt(s.d)}</span>`:""}`};
// [v1.2] espécie: material, dissecção completa/parcial, peças (D L I F), + Completa ♂/♀ e habitus
// [v1.5] prazo da preparação · [v1.6] passa a abrir como aba dentro do gênero · [v1.8] situação e prioridade · [v2.1] diário de notas
// [v2.3] tipo de estudo (dissecção ou só morfologia externa), peças em subitens e seção Morfologia externa
// [v2.3] tabela de peças (dissecção) ou de estruturas (morfologia externa), com grupos e subitens
// a = ação da caixinha, d = ação de remover, leg = legenda das colunas · [v2.4] caixinha de 3 estados (tcB)
function pTab(L,ST,a,d,leg){
 const cols=`grid-template-columns:minmax(0,1fr) repeat(${ST.length},var(--tcw)) var(--tcx)`;let last="";   // [v2.7] cabe em tela estreita
 let h=`<div class="card"><div class="pg note" style="${cols}"><span></span>${ST.map(x=>`<span style="text-align:center">${x[1]}</span>`).join("")}<span></span></div>`;
 L.forEach((p,i)=>{const[g,sb]=pSplit(p.n);if(g&&g!==last)h+=`<div class="pg pgh">${esc(g)}</div>`;last=g;
  h+=`<div class="pg${g?" psub":""}" style="${cols}"><span>${esc(g?sb:p.n)}</span>${ST.map(x=>tcB(a,i,x[0],p[x[0]],x[2])).join("")}<button class="ic" data-a="${d}" data-i="${i}">✕</button></div>`});
 return h+`<div class="note" style="padding:6px 10px">${leg}</div></div>`;
}
// [v2.4] SEÇÃO RETRÁTIL da espécie: cabeçalho com resumo; aberta/fechada fica guardado na própria espécie (s.op)
// [v2.7] a espécie pode esconder algumas seções (s.hid)
function accH(s,k,title,sum,body){if(!S.cfg["s"+k]||(s.hid&&s.hid[k]))return"";const op=!!(s.op&&s.op[k]);
 return`<div class="acc${op?" open":""}"><button class="acc-h" data-a="sec" data-i="${s.id}|${k}"><b>${title}</b><small>${sum}</small><span>${op?"▾":"▸"}</span></button>${op?`<div class="acc-b">${body()}</div>`:""}</div>`}
const sumDN=(L,ST)=>{const[d,n]=cntDN(L,ST);return n?d+"/"+n+" feitas":L.length?"nada a fazer":"vazio"};
const naLeg=()=>S.cfg.na?" · 2º toque: não será realizada":"";
// [v2.4] espécie: Material-tipo › Distribuição › Habitus › Dissecção › Morfologia externa › Molecular › Atividades › Notas
// [v2.5] começa com Atos nomenclaturais › Checklist (só sp. nov.); Material (próprio e de empréstimo) depois do Material-tipo
// [v2.7] situação/prioridade que seguem o gênero, acesso ao material e manuscritos associados no cabeçalho
function vSp(s,g){g=g||gen(V.f,V.g);const dd=spStt(g,s)===DAD;
 const isME=s.tp===ME,sug=S.cfg.sug,hp=s.parts.map(p=>p.n),hh=s.hab.map(x=>x.n),hm=s.me.map(x=>x.n),hk=s.mol.ms.map(m=>m.m);
 const fp=S.tpl.parts.filter(n=>!hp.includes(n)),fh=S.tpl.hab.filter(n=>!hh.includes(n)),fm=S.tpl.me.filter(n=>!hm.includes(n)),fk=S.tpl.mk.filter(n=>!hk.includes(n));
 let h=`<div>${spSt(g,s)}${atChips(s)}${loChips(s,1)}${dd?"":`<span class="chip blue">${esc(tpChip(s.tp))}</span>`}${s.d&&!dd?`<span class="chip ${s.d<today()?"red":"blue"}">📅 ${isME?"Prazo do estudo":"Prazo da preparação"}: ${fmt(s.d)}</span>`:""}${msChips(s)}${mxChips(s)}</div>${s.nt?`<p class="note">${esc(s.nt)}</p>`:""}${dd?"":prog(s)+fcLineS(s,g)}<div class="tools" style="margin-top:10px"><button class="sec" data-a="editSp">Editar / excluir espécie</button></div>`;
 h+=accH(s,"at","Atos nomenclaturais",atSum(s),()=>atH(s));
 if(atHas(s,"spn")&&secOn(s,"at"))h+=accH(s,"nv","Checklist da espécie nova",nvSum(s),()=>nvH(s));
 h+=accH(s,"ty","Material-tipo",tySum(s),()=>tyH(s));
 h+=accH(s,"lo","Material",loSum(s),()=>loH(s));   // próprio e de empréstimo (o resumo mostra os dois)
 h+=accH(s,"di","Distribuição geográfica",esc(areas(s.dist).join("; "))||"não informada",()=>distH(s));
 h+=accH(s,"hb","Imagens de habitus",sumDN(s.hab,[["x"]]),()=>habH(s,fh,sug));
 if(!isME||s.parts.length)h+=accH(s,"dp","Dissecção e preparação das peças",sumDN(s.parts,STEPS),()=>dpH(s,fp,sug,isME));   // [v2.3] escondida na espécie só de morfologia externa
 if(isME||s.me.length)h+=accH(s,"me","Morfologia externa",sumDN(s.me,STEPS_ME),()=>meH(s,fm,sug,isME));
 h+=accH(s,"mo","Dados moleculares",molSum(s),()=>molH(s,fk,sug));
 h+=accH(s,"ta","Atividades da espécie",pl(s.tasks.filter(t=>t.s!==STAT[2]).length,"em aberto","em aberto"),()=>tasksH(s));
 h+=accH(s,"nt","Diário de notas",pl(s.nts.length,"nota","notas"),()=>notesH(s,1));
 return h;
}
// [v1.2] imagens de habitus · [v2.4] caixinha de 3 estados
function habH(s,fh,sug){return s.hab.map((x,i)=>`<div class="r hbr">${tcB("hb",i,"x",x.x,"Fotografada")}<span class="g1${isNA(x.x)?" mut":""}">${esc(x.n)}</span><button class="ic" data-a="dh" data-i="${i}">✕</button></div>`).join("")
 +(sug&&fh.length?`<div>${fh.map(n=>chip("ah",n)).join("")}</div>`:"")+`<input class="addsub" style="margin:6px 0;width:100%" data-hab="1" placeholder="+ outra posição de habitus (Enter)">`+(s.hab.length?`<div class="r" style="justify-content:space-between"><span class="note" style="padding:4px 2px">Toque na caixinha quando fotografar${naLeg()}</span><button class="lnk rd" data-a="clr" data-i="hab">Limpar</button></div>`:"")}
// [v1.2] dissecção: peças (D L I F), + Completa ♂/♀ · [v2.3] subitens · [v2.4] dentro da seção retrátil
function dpH(s,fp,sug,isME){let h="";
 if(s.tp==="Parcial")h+=`<div class="note">Dissecção parcial: adicione só as peças que vai retirar.</div>`;
 if(s.parts.length)h+=pTab(s.parts,STEPS,"pt","dp","D dissecada · L lâmina montada · I ilustrada · F fotografada"+naLeg());
 if(!isME){h+=`<div class="tools" style="margin-top:8px;flex-wrap:wrap"><button class="sec" data-a="apall" data-i="M">+ Completa ♂</button><button class="sec" data-a="apall" data-i="F">+ Completa ♀</button>${s.parts.length?'<button class="lnk rd" data-a="clr" data-i="parts">Limpar tabela</button>':""}</div>`;
  if(sug&&fp.length)h+=`<div>${fp.map(n=>chip("ap",n)).join("")}</div>`;
  h+=`<input class="addsub" style="margin:6px 0;width:100%" data-pa="1" placeholder="+ outra peça (Enter) · subitem: Grupo > peça">`}
 return h}
// [v2.3] morfologia externa (E I F) · [v2.4] dentro da seção retrátil
function meH(s,fm,sug,isME){let h="";
 if(isME&&!s.me.length)h+=`<div class="note">Estudo sem dissecção: adicione as estruturas externas que vai examinar, ilustrar e fotografar.</div>`;
 if(s.me.length)h+=pTab(s.me,STEPS_ME,"mt","dm","E examinada · I ilustrada · F fotografada"+naLeg());
 if(fm.length||s.me.length)h+=`<div class="tools" style="margin-top:8px;flex-wrap:wrap">${fm.length?'<button class="sec" data-a="amall">+ Todas as estruturas</button>':""}${s.me.length?'<button class="lnk rd" data-a="clr" data-i="me">Limpar tabela</button>':""}</div>`+(sug&&fm.length?`<div>${fm.map(n=>chip("am",n)).join("")}</div>`:"");
 return h+`<input class="addsub" style="margin:6px 0;width:100%" data-me="1" placeholder="+ outra estrutura (Enter)">`}

// ===== MATERIAL-TIPO =====
// [v2.4] MATERIAL-TIPO: nome de cada linha conforme o tipo primário (Holótipo/Parátipos, Lectótipo/Paralectótipos...)
const tyK=(s,r)=>r.r==="s"?(TYS[s.ty.pr]||"Outros exemplares da série"):(s.ty.pr||"Tipo");
function tySum(s){const t=s.ty;if(!t.pr)return t.lt?"localidade-tipo: "+esc(t.lt):"não informado";const P=t.L.filter(r=>r.r==="p"),Q=t.L.filter(r=>r.r==="s");
 return esc(t.pr+(P.some(r=>r.dep)?" ("+P.map(r=>r.dep).filter(Boolean).join(", ")+")":"")+(Q.length?" + "+tyK(s,Q[0]).toLowerCase():""))}
const tyDesc=r=>[r.n&&r.n!=="1"?r.n+" ex.":"",r.sx&&r.sx!==SEXO[0]?r.sx:"",r.dep].filter(Boolean).join(" · ");
function tyH(s){const t=s.ty,sec=TYS[t.pr],cols=`grid-template-columns:minmax(0,1fr) repeat(${TYST.length},var(--tcw)) var(--tcx)`;
 let h=`<label class="kl">Tipo primário<select data-c="typr" data-s="${s.id}"><option value=""${t.pr?"":" selected"}>Não informado / não localizado</option>${TYP.map(x=>`<option${x===t.pr?" selected":""}>${x}</option>`).join("")}</select></label>`;
 // [v2.5] lectótipo/neótipo designado neste trabalho: entra nos atos nomenclaturais
 if(t.pr==="Lectótipo"||t.pr==="Neótipo")h+=`<label class="tyz"><input type="checkbox" data-a="tydz" data-i="${s.id}"${t.dz?" checked":""}><span>Designado neste trabalho (entra nos atos nomenclaturais)</span></label>`;
 if(t.pr){
  h+=`<div class="card"><div class="pg note" style="${cols}"><span></span>${TYST.map(x=>`<span style="text-align:center">${x[1]}</span>`).join("")}<span></span></div>`
  +t.L.map((r,i)=>`<div class="pg" style="${cols}"><button class="tyl" data-a="tye" data-i="${i}"><b>${esc(tyK(s,r))}</b><small>${esc(tyDesc(r))||"toque para informar quantidade, sexo e depositário"}</small></button>${TYST.map(x=>tcB("tyc",i,x[0],r[x[0]],x[2])).join("")}<button class="ic" data-a="tyd" data-i="${i}">✕</button></div>`).join("")
  +`<div class="note" style="padding:6px 10px">Img imagem disponível · Ex examinado · F fotografado · D dissecado${naLeg()}</div></div>`;
  h+=`<div class="tools" style="flex-wrap:wrap">${t.pr==="Síntipos"?`<button class="sec" data-a="tya" data-i="p">+ Síntipos (outro depositário)</button>`:""}${sec?`<button class="sec" data-a="tya" data-i="s">+ ${sec}</button>`:""}</div>`;
  if(!sec)h+=`<p class="note">${t.pr==="Neótipo"?"O neótipo não tem tipos secundários.":"Síntipos são todos tipos primários. Se um lectótipo for designado, mude para Lectótipo: os demais passam a paralectótipos."}</p>`;
 }
 return h+`<div class="tyx" data-a="tyi"><div><small>Localidade-tipo</small><span>${esc(t.lt)||"—"}</span></div><div><small>Observações</small><span>${esc(t.nt)||"—"}</span></div><b>✎</b></div>`}
// [v2.4] muda o tipo primário: garante a linha do primário e ajusta as outras (sem apagar nada)
function setPr(s,v){const t=s.ty;t.pr=v;if(v){
 if(!t.L.some(r=>r.r==="p"))t.L.unshift({id:uid(),r:"p",n:v==="Síntipos"?"":"1",sx:SEXO[0],dep:""});
 if(v==="Síntipos")t.L.forEach(r=>r.r="p");                       // síntipos: todos são primários
 else t.L.filter(r=>r.r==="p").slice(1).forEach(r=>r.r="s")}      // só um holótipo, lectótipo ou neótipo
 save();render()}
function tyForm(s,r,nv){   // nv = linha nova: só entra na lista ao salvar
 form(tyK(s,r),[{k:"n",l:"Quantidade de exemplares"},{k:"sx",l:"Sexo",t:"sel",o:SEXO},{k:"dep",l:"Depositário (sigla da coleção, ex.: MZSP, NHMUK, MNHN)"},{k:"nt",l:"Observação (ex.: designado por..., etiquetas, condição)",t:"area"}],{n:r.n,sx:r.sx||SEXO[0],dep:r.dep,nt:r.nt},v=>{Object.assign(r,{n:v.n,sx:v.sx,dep:v.dep,nt:v.nt});if(nv)s.ty.L.push(r);done()},nv?null:()=>rm("Linha do material-tipo removida",()=>{s.ty.L=s.ty.L.filter(y=>y!==r)}))}

// ===== DISTRIBUIÇÃO GEOGRÁFICA =====
// [v2.4] DISTRIBUIÇÃO GEOGRÁFICA da espécie; a do gênero junta a manual e (se marcado) a das espécies
const gDist=g=>uniqA(areas(g.dist).concat(g.dsp?[].concat(...g.spp.map(s=>areas(s.dist))):[]));
const distChips=L=>L.map(a=>`<span class="chip dist">${esc(a)}</span>`).join("");
function distH(s){const L=areas(s.dist);return(L.length?`<div>${distChips(L)}</div>`:`<p class="note">Ainda não informada.</p>`)+`<div class="tools"><button class="sec" data-a="edi">${L.length?"Editar distribuição":"+ Informar distribuição"}</button></div>`}

// ===== DADOS MOLECULARES =====
// [v2.4] DADOS MOLECULARES: amostra/extração, voucher e marcadores (os baixados do GenBank só têm alinhamento)
function molSum(s){const m=s.mol;if(!m.ms.length)return isD(m.e)?"DNA extraído":isD(m.a)?"amostra separada":"nenhum marcador";
 return esc(m.ms.map(x=>x.m+(isD(x.l)?" ✓":"")).join(", "))}
function molH(s,fk,sug){const m=s.mol,cols=`grid-template-columns:minmax(0,1fr) repeat(3,var(--tcw)) var(--tcx)`;
 let h=`<div class="card molc">${MOLA.map(([k,l])=>`<div class="r molr">${tcB("moa",0,k,m[k],l)}<span class="g1">${l}</span><small>${isDate(m[k])?fmt(m[k]):""}</small></div>`).join("")}<div class="r molr" data-a="mov"><span class="g1"><small>Voucher / código do extrato</small><br>${esc(m.v)||"—"}</span><b class="note">✎</b></div></div>`;
 if(m.ms.length)h+=`<div class="card"><div class="pg note" style="${cols}"><span>Marcador</span>${MOLST.map(x=>`<span style="text-align:center">${x[1]}</span>`).join("")}<span></span></div>`
  +m.ms.map((x,i)=>`<div class="pg" style="${cols}"><button class="tyl" data-a="mke" data-i="${i}"><b>${esc(x.m)}</b><small>${x.g?"GenBank"+(x.acc?" "+esc(x.acc):""):x.acc?"depositado: "+esc(x.acc):"laboratório"}</small></button>${x.g?'<span class="tc gb">GB</span><span class="tc gb">GB</span>':MOLST.slice(0,2).map(y=>tcB("mkc",i,y[0],x[y[0]],y[2])).join("")}${tcB("mkc",i,"l",x.l,"Alinhamento")}<button class="ic" data-a="mkd" data-i="${i}">✕</button></div>`).join("")
  +`<div class="note" style="padding:6px 10px">P amplificação (PCR; em genoma: biblioteca) · S sequenciamento · L alinhamento · GB baixado do GenBank${naLeg()}</div></div>`;
 if(sug&&fk.length)h+=`<div>${fk.map(n=>chip("mka",n)).join("")}</div>`;
 return h+`<div class="tools"><button class="sec" data-a="mkf">+ Marcador (outro ou do GenBank)</button></div>`}
const mkForm=()=>[{k:"m",l:"Marcador",t:"sel",o:S.tpl.mk.concat([OUTRO])},{k:"mo",l:"Outro marcador (se escolheu “Outro”)"},{k:"src",l:"Origem",t:"sel",o:[LAB,GBK]},{k:"acc",l:"Nº de acesso no GenBank (opcional)"}];

// ===== PRAZO DA PREPARAÇÃO E FORMULÁRIO DA ESPÉCIE =====
// [v1.5] a preparação da espécie ainda tem peça ou habitus pendente?
// [v2.3] inclui morfologia externa · [v2.7] só as seções mostradas nesta espécie
const prepPend=s=>{const P=secOn(s,"dp")?s.parts:[],H=secOn(s,"hb")?s.hab:[],M=secOn(s,"me")?s.me||[]:[];return!(P.length+H.length+M.length)||P.some(p=>STEPS.some(x=>!p[x[0]]))||M.some(p=>STEPS_ME.some(x=>!p[x[0]]))||H.some(h=>!h.x)};
// [v2.3] nome do prazo da espécie conforme o tipo de estudo
const prepName=s=>s.tp===ME?"Estudo da morfologia externa":"Dissecção e preparação das peças";
// [v1.2] campos da espécie (nome, material, dissecção, notas) · [v1.5] prazo · [v1.8] situação e prioridade · [v2.1] autor, ano e combinação
// [v2.3] caixinha "espécie sem nome" e "Tipo de estudo" (dissecção completa/parcial ou só morfologia externa)
// [v2.5] sem o campo "Material disponível": o material fica na seção Material (próprio e de empréstimo)
// [v2.7] situação e prioridade "Igual ao gênero", acesso ao material e seções desta espécie; "Apenas dados" esconde
//        prioridade, tipo de estudo e prazo
const IGS=g=>"Igual ao gênero ("+g.st+")";
const sttOf=(g,v)=>v.st===IGS(g)?g.st:v.st;   // situação escolhida no formulário (resolvida)
const sForm=g=>[{k:"n",l:"Nome da espécie (só o epíteto, ex.: punctatus; sem nome: sp. 1, sp. nov. A)"},{k:"un",l:"Espécie ainda sem nome (sp., sp. nov., morfoespécie): o nome não fica em itálico",t:"chk"},{k:"au",l:"Autor (opcional)"},{k:"an",l:"Ano (opcional)"},{k:"cb",l:"Combinação",t:"sel",o:CBO},
 {k:"st",l:"Situação",t:"sel",o:[IGS(g)].concat(GST)},
 {k:"p",l:"Prioridade",t:"pick",o:[["","Igual ao gênero"+(g.p&&g.st!==DAD?" ("+g.p.toLowerCase()+")":"")]].concat(PRIO.map((x,i)=>[x,x,PCOL[i]])),vis:v=>sttOf(g,v)!==DAD},
 {k:"tp",l:"Tipo de estudo",t:"sel",o:TPO.map(x=>x[1]),vis:v=>sttOf(g,v)!==DAD},
 {k:"d",l:"Prazo da preparação ou do estudo",t:"date",vis:v=>sttOf(g,v)!==DAD},
 {k:"ac",l:"Acesso ao material",t:"sel",o:ACS.map(x=>x[1]),on:acOn},
 {k:"secs",l:"Seções desta espécie",t:"cks",o:SVO.map(([k,l])=>["s_"+k,l]),x:"Material-tipo, material, distribuição, atividades e notas aparecem sempre."},
 {k:"nt",l:"Notas",t:"area"}];
// [v2.7] sem material: as seções de bancada já vêm desmarcadas (dá para marcar de novo)
function acOn(el){const k=acV(el.value),off=k==="no"?["hb","dp","me","mo"]:k==="ti"||k==="im"?["dp","mo"]:[];off.forEach(x=>{const c=$(`#modal [name="s_${x}"]`);if(c)c.checked=false})}
const spVals=(g,s)=>{const o={n:s.n,un:s.un?"1":"",au:s.au,an:s.an,cb:s.cn?CBO[1]:CBO[0],st:s.st||IGS(g),p:s.p||"",tp:tpL(s.tp),d:s.d,ac:acL(s.ac),nt:s.nt};SVO.forEach(([k])=>{o["s_"+k]=s.hid&&s.hid[k]?"":"1"});return o};
function spSave(g,s,v){Object.assign(s,{n:v.n,un:v.un||SPUN.test(v.n)?1:0,au:v.au,an:v.an,cn:v.cb===CBO[1]?1:0,st:v.st===IGS(g)?"":v.st,p:v.p||"",tp:tpV(v.tp),d:v.d,ac:acV(v.ac),nt:v.nt});
 s.hid={};SVO.forEach(([k])=>{if(!v["s_"+k])s.hid[k]=1})}
// [v2.7] tipo de estudo mais comum entre as espécies do gênero (padrão da espécie nova)
function tpMais(g){const C={};g.spp.forEach(s=>{if(s.tp&&s.tp!==TPO[0][0])C[s.tp]=(C[s.tp]||0)+1});const k=Object.keys(C).sort((a,b)=>C[b]-C[a])[0];return k||g.est||TPO[0][0]}
// [v2.7] já existe espécie com esse nome no gênero? (1º Salvar avisa; o 2º confirma)
const epN=n=>nz(String(n).replace(/^[A-ZÀ-Ý][a-zà-ÿ]{0,2}\.\s+/,"").trim());   // "B. punctatus" → "punctatus"
function spDup(g,n,s){const z=epN(n),d=g.spp.find(x=>x!==s&&epN(x.n)===z);if(!d||(cb&&cb.dupOk===z))return false;if(cb)cb.dupOk=z;toast("Já existe "+abbr(g,d.n)+" neste gênero. Toque em Salvar de novo para continuar assim mesmo.");return true}
// [v2.7] MOVER A ESPÉCIE PARA OUTRO GÊNERO (nova combinação): leva todos os dados; pode marcar o ato "comb. nov."
function mvSp(g,s){const L=[];S.f.forEach(f=>f.g.forEach(x=>{if(x!==g)L.push({f,g:x,lab:"Gênero "+x.n+" ("+f.n+")"})}));if(!L.length)return toast("Não há outro gênero no app");
 const old=fullSp(g,s)+(auth(s)?" "+auth(s):"");
 form("Mover "+spH(g,s,1)+" para outro gênero",[{k:"g",l:"Novo gênero",t:"sel",o:L.map(x=>x.lab)},{k:"cn",l:"Nova combinação: autor e ano entre parênteses",t:"chk"},{k:"at",l:"Marcar o ato “comb. nov.” (combinação anterior: "+esc(old)+")",t:"chk"}],{cn:"1",at:"1"},v=>{
  const x=L.find(y=>y.lab===v.g);if(!x||spDup(x.g,s.n))return;
  const w=String(s.n).trim();if(nz(w).startsWith(nz(g.n)+" "))s.n=w.slice(g.n.length+1);else if(w.startsWith(g.n[0].toUpperCase()+". "))s.n=w.slice(3);   // tira o gênero antigo do nome
  g.spp=g.spp.filter(y=>y!==s);x.g.spp.push(s);if(v.cn)s.cn=1;
  if(v.at&&!s.at.some(a=>a.c==="cbn"&&a.x===old)){s.at.push({id:uid(),c:"cbn",x:old});s.op=s.op||{};s.op.at=1}
  x.g.spp.forEach(y=>y.o=y===s?1:0);V.f=x.f.id;V.g=x.g.id;V.hs=[];done();toast("Espécie movida para o gênero "+x.g.n)})}

// [v2.4] tipo primário do material-tipo (lista de escolha)
document.addEventListener("change",e=>{const el=e.target,c=el.dataset&&el.dataset.c;
 if(c==="typr"){const s=spc(V.f,V.g,el.dataset.s);if(s)setPr(s,el.value)}});
// [v1.2] Enter no campo "+ outra posição de habitus" · [v2.3] também estruturas e peças avulsas (subitem: Grupo > peça)
document.addEventListener("keydown",e=>{
 const el=e.target,v=el.value&&el.value.trim();if(e.key!=="Enter"||!v)return;
 if(el.dataset.hab)own().hab.push({n:v,x:0});else if(el.dataset.me)pAdd(own().me,pNorm(v));else if(el.dataset.pa)pAdd(own().parts,pNorm(v));else return;
 save();render();const n=document.querySelector(el.dataset.hab?"[data-hab]":el.dataset.me?"[data-me]":"[data-pa]");if(n)n.focus();
});

// ===== AÇÕES DESTA PARTE (botões com data-a="...") =====
Object.assign(A,{
 // [v1.6] abrir/fechar a aba de uma espécie (abrir uma fecha as outras)
 backg(){V.s=null;render()},
 os(el){const g=gen(V.f,V.g),s=g.spp.find(x=>x.id===el.dataset.i);if(s.o)s.o=0;else{g.spp.forEach(x=>x.o=0);s.o=1}saveUI();render()},
 // [v1.2] criar e editar espécie · [v1.8] situação e prioridade · [v2.1] autor, ano, combinação e confirmação ao excluir
 // [v2.3] espécie sem nome (un), tipo de estudo vindo do gênero e estruturas de morfologia externa (me)
 // [v2.7] situação/prioridade "Igual ao gênero", tipo de estudo mais comum no gênero, acesso ao material, seções,
 //        aviso de nome repetido e "Mover para outro gênero"
 addSp(){const g=gen(V.f,V.g),dd=g.st===DAD,v0={st:IGS(g),p:"",tp:tpL(tpMais(g)),cb:CBO[0],ac:ACS[0][1]};SVO.forEach(([k])=>{v0["s_"+k]=dd&&k!=="at"?"":"1"});
  form("Nova espécie",sForm(g),v0,v=>{if(!v.n)return toast("Informe o nome");if(spDup(g,v.n))return;const s={id:uid(),parts:[],hab:[],me:[],tasks:[],nts:[]};spSave(g,s,v);g.spp.push(s);done()})},
 editSp(){const g=gen(V.f,V.g),s=own();form("Editar espécie",sForm(g),spVals(g,s),v=>{if(!v.n)return toast("Informe o nome");if(spDup(g,v.n,s))return;spSave(g,s,v);done()},()=>conf("Excluir a espécie "+s.n+" e todo o seu progresso?","Excluir",()=>rm("Espécie excluída",()=>{g.spp=g.spp.filter(x=>x!==s);V.s=null})),"",[{l:"Mover para outro gênero",f:()=>mvSp(g,s)}])},
 // [v2.7] limpar a tabela inteira (peças, estruturas ou habitus), com desfazer
 clr(el){const s=own(),k=el.dataset.i,L=s&&s[k];if(!L||!L.length)return;const nm={parts:"peças",me:"estruturas",hab:"posições de habitus"}[k];conf("Apagar as "+L.length+" "+nm+" desta espécie, com tudo o que foi marcado nelas?","Apagar",()=>rm("Tabela limpa",()=>{s[k]=[]}))},
 // [v1.2] peças (marcar etapa, remover, adicionar, dissecção completa ♂/♀) e habitus
 pt(el){const[i,k]=el.dataset.i.split("|"),p=own().parts[+i];p[k]=nxt(p[k]);save();render()},   // [v2.1] guarda a data em vez de 1 · [v2.4] 3 estados
 dp(el){const o=own(),i=+el.dataset.i;rm("Peça removida",()=>{o.parts.splice(i,1)})},
 ap(el){pAdd(own().parts,el.dataset.i);save();render()},   // [v2.3] entra junto do seu grupo
 apall(el){const s=own(),x=el.dataset.i==="M"?"♀":"♂";S.tpl.parts.forEach(n=>{if(!n.includes(x)&&!s.parts.some(p=>p.n===n))pAdd(s.parts,n)});save();render()},
 // [v2.3] morfologia externa: marcar etapa, remover, adicionar uma ou todas as estruturas
 mt(el){const[i,k]=el.dataset.i.split("|"),p=own().me[+i];p[k]=nxt(p[k]);save();render()},
 dm(el){const o=own(),i=+el.dataset.i;rm("Estrutura removida",()=>{o.me.splice(i,1)})},
 am(el){pAdd(own().me,el.dataset.i);save();render()},
 amall(){const s=own();S.tpl.me.forEach(n=>{if(!s.me.some(p=>p.n===n))pAdd(s.me,n)});save();render()},
 hb(el){const h=own().hab[+el.dataset.i.split("|")[0]];h.x=nxt(h.x);save();render()},
 dh(el){const o=own(),i=+el.dataset.i;rm("Posição de habitus removida",()=>{o.hab.splice(i,1)})},
 ah(el){own().hab.push({n:el.dataset.i,x:0});save();render()},
 // [v2.4] seções retráteis da espécie · [v2.5] e do gênero (atos e checklist do gênero novo)
 sec(el){const[id,k]=el.dataset.i.split("|"),s=spc(V.f,V.g,id)||(V.g===id?gen(V.f,V.g):null);if(!s)return;s.op=s.op||{};s.op[k]=s.op[k]?0:1;saveUI();render()},
 // [v2.4] material-tipo: editar linha, nova linha, etapa (3 estados), excluir, localidade-tipo e observações
 tye(el){const s=own(),r=s.ty.L[+el.dataset.i];if(r)tyForm(s,r)},
 tya(el){tyForm(own(),{id:uid(),r:el.dataset.i,n:"",sx:SEXO[0],dep:""},1)},
 tyc(el){const[i,k]=el.dataset.i.split("|"),r=own().ty.L[+i];r[k]=nxt(r[k]);save();render()},
 tyd(el){const s=own(),i=+el.dataset.i;rm("Linha do material-tipo removida",()=>{s.ty.L.splice(i,1)})},
 tyi(){const s=own();form("Material-tipo",[{k:"lt",l:"Localidade-tipo",t:"area"},{k:"nt",l:"Observações (designação, condição do exemplar, etiquetas...)",t:"area"}],{lt:s.ty.lt,nt:s.ty.nt},v=>{s.ty.lt=v.lt;s.ty.nt=v.nt;done()})},
 // [v2.4] distribuição da espécie
 edi(){const s=own();form("Distribuição geográfica",[{k:"dist",l:"Áreas, separadas por ponto e vírgula ou uma por linha (ex.: Brasil: SP, RJ; Argentina: Misiones)",t:"area"}],{dist:s.dist},v=>{s.dist=v.dist;done()})},
 // [v2.4] dados moleculares: amostra/extração, voucher e marcadores
 moa(el){const k=el.dataset.i.split("|")[1],m=own().mol;m[k]=nxt(m[k]);save();render()},
 mov(){const s=own();form("Voucher / código do extrato",[{k:"v",l:"Código (ex.: voucher DNA-0123, nº da extração)"}],{v:s.mol.v},v=>{s.mol.v=v.v;done()})},
 mkc(el){const[i,k]=el.dataset.i.split("|"),m=own().mol.ms[+i];m[k]=nxt(m[k]);save();render()},
 mka(el){own().mol.ms.push({id:uid(),m:el.dataset.i,g:0,acc:""});save();render()},
 mkf(){const s=own();form("Novo marcador",mkForm(),{m:S.tpl.mk[0],src:LAB},v=>{const m=v.m===OUTRO?v.mo:v.m;if(!m)return toast("Informe o marcador");s.mol.ms.push({id:uid(),m,g:v.src===GBK?1:0,acc:v.acc});done()})},
 mke(el){const s=own(),x=s.mol.ms[+el.dataset.i];if(!x)return;const inL=S.tpl.mk.includes(x.m);form("Editar marcador",mkForm(),{m:inL?x.m:OUTRO,mo:inL?"":x.m,src:x.g?GBK:LAB,acc:x.acc},v=>{const m=v.m===OUTRO?v.mo:v.m;if(!m)return toast("Informe o marcador");Object.assign(x,{m,g:v.src===GBK?1:0,acc:v.acc});if(x.g){x.p=0;x.s=0}done()},()=>rm("Marcador removido",()=>{s.mol.ms=s.mol.ms.filter(y=>y!==x)}))},
 mkd(el){const s=own(),i=+el.dataset.i;rm("Marcador removido",()=>{s.mol.ms.splice(i,1)})},
});
