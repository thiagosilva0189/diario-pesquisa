// =====================================================================
// Diário de Pesquisa — dados.js: A BASE DO APP
// Listas fixas (situações, categorias, peças, modelos de 1 clique), pequenas
// ferramentas usadas em todo o app, os dados salvos (S) e a tela atual (V),
// salvar e desfazer, migração de dados antigos (fix), janela de formulário,
// barra de progresso e nomes científicos. As ações de cada parte (A) começam
// aqui e são completadas nos outros arquivos.
// Ordem dos arquivos e histórico de versões: js/versao.js
// =====================================================================

// ===== 1. LISTAS FIXAS (situações, categorias, peças, modelos) =====
// [v1.1] nome do espaço onde os dados ficam salvos no aparelho
const KEY="diario-pesquisa-v1";
const THK="diario-tema";   // [v2.1] tema escolhido no menu (guardado à parte, fora do backup)
// [v1.0] situações das atividades (STAT), situações do gênero (GST) e prioridades (PRIO)
const STAT=["A fazer","Em execução","Concluída"];
// [v2.7] + "Apenas dados" (táxon só para a lista taxonômica: sem prioridade, sem tipo de estudo e fora do planejamento)
const GST=["Potencial","Planejado","Em andamento","Pausado","Concluído","Apenas dados"];
const DAD="Apenas dados";
// [v2.7] prioridade em 5 níveis (PMED = a do meio, usada como padrão)
const PRIO=["Muito alta","Alta","Média","Baixa","Muito baixa"],PMED="Média";
// [v1.0] categorias de atividades · [v1.3?] Coleta e Montagem de espécimes (atividades sem família) · [v2.3] Morfologia externa
const CATS=["Revisão bibliográfica","Material / empréstimos","Coleta","Triagem e identificação","Montagem de espécimes","Morfologia externa","Dissecção","Genitália / preparação","Fotografia / montagem","Ilustração","Morfometria","Matriz de caracteres","Molecular","Análise filogenética","Descrição / redescrição","Mapas e distribuição","Escrita","Revisão e submissão","Outra"];
// [v1.2] categorias que só valem para um nível
// [v2.10] as etapas de cada peça dissecada (antes fixas: D L I F) agora são escolhidas em Configurações › Etapas da
//         dissecção (STGD, logo abaixo)
const ONLY_S = ["Dissecção","Genitália / preparação","Fotografia / montagem"];   // só espécie
const ONLY_G = ["Matriz de caracteres","Análise filogenética"];                 // só gênero
// [v2.10] ETAPAS DA DISSECÇÃO, configuráveis (Configurações › Etapas da dissecção). Cada etapa ligada vira uma coluna
//         na tabela de peças, um prazo na espécie e uma fila na Bancada. S.stg guarda a lista na ordem escolhida.
// k = campo guardado em cada peça · s = sigla da coluna · n = nome · v = como fica a peça ("dissecada") ·
// q = nome da fila da Bancada · pl = nome no cartão Produção
// sc = peças em que a etapa vale: a todas · pe só as marcadas com 📍 (posição específica) · pt 📍 nas espécies com
//      lâminas permanentes e todas nas só temporárias · wg só peças de asa
// tl = tipo de lâmina da espécie: "" as duas · p só espécies com lâminas permanentes · t só as de lâminas temporárias
// lam = etapa de lâmina (a peça de asa usa a Montagem das asas no lugar dela, quando essa etapa está ligada)
// rg = registro (ilustração, foto): também vale na imagem obtida 🌐, e um registro não espera pelo outro
// jp = o prazo vai junto com o da etapa anterior · u = etapa criada por você · on = ligada
const STGD=[
 {k:"d",s:"D",n:"Dissecção",v:"dissecada",q:"Dissecar",pl:"Peças dissecadas",sc:"a"},
 {k:"l",s:"L",n:"Lâmina",v:"lâmina montada",q:"Lâmina",pl:"Peças em lâmina",sc:"a",lam:1},
 {k:"lt",s:"LT",n:"Lâmina temporária",v:"em lâmina temporária",q:"Lâm. temporária",pl:"Em lâmina temporária",sc:"pt",lam:1},
 {k:"ps",s:"P",n:"Registro na posição específica",v:"registrada na posição específica",q:"Posição específica",pl:"Registradas na posição específica",sc:"pe"},
 {k:"np",s:"N",n:"Nova posição",v:"na nova posição",q:"Nova posição",pl:"Na nova posição",sc:"pe",tl:"t"},
 {k:"lp",s:"LP",n:"Lâmina permanente",v:"em lâmina permanente",q:"Lâm. permanente",pl:"Em lâmina permanente",sc:"a",tl:"p",lam:1},
 {k:"as",s:"A",n:"Montagem das asas",v:"asa montada",q:"Asas",pl:"Asas montadas",sc:"wg"},
 {k:"r",s:"R",n:"Registro",v:"registrada",q:"Registro",pl:"Peças registradas",sc:"a",rg:1},
 {k:"i",s:"I",n:"Ilustração",v:"ilustrada",q:"Ilustrar",pl:"Peças ilustradas",sc:"a",rg:1},
 {k:"f",s:"F",n:"Fotografia",v:"fotografada",q:"Fotografar",pl:"Peças fotografadas",sc:"a",rg:1}];
// modos prontos: Enxuto (o de antes: D L I F, com o prazo da lâmina junto com o da dissecção e o da foto junto com o
// da ilustração) e Completo (lâminas temporárias e permanentes, posição específica, nova posição, asas e registro)
const STPRE={e:["d","l","i","f"],c:["d","lt","ps","np","lp","as","r"]},STJP={e:{l:1,f:1},c:{}};
const STRES=["n","w","t","src","pe","wg","h","me","e","mi","mf","x"];   // campos da peça e filas que uma etapa nova não pode usar como código
function stgPreset(m){const on=STPRE[m],cus=(S.stg||[]).filter(x=>x.u);
 return on.map(k=>Object.assign({},STGD.find(x=>x.k===k),{on:1,jp:STJP[m][k]?1:0})).concat(STGD.filter(x=>!on.includes(x.k)).map(x=>Object.assign({},x,{on:0,jp:0})),cus.map(x=>Object.assign({},x,{on:0})))}
const stgOn=()=>S.stg.filter(x=>x.on);
const stT=x=>[x.k,x.s,x.n,x.v];   // no formato das outras tabelas: [campo, sigla, nome, palavra]
const WEB=["f","r"];               // numa imagem obtida 🌐, a etapa que é a própria obtenção da imagem
const stgMode=()=>{const L=stgOn().map(x=>x.k+(x.jp?"+":"")).join(",");return["e","c"].find(m=>STPRE[m].map(k=>k+(STJP[m][k]?"+":"")).join(",")===L)||"m"};
// [v2.3] MORFOLOGIA EXTERNA: estudo sem dissecção. Etapas de cada estrutura externa:
const STEPS_ME=[["e","E","Examinada"],["i","I","Ilustrada"],["f","F","Fotografada"]];
// [v2.3] tipo de estudo da espécie (e padrão do gênero): [valor guardado, texto no formulário]
// [v2.8] + "Por imagens": espécie estudada só por imagens (da internet ou fotografias), sem exemplares
// [v2.9] texto: "literatura ou fotografias" (no lugar de "internet ou fotografias")
const ME="Morfologia externa",IMG="Imagens";
const TPO=[["Não definida","Não definido"],["Completa","Dissecção completa"],["Parcial","Dissecção parcial"],[ME,"Só morfologia externa (sem dissecção)"],[IMG,"Por imagens (sem exemplares: literatura ou fotografias)"]];
const tpL=v=>{const o=TPO.find(x=>x[0]===v);return o?o[1]:TPO[0][1]};    // valor → texto
const tpV=l=>{const o=TPO.find(x=>x[1]===l);return o?o[0]:TPO[0][0]};    // texto → valor
// [v2.3] nomes que indicam espécie ainda sem nome (sp. 1, sp. nov. A, morfoespécie 3)
const SPUN=/^(sp(\.|\s|$|\d)|morfoesp)/i;
const tpChip=v=>v===ME?ME:v===IMG?"Estudo por imagens":v==="Completa"||v==="Parcial"?"Dissecção "+v.toLowerCase():"Estudo não definido";
// [v2.4] CONFIGURAÇÕES padrão: s.. = seções da espécie · sug = sugestões do modelo · na = etapa "não será realizada"
//        grpv = exibição dos subgrupos · hoje/prod = cartões do Painel · xi = antecedência dos ‼ · fer = feriados
//        reg = etapas concluídas no calendário · rem = aviso do Google Agenda
// [v2.5] sat = atos nomenclaturais · snv = checklist da espécie nova/gênero novo · slo = material · nvt = cartão Novidades taxonômicas
// [v2.6] fila = cartão Fila de bancada · rit = Ritmo e previsão (Painel e previsão no gênero/espécie) · tlcd = contagens na linha do tempo
// [v2.7] fqd = desempate da fila (p prazo, m menos etapas, M mais etapas, a ordem alfabética) · rtm/rtd = previsão pelos dias
//        trabalhados (a) ou por um nº fixo de dias por semana (f, rtd dias) · fol = folgas da escala junto dos prazos ·
//        fig = figura do app (grupo de estudo) · ui = interface compacta (c) · gvw = aba Grupos mostra todos (t) ou só os em estudo (e)
// [v2.8] regw = buscas de imagens (internet) no calendário
// [v2.10] lmat = decidir pelo material se a espécie tem lâminas permanentes (só empréstimo → só temporárias)
const DCFG={lmat:1,sty:1,sdi:1,shb:1,sdp:1,sme:1,smo:1,sta:1,snt:1,sug:1,na:1,grpv:"lista",hoje:1,prod:1,xi:30,fer:1,reg:1,rem:"900",sat:1,snv:1,slo:1,nvt:1,fila:1,rit:1,tlcd:1,fqd:"p",rtm:"a",rtd:3,fol:0,fig:"col",ui:"",gvw:"t",regw:1};
// [v1.2] níveis dos modelos · [v1.3] "Família / geral" e "Todos os níveis"
const LV = {g:"Só gênero", s:"Só espécie", gs:"Gênero e espécie", f:"Família / geral", gsf:"Todos os níveis"};
// [v1.5] cores por situação e por prioridade
// [v2.7] "Apenas dados" com etiqueta tracejada (dad); prioridades: muito alta vermelho … muito baixa cinza
const GCOL=["gray","purple","blue","orange","green","dad"],PCOL=["red","orange","yellow","green","gray"];   // cores: situação do gênero e prioridade
const gc=v=>GCOL[GST.indexOf(v)]||"gray",pc=v=>PCOL[PRIO.indexOf(v)]||"";
const pIdx=p=>{const i=PRIO.indexOf(p);return i<0?9:i};   // [v2.7] posição da prioridade (sem prioridade vai por último)
// [v2.7] a espécie segue a situação e a prioridade do gênero quando as dela estão vazias ("Igual ao gênero")
const spStt=(g,s)=>s.st||g.st||GST[0];
const spPri=(g,s)=>spStt(g,s)===DAD?"":s.p||g.p||"";
// [v1.3] categorias de escrita: aceitam seções/subitens com nome
const WR=["Escrita","Revisão e submissão"];
// [v2.1] combinação do nome da espécie (Código Internacional de Nomenclatura Zoológica, art. 51.3):
// se a espécie está hoje em outro gênero que não o original, autor e ano vão entre parênteses
const CBO=["Original","Nova combinação (autor e ano entre parênteses)"];
// [v2.1] ordens de insetos da família e seus ícones (para incluir outra ordem: acrescente aqui e em ICO)
const ORD=[["Coleoptera","col"],["Lepidoptera","lep"],["Diptera","dip"],["Hymenoptera","hym"],["Hemiptera","hem"]];
const OUTRA="Outra / não informada";
// [v2.1] desenhos (SVG) dos ícones das ordens e da alça de arrastar (GRIP)
const SV=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const ICO={
 col:SV('<path d="M11.1 4.8 9.4 2.7M12.9 4.8l1.7-2.1"/><ellipse cx="12" cy="6" rx="1.9" ry="1.4"/><rect x="8.3" y="7.9" width="7.4" height="2.8" rx="1.1"/><path d="M12 11.3c-3.3 0-4.5 1.7-4.5 4.4 0 3.3 2 5.6 4.5 5.6s4.5-2.3 4.5-5.6c0-2.7-1.2-4.4-4.5-4.4zM12 11.3v10M8.4 9.4 6 8.3l-.8-1.7M15.6 9.4 18 8.3l.8-1.7M7.6 13.5l-2.8-.4-1 1.6M16.4 13.5l2.8-.4 1 1.6M8 17.6l-2.4 1.1-.3 2M16 17.6l2.4 1.1.3 2"/>'),
 lep:SV('<path d="M12 7.6v10.6M11.5 5.5 10 2.8M12.5 5.5 14 2.8"/><circle cx="12" cy="6.4" r="1"/><path d="M11.3 9C9.6 5.6 6.2 3.7 4.3 4.6c-1.6.8-.9 4.8 2.1 6.6 1.6.9 3.4 1 4.9.4M12.7 9c1.7-3.4 5.1-5.3 7-4.4 1.6.8.9 4.8-2.1 6.6-1.6.9-3.4 1-4.9.4M11.3 12.8c-2.4-.4-5.2.6-5.8 2.7-.6 2.2 1.4 3.6 3.2 2.8 1.4-.6 2.4-2.4 2.6-3.6M12.7 12.8c2.4-.4 5.2.6 5.8 2.7.6 2.2-1.4 3.6-3.2 2.8-1.4-.6-2.4-2.4-2.6-3.6"/>'),
 dip:SV('<circle cx="12" cy="5.9" r="1.7"/><ellipse cx="12" cy="9.9" rx="2.3" ry="2.1"/><ellipse cx="12" cy="15.6" rx="1.8" ry="3.3"/><ellipse cx="15.9" cy="13.4" rx="1.7" ry="4.5" transform="rotate(-38 15.9 13.4)"/><ellipse cx="8.1" cy="13.4" rx="1.7" ry="4.5" transform="rotate(38 8.1 13.4)"/><path d="M10 9.2 7.4 7.8 6.8 5.9M14 9.2l2.6-1.4.6-1.9"/>'),
 hym:SV('<path d="M11.2 4 9.4 2.2M12.8 4l1.8-1.8"/><circle cx="12" cy="5.3" r="1.5"/><ellipse cx="12" cy="9" rx="1.8" ry="1.9"/><path d="M12 10.9v1.1"/><ellipse cx="12" cy="16.3" rx="2.4" ry="4.1"/><path d="M9.8 15.1h4.4M9.9 17.7h4.2"/><ellipse cx="16.3" cy="9.6" rx="4.2" ry="1.5" transform="rotate(-20 16.3 9.6)"/><ellipse cx="7.7" cy="9.6" rx="4.2" ry="1.5" transform="rotate(20 7.7 9.6)"/>'),
 hem:SV('<path d="M11.3 5.2 9.7 2.6M12.7 5.2l1.6-2.6M10.9 6.9l.4-1.8h1.4l.4 1.8"/><path d="M12 6.9c-2.6 0-5.3.6-6.2 1.8l1 7.3L12 21l5.2-5 1-7.3c-.9-1.2-3.6-1.8-6.2-1.8z"/><path d="M6 10.4c3.9-.8 8.1-.8 12 0M9.4 10.4l2.6 6 2.6-6M6.2 12 3.9 13.2M17.8 12l2.3 1.2M6.6 14.8l-2 2M17.4 14.8l2 2"/>'),
 oth:SV('<circle cx="12" cy="4.6" r="2.1" fill="currentColor"/><path d="M12 6.7V13M12 17.6v4"/><rect x="7.2" y="13" width="9.6" height="4.6" rx=".8"/>'),
 // [v2.7] outros grupos de estudo (figura do app): aranhas, peixes, aves, plantas e lupa (qualquer grupo)
 ara:SV('<ellipse cx="12" cy="9.2" rx="2.4" ry="2.2"/><ellipse cx="12" cy="15.6" rx="3.1" ry="3.9"/><path d="M10.1 8.2 7.4 4.6 5.2 5.4M9.8 9.4 5.6 7.9 3.6 9.6M9.9 10.5 5.9 12.6 4.6 15.8M10.6 11.1 7.9 15.4 7.3 19.2M13.9 8.2l2.7-3.6 2.2.8M14.2 9.4l4.2-1.5 2 1.7M14.1 10.5l4 2.1 1.3 3.2M13.4 11.1l2.7 4.3.6 3.8"/>'),
 pei:SV('<path d="M3.6 12c2.1-3.3 5.1-4.9 8.3-4.9 2.7 0 4.8 1.3 6.1 3.3L21 8.2v7.6l-3-2.2c-1.3 2-3.4 3.3-6.1 3.3-3.2 0-6.2-1.6-8.3-4.9z"/><circle cx="7.6" cy="11.2" r=".9" fill="currentColor" stroke="none"/><path d="M10.6 9.4c.9 1.7.9 3.5 0 5.2M12.6 7.2l1.2-2.2M13 16.8l.8 2"/>'),
 ave:SV('<path d="M3.5 13.6c2.4.9 4.8.6 6.6-1l3.1-4.4c.8-1.2 2-1.8 3.3-1.8 1.6 0 2.8 1 3.2 2.4l1.8.9-1.9.7c-.3 4.2-3.6 7.3-8 7.3H8.6z"/><path d="M9.3 12.6 7 8.6c2.7-.4 5 .5 6.4 2.2M11.6 17.7l-.6 2.8M14 17.4l.3 3.1"/><circle cx="16.6" cy="8.6" r=".7" fill="currentColor" stroke="none"/>'),
 pla:SV('<path d="M5.2 18.8C5 10.6 10.2 5.3 18.9 5c.4 8.7-4.9 13.9-13.7 13.8z"/><path d="M5.2 18.8 14 10M9.4 14.6l3.3.2M11.6 12.4l.1-3.1M7.3 16.7l1 .1M5.2 18.8 3.6 20.6"/>'),
 gen:SV('<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5.2 5.2M8 8.3c.7-.8 1.7-1.2 2.7-1.2"/>')
};
// [v2.7] FIGURA DO APP: o grupo de estudo escolhido troca o logo, o ícone da aba Grupos e a figura das telas vazias
const FIG=[["col","Besouros"],["lep","Borboletas e mariposas"],["dip","Moscas e mosquitos"],["hym","Abelhas, vespas e formigas"],["hem","Percevejos e cigarras"],["oth","Insetos em geral"],["ara","Aranhas e ácaros"],["pei","Peixes"],["ave","Aves"],["pla","Plantas"],["gen","Qualquer grupo (lupa)"]];
const figK=()=>FIG.some(x=>x[0]===S.cfg.fig)?S.cfg.fig:"col";
const GRIP='<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>';
// Modelos padrão (editáveis na aba Modelos): peças, posições de habitus e atividades
// [v1.2] peças da dissecção completa, posições de habitus e atividades padrão
// [v1.3] últimas 5 atividades (lv:"f"): coleta, triagem, montagem, capítulo de livro e tese
// [v2.3] terminália em subitens: "Grupo › subitem" (ex.: "Terminália ♂ › T8"); estruturas de morfologia externa (me)
const defTpl = () => ({
  parts: ["Antena","Labro","Mandíbulas","Maxilas","Lábio","Perna protorácica","Perna mesotorácica","Perna metatorácica","Asa metatorácica","Metendosternito","Terminália ♂ › T8","Terminália ♂ › S8","Terminália ♂ › Cápsula genital (T9, S9 e T10)","Edeago ♂ (tegmen e lobo médio)","Terminália ♀ › T8","Terminália ♀ › S8","Ovipositor ♀","Espermateca ♀"],
  hab: ["Dorsal","Lateral","Frontal","Ventral"],
  pe: [],   // [v2.10] peças que já entram marcadas com 📍 (registro em posição específica)
  me: ["Cabeça","Antenas","Olhos","Peças bucais (vista externa)","Pronoto","Prosterno e processo prosternal","Escutelo","Élitros","Mesoventrito","Metaventrito","Pernas","Abdômen (ventritos)"],
  // [v2.4] marcadores moleculares mais usados em filogenias de besouros (mitocondriais, nucleares e genômicos)
  mk: ["COI","COII","16S rRNA","12S rRNA","cytb","18S rRNA","28S rRNA","CAD","wingless (wg)","EF-1α","ArgK","PEPCK","H3","Mitogenoma","Genoma","Transcriptoma","UCEs"],
  tk: [
    {c:"Revisão bibliográfica", t:"Levantar descrições originais e literatura", lv:"gs", b:[]},
    {c:"Material / empréstimos", t:"Solicitar empréstimos de material e tipos", lv:"gs", b:["Listar coleções","Enviar pedidos","Registrar recebimento"]},
    {c:"Triagem e identificação", t:"Triagem e morfoespécies", lv:"g", b:[]},
    {c:"Morfologia externa", t:"Estudo da morfologia externa", lv:"gs", b:[]},
    {c:"Matriz de caracteres", t:"Matriz de caracteres morfológicos", lv:"g", b:[]},
    {c:"Análise filogenética", t:"Análises filogenéticas", lv:"g", b:[]},
    {c:"Mapas e distribuição", t:"Mapas de distribuição", lv:"gs", b:[]},
    {c:"Descrição / redescrição", t:"Descrição e diagnose", lv:"gs", b:["Diagnose","Descrição","Material examinado","Etimologia"]},
    {c:"Escrita", t:"Redação do manuscrito", lv:"gs", b:["Introdução","Material e métodos","Resultados","Discussão"]},
    {c:"Coleta", t:"Coleta de campo", lv:"f", b:[]},
    {c:"Triagem e identificação", t:"Triagem de material (várias famílias)", lv:"f", b:[]},
    {c:"Montagem de espécimes", t:"Montagem de espécimes", lv:"f", b:[]},
    {c:"Escrita", t:"Capítulo de livro", lv:"f", b:[]},
    {c:"Escrita", t:"Redação da tese", lv:"f", b:[]}
  ]
});

// ===== 2. FERRAMENTAS (pequenas funções usadas em todo o app) =====
// [v1.0] ferramentas básicas: achar elemento, proteger texto, criar código, data de hoje, formatar data
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const fmt=d=>d.split("-").reverse().join("/");
// [v1.0] cria uma atividade · [v1.5] prioridade (p)
const mk=(t,c,s,d,nt,b,p)=>({id:uid(),t,c,s:s||STAT[0],d:d||"",nt:nt||"",p:p||"",b:(b||[]).map(x=>({id:uid(),t:x,x:0}))});
// [v2.1] soma n dias a uma data "AAAA-MM-DD"
const addD=(ds,n)=>{const d=new Date(ds+"T12:00:00");d.setDate(d.getDate()+n);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
// [v2.1] texto sem acentos e em minúsculas (para a busca achar "especie" e "espécie")
const nz=s=>String(s==null?"":s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
// [v2.1] autor e ano: "Sharp, 1900" ou "(Sharp, 1900)" se for nova combinação · [v2.3] táxon sem nome não tem autor
const auth=o=>{if(o.un)return"";const a=[o.au,o.an].map(x=>String(x||"").trim()).filter(Boolean).join(", ");return a?(o.cn?"("+a+")":a):""};
const authH=o=>{const a=auth(o);return a?` <span class="au">${esc(a)}</span>`:""};
// [v2.3] peças com subitens: "Terminália ♂ › T8" = grupo "Terminália ♂" + subitem "T8" (também aceita ">")
const pSplit=n=>{const m=String(n).split(/\s*[›>]\s*/);return m.length>1?[m[0],m.slice(1).join(" › ")]:["",String(n)]};
const pNorm=n=>String(n).split(/\s*[›>]\s*/).map(x=>x.trim()).filter(Boolean).join(" › ");
// [v2.9] vários nomes de uma vez: separados por vírgula, ponto e vírgula ou linha (a vírgula dentro de parênteses
//        não separa: "Cápsula genital (T9, S9 e T10)" continua sendo um nome só)
function splitN(v){const out=[];let cur="",dp=0;for(const c of String(v||"")){if(c==="("||c==="[")dp++;else if((c===")"||c==="]")&&dp)dp--;
 if(!dp&&(c===","||c===";"||c==="\n")){if(cur.trim())out.push(cur.trim());cur=""}else cur+=c}if(cur.trim())out.push(cur.trim());return out}
// [v2.3] acrescenta a peça logo depois das outras do mesmo grupo (para o grupo ficar junto na tabela)
// [v2.8] o = dados extras da linha nova (ex.: {w:1} = imagem da internet); devolve a linha criada
function pAdd(list,n,o){const g=pSplit(n)[0],x=Object.assign({n},o||{});let k=-1;if(g)list.forEach((p,i)=>{if(pSplit(p.n)[0]===g)k=i});if(k<0)list.push(x);else list.splice(k+1,0,x);return x}
// [v2.4] estado de uma etapa: data = feita · "na" = não será realizada · vazio = a fazer
const isNA=v=>v==="na";
const isD=v=>!!v&&v!=="na";                                          // feita (com ou sem data)
const isDate=v=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v);  // tem data guardada?
// [v2.4] próximo estado ao tocar na caixinha: vazio → feita (hoje) → não será realizada (opaca) → vazio
const nxt=v=>!v?today():isNA(v)?0:(S.cfg.na?"na":0);
// [v2.4] caixinha de 3 estados (é um botão): a = ação, i = linha, k = etapa, v = valor, lab = nome da etapa
// [v2.8] w = imagem obtida da internet (caixinha azul com globo)
const tcB=(a,i,k,v,lab,w)=>`<button class="tc${w?" web":""}${isNA(v)?" na":isD(v)?" on":""}" data-a="${a}" data-i="${i}|${k}" title="${esc(lab)}${isNA(v)?": não será realizada":isD(v)?(w?": obtida":": feita")+(isDate(v)?" em "+fmt(v):""):""}" aria-label="${esc(lab)}"></button>`;
// [v2.4] conta [feitas, que valem]: as "não será realizada" saem da conta
// [v2.8] peça com imagem da internet (w): D e L não se aplicam · [v2.10] nenhuma etapa da dissecção que não seja registro
function cntDN(L,ST){let d=0,n=0;L.forEach(p=>ST.forEach(x=>{if(p.w&&S.stg.some(y=>y.k===x[0]&&!y.rg))return;const v=p[x[0]];if(!isNA(v)){n++;if(isD(v))d++}}));return[d,n]}
// [v2.4] distribuição: áreas separadas por ";" ou por linha (ex.: Brasil: SP, RJ; Argentina: Misiones)
const areas=t=>String(t||"").split(/[;\n]+/).map(x=>x.trim()).filter(Boolean);
function uniqA(L){const r=[],k=new Set();L.forEach(x=>{const z=nz(x);if(!k.has(z)){k.add(z);r.push(x)}});return r}
// [v2.3] data e hora de um registro: "hoje às 10:32" ou "25/11/2026 às 08:10"
const quando=ts=>{const d=new Date(+ts);if(!+ts||isNaN(d))return"—";const ds=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");return(ds===today()?"hoje":fmt(ds))+" às "+String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")};
// [v1.4] plural: pl(1,"dia","dias") → "1 dia" · pl(3,"dia","dias") → "3 dias"
const pl=(n,a,b)=>n+" "+(n===1?a:b);
// [v1.9] número com 2 dígitos (5 → "05")
const p2=n=>String(n).padStart(2,"0");
// [v1.9] data "AAAA-MM-DD" → nº do dia (para contar dias entre duas datas)
const D8=s=>Date.UTC(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10))/864e5;
// [v2.1] distância até a data: "hoje", "amanhã", "em 5 dias", "atrasado 2 dias"
const rel=ds=>{const n=D8(ds)-D8(today());return n===0?"hoje":n===1?"amanhã":n>1?"em "+n+" dias":"atrasado "+pl(-n,"dia","dias")};

// ===== 3. DADOS SALVOS (S) E TELA ATUAL (V) =====
// [v1.0] dados de exemplo da primeira abertura (depois ganhou: modelos v1.2, ordem e notas v2.1)
function seed(){return{t:0,tpl:defTpl(),f:[{id:uid(),n:"Biphyllidae",ord:"Coleoptera",nt:"Exemplo: edite ou apague.",o:1,g:[{id:uid(),n:"Gênero exemplo",st:"Potencial",p:"Média",sp:"",nt:"Abra o gênero, toque em + Espécie e use os modelos de 1 clique.",tasks:[],spp:[]}]}]}}
// [v1.1] carrega os dados salvos no aparelho (ou usa o exemplo)
let S;try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!S||!Array.isArray(S.f))S=seed();
// [v1.2] fix() nasceu quando os dados ganharam campos novos; a cada versão ganhou uma linha
function fix(){ // completa dados antigos com os campos novos
 // tpl [v1.2] · ge [v1.3] · cd [v1.4] · ag [v1.8] · sc = escala [v1.9] · nts das gerais [v2.1]
 S.tpl=S.tpl||defTpl();S.tpl.me=S.tpl.me||defTpl().me;   // [v2.3] estruturas de morfologia externa
 S.tpl.pe=S.tpl.pe||[];   // [v2.10] peças do modelo que já vêm com 📍
 S.gg=Object.assign({push:1,src:[],cal:"",cals:[],col:"blue",ini:0},S.gg||{});   // [v2.3] opções do Google Agenda (iguais nos dois aparelhos)
 S.cfg=Object.assign({},DCFG,S.cfg||{});S.tpl.mk=S.tpl.mk||defTpl().mk;   // [v2.4] configurações e marcadores moleculares
 S.ge=S.ge||{tasks:[]};S.ge.tasks=S.ge.tasks||[];S.ge.nts=S.ge.nts||[];S.cd=S.cd||[];S.ag=S.ag||[];S.sc=S.sc||{on:0,pat:"",ref:"",pos:1};   // [v2.7] instalação nova começa sem escala
 S.ag.forEach(e=>{e.dd=e.dd||[];e.ex=e.ex||[];   // [v2.4] repetições: dias concluídos (dd) e dias pulados (ex)
  if(e.s===STAT[2]&&!isDate(e.dc)&&isDate(e.d)&&e.d<=today())e.dc=e.d});   // [v2.4] concluída antes de existir a data de conclusão: vale o dia dela
 // família: grp e tasks [v1.3] · nts, ord e pa (subgrupo dentro de subgrupo) [v2.1]
 S.f.forEach(f=>{f.grp=f.grp||[];f.tasks=f.tasks||[];f.nts=f.nts||[];f.vw=f.vw||"";if(f.ord===undefined)f.ord="Coleoptera";
  f.grp.forEach(x=>{x.tasks=x.tasks||[];x.nts=x.nts||[];x.pa=x.pa||"";if(x.pa&&!f.grp.some(y=>y.id===x.pa))x.pa=""});
  f.grp.forEach(x=>{let y=x,k=0;while(y&&y.pa&&k++<12){y=f.grp.find(z=>z.id===y.pa);if(y===x){x.pa="";break}}});   // [v2.1] evita subgrupo dentro de si mesmo
 });
 // [v1.2] migração 3: "Levantar descrições" e "Redação do manuscrito" passam a valer para gênero e espécie
 if((S.v||0)<3){S.tpl.tk.forEach(k=>{if(k.lv==="g"&&(k.t==="Levantar descrições originais e literatura"||k.t==="Redação do manuscrito"))k.lv="gs"});S.v=3}
 // [v1.3] migração 4: acrescenta aos modelos as atividades de família/gerais
 if(S.v<4){defTpl().tk.filter(k=>k.lv==="f").forEach(k=>{if(!S.tpl.tk.some(y=>y.t===k.t))S.tpl.tk.push(k)});S.v=4}
 // [v2.3] migração 5: terminália em subitens, atividade de morfologia externa e espécies "sp." marcadas como sem nome
 if(S.v<5){const OLD="Terminália (esternitos VIII–X, tergitos VIII–XI)",TM=["Terminália ♂ › T8","Terminália ♂ › S8","Terminália ♂ › Cápsula genital (T9, S9 e T10)"],TF=["Terminália ♀ › T8","Terminália ♀ › S8"],P=S.tpl.parts,i=P.indexOf(OLD);
  if(i>=0){P.splice(i,1,...TM.filter(n=>!P.includes(n)));const j=P.findIndex(n=>n.includes("♀"));P.splice(j<0?P.length:j,0,...TF.filter(n=>!P.includes(n)))}
  if(!S.tpl.tk.some(k=>k.c===ME))S.tpl.tk.push(defTpl().tk.find(k=>k.c===ME));
  S.f.forEach(f=>(f.g||[]).forEach(g=>(g.spp||[]).forEach(s=>{if(SPUN.test((s.n||"").trim()))s.un=1;
   const L=s.parts||[],k=L.findIndex(x=>x.n===OLD);if(k<0||["d","l","i","f"].some(x=>L[k][x]))return;   // só troca a peça antiga se nada foi marcado nela
   const m=L.some(x=>x.n.includes("♂")),fe=L.some(x=>x.n.includes("♀"));if(!m&&!fe)return;
   L.splice(k,1,...(m?TM:[]).filter(n=>!L.some(x=>x.n===n)).map(n=>({n})));
   if(fe){const j=L.findIndex(x=>x.n.includes("♀")&&!x.n.startsWith("Terminália"));L.splice(j<0?L.length:j,0,...TF.filter(n=>!L.some(x=>x.n===n)).map(n=>({n})))}})));
  S.v=5}
 // gênero e espécies [v1.2] · situação e prioridade da espécie [v1.8] · nts [v2.1] · est, me [v2.3]
 // [v2.4] dist/dsp (distribuição do gênero), ty (material-tipo), dist, mol (molecular) e op (seções abertas) da espécie
 S.f.forEach(f=>f.g.forEach(g=>{g.tasks=g.tasks||[];g.spp=g.spp||[];g.nts=g.nts||[];g.est=g.est||"";g.dist=g.dist||"";if(g.dsp===undefined)g.dsp=1;g.spp.forEach(s=>{s.parts=s.parts||[];s.me=s.me||[];s.hab=s.hab||[];s.tasks=s.tasks||[];s.nts=s.nts||[];if(s.st===undefined)s.st="";if(s.p===undefined)s.p="";s.ty=s.ty||{pr:"",L:[],lt:"",nt:""};s.dist=s.dist||"";s.mol=s.mol||{a:0,e:0,v:"",ms:[]};s.op=s.op||{ta:1}})}));
 // [v2.5] atos nomenclaturais (at), checklist da espécie nova/gênero novo (nv), seções abertas do gênero (op) e
 //        material da espécie (lo); o antigo "Material disponível" (ex) vira um lote de material próprio
 S.f.forEach(f=>f.g.forEach(g=>{g.at=g.at||[];g.nv=g.nv||{};g.op=g.op||{};g.spp.forEach(s=>{s.at=s.at||[];s.nv=s.nv||{};s.lo=s.lo||[];
  if(s.ex){if(!s.lo.some(l=>l.nt===s.ex))s.lo.push({id:uid(),o:"p",e:"",n:"",sx:"",nt:s.ex});delete s.ex}})}));
 S.emp=S.emp||[];S.emp.forEach(e=>{e.pr=e.pr||[];if(!e.av)e.av=30});   // [v2.5] empréstimos (pr = prorrogações)
 S.mx=S.mx||[];S.mx.forEach(m=>{m.T=m.T||[]});                          // [v2.5] matrizes de caracteres (T = terminais)
 // [v2.6] matriz morfológica ou molecular (mk = marcadores), pranchas (F = figuras), manuscritos, etapas da linha do tempo
 //        e o texto/data do relatório de progresso
 S.mx.forEach(m=>{m.tp=m.tp||"mf";m.mk=m.mk||[];m.T.forEach(t=>{if(t.nt===undefined)t.nt=""})});
 S.pr=S.pr||[];S.pr.forEach(p=>{p.F=p.F||[]});S.ms=S.ms||[];S.ms.forEach(m=>{m.st=Math.min(4,Math.max(0,+m.st||0))});S.tl=S.tl||[];
 S.rpt=Object.assign({nt:"",a:""},S.rpt||{});
 // [v2.7] espécie: acesso ao material (ac), seções escondidas (hid) e fixada no topo da fila (fq); manuscrito: táxons associados (tx)
 S.f.forEach(f=>f.g.forEach(g=>{if(g.p===undefined)g.p="";g.spp.forEach(s=>{s.ac=s.ac||"";s.hid=s.hid||{};s.fq=s.fq||0})}));S.ms.forEach(m=>{m.tx=m.tx||[]});
 // [v2.7] migração 6: grafia "Metendosternito"; espécie com a mesma situação/prioridade do gênero passa a seguir o gênero
 if(S.v<6){const rn=n=>n==="Metaendosternito"?"Metendosternito":n;S.tpl.parts=S.tpl.parts.map(rn);
  S.f.forEach(f=>f.g.forEach(g=>g.spp.forEach(s=>{s.parts.forEach(p=>{p.n=rn(p.n)});if(s.st===g.st)s.st="";if(s.p===g.p)s.p=""})));S.v=6}
 // [v2.8] espécie: seções ligadas à mão (shw) e observação do material indisponível (acn)
 S.f.forEach(f=>f.g.forEach(g=>g.spp.forEach(s=>{s.shw=s.shw||{};if(s.acn===undefined)s.acn=""})));
 // [v2.9.3] seções ligadas/desligadas no gênero (valem para as espécies dele) e ligadas só na espécie (son)
 S.f.forEach(f=>f.g.forEach(g=>{g.hid=g.hid||{};g.son=g.son||{};g.spp.forEach(s=>{s.son=s.son||{}})}));
 // [v2.8] migração 7: "Só imagens do tipo" e "Só imagens de outros exemplares" viram "Só imagens da internet"
 //        (material indisponível); o detalhe vai para a observação
 if(S.v<7){S.f.forEach(f=>f.g.forEach(g=>g.spp.forEach(s=>{if(s.ac==="ti"||s.ac==="im"){if(!s.acn)s.acn=s.ac==="ti"?"imagens do tipo":"imagens de outros exemplares (não tipo)";s.ac="iw"}})));S.v=7}
 // [v2.9] TRÊS PRAZOS da espécie (pz): h = fotografia de habitus, d = dissecção e lâminas, i = ilustração e fotos
 //        (cada um: d = data, fx = prazo flexível, sqo = ordem no dia da sequência)
 // migração 8: o prazo único antigo (d, dfx) vira o de dissecção e lâminas; nas espécies só de morfologia externa
 //        ou "Por imagens" (sem dissecção), o de ilustração e fotos (estudo das estruturas)
 S.f.forEach(f=>f.g.forEach(g=>g.spp.forEach(s=>{const z=s.pz=s.pz||{};["h","d","i"].forEach(k=>{z[k]=Object.assign({d:"",fx:0},z[k]||{})});
  if(S.v<8&&s.d){const k=s.tp===ME||s.tp===IMG||(s.hid&&s.hid.dp)?"i":"d";if(!z[k].d)Object.assign(z[k],{d:s.d,fx:s.dfx?1:0},s.sqo?{sqo:s.sqo}:{})}
  if(S.v<8){delete s.d;delete s.dfx;delete s.sqo}})));
 if(S.v<8)S.v=8;
 // [v2.10] ETAPAS DA DISSECÇÃO: quem já usava o app começa no modo Enxuto (D L I F, como antes). As etapas prontas
 //         pegam sempre a definição atual (STGD); o que você muda nelas (ligada, nome, sigla, prazo junto) fica guardado
 if(!Array.isArray(S.stg))S.stg=stgPreset("e");
 S.stg=S.stg.filter(x=>x&&x.k).map(x=>{const b=STGD.find(y=>y.k===x.k);return b?Object.assign({},b,{on:x.on?1:0,jp:x.jp?1:0,n:x.n||b.n,s:x.s||b.s}):Object.assign({sc:"a",tl:"",v:"feita",q:x.n,pl:"Peças: "+x.n},x,{u:1,on:x.on?1:0,jp:x.jp?1:0})});
 STGD.forEach(b=>{if(!S.stg.some(x=>x.k===b.k))S.stg.push(Object.assign({},b,{on:0,jp:0}))});
 // migração 9: o prazo da morfologia externa ganha a sua chave (me); antes dividia a chave "i" com a ilustração das
 //        lâminas. Peças cujo nome começa por "Asa" passam a ser peças de asa (Montagem das asas)
 S.f.forEach(f=>f.g.forEach(g=>g.spp.forEach(s=>{const z=s.pz;if(!z.me)z.me={d:"",fx:0};
  if(S.v<9){const ext=s.tp===ME||s.tp===IMG,P=s.parts.length>0||!ext,M=ext||s.me.length>0;
   if(z.i&&z.i.d&&M&&!z.me.d){Object.assign(z.me,{d:z.i.d,fx:z.i.fx||0});if(!P)z.i={d:"",fx:0}}
   s.parts.forEach(p=>{if(/^asas?\b/i.test(p.n))p.wg=1})}
  if(s.lm===undefined)s.lm=""})));
 if(S.v<9)S.v=9;
 // [v2.9.1] ORDEM DAS ESPÉCIES do gênero (so): k = critério ("" = manual), tp = espécie-tipo primeiro, un = sem nome no fim;
 //          a ordem automática é refeita a cada mudança (spSort fica no menu.js, junto da tela Organizar)
 S.f.forEach(f=>f.g.forEach(g=>{g.so=g.so||{k:""};if(g.so.k&&typeof spSort==="function")spSort(g)}));
}
fix();
// [v1.0] tela atual (aba, família, gênero, busca) · [v1.3] u = atividades da família/gerais
let V={tab:"g",f:null,g:null,s:null,u:null,q:""},cb=null;
V.cal={y:+today().slice(0,4),m:+today().slice(5,7)-1,d:today()};   // [v1.8] mês e dia escolhidos na Agenda
V.pt="x";   // [v1.10] subaba aberta do Painel
V.rp={k:"7",a:addD(today(),-6),b:today()};   // [v2.1] período do relatório
V.oF=null;V.oG=null;V.ret=null;               // [v2.1] tela Organizar: família/gênero abertos e tela de retorno
V.kf={from:today(),col:"blue",rm:1};V.kres=null; // [v2.2] opções e resultado da importação do Google Agenda
V.hs=[];   // [v2.4] caminho percorrido na aba Grupos (família › subgrupo › gênero), para o "voltar"
V.eo=null;V.mo=null;V.nvk="";   // [v2.5] empréstimo e matriz abertos; tipo de ato escolhido no Painel
// [v2.6] fila escolhida e gênero da fila; prancha, manuscrito e etapa abertos; modo e período do relatório; previsão completa
V.fq="";V.fqg="";V.po=null;V.wo=null;V.tlo=null;V.rm="p";V.rg="s";V.rto=0;
V.pl=null;   // [v2.7] planilha lida, à espera da confirmação da importação
V.tq="s";V.as="cal";V.sqc=null;   // [v2.8] subaba de Tarefas (s sequência, b bancada) e da Agenda (cal, cd); datas que mudaram ao arrastar
V.num=null;   // [v2.9.1] "tocar na ordem": gênero e espécies já tocadas ({g, L})
V.fqx={};V.gret=null;   // [v2.9] espécies abertas na Bancada (mais de 3 itens) e tela para onde a seta volta depois de abrir uma espécie
// [v2.0] área que rola (usada pelos gestos de deslizar e pelo arrastar da tela Organizar)
const pane=$("#app");
// [v1.0] achar família e gênero · [v1.2] achar espécie · [v2.1] gênero só pelo código (gById)
const fam=id=>S.f.find(f=>f.id===id),gen=(f,g)=>{const F=fam(f);return F&&F.g.find(x=>x.id===g)};
const spc=(f,g,s)=>{const G=gen(f,g);return G&&G.spp.find(x=>x.id===s)};
const gById=id=>{for(const f of S.f){const g=f.g.find(x=>x.id===id);if(g)return g}};
// [v1.2] "dono" das atividades na tela · [v1.3] família/gerais (V.u) · [v1.6] espécie da aba tocada (V.ow)
const own=()=>V.u?supOwn():V.ow?spc(V.f,V.g,V.ow):gen(V.f,V.g);

// ===== 4. SALVAR, AVISOS E DESFAZER =====
let UNDO=null,TT=0;   // [v2.1] UNDO = cópia dos dados antes da última exclusão
// [v1.1] salvar no aparelho · [v1.1?] aviso rápido (toast) · [v2.1] botão "Desfazer" no aviso
function persist(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast("Não foi possível salvar!")}}
function save(){S.t=Date.now();persist();if(UNDO){UNDO=null;$("#toast").style.display="none"}if(SY.on)syncLater()}   // outra mudança cancela o "Desfazer" · [v2.3] e agenda a sincronização
// [v2.3] guarda sem marcar como "mudança" (abrir/fechar abas não precisa ir para o outro aparelho)
const saveUI=()=>persist();
function toast(m,u){const t=$("#toast");t.innerHTML=`<span>${esc(m)}</span>`+(u?'<button data-a="undo">Desfazer</button>':"");t.style.display="flex";clearTimeout(TT);TT=setTimeout(()=>{t.style.display="none";if(u)UNDO=null},u?6000:2200)}
// [v2.1] excluir com "Desfazer": guarda uma cópia de tudo, exclui e mostra o aviso por 6 segundos
function rm(msg,fn){const snap=JSON.stringify(S);fn();fix();S.t=Date.now();persist();closeM();render();UNDO=snap;toast(typeof msg==="function"?msg():msg,1);if(SY.on)syncLater()}
// [v2.1] pergunta de confirmação dentro do app (no lugar da janelinha do navegador)
function conf(msg,lab,fn){$("#modal").innerHTML=`<div class="sheet"><h3>Tem certeza?</h3><p>${esc(msg)}</p><div class="r"><button class="dng" data-a="ok">${esc(lab)}</button><button class="sec" data-a="cancel">Cancelar</button></div></div>`;$("#modal").classList.add("on");cb={ok:fn};syncHist()}
// [v2.9] pergunta com título próprio e botão comum (não de perigo), ex.: destrancar uma repetição
function ask(tt,msg,lab,fn){$("#modal").innerHTML=`<div class="sheet"><h3>${esc(tt)}</h3><p>${esc(msg)}</p><div class="r"><button class="pri" data-a="ok">${esc(lab)}</button><button class="sec" data-a="cancel">Cancelar</button></div></div>`;$("#modal").classList.add("on");cb={ok:fn};syncHist()}
// [v2.1] copiar texto (relatório) para a área de transferência
function copyText(s,msg){const ok=()=>toast(msg||"Copiado"),fb=()=>{const t=document.createElement("textarea");t.value=s;t.style.cssText="position:fixed;opacity:0";document.body.appendChild(t);t.select();try{document.execCommand("copy")?ok():toast("Não foi possível copiar")}catch(e){toast("Não foi possível copiar")}t.remove()};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(s).then(ok,fb);else fb()}

// ===== 5. BARRA DE PROGRESSO E JANELA DE FORMULÁRIO =====
// [v1.0] barra de progresso (atividades concluídas) · [v1.2] conta também peças, habitus e espécies
function units(o){let d=0,n=o.tasks.length;d+=o.tasks.filter(t=>t.s===STAT[2]).length;
 const add=([a,b])=>{d+=a;n+=b};   // [v2.4] etapas "não será realizada" não contam
 // [v2.7] seções escondidas na espécie (ou desligadas nas Configurações) não contam
 if(o.parts){if(secOn(o,"dp"))add(cntP(o));/* [v2.10] etapas escolhidas, só onde valem */if(secOn(o,"hb"))add(cntDN(o.hab,[["x"]]))}
 if(o.me&&secOn(o,"me"))add(cntDN(o.me,STEPS_ME));   // [v2.3] estruturas da morfologia externa
 if(o.mol&&secOn(o,"mo")&&(o.mol.ms.length||o.mol.a||o.mol.e)){add(cntDN([o.mol],MOLA));o.mol.ms.forEach(m=>add(cntDN([m],m.g?[["l"]]:MOLST)))}   // [v2.4] dados moleculares (só quando começaram a ser usados)
 if(o.parts&&typeof mxUnit==="function")add(mxUnit(o));   // [v2.8] cada matriz em que a espécie é terminal vale 1 atividade
 if(o.spp)o.spp.forEach(s=>{const u=units(s);d+=u[0];n+=u[1]});return[d,n]}
// [v2.7] barra lisa com a % à direita (igual à do "Andamento por gênero") e "x de y itens" embaixo
const pgb=(d,n)=>{const p=n?Math.floor(d/n*100):0;return`<div class="pgb"><div class="mb"><span style="width:${n?d/n*100:0}%"></span></div><small>${p}%</small></div>`};
function prog(o){const[d,n]=units(o);return pgb(d,n)+`<small class="pgc">${n?d+" de "+n+(n===1?" item concluído":" itens concluídos"):"nenhum item ainda"}</small>`}
// [v1.0] janela de formulário (Salvar / Cancelar / Excluir) · [v2.0] passa a subir de baixo (visual no CSS) · [v2.3] campo caixinha (t:"chk")
// [v2.7] tipos novos: t:"pick" (pílulas; o = [[valor,texto,cor]]), t:"cks" (grupo de caixinhas; o = [[nome,texto,classe]], x = nota)
//        e t:"note" (só texto) · vis(v) = mostra o campo só quando der verdadeiro · on(el) = roda quando o campo muda
// [v2.9.3] t:"cks": 4º item opcional = dica pequena embaixo do texto (ex.: "desligada nas Configurações")
// [v2.9] campo de data com botão ✕ (limpar) · t:"dz" = data + ✕ + caixinha "flexível" (fk = nome da caixinha) numa linha;
//        lf(v) = texto do campo que muda conforme o resto do formulário
// [v2.9.1] t:"tri" = três números lado a lado (o = [[nome,texto]]; x(v) = linha de baixo, ex.: o total)
function fld(f,v){const at=`data-f="${f.k||""}"`;
 if(f.t==="date")return`<label ${at}>${f.l}<span class="dwr"><input name="${f.k}" type="date" value="${esc(v[f.k])}"><button type="button" class="dclr" data-a="dclr" aria-label="Limpar a data" title="Limpar a data">✕</button></span></label>`;
 if(f.t==="dz")return`<div class="dzr" ${at}><span class="dzl">${f.lf?f.lf(v):f.l}</span><div class="dzi"><span class="dwr"><input name="${f.k}" type="date" value="${esc(v[f.k])}"><button type="button" class="dclr" data-a="dclr" aria-label="Limpar a data" title="Limpar a data">✕</button></span><label class="dzf"><input type="checkbox" name="${f.fk}"${v[f.fk]?" checked":""}><span>↔ flexível</span></label></div></div>`;
 if(f.t==="chk")return`<label class="ck" ${at}><input type="checkbox" name="${f.k}"${v[f.k]?" checked":""}><span>${f.l}</span></label>`;
 if(f.t==="note")return`<p class="fnote" ${at}>${f.l}</p>`;
 if(f.t==="cks")return`<div class="ckg" ${at}><small>${f.l}</small>${f.o.map(([k,l,c,d])=>`<label class="ck${c?" "+c:""}"><input type="checkbox" name="${k}"${v[k]?" checked":""}><span>${esc(l)}${d?`<small class="ckh">${esc(d)}</small>`:""}</span></label>`).join("")}${f.x?`<p>${f.x}</p>`:""}</div>`;
 if(f.t==="tri")return`<div class="ftri" ${at}><span class="dzl">${f.l}</span><div class="tri">${f.o.map(([k,l])=>`<label><span>${l}</span><input name="${k}" type="number" min="0" step="1" inputmode="numeric" value="${esc(v[k])}"></label>`).join("")}</div>${f.x?`<small class="trit">${f.x(v)}</small>`:""}</div>`;
 if(f.t==="pick")return`<div class="flb" ${at}><span>${f.l}</span><input type="hidden" name="${f.k}" value="${esc(v[f.k])}"><span class="pick">${f.o.map(([x,l,c])=>`<button type="button" class="${c||""}${x===(v[f.k]||"")?" on":""}" data-a="pk" data-i="${esc(x)}">${esc(l)}</button>`).join("")}</span></div>`;
 return`<label ${at}>${f.l}${f.t==="area"?`<textarea name="${f.k}">${esc(v[f.k])}</textarea>`:f.t==="sel"?`<select name="${f.k}">${f.o.map(o=>`<option${o===v[f.k]?" selected":""}>${esc(o)}</option>`).join("")}</select>`:`<input name="${f.k}" type="${f.t||"text"}" value="${esc(v[f.k])}">`}</label>`}
function form(title,fields,vals,ok,del,dl,ex){   // [v2.4] ex = botões extras [{l:texto,f:função}]
 $("#modal").innerHTML=`<div class="sheet"><h3>${title}</h3>${fields.map(f=>fld(f,vals)).join("")}<div class="r"><button class="pri" data-a="ok">Salvar</button><button class="sec" data-a="cancel">Cancelar</button>${del?`<button class="dng" data-a="del">${dl||"Excluir"}</button>`:""}${(ex||[]).map((x,j)=>`<button class="sec" data-a="fx" data-i="${j}">${esc(x.l)}</button>`).join("")}</div></div>`;
 $("#modal").classList.add("on");cb={ok,del,fx:ex,F:fields};fvis();syncHist();
}
// [v2.7] mostra/esconde os campos que dependem de outros (ex.: sem prioridade em "Apenas dados")
function fvis(){if(!cb||!cb.F)return;const v=vals();cb.F.forEach(f=>{const el=$(`#modal [data-f="${f.k}"]`);if(!el)return;if(f.vis)el.hidden=!f.vis(v);if(f.lf){const l=el.querySelector(".dzl");if(l)l.textContent=f.lf(v)}if(f.t==="tri"&&f.x){const t=el.querySelector(".trit");if(t)t.textContent=f.x(v)}})}   // [v2.9] lf = texto que acompanha o formulário · [v2.9.1] total do campo "tri"
const closeM=()=>{$("#modal").classList.remove("on");cb=null;syncHist()};
// [v2.8] aviso dentro da janela (antes do campo Situação): o que impede marcar como Concluído
function pendWarn(P){let w=$("#modal .fwarn");if(!w){w=document.createElement("div");w.className="fwarn";const f=$('#modal [data-f="st"]')||$("#modal .sheet h3");f.parentNode.insertBefore(w,f)}
 w.innerHTML=`<b>Ainda não dá para concluir</b>${P.map(x=>`<div>${esc(x)}</div>`).join("")}<small>Conclua o que falta ou marque como “não será realizada” (2º toque na caixinha). Depois é só salvar de novo.</small>`;
 w.scrollIntoView({block:"nearest"})}
const vals=()=>{const o={};document.querySelectorAll("#modal [name]").forEach(e=>o[e.name]=e.type==="checkbox"?(e.checked?"1":""):e.value.trim());return o};   // [v2.3] caixinha marcada = "1"
const done=()=>{fix();save();closeM();render()}; // fix() garante que itens novos tenham todos os campos
// [v1.0] tocar fora da janela de formulário fecha a janela
$("#modal").addEventListener("click",e=>{if(e.target.id==="modal")closeM()});
// [v2.7] um campo mudou: roda a reação dele (on) e atualiza os campos que dependem dele
$("#modal").addEventListener("change",e=>{const n=e.target.name,f=cb&&cb.F&&cb.F.find(x=>x.k===n);if(f&&f.on)f.on(e.target);fvis()});
// [v2.7] filtro das listas grandes de caixinhas (ex.: Associar táxons): esconde o que não combina, sem desmarcar
$("#modal").addEventListener("input",e=>{if(e.target.closest(".tri"))return fvis();   // [v2.9.1] total enquanto digita
 if(!e.target.classList.contains("ckq"))return;const q=nz(e.target.value.trim());
 document.querySelectorAll("#modal .ckg").forEach(g=>{let k=0;g.querySelectorAll("label.ck").forEach(l=>{const ok=!q||nz(l.textContent).includes(q);l.hidden=!ok;if(ok)k++});g.hidden=!k})});
// [v2.9.2] ENTER NO COMPUTADOR = botão verde da janela (Salvar, Destrancar...), esteja o cursor onde estiver: num campo,
//          numa lista de escolha, numa pílula tocada com o mouse ou em lugar nenhum. Exceções: nas caixas de texto grandes
//          o Enter pula linha (Ctrl+Enter salva); um botão escolhido com a tecla Tab responde ao Enter como sempre; a
//          confirmação de exclusão (botão vermelho) e a escolha de versão do Google Drive não respondem ao Enter.
//          No CELULAR (tela de toque) nada muda: o Enter do teclado passa para o campo seguinte, como antes da 2.9.1.
const PC=matchMedia("(hover:hover) and (pointer:fine)");   // computador: mouse ou touchpad (no celular, só toque)
let KBF=false;   // o foco chegou pela tecla Tab? (um toque ou clique desfaz)
document.addEventListener("keydown",e=>{if(e.key==="Tab")KBF=true},true);
document.addEventListener("pointerdown",()=>{KBF=false},true);
document.addEventListener("keydown",e=>{const M=$("#modal");if(e.key!=="Enter"||e.isComposing||!M.classList.contains("on")||!PC.matches)return;
 const t=e.target,inM=M.contains(t);
 if(inM&&t.tagName==="TEXTAREA"&&!(e.ctrlKey||e.metaKey))return;                        // caixa de texto grande: pula linha
 if(inM&&/^(BUTTON|A|SUMMARY)$/.test(t.tagName)&&KBF)return;                          // botão escolhido com Tab
 e.preventDefault();e.stopPropagation();                                                // nada atrás da janela responde ao Enter
 if(!cb||(t.classList&&t.classList.contains("ckq")))return;                             // escolha do Drive (sem cb) e filtro das listas
 const b=$("#modal .sheet>.r .pri");if(b){if(inM&&t.blur)t.blur();b.click()}},true);
// [v1.2] botões de 1 clique (modelos)
const chip=(a,i,t)=>`<button class="chip" data-a="${a}" data-i="${esc(i)}">+ ${esc(t==null?i:t)}</button>`;

// ===== 6. NOMES CIENTÍFICOS (gênero, espécie, autor) =====
// nomes: "Gênero X" automático e espécie abreviada (B. punctatus)
// [v1.10] "Gênero" antes do nome (gl) e gênero abreviado na espécie (abbr)
// [v2.3] gl recebe o gênero inteiro: gênero sem nome (un) fica sem itálico; gnH = só o nome, sem "Gênero"
const gnH=g=>{const n=typeof g==="string"?g:g.n;return g.un?esc(n):"<em>"+esc(n)+"</em>"};
const gl=g=>"Gênero "+gnH(g);
const abbr=(g,n)=>{const G=(g.n||"").trim(),w=(n||"").trim();if(!G||!w)return w;if(g.un)return nz(w).startsWith(nz(G)+" ")?w:G+" "+w;const a=G[0].toUpperCase()+".";if(w.startsWith(a))return w;if(w.toLowerCase().startsWith(G.toLowerCase()+" "))return a+" "+w.slice(G.length+1);return a+" "+w};
// [v2.1] nome completo da espécie, para o relatório (Biphyllus punctatus)
const fullSp=(g,s)=>{const G=(g.n||"").trim(),w=(s.n||"").trim();if(!G||!w)return w;if(nz(w).startsWith(nz(G)+" "))return w;if(w.startsWith(G[0].toUpperCase()+". "))return G+w.slice(2);return G+" "+w};
// [v2.3] nome da espécie em HTML: gênero (abreviado ou completo) e epíteto em itálico;
// espécie sem nome (s.un: "sp. 1", "sp. nov. A") fica em letra normal: <em>B.</em> sp. 1
const spH=(g,s,full)=>{const G=(g.n||"").trim(),w=(s.n||"").trim(),gp=!G?"":full||g.un?G:G[0].toUpperCase()+".";let ep=w;
 if(G&&nz(w).startsWith(nz(G)+" "))ep=w.slice(G.length+1);else if(G&&w.startsWith(G[0].toUpperCase()+". "))ep=w.slice(3);
 return(gp?(g.un?esc(gp):"<em>"+esc(gp)+"</em>")+" ":"")+(s.un?esc(ep):"<em>"+esc(ep)+"</em>")};

// ===== AÇÕES (o que cada botão faz) =====
// A guarda as ações do app inteiro. Cada arquivo acrescenta as suas com Object.assign(A,{...}).
// Um botão com data-a="nome" chama A.nome (o ouvinte de cliques fica no inicio.js).
const A={
 // [v1.0] botões da janela de formulário
 ok(){if(cb)cb.ok(vals())},cancel:closeM,del(){if(cb&&cb.del)cb.del()},
 // [v2.1] desfazer a última exclusão
 undo(){if(!UNDO)return;S=JSON.parse(UNDO);S.t=Date.now();UNDO=null;V.kres=null;V.sqc=null;fix();persist();render();toast("Desfeito");if(SY.on)syncLater()},   // [v2.3] conta como mudança (para sincronizar)
 // [v2.4] botões extras das janelas (ex.: "Pular só este dia" numa repetição)
 fx(el){const x=cb&&cb.fx&&cb.fx[+el.dataset.i];if(x)x.f()},
 // [v2.9] ✕ ao lado de uma data: apaga a data (e atualiza os campos que dependem dela)
 dclr(el){const i=el.parentNode&&el.parentNode.querySelector("input");if(!i)return;i.value="";i.dispatchEvent(new Event("change",{bubbles:true}))},
 // [v2.7] escolher uma pílula no formulário (ex.: prioridade)
 pk(el){const w=el.closest(".flb"),i=w&&w.querySelector("input");if(!i)return;i.value=el.dataset.i;w.querySelectorAll(".pick button").forEach(b=>b.classList.toggle("on",b===el));const f=cb&&cb.F&&cb.F.find(x=>x.k===i.name);if(f&&f.on)f.on(i);fvis()},
};
