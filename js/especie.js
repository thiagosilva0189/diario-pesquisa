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
const SECS=[["at","Atos nomenclaturais (espécie e gênero)"],["nv","Checklist da espécie nova e do gênero novo"],["ty","Material-tipo"],["lo","Material (próprio e de empréstimo)"],["di","Distribuição geográfica (espécie e gênero)"],["hb","Imagens de habitus"],["dp","Dissecção e preparação das peças"],["me","Morfologia externa"],["mo","Dados moleculares"],["ta","Atividades da espécie"],["nt","Diário de notas"]];
// [v2.7] ACESSO AO MATERIAL da espécie: [código, texto, etiqueta (vazia = não aparece)]
// [v2.8] escolhido na seção Material (botão "Material indisponível" e o motivo), não mais na janela da espécie;
//        "Só imagens do tipo" e "Só imagens de outros exemplares" viraram "Só imagens da internet" (o exemplar-tipo
//        agora é marcado em cada imagem de habitus)
// [v2.9] material indisponível com mais de uma opção ao mesmo tempo: ac = códigos separados por vírgula (ex.: "iw,no")
const ACS=[["","Não informado",""],["ex","Exemplares disponíveis",""],["iw","Só imagens da internet","Material indisponível"],["if","Só fotografias","Material indisponível"],["no","Só literatura","Material indisponível"]];
const MIL={iw:"Imagens da internet",if:"Fotografias",no:"Literatura"};   // [v2.9] nomes das opções (caixinhas)
const acK=s=>String((s&&s.ac)||"").split(",").filter(Boolean);           // [v2.9] códigos marcados
const acL=k=>{const L=String(k||"").split(",").filter(Boolean);return L.length>1?L.map(c=>MIL[c]||c).join(" + "):(ACS.find(x=>x[0]===k)||ACS[0])[1]},acV=l=>(ACS.find(x=>x[1]===l)||ACS[0])[0];
const MIND=["iw","if","no"],isMI=s=>{const L=acK(s);return L.length>0&&L.every(k=>MIND.includes(k))};   // [v2.8] material indisponível? · [v2.9] uma ou mais opções
// [v2.9] texto do material indisponível: "Só literatura" ou "Imagens da internet e literatura"
const miTxt=s=>{const L=acK(s).filter(k=>MIL[k]).map((k,i)=>i?MIL[k].toLowerCase():MIL[k]);if(L.length<2)return L.length?"Só "+L[0].toLowerCase():"";return L.slice(0,-1).join(", ")+" e "+L[L.length-1]};
const miLit=s=>{const L=acK(s);return L.length===1&&L[0]==="no"};   // [v2.9] só literatura (sem imagem nenhuma)?
// [v2.8] EXEMPLAR de uma imagem (habitus, peça ou estrutura): vazio = não tipo
const EXT=["Holótipo","Parátipo","Lectótipo","Paralectótipo","Síntipo","Neótipo"];
// [v2.8] numa espécie "Por imagens", a linha nova já vem como imagem da internet
const imgW=s=>s&&s.tp===IMG?{w:1}:{};
// [v2.7] seções que cada espécie pode esconder (as outras aparecem sempre) e se a seção está ligada (Configurações + espécie)
const SVO=[["at","Atos nomenclaturais"],["hb","Imagens de habitus"],["dp","Dissecção e preparação das peças"],["me","Morfologia externa"],["mo","Dados moleculares"]];
// [v2.9.3] SEÇÕES EM TRÊS NÍVEIS: Configurações › gênero › espécie. O gênero e a espécie guardam só o que foge do que
//         herdam: son = ligada aqui (mesmo desligada acima) e hid = desligada aqui. O que o gênero escolhe vale para ele
//         (atos, checklist e distribuição do gênero) e para as espécies dele, que ainda podem mudar as suas.
//         Nomes das seções na janela da espécie (SECS tem os nomes das Configurações)
const SECN={at:"Atos nomenclaturais",nv:"Checklist da espécie nova",ty:"Material-tipo",lo:"Material (próprio e de empréstimo)",di:"Distribuição geográfica",hb:"Imagens de habitus",dp:"Dissecção e preparação das peças",me:"Morfologia externa",mo:"Dados moleculares",ta:"Atividades da espécie",nt:"Diário de notas"};
const GOF=new WeakMap();   // espécie → gênero (refeito quando a espécie muda de gênero ou é nova)
function gOf(s){let g=GOF.get(s);if(g&&g.spp.includes(s))return g;g=null;S.f.forEach(f=>f.g.forEach(x=>x.spp.forEach(y=>{GOF.set(y,x);if(y===s)g=x})));return g}
const secCfg=k=>!!S.cfg["s"+k];
const secLv=(o,k,up)=>!(o&&o.hid&&o.hid[k])&&(!!(o&&o.son&&o.son[k])||up);   // desligada aqui > ligada aqui > herdada
const secG=(g,k)=>secLv(g,k,secCfg(k));                                       // no gênero
const secUp=(s,k,g)=>{g=g||gOf(s);return g?secG(g,k):secCfg(k)};            // o que a espécie herda
const secOn=(s,k)=>!s?secCfg(k):s.spp?secG(s,k):secLv(s,k,secUp(s,k));
// caixinhas das seções (Editar espécie e Editar gênero): as que dá para esconder (SVO) e as desligadas acima, que dá
// para ligar aqui; a dica diz onde ela está desligada · up(k) = herdada ligada? · ond = "nas Configurações" ou "no gênero"
const secCks=(up,ond,nm)=>SECS.filter(([k])=>SVO.some(x=>x[0]===k)||!up(k)).map(([k,l])=>["s_"+k,nm?nm[k]:l,"",up(k)?"":"desligada "+ond(k)]);
const secOnd=g=>k=>!secCfg(k)||!g?"nas Configurações":"no gênero";
// [v2.8] as seções Dissecção (dp) e Morfologia externa (me) aparecem conforme o tipo de estudo (dissecção: só dp;
//        morfologia externa e "Por imagens": só me), quando a tabela já tem linhas ou quando foram ligadas à mão em
//        Editar espécie › Seções desta espécie (shw). Antes a caixinha "Morfologia externa" não fazia nada.
const extT=s=>s.tp===ME||s.tp===IMG;
const secDef=(s,k)=>k==="dp"?!extT(s)||s.parts.length>0:k==="me"?extT(s)||s.me.length>0:true;
const secShown=(s,k)=>secOn(s,k)&&(secDef(s,k)||!!(s.shw&&s.shw[k]));

// ===== ETAPAS DA DISSECÇÃO NA ESPÉCIE [v2.10] =====
// (a lista das etapas e os modos Enxuto/Completo ficam no dados.js; a tela para escolher, em Configurações)
// LÂMINAS DA ESPÉCIE: s.lm = "" automático · "p" permanentes · "t" só temporárias. No automático, com a opção
// "Lâminas pelo material" ligada, a espécie que só tem material de empréstimo fica só com lâminas temporárias
const lmAuto=s=>!(S.cfg.lmat&&s&&s.lo&&s.lo.length&&s.lo.every(l=>l.o==="e"));
const isPerm=s=>s.lm==="p"?true:s.lm==="t"?false:lmAuto(s);
const lmMat=()=>S.stg.some(x=>x.on&&(x.tl||x.sc==="pt"));    // o tipo de lâmina muda alguma coisa nas etapas ligadas?
const asOn=()=>S.stg.some(x=>x.on&&x.k==="as");
const lamChip=(s,full)=>!lmMat()||!secShown(s,"dp")?"":isPerm(s)?(full?'<span class="chip lmp">Lâminas permanentes</span>':""):'<span class="chip lmt">Só lâminas temporárias</span>';
// a etapa x vale para a peça p? (perm = espécie com lâminas permanentes) · imagem obtida 🌐: só os registros
function stAp(x,p,perm){if(!x)return false;if(p.w)return!!x.rg;if(x.tl==="p"&&!perm||x.tl==="t"&&perm)return false;
 if(x.lam&&p.wg&&asOn())return false;   // peça de asa: Montagem das asas no lugar da lâmina
 return x.sc==="wg"?!!p.wg:x.sc==="pe"?!!p.pe:x.sc==="pt"?(perm?!!p.pe:true):true}
// colunas da tabela de peças: etapas ligadas que valem para o tipo de lâmina e para alguma peça da espécie
// (sem peças ainda: as que valem para todas as peças)
function stCols(s,perm){if(perm===undefined)perm=isPerm(s);const L=S.stg.filter(x=>x.on&&!(x.tl==="p"&&!perm)&&!(x.tl==="t"&&perm));
 return s.parts&&s.parts.length?L.filter(x=>s.parts.some(p=>stAp(x,p,perm))):L.filter(x=>x.sc==="a"||x.sc==="pt")}
// [feitas, que valem] nas peças (b = só as etapas de bancada: sem a obtenção de imagens 🌐)
function cntP(s,b){const perm=isPerm(s),C=stCols(s,perm);let d=0,n=0;
 s.parts.forEach(p=>C.forEach(x=>{if(!stAp(x,p,perm)||b&&!isB(p,x.k))return;const v=p[x.k];if(!isNA(v)){n++;if(isD(v))d++}}));return[d,n]}
const sumP=s=>{const[d,n]=cntP(s);return n?d+"/"+n+" feitas":s.parts.length?"nada a fazer":"vazio"};
// peça nova: já vem com 📍 se estiver marcada no modelo, e como peça de asa se o nome começar por "Asa"
const pDef=n=>{const o={};if(S.tpl.pe&&S.tpl.pe.includes(n))o.pe=1;if(/^asas?\b/i.test(n))o.wg=1;return o};
const PEI='<i class="petag" title="Registro em posição específica">📍</i>',WGI='<i class="wgtag" title="Peça de asa">asa</i>';

// ===== TELA DA ESPÉCIE (seções retráteis) =====
// [v1.8] chips da espécie: situação e prioridade · resumo da espécie fechada: material e dissecção [v1.2], prazo [v1.5]
// [v2.5] atos nomenclaturais e material próprio/de empréstimo no lugar do antigo "material disponível"
// [v2.7] situação e prioridade valendo (as do gênero quando a espécie segue o gênero), acesso ao material;
//        "Apenas dados": sem prioridade, sem tipo de estudo e sem prazo
// [v2.8] material indisponível no lugar da etiqueta do acesso ao material
const spSt=(g,s)=>{const st=spStt(g,s),p=spPri(g,s);return`<span class="chip ${gc(st)}">${esc(st)}</span>${p?`<span class="chip ${pc(p)}">Prioridade ${esc(p.toLowerCase())}</span>`:""}${isMI(s)?`<span class="chip mi" title="${esc(miTxt(s))}">Material indisponível</span>`:""}`};
// [v2.9] dos três prazos, o mais próximo (com a etapa) e quantos mais há
const spChips=(g,s)=>{const dd=spStt(g,s)===DAD,O=dd?[]:stOpen(s);return`${spSt(g,s)}${atChips(s)}${loChips(s)}${dd?"":`<span class="chip blue">${esc(tpChip(s.tp))}</span>`+lamChip(s)}${O.length?stChip(s,O[0],stShort(s,O[0]).replace(/^./,c=>c.toUpperCase()))+(O.length>1?`<span class="chip">+${O.length-1} ${O.length>2?"prazos":"prazo"}</span>`:""):""}`};   // [v2.8] ↔ = prazo flexível
// [v1.2] espécie: material, dissecção completa/parcial, peças (D L I F), + Completa ♂/♀ e habitus
// [v1.5] prazo da preparação · [v1.6] passa a abrir como aba dentro do gênero · [v1.8] situação e prioridade · [v2.1] diário de notas
// [v2.3] tipo de estudo (dissecção ou só morfologia externa), peças em subitens e seção Morfologia externa
// [v2.3] tabela de peças (dissecção) ou de estruturas (morfologia externa), com grupos e subitens
// a = ação da caixinha, d = ação de remover, leg = legenda das colunas · [v2.4] caixinha de 3 estados (tcB)
// [v2.8] imagem da internet (linha com w): D e L não se aplicam (–) e F vira "imagem obtida" (caixinha de globo);
//        o nome é um botão que abre a janela da linha (nome, origem da imagem, exemplar-tipo e fonte)
// [v2.10] ap(p,k) = a etapa k vale na linha p? (senão: –) · noX = sem a coluna ✕ (tabela com muitas colunas: excluir
//         fica na janela da linha, tocando no nome) · peças: 📍 posição específica e "asa"
function pTab(L,ST,a,d,leg,key,ap,noX){
 const cols=`grid-template-columns:minmax(0,1fr) repeat(${ST.length},var(--tcw))${noX?"":" var(--tcx)"}`,allW=L.length>0&&L.every(p=>p.w);let last="";   // [v2.7] cabe em tela estreita
 const wk=k=>ap?WEB.includes(k):k==="f";   // [v2.10] a etapa que, na imagem obtida, é a própria obtenção (caixinha 🌐)
 let h=`<div class="card${ST.length>5?" ptbw":""}"><div class="pg note" style="${cols}"><span></span>${ST.map(x=>`<span style="text-align:center">${allW&&wk(x[0])?"🌐":x[1]}</span>`).join("")}${noX?"":"<span></span>"}</div>`;
 L.forEach((p,i)=>{const[g,sb]=pSplit(p.n);if(g&&g!==last)h+=`<div class="pg pgh">${esc(g)}</div>`;last=g;
  h+=`<div class="pg${g?" psub":""}${p.w&&!allW?" wrow":""}" style="${cols}"><button class="pnm" data-a="rwe" data-i="${key}|${i}">${esc(g?sb:p.n)}${key==="parts"&&p.pe&&!p.w?" "+PEI:""}${key==="parts"&&p.wg&&!p.w&&asOn()?" "+WGI:""}${p.t?` <i class="ttag">${esc(p.t)}</i>`:""}${p.w&&!allW?' <i class="wtag" title="imagem obtida">🌐</i>':""}</button>`
  +ST.map(x=>(ap?!ap(p,x[0]):p.w&&(x[0]==="d"||x[0]==="l"))?`<span class="tc nap" title="não se aplica${p.w?": imagem obtida":" a esta peça"}">–</span>`:tcB(a,i,x[0],p[x[0]],p.w&&wk(x[0])?"Imagem obtida":x[2],p.w&&wk(x[0]))).join("")+(noX?"":`<button class="ic" data-a="${d}" data-i="${i}">✕</button>`)+`</div>`});
 return h+`<div class="note" style="padding:6px 10px">${leg}</div></div>`;
}
// [v2.4] SEÇÃO RETRÁTIL da espécie: cabeçalho com resumo; aberta/fechada fica guardado na própria espécie (s.op)
// [v2.7] a espécie pode esconder algumas seções (s.hid)
function accH(s,k,title,sum,body){if(!secOn(s,k))return"";/* [v2.9.3] Configurações › gênero › espécie */const op=!!(s.op&&s.op[k]);
 return`<div class="acc${op?" open":""}"><button class="acc-h" data-a="sec" data-i="${s.id}|${k}"><b>${title}</b><small>${sum}</small><span>${op?"▾":"▸"}</span></button>${op?`<div class="acc-b">${body()}</div>`:""}</div>`}
const sumDN=(L,ST)=>{const[d,n]=cntDN(L,ST);return n?d+"/"+n+" feitas":L.length?"nada a fazer":"vazio"};
const naLeg=()=>S.cfg.na?" · 2º toque: não será realizada":"";
// [v2.4] espécie: Material-tipo › Distribuição › Habitus › Dissecção › Morfologia externa › Molecular › Atividades › Notas
// [v2.5] começa com Atos nomenclaturais › Checklist (só sp. nov.); Material (próprio e de empréstimo) depois do Material-tipo
// [v2.7] situação/prioridade que seguem o gênero, acesso ao material e manuscritos associados no cabeçalho
function vSp(s,g){g=g||gen(V.f,V.g);const dd=spStt(g,s)===DAD;
 const isME=s.tp===ME,isI=s.tp===IMG,sug=S.cfg.sug,hp=s.parts.map(p=>p.n),hh=s.hab.map(x=>x.n),hm=s.me.map(x=>x.n),hk=s.mol.ms.map(m=>m.m);
 const fp=S.tpl.parts.filter(n=>!hp.includes(n)),fh=S.tpl.hab.filter(n=>!hh.includes(n)),fm=S.tpl.me.filter(n=>!hm.includes(n)),fk=S.tpl.mk.filter(n=>!hk.includes(n));
 let h=`<div>${spSt(g,s)}${atChips(s)}${loChips(s,1)}${dd?"":`<span class="chip blue">${esc(tpChip(s.tp))}</span>`+lamChip(s,1)}${dd?"":stOpen(s).map(k=>stChip(s,k,stShort(s,k).replace(/^./,c=>c.toUpperCase()))).join("")}${msChips(s)}${mxChips(s)}</div>${s.nt?`<p class="note">${esc(s.nt)}</p>`:""}${dd?"":prog(s)+fcLineS(s,g)}<div class="tools" style="margin-top:10px"><button class="sec" data-a="editSp">Editar / excluir espécie</button></div>`;
 h+=accH(s,"at","Atos nomenclaturais",atSum(s),()=>atH(s));
 if(atHas(s,"spn")&&secOn(s,"at"))h+=accH(s,"nv","Checklist da espécie nova",nvSum(s),()=>nvH(s));
 h+=accH(s,"ty","Material-tipo",tySum(s),()=>tyH(s));
 h+=accH(s,"lo","Material",loSum(s),()=>loH(s));   // próprio e de empréstimo (o resumo mostra os dois)
 h+=accH(s,"di","Distribuição geográfica",esc(areas(s.dist).join("; "))||"não informada",()=>distH(s));
 h+=accH(s,"hb","Imagens de habitus",habSum(s),()=>habH(s,fh,sug));
 if(secShown(s,"dp"))h+=accH(s,"dp","Dissecção e preparação das peças",sumP(s),()=>dpH(s,fp,sug,isME||isI));   // [v2.3] escondida na espécie só de morfologia externa · [v2.8] ou ligada à mão
 if(secShown(s,"me"))h+=accH(s,"me",isI?"Estruturas nas imagens":"Morfologia externa",sumDN(s.me,STEPS_ME),()=>meH(s,fm,sug,isME||isI));   // [v2.8] "Por imagens" e ligada à mão
 h+=accH(s,"mo","Dados moleculares",molSum(s),()=>molH(s,fk,sug));
 h+=accH(s,"ta","Atividades da espécie",pl(s.tasks.filter(t=>t.s!==STAT[2]).length+mxOpenN(s),"em aberto","em aberto"),()=>tasksH(s));
 h+=accH(s,"nt","Diário de notas",pl(s.nts.length,"nota","notas"),()=>notesH(s,1));
 return h;
}
// [v1.2] imagens de habitus · [v2.4] caixinha de 3 estados
// [v2.8] cada imagem tem origem (fotografada por mim ou obtida da internet: caixinha de globo) e exemplar (tipo ou não);
//        tocar no nome abre a janela da linha; botão "+ Da internet"
const habSum=s=>s.hab.length&&s.hab.every(x=>x.w)?"🌐 "+sumDN(s.hab,[["x"]]).replace("feitas","obtidas"):sumDN(s.hab,[["x"]]);
function habH(s,fh,sug){const W=s.hab.some(x=>x.w),aw=s.hab.length&&s.hab.every(x=>x.w);
 return s.hab.map((x,i)=>`<div class="r hbr">${tcB("hb",i,"x",x.x,x.w?"Imagem obtida":"Fotografada",x.w)}<button class="hbn g1${isNA(x.x)?" mut":""}" data-a="rwe" data-i="hab|${i}"><span>${esc(x.n)}</span>${x.t?`<span class="chip tpo">${esc(x.t)}</span>`:""}${x.w?'<span class="chip web">🌐 obtida</span>':""}</button><button class="ic" data-a="dh" data-i="${i}">✕</button></div>`).join("")
 +(sug&&fh.length?`<div>${fh.map(n=>chip("ah",n)).join("")}</div>`:"")+`<div class="r hbadd"><input class="addsub" data-hab="1" placeholder="+ posição (Enter) · várias: use vírgula"><button class="sec" data-a="rwn" data-i="hab">🌐 + Imagem obtida</button></div>`
 +(s.hab.length?`<div class="r" style="justify-content:space-between;align-items:flex-start"><span class="note" style="padding:4px 2px">Toque na caixinha quando ${aw?"obtiver a imagem":"fotografar"}${naLeg()}; no nome, para marcar o exemplar-tipo ou a origem.${W?" 🌐 = imagem obtida.":""}</span><button class="lnk rd" data-a="clr" data-i="hab">Limpar</button></div>`:"")}
// [v1.2] dissecção: peças (D L I F), + Completa ♂/♀ · [v2.3] subitens · [v2.4] dentro da seção retrátil
// [v2.10] colunas = etapas escolhidas em Configurações que valem nesta espécie; – onde a etapa não vale para a peça
function dpH(s,fp,sug,isME){let h="";const W=s.parts.some(p=>p.w),perm=isPerm(s),C=stCols(s,perm),ST=C.map(stT),pe=S.stg.some(x=>x.on&&(x.sc==="pe"||x.sc==="pt"));
 if(s.tp==="Parcial")h+=`<div class="note">Dissecção parcial: adicione só as peças que vai retirar.</div>`;
 if(lmMat()&&!perm)h+=`<div class="lmn"><b>Só lâminas temporárias</b>${s.lm?"":" (material de empréstimo)"}: sem lâmina permanente.${pe?" As peças com 📍 são registradas numa posição específica e depois vão para a posição mais adequada.":""} Para mudar: Editar espécie › Lâminas.</div>`;
 if(!S.stg.some(x=>x.on))h+=`<div class="note">Nenhuma etapa da dissecção ligada (Mais › Configurações › Etapas da dissecção).</div>`;
 const leg=C.map(x=>x.s+" "+x.v).join(" · ")+(W?" · 🌐 imagem obtida (só os registros valem)":"")+(C.some(x=>x.sc==="pe"||x.sc==="pt"&&perm)?" · 📍 registro em posição específica":"")+(s.parts.some(p=>!p.w&&C.some(x=>!stAp(x,p,perm)))?" · – não se aplica à peça":"")+naLeg()+(pe||asOn()||ST.length>5?" · toque no nome: "+[pe?"📍":"",asOn()?"asa":"",ST.length>5?"excluir":""].filter(Boolean).join(", "):"");
 if(s.parts.length&&C.length)h+=pTab(s.parts,ST,"pt","dp",leg,"parts",(p,k)=>stAp(C.find(x=>x.k===k),p,perm),ST.length>5);
 // [v2.8] os botões aparecem sempre que a seção aparece (ela pode ser ligada à mão numa espécie de morfologia externa) e "+ Da internet"
 h+=`<div class="tools" style="margin-top:8px;flex-wrap:wrap"><button class="sec" data-a="apall" data-i="M">+ Completa ♂</button><button class="sec" data-a="apall" data-i="F">+ Completa ♀</button><button class="sec" data-a="rwn" data-i="parts">🌐 + Imagem obtida</button>${s.parts.length?'<button class="lnk rd" data-a="clr" data-i="parts">Limpar tabela</button>':""}</div>`;
 if(sug&&fp.length)h+=`<div>${fp.map(n=>chip("ap",n)).join("")}</div>`;
 return h+`<input class="addsub" style="margin:6px 0;width:100%" data-pa="1" placeholder="+ peça · Grupo > peça · várias: use vírgula">`}
// [v2.3] morfologia externa (E I F) · [v2.4] dentro da seção retrátil
function meH(s,fm,sug,isME){let h="";const isI=s.tp===IMG,W=s.me.some(p=>p.w),aw=s.me.length>0&&s.me.every(p=>p.w);
 if(isME&&!s.me.length)h+=`<div class="note">${isI?"Estudo por imagens: adicione as estruturas que vai examinar nas imagens (da literatura, da internet ou fotografias).":"Estudo sem dissecção: adicione as estruturas externas que vai examinar, ilustrar e fotografar."}</div>`;
 if(s.me.length)h+=pTab(s.me,STEPS_ME,"mt","dm",(aw?"E examinada na imagem · I ilustrada · 🌐 imagem obtida":"E examinada · I ilustrada · F fotografada"+(W?" · 🌐 imagem obtida":""))+naLeg(),"me");   // [v2.8] imagens da internet
 if(fm.length||s.me.length)h+=`<div class="tools" style="margin-top:8px;flex-wrap:wrap">${fm.length?'<button class="sec" data-a="amall">+ Todas as estruturas</button>':""}${isI?"":'<button class="sec" data-a="rwn" data-i="me">🌐 + Imagem obtida</button>'}${s.me.length?'<button class="lnk rd" data-a="clr" data-i="me">Limpar tabela</button>':""}</div>`+(sug&&fm.length?`<div>${fm.map(n=>chip("am",n)).join("")}</div>`:"");
 return h+`<input class="addsub" style="margin:6px 0;width:100%" data-me="1" placeholder="+ estrutura (Enter) · várias: use vírgula">`}

// ===== IMAGEM DE HABITUS, PEÇA OU ESTRUTURA: origem da imagem e exemplar [v2.8] =====
// key = "hab" (habitus), "parts" (peças) ou "me" (estruturas) · nv = linha nova (só entra na tabela ao salvar)
const RWK={hab:["Imagem de habitus","h"],parts:["Peça","p"],me:["Estrutura","m"]};
// [v2.9] linha nova: vários nomes de uma vez (separados por vírgula ou ponto e vírgula), todos com a mesma origem,
//        exemplar e fonte
function rowForm(s,key,x,nv){const L=s[key],hb=key==="hab",old=x.n;
 form(nv?(hb?"Habitus: imagem obtida":"Imagem obtida"):RWK[key][0],[
  {k:"n",l:nv?(hb?"Posições (várias: separe com vírgula, ex.: Dorsal, Lateral)":key==="me"?"Estruturas (várias: separe com vírgula ou ponto e vírgula)":"Peças (várias: separe com vírgula; subitem: Grupo > peça)"):hb?"Posição (ex.: Dorsal)":key==="me"?"Estrutura":"Peça (subitem: Grupo > peça)"},
  {k:"w",l:"Origem da imagem",t:"pick",o:[["","Fotografada por mim"],["1","🌐 Imagem obtida"]]},
  {k:"t",l:"Exemplar",t:"pick",o:[["","Não tipo"]].concat(EXT.map(e=>[e,e]))},
  {k:"src",l:"Fonte (endereço do site ou referência)",vis:v=>!!v.w},
  // [v2.10] peça: registro em posição específica (📍) e peça de asa (só quando há etapas que usam isso)
  ...(key==="parts"&&S.stg.some(y=>y.on&&(y.sc==="pe"||y.sc==="pt"))?[{k:"pe",l:"📍 Registrar em posição específica: vai primeiro para uma lâmina temporária, é registrada nessa posição e depois segue para a posição definitiva",t:"chk",vis:v=>!v.w}]:[]),
  ...(key==="parts"&&asOn()?[{k:"wg",l:"Peça de asa: usa a etapa “Montagem das asas” no lugar da lâmina",t:"chk",vis:v=>!v.w}]:[]),
  {k:"wn",t:"note",l:"<b>Imagem obtida</b>: de artigos, da internet, enviada por outra pessoa... qualquer fonte que não exigiu trabalho de laboratório. Fica fora da fila de bancada, do ritmo e da produção, e no calendário aparece à parte, com 🌐."+(hb?"":" D e L não se aplicam; I continua sendo trabalho seu (ilustrar a partir da imagem)."),vis:v=>!!v.w}],
  {n:x.n,w:x.w?"1":"",t:x.t||"",src:x.src||"",pe:x.pe?"1":"",wg:x.wg?"1":""},
  v=>{const N=nv?splitN(v.n).map(n=>hb?n:pNorm(n)).filter(Boolean):[hb?v.n.trim():pNorm(v.n)],n=N[0];if(!n)return toast("Informe o nome");
   if(v.w){x.w=1;if(v.src)x.src=v.src;else delete x.src}else{delete x.w;delete x.src}
   if(v.t)x.t=v.t;else delete x.t;
   if("pe" in v){if(v.pe)x.pe=1;else delete x.pe}if("wg" in v){if(v.wg)x.wg=1;else delete x.wg}   // [v2.10]
   if(nv){N.forEach(nm=>{const y=Object.assign(key==="parts"&&!x.w?pDef(nm):{},x,{n:nm});if(hb)L.push(y);else Object.assign(pAdd(L,nm),y)});if(N.length>1)toast(N.length+" linhas acrescentadas")}
   else if(n!==old){x.n=n;const k=RWK[key][1];S.pr.forEach(P=>P.F.forEach(F=>{if(F.s===s.id&&F.k===k&&F.o===old)F.o=n}))}   // renomear mantém a ligação com as figuras das pranchas
   done()},
  nv?null:()=>rm(hb?"Posição de habitus removida":"Linha removida",()=>{const i=L.indexOf(x);if(i>=0)L.splice(i,1)}))}

// ===== MATERIAL-TIPO =====
// [v2.4] MATERIAL-TIPO: nome de cada linha conforme o tipo primário (Holótipo/Parátipos, Lectótipo/Paralectótipos...)
const tyK=(s,r)=>r.r==="s"?(TYS[s.ty.pr]||"Outros exemplares da série"):(s.ty.pr||"Tipo");
function tySum(s){const t=s.ty;if(!t.pr)return t.lt?"localidade-tipo: "+esc(t.lt):"não informado";const P=t.L.filter(r=>r.r==="p"),Q=t.L.filter(r=>r.r==="s");
 return esc(t.pr+(P.some(r=>r.dep)?" ("+P.map(r=>r.dep).filter(Boolean).join(", ")+")":"")+(Q.length?" + "+tyK(s,Q[0]).toLowerCase():""))}
// [v2.9.1] síntipos, parátipos e paralectótipos (e outros exemplares da série): machos, fêmeas e sexo desconhecido,
//          como no Material; holótipo, lectótipo e neótipo continuam com quantidade e sexo
const tyTri=(s,r)=>r.r==="s"||s.ty.pr==="Síntipos";
const tyDesc=(s,r)=>(tyTri(s,r)?[loDesc(r)]:[r.n&&r.n!=="1"?r.n+" ex.":"",r.sx&&r.sx!==SEXO[0]?r.sx:""]).concat([r.dep]).filter(Boolean).join(" · ");
function tyH(s){const t=s.ty,sec=TYS[t.pr],cols=`grid-template-columns:minmax(0,1fr) repeat(${TYST.length},var(--tcw)) var(--tcx)`;
 let h=`<label class="kl">Tipo primário<select data-c="typr" data-s="${s.id}"><option value=""${t.pr?"":" selected"}>Não informado / não localizado</option>${TYP.map(x=>`<option${x===t.pr?" selected":""}>${x}</option>`).join("")}</select></label>`;
 // [v2.5] lectótipo/neótipo designado neste trabalho: entra nos atos nomenclaturais
 if(t.pr==="Lectótipo"||t.pr==="Neótipo")h+=`<label class="tyz"><input type="checkbox" data-a="tydz" data-i="${s.id}"${t.dz?" checked":""}><span>Designado neste trabalho (entra nos atos nomenclaturais)</span></label>`;
 if(t.pr){
  h+=`<div class="card"><div class="pg note" style="${cols}"><span></span>${TYST.map(x=>`<span style="text-align:center">${x[1]}</span>`).join("")}<span></span></div>`
  +t.L.map((r,i)=>`<div class="pg" style="${cols}"><button class="tyl" data-a="tye" data-i="${i}"><b>${esc(tyK(s,r))}</b><small>${esc(tyDesc(s,r))||"toque para informar quantidade, sexo e depositário"}</small></button>${TYST.map(x=>tcB("tyc",i,x[0],r[x[0]],x[2])).join("")}<button class="ic" data-a="tyd" data-i="${i}">✕</button></div>`).join("")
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
function tyForm(s,r,nv){const tri=tyTri(s,r);   // nv = linha nova: só entra na lista ao salvar · [v2.9.1] tri = ♂, ♀ e sexo desconhecido
 form(tyK(s,r),(tri?[sxFld()].concat(sxOld(r)):[{k:"n",l:"Quantidade de exemplares"},{k:"sx",l:"Sexo",t:"sel",o:SEXO}]).concat([{k:"dep",l:"Depositário (sigla da coleção, ex.: MZSP, NHMUK, MNHN)"},{k:"nt",l:"Observação (ex.: designado por..., etiquetas, condição)",t:"area"}]),
  Object.assign({n:r.n,sx:r.sx||SEXO[0],dep:r.dep,nt:r.nt},tri?loMFU(r)||{}:{}),
  v=>{if(tri){Object.assign(r,{dep:v.dep,nt:v.nt});loSx(r,v)}else Object.assign(r,{n:v.n,sx:v.sx,dep:v.dep,nt:v.nt});if(nv)s.ty.L.push(r);done()},
  nv?null:()=>rm("Linha do material-tipo removida",()=>{s.ty.L=s.ty.L.filter(y=>y!==r)}))}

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
// [v2.10] só as etapas que valem em cada peça
const prepPend=s=>{const P=secOn(s,"dp")?s.parts:[],H=secOn(s,"hb")?s.hab:[],M=secOn(s,"me")?s.me||[]:[],perm=isPerm(s),C=stCols(s,perm);return!(P.length+H.length+M.length)||P.some(p=>C.some(x=>stAp(x,p,perm)&&!p[x.k]))||M.some(p=>STEPS_ME.some(x=>!p[x[0]]))||H.some(h=>!h.x)};
// [v2.9] TRÊS PRAZOS DA ESPÉCIE, um para cada etapa (no lugar do prazo único da preparação, v1.5–v2.8):
//        h = fotografia de habitus (costuma juntar várias espécies no mesmo dia, com o equipamento montado),
//        d = dissecção e montagem das lâminas (em geral uma espécie por dia) e
//        i = ilustração e fotografia das lâminas (nas espécies sem dissecção: exame, ilustração e fotos das estruturas)
// [v2.10] UM PRAZO POR ETAPA: h = fotografia de habitus · cada etapa da dissecção que vale na espécie (pelo código da
//         etapa; a etapa com "prazo junto" entra no prazo da anterior) · me = morfologia externa ou estruturas nas
//         imagens (antes dividia a chave "i"). pzG(s,k) = o prazo (cria se ainda não existe)
const pzG=(s,k,w)=>{const z=s.pz&&s.pz[k];if(z||!w)return z||{d:"",fx:0};s.pz=s.pz||{};return s.pz[k]={d:"",fx:0}};   // w = para gravar
// grupos de prazo das etapas: [[dona do prazo, etapas com o prazo junto...], ...]
function pzGrps(C){const R=[];C.forEach((x,i)=>{if(i&&x.jp)R[R.length-1].push(x);else R.push([x])});return R}
// prazos que existem nesta espécie (seguem as seções mostradas: habitus, dissecção, morfologia externa)
function pzKeys(s){const L=[];if(secShown(s,"hb"))L.push("h");if(secShown(s,"dp"))pzGrps(stCols(s)).forEach(G=>L.push(G[0].k));if(secShown(s,"me"))L.push("me");return L}
const stOn=(s,k)=>pzKeys(s).includes(k);
const stGrp=(s,k)=>pzGrps(stCols(s)).find(G=>G[0].k===k)||[];
const grpNm=G=>G.map((x,i)=>i?x.n.toLowerCase():x.n).join(" e ");
// nome da etapa (completo e curto)
const stName=(s,k)=>k==="h"?(s.hab.length&&s.hab.every(x=>x.w)?"Imagens de habitus":"Fotografia de habitus"):k==="me"?(s.tp===IMG?"Estruturas nas imagens":"Morfologia externa (exame, ilustração e fotos)"):grpNm(stGrp(s,k))||k;
const stShort=(s,k)=>k==="h"?"habitus":k==="me"?(s.tp===IMG?"estruturas":"morfologia externa"):grpNm(stGrp(s,k)).toLowerCase()||k;
// ainda falta algo nesta etapa? (tabela vazia também conta como "falta")
const stPend=(s,k)=>{if(k==="h")return!s.hab.length||s.hab.some(x=>!x.x);
 if(k==="me")return!s.me.length||s.me.some(p=>!p.e||!p.i||!p.f);
 if(!s.parts.length)return true;const perm=isPerm(s),G=stGrp(s,k);return s.parts.some(p=>G.some(x=>stAp(x,p,perm)&&!p[x.k]))};
// prazos que ainda valem (etapa existe, tem data e falta algo), do mais cedo ao mais tarde
const stOpen=s=>pzKeys(s).filter(k=>pzG(s,k).d&&stPend(s,k)).sort((a,b)=>pzG(s,a).d.localeCompare(pzG(s,b).d));
const stFinal=s=>{const L=stOpen(s);return L.length?pzG(s,L[L.length-1]).d:""};   // o último (para a previsão da bancada)
// etiqueta de um prazo (lab = nome da etapa na frente da data)
const stChip=(s,k,lab)=>{const z=pzG(s,k);return`<span class="chip ${z.d<today()?"red":"blue"}">📅 ${lab?esc(lab)+" ":""}${fmtS(z.d)}${z.fx?" ↔":""}</span>`};
// [v2.8] O QUE AINDA FALTA na espécie (atividades, matrizes e etapas, as mesmas que contam no andamento):
//        com alguma pendência, a espécie não pode ser marcada como Concluído
function pendSp(s){const R=[],T=s.tasks.filter(t=>t.s!==STAT[2]).map(t=>"“"+t.t+"”");
 if(typeof mxOf==="function")mxOf(s).forEach(({m,t})=>{const[a,b]=mxDone(m,t);if(b&&a<b)T.push("matriz “"+m.n+"” ("+a+"/"+b+")")});
 if(T.length)R.push(pl(T.length,"atividade em aberto","atividades em aberto")+": "+T.join("; "));
 const C=[];let n=0;const q=(r,nm)=>{const k=r[1]-r[0];if(k>0){C.push(nm+" "+k);n+=k}};
 if(secOn(s,"dp"))q(cntP(s),"dissecção");if(secOn(s,"hb"))q(cntDN(s.hab,[["x"]]),"habitus");if(secOn(s,"me"))q(cntDN(s.me,STEPS_ME),s.tp===IMG?"estruturas":"morfologia externa");
 if(s.mol&&secOn(s,"mo")&&(s.mol.ms.length||s.mol.a||s.mol.e)){let d=0,t=0;const ad=([a,b])=>{d+=a;t+=b};ad(cntDN([s.mol],MOLA));s.mol.ms.forEach(m=>ad(cntDN([m],m.g?[["l"]]:MOLST)));q([d,t],"molecular")}
 if(n)R.push(pl(n,"etapa pendente","etapas pendentes")+" ("+C.join(", ")+")");
 return R}
// [v1.2] campos da espécie (nome, material, dissecção, notas) · [v1.5] prazo · [v1.8] situação e prioridade · [v2.1] autor, ano e combinação
// [v2.3] caixinha "espécie sem nome" e "Tipo de estudo" (dissecção completa/parcial ou só morfologia externa)
// [v2.5] sem o campo "Material disponível": o material fica na seção Material (próprio e de empréstimo)
// [v2.7] situação e prioridade "Igual ao gênero", acesso ao material e seções desta espécie; "Apenas dados" esconde
//        prioridade, tipo de estudo e prazo
const IGS=g=>"Igual ao gênero ("+g.st+")";
const sttOf=(g,v)=>v.st===IGS(g)?g.st:v.st;   // situação escolhida no formulário (resolvida)
const sForm=(g,s)=>[{k:"n",l:"Nome da espécie (só o epíteto, ex.: punctatus; sem nome: sp. 1, sp. nov. A)"},{k:"un",l:"Espécie ainda sem nome (sp., sp. nov., morfoespécie): o nome não fica em itálico",t:"chk"},{k:"au",l:"Autor (opcional)"},{k:"an",l:"Ano (opcional)"},{k:"cb",l:"Combinação",t:"sel",o:CBO},
 {k:"tsp",l:"Espécie-tipo do gênero (só uma por gênero)",t:"chk"},   // [v2.8]
 {k:"st",l:"Situação",t:"sel",o:[IGS(g)].concat(GST)},
 {k:"p",l:"Prioridade",t:"pick",o:[["","Igual ao gênero"+(g.p&&g.st!==DAD?" ("+g.p.toLowerCase()+")":"")]].concat(PRIO.map((x,i)=>[x,x,PCOL[i]])),vis:v=>sttOf(g,v)!==DAD},
 {k:"tp",l:"Tipo de estudo",t:"sel",o:TPO.map(x=>x[1]),vis:v=>sttOf(g,v)!==DAD,on:el=>tpOn(el,s,g)},
 // [v2.10] lâminas permanentes ou só temporárias (aparece quando as etapas ligadas dependem disso)
 {k:"lm",l:"Lâminas",t:"pick",o:[["","Automático ("+(lmAuto(s)?"permanentes":"só temporárias")+")"],["p","Permanentes"],["t","Só temporárias"]],vis:v=>sttOf(g,v)!==DAD&&lmMat()&&(!("s_dp" in v)||!!v.s_dp)},
 ...pzF(v=>sttOf(g,v)!==DAD,s),   // [v2.9] três prazos · [v2.10] um prazo por etapa (s: as etapas seguem as peças da espécie)
 {k:"secs",l:"Seções desta espécie",t:"cks",o:secCks(k=>secUp(s,k,g),secOnd(g),SECN),x:"As seções desligadas nas Configurações ou no gênero aparecem aqui para você ligar só nesta espécie. Material-tipo, material, distribuição, atividades e notas não se escondem por espécie. O material (próprio, de empréstimo ou indisponível) fica na seção Material."},   // [v2.9.3]
 {k:"nt",l:"Notas",t:"area"}];
// [v2.9] CAMPOS DOS PRAZOS (Editar espécie e janela "Prazos" da Sequência): data, ✕ e "↔ flexível" numa linha
//        ok(v) = mostrar os prazos? · s = espécie: sem as caixinhas de seções no formulário, as etapas seguem a espécie
// [v2.10] um campo para cada prazo possível; aparecem só os que valem com o que está escolhido na janela (seções,
//         tipo de estudo e lâminas). pmV = a espécie fica com lâminas permanentes?
const pmV=(v,s)=>{const m="lm" in v?v.lm:(s?s.lm:"");return m==="p"?true:m==="t"?false:lmAuto(s)};
const pzOn=(v,k,s)=>{const sh=x=>("s_"+x) in v?!!v["s_"+x]:(s?secShown(s,x):true);   /* [v2.9.3] a caixinha já diz se vale */
 if(k==="h")return sh("hb");if(k==="me")return sh("me");if(!sh("dp"))return false;
 return pzGrps(stCols(s||{parts:[]},pmV(v,s))).some(G=>G[0].k===k)};
const pzLab=(v,k,s)=>{const tp=v.tp!==undefined?tpV(v.tp):s&&s.tp;
 if(k==="h")return"Prazo · "+(tp===IMG?"imagens de habitus":"fotografia de habitus");
 if(k==="me")return"Prazo · "+(tp===IMG?"estruturas nas imagens":"morfologia externa (exame, ilustração e fotos)");
 const G=pzGrps(stCols(s||{parts:[]},pmV(v,s))).find(G=>G[0].k===k);return"Prazo · "+(G?grpNm(G):(S.stg.find(x=>x.k===k)||{n:k}).n).toLowerCase()};
const pzAll=()=>["h"].concat(S.stg.filter(x=>x.on).map(x=>x.k),["me"]);
const pzF=(ok,s)=>pzAll().map(k=>({k:"z"+k,fk:"f"+k,t:"dz",lf:v=>pzLab(v,k,s),vis:v=>(!ok||ok(v))&&pzOn(v,k,s)}));
const pzVals=(s,o)=>{pzAll().forEach(k=>{const z=pzG(s,k);o["z"+k]=z.d;o["f"+k]=z.fx?"1":""});return o};
const pzSave=(s,v)=>pzAll().forEach(k=>{if(!(("z"+k) in v))return;const d=v["z"+k]||"";if(!d&&!(s.pz&&s.pz[k]))return;const z=pzG(s,k,1);if(d!==z.d)delete z.sqo;z.d=d;z.fx=d&&v["f"+k]?1:0});
// [v2.8] trocar o tipo de estudo marca as seções que combinam com ele (dá para mudar antes de salvar)
// [v2.9.3] só marca a seção que vale para a espécie (ligada nas Configurações/no gênero, ou ligada nela)
function tpOn(el,s,g){const t=tpV(el.value),ext=t===ME||t===IMG,a=$('#modal [name="s_dp"]'),b=$('#modal [name="s_me"]'),ok=k=>!!(s&&s.son&&s.son[k])||(s?secUp(s,k,g):secG(g,k));
 if(a)a.checked=ok("dp")&&(!ext||!!(s&&s.parts.length));if(b)b.checked=ok("me")&&(ext||!!(s&&s.me.length))}
const spVals=(g,s)=>{const o=pzVals(s,{lm:s.lm||"",n:s.n,un:s.un?"1":"",au:s.au,an:s.an,cb:s.cn?CBO[1]:CBO[0],tsp:s.tsp?"1":"",st:s.st||IGS(g),p:s.p||"",tp:tpL(s.tp),nt:s.nt});   // [v2.9] três prazos
 SECS.forEach(([k])=>{o["s_"+k]=(k==="dp"||k==="me"?secShown(s,k):secOn(s,k))?"1":""});return o};   // [v2.9.3] como está valendo
function spSave(g,s,v){if("lm" in v)s.lm=v.lm||"";   // [v2.10]
 Object.assign(s,{n:v.n,un:v.un||SPUN.test(v.n)?1:0,au:v.au,an:v.an,cn:v.cb===CBO[1]?1:0,st:v.st===IGS(g)?"":v.st,p:v.p||"",tp:tpV(v.tp),nt:v.nt});
 s.pz=s.pz||{h:{d:"",fx:0},me:{d:"",fx:0}};pzSave(s,v);   // [v2.9] três prazos · [v2.10] um por etapa
 // [v2.8] espécie-tipo: só uma por gênero (marcar outra desmarca a anterior)
 if(v.tsp){if(!s.tsp&&g.spp.some(x=>x!==s&&x.tsp)){g.spp.forEach(x=>{if(x!==s)x.tsp=0});toast("A espécie-tipo agora é "+abbr(g,s.n))}s.tsp=1}else s.tsp=0;
 // [v2.7] seções desta espécie · [v2.8] dissecção e morfologia externa: guarda só o que foge do padrão do tipo de estudo
 // [v2.9.3] e só o que foge do que vem do gênero/Configurações: son = ligada só nela, hid = desligada só nela
 s.hid=s.hid||{};s.shw=s.shw||{};s.son=s.son||{};
 SECS.forEach(([k])=>{if(!(("s_"+k) in v))return;const on=!!v["s_"+k],u=secUp(s,k,g),dx=k==="dp"||k==="me";delete s.hid[k];delete s.shw[k];delete s.son[k];
  if(on&&!u)s.son[k]=1;if(!on&&u&&(!dx||secDef(s,k)))s.hid[k]=1;if(on&&dx&&!secDef(s,k))s.shw[k]=1})}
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
 // [v2.9] vários de uma vez: "Pronoto, Élitros; Pernas"
 const o=own(),N=splitN(v);if(!N.length)return;if(el.dataset.hab)N.forEach(n=>o.hab.push(Object.assign({n,x:0},imgW(o))));else if(el.dataset.me)N.forEach(n=>pAdd(o.me,pNorm(n),imgW(o)));else if(el.dataset.pa)N.forEach(n=>{const m=pNorm(n);pAdd(o.parts,m,Object.assign(pDef(m),imgW(o)))});/* [v2.10] 📍 e asa do modelo */else return;   // [v2.8] "Por imagens": linha nova já vem da internet
 if(N.length>1)toast(N.length+" linhas acrescentadas");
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
 // [v2.8] espécie-tipo, prazo flexível e seções que seguem o tipo de estudo; sem "Acesso ao material" (agora na seção Material)
 addSp(){const g=gen(V.f,V.g),dd=g.st===DAD,tp=tpMais(g),ext=tp===ME||tp===IMG,v0={st:IGS(g),p:"",tp:tpL(tp),cb:CBO[0]};SECS.forEach(([k])=>{v0["s_"+k]=!secG(g,k)||dd&&SVO.some(x=>x[0]===k)&&k!=="at"?"":k==="dp"?(ext?"":"1"):k==="me"?(ext?"1":""):"1"});   // [v2.9.3] como vale no gênero
  form("Nova espécie",sForm(g),v0,v=>{if(!v.n)return toast("Informe o nome");if(spDup(g,v.n))return;const s={id:uid(),parts:[],hab:[],me:[],tasks:[],nts:[]};spSave(g,s,v);g.spp.push(s);done()})},
 // [v2.8] Concluído só sem pendências (o aviso diz o que falta)
 editSp(){const g=gen(V.f,V.g),s=own();form("Editar espécie",sForm(g,s),spVals(g,s),v=>{if(!v.n)return toast("Informe o nome");if(sttOf(g,v)===GST[4]&&spStt(g,s)!==GST[4]){const P=pendSp(s);if(P.length)return pendWarn(P)}if(spDup(g,v.n,s))return;spSave(g,s,v);done()},()=>conf("Excluir a espécie "+s.n+" e todo o seu progresso?","Excluir",()=>rm("Espécie excluída",()=>{g.spp=g.spp.filter(x=>x!==s);V.s=null})),"",[{l:"Mover para outro gênero",f:()=>mvSp(g,s)}])},
 // [v2.7] limpar a tabela inteira (peças, estruturas ou habitus), com desfazer
 clr(el){const s=own(),k=el.dataset.i,L=s&&s[k];if(!L||!L.length)return;const nm={parts:"peças",me:"estruturas",hab:"posições de habitus"}[k];conf("Apagar as "+L.length+" "+nm+" desta espécie, com tudo o que foi marcado nelas?","Apagar",()=>rm("Tabela limpa",()=>{s[k]=[]}))},
 // [v1.2] peças (marcar etapa, remover, adicionar, dissecção completa ♂/♀) e habitus
 pt(el){const[i,k]=el.dataset.i.split("|"),p=own().parts[+i];p[k]=nxt(p[k]);save();render()},   // [v2.1] guarda a data em vez de 1 · [v2.4] 3 estados
 dp(el){const o=own(),i=+el.dataset.i;rm("Peça removida",()=>{o.parts.splice(i,1)})},
 ap(el){const s=own(),n=el.dataset.i;pAdd(s.parts,n,Object.assign(pDef(n),imgW(s)));save();render()},   // [v2.3] entra junto do seu grupo · [v2.10] 📍 e asa
 apall(el){const s=own(),x=el.dataset.i==="M"?"♀":"♂";S.tpl.parts.forEach(n=>{if(!n.includes(x)&&!s.parts.some(p=>p.n===n))pAdd(s.parts,n,Object.assign(pDef(n),imgW(s)))});save();render()},
 // [v2.3] morfologia externa: marcar etapa, remover, adicionar uma ou todas as estruturas
 mt(el){const[i,k]=el.dataset.i.split("|"),p=own().me[+i];p[k]=nxt(p[k]);save();render()},
 dm(el){const o=own(),i=+el.dataset.i;rm("Estrutura removida",()=>{o.me.splice(i,1)})},
 am(el){const s=own();pAdd(s.me,el.dataset.i,imgW(s));save();render()},
 amall(){const s=own();S.tpl.me.forEach(n=>{if(!s.me.some(p=>p.n===n))pAdd(s.me,n,imgW(s))});save();render()},
 hb(el){const h=own().hab[+el.dataset.i.split("|")[0]];h.x=nxt(h.x);save();render()},
 dh(el){const o=own(),i=+el.dataset.i;rm("Posição de habitus removida",()=>{o.hab.splice(i,1)})},
 ah(el){const s=own();s.hab.push(Object.assign({n:el.dataset.i,x:0},imgW(s)));save();render()},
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
 // [v2.8] janela da linha (habitus, peça ou estrutura): editar e nova imagem da internet
 rwe(el){const[k,i]=el.dataset.i.split("|"),s=own(),x=s&&s[k]&&s[k][+i];if(x)rowForm(s,k,x)},
 rwn(el){const s=own(),k=el.dataset.i;if(!s||!s[k])return;rowForm(s,k,k==="hab"?{n:"Dorsal",x:0,w:1}:{n:"",w:1},1)},
});
