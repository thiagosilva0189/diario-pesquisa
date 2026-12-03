// =====================================================================
// Diário de Pesquisa — menu.js: ABA MAIS E SUAS TELAS
// Aba Mais [v2.8] (no lugar do menu ⋮), Configurações, Sobre o app, Backup e
// restauração, Modelos e Organizar (arrastar e A–Z).
// Ordem dos arquivos e histórico de versões: js/versao.js
// =====================================================================

// ===== ABA MAIS [v2.8] =====
// tudo o que ficava no menu ⋮, em blocos (Pesquisa, Planejamento, Dados, App), com um resumo de cada tela
// MIC = ícones das telas (os mesmos do antigo menu)
const MIC={x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M3.5 9.3h17M3.5 14.7h17M9.2 4v16M14.8 4v16"/></svg>',i:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M12 3.5v17M3.5 12h17"/><circle cx="7.7" cy="7.7" r="1.3"/><path d="m14.2 9.6 2-2.6 2.3 3"/></svg>',w:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8.2 3.5h9.3a1 1 0 0 1 1 1V17"/><rect x="5.5" y="6" width="10.5" height="14.5" rx="1"/><path d="M8.3 10.5h5M8.3 13.5h5M8.3 16.5h3"/></svg>',e:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5 20 7.8v8.4L12 20.5 4 16.2V7.8z"/><path d="M4 7.8 12 12l8-4.2M12 12v8.5M8 5.6l8 4.3"/></svg>',t:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 3.5v17"/><path d="M6.5 7h6.5M9.5 12h8.5M13.5 17h6" stroke-width="2.6"/></svg>',r:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3.5H7a1.5 1.5 0 0 0-1.5 1.5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8z"/><path d="M14 3.5V8h4.5M9 12.5h6M9 16h4"/></svg>',l:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3.5H6.5a1.5 1.5 0 0 0-1.5 1.5v14a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5V8.5z"/><path d="M14 3.5v5h5M8.5 12.5h7M8.5 16h7M12 11v6.5"/></svg>',o:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8 20V4M4.5 7.5 8 4l3.5 3.5M16 4v16M12.5 16.5 16 20l3.5-3.5"/></svg>',m:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5 3.5 8 12 12.5 20.5 8z"/><path d="m3.5 12 8.5 4.5 8.5-4.5M3.5 16l8.5 4.5 8.5-4.5"/></svg>',b:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4" width="17" height="5" rx="1.3"/><path d="M5 9v9.5c0 .8.7 1.5 1.5 1.5h11c.8 0 1.5-.7 1.5-1.5V9M10 13h4"/></svg>',k:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.6"/><path d="M3.5 9.8h17M8 3v4M16 3v4M9 15h6M12.5 12.5 15 15l-2.5 2.5"/></svg>',z:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/></svg>',s:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.1" stroke-width="2"/></svg>',
 n:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="4.5" width="15" height="16" rx="2"/><path d="M9 3h6v3H9zM8 11h1M11.5 11H16M8 15.5h1M11.5 15.5H16"/></svg>'};   // [v2.9] n = Espécies a planejar
function vHub(){const td=today(),f5=d=>fmt(d).slice(0,5);
 const T=(k,t,sub,wn,cl)=>`<button class="hbt${cl?" "+cl:""}" data-a="tab" data-i="${k}"><span class="hbi">${MIC[k]}</span><b>${t}</b><small${wn?' class="wn"':""}>${sub}</small></button>`;   // [v2.9] cl = classe (wide = linha inteira)
 const M=(k,t)=>`<button class="hbt" data-a="tab" data-i="${k}"><span class="hbi">${MIC[k]}</span><b>${t}</b></button>`;
 // matrizes: média das porcentagens e o prazo mais próximo das que faltam
 const mxa=S.mx.length?Math.floor(S.mx.reduce((a,m)=>a+mxPct(m),0)/S.mx.length):0,mz=S.mx.filter(m=>m.pz&&mxPct(m)<100).sort((a,b)=>a.pz.localeCompare(b.pz))[0];
 const pk=S.pr.filter(p=>prSt(p).cur<0).length;
 const ma=S.ms.filter(m=>m.st<4),mp=S.ms.filter(m=>m.st<1&&m.pz).sort((a,b)=>a.pz.localeCompare(b.pz))[0];
 const ec=S.emp.filter(e=>e.st!==EST[2]),en=ec.filter(e=>e.dd).sort((a,b)=>a.dd.localeCompare(b.dd))[0];
 const cd=S.cd.slice().sort((a,b)=>cdT(a)-cdT(b)).find(c=>cdT(c)>new Date());
 const C=repData(addD(td,-6),td).C,nr=C.t+C.b+C.p+C.h+C.w,np=planList().length;
 return`<div class="grp">Pesquisa</div><div class="hub">`
 +T("x","Matrizes",S.mx.length?pl(S.mx.length,"matriz","matrizes")+" · "+mxa+"%"+(mz?" · prazo "+f5(mz.pz):""):"nenhuma ainda",!!(mz&&mz.pz<td))
 +T("i","Pranchas",S.pr.length?pl(S.pr.length,"prancha","pranchas")+" · "+pl(pk,"pronta","prontas"):"nenhuma ainda")
 +T("w","Manuscritos",ma.length?ma.length+" em andamento"+(mp?" · prazo "+f5(mp.pz):""):S.ms.length?"todos publicados":"nenhum ainda",!!(mp&&mp.pz<td))
 +T("e","Empréstimos",ec.length?pl(ec.length,"em aberto","em aberto")+(en?" · devolver "+rel(en.dd):""):"nenhum em aberto",!!(en&&empPrazo(en)))
 +`</div><div class="grp">Planejamento</div><div class="hub">`
 +T("t","Linha do tempo",cd?esc(cd.n)+": "+cdText(cd):S.tl.length?pl(S.tl.length,"etapa","etapas"):"etapas e marcos do projeto")
 +T("r","Relatório e progresso",pl(nr,"item concluído","itens concluídos")+" nos últimos 7 dias")
 +T("n","Espécies a planejar",np?pl(np,"espécie em andamento","espécies em andamento")+" com algo por definir":"tudo planejado nas espécies em andamento",np>0,"wide")   // [v2.9]
 +`</div><div class="grp">Dados</div><div class="hub mini m4">`+M("l","Planilhas")+M("o","Organizar")+M("m","Modelos")+M("b","Backup")
 +`</div><div class="grp">App</div><div class="hub mini">`+M("k","Google")+M("z","Configurações")+M("s","Sobre o app")+`</div>`
 +`<p class="note" style="margin:12px 2px 0">O tema (automático, claro ou escuro) fica em Configurações › Aparência.</p>`}

// ===== CONFIGURAÇÕES =====
// [v2.4] AVISOS pelo Google Agenda: minutos antes do início (00:00) do dia do prazo
const REM=[["","Não avisar"],["360","Na véspera, às 18h"],["900","Na véspera, às 9h"],["2340","2 dias antes, às 9h"],["9540","1 semana antes, às 9h"]];
// [v2.4] CONFIGURAÇÕES: liga e desliga partes do app (ficam nos dados, então valem também no outro aparelho)
// [v2.5] novas seções da espécie (vêm da lista SECS) e cartão Novidades taxonômicas
// [v2.7] Aparência (figura do grupo de estudo e tamanho), Ritmo e previsão (automático ou dias fixos) e folgas até os prazos
function fgH(){const k=figK(),u=S.cfg.ui==="c";
 return`<div class="grp">Aparência</div><div class="card kbox"><div class="fgp"><span class="fgl">${figLogo(k)}</span><b>Diário de Pesquisa</b></div><p class="kl" style="margin-bottom:4px">Figura do app (seu grupo de estudo)</p><div class="fgg">${FIG.map(([x,l])=>`<button class="${x===k?"on":""}" data-a="cfig" data-i="${x}">${ICO[x]}<span>${l}</span></button>`).join("")}</div><p class="note" style="margin:0 0 10px">Muda o logo, o ícone da aba Grupos e a figura das telas vazias.</p><p class="kl" style="margin-bottom:0">Tamanho da interface</p><div class="seg" style="margin-top:6px"><button class="${u?"":"on"}" data-a="cui" data-i="">Normal</button><button class="${u?"on":""}" data-a="cui" data-i="c">Compacta</button></div><p class="note" style="margin:0">Compacta: letras e espaços um pouco menores, para caber mais na tela.</p>`
 +`<p class="kl" style="margin:14px 0 0">Tema</p><div class="seg thm" style="margin-top:6px">${[["","Automático"],["light","Claro"],["dark","Escuro"]].map(([x,l])=>`<button class="${temaAtual()===x?"on":""}" data-a="theme" data-i="${x}">${l}</button>`).join("")}</div><p class="note" style="margin:0">Automático segue o modo claro ou escuro do celular.</p></div>`}   // [v2.8] o tema saiu do menu ⋮
function vCfg(){const c=S.cfg,sw=(k,l,d,on,a)=>`<label class="sw"><span><b>${l}</b>${d?`<small>${d}</small>`:""}</span><input type="checkbox" data-a="${a||"cfg"}" data-i="${k}"${(on===undefined?c[k]:on)?" checked":""}><i></i></label>`;
 const sel=(k,l,O)=>`<label class="kl">${l}<select data-c="cfg" data-i="${k}">${O.map(([v,t])=>`<option value="${v}"${String(c[k])===v?" selected":""}>${t}</option>`).join("")}</select></label>`;
 return`<p class="note">Escolha o que aparece no app. As escolhas vão junto na sincronização, então valem também no outro aparelho.</p>`+fgH()
 +`<div class="grp">Seções da espécie</div><div class="card kbox">${SECS.map(([k,l])=>sw("s"+k,l)).join("")}<p class="note" style="margin:6px 0 0">Valem para todas as espécies. Uma seção desligada aqui pode ser ligada só num gênero (Editar gênero › Seções) ou só numa espécie (Editar espécie › Seções desta espécie); cada espécie também pode esconder as suas, por exemplo quando o material é indisponível (só literatura ou só imagens).</p></div>`
 +`<div class="grp">Preparação e modelos</div><div class="card kbox">${sw("sug","Sugestões do modelo","botões de 1 clique para atividades, peças, estruturas, habitus e marcadores")}${sw("na","Etapa “não será realizada”","o 2º toque numa caixinha deixa a etapa opaca: ela sai da contagem")}</div>`
 +`<div class="grp">Famílias</div><div class="card kbox">${sel("grpv","Exibição dos subgrupos (cada família pode mudar no botão Ver tudo / Ver por subgrupo)",[["lista","Lista completa (tudo numa tela)"],["nav","Por subgrupos (cada um abre em nova tela)"]])}</div>`
 +`<div class="grp">Painel</div><div class="card kbox">${sw("hoje","Cartão Hoje")}${sw("fila","Fila de bancada","o que falta dissecar, montar, ilustrar e fotografar, com marcação rápida")}${sw("rit","Ritmo e previsão","etapas por semana e quando cada espécie fica pronta; também nos gêneros e espécies")}${sw("prod","Produção")}${sw("nvt","Novidades taxonômicas","nº de atos nomenclaturais por tipo (sp. nov., syn. nov....), com a lista de táxons")}<label class="kl">Antecedência padrão dos itens ‼ Extremamente importantes (dias)<input type="number" min="0" data-c="cfgn" data-i="xi" value="${esc(c.xi)}"></label></div>`
 +`<div class="grp">Ritmo e previsão</div><div class="card kbox">${sel("rtm","Como calcular a previsão",[["a","Automático (dias em que trabalhei)"],["f","Número fixo de dias por semana"]])}${c.rtm==="f"?`<label class="kl">Dias de bancada por semana<input type="number" min="1" max="7" step="0.5" data-c="cfgn" data-i="rtd" value="${esc(c.rtd)}"></label>`:""}<p class="note" style="margin:0">${c.rtm==="f"?"A previsão usa as etapas que você faz por dia de bancada (média das últimas 8 semanas) e o número de dias por semana informado acima.":"A previsão usa as etapas que você faz por dia de bancada e quantos dias por semana trabalhou na bancada, ambos pela média das últimas 8 semanas."}</p></div>`
 +`<div class="grp">Calendário</div><div class="card kbox">${sw("esc","Escala de trabalho","turnos no canto de cada dia (ex.: M manhã, N noite, F folga); o ciclo é configurado em Agenda › ⚙ Escala de trabalho",S.sc.on,"cfgesc")}${S.sc.on?sw("fol","Folgas até cada prazo","mostra nos prazos e nas contagens quantas folgas da escala há até a data"):""}${sw("fer","Feriados")}${sw("reg","Etapas concluídas no calendário","peças, estruturas, habitus, molecular e tipos aparecem como ✓ no dia em que foram feitos")}${sw("regw","Imagens obtidas no calendário","aparecem à parte, com 🌐 (precisa da opção acima ligada)")}</div>`
 +`<div class="grp">Notificações</div><div class="card kbox">${sel("rem","Avisar sobre prazos (pelo app Google Agenda)",REM)}<p class="note">Os avisos chegam pelo Google Agenda do celular. Para isso, conecte a conta (Mais › Google), deixe ligado “Enviar para o Google” e, no app Google Agenda, deixe visível a agenda “${CALN}”. Itens ‼ Extremamente importantes ganham também um aviso com a antecedência deles (às 9h; o Google aceita até 4 semanas antes).</p></div>`;
}

// ===== SOBRE O APP E BACKUP =====
// [v1.10] tela "Sobre o app" (texto atualizado na v2.1, na v2.2, na v2.4, na v2.5 e na v2.8: abas novas)
function vAbout(){   // [v2.7] texto reescrito: para a sistemática e a taxonomia como um todo
 let nG=0,nS=0;S.f.forEach(f=>{nG+=f.g.length;f.g.forEach(g=>nS+=g.spp.length)});
 return`<h2>Diário de Pesquisa</h2><p class="note">Sistemática e taxonomia · versão ${VERSAO}</p>`
 +`<p>Um caderno de pesquisa para quem trabalha com sistemática e taxonomia: revisões, descrições de espécies, catálogos e filogenias baseadas no estudo dos espécimes. Reúne num só lugar os táxons (famílias, subgrupos, gêneros e espécies), o material examinado, cada etapa da preparação (dissecção, lâminas, ilustrações, fotografias), os atos nomenclaturais, as matrizes, as pranchas e os manuscritos, com prazos, agenda e relatórios de progresso.</p>`
 +`<p>Serve para qualquer grupo (insetos, aracnídeos, peixes, aves, plantas...): a figura do app muda em Configurações › Aparência. Táxons só de referência (para montar uma lista taxonômica) entram com a situação “Apenas dados”.</p>`
 +`<div class="grp">Seus dados</div><p>${pl(S.f.length,"família","famílias")} · ${pl(nG,"gênero","gêneros")} · ${pl(nS,"espécie","espécies")}.<br>${SY.on?"Ficam salvos neste aparelho e numa cópia no seu Google Drive ("+esc(SY.email||"conta conectada")+"), sincronizada entre os aparelhos.":"Ficam salvos apenas neste aparelho. Para usar no celular e no computador, conecte sua conta em Mais › Google."} Faça backups de vez em quando (Mais › Backup).</p>`
 +`<div class="grp">Abas</div><p><b>Grupos</b>: famílias, subgrupos, gêneros e espécies. Em cada espécie: atos nomenclaturais, checklist da espécie nova, material-tipo, material (próprio, de empréstimo ou indisponível), distribuição, habitus, dissecção, morfologia externa ou estruturas nas imagens, dados moleculares, atividades (com as matrizes) e notas (cada espécie mostra só as seções que fazem sentido para ela). Cada espécie tem três prazos, em Editar espécie: fotografia de habitus, dissecção e lâminas, ilustração e fotos. Imagens obtidas (de artigos, da internet, enviadas por outra pessoa...) ficam marcadas com 🌐, fora da fila de bancada e da produção.<br><b>Painel</b>: o dia de hoje, fila de bancada, ritmo e previsão, produção, novidades taxonômicas, o que está em execução, prazos e gêneros potenciais.<br><b>Tarefas</b>: a sequência de tudo o que tem data, para reorganizar por toques (↕ e “Colocar aqui”: as de prazo flexível trocam as datas entre si e as do mesmo dia andam juntas; o cadeado tranca e destranca com um toque; as repetições ficam trancadas e o × exclui só uma data), e a fila de bancada (o que falta dissecar, montar, ilustrar, fotografar e examinar, para marcar com um toque). Em <b>Mais › Espécies a planejar</b>, as espécies em andamento que ainda não têm tudo definido.<br><b>Agenda</b>: calendário com prazos, tarefas sem data, feriados e escala de trabalho (opcional), e as contagens regressivas (qualificação, defesa, submissões...).<br><b>Mais</b>: as outras telas, cada uma com um resumo.</p>`+`<div class="grp">Aba Mais</div><p><b>Matrizes</b>: morfológicas (caracteres codificados em cada terminal) e moleculares (marcadores de cada terminal, ligados aos dados moleculares das espécies), com prazo.<br><b>Pranchas</b>: figuras ligadas às peças das espécies, etapas da prancha, numeração e legenda automática.<br><b>Manuscritos</b>: da redação à publicação, com os táxons, os atos nomenclaturais e as pranchas de cada um.<br><b>Empréstimos</b>: material de outras coleções, prazos de devolução e prorrogações.<br><b>Linha do tempo</b>: etapas grandes do projeto em barras e marcos.<br><b>Relatório e progresso</b>: o que foi concluído num período e o relatório de progresso (para o orientador ou em PDF).<br><b>Planilhas</b>: importar uma lista de táxons do Excel ou CSV (com prévia antes de importar) e exportar a lista do app.<br><b>Organizar</b>: arrastar famílias, gêneros e espécies ou pôr em ordem alfabética (no gênero, o botão Ordenar também deixa a ordem das espécies automática ou escolhida por toques).<br><b>Modelos</b>: atividades, peças, estruturas e marcadores de 1 clique.<br><b>Backup</b>: cópia de segurança e restauração.<br><b>Google</b>: sincronização entre aparelhos (Google Drive) e ligação com o Google Agenda.<br><b>Configurações</b>: aparência e tema, seções da espécie, sugestões, Painel, ritmo, calendário e avisos.</p>`
 +`<div class="grp">Sem internet</div><p>Depois de aberto uma vez com internet, o app funciona por completo sem conexão (no museu, no campo, no avião): tudo fica salvo no próprio aparelho. Para tê-lo como aplicativo, use “Instalar app” ou “Adicionar à tela inicial” no menu do navegador. Quando a internet volta, o app se atualiza sozinho para a versão mais nova e, com a conta Google conectada, sincroniza o que mudou.</p>`;
}
// [v1.1] tela de backup (copiar) e restauração (colar)
function vBackup(){return`<p class="note">Seus dados ficam salvos só neste aparelho, dentro do navegador. Copie o backup abaixo de vez em quando e guarde em lugar seguro (e-mail, Drive...).</p><textarea id="bkp" readonly style="min-height:160px">${esc(JSON.stringify(S,null,1))}</textarea><div class="tools" style="margin-top:8px"><button class="sec" data-a="copy">Copiar backup</button></div><div class="grp">Restaurar</div><textarea id="imp" placeholder="Cole aqui um backup (substitui tudo)"></textarea><div class="tools" style="margin-top:8px"><button class="dng" data-a="imp">Restaurar backup</button></div>`+outraH()}   // [v2.3] + versão guardada na sincronização

// ===== MODELOS (botões de 1 clique) =====
// [v1.2] tela Modelos: peças, posições de habitus e atividades padrão (incluir/excluir/restaurar)
function vTpl(){
 const sec=(k,t)=>`<div class="grp">${t}</div>`+S.tpl[k].map((n,i)=>`<div class="r" style="justify-content:space-between"><span>${esc(n)}</span><button class="ic" data-a="tdel" data-i="${k}|${i}">✕</button></div>`).join("")+`<input class="addsub" style="margin:6px 0;width:100%" data-tadd="${k}" placeholder="+ adicionar (Enter)">`;
 return `<p class="note">Modelos usados nos botões de 1 clique. Mudar aqui não altera o que já foi adicionado às espécies e gêneros. Para subitens, use › ou > (ex.: Terminália ♂ > T8).</p>`+sec("parts","Peças de dissecção (espécie)")+sec("me","Estruturas de morfologia externa (espécie)")+sec("hab","Posições de habitus (espécie)")+sec("mk","Marcadores moleculares (espécie)")+`<div class="grp">Atividades padrão</div>`+S.tpl.tk.map((k,i)=>`<div class="card gen" style="border-top:0" data-a="tke" data-i="${i}"><b>${esc(k.t)}</b><div><span class="chip">${esc(k.c)}</span><span class="chip blue">${LV[k.lv]}</span></div></div>`).join("")+`<div class="tools"><button class="sec" data-a="tka">+ Atividade padrão</button><button class="dng" data-a="treset">Restaurar padrão</button></div>`;
}
// [v1.2] campos da atividade padrão (modelo)
const kForm=[{k:"t",l:"Atividade"},{k:"c",l:"Categoria",t:"sel",o:CATS},{k:"lv",l:"Vale para",t:"sel",o:Object.values(LV)},{k:"b",l:"Subatividades (separadas por vírgula)"}];
const kSave=(k,v)=>{k.t=v.t;k.c=v.c;k.lv=Object.keys(LV).find(x=>LV[x]===v.lv);k.b=v.b?v.b.split(",").map(x=>x.trim()).filter(Boolean):[]};
// ----- [v2.1] ORGANIZAR: arrastar pela alça e ordem alfabética -----
const HD=`<span class="hd" data-a="nop" aria-label="Arrastar">${GRIP}</span>`;
function vOrg(){
 return`<p class="note">Arraste pela alça de pontinhos para mudar a posição. <b>A–Z</b> põe aquela lista em ordem alfabética. Toque no nome para ver o que tem dentro.</p><div class="r"><div class="grp">Famílias</div><button class="lnk" data-a="az" data-i="f">A–Z</button></div><div class="ol" data-k="f">`
 +S.f.map(f=>{const op=V.oF===f.id;return`<div class="oi" data-id="${f.id}"><div class="or" data-a="oF" data-i="${f.id}">${HD}${ordIco(f)}<b>${esc(f.n)}</b><small>${pl(f.g.length,"gênero","gêneros")}</small><span class="oc">${op?"▾":"▸"}</span></div>${op?orgF(f):""}</div>`}).join("")+`</div>`;
}
function orgF(f){ // gêneros da família, uma lista por agrupamento
 let h="";
 [null].concat(grAll(f)).forEach(x=>{const gs=f.g.filter(g=>x?g.gr===x.id:!grById(f,g.gr));if(!gs.length)return;
  h+=`<div class="osec"><div class="r"><small class="g1">${x?esc(grPath(f,x)):"Gêneros"}</small><button class="lnk" data-a="az" data-i="g|${f.id}|${x?x.id:""}">A–Z</button></div><div class="ol" data-k="g" data-p="${f.id}">`
  +gs.map(g=>{const op=V.oG===g.id;return`<div class="oi" data-id="${g.id}"><div class="or" data-a="oG" data-i="${g.id}">${HD}<b>${gnH(g)}</b><small>${g.spp.length} spp.</small><span class="oc">${op?"▾":"▸"}</span></div>${op?orgG(g):""}</div>`}).join("")+`</div></div>`});
 return`<div class="osub">${h||'<div class="note">Nenhum gênero.</div>'}</div>`;
}
function orgG(g){
 if(!g.spp.length)return'<div class="osub"><div class="note">Nenhuma espécie.</div></div>';
 const k=g.so&&g.so.k;   // [v2.9.1] ordem automática: lista sem alça e botão para mudar
 if(k)return`<div class="osub"><div class="r"><small class="g1">Espécies · ordem automática: ${esc(SOK.find(x=>x[0]===k)[1].toLowerCase())}</small><button class="lnk" data-a="ordG" data-i="${g.id}">Mudar</button></div><div class="ol">`+g.spp.map(s=>`<div class="oi"><div class="or"><b>${spH(g,s)}${authH(s)}</b></div></div>`).join("")+`</div></div>`;
 return`<div class="osub"><div class="r"><small class="g1">Espécies</small><button class="lnk" data-a="az" data-i="s|${g.id}">A–Z</button></div><div class="ol" data-k="s" data-p="${g.id}">`+g.spp.map(s=>`<div class="oi" data-id="${s.id}"><div class="or">${HD}<b>${spH(g,s)}${authH(s)}</b></div></div>`).join("")+`</div></div>`;
}
// ----- [v2.9.1] ORDEM DAS ESPÉCIES DO GÊNERO (sem arrastar) -----
// Automática: escolhe-se um critério e a ordem fica guardada no gênero (g.so), refeita sozinha a cada mudança (espécie
// nova, ano, prioridade, situação ou prazo). Manual: "tocar na ordem" (toca nas espécies na sequência desejada, na
// própria tela do gênero) ou arrastar (tela Organizar).
const SOK=[["","Manual"],["az","Alfabética"],["an","Ano de descrição"],["pr","Prioridade"],["st","Situação"],["pz","Prazo mais próximo"]];
const SOL={az:"A–Z",an:"Por ano",pr:"Por prioridade",st:"Por situação",pz:"Por prazo"};   // rótulo curto, no alto da lista
const SOST=[GST[2],GST[1],GST[0],GST[3],GST[4],GST[5]];   // situação: em andamento primeiro, "Apenas dados" por último
// epíteto sem o gênero (ordem alfabética e desempate)
const spEp=(g,s)=>{const G=(g.n||"").trim(),w=(s.n||"").trim();return nz(G&&nz(w).startsWith(nz(G)+" ")?w.slice(G.length+1):w.replace(/^[A-ZÀ-Ý][a-zà-ÿ]{0,2}\.\s+/,""))};
function spSort(g){const o=g.so||{},k=o.k;if(!k||g.spp.length<2)return;
 const key=s=>{if(k==="an")return+((String(s.an||"").match(/\d{4}/)||[9999])[0]);if(k==="pr")return pIdx(spPri(g,s));if(k==="st")return SOST.indexOf(spStt(g,s));
  if(k==="pz"){const L=stOpen(s);return L.length?s.pz[L[0]].d:"9999"}return 0};
 const C=new Map(g.spp.map(s=>[s,[key(s),spEp(g,s)]]));
 g.spp.sort((a,b)=>{const[x,p]=C.get(a),[y,q]=C.get(b);return(o.tp?(b.tsp?1:0)-(a.tsp?1:0):0)||(o.un?(a.un?1:0)-(b.un?1:0):0)||(typeof x==="number"?x-y:String(x).localeCompare(String(y)))||p.localeCompare(q,"pt")})}
let SOG=null;   // gênero da janela de ordem aberta
function soForm(g){const o=g.so||{};SOG=g;
 form("Ordem das espécies",[{k:"k",l:"Ordenar as espécies de "+gnH(g)+" por",t:"pick",o:SOK},
  {k:"tp",l:"Espécie-tipo sempre em primeiro",t:"chk",vis:v=>!!v.k},
  {k:"un",l:"Espécies sem nome (sp. 1, sp. nov. A) no fim",t:"chk",vis:v=>!!v.k},
  {k:"na",t:"note",l:"<b>Automática:</b> a ordem fica guardada no gênero e se refaz sozinha. Espécie nova, ou mudança de ano, prioridade, situação ou prazo, já entra no lugar certo. Empates ficam em ordem alfabética.",vis:v=>!!v.k},
  {k:"nm",t:"note",l:'<b>Manual:</b> fica a ordem que você definir.<span class="sobt"><button type="button" class="sec" data-a="soNum">Tocar na ordem</button><button type="button" class="sec" data-a="soArr">Arrastar</button></span>',vis:v=>!v.k}],
  {k:o.k||"",tp:o.tp?"1":"",un:o.un?"1":""},
  v=>{g.so={k:v.k||"",tp:v.tp?1:0,un:v.un?1:0};done();toast(v.k?"Ordem automática: "+SOK.find(x=>x[0]===v.k)[1].toLowerCase():"Ordem manual")})}
// "TOCAR NA ORDEM": a lista do gênero vira uma lista numerada; as espécies não tocadas ficam depois, na ordem atual
function numH(g,L){return`<div class="splh nmh"><span class="spt">Nova ordem<b>${L.length}/${g.spp.length}</b></span><button class="lnk" data-a="numx">Cancelar</button><button class="lnk ok" data-a="numok">Aplicar</button></div><div class="spl nml">`
 +`<p class="nmi">Toque nas espécies na ordem desejada; tocar de novo tira o número. As que ficarem sem número vão depois, na ordem de agora.${L.length?' <button class="lnk" data-a="numc">Recomeçar</button>':""}</p>`
 +g.spp.map(s=>{const i=L.indexOf(s.id);return`<button class="nmr${i>=0?" on":""}" data-a="numt" data-i="${s.id}"><span class="nmb">${i>=0?i+1:""}</span><b>${spH(g,s)}${authH(s)}</b>${s.tsp?'<span class="tsp">espécie-tipo</span>':""}</button>`}).join("")+`</div>`}
// coloca os itens "ids" na nova ordem, ocupando as mesmas posições que eles tinham na lista arr
function reorderArr(arr,ids){const pos=[];arr.forEach((x,i)=>{if(ids.includes(x.id))pos.push(i)});const it=ids.map(id=>arr.find(x=>x.id===id));pos.forEach((p,j)=>arr[p]=it[j])}
const listArr=(k,p)=>k==="f"?S.f:k==="g"?(fam(p)||{}).g:k==="s"?(gById(p)||{}).spp:null;
// ----- [v2.1] arrastar para reordenar (tela Organizar) -----
let DR=null;   // item sendo arrastado
document.addEventListener("pointerdown",e=>{
 const h=e.target.closest(".oi .hd");if(!h||DR)return;   // [v2.8] só a alça da tela Organizar
 const it=h.closest(".oi"),ls=it.parentElement,r=it.getBoundingClientRect(),ph=document.createElement("div");
 e.preventDefault();ph.className="oph";ph.style.height=r.height+"px";ls.insertBefore(ph,it);   // "buraco" onde o item vai cair
 Object.assign(it.style,{position:"fixed",left:r.left+"px",top:r.top+"px",width:r.width+"px",zIndex:40});it.classList.add("drg");
 DR={it,ls,ph,dy:e.clientY-r.top,y:e.clientY,v:0,id:e.pointerId};
 try{h.setPointerCapture(e.pointerId)}catch(_){}
 DR.t=setInterval(()=>{if(DR&&DR.v){pane.scrollTop+=DR.v;dmove()}},16);   // rola a tela perto das bordas
});
function dmove(){const d=DR;d.it.style.top=(d.y-d.dy)+"px";
 let before=null;for(const s of d.ls.children){if(s===d.it||!s.classList.contains("oi"))continue;const r=s.getBoundingClientRect();if(d.y<r.top+r.height/2){before=s;break}}
 if(before)d.ls.insertBefore(d.ph,before);else d.ls.appendChild(d.ph);
 const a=pane.getBoundingClientRect();d.v=d.y<a.top+70?-9:d.y>a.bottom-70?9:0}
document.addEventListener("pointermove",e=>{if(!DR||e.pointerId!==DR.id)return;DR.y=e.clientY;dmove()});
function dend(){if(!DR)return;const d=DR;DR=null;clearInterval(d.t);d.ls.insertBefore(d.it,d.ph);d.ph.remove();d.it.removeAttribute("style");d.it.classList.remove("drg");
 const ids=[...d.ls.children].filter(x=>x.classList.contains("oi")).map(x=>x.dataset.id),arr=listArr(d.ls.dataset.k,d.ls.dataset.p);
 if(arr){reorderArr(arr,ids);save()}}
document.addEventListener("pointerup",dend);document.addEventListener("pointercancel",dend);

// [v2.4] listas e números da tela Configurações
document.addEventListener("change",e=>{const el=e.target,c=el.dataset&&el.dataset.c;
 if(c==="cfg"){S.cfg[el.dataset.i]=el.value;save();if(el.dataset.i==="rtm")render()}   // [v2.7] o modo do ritmo mostra/esconde os dias
 if(c==="cfgn"){S.cfg[el.dataset.i]=Math.max(0,+el.value||0);save()}});
// [v1.2] Enter no campo "+ adicionar" da tela Modelos · [v2.3] peças e estruturas aceitam subitens (Grupo > item)
document.addEventListener("keydown",e=>{
 const el=e.target,v=el.value&&el.value.trim();if(e.key!=="Enter"||!v||!el.dataset.tadd)return;
 S.tpl[el.dataset.tadd].push(["parts","me"].includes(el.dataset.tadd)?pNorm(v):v);
 save();render();const n=document.querySelector(`[data-tadd="${el.dataset.tadd}"]`);if(n)n.focus();
});

// ===== AÇÕES DESTA PARTE (botões com data-a="...") =====
Object.assign(A,{
 // [v1.2] tela Modelos: excluir item, nova/editar atividade padrão, restaurar
 tdel(el){const[k,i]=el.dataset.i.split("|");rm("Item do modelo removido",()=>{S.tpl[k].splice(+i,1)})},
 tka(){form("Nova atividade padrão",kForm,{c:CATS[0],lv:LV.gs},v=>{if(!v.t)return;const k={};kSave(k,v);S.tpl.tk.push(k);done()})},
 tke(el){const i=+el.dataset.i,k=S.tpl.tk[i];form("Editar atividade padrão",kForm,{t:k.t,c:k.c,lv:LV[k.lv],b:k.b.join(", ")},v=>{if(!v.t)return;kSave(k,v);done()},()=>rm("Atividade padrão excluída",()=>{S.tpl.tk.splice(i,1)}))},
 treset(){conf("Restaurar todos os modelos para o padrão?","Restaurar",()=>rm("Modelos restaurados",()=>{S.tpl=defTpl()}))},
 // [v1.1] copiar backup e restaurar · [v2.1] confirmação e "Desfazer" na restauração
 copy(){const t=$("#bkp"),ok=()=>toast("Backup copiado"),fb=()=>{try{document.execCommand("copy")?ok():toast("Selecione o texto e copie manualmente")}catch(e){toast("Selecione o texto e copie manualmente")}};t.focus();t.select();t.setSelectionRange(0,t.value.length);if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t.value).then(ok,fb);else fb()},
 imp(){let o;try{o=JSON.parse($("#imp").value);if(!o||!Array.isArray(o.f))throw 0}catch(e){return toast("Backup inválido")}conf("Restaurar este backup? Tudo o que está no app agora será substituído.","Restaurar",()=>rm("Backup restaurado",()=>{S=o}))},
 // [v2.4] configurações
 cfg(el){S.cfg[el.dataset.i]=el.checked?1:0;save()},
 cfgesc(el){S.sc.on=el.checked?1:0;save();render()},   // [v2.7] mostra/esconde "Folgas até cada prazo"
 // [v2.7] aparência: figura do grupo de estudo e tamanho da interface
 cfig(el){S.cfg.fig=el.dataset.i;save();render()},
 cui(el){S.cfg.ui=el.dataset.i;save();render()},
 // [v2.1] organizar
 // [v2.9.1] Ordenar: janela com a ordem automática ou manual (no gênero aberto ou, na tela Organizar, no gênero indicado)
 ordG(el){const g=el&&el.dataset&&el.dataset.i?gById(el.dataset.i):gen(V.f,V.g);if(g)soForm(g)},
 // manual: arrastar (tela Organizar com o gênero aberto, como antes) ou tocar na ordem (na própria tela do gênero)
 soArr(){const g=SOG;closeM();if(!g)return;g.so={k:""};save();if(V.tab==="o")return render();const f=S.f.find(x=>x.g.includes(g)),r={tab:"g",f:V.f,g:V.g,u:null};V.oF=f.id;V.oG=g.id;go("o");V.ret=r},
 soNum(){const g=SOG;closeM();if(!g)return;const f=S.f.find(x=>x.g.includes(g));if(V.tab!=="g"||V.g!==g.id)A.og({dataset:{i:f.id+"|"+g.id}});g.spp.forEach(s=>s.o=0);V.num={g:g.id,L:[]};render();const h=$(".splh");if(h)h.scrollIntoView({block:"start"})},
 numt(el){const L=V.num&&V.num.L;if(!L)return;const i=L.indexOf(el.dataset.i);if(i>=0)L.splice(i,1);else L.push(el.dataset.i);render()},
 numc(){if(V.num)V.num.L=[];render()},
 numx(){V.num=null;render()},
 numok(){const g=V.num&&gById(V.num.g);if(!g){V.num=null;return render()}const L=V.num.L;
  g.spp=L.map(id=>g.spp.find(s=>s.id===id)).filter(Boolean).concat(g.spp.filter(s=>!L.includes(s.id)));g.so={k:""};V.num=null;save();render();toast(L.length?"Nova ordem das espécies":"Nada mudou")},
 oF(el){const i=el.dataset.i;V.oF=V.oF===i?null:i;V.oG=null;render()},
 oG(el){const i=el.dataset.i;V.oG=V.oG===i?null:i;render()},
 az(el){const[k,p,x]=el.dataset.i.split("|");let a,ids;
  if(k==="f"){a=S.f;ids=a.map(o=>o.id)}
  else if(k==="g"){const f=fam(p);a=f.g;ids=a.filter(g=>x?g.gr===x:!grById(f,g.gr)).map(g=>g.id)}
  else{a=gById(p).spp;ids=a.map(o=>o.id)}
  const nm=id=>nz(a.find(o=>o.id===id).n);
  ids.sort((u,v)=>nm(u).localeCompare(nm(v),"pt"));reorderArr(a,ids);save();render();toast("Em ordem alfabética")},
});
