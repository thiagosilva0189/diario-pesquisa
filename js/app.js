// =====================================================================
// Agenda de Pesquisa — app.js
// Lista de tarefas com modelos, sequências, táxons, calendário,
// contagens regressivas, escala de trabalho e feriados.
// A sincronização com o Google Drive fica em drive.js.
//
// Partes deste arquivo (procure pelo título):
//   1. UTILIDADES            6. ABA CALENDÁRIO
//   2. DADOS                 7. ABA TÁXONS
//   3. TÁXONS E TAREFAS      8. ABA CONTAGEM
//   4. JANELAS E AVISOS      9. ABA MAIS (modelos, sequências, configurações)
//   5. ABA HOJE             10. NOVA TAREFA / EDITAR TAREFA
//                           11. CLIQUES, DIGITAÇÃO E INÍCIO
// =====================================================================

const VERSAO = "1.2";
const CHAVE = "agenda-pesquisa-dados";   // onde os dados ficam guardados neste aparelho

// =====================================================================
// 1. UTILIDADES
// =====================================================================
const $ = s => document.querySelector(s);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const p2 = n => String(n).padStart(2, "0");
const iso = dt => dt.getFullYear() + "-" + p2(dt.getMonth() + 1) + "-" + p2(dt.getDate());   // "AAAA-MM-DD"
const today = () => iso(new Date());
const dt0 = ds => { const [y, m, d] = ds.split("-").map(Number); return new Date(y, m - 1, d); };
const addD = (ds, n) => { const d = dt0(ds); d.setDate(d.getDate() + n); return iso(d); };
const D8 = ds => { const [y, m, d] = ds.split("-").map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };   // nº do dia
const diff = (a, b) => D8(b) - D8(a);   // dias de a até b
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pl = (n, a, b) => n + " " + (n === 1 ? a : b);
const cap1 = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const DSEM = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const fmt = ds => ds ? ds.slice(8) + "/" + ds.slice(5, 7) : "";                       // 15/12
const fmtL = ds => ds ? DSEM[dt0(ds).getDay()] + " " + fmt(ds) : "";                  // seg 15/12
const fmtX = ds => dt0(ds).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });   // segunda-feira, 15 de dezembro
const byN = (a, b) => a.n.localeCompare(b.n, "pt");

// cores dos modelos (os tons ficam no style.css: --c-verde, --b-verde...)
const COR = { verde: "Verde", azul: "Azul", roxo: "Roxo", laranja: "Laranja", ambar: "Âmbar", vermelho: "Vermelho", cinza: "Cinza" };
// nível do táxon a que o modelo se aplica
// [v1.0.3] "n" = tarefa sem táxon (reunião, coleta, triagem geral): a janela não pergunta "Em quê"
const LV = { s: "Espécie", g: "Gênero", f: "Família", "": "Qualquer nível", n: "Sem táxon (reunião, coleta…)" };

// =====================================================================
// 2. DADOS
// S = todos os dados (é isto que vai para o Google Drive)
//   tx  táxons     {id, r: "f" família | "g" gênero | "s" espécie, n: nome, p: id do táxon acima, nn: espécie não nomeada,
//                   sx: sexos disponíveis da espécie (v1.2, só controle): "a" ♂ e ♀ | "m" só ♂ | "f" só ♀}
//   md  modelos    {id, n: nome, c: cor, lv: nível, ex: nome do campo extra, sc: [subcategorias] (v1.1.4), h: tempo estimado em horas (v1.2)}
//   sq  sequências {id, n: nome, iv: dias entre as etapas, et: [ids dos modelos, em ordem]}
//   tk  tarefas    {id, md: modelo, sb: subcategoria (v1.1.4), t: texto livre, ex: campo extra, tx: táxon, txn: nome do táxon (cópia),
//                   d: data, nt: nota, dn: feita?, dc: dia em que foi feita,
//                   gr/o/iv/sqn: grupo, posição, intervalo e nome da sequência (só nas etapas)}
//   cd  contagens  {id, n, d, h, fm, hz, nt}
//   esc escalas    [{id, n: nome, pat: letras do ciclo, ref: data de referência, pos: dia do ciclo nessa data, on}]
//   mu  dias de museu (datas marcadas no calendário)   ·   vd  [v1.2] vagas ajustadas num dia: {"AAAA-MM-DD": nº}
//   fe  férias [{id, n, a: início, b: fim}]   ·   so  ordem das espécies
//   [v1.1] tarefa em várias sessões: ms = 1 e ps = [datas das partes feitas]
//   cfg opções     {fer: feriados, rep: reprogramar etapas}
// =====================================================================
function novo() {
  const m = (n, c, lv, ex) => ({ id: uid(), n, c, lv, ex: ex || "" });
  const M = [m("Dissecar", "verde", "s"), m("Lâmina temporária", "verde", "s"), m("Registrar lâmina temporária", "verde", "s", "posição"),
    m("Lâmina permanente", "verde", "s"), m("Montar asas", "verde", "s"), m("Registrar lâmina permanente", "verde", "s"),
    m("Fotografar habitus", "azul", "s", "posição"), m("Escrever capítulo", "roxo", "", "seção"), m("Triar espécimes", "laranja", "f")];
  const id = n => M.find(x => x.n === n).id;
  return {
    v: 1, t: 0, tx: [], md: M, tk: [], cd: [],
    sq: [{ id: uid(), n: "Fluxo de lâminas", iv: 1, et: ["Dissecar", "Lâmina temporária", "Registrar lâmina temporária", "Lâmina permanente", "Registrar lâmina permanente"].map(id) },
      { id: uid(), n: "Só lâmina temporária", iv: 1, et: ["Dissecar", "Lâmina temporária", "Registrar lâmina temporária"].map(id) }],
    esc: [], cfg: { fer: 1, rep: 1 }
  };
}
// completa o que faltar (dados antigos, arquivo restaurado, dados vindos do Drive)
function fix() {
  ["tx", "md", "sq", "tk", "cd"].forEach(k => { if (!Array.isArray(S[k])) S[k] = []; });
  // [v1.0.1] várias escalas: a escala única da versão 1.0 vira "Trabalho"; sem nenhuma, entra a do trabalho
  // (ciclo de 10 dias: 4 manhãs, 2 noites, 4 folgas; 23/11/2026 = 1ª folga). Dá para editar ou excluir.
  if (!Array.isArray(S.esc)) { S.esc = []; if (S.sc && S.sc.pat) S.esc.push(Object.assign({ id: uid(), n: "Trabalho" }, S.sc)); }
  delete S.sc;
  if (!S.mz) { S.mz = 1; if (!S.esc.length) S.esc.push({ id: uid(), n: "Trabalho", pat: "MMMMNNFFFF", ref: "2026-11-23", pos: 7, on: 1 }); }
  if (!Array.isArray(S.mu)) S.mu = [];   // [v1.0.1] dias de museu
  // [v1.2] vagas ajustadas em dias individuais; ajustes de mais de 60 dias atrás são apagados
  if (!S.vd || typeof S.vd !== "object" || Array.isArray(S.vd)) S.vd = {};
  { const lim = addD(today(), -60); Object.keys(S.vd).forEach(d => { if (d < lim) delete S.vd[d]; }); }
  // [v1.0.3] modelos de tarefas sem táxon (entram uma vez; dá para editar ou excluir em Mais)
  if (!Array.isArray(S.so)) S.so = [];
  if (!Array.isArray(S.fe)) S.fe = [];   // [v1.1] férias: [{id, n: nome, a: início, b: fim}]
  if (S.cfg.at == null) S.cfg.at = 14;
  // [v1.1.1] tarefas de bancada (vagas nos dias de museu e movimentos em conjunto) e vagas por turno do Trabalho
  if (!S.mb) { S.mb = 1; const B = ["dissecar", "lâmina temporária", "registrar lâmina temporária", "lâmina permanente", "montar asas", "registrar lâmina permanente", "fotografar habitus"]; S.md.forEach(m => { if (m.b == null) m.b = B.includes(m.n.toLowerCase()) ? 1 : 0; }); }
  S.cfg.cap = Object.assign({ M: 1, N: 0, F: 2 }, S.cfg.cap);   // [v1.1] dias para uma tarefa sem data ser "ficando para trás"   // [v1.0.5] ordem das espécies (ids), a mesma em todas as tarefas
  if (!S.mv) { S.mv = 1; [["Reunião", "cinza", ""], ["Coleta", "ambar", "local"], ["Triagem geral", "laranja", "grupo"]].forEach(([n, c, ex]) => { if (!S.md.some(m => m.n.toLowerCase() === n.toLowerCase())) S.md.push({ id: uid(), n, c, lv: "n", ex }); }); }
  S.cfg = Object.assign({ rs: 8, rm: "a", re: "" }, S.cfg);   // [v1.0.3] ritmo: semanas da média, modo (a automático, e pela escala) e escala usada
  S.cfg = Object.assign({ fer: 1, rep: 1 }, S.cfg);
}
let S = null;
try { S = JSON.parse(localStorage.getItem(CHAVE)); } catch (e) { }
if (!S || !Array.isArray(S.tk)) S = novo();
fix();
function persist() { try { localStorage.setItem(CHAVE, JSON.stringify(S)); } catch (e) { toast("Não foi possível salvar neste aparelho"); } }
// toda mudança passa por aqui: guarda e (com a conta Google ligada) manda para o Drive em seguida
function save() { S.t = Date.now(); persist(); if (typeof SY !== "undefined" && SY.on) syncLater(); }

// =====================================================================
// 3. TÁXONS E TAREFAS
// =====================================================================
const txG = id => id ? S.tx.find(x => x.id === id) : null;
const mdG = id => id ? S.md.find(x => x.id === id) : null;
const sqG = id => id ? S.sq.find(x => x.id === id) : null;
// nome completo (para buscar e guardar): "Biphyllus punctatus"
function txFull(x) { if (!x) return ""; if (x.r !== "s") return x.n; const g = txG(x.p); return (g ? g.n : "?") + " " + x.n; }
// família de um táxon
function txFam(x) { let y = x; while (y && y.r !== "f") y = txG(y.p); return y ? y.n : ""; }
// linha de baixo (onde está o táxon)
function txSub(x) { if (!x) return ""; if (x.r === "f") return "família"; return txFam(x); }
// nome para mostrar: espécie com gênero abreviado (B. punctatus), em itálico; não nomeada: Biphyllus sp. A
function txNome(x, html) {
  if (!x) return "";
  if (x.r === "f") return html ? esc(x.n) : x.n;
  if (x.r === "g") return html ? `<i>${esc(x.n)}</i>` : x.n;
  const g = txG(x.p), gn = g ? g.n : "?";
  if (x.nn) return html ? `<i>${esc(gn)}</i> ${esc(x.n)}` : gn + " " + x.n;
  const ab = gn.charAt(0) + ". " + x.n;
  return html ? `<i>${esc(ab)}</i>` : ab;
}
const findT = (r, n, p) => S.tx.find(x => x.r === r && x.p === p && x.n.toLowerCase() === n.toLowerCase());
function pushT(r, n, p, nn) { const x = { id: uid(), r, n, p: p || "", nn: nn ? 1 : 0 }; S.tx.push(x); return x; }
const filhos = id => S.tx.filter(x => x.p === id);
const pend = id => S.tk.filter(t => t.tx === id && !t.dn).length;

// tarefa: título, cor e táxon
// [v1.1.4] com subcategoria: "Compromisso · Reunião"
const tkTit = t => { const m = mdG(t.md); return m ? m.n + (t.sb ? " · " + t.sb : "") : (t.t || "(sem título)"); };
const tkCor = t => { const m = mdG(t.md); return m ? m.c : (t.c || "cinza"); };
function tkTx(t, html) { const x = txG(t.tx); return x ? txNome(x, html) : (t.txn ? (html ? esc(t.txn) : t.txn) : ""); }
const etapas = t => S.tk.filter(y => y.gr === t.gr).sort((a, b) => a.o - b.o);
const proxEtapa = t => etapas(t).find(y => !y.dn && y.o > t.o);
// ordem: data, depois a posição dentro da sequência
// [v1.0.5] no mesmo dia: pela ordem do fluxo e, dentro de cada tipo de tarefa, pela ordem das espécies
const ord = (a, b) => (a.d || "9").localeCompare(b.d || "9") || (a.gr && a.gr === b.gr ? a.o - b.o : 0) || fluxo(a) - fluxo(b) || cmpSp(a, b);
// ordem das espécies (Sem data › ↕ Ordem): as que você ordenou primeiro, depois as outras em ordem alfabética
function cmpSp(a, b) {
  const i = S.so.indexOf(a.tx), j = S.so.indexOf(b.tx);
  if (i >= 0 && j >= 0) return i - j; if (i >= 0) return -1; if (j >= 0) return 1;
  return (tkTx(a) || "~").localeCompare(tkTx(b) || "~", "pt");
}
// dia em que a tarefa aparece no calendário: feita = dia em que foi feita
// [v1.1.2] feita continua no dia em que estava marcada (sem data: no dia em que foi feita); a data da conclusão fica em dc
const tkDia = t => t.dn ? (t.d || t.dc) : t.d;
// [v1.0.2] as etapas não andam mais em fila: cada uma tem a própria data (concluir uma não muda as outras)

// ----- data ao lado da tarefa: um toque abre o calendário do celular -----
const dRel = ds => { const td = today(); return ds === td ? "hoje" : ds === addD(td, 1) ? "amanhã" : ds === addD(td, -1) ? "ontem" : fmtL(ds); };
// o: {pre: texto antes ("feita "), late: atrasada, txt: texto fixo, cls}
function dpill(ds, attrs, o) {
  o = o || {};
  return `<button type="button" class="dpill${ds ? "" : " nd"}${o.late ? " late" : ""}${o.cls ? " " + o.cls : ""}" data-a="dpk">${esc(o.txt || (ds ? (o.pre || "") + dRel(ds) : "sem data"))}<input type="date" tabindex="-1" value="${esc(ds || "")}" ${attrs}></button>`;
}
// muda a data de uma ou mais tarefas (ids separados por vírgula); tarefa feita: muda o dia em que foi feita
function setData(ids, v) {
  const snap = JSON.stringify(S), L = ids.split(",").map(id => S.tk.find(x => x.id === id)).filter(Boolean);
  L.forEach(t => { if (t.dn) { if (v) { t.dc = v; t.d = v; } } else t.d = v; });
  const msg = L.length > 1 ? pl(L.length, "tarefa", "tarefas") + ": " + (v ? fmtL(v) : "sem data") : v ? "Data: " + fmtL(v) : "Sem data";
  save(); render();
  const pend = L.filter(t => !t.dn && banc(t));
  if (pend.length && muAsk(v, pend.map(t => t.id), msg, RS && modalOn() ? RS : null)) return;   // [v1.0.5] dia de museu ocupado
  if (RS && modalOn()) RS();
  toast(msg, snap);
}

// ----- [v1.0.5] DIAS DE MUSEU: encaixar, empurrar e [v1.1.1] adiantar, com vagas -----
// Valem só para as tarefas de bancada (Mais › Modelos › "Tarefa de bancada"), a fazer, em dias de museu.
// Vagas de cada dia de museu: pelo turno do Trabalho naquele dia (Mais › Calendário › Vagas); férias = folga.
// Tarefas postas à mão podem passar das vagas; os movimentos em conjunto respeitam as vagas:
//   adiar (encaixar / Empurrar): o que não cabe passa para o dia de museu seguinte com vaga, sem mudar a ordem;
//     só se mexe num dia quando chega tarefa de um dia anterior (os outros dias ficam como estão)
//   adiantar: a 1ª tarefa vai para o dia de museu anterior (mesmo cheio); as outras ocupam as vagas mais cedo
//     possíveis, sem passar das vagas e sem ir para depois do dia em que já estavam
const banc = t => { const m = mdG(t.md); return !!(m && m.b); };
// [v1.2] o ajuste do dia (Calendário › − +) vale mais que o padrão do turno
function vagas(ds) { return S.vd && S.vd[ds] != null ? +S.vd[ds] : vagasP(ds); }
// padrão do turno (Mais › Calendário › Vagas)
function vagasP(ds) {
  const c = S.cfg.cap || {}, F = c.F != null ? +c.F : 2; if (feN(ds)) return F;
  const e = escR(), l = e && e.pat && e.ref ? escDia(e, ds) : "F";
  return c[l] != null ? +c[l] : F;
}
// [v1.2] nome do turno do dia, para "padrão da manhã: 1"
function turnoN(ds) { if (feN(ds)) return "das férias"; const e = escR(), l = e && e.pat && e.ref ? escDia(e, ds) : "F"; return { M: "da manhã", T: "da tarde", N: "da noite", F: "da folga" }[l] || "do turno"; }
const bancDia = (ds, fora) => S.tk.filter(t => !t.dn && banc(t) && t.d === ds && !(fora || []).includes(t.id)).sort(ord);
// adiar a partir de ds; fixas = tarefas que ficam em ds (as que você acabou de pôr); tudo = tira todas de ds (botão Empurrar)
function planoAdiar(ds, fixas, tudo) {
  const M = S.mu.filter(d => d >= today() && d >= ds).sort(), mv = [], fica = [];
  let vem = [];
  M.forEach((d, i) => {
    const prop = bancDia(d, fixas);
    if (i > 0 && !vem.length) return;   // não chegou nada: o dia fica como está
    const vg = d === ds ? (tudo ? 0 : vagas(d) - S.tk.filter(t => fixas.includes(t.id) && t.d === d && banc(t)).length) : vagas(d);
    const L = vem.concat(prop), ok = L.slice(0, Math.max(0, vg));
    ok.forEach(t => { if (t.d !== d) mv.push({ id: t.id, de: t.d, para: d }); });
    vem = L.slice(Math.max(0, vg));
  });
  vem.forEach(t => fica.push(t));
  return { mv, fica };
}
// [v1.1.3] BLOCOS: tarefas de bancada em dias de museu seguidos formam um bloco; um dia de museu sem bancada
// (com vaga) separa um bloco do outro. Adiantar mexe só no bloco escolhido e não atravessa essas separações.
// Dias de museu sem vaga (ex.: Trabalho à noite) não separam nem recebem tarefas.
// adiantar o bloco do dia ds; prim = o bloco vai para o dia de museu imediatamente anterior:
//   se esse dia tem vaga, o bloco ocupa as vagas a partir dele; se está cheio, só a 1ª tarefa vai para ele
//   (passando das vagas) e o resto do bloco se compacta. prim = false: só preenche as vagas dentro do bloco
//   (usado ao concluir uma tarefa antes do dia).
function planoAdiantar(ds, prim) {
  const td = today(), M = S.mu.filter(d => d >= td).sort(), mv = [], vazio = d => !bancDia(d).length && vagas(d) > 0;
  let i0 = prim ? M.findIndex(d => d >= ds && bancDia(d).length) : M.findIndex(d => d >= ds);
  if (i0 < 0) return { mv, fica: [] };
  let i1 = i0; while (i1 + 1 < M.length && !vazio(M[i1 + 1])) i1++;   // fim do bloco: antes do próximo dia vazio
  const B = M.slice(i0, i1 + 1), L = S.tk.filter(t => !t.dn && banc(t) && B.includes(t.d)).sort(ord);
  if (!L.length) return { mv, fica: [] };
  const n = {}; B.forEach(d => { n[d] = 0; });
  let alvo = B.filter(d => vagas(d) > 0);   // dias que podem receber, em ordem
  if (prim) {
    const p = M.slice(0, i0).filter(d => vagas(d) > 0).pop();   // dia de museu imediatamente anterior
    if (!p) return { mv, fica: [] };
    const ja = bancDia(p).length;
    if (ja < vagas(p)) { n[p] = ja; alvo = [p].concat(alvo); }
    else { const t = L.shift(); mv.push({ id: t.id, de: t.d, para: p }); }   // cheio: só a 1ª vai (passa das vagas)
  }
  let k = 0;
  L.forEach(t => {
    while (k < alvo.length && n[alvo[k]] >= vagas(alvo[k]) && alvo[k] < t.d) k++;
    const d = k < alvo.length && alvo[k] <= t.d ? alvo[k] : t.d;   // nunca para depois do dia em que estava
    n[d] = (n[d] || 0) + 1; if (d !== t.d) mv.push({ id: t.id, de: t.d, para: d });
  });
  return { mv, fica: [] };
}
let MP = null;   // plano esperando a escolha: {mv, fica, msg, back}
function muLista(P) {
  const L = P.mv.slice(0, 10).map(m => { const t = S.tk.find(x => x.id === m.id); return `<div class="mvr"><span class="g1"><b>${esc(tkTit(t))}</b> <small>${tkTx(t, 1)}</small></span><small class="mvd">${fmt(m.de)} → ${fmt(m.para)}</small></div>`; }).join("");
  if (!P.mv.length) return `<p class="note">Nenhuma tarefa muda de dia.</p>`;
  return `<div class="card mvl">${L}${P.mv.length > 10 ? `<div class="mvr"><small>e mais ${P.mv.length - 10}…</small></div>` : ""}</div>`
    + (P.fica.length ? `<p class="fnote">${pl(P.fica.length, "tarefa fica", "tarefas ficam")} onde está (não há dia de museu marcado depois): ${P.fica.map(t => esc(tkTit(t)) + " " + tkTx(t, 1) + " " + fmt(t.d)).join("; ")}.</p>` : "");
}
// pergunta ao pôr tarefa de bancada num dia de museu que passa das vagas; devolve true se abriu a pergunta
function muAsk(ds, keep, msg, back) {
  if (!ds || !isMu(ds) || !S.tk.some(t => keep.includes(t.id) && banc(t))) return false;
  const out = bancDia(ds, keep), vg = vagas(ds), fx = S.tk.filter(t => keep.includes(t.id) && t.d === ds && banc(t)).length;
  if (!out.length || out.length + fx <= vg) return false;   // cabe: não pergunta
  const P = planoAdiar(ds, keep, false); if (!P.mv.length && !P.fica.length) return false;
  MP = Object.assign(P, { msg, back, tipo: "adiar" });
  openM(`<h3>Dia de museu cheio</h3><p class="cfm">${esc(fmtX(ds))} tem ${pl(vg, "vaga", "vagas")} e já tem ${pl(out.length, "outra tarefa de bancada", "outras tarefas de bancada")}. O que fazer?</p>`
    + `<div class="r"><button class="sec" data-a="mui">Só incluir (passa das vagas)</button></div><div class="flb">Ou adiar as outras: o que não couber vai para o próximo dia de museu com vaga, na mesma ordem</div>${muLista(P)}`
    + `<div class="r"><button class="pri" data-a="mup">Incluir e adiar</button></div>`);
  return true;
}
// [v1.1.1] tarefa de bancada concluída antes do dia (num dia de museu): oferece adiantar as próximas
function muVaga(t, msg, snap, back) {
  if (!banc(t) || !t.d || t.d <= today() || !isMu(t.d)) return false;
  const P = planoAdiantar(t.d, false); if (!P.mv.length) return false;
  MP = Object.assign(P, { msg, back, tipo: "adiantar", snap });
  openM(`<h3>${esc(msg)}</h3><p class="cfm">Era ${esc(fmtL(t.d))} (museu): abriu vaga. Adiantar as próximas tarefas de bancada?</p>${muLista(P)}<div class="r"><button class="pri" data-a="mup">Adiantar</button><button class="sec" data-a="mui">Agora não</button></div>`);
  return true;
}
function muFim() { const b = MP && MP.back; MP = null; if (b) b(); else closeM(); }

// uma linha de tarefa (Hoje, Calendário, Táxons)
// o.sem = linha dentro de um grupo "Sem data" (o título é o táxon; a tarefa já está no alto do grupo)
// o.parte = data de uma sessão (parte feita) de uma tarefa em várias sessões [v1.1]
function linha(t, o) {
  o = o || {};
  const td = today(), late = !o.parte && !t.dn && t.d && t.d < td, n = t.gr ? etapas(t).length : 0, tx = tkTx(t, 1), ps = (t.ps || []).slice().sort();
  const tit = o.sem && tx ? tx : esc(tkTit(t));
  const ses = o.parte ? `<i class="hfi"></i> sessão ${ps.indexOf(o.parte) + 1}` : t.ms && ps.length ? `<i class="hfi"></i> ${pl(ps.length, "sessão feita", "sessões feitas")}` : t.ms ? '<i class="hfi"></i> várias sessões' : "";
  const hh = !t.dn && !o.parte && tkH(t) ? `<span class="hh">≈ ${hF(tkH(t))}</span>` : "";   // [v1.2] tempo estimado
  const sub = [!o.sem && tx, t.ex && esc(t.ex), n && `etapa ${t.o + 1} de ${n}`, ses, hh].filter(Boolean).join(" · ");
  const pa = o.parte ? -1 : parada(t), at = +S.cfg.at || 14;
  const lag = pa >= at ? `<small class="lag${pa >= 2 * at ? " r" : ""}">parada há ${pl(pa, "dia", "dias")}</small>` : o.sem && pa >= 0 ? `<small>há ${pl(pa, "dia", "dias")}</small>` : "";
  return `<div class="tk${t.dn && !o.parte ? " dn" : ""}${o.parte ? " pt" : ""}${late ? " late" : ""}" data-a="etk" data-i="${t.id}" style="--c:var(--c-${tkCor(t)})">`
    + (o.parte ? `<span class="tck half" aria-hidden="true"></span>` : `<button class="tck${t.dn ? " on" : ""}${t.ms && !t.dn ? " ms" : ""}" data-a="ck" data-i="${t.id}" aria-label="${t.dn ? "Desmarcar" : "Marcar como feita"}"></button>`)
    + `<div class="g1"><b>${tit}</b>${sub ? `<small>${sub}</small>` : ""}${lag}`
    + (late ? `<small class="lt">atrasada há ${pl(diff(t.d, td), "dia", "dias")}</small>` : "")
    + (t.nt && !o.parte ? `<small class="ntx">${esc(t.nt)}</small>` : "") + `</div>`
    + (o.parte ? `<span class="dpill st">parte feita</span>` : dpill(t.dn ? (t.dc || t.d) : t.d, `data-dt="tk" data-i="${t.id}"`, { late, pre: t.dn ? "feita " : "" })) + `</div>`;
}
// ----- [v1.1] TAREFA FICANDO PARA TRÁS -----
// Uma tarefa sem data, ligada a um táxon, está "parada" desde que ficou disponível: quando foi criada, quando
// a etapa anterior da sequência foi feita ou quando foi feita a última sessão. Etapas que ainda esperam uma
// etapa anterior não contam. Aviso a partir de S.cfg.at dias (Mais › Tarefas); vermelho a partir do dobro.
const criado = t => { const ms = parseInt(String(t.id).slice(0, -5), 36); return isFinite(ms) && ms > 1e12 ? iso(new Date(ms)) : today(); };
function parada(t) {
  if (t.dn || t.d || !txG(t.tx)) return -1;
  let d = criado(t);
  if (t.gr) { const E = etapas(t); if (E.some(y => y.o < t.o && !y.dn)) return -1; const a = E.filter(y => y.o < t.o && y.dc).map(y => y.dc).sort().pop(); if (a && a > d) d = a; }
  const p = (t.ps || []).slice().sort().pop(); if (p && p > d) d = p;
  return Math.max(0, diff(d, today()));
}

// ----- escalas de trabalho -----
// cada escala é um ciclo de letras (ex.: MMMMNNFFFF) a partir de uma data de referência
// [v1.0.1] várias escalas; no calendário, a 1ª fica no canto direito do dia e a 2ª no esquerdo
const ESN = { M: "manhã", T: "tarde", N: "noite", F: "folga" };
const escDia = (e, ds) => { const n = e.pat.length; return e.pat[(((D8(ds) - D8(e.ref) + e.pos - 1) % n) + n) % n]; };
const escLs = ds => feN(ds) ? [] : S.esc.filter(e => e.on && e.pat && e.ref).map(e => ({ n: e.n, l: escDia(e, ds) }));   // [v1.1] nas férias, sem escala
// [v1.1] férias: nome do período que inclui o dia (ou "")
const feN = ds => { const f = (S.fe || []).find(x => x.a && x.b && x.a <= ds && ds <= x.b); return f ? f.n || "Férias" : ""; };

// ----- feriados -----
// fixos (para incluir outro, acrescente ["MM-DD","Nome"] nesta lista); móveis calculados pela Páscoa
const FIX = [["01-01", "Confraternização Universal"], ["01-25", "Aniversário de São Paulo"], ["04-21", "Tiradentes"], ["05-01", "Dia do Trabalho"], ["07-09", "Revolução Constitucionalista"], ["09-07", "Independência do Brasil"], ["10-12", "Nossa Senhora Aparecida"], ["11-02", "Finados"], ["11-15", "Proclamação da República"], ["11-20", "Consciência Negra"], ["12-25", "Natal"]];
function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return new Date(y, mo - 1, da); }
const FC = {};
function feriados(y) {
  if (FC[y]) return FC[y];
  const H = {}, E = iso(easter(y));
  FIX.forEach(([md, n]) => { H[y + "-" + md] = n; });
  H[addD(E, -2)] = "Sexta-feira Santa"; H[addD(E, -48)] = "Carnaval (ponto facultativo)"; H[addD(E, -47)] = "Carnaval (ponto facultativo)"; H[addD(E, 60)] = "Corpus Christi (ponto facultativo)";
  return FC[y] = H;
}
const feriado = ds => S.cfg.fer ? feriados(+ds.slice(0, 4))[ds] || "" : "";
// etiquetas do dia (feriado e escala)
// ----- dias de museu: datas marcadas por você (tocar no dia, no calendário) -----
const isMu = ds => S.mu.includes(ds);
// traz os dias de museu do Diário de Pesquisa (arquivo de cópia de segurança): atividades da agenda com "museu" no nome
function muImport(D) {
  const L = ((D && (D.ag || (D.data && D.data.ag))) || []).filter(e => e && e.d && /museu/i.test(e.t || "")), lim = addD(today(), 400);
  let n = 0; const add = d => { if (!isMu(d)) { S.mu.push(d); n++; } };
  L.forEach(e => {
    const r = e.rp;
    if (!r || !r.f) return add(e.d);
    const k = Math.max(1, +r.n || 1), end = r.u && r.u < lim ? r.u : lim, ex = e.ex || [], [y, m, d] = e.d.split("-").map(Number);
    for (let i = 0; i < 2000; i++) {
      let ds;
      if (r.f === "d") ds = addD(e.d, i * k); else if (r.f === "w") ds = addD(e.d, i * k * 7);
      else { const mm = r.f === "m" ? m - 1 + i * k : m - 1, yy = (r.f === "y" ? y + i * k : y) + Math.floor(mm / 12), M = ((mm % 12) + 12) % 12; if (d > new Date(yy, M + 1, 0).getDate()) continue; ds = yy + "-" + p2(M + 1) + "-" + p2(d); }
      if (ds > end) break; if (!ex.includes(ds)) add(ds);
    }
  });
  S.mu.sort(); return { n, a: L.length };
}
function diaChips(ds) { const h = feriado(ds), fe = feN(ds); return (h ? `<span class="chip hol">${esc(h)}</span>` : "") + (fe ? `<span class="chip fe">${esc(fe)}</span>` : "") + (isMu(ds) ? `<span class="chip mu">Museu</span>` : "") + escLs(ds).map(x => `<span class="chip esc ${x.l}">${esc(x.n)}: ${esc(ESN[x.l] || x.l)}</span>`).join(""); }

// =====================================================================
// 4. JANELAS E AVISOS
// =====================================================================
let MH = 0, RS = null, FCB = null, CF = null, UNDO = null, TT = 0;
// abre a janela (o botão "voltar" do celular fecha a janela em vez de sair do app)
function openM(html) {
  const md = $("#modal"), was = md.classList.contains("on"), sc = was && md.firstChild ? md.firstChild.scrollTop : 0;
  RS = null;
  md.innerHTML = `<div class="sheet">${html}</div>`; md.classList.add("on");
  if (was) md.firstChild.scrollTop = sc;
  if (!MH) { history.pushState({ m: 1 }, ""); MH = 1; }
}
function closeM() { $("#modal").classList.remove("on"); $("#modal").innerHTML = ""; RS = null; if (MH) { MH = 0; history.back(); } }
addEventListener("popstate", () => { if (MH) { MH = 0; RS = null; $("#modal").classList.remove("on"); $("#modal").innerHTML = ""; } });
const modalOn = () => $("#modal").classList.contains("on");
// aviso rápido embaixo; com "undo", aparece o botão DESFAZER
function toast(msg, undo) {
  const t = $("#toast"); t.innerHTML = `<span>${esc(msg)}</span>` + (undo ? '<button data-a="undo">Desfazer</button>' : "");
  t.style.display = "flex"; UNDO = undo || null; clearTimeout(TT);
  TT = setTimeout(() => { t.style.display = "none"; UNDO = null; }, undo ? 6500 : 2800);
}
// fecha a janela, guarda, redesenha e avisa
function done(msg) { closeM(); save(); render(); if (msg) toast(msg); }
// excluir (ou qualquer mudança grande) com DESFAZER
function rm(msg, fn) { const snap = JSON.stringify(S); fn(); closeM(); save(); render(); toast(msg, snap); }
// pergunta de confirmação
function conf(msg, btn, fn) { openM(`<p class="cfm">${esc(msg)}</p><div class="r"><button class="dng" data-a="cfok">${esc(btn)}</button><button class="sec" data-a="cfno">Cancelar</button></div>`); CF = fn; }
// formulário simples: campos {k: chave, l: rótulo, t: tipo (text, date, time, number, sel, chk, area, cor, note), o: opções, ph: exemplo}
function form(tit, F, v, ok, del, delL) {
  const h = F.map(f => {
    const val = v[f.k] == null ? "" : v[f.k];
    if (f.t === "note") return `<p class="fnote">${f.l}</p>`;
    if (f.t === "chk") return `<label class="ck"><input type="checkbox" data-f="${f.k}"${val ? " checked" : ""}><span>${esc(f.l)}</span></label>`;
    if (f.t === "sel") return `<label>${esc(f.l)}<select data-f="${f.k}">${f.o.map(o => `<option${o === val ? " selected" : ""}>${esc(o)}</option>`).join("")}</select></label>`;
    if (f.t === "area") return `<label>${esc(f.l)}<textarea data-f="${f.k}">${esc(val)}</textarea></label>`;
    if (f.t === "cor") return `<div class="flb">${esc(f.l)}<div class="pick cores" data-f="${f.k}" data-v="${esc(val)}">${Object.keys(COR).map(c => `<button type="button" class="cb${c === val ? " on" : ""}" style="--c:var(--c-${c})" data-a="cpick" data-i="${c}" aria-label="${COR[c]}"></button>`).join("")}</div></div>`;
    return `<label>${esc(f.l)}<input type="${f.t || "text"}" data-f="${f.k}" value="${esc(val)}"${f.ph ? ` placeholder="${esc(f.ph)}"` : ""}></label>`;
  });
  openM(`<h3>${esc(tit)}</h3>${h.join("")}<div class="r"><button class="pri" data-a="fok">Salvar</button>${del ? `<button class="dng" data-a="fdel">${esc(delL || "Excluir")}</button>` : ""}<button class="sec" data-a="cfno">Cancelar</button></div>`);
  FCB = { ok, del };
}
function formVals() { const v = {}; document.querySelectorAll("#modal [data-f]").forEach(el => { v[el.dataset.f] = el.classList.contains("pick") ? el.dataset.v : el.type === "checkbox" ? el.checked : el.value.trim(); }); return v; }
function baixar(nome, txt, tipo) { const u = URL.createObjectURL(new Blob([txt], { type: tipo })), a = document.createElement("a"); a.href = u; a.download = nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); }

// =====================================================================
// 5. ABA HOJE
// Atrasadas · Hoje · Amanhã · Próximos 7 dias · Mais adiante · Sem data · Feitas hoje
// =====================================================================
const V = { tab: "hoje", cal: null, txq: "", open: { sem: 1 } };   // o que está na tela agora (não vai para o Drive)
function bloco(tit, L, o) { return L.length ? `<div class="grp${o && o.cls ? " " + o.cls : ""}">${tit}<small>${L.length}</small></div><div class="card tl">${L.map(t => linha(t, o)).join("")}</div>` : ""; }
function retratil(k, tit, L, o) { return L.length ? `<details class="rt" data-k="${k}"${V.open[k] ? " open" : ""}><summary class="grp">${tit}<small>${L.length}</small></summary><div class="card tl">${L.map(t => linha(t, o)).join("")}</div></details>` : ""; }
// [v1.0.2] "Sem data" agrupado por tarefa: a mesma tarefa de várias espécies fica junta, com um botão para marcar a data de todas
// [v1.0.5] botão "↕ Ordem" (aparece quando há 2 ou mais espécies)
function ordBtn(L) { const ids = [...new Set(L.filter(t => { const x = txG(t.tx); return x && x.r === "s"; }).map(t => t.tx))]; return ids.length > 1 ? `<button class="lnk ordb" data-a="ordg" data-i="${ids.join(",")}">↕ Ordem</button>` : ""; }
// [v1.0.4] os grupos seguem a ordem do fluxo: a posição do modelo na sequência (Mais › Sequências) e,
// para modelos fora de sequência, a ordem da lista de modelos; texto livre por último. Dentro do grupo, por táxon.
function fluxo(t) {
  if (!t.md) return 1e6;
  for (let i = 0; i < S.sq.length; i++) { const j = S.sq[i].et.indexOf(t.md); if (j >= 0) return i * 100 + j; }
  const k = mdOrd().findIndex(m => m.id === t.md); return 1e4 + (k < 0 ? 999 : k);   // [v1.2] ordem por tipo
}
function semData(L) {
  const G = {}; L.forEach(t => { const k = t.md ? t.md + "|" + (t.sb || "") : "t:" + tkTit(t);   // [v1.1.4] subcategoria separa o grupo
  (G[k] = G[k] || []).push(t); });
  Object.values(G).forEach(g => g.sort(cmpSp));
  return Object.values(G).sort((a, b) => fluxo(a[0]) - fluxo(b[0]) || tkTit(a[0]).localeCompare(tkTit(b[0]), "pt")).map(g => {
    if (g.length < 2) return `<div class="card tl">${linha(g[0])}</div>`;
    const spp = g.every(t => { const x = txG(t.tx); return x && x.r === "s"; });
    return `<div class="card tl sdg"><div class="sdh" style="--c:var(--c-${tkCor(g[0])})"><b>${esc(tkTit(g[0]))}</b><small>${g.length} ${spp ? "spp." : "tarefas"}</small>${ordBtn(g)}</div>${g.map(t => linha(t, { sem: 1 })).join("")}`
      + `<div class="sdf">${dpill("", `data-dt="tk" data-i="${g.map(t => t.id).join(",")}"`, { txt: "Marcar data para as " + g.length, cls: "all" })}</div></div>`;
  }).join("");
}
function vHoje() {
  const td = today(), am = addD(td, 1), s7 = addD(td, 7), P = S.tk.filter(t => !t.dn), by = f => P.filter(f).sort(ord);
  const at = by(t => t.d && t.d < td), hj = by(t => t.d === td), amn = by(t => t.d === am), sem = by(t => t.d > am && t.d <= s7), dep = by(t => t.d > s7), nd = by(t => !t.d);
  const feitas = S.tk.filter(t => t.dn && t.dc === td), partes = S.tk.filter(t => (t.ps || []).includes(td));
  const lim = +S.cfg.at || 14, atr = nd.filter(t => parada(t) >= lim);
  let h = `<div class="hjh"><b>${esc(fmtX(td))}</b>${diaChips(td)}</div>`;
  if (atr.length) h += `<button class="atr" data-a="vatr"><b>${pl(atr.length, "tarefa ficando para trás", "tarefas ficando para trás")}</b><small>sem data há ${lim} dias ou mais · ver no Sem data ›</small></button>`;   // [v1.1]
  h += bloco("Atrasadas", at, { cls: "red" });
  h += hj.length ? bloco("Hoje", hj) : `<div class="grp">Hoje</div><div class="empty sm">${feitas.length ? "Tudo feito por hoje ✓" : "Nada marcado para hoje."}<br><small>Toque no + para criar uma tarefa.</small></div>`;
  h += bloco("Amanhã · " + fmt(am), amn);
  h += bloco("Próximos 7 dias", sem);
  h += retratil("dep", "Mais adiante", dep);
  h += nd.length ? `<details class="rt" data-k="sem"${V.open.sem ? " open" : ""}><summary class="grp">Sem data<small>${nd.length}</small></summary>${semData(nd)}</details>` : "";
  h += feitas.length || partes.length ? `<details class="rt" data-k="fh"${V.open.fh ? " open" : ""}><summary class="grp">Feitas hoje<small>${feitas.length + partes.length}</small></summary><div class="card tl">${feitas.map(t => linha(t)).join("")}${partes.map(t => linha(t, { parte: td })).join("")}</div></details>` : "";
  return h;
}

// =====================================================================
// 6. ABA CALENDÁRIO
// =====================================================================
// [v1.2] linha das vagas do dia de museu: tarefas de bancada, horas estimadas e − + para ajustar só este dia
function vagasH(ds) {
  const B = bancDia(ds), h = hSoma(B), aj = S.vd[ds] != null && +S.vd[ds] !== vagasP(ds);
  return `<div class="vgl"><span class="g1">Bancada: ${pl(B.length, "tarefa", "tarefas")}${h.h ? " · ≈ " + hF(h.h) : ""}${h.h && h.sem ? ` <small>(${h.sem} sem tempo)</small>` : ""}</span><span class="vgc">vagas <button class="ic" data-a="vgm" data-d="-1" aria-label="Menos uma vaga neste dia">−</button><b>${vagas(ds)}</b><button class="ic" data-a="vgm" data-d="1" aria-label="Mais uma vaga neste dia">+</button></span></div>`
    + (aj ? `<div class="vgp">padrão ${turnoN(ds)}: ${vagasP(ds)} · <button class="lnk" data-a="vgr">voltar ao padrão</button></div>` : `<div class="vgp"></div>`);
}
function vCal() {
  const c = V.cal, td = today(), M = {}, mm = c.y + "-" + p2(c.m + 1);
  S.tk.forEach(t => { const d = tkDia(t); if (d && d.slice(0, 7) === mm) (M[d] = M[d] || []).push(t); });
  const PT = {}; S.tk.forEach(t => (t.ps || []).forEach(d => { if (d.slice(0, 7) === mm) PT[d] = (PT[d] || 0) + 1; }));   // [v1.1] sessões (partes feitas)
  const CD = {}; S.cd.forEach(x => { if (x.d && x.d.slice(0, 7) === mm) (CD[x.d] = CD[x.d] || []).push(x); });
  const k0 = new Date(c.y, c.m, 1).getDay(), nd = new Date(c.y, c.m + 1, 0).getDate();
  let g = ""; for (let i = 0; i < k0; i++) g += "<span></span>";
  for (let d = 1; d <= nd; d++) {
    const ds = mm + "-" + p2(d), it = M[ds] || [], h = feriado(ds), L = escLs(ds);
    const dots = it.slice(0, 4).map(t => t.dn ? `<i class="dot ok" style="--c:var(--c-${tkCor(t)})"></i>` : `<i class="dot${!t.dn && ds < td ? " late" : ""}" style="--c:var(--c-${tkCor(t)})"></i>`).join("") + (PT[ds] ? `<i class="dot hf"></i>` : "") + ((CD[ds] || []).length ? `<i class="dot cdd"></i>` : "");
    g += `<button class="cl${h ? " hol" : (k0 + d - 1) % 7 === 0 ? " dom" : ""}${feN(ds) ? " fe" : ""}${isMu(ds) ? " mu" : ""}${ds === td ? " td" : ""}${ds === c.d ? " sel" : ""}" data-a="agd" data-i="${ds}">${L[0] ? `<span class="sc ${L[0].l}">${esc(L[0].l)}</span>` : ""}${L[1] ? `<span class="sc s2 ${L[1].l}">${esc(L[1].l)}</span>` : ""}<b>${d}</b><span class="dots">${dots}${it.length > 4 ? "+" : ""}</span>${isMu(ds) && ds >= td ? `<span class="vg">${bancDia(ds).length}/${vagas(ds)}</span>` : ""}</button>`;
  }
  const day = S.tk.filter(t => tkDia(t) === c.d).sort((a, b) => a.dn - b.dn || ord(a, b)), cds = S.cd.filter(x => x.d === c.d), pts = S.tk.filter(t => (t.ps || []).includes(c.d));
  return `<div class="r mh"><button class="sec nav" data-a="agm" data-i="-1" aria-label="Mês anterior">‹</button><b>${esc(new Date(c.y, c.m, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" }))}</b><button class="sec nav" data-a="agm" data-i="1" aria-label="Próximo mês">›</button></div>`
    + `<div class="cg">${["D", "S", "T", "Q", "Q", "S", "S"].map(x => `<small>${x}</small>`).join("")}${g}</div>`
    + `<div class="r"><div class="grp g1">${esc(fmtX(c.d))}${c.d === td ? " · hoje" : ""}</div>${c.d !== td ? `<button class="lnk" data-a="agt">Ir para hoje</button>` : ""}</div>`
    + `<div class="r dmr"><div class="dch g1">${diaChips(c.d)}</div><button class="lnk mutl" data-a="mut">${isMu(c.d) ? "Desmarcar museu" : "+ Dia de museu"}</button></div>`   // [v1.1.4] mais discreto
    + `${isMu(c.d) ? `<div class="r mur"><button class="sec mub psh" data-a="mupsh">⇢ Empurrar daqui em diante</button><button class="sec mub psh" data-a="muadi">⇠ Adiantar este bloco</button></div>${vagasH(c.d)}` : ""}`
    + cds.map(x => `<div class="card cdl" data-a="ecd" data-i="${x.id}"><b>⏳ ${esc(x.n)}</b><small>Contagem regressiva</small></div>`).join("")
    + (pts.length ? `<div class="card tl">${pts.map(t => linha(t, { parte: c.d })).join("")}</div>` : "")
    + (day.length ? `<div class="card tl">${day.map(t => linha(t, {})).join("")}</div>${ordBtn(day.filter(t => !t.dn)) ? `<div class="r end">${ordBtn(day.filter(t => !t.dn)).replace("↕ Ordem", "↕ Ordem das espécies")}</div>` : ""}` : pts.length ? "" : `<div class="empty sm">Nada neste dia. Toque no + para criar uma tarefa nele.</div>`)
    + `<details class="lg"><summary>Legenda</summary><p class="note">Bolinha com a cor do modelo = tarefa a fazer (com contorno vermelho: atrasada); ✓ = feita (aparece no dia em que foi feita); roxa clara = contagem regressiva. Domingos em azul; feriados com o número em vermelho. Fundo verde-água = férias (sem a letra da escala). Meia bolinha = parte feita de uma tarefa em várias sessões. Faixa âmbar embaixo do dia = dia de museu; o número embaixo (ex.: 1/2) = tarefas de bancada marcadas / vagas do dia (as vagas de um dia só mudam no − e +, embaixo dos botões Empurrar e Adiantar) (marque ou desmarque em “+ Dia de museu”, ao lado das etiquetas do dia). Com escalas ligadas (Mais › Calendário), as letras nos cantos mostram o turno do dia: a da 1ª escala no canto direito, a da 2ª no esquerdo (M manhã, T tarde, N noite, F folga). O nome de cada uma aparece embaixo do calendário, no dia escolhido.</p></details>`;
}

// =====================================================================
// 7. ABA TÁXONS
// Família › Gênero › Espécie. Os táxons nascem ao criar uma tarefa com um nome novo
// (ou pelo botão + Família). Tocar num táxon mostra as tarefas dele.
// =====================================================================
function txRow(x, cls) { const n = pend(x.id), sx = x.r === "s" && x.sx ? `<small class="sxm">${{ a: "♂♀", m: "♂", f: "♀" }[x.sx] || ""}</small>` : ""; return `<div class="txr ${cls}" data-a="otx" data-i="${x.id}"><span class="g1">${cls === "f" ? "Tarefas da própria família" : txNome(x, 1)}${sx}${cls === "q" ? ` <small>${esc(txSub(x))}</small>` : ""}</span>${n ? `<span class="chip">${n}</span>` : ""}</div>`; }
// [v1.1] gênero que abre e fecha (toque na linha); › abre a página do gênero
function genRow(g, f) {
  const op = V.open["g:" + g.id], E = filhos(g.id), np = pend(g.id) + E.reduce((a, s) => a + pend(s.id), 0);
  return `<div class="txr g${op ? " op" : ""}" data-a="tg" data-i="${g.id}" data-f="${f.id}"><span class="chv">${op ? "▾" : "▸"}</span><span class="g1">${txNome(g, 1)}</span><small>${E.length} ${E.length === 1 ? "sp." : "spp."}</small>${np ? `<span class="chip">${np}</span>` : ""}<button class="ic go" data-a="otx" data-i="${g.id}" aria-label="Abrir a página do gênero">›</button></div>`;
}
function txList() {
  const q = V.txq.trim().toLowerCase();
  if (q) { const L = S.tx.filter(x => txFull(x).toLowerCase().includes(q)).sort((a, b) => txFull(a).localeCompare(txFull(b))); return L.length ? `<div class="card">${L.map(x => txRow(x, "q")).join("")}</div>` : `<div class="empty sm">Nenhum táxon com “${esc(V.txq.trim())}”.</div>`; }
  const F = S.tx.filter(x => x.r === "f").sort(byN);
  if (!F.length) return `<div class="empty">Nenhum táxon ainda.<br><small>Eles aparecem aqui quando você cria uma tarefa com um nome novo (por exemplo, “Biphyllus punctatus”), ou pelo botão + Família.</small></div>`;
  return F.map(f => {
    const G = filhos(f.id).sort(byN), ns = G.reduce((a, g) => a + filhos(g.id).length, 0), np = pend(f.id) + G.reduce((a, g) => a + pend(g.id) + filhos(g.id).reduce((b, s) => b + pend(s.id), 0), 0);
    return `<details class="card fam" data-k="f:${f.id}"${V.open["f:" + f.id] ? " open" : ""}><summary><span class="g1"><b>${esc(f.n)}</b><small>${pl(G.length, "gênero", "gêneros")} · ${pl(ns, "espécie", "espécies")}${np ? " · " + pl(np, "tarefa", "tarefas") + " a fazer" : ""}</small></span></summary>`
      + `${txRow(f, "f")}${G.map(g => genRow(g, f) + (V.open["g:" + g.id] ? filhos(g.id).sort((a, b) => a.nn - b.nn || byN(a, b)).map(s => txRow(s, "s")).join("") : "")).join("")}</details>`;
  }).join("");
}
function vTax() { return `<div class="r txb"><input type="search" id="txq2" placeholder="Buscar família, gênero ou espécie" value="${esc(V.txq)}" autocomplete="off"><button class="lnk" data-a="txfa">Fechar todos</button></div><div id="txl">${txList()}</div><div class="tools"><button class="sec" data-a="addF">+ Família</button></div>`; }
// janela do táxon: tarefas a fazer e feitas
function oTx(id) {
  const x = txG(id); if (!x) return closeM();
  const P = S.tk.filter(t => t.tx === id && !t.dn).sort(ord), D = S.tk.filter(t => t.tx === id && t.dn).sort((a, b) => (b.dc || "").localeCompare(a.dc || ""));
  const rk = { f: "Família", g: "Gênero", s: "Espécie" }[x.r], ch = { f: "+ Gênero", g: "+ Espécie" }[x.r];
  openM(`<h3 class="txh">${txNome(x, 1)}</h3><p class="note">${rk}${x.r !== "f" ? " · " + esc(txFam(x)) : ""}${x.r === "f" ? " · " + pl(filhos(id).length, "gênero", "gêneros") : x.r === "g" ? " · " + pl(filhos(id).length, "espécie", "espécies") : ""}</p>`
    + (x.r === "s" ? `<div class="flb">Sexos disponíveis <small>(para controle)</small></div><div class="seg sxs">${SXO.map(([k, l]) => `<button class="${x.sx === k ? "on" : ""}" data-a="txsx" data-i="${k}" data-t="${id}">${l}</button>`).join("")}</div>` : "")   // [v1.2]
    + prevH(id)
    + `<div class="flb">A fazer (${P.length})</div>` + (P.length ? `<div class="card tl">${P.map(t => linha(t)).join("")}</div>` : `<p class="note">Nenhuma tarefa a fazer.</p>`) + (P.length ? `<p class="fnote">Toque na data ao lado de cada tarefa para mudar.</p>` : "")
    + (D.length ? `<details class="rt"><summary class="flb">Feitas (${D.length})</summary><div class="card tl">${D.map(t => linha(t)).join("")}</div></details>` : "")
    + `<div class="r"><button class="pri" data-a="ntx" data-i="${id}">Nova tarefa</button>${ch ? `<button class="sec" data-a="addC" data-i="${id}">${ch}</button>` : ""}</div>`
    + `<div class="r"><button class="sec" data-a="etx" data-i="${id}">Editar</button><button class="dng" data-a="dtx" data-i="${id}">Excluir</button><button class="lnk" data-a="cfno">Fechar</button></div>`);
  RS = () => oTx(id);
}
// [v1.2] sexos disponíveis da espécie (só para controle; tocar de novo tira a marcação)
const SXO = [["a", "♂ e ♀"], ["m", "Só ♂"], ["f", "Só ♀"]];
const txForm = r => r === "s" ? [{ k: "n", l: "Epíteto (ou sp. A, sp. 1…)" }, { k: "nn", l: "Espécie não nomeada (não fica em itálico)", t: "chk" }] : [{ k: "n", l: "Nome" }];
function txSave(x, v, r, p) {
  const n = r === "s" ? v.n : cap1(v.n);
  if (!n) { toast("Informe o nome"); return false; }
  const d = findT(r, n, p); if (d && d !== x) { toast("Já existe"); return false; }
  if (!x) x = pushT(r, n, p, v.nn); else { x.n = n; if (r === "s") x.nn = v.nn ? 1 : 0; }
  return x;
}

// =====================================================================
// 7b. RITMO E PREVISÃO [v1.0.3]
// Conta só as tarefas ligadas a um táxon (reuniões, coletas e afins ficam de fora).
//   ritmo de cada tipo de tarefa = quantas você conclui num dia em que faz aquele tipo
//   dias por semana = dias com alguma tarefa feita ÷ semanas da média (Contagem › Ritmo)
//   previsão: os táxons com tarefas a fazer entram numa fila (pela data mais cedo; sem data por último)
//   e o tempo vai somando; a data sai dos dias por semana (automático) ou das folgas da escala
//   que não são dia de museu (pela escala)
// =====================================================================
const nf1 = x => (Math.round(x * 10) / 10).toLocaleString("pt-BR");
// ----- [v1.2] TEMPO ESTIMADO de cada modelo (Contagem › Ritmo, ou Mais › Modelos), em horas -----
// aceita "2,5", "2.5", "2h30", "2 h", "150 min", "1:30"; devolve horas (0 = sem tempo) ou null (não entendeu)
function hP(s) {
  s = String(s || "").trim().toLowerCase().replace(/\s+/g, ""); if (!s) return 0;
  let m;
  if ((m = s.match(/^(\d+):(\d{1,2})$/))) return +m[1] + +m[2] / 60;
  if ((m = s.match(/^(\d+)h(\d{1,2})?(min|m)?$/))) return +m[1] + (m[2] ? +m[2] / 60 : 0);
  if ((m = s.match(/^(\d+(?:[.,]\d+)?)(min|m)$/))) return +m[1].replace(",", ".") / 60;
  if ((m = s.match(/^(\d+(?:[.,]\d+)?)h?$/))) return +m[1].replace(",", ".");
  return null;
}
// 2.5 → "2 h 30"; 1 → "1 h"; 0.75 → "45 min" (arredonda para 5 min)
function hF(h) { const t = Math.round(h * 12) * 5, H = Math.floor(t / 60), M = t % 60; return H ? H + " h" + (M ? " " + p2(M) : "") : M + " min"; }
const tkH = t => { const m = mdG(t.md); return m && +m.h > 0 ? +m.h : 0; };
// soma das horas de uma lista de tarefas; sem = quantas não têm tempo
const hSoma = L => L.reduce((a, t) => { const h = tkH(t); if (h) a.h += h; else a.sem++; return a; }, { h: 0, sem: 0 });
const rKey = t => t.md || "livre";
function ritmo() {
  const N = Math.max(1, Math.min(52, Math.round(+S.cfg.rs) || 8)), td = today(), a = addD(td, -7 * N + 1);
  // [v1.1] as sessões (partes feitas) contam como dias trabalhados; a tarefa conta uma vez, quando é concluída
  const F = S.tk.filter(t => t.dn && t.dc && t.dc >= a && t.dc <= td && t.tx), P = [], M = {};
  S.tk.forEach(t => { if (t.tx) (t.ps || []).forEach(d => { if (d >= a && d <= td) P.push({ t, d }); }); });
  const dias = new Set(F.map(t => t.dc).concat(P.map(p => p.d)));
  F.forEach(t => { const k = rKey(t); (M[k] = M[k] || { n: 0, d: new Set() }).n++; M[k].d.add(t.dc); });
  P.forEach(p => { const k = rKey(p.t); (M[k] = M[k] || { n: 0, d: new Set() }).d.add(p.d); });
  const Rt = {}; Object.keys(M).forEach(k => { if (M[k].n) Rt[k] = M[k].n / M[k].d.size; });
  const W = []; for (let i = N - 1; i >= 0; i--) { const s0 = addD(td, -7 * i - 6), s1 = addD(td, -7 * i); W.push({ a: s0, n: [...dias].filter(d => d >= s0 && d <= s1).length }); }
  return { N, M, Rt, geral: dias.size && F.length ? F.length / dias.size : 1, nd: dias.size, dpw: dias.size / N, ok: dias.size >= 3, W, modo: S.cfg.rm === "e" ? "e" : "a" };
}
// dias de trabalho de uma tarefa (tipo nunca concluído: média geral); [v1.1] descontando as sessões já feitas
const tt = (t, R) => { const b = 1 / (R.Rt[rKey(t)] || R.geral), n = (t.ps || []).length; return n ? Math.max(b * 0.25, b - n) : b; };
const escR = () => S.esc.find(e => e.id === S.cfg.re) || S.esc[0];
// folga e não é museu; [v1.1] nas férias, só os dias de museu
const dispo = ds => { if (feN(ds)) return isMu(ds); const e = escR(); return !!(e && e.pat && e.ref && escDia(e, ds) === "F" && !isMu(ds)); };
// data em que D dias de trabalho terminam, contando de hoje
function fcData(D, R) {
  const need = Math.max(1, Math.ceil(D - 1e-9));
  if (R.modo === "e") { let c = 0, d = today(); for (let i = 0; i < 1500; i++, d = addD(d, 1)) if (dispo(d) && ++c >= need) return d; return ""; }
  return R.dpw ? addD(today(), Math.max(0, Math.ceil(need / R.dpw * 7) - 1)) : "";
}
// dias disponíveis de hoje até ds
function dispAte(ds, R) { if (ds < today()) return 0; if (R.modo === "e") { let c = 0; for (let d = today(); d <= ds; d = addD(d, 1)) if (dispo(d)) c++; return c; } return (diff(today(), ds) + 1) / 7 * R.dpw; }
// fila de previsão: um item por táxon com tarefas a fazer
function fila(R) {
  const G = {}; S.tk.forEach(t => { if (!t.dn && txG(t.tx)) (G[t.tx] = G[t.tx] || []).push(t); });
  const L = Object.keys(G).map(id => { const T = G[id]; return { x: txG(id), n: T.length, H: hSoma(T).h, D: T.reduce((a, t) => a + tt(t, R), 0), d0: T.map(t => t.d || "9999").sort()[0] }; });
  L.sort((a, b) => a.d0.localeCompare(b.d0) || txFull(a.x).localeCompare(txFull(b.x)));
  let acc = 0; L.forEach(i => { acc += i.D; i.acc = acc; i.fc = fcData(acc, R); });
  return L;
}
// previsão de um táxon e dos que estão dentro dele
function prevTx(id, R, Q) {
  const ids = [id]; for (let i = 0; i < ids.length; i++) filhos(ids[i]).forEach(y => ids.push(y.id));
  const I = Q.filter(q => ids.includes(q.x.id)); if (!I.length) return null;
  const last = I.reduce((m, q) => q.acc > m.acc ? q : m, I[0]);
  return { n: I.reduce((a, q) => a + q.n, 0), D: I.reduce((a, q) => a + q.D, 0), acc: last.acc, fc: last.fc };
}
// linha de previsão na página do táxon
// [v1.2] com as horas estimadas (aparecem mesmo antes de o app conhecer o seu ritmo)
function prevH(id) {
  const R = ritmo(), x = txG(id), ids = [id]; for (let i = 0; i < ids.length; i++) filhos(ids[i]).forEach(y => ids.push(y.id));
  const P = S.tk.filter(t => !t.dn && ids.includes(t.tx)); if (!P.length) return "";
  const h = hSoma(P), hs = h.h ? ` · ≈ ${hF(h.h)} estimadas${h.sem ? ` (${pl(h.sem, "tarefa", "tarefas")} sem tempo)` : ""}` : "";
  const pv = R.ok ? prevTx(id, R, fila(R)) : null, pr = x.r === "g" ? "pronto" : "pronta";
  if (!pv) return hs ? `<div class="fcb">Faltam ${pl(P.length, "tarefa", "tarefas")}${hs}</div>` : "";
  return `<div class="fcb">Faltam ${pl(pv.n, "tarefa", "tarefas")}${hs} · ≈ ${pl(Math.ceil(pv.D), "dia", "dias")} de trabalho · ${pv.fc ? `${pr} ≈ ${fmtL(pv.fc)}` : "sem data prevista"} no ritmo atual</div>`;
}
// aviso da contagem ligada a um táxon: fecha ou não fecha?
function cdPrev(c, R, Q) {
  const x = txG(c.tx); if (!x || !R.ok) return "";
  const pv = prevTx(x.id, R, Q), nm = txNome(x, 1);
  if (!pv) return `<div class="fcb">Nada a fazer em ${nm} ✓</div>`;
  const disp = dispAte(c.d, R);
  if (pv.fc && pv.fc <= c.d) return `<div class="fcb">No ritmo atual, o que falta em ${nm} (${pl(pv.n, "tarefa", "tarefas")}) fica pronto ≈ ${fmtL(pv.fc)}: folga de ${pl(diff(pv.fc, c.d), "dia", "dias")}.</div>`;
  const sem = (diff(today(), c.d) + 1) / 7;
  return `<div class="fcb bad">No ritmo atual, o que falta em ${nm} (${pl(pv.n, "tarefa", "tarefas")}) fica pronto ≈ ${pv.fc ? fmtL(pv.fc) + "/" + pv.fc.slice(2, 4) : "?"}: não fecha. Precisa de ≈ ${pl(Math.ceil(pv.acc), "dia", "dias")} de trabalho (contando o que vem antes na fila); até lá há ≈ ${R.modo === "e" ? pl(disp, "folga livre", "folgas livres") : nf1(disp) + " dias de trabalho"}${R.modo === "a" && sem > 0 ? ` (seria preciso ≈ ${nf1(Math.ceil(pv.acc) / sem)} dias por semana)` : ""}.</div>`;
}
// [v1.2] Ritmo por tarefa: o ritmo medido e o tempo estimado (toque para pôr ou mudar), na ordem dos modelos
function rtTempo(R) {
  const M = mdOrd().filter(m => m.lv !== "n"), med = k => R.M[k] ? (R.M[k].n ? `medido: ${nf1(R.Rt[k])} por dia (${R.M[k].n} em ${pl(R.M[k].d.size, "dia", "dias")})` : `em andamento: ${pl(R.M[k].d.size, "sessão", "sessões")}`) : "medido: ainda sem dados";
  const L = M.map(m => `<div class="lr" data-a="rth" data-i="${m.id}"><i class="dot" style="--c:var(--c-${m.c})"></i><span class="g1"><b>${esc(m.n)}</b><small>${med(m.id)}</small></span><span class="est">${+m.h > 0 ? "≈ " + hF(+m.h) : "<small>+ tempo</small>"}</span><span class="chev">›</span></div>`);
  if (R.M.livre) L.push(`<div class="lr"><span class="g1"><b>Texto livre</b><small>${med("livre")}</small></span></div>`);
  return `<div class="grp">Ritmo por tarefa</div><div class="card">${L.join("") || '<p class="note pad">Nenhum modelo com táxon.</p>'}</div><p class="note">O tempo estimado é seu: ponha o do caso mais demorado e atualize quando quiser, conforme o andamento. Ele aparece nas tarefas, na página do táxon e nos dias de museu.</p>`;
}
// subaba Contagem › Ritmo
function vRit() {
  const R = ritmo(), e = escR();
  let h = `<div class="card pad rcf"><div class="seg">${[["a", "Automático"], ["e", "Pela escala"]].map(([k, l]) => `<button class="${R.modo === k ? "on" : ""}" data-a="rmo" data-i="${k}">${l}</button>`).join("")}</div>`
    + `<label class="kl">Semanas para a média<input type="number" min="1" max="52" data-a="rsem" value="${R.N}"></label>`
    + (R.modo === "e" ? (S.esc.length > 1 ? `<label class="kl">Escala<select data-a="resc">${S.esc.map(x => `<option value="${x.id}"${e && x.id === e.id ? " selected" : ""}>${esc(x.n)}</option>`).join("")}</select></label>` : "")
      + `<p class="note">${e && e.pat ? `Pela escala: contam como disponíveis as folgas (F) de “${esc(e.n)}” que não são dia de museu. Nas férias, contam só os dias de museu.` : "Configure uma escala em Mais › Calendário para usar esta opção."}</p>`
      : `<p class="note">Automático: usa quantos dias por semana você concluiu tarefas, na média das últimas ${pl(R.N, "semana", "semanas")}.</p>`) + `</div>`;
  if (!R.ok) return h + `<div class="empty sm">Ainda aprendendo o seu ritmo.<br><small>A previsão aparece com pelo menos 3 dias de tarefas feitas (ligadas a um táxon) nas últimas ${pl(R.N, "semana", "semanas")}. Até agora: ${pl(R.nd, "dia", "dias")}.</small></div>` + rtTempo(R);
  const mx = Math.max(1, ...R.W.map(w => w.n));
  h += `<div class="grp">Dias com tarefas feitas</div><div class="card pad"><div><span class="big">${nf1(R.dpw)}</span> <small>dias por semana (últimas ${pl(R.N, "semana", "semanas")})</small></div>`
    + `<div class="wk">${R.W.map((w, i) => `<div class="${i === R.W.length - 1 ? "cur" : ""}"><i style="height:${Math.round(w.n / mx * 100)}%">${w.n ? `<small>${w.n}</small>` : ""}</i></div>`).join("")}</div><div class="wkx"><span>${fmt(R.W[0].a)}</span><span>últimos 7 dias</span></div>`;
  if (R.modo === "e") { let c = 0; for (let d = today(), i = 0; i < 56; i++, d = addD(d, 1)) if (dispo(d)) c++; h += `<p class="note">Pela escala: ≈ ${nf1(c / 8)} dias disponíveis por semana nas próximas 8 semanas.</p>`; }
  h += `</div>` + rtTempo(R) + `<p class="note">Para a data prevista, os tipos de tarefa ainda não feitos usam a média geral: ${nf1(R.geral)} tarefas por dia.</p>`;
  const Q = fila(R);
  h += `<div class="grp">Previsão (na ordem das datas)</div>` + (Q.length ? `<div class="card">${Q.map(q => `<div class="lr" data-a="otx" data-i="${q.x.id}"><span class="g1"><b class="sp">${txNome(q.x, 1)}</b><small>faltam ${q.n} · ≈ ${pl(Math.ceil(q.D), "dia", "dias")}${q.H ? " · ≈ " + hF(q.H) : ""}</small></span><span class="chip ${q.fc ? "ok" : "neu"}">${q.fc ? "≈ " + fmtL(q.fc) : "sem previsão"}</span></div>`).join("")}</div>` : `<div class="empty sm">Nenhuma tarefa ligada a táxon a fazer.</div>`);
  return h;
}

// =====================================================================
// 8. ABA CONTAGEM (contagem regressiva, só do que você incluir) · [v1.0.3] subaba Ritmo
// =====================================================================
const FM = { ymd: "Anos, meses e dias", md: "Meses e dias", d: "Só dias" };
const cdT = c => new Date(c.d + "T" + (c.h || "23:59") + ":00");
function cdText(c) {
  const now = new Date(), t = cdT(c); if (isNaN(t)) return "—";
  const ms = t - now, past = ms < 0, a = past ? t : now, b = past ? now : t, days = Math.floor(Math.abs(ms) / 864e5);
  let y = b.getFullYear() - a.getFullYear(), m = b.getMonth() - a.getMonth(), d = b.getDate() - a.getDate(), h = b.getHours() - a.getHours(), n = b.getMinutes() - a.getMinutes();
  if (n < 0) { n += 60; h--; } if (h < 0) { h += 24; d--; } if (d < 0) { d += new Date(b.getFullYear(), b.getMonth(), 0).getDate(); m--; } if (m < 0) { m += 12; y--; }
  const U = [], sh = c.hz > 0 && days < c.hz;   // horas só perto da data
  if (c.fm === "ymd" && y) U.push(pl(y, "ano", "anos"));
  if (c.fm !== "d") { const mm = c.fm === "ymd" ? m : y * 12 + m; if (mm) U.push(pl(mm, "mês", "meses")); }
  const dd = c.fm === "d" ? days : d;
  if (dd || !(U.length || sh)) U.push(dd ? pl(dd, "dia", "dias") : "menos de 1 dia");
  if (sh) { if (h) U.push(h + " h"); if (!days && (n || !U.length)) U.push(n + " min"); }
  const s = U.length > 1 ? U.slice(0, -1).join(", ") + " e " + U[U.length - 1] : U[0] || "agora";
  return past ? "há " + s : s;
}
const cdSt = c => { const ms = cdT(c) - new Date(); return ms < 0 ? "late" : ms < 7 * 864e5 ? "soon" : ""; };
function vCd() {
  const seg = `<div class="seg sub">${[["cd", "Contagens"], ["rt", "Ritmo"]].map(([k, l]) => `<button class="${(V.cdt || "cd") === k ? "on" : ""}" data-a="cdt" data-i="${k}">${l}</button>`).join("")}</div>`;
  if (V.cdt === "rt") return seg + vRit();
  const R = ritmo(), Q = S.cd.some(c => c.tx) && R.ok ? fila(R) : [];
  return seg + (S.cd.slice().sort((a, b) => cdT(a) - cdT(b)).map(c => { const x = txG(c.tx); return `<div class="card cd" data-a="ecd" data-i="${c.id}"><b>${esc(c.n)}</b><div class="cdn ${cdSt(c)}" data-cd="${c.id}">${cdText(c)}</div><small>${fmtL(c.d)}/${c.d.slice(0, 4)}${c.h ? " às " + esc(c.h) : ""}${x ? " · ligada a: " + txNome(x, 1) : ""}</small>${c.nt ? `<div class="note">${esc(c.nt)}</div>` : ""}${x ? cdPrev(c, R, Q) : ""}</div>`; }).join("")
    || '<div class="empty">Nenhuma contagem ainda.<br><small>Toque no + para criar (qualificação, submissão de artigo, defesa…).</small></div>');
}
// [v1.0.3] a contagem pode ser ligada a uma família ou a um gênero (mostra se o que falta fecha a tempo)
const cdTxO = () => [["", "(nenhum)"]].concat(S.tx.filter(x => x.r === "f").sort(byN).flatMap(f => [[f.id, f.n]].concat(filhos(f.id).sort(byN).map(g => [g.id, f.n + " › " + g.n]))));
const cdForm = () => [{ k: "n", l: "Nome" }, { k: "d", l: "Data", t: "date" }, { k: "h", l: "Hora (opcional)", t: "time" }, { k: "fm", l: "Formato", t: "sel", o: Object.values(FM) }, { k: "hz", l: "Mostrar horas quando faltar menos de (dias; 0 = nunca)", t: "number" }, { k: "tx", l: "Ligar a uma família ou gênero (opcional)", t: "sel", o: cdTxO().map(x => x[1]) }, { k: "nt", l: "Notas", t: "area" }];
const cdSave = (c, v) => Object.assign(c, { n: v.n, d: v.d, h: v.h, fm: Object.keys(FM).find(k => FM[k] === v.fm) || "ymd", hz: Math.max(0, +v.hz || 0), tx: (cdTxO().find(x => x[1] === v.tx) || [""])[0], nt: v.nt });
setInterval(() => { if (V.tab === "cd" && V.cdt !== "rt") document.querySelectorAll("[data-cd]").forEach(e => { const c = S.cd.find(x => x.id === e.dataset.cd); if (c) { e.textContent = cdText(c); e.className = "cdn " + cdSt(c); } }); }, 20000);

// =====================================================================
// 9. ABA MAIS: modelos, sequências, calendário, aparência, Google Drive, cópia de segurança
// =====================================================================
const sw = (k, t, d) => `<label class="sw"><span><b>${t}</b><small>${d}</small></span><input type="checkbox" data-a="cfg" data-i="${k}"${S.cfg[k] ? " checked" : ""}><i></i></label>`;
// [v1.2] MODELOS POR TIPO: os grupos saem sozinhos do modelo; a ordem dentro de cada grupo é a da lista S.md
//   (muda com ▲▼ em Mais › Modelos › Organizar) e vale também na janela Nova tarefa e no "Sem data"
const MDG = [["Bancada", m => !!m.b], ["Outras com táxon", m => !m.b && m.lv !== "n"], ["Sem táxon", m => !m.b && m.lv === "n"]];
const mdOrd = () => MDG.flatMap(([, f]) => S.md.filter(f));
function mdLista() {
  const org = V.mdo, sub = m => LV[m.lv || ""] + (m.b ? " · bancada" : "") + (m.ms ? " · várias sessões" : "") + (m.ex ? " · campo “" + esc(m.ex) + "”" : "") + ((m.sc || []).length ? " · " + pl(m.sc.length, "subcategoria", "subcategorias") : "") + (+m.h > 0 ? " · ≈ " + hF(+m.h) : "");
  const h = MDG.map(([n, f]) => { const L = S.md.filter(f); return L.length ? `<div class="mg">${n} · ${L.length}</div>` + L.map((m, i) => `<div class="lr"${org ? "" : ` data-a="emd" data-i="${m.id}"`}><i class="dot" style="--c:var(--c-${m.c})"></i><span class="g1"><b>${esc(m.n)}</b><small>${sub(m)}</small></span>${org ? `<span class="ar"><button class="ic" data-a="mdmv" data-i="${m.id}" data-d="-1"${i ? "" : " disabled"} aria-label="Subir">▲</button><button class="ic" data-a="mdmv" data-i="${m.id}" data-d="1"${i < L.length - 1 ? "" : " disabled"} aria-label="Descer">▼</button></span>` : '<span class="chev">›</span>'}</div>`).join("") : ""; }).join("");
  return `<div class="grp hdr2">Modelos de tarefa${S.md.length > 1 ? `<button class="lnk" data-a="mdo">${org ? "✓ Pronto" : "↕ Organizar"}</button>` : ""}</div><div class="card mdl">${h || '<p class="note pad">Nenhum modelo.</p>'}</div>`;
}
function vMais() {
  const tema = document.documentElement.getAttribute("data-theme") || "";
  let h = mdLista() + `<button class="sec wide" data-a="addMd">+ Modelo</button>`;   // [v1.2] por tipo, com Organizar
  h += `<div class="grp">Sequências</div><div class="card">${S.sq.map(s => `<div class="lr" data-a="esq" data-i="${s.id}"><span class="sqic">⇢</span><span class="g1"><b>${esc(s.n)}</b><small>${s.et.map(id => { const m = mdG(id); return m ? esc(m.n) : ""; }).filter(Boolean).join(" → ")}</small></span><span class="chev">›</span></div>`).join("") || '<p class="note pad">Nenhuma sequência.</p>'}</div><button class="sec wide" data-a="addSq">+ Sequência</button>`;
  h += `<div class="grp">Calendário</div><div class="card pad">${sw("fer", "Feriados", "Nacionais, mais 25/01, 09/07 e 20/11; Carnaval e Corpus Christi como ponto facultativo")}`
    + S.esc.map((e, i) => `<div class="lr" data-a="escf" data-i="${e.id}"><span class="g1"><b>Escala: ${esc(e.n)}</b><small>${e.on && e.pat ? "Ligada · ciclo " + esc(e.pat) + (i < 2 ? " · canto " + (i ? "esquerdo" : "direito") + " do dia" : " · só embaixo do calendário") : "Desligada"}</small></span><span class="chev">›</span></div>`).join("")
    + `<div class="lr" data-a="escf"><span class="g1"><b class="lk">+ Escala de trabalho</b></span></div></div>`
    + `<div class="card pad"><b>Férias</b><p class="note">Os dias aparecem com fundo verde-água no calendário, sem a letra da escala. No Ritmo “pela escala”, contam como disponíveis só os dias de museu.</p>` + S.fe.slice().sort((a, b) => a.a.localeCompare(b.a)).map(f => `<div class="lr" data-a="fef" data-i="${f.id}"><span class="g1"><b>${esc(f.n || "Férias")}</b><small>${fmt(f.a)}/${f.a.slice(0, 4)} a ${fmt(f.b)}/${f.b.slice(0, 4)} · ${pl(diff(f.a, f.b) + 1, "dia", "dias")}</small></span><span class="chev">›</span></div>`).join("") + `<div class="lr" data-a="fef"><span class="g1"><b class="lk">+ Férias</b></span></div></div>`
    + `<div class="card pad"><b>Vagas nos dias de museu</b><p class="note">Quantas tarefas de bancada cabem num dia de museu, pelo turno da escala “${esc((escR() || { n: "—" }).n)}” naquele dia. Vale para os movimentos em conjunto (adiar e adiantar); à mão você pode pôr mais. Para mudar só um dia, use o − e + no próprio dia, no Calendário.</p>${[["M", "Manhã"], ["N", "Noite"], ["F", "Folga e férias"]].map(([l, n]) => `<div class="cap"><span class="g1">${n}</span><button class="ic" data-a="capm" data-i="${l}" data-d="-1" aria-label="Menos">−</button><b>${+S.cfg.cap[l] || 0}</b><button class="ic" data-a="capm" data-i="${l}" data-d="1" aria-label="Mais">+</button></div>`).join("")}</div>`
    + `<div class="card pad"><b>Dias de museu</b><p class="note">${pl(S.mu.filter(d => d >= today()).length, "dia marcado", "dias marcados")} de hoje em diante. Para marcar, toque no dia no Calendário. Para trazer do Diário de Pesquisa: lá, salve a cópia de segurança e escolha o arquivo aqui; entram as atividades da agenda que tenham “museu” no nome.</p><label class="sec kfile">Trazer do Diário de Pesquisa<input type="file" id="muf" accept=".json,.txt,application/json,text/plain"></label></div>`;
  h += `<div class="grp">Tarefas</div><div class="card pad"><label class="kl">Avisar tarefa sem data parada há (dias)<input type="number" min="1" max="365" data-a="atrd" value="${+S.cfg.at || 14}"></label><p class="note">Vale para tarefas ligadas a um táxon. A etiqueta fica âmbar a partir desse número de dias e vermelha a partir do dobro; o aviso aparece no alto do Hoje.</p></div>`;
  h += `<div class="grp">Aparência</div><div class="seg">${[["", "Automático"], ["light", "Claro"], ["dark", "Escuro"]].map(([k, l]) => `<button class="${tema === k ? "on" : ""}" data-a="tema" data-i="${k}">${l}</button>`).join("")}</div>`;
  h += `<div class="grp">Google Drive</div>${driveH()}`;
  h += `<div class="grp">Cópia de segurança</div><div class="card pad"><p class="note">Um arquivo com todos os dados, para guardar onde quiser ou passar para outro aparelho sem a conta Google.</p><div class="tools"><button class="sec" data-a="bkx">Salvar arquivo</button><label class="sec kfile">Restaurar arquivo<input type="file" id="bkf" accept=".json,application/json"></label></div></div>${outraH()}`;
  h += `<p class="note ver">Agenda de Pesquisa · versão ${VERSAO}<br>Dados guardados neste aparelho${typeof SY !== "undefined" && SY.on ? " e no seu Google Drive" : ""}.</p>`;
  return h;
}
const mdForm = [{ k: "n", l: "Nome" }, { k: "c", l: "Cor", t: "cor" }, { k: "lv", l: "Em que nível de táxon", t: "sel", o: Object.values(LV) }, { k: "ex", l: "Campo extra (opcional): o nome do campo", ph: "posição, seção, lâmina…" }, { k: "sc", l: "Subcategorias (opcional), separadas por vírgula", ph: "Reunião, Aula, Banca…" }, { k: "h", l: "Tempo estimado (opcional): 2h30, 2,5 ou 150 min", ph: "2h30" }, { k: "ms", l: "Em várias sessões (cada vez que trabalhar, marca uma parte; termina quando você concluir)", t: "chk" }, { k: "b", l: "Tarefa de bancada (ocupa vaga nos dias de museu e entra nos movimentos em conjunto)", t: "chk" }, { k: "x", l: "O nível filtra as sugestões de táxon ao criar a tarefa; “Sem táxon” serve para reuniões, coletas e triagens gerais (não pergunta o táxon e não entra no ritmo). O campo extra aparece na tarefa para você completar (ex.: “Fotografar habitus · posição: lateral”).", t: "note" }];
function mdSave(m, v) { if (!v.n) { toast("Informe o nome"); return false; } const hh = hP(v.h); if (hh == null) { toast("Não entendi o tempo: use 2h30, 2,5 ou 150 min"); return false; } m.h = hh; return Object.assign(m, { n: v.n, c: v.c || "verde", lv: Object.keys(LV).find(k => LV[k] === v.lv) || "", ex: v.ex, sc: scList(v.sc), ms: v.ms ? 1 : 0, b: v.b ? 1 : 0 }); }
// [v1.1.4] subcategorias digitadas "Reunião, Aula" → ["Reunião", "Aula"] (sem repetir)
function scList(s) { const R = []; String(s || "").split(/[,;]/).map(x => x.trim()).filter(Boolean).forEach(x => { if (!R.some(y => y.toLowerCase() === x.toLowerCase())) R.push(x); }); return R; }
// editor de sequência (etapas em ordem, mudadas com ▲ ▼ ✕)
let SQ = null;
function sqR() {
  const opts = S.md.map(m => `<option value="${m.id}">${esc(m.n)}</option>`).join("");
  openM(`<h3>${SQ.id ? "Editar sequência" : "Nova sequência"}</h3><label>Nome<input data-sq="n" value="${esc(SQ.n)}" placeholder="Fluxo de lâminas"></label>`
    + `<div class="flb">Etapas</div><div class="card sqe">${SQ.et.map((id, i) => { const m = mdG(id); return `<div class="lr"><span class="sqn">${i + 1}</span><span class="g1"><b>${m ? esc(m.n) : "(modelo excluído)"}</b></span><button class="ic" data-a="squp" data-i="${i}" aria-label="Subir">▲</button><button class="ic" data-a="sqdn" data-i="${i}" aria-label="Descer">▼</button><button class="ic" data-a="sqrm" data-i="${i}" aria-label="Tirar">✕</button></div>`; }).join("") || '<p class="note pad">Nenhuma etapa ainda.</p>'}</div>`
    + `<label>Acrescentar etapa<select data-a="sqadd"><option value="">Escolha um modelo…</option>${opts}</select></label><p class="fnote">Mudar a sequência não altera as tarefas que já foram criadas com ela.</p>`
    + `<div class="r"><button class="pri" data-a="sqok">Salvar</button>${SQ.id ? '<button class="dng" data-a="sqdel">Excluir</button>' : ""}<button class="sec" data-a="cfno">Cancelar</button></div>`);
}
const feForm = [{ k: "n", l: "Nome", ph: "Férias do Trabalho" }, { k: "a", l: "Início", t: "date" }, { k: "b", l: "Fim", t: "date" }];   // [v1.1]
const escForm = [{ k: "n", l: "Nome", ph: "Trabalho" }, { k: "pat", l: "Ciclo: uma letra por dia (M manhã, T tarde, N noite, F folga)", ph: "MMMMNNFFFF" }, { k: "ref", l: "Uma data qualquer do ciclo", t: "date" }, { k: "pos", l: "Em que dia do ciclo cai essa data (1 = primeira letra)", t: "number" }, { k: "on", l: "Mostrar a escala no calendário", t: "chk" }];

// =====================================================================
// 10. NOVA TAREFA / EDITAR TAREFA
// NT = o que está sendo preenchido na janela
//   sel: "m:id" (modelo), "s:id" (sequência) ou "livre"; t: texto livre; ex: campo extra;
//   tx: táxon escolhido; q: busca de táxon; d: data; nt: nota; sx: campos extras das etapas; sd: datas das etapas;
//   nw: táxon novo sendo criado; sb: subcategoria; nsb: caixa "nova subcategoria" aberta; nsbv: o que foi digitado nela
// =====================================================================
let NT = null;
function novaTarefa(o) { o = o || {}; NT = { id: "", sel: "", sb: "", nsb: 0, nsbv: "", t: "", ex: "", tx: o.tx || "", q: "", d: o.d != null ? o.d : today(), nt: "", sx: {}, sd: {}, nw: null, ms: 0, ps: [] }; ntR(); }
function editarTarefa(id) {
  const t = S.tk.find(x => x.id === id); if (!t) return;
  const tx0 = txG(t.tx);
  NT = { id, sel: t.md && mdG(t.md) ? "m:" + t.md : "livre", sb: t.sb || "", nsb: 0, nsbv: "", t: t.md && mdG(t.md) ? "" : (t.t || tkTit(t)), ex: t.ex || "", tx: tx0 ? t.tx : "", q: !tx0 && t.txn ? t.txn : "", d: t.dn ? (t.dc || t.d || "") : (t.d || ""), nt: t.nt || "", sx: {}, sd: {}, nw: null, ms: t.ms ? 1 : 0, ps: (t.ps || []).slice().sort() };
  ntR();
}
// nível de táxon do modelo escolhido (filtra as sugestões)
function nivel() {
  if (NT.id) { const t = S.tk.find(x => x.id === NT.id); if (t && t.gr) { const m = mdG(t.md); return m ? m.lv : ""; } }
  const [k, id] = NT.sel.split(":");
  if (k === "m") { const m = mdG(id); return m ? m.lv : ""; }
  if (k === "s") { const s = sqG(id), m = s && mdG(s.et[0]); return m ? m.lv : ""; }
  return "";
}
// [v1.0.2] a data fica ao lado da tarefa (no alto da janela); sem a área "Quando"
function ntR() {
  const ed = !!NT.id, t = ed ? S.tk.find(x => x.id === NT.id) : null, seq = t && t.gr, td = today();
  const [k, id] = NT.sel.split(":"), m = k === "m" ? mdG(id) : null, s = k === "s" ? sqG(id) : null;
  const chip = (v, l, c, cls) => `<button class="pc${cls ? " " + cls : ""}${NT.sel === v ? " on" : ""}"${c ? ` style="--c:var(--c-${c})"` : ""} data-a="ntsel" data-i="${v}">${esc(l)}</button>`;
  const clr = NT.d && !(t && t.dn) ? `<button class="ic" data-a="ntclr" aria-label="Tirar a data">✕</button>` : "";
  const pill = dpill(NT.d, 'data-dt="nt"', { pre: t && t.dn ? "feita " : "", late: t && !t.dn && NT.d && NT.d < td });
  let h;
  if (ed) {   // título da tarefa com a data ao lado
    const tit = seq ? tkTit(t) : m ? m.n : (NT.t.trim() || "Texto livre");
    h = `<h3>Editar tarefa</h3><div class="ttl"><div class="g1"><b>${esc(tit)}</b>${seq ? `<small>${esc(t.sqn || "Sequência")} · etapa ${t.o + 1} de ${etapas(t).length}</small>` : ""}</div>${pill}${clr}</div>`;
    if (t.dn) h += `<p class="fnote">Tarefa feita: a data ao lado é o dia em que foi feita. No calendário, ela continua no dia em que estava marcada; se você mudar essa data, ela passa para o novo dia.</p>`;
    h += `<div class="r cpr">${dpill("", 'data-dt="cp"', { txt: "+ Copiar para outro dia", cls: "cp" })}<small>com o táxon, o campo extra e as notas</small></div>`;   // [v1.1.2]
  } else h = `<div class="nth"><h3>Nova tarefa</h3>${pill}${clr}</div>`;
  if (seq && !txG(NT.tx)) {   // sequência sem táxon: mostra as etapas aqui (com táxon, ficam na página dele)
    h += `<div class="card sql">${etapas(t).map(y => `<button class="sqi${y.id === t.id ? " cur" : ""}${y.dn ? " ok" : ""}" data-a="ntgo" data-i="${y.id}"><span>${y.dn ? "✓" : y.o + 1}</span><b>${esc(tkTit(y))}</b><small>${y.dn ? "feita " + fmt(y.dc) : y.d ? fmtL(y.d) : "sem data"}</small></button>`).join("")}</div>`;
  }
  if (!seq) {
    h += `<div class="flb">O que fazer</div><div class="pick">${mdOrd().map(x => chip("m:" + x.id, x.n, x.c, "dt")).join("")}${ed ? "" : S.sq.map(x => chip("s:" + x.id, "⇢ " + x.n, "", "seq")).join("")}${chip("livre", "Texto livre", "", "seq")}</div>`;
    if (k === "livre") h += `<label>Tarefa<input data-nt="t" value="${esc(NT.t)}" placeholder="Pedir empréstimo ao museu"></label>`;
  }
  const mm = seq ? mdG(t.md) : m;
  if (m && !seq) h += sbBox(m);   // [v1.1.4] subcategoria do modelo
  if (mm && mm.ex) h += `<label>${esc(cap1(mm.ex))}<input data-nt="ex" value="${esc(NT.ex)}"></label>`;
  if (nivel() !== "n") h += `<div class="flb">Em quê <small>${seq ? "(vale para todas as etapas)" : "(opcional)"}</small></div><div id="txbox">${txBox()}</div>`;   // [v1.0.3] sem táxon: não pergunta
  if (NT.d && (escLs(NT.d).length || feriado(NT.d) || isMu(NT.d))) h += `<div class="dch">${diaChips(NT.d)}</div>`;
  if (s) {   // etapas da sequência, cada uma com a própria data
    const E = s.et.map((mid, i) => ({ x: mdG(mid), i })).filter(z => z.x);
    h += `<div class="flb">Etapas · cada uma com a própria data</div><div class="card sqp">${E.map(({ x, i }, j) => {
      const dd = j ? NT.sd[i] || "" : NT.d;
      return `<div class="lr"><span class="sqn">${j + 1}</span><span class="g1"><b>${esc(x.n)}</b>${x.ex ? `<input data-ntx="${i}" placeholder="${esc(cap1(x.ex))} (opcional)" value="${esc(NT.sx[i] || "")}">` : ""}</span>${j ? dpill(dd, `data-dt="sx" data-i="${i}"`) : dpill(dd, 'data-dt="nt"')}</div>`;
    }).join("")}</div><p class="fnote">A 1ª etapa usa a data do alto; as outras ficam sem data até você escolher. Concluir uma etapa não muda as outras.</p>`;
  }
  if (!s && !(t && t.dn)) {   // [v1.1] várias sessões
    h += `<label class="sw"><span><b>Em várias sessões</b><small>cada vez que trabalhar, marca uma parte; só termina quando você concluir</small></span><input type="checkbox" data-a="ntms"${NT.ms ? " checked" : ""}><i></i></label>`;
    if (NT.ps.length) h += `<div class="flb">Sessões feitas</div><div class="card">${NT.ps.map((d, i) => `<div class="lr"><span class="tck half" aria-hidden="true"></span><span class="g1">sessão ${i + 1}</span><small>${fmtL(d)}</small><button class="ic" data-a="psrm" data-i="${i}" aria-label="Tirar esta sessão">✕</button></div>`).join("")}</div>`;
  }
  h += `<label>Nota (opcional)<textarea data-nt="nt" rows="2">${esc(NT.nt)}</textarea></label>`;
  h += `<div class="r"><button class="pri" data-a="ntok">${ed ? "Salvar" : "Adicionar"}</button>${ed ? '<button class="dng" data-a="ntdel">Excluir</button>' : ""}<button class="sec" data-a="cfno">Cancelar</button></div>`;
  openM(h);
}
// [v1.1.4] SUBCATEGORIAS: escolher uma (tocar de novo tira) ou criar outra, que fica guardada no modelo
function sbBox(m) {
  const L = (m.sc || []).slice(); if (NT.sb && !L.includes(NT.sb)) L.push(NT.sb);   // subcategoria antiga, já tirada do modelo
  const nv = NT.nsb ? `<div class="r nsb"><input data-nt="nsbv" value="${esc(NT.nsbv)}" placeholder="Nome da subcategoria"><button class="sec" data-a="ntsbok">Criar</button></div>` : "";
  if (!L.length && !NT.nsb) return `<div class="r end sbl"><button class="lnk" data-a="ntsbn">+ Subcategoria</button></div>`;
  return `<div class="flb">Subcategoria <small>(opcional)</small></div><div class="pick sbp">${L.map(x => `<button class="pc sb${NT.sb === x ? " on" : ""}" data-a="ntsb" data-i="${esc(x)}">${esc(x)}</button>`).join("")}${NT.nsb ? "" : `<button class="pc seq" data-a="ntsbn">+ Nova</button>`}</div>${nv}`;
}
// aplica o que foi mudado na janela "Editar tarefa" (sem fechar); devolve false se faltar algo
function ntEdita() {
  if (nivel() === "n") { NT.tx = ""; NT.q = ""; }   // [v1.0.3] modelo sem táxon
  const [k, id] = NT.sel.split(":"), x = txG(NT.tx), txn = x ? txFull(x) : "";
  if (k === "livre" && !NT.t.trim()) { toast("Escreva a tarefa"); return false; }
  const t = S.tk.find(y => y.id === NT.id); if (!t) return false;
  const keep = !x && t.txn && NT.q.trim() === t.txn;   // táxon excluído: mantém o nome guardado
  if (!t.gr) { t.md = k === "m" ? id : ""; t.sb = k === "m" ? NT.sb : ""; t.t = k === "livre" ? NT.t.trim() : ""; t.tx = NT.tx; t.txn = keep ? t.txn : txn; }
  else if (t.tx !== NT.tx && !keep) etapas(t).forEach(y => { y.tx = NT.tx; y.txn = txn; });   // táxon vale para a sequência toda
  t.ex = NT.ex.trim(); t.nt = NT.nt.trim();
  if (!t.dn) { t.ms = NT.ms ? 1 : 0; t.ps = NT.ps.slice(); }   // [v1.1]
  if (t.dn) { const nd = NT.d || t.dc || today(); if (nd !== (t.dc || t.d)) { t.dc = nd; t.d = nd; } }   // tarefa feita: mudou o dia em que foi feita → passa para ele [v1.1.2: sem mudar, fica onde está]
  else t.d = NT.d;
  return true;
}
// ----- escolher o táxon (com busca) -----
function txBox() {
  if (NT.nw) return nwH();
  const x = txG(NT.tx);
  if (x) return `<div class="txsel"><span class="g1">${txNome(x, 1)} <small>${esc(txSub(x))}</small></span>${NT.id ? `<button class="lnk" data-a="ntop">Abrir ${{ f: "família", g: "gênero", s: "espécie" }[x.r]} ›</button>` : ""}<button class="lnk mut" data-a="txclr">Trocar</button></div>`;
  return `<input type="search" id="txq" data-nt="q" placeholder="Digite: Biphyllus punctatus" value="${esc(NT.q)}" autocomplete="off"><div id="txs">${sugH()}</div>`;
}
function sugH() {
  const q = NT.q.trim().toLowerCase(), lv = nivel(); let L;
  if (!q) {   // sem busca: os últimos táxons usados
    const ids = []; for (let i = S.tk.length - 1; i >= 0 && ids.length < 6; i--) { const x = txG(S.tk[i].tx); if (x && !ids.includes(x.id) && (!lv || x.r === lv)) ids.push(x.id); }
    L = ids.map(txG);
  } else L = S.tx.filter(x => (!lv || x.r === lv) && txFull(x).toLowerCase().includes(q)).sort((a, b) => txFull(a).localeCompare(txFull(b))).slice(0, 8);
  const exact = q && S.tx.some(x => txFull(x).toLowerCase() === q);
  return L.map(x => `<button class="sug" data-a="txp" data-i="${x.id}">${txNome(x, 1)} <small>${esc(txSub(x))}</small></button>`).join("")
    + (q && !exact ? `<button class="sug new" data-a="txnew">+ Criar “${esc(NT.q.trim())}”</button>` : "");
}
// ----- criar um táxon novo sem sair da tarefa -----
function nwH() {
  const w = NT.nw, F = S.tx.filter(x => x.r === "f").sort(byN);
  const gx = w.r === "s" && w.g.trim() ? S.tx.find(x => x.r === "g" && x.n.toLowerCase() === w.g.trim().toLowerCase()) : null;
  const needF = w.r === "g" || (w.r === "s" && !gx);
  let h = `<div class="nwb"><div class="pick">${[["f", "Família"], ["g", "Gênero"], ["s", "Espécie"]].map(([r, l]) => `<button class="pc${w.r === r ? " on" : ""}" data-a="nwr" data-i="${r}">${l}</button>`).join("")}</div>`;
  if (w.r === "s") h += `<label>Gênero<input data-nw="g" value="${esc(w.g)}"></label>${gx ? `<p class="note ok">✓ <i>${esc(gx.n)}</i> já está em ${esc(txFam(gx))}</p>` : ""}`;
  h += `<label>${w.r === "s" ? "Epíteto (ou sp. A, sp. 1…)" : "Nome"}<input data-nw="n" value="${esc(w.n)}"></label>`;
  if (w.r === "s") h += `<label class="ck"><input type="checkbox" data-nw="nn"${w.nn ? " checked" : ""}><span>Espécie não nomeada (não fica em itálico)</span></label>`;
  if (needF) h += `<label>Família${w.r === "s" ? " do gênero" : ""}<select data-nw="f"><option value="">Escolha…</option>${F.map(f => `<option value="${f.id}"${w.f === f.id ? " selected" : ""}>${esc(f.n)}</option>`).join("")}<option value="+"${w.f === "+" ? " selected" : ""}>+ Nova família…</option></select></label>${w.f === "+" ? `<label>Nome da nova família<input data-nw="fn" value="${esc(w.fn)}"></label>` : ""}`;
  return h + `<div class="r"><button class="pri" data-a="nwok">Criar e usar</button><button class="sec" data-a="nwno">Voltar</button></div></div>`;
}

// =====================================================================
// 11. CLIQUES, DIGITAÇÃO E INÍCIO
// Cada botão tem data-a="nome da ação" (e data-i com o que ele precisa);
// as ações ficam todas neste objeto A.
// =====================================================================
const A = {
  // ----- abas e botão + -----
  tab(el) { V.tab = el.dataset.i; render(); $("#app").scrollTop = 0; },
  fab() { if (V.tab === "cd") A.addCd(); else if (V.tab === "cal") novaTarefa({ d: V.cal.d }); else novaTarefa(); },
  // ----- janelas -----
  cfok() { const f = CF; CF = null; if (f) f(); },
  cfno() { closeM(); },
  fok() { if (FCB) FCB.ok(formVals()); },
  fdel() { if (FCB && FCB.del) FCB.del(); },
  cpick(el) { const p = el.parentNode; p.dataset.v = el.dataset.i; p.querySelectorAll("button").forEach(b => b.classList.toggle("on", b === el)); },
  undo() { if (UNDO) { S = JSON.parse(UNDO); fix(); UNDO = null; save(); if (modalOn()) closeM(); render(); } $("#toast").style.display = "none"; },
  // ----- tarefas -----
  etk(el) { editarTarefa(el.dataset.i); },
  ck(el) {   // marcar como feita / desmarcar
    const t = S.tk.find(x => x.id === el.dataset.i); if (!t) return;
    const snap = JSON.stringify(S), td = today();
    if (t.dn) { t.dn = 0; t.dc = ""; save(); render(); if (RS) RS(); return toast("Desmarcada", snap); }
    const dc = V.tab === "cal" && !modalOn() && V.cal.d < td ? V.cal.d : td;
    if (t.ms) { PS = { id: t.id, dc, nd: t.d && t.d > td ? t.d : addD(td, 1), back: RS && modalOn() ? RS : null }; return psR(); }   // [v1.1] várias sessões
    const d0 = t.d, msg = concluir(t, dc);
    save(); render();
    if (d0 > dc && muVaga(Object.assign({}, t, { d: d0 }), msg, snap, RS && modalOn() ? RS : null)) return;   // [v1.1.1] abriu vaga
    if (RS) RS(); toast(msg, snap);
  },
  // [v1.1] tarefa em várias sessões: parte feita (com a próxima sessão) ou concluída
  psd(el) { PS.nd = el.dataset.i; psR(); },
  psok() {
    const t = S.tk.find(x => x.id === PS.id); if (!t) return closeM();
    const snap = JSON.stringify(S), P = PS; PS = null;
    t.ps = [...new Set((t.ps || []).concat(P.dc))].sort(); t.d = P.nd;
    const msg = "Parte feita · próxima sessão: " + (t.d ? dRel(t.d) : "sem data");
    save(); render();
    if (t.d && banc(t) && muAsk(t.d, [t.id], msg, P.back)) return;
    if (P.back) P.back(); else closeM(); toast(msg, snap);
  },
  psfim() {
    const t = S.tk.find(x => x.id === PS.id); if (!t) return closeM();
    const snap = JSON.stringify(S), P = PS; PS = null; const d0 = t.d, msg = concluir(t, P.dc);
    save(); render();
    if (d0 > P.dc && muVaga(Object.assign({}, t, { d: d0 }), msg, snap, P.back)) return;   // [v1.1.1]
    if (P.back) P.back(); else closeM(); toast(msg, snap);
  },
  psno() { const b = PS && PS.back; PS = null; if (b) b(); else closeM(); },
  ntsel(el) { NT.sel = el.dataset.i; { const m = NT.sel.startsWith("m:") && mdG(NT.sel.slice(2)); if (!m || !(m.sc || []).includes(NT.sb)) NT.sb = ""; NT.nsb = 0; NT.nsbv = ""; } if (NT.sel === "livre") NT.ex = ""; if (!NT.id) { const m = NT.sel.startsWith("m:") && mdG(NT.sel.slice(2)); NT.ms = m && m.ms ? 1 : 0; } ntR(); },
  ntms(el) { NT.ms = el.checked ? 1 : 0; },
  // [v1.1.4] subcategoria: escolher, abrir a caixa de nova e criar (vai para a lista do modelo)
  ntsb(el) { NT.sb = NT.sb === el.dataset.i ? "" : el.dataset.i; ntR(); },
  ntsbn() { NT.nsb = 1; NT.nsbv = ""; ntR(); const i = $("#modal [data-nt=nsbv]"); if (i) i.focus(); },
  ntsbok() {
    const m = mdG(NT.sel.slice(2)), n = NT.nsbv.trim(); if (!m || !NT.sel.startsWith("m:")) return;
    if (!n) return toast("Escreva o nome da subcategoria");
    m.sc = m.sc || []; const ja = m.sc.find(x => x.toLowerCase() === n.toLowerCase());
    if (!ja) m.sc.push(n); NT.sb = ja || n; NT.nsb = 0; NT.nsbv = ""; save(); ntR();
    if (!ja) toast("Subcategoria criada em “" + m.n + "”");
  },
  psrm(el) { NT.ps.splice(+el.dataset.i, 1); ntR(); },
  dpk(el) { const i = el.querySelector("input"); if (!i) return; try { i.showPicker(); } catch (e) { i.style.pointerEvents = "auto"; i.focus(); i.click(); } },   // abre o calendário
  ntclr() { NT.d = ""; ntR(); },
  ntop() { if (!ntEdita()) return; const tx = NT.tx; save(); render(); oTx(tx); },   // salva e abre a página do táxon
  ntgo(el) { if (el.dataset.i !== NT.id) editarTarefa(el.dataset.i); },
  ntok() {
    if (nivel() === "n") { NT.tx = ""; NT.q = ""; }   // [v1.0.3] modelo sem táxon
    const [k, id] = NT.sel.split(":"), x = txG(NT.tx), txn = x ? txFull(x) : "";
    if (!NT.id && !NT.sel) return toast("Escolha o que fazer");
    if (k === "livre" && !NT.t.trim()) return toast("Escreva a tarefa");
    if (NT.id) {   // editar
      const t = S.tk.find(y => y.id === NT.id), d0 = t && t.d; if (!ntEdita()) return;
      if (t && !t.dn && banc(t) && t.d && t.d !== d0) { save(); render(); if (muAsk(t.d, [t.id], "Tarefa salva", null)) return; }
      return done("Tarefa salva");
    }
    if (k === "s") {   // sequência: uma tarefa por etapa
      const s = sqG(id), gr = uid(), M = s.et.map((mid, i) => ({ mid, i })).filter(z => mdG(z.mid)); if (!M.length) return toast("Essa sequência não tem etapas");
      const ids = [];
      M.forEach((z, j) => S.tk.push({ id: ids[ids.push(uid()) - 1], ms: mdG(z.mid).ms ? 1 : 0, ps: [], md: z.mid, t: "", ex: (NT.sx[z.i] || "").trim(), tx: NT.tx, txn, d: j ? NT.sd[z.i] || "" : NT.d, nt: j ? "" : NT.nt.trim(), dn: 0, dc: "", gr, o: j, iv: s.iv, sqn: s.n }));
      const msg = pl(M.length, "etapa criada", "etapas criadas"), dm = S.tk.filter(t => ids.includes(t.id) && t.d && isMu(t.d) && banc(t)).map(t => t.d).sort()[0];
      if (dm) { save(); render(); if (muAsk(dm, ids, msg, null)) return; }
      return done(msg);
    }
    const nid = uid();
    S.tk.push({ id: nid, ms: NT.ms ? 1 : 0, ps: [], md: k === "m" ? id : "", sb: k === "m" ? NT.sb : "", t: k === "livre" ? NT.t.trim() : "", ex: NT.ex.trim(), tx: NT.tx, txn, d: NT.d, nt: NT.nt.trim(), dn: 0, dc: "" });
    if (NT.d && isMu(NT.d)) { save(); render(); if (muAsk(NT.d, [nid], "Tarefa criada", null)) return; }
    done("Tarefa criada");
  },
  ntdel() {
    const t = S.tk.find(y => y.id === NT.id); if (!t) return closeM();
    if (!t.gr) return rm("Tarefa excluída", () => { S.tk = S.tk.filter(y => y !== t); });
    openM(`<p class="cfm">Excluir só esta etapa ou a sequência inteira (${pl(etapas(t).length, "etapa", "etapas")})?</p><div class="r"><button class="dng" data-a="ntdel1">Só esta etapa</button><button class="dng" data-a="ntdelg">A sequência inteira</button><button class="sec" data-a="cfno">Cancelar</button></div>`);
  },
  ntdel1() { const t = S.tk.find(y => y.id === NT.id); rm("Etapa excluída", () => { S.tk = S.tk.filter(y => y !== t); etapas(t).forEach((y, i) => { y.o = i; }); }); },
  ntdelg() { const t = S.tk.find(y => y.id === NT.id); rm("Sequência excluída", () => { S.tk = S.tk.filter(y => y.gr !== t.gr); }); },
  // ----- táxon dentro da tarefa -----
  txp(el) { NT.tx = el.dataset.i; NT.q = ""; $("#txbox").innerHTML = txBox(); },
  txclr() { NT.tx = ""; NT.q = ""; $("#txbox").innerHTML = txBox(); const q = $("#txq"); if (q) q.focus(); },
  txnew() {   // adivinha o que é: duas palavras = espécie; termina em -idae = família; senão, gênero
    const q = NT.q.trim().replace(/\s+/g, " "), w = q.split(" ");
    if (w.length >= 2) { const ep = w.slice(1).join(" "); NT.nw = { r: "s", g: cap1(w[0]), n: ep, nn: /^sp(\.|\b)/i.test(ep) ? 1 : 0, f: "", fn: "" }; }
    else NT.nw = { r: /idae$/i.test(q) ? "f" : "g", g: "", n: cap1(q), nn: 0, f: "", fn: "" };
    $("#txbox").innerHTML = txBox();
  },
  nwr(el) { const w = NT.nw, r = el.dataset.i; if (r === "s" && w.r !== "s") { w.g = w.n; w.n = ""; } else if (r !== "s" && w.r === "s") { w.n = w.g; w.g = ""; } w.r = r; $("#txbox").innerHTML = txBox(); },
  nwno() { NT.nw = null; $("#txbox").innerHTML = txBox(); },
  nwok() {
    const w = NT.nw, n = w.n.trim(); if (!n) return toast("Informe o nome");
    const fam = () => { if (w.f === "+") { const fn = cap1(w.fn.trim()); if (!fn) return null; return (findT("f", fn, "") || pushT("f", fn, "")).id; } return w.f || null; };
    let x;
    if (w.r === "f") x = findT("f", cap1(n), "") || pushT("f", cap1(n), "");
    else if (w.r === "g") { const f = fam(); if (!f) return toast("Escolha a família"); x = findT("g", cap1(n), f) || pushT("g", cap1(n), f); }
    else {
      const gn = cap1(w.g.trim()); if (!gn) return toast("Informe o gênero");
      let g = S.tx.find(y => y.r === "g" && y.n.toLowerCase() === gn.toLowerCase());
      if (!g) { const f = fam(); if (!f) return toast("Escolha a família do gênero"); g = pushT("g", gn, f); }
      x = findT("s", n, g.id) || pushT("s", n, g.id, w.nn);
    }
    NT.tx = x.id; NT.nw = null; NT.q = ""; save(); $("#txbox").innerHTML = txBox(); toast("Táxon criado: " + txFull(x));
  },
  // ----- calendário -----
  agm(el) { const c = V.cal, d = new Date(c.y, c.m + (+el.dataset.i), 1); c.y = d.getFullYear(); c.m = d.getMonth(); c.d = iso(d); render(); },
  agd(el) { V.cal.d = el.dataset.i; render(); },
  // [v1.0.5] dias de museu: só incluir, incluir e empurrar, empurrar pelo calendário
  mui() { const m = MP && MP.msg, sn = MP && MP.snap; muFim(); if (m) toast(m, sn || null); },
  mup() {
    if (!MP) return closeM();
    const snap = JSON.stringify(S), n = MP.mv.length, ad = MP.tipo === "adiantar";
    MP.mv.forEach(m => { const t = S.tk.find(x => x.id === m.id); if (t) t.d = m.para; });
    save(); render(); muFim(); toast(n ? pl(n, ad ? "tarefa adiantada" : "tarefa adiada", ad ? "tarefas adiantadas" : "tarefas adiadas") : "Nada mudou", n ? snap : null);
  },
  mupsh() {
    const ds = V.cal.d, P = planoAdiar(ds, [], true);
    if (!P.mv.length && !P.fica.length) return toast("Nenhuma tarefa de bancada nos dias de museu a partir daqui");
    MP = Object.assign(P, { msg: "", back: null, tipo: "adiar" });
    openM(`<h3>Empurrar tarefas</h3><p class="cfm">As tarefas de bancada de ${esc(fmtX(ds))} vão para o próximo dia de museu com vaga; o que não couber segue adiante, na mesma ordem:</p>${muLista(P)}<div class="r"><button class="pri" data-a="mup">Empurrar</button><button class="sec" data-a="cfno">Cancelar</button></div>`);
  },
  // [v1.1.1] adiantar daqui em diante
  muadi() {
    const ds = V.cal.d, P = planoAdiantar(ds, true);
    if (!P.mv.length) return toast(S.mu.some(d => d >= today() && d < ds) ? "Nada para adiantar" : "Não há dia de museu antes deste bloco (a partir de hoje)");
    MP = Object.assign(P, { msg: "", back: null, tipo: "adiantar" });
    openM(`<h3>Adiantar este bloco</h3><p class="cfm">As tarefas de bancada deste bloco (dias de museu seguidos, até o próximo dia sem bancada) passam a ocupar as vagas a partir do dia de museu anterior, na mesma ordem. Os outros blocos não mudam.</p>${muLista(P)}<div class="r"><button class="pri" data-a="mup">Adiantar</button><button class="sec" data-a="cfno">Cancelar</button></div>`);
  },
  // [v1.2] vagas de um dia só (Calendário): − e +; igual ao padrão do turno = sem ajuste
  vgm(el) { const d = V.cal.d, n = Math.max(0, Math.min(9, vagas(d) + (+el.dataset.d))); if (n === vagasP(d)) delete S.vd[d]; else S.vd[d] = n; save(); render(); },
  vgr() { delete S.vd[V.cal.d]; save(); render(); },
  // [v1.2] Mais › Modelos: organizar (▲▼ troca com o vizinho do mesmo grupo)
  mdo() { V.mdo = !V.mdo; render(); },
  mdmv(el) {
    const m = mdG(el.dataset.i); if (!m) return; const g = MDG.find(([, f]) => f(m)), L = S.md.filter(g[1]), i = L.indexOf(m), o = L[i + (+el.dataset.d)]; if (!o) return;
    const a = S.md.indexOf(m), b = S.md.indexOf(o); S.md[a] = o; S.md[b] = m; save(); render();
  },
  // [v1.2] tempo estimado de um modelo (Contagem › Ritmo)
  rth(el) {
    const m = mdG(el.dataset.i); if (!m) return; const R = ritmo(), md = R.Rt[m.id] ? `Medido até agora: ${nf1(R.Rt[m.id])} por dia de trabalho (${R.M[m.id].n} em ${pl(R.M[m.id].d.size, "dia", "dias")}).` : "";
    form("Tempo estimado · " + m.n, [{ k: "h", l: "Tempo", ph: "2h30" }, { k: "x", t: "note", l: "Por tarefa, no caso mais demorado. Aceita 2,5 · 2h30 · 150 min. Deixe em branco para tirar o tempo." }].concat(md ? [{ k: "y", t: "note", l: md }] : []), { h: +m.h > 0 ? hF(+m.h).replace(/ /g, "").replace("min", " min") : "" }, v => { const hh = hP(v.h); if (hh == null) return toast("Não entendi o tempo: use 2h30, 2,5 ou 150 min"); m.h = hh; done(hh ? "Tempo: ≈ " + hF(hh) : "Tempo tirado"); });
  },
  // [v1.2] sexos disponíveis da espécie
  txsx(el) { const x = txG(el.dataset.t); if (!x) return; x.sx = x.sx === el.dataset.i ? "" : el.dataset.i; save(); render(); oTx(x.id); },
  capm(el) { const l = el.dataset.i, c = S.cfg.cap; c[l] = Math.max(0, Math.min(9, (+c[l] || 0) + (+el.dataset.d))); save(); render(); },
  // [v1.0.5] ordem das espécies (vale para todas as tarefas)
  ordg(el) { ORD = el.dataset.i.split(",").sort((a, b) => { const i = S.so.indexOf(a), j = S.so.indexOf(b); return i >= 0 && j >= 0 ? i - j : i >= 0 ? -1 : j >= 0 ? 1 : txFull(txG(a)).localeCompare(txFull(txG(b)), "pt"); }); ordR(); },
  ordm(el) { const i = +el.dataset.i, j = i + (+el.dataset.d); if (j < 0 || j >= ORD.length) return; [ORD[i], ORD[j]] = [ORD[j], ORD[i]]; ordR(); },
  ordok() {
    const pos = Math.min(...ORD.map(id => S.so.indexOf(id)).filter(i => i >= 0)), rest = S.so.filter(id => !ORD.includes(id));
    const at = isFinite(pos) ? S.so.slice(0, pos).filter(id => !ORD.includes(id)).length : rest.length;
    S.so = rest.slice(0, at).concat(ORD, rest.slice(at)); done("Ordem das espécies salva");
  },
  // [v1.1] táxons: abrir e fechar gênero (os outros da família fecham), fechar todos
  tg(el) { const k = "g:" + el.dataset.i, was = V.open[k]; filhos(el.dataset.f).forEach(g => { V.open["g:" + g.id] = 0; }); V.open[k] = was ? 0 : 1; const sc = $("#app").scrollTop; $("#txl").innerHTML = txList(); $("#app").scrollTop = sc; },
  txfa() { Object.keys(V.open).forEach(k => { if (/^[fg]:/.test(k)) V.open[k] = 0; }); render(); },
  // [v1.1] tarefas ficando para trás
  vatr() { V.open.sem = 1; render(); const d = document.querySelector('details[data-k="sem"]'); if (d) d.scrollIntoView({ behavior: "smooth", block: "start" }); },
  atrd(el) { S.cfg.at = Math.max(1, Math.min(365, Math.round(+el.value) || 14)); save(); },
  // [v1.1] férias
  fef(el) {
    const f = S.fe.find(x => x.id === el.dataset.i);
    form(f ? "Editar férias" : "Novas férias", feForm, f ? { n: f.n, a: f.a, b: f.b } : { n: "Férias" }, v => {
      if (!v.a || !v.b) return toast("Informe o início e o fim"); if (v.b < v.a) return toast("O fim vem antes do início");
      const o = { n: v.n || "Férias", a: v.a, b: v.b }; if (f) Object.assign(f, o); else S.fe.push(Object.assign({ id: uid() }, o)); done("Férias salvas");
    }, f ? () => rm("Férias excluídas", () => { S.fe = S.fe.filter(x => x !== f); }) : null);
  },
  mut() { const d = V.cal.d; if (isMu(d)) S.mu = S.mu.filter(x => x !== d); else { S.mu.push(d); S.mu.sort(); } save(); render(); },   // [v1.0.1]
  agt() { const s = today(); V.cal = { y: +s.slice(0, 4), m: +s.slice(5, 7) - 1, d: s }; render(); },
  // ----- táxons -----
  otx(el) { oTx(el.dataset.i); },
  ntx(el) { novaTarefa({ tx: el.dataset.i }); },
  addF() { form("Nova família", txForm("f"), {}, v => { if (txSave(null, v, "f", "")) done("Família criada"); }); },
  addC(el) {
    const p = txG(el.dataset.i), r = p.r === "f" ? "g" : "s";
    form(r === "g" ? "Novo gênero em " + p.n : "Nova espécie de " + p.n, txForm(r), {}, v => { if (txSave(null, v, r, p.id)) { save(); render(); oTx(p.id); toast(r === "g" ? "Gênero criado" : "Espécie criada"); } });
  },
  etx(el) { const x = txG(el.dataset.i); form("Editar " + { f: "família", g: "gênero", s: "espécie" }[x.r], txForm(x.r), { n: x.n, nn: x.nn }, v => { if (txSave(x, v, x.r, x.p)) { S.tk.forEach(t => { if (t.tx === x.id) t.txn = txFull(x); }); save(); render(); oTx(x.id); } }); },
  dtx(el) {
    const x = txG(el.dataset.i), ids = [x.id]; for (let i = 0; i < ids.length; i++) filhos(ids[i]).forEach(y => ids.push(y.id));
    const nt = S.tk.filter(t => ids.includes(t.tx)).length;
    conf(`Excluir ${txFull(x)}${ids.length > 1 ? " e os " + (ids.length - 1) + " táxons dentro dele" : ""}? ${nt ? "As " + pl(nt, "tarefa ligada continua", "tarefas ligadas continuam") + ", com o nome guardado." : ""}`, "Excluir", () => rm("Táxon excluído", () => { S.tx = S.tx.filter(y => !ids.includes(y.id)); }));
  },
  // ----- contagem -----
  addCd() { form("Nova contagem regressiva", cdForm(), { fm: FM.ymd, hz: "7" }, v => { if (!v.n || !v.d) return toast("Informe o nome e a data"); S.cd.push(cdSave({ id: uid() }, v)); done("Contagem criada"); }); },
  ecd(el) { const c = S.cd.find(x => x.id === el.dataset.i); if (!c) return; form("Editar contagem", cdForm(), { n: c.n, d: c.d, h: c.h, fm: FM[c.fm], hz: String(c.hz), tx: (cdTxO().find(x => x[0] === (c.tx || "")) || ["", "(nenhum)"])[1], nt: c.nt }, v => { if (!v.n || !v.d) return toast("Informe o nome e a data"); cdSave(c, v); done(); }, () => rm("Contagem excluída", () => { S.cd = S.cd.filter(x => x !== c); })); },
  // ----- ritmo [v1.0.3] -----
  cdt(el) { V.cdt = el.dataset.i; render(); },
  rmo(el) { S.cfg.rm = el.dataset.i; save(); render(); },
  rsem(el) { S.cfg.rs = Math.max(1, Math.min(52, Math.round(+el.value) || 8)); save(); render(); },
  resc(el) { S.cfg.re = el.value; save(); render(); },
  // ----- modelos -----
  addMd() { form("Novo modelo", mdForm, { c: "verde", lv: LV.s }, v => { const m = mdSave({ id: uid() }, v); if (m) { S.md.push(m); done("Modelo criado"); } }); },
  emd(el) {
    const m = mdG(el.dataset.i);
    form("Editar modelo", mdForm, { n: m.n, c: m.c, lv: LV[m.lv || ""], ex: m.ex, sc: (m.sc || []).join(", "), h: +m.h > 0 ? hF(+m.h).replace(/ /g, "").replace("min", " min") : "", ms: m.ms, b: m.b }, v => { if (mdSave(m, v)) done("Modelo salvo"); }, () => {
      const n = S.tk.filter(t => t.md === m.id).length;
      conf(`Excluir o modelo “${m.n}”?${n ? " " + pl(n, "tarefa usa", "tarefas usam") + " este modelo: continuam, com o nome como texto." : ""} Ele também sai das sequências.`, "Excluir", () => rm("Modelo excluído", () => {
        S.tk.forEach(t => { if (t.md === m.id) { t.t = m.n; t.c = m.c; t.md = ""; } });
        S.sq.forEach(s => { s.et = s.et.filter(id => id !== m.id); });
        S.md = S.md.filter(x => x !== m);
      }));
    });
  },
  // ----- sequências -----
  addSq() { SQ = { id: "", n: "", iv: "1", et: [] }; sqR(); },
  esq(el) { const s = sqG(el.dataset.i); SQ = { id: s.id, n: s.n, iv: String(s.iv), et: s.et.slice() }; sqR(); },
  sqadd(el) { if (el.value) { SQ.et.push(el.value); sqR(); } },
  squp(el) { const i = +el.dataset.i; if (i > 0) { [SQ.et[i - 1], SQ.et[i]] = [SQ.et[i], SQ.et[i - 1]]; sqR(); } },
  sqdn(el) { const i = +el.dataset.i; if (i < SQ.et.length - 1) { [SQ.et[i + 1], SQ.et[i]] = [SQ.et[i], SQ.et[i + 1]]; sqR(); } },
  sqrm(el) { SQ.et.splice(+el.dataset.i, 1); sqR(); },
  sqok() {
    if (!SQ.n.trim()) return toast("Informe o nome"); if (!SQ.et.length) return toast("Acrescente pelo menos uma etapa");
    const o = { n: SQ.n.trim(), iv: Math.max(0, Math.round(+SQ.iv) || 0), et: SQ.et.filter(mdG) };
    if (SQ.id) Object.assign(sqG(SQ.id), o); else S.sq.push(Object.assign({ id: uid() }, o));
    done("Sequência salva");
  },
  sqdel() { const s = sqG(SQ.id); conf(`Excluir a sequência “${s.n}”? As tarefas já criadas com ela continuam.`, "Excluir", () => rm("Sequência excluída", () => { S.sq = S.sq.filter(x => x !== s); })); },
  // ----- configurações -----
  cfg(el) { S.cfg[el.dataset.i] = el.checked ? 1 : 0; save(); },
  escf(el) {   // [v1.0.1] criar ou editar uma das escalas
    const e = S.esc.find(x => x.id === el.dataset.i);
    form(e ? "Escala: " + e.n : "Nova escala de trabalho", escForm, e ? { n: e.n, pat: e.pat, ref: e.ref, pos: String(e.pos || 1), on: e.on } : { on: 1 }, v => {
      const p = v.pat.toUpperCase().replace(/[^A-Z]/g, "");
      if (!v.n) return toast("Dê um nome à escala");
      if (!p || !v.ref) return toast("Informe o ciclo e a data");
      const o = { n: v.n, pat: p, ref: v.ref, pos: Math.min(p.length, Math.max(1, +v.pos || 1)), on: v.on ? 1 : 0 };
      if (e) Object.assign(e, o); else S.esc.push(Object.assign({ id: uid() }, o));
      done("Escala salva");
    }, e ? () => rm("Escala excluída", () => { S.esc = S.esc.filter(x => x !== e); }) : null);
  },
  tema(el) { const t = el.dataset.i; if (t) document.documentElement.setAttribute("data-theme", t); else document.documentElement.removeAttribute("data-theme"); try { if (t) localStorage.setItem("agenda-tema", t); else localStorage.removeItem("agenda-tema"); } catch (e) { } render(); },
  bkx() { baixar("agenda-pesquisa-" + today() + ".json", JSON.stringify(S), "application/json"); toast("Arquivo salvo"); },
};

// [v1.0.5] janela da ordem das espécies (▲ ▼)
let ORD = [];
function ordR() {
  openM(`<h3>Ordem das espécies</h3><p class="fnote">Vale para todas as tarefas: no Sem data, no Hoje e no calendário.</p><div class="card">${ORD.map((id, i) => `<div class="lr"><span class="sqn">${i + 1}</span><span class="g1 sp">${txNome(txG(id), 1)}</span><button class="ic" data-a="ordm" data-i="${i}" data-d="-1" aria-label="Subir">▲</button><button class="ic" data-a="ordm" data-i="${i}" data-d="1" aria-label="Descer">▼</button></div>`).join("")}</div><div class="r"><button class="pri" data-a="ordok">Salvar</button><button class="sec" data-a="cfno">Cancelar</button></div>`);
}
// [v1.1.2] copia a tarefa aberta para o dia v (com o táxon, o campo extra e as notas; a cópia fica a fazer e fora da sequência)
function copiar(v) {
  if (!v || !NT || !NT.id || !ntEdita()) return;   // guarda antes o que foi mudado na janela
  const t = S.tk.find(x => x.id === NT.id), snap = JSON.stringify(S); if (!t) return;
  const c = { id: uid(), md: t.md, sb: t.sb || "", t: t.md && mdG(t.md) ? "" : (t.t || tkTit(t)), c: t.c, ex: t.ex, tx: t.tx, txn: t.txn, d: v, nt: t.nt, dn: 0, dc: "", ms: t.ms ? 1 : 0, ps: [] };
  S.tk.push(c); save(); render();
  const msg = "Copiada para " + fmtL(v);
  if (banc(c) && isMu(v) && muAsk(v, [c.id], msg, null)) return;
  closeM(); toast(msg, snap);
}
// [v1.1] concluir uma tarefa (devolve o texto do aviso)
function concluir(t, dc) {
  t.dn = 1; t.dc = dc;
  const nx = t.gr ? proxEtapa(t) : null;
  return nx ? `Feita ✓ · próxima etapa: ${tkTit(nx)} (${nx.d ? dRel(nx.d) : "sem data"})` : "Feita ✓";
}
// [v1.1] janela da tarefa em várias sessões
let PS = null;
function psR() {
  const t = S.tk.find(x => x.id === PS.id); if (!t) return closeM();
  const n = (t.ps || []).length, td = today(), am = addD(td, 1), ou = PS.nd && PS.nd !== am;
  const ch = (l, v) => `<button class="pc${PS.nd === v ? " on" : ""}" data-a="psd" data-i="${v}">${l}</button>`;
  openM(`<h3>${esc(tkTit(t))}</h3><p class="note">${[tkTx(t, 1), t.ex && esc(t.ex), n && pl(n, "sessão feita", "sessões feitas")].filter(Boolean).join(" · ")}</p>`
    + `<div class="card pad"><button class="pri wide" data-a="psok"><i class="hfi"></i> Fiz uma parte ${PS.dc === td ? "hoje" : "em " + fmtL(PS.dc)}</button><div class="flb ps1">Próxima sessão</div><div class="pick">${ch("Amanhã", am)}${dpill(ou ? PS.nd : "", 'data-dt="ps"', { txt: ou ? fmtL(PS.nd) : "Escolher dia", cls: ou ? "sel" : "" })}${ch("Sem data", "")}</div></div>`
    + `<div class="r"><button class="sec" data-a="psfim">✓ Concluí</button><button class="lnk" data-a="psno">Cancelar</button></div>`);
}
// ----- desenhar a tela -----
function render() {
  const T = { hoje: vHoje, cal: vCal, tax: vTax, cd: vCd, mais: vMais };
  $("#app").innerHTML = T[V.tab]();
  document.querySelectorAll("#tabs button").forEach(b => b.classList.toggle("on", b.dataset.i === V.tab));
  $("#fab").hidden = V.tab === "mais" || (V.tab === "cd" && V.cdt === "rt");
  if (typeof syncUI === "function") syncUI();
}
// redesenha sem atrapalhar quem está digitando
function softRender() { const ae = document.activeElement; if (ae && $("#app").contains(ae) && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) { ae.addEventListener("blur", () => setTimeout(render, 60), { once: true }); return; } render(); if (RS && modalOn()) RS(); }

// ----- toques -----
document.addEventListener("click", e => {
  if (e.target.id === "modal") return closeM();   // tocar fora da janela fecha
  const el = e.target.closest("[data-a]"); if (!el || el.tagName === "INPUT" || el.tagName === "SELECT") return;
  const f = A[el.dataset.a]; if (f) { e.preventDefault(); f(el); }
});
// ----- digitação -----
document.addEventListener("input", e => {
  const el = e.target, d = el.dataset;
  if (d.nt && d.nt !== "d") { NT[d.nt] = el.value; if (el.id === "txq") $("#txs").innerHTML = sugH(); return; }
  if (d.ntx != null) { NT.sx[d.ntx] = el.value; return; }
  if (d.nw && d.nw !== "f") { NT.nw[d.nw] = el.type === "checkbox" ? (el.checked ? 1 : 0) : el.value; return; }
  if (d.sq) { SQ[d.sq] = el.value; return; }
  if (el.id === "txq2") { V.txq = el.value; $("#txl").innerHTML = txList(); }
});
document.addEventListener("change", e => {
  const el = e.target, d = el.dataset;
  if (d.dt) {   // [v1.0.2] data ao lado da tarefa
    if (d.dt === "nt") { NT.d = el.value; return ntR(); }
    if (d.dt === "sx") { NT.sd[d.i] = el.value; return ntR(); }
    if (d.dt === "ps") { PS.nd = el.value; return psR(); }   // [v1.1]
    if (d.dt === "cp") return copiar(el.value);   // [v1.1.2]
    return setData(d.i, el.value);
  }
  if (d.nw === "g" || d.nw === "f") { NT.nw[d.nw] = el.value; $("#txbox").innerHTML = txBox(); return; }
  if (el.id === "muf" && el.files && el.files[0]) {   // [v1.0.1] dias de museu do Diário de Pesquisa
    const f = el.files[0]; el.value = "";
    f.text().then(txt => { let D; try { D = JSON.parse(txt.trim()); } catch (x) { } if (!D) return toast("Arquivo não reconhecido");
      const snap = JSON.stringify(S), r = muImport(D); save(); render();
      toast(r.a ? pl(r.n, "dia de museu incluído", "dias de museu incluídos") : "Nenhuma atividade com “museu” no nome", r.n ? snap : null); });
    return;
  }
  if (el.id === "bkf" && el.files && el.files[0]) {   // restaurar arquivo
    const f = el.files[0]; el.value = "";
    f.text().then(txt => { let D; try { D = JSON.parse(txt); } catch (x) { } if (!D || !Array.isArray(D.tk)) return toast("Arquivo não reconhecido");
      conf("Trocar todos os dados deste aparelho pelos do arquivo?", "Restaurar", () => rm("Dados restaurados", () => { S = D; fix(); })); });
    return;
  }
  if (d.a && (el.tagName === "INPUT" || el.tagName === "SELECT")) { const fn = A[d.a]; if (fn) fn(el); }
});
// [v1.1] teclado nas janelas: Esc fecha; Enter confirma (no campo de nota, Enter continua pulando linha)
document.addEventListener("keydown", e => {
  if (!modalOn()) return;
  if (e.key === "Escape") { e.preventDefault(); if (MP) return muFim(); if (PS) return A.psno(); return closeM(); }
  if (e.key !== "Enter" || e.shiftKey || e.isComposing) return;
  const el = e.target;
  if (el.tagName === "TEXTAREA" || el.tagName === "BUTTON" || el.tagName === "SELECT") return;
  if (el.id === "txq") { const s = $("#txs .sug"); if (s) { e.preventDefault(); s.click(); } return; }   // busca de táxon: escolhe o 1º
  if (el.dataset && el.dataset.nt === "nsbv") { e.preventDefault(); A.ntsbok(); return; }   // [v1.1.4] nova subcategoria
  if (el.dataset && el.dataset.nw) { const b = $("#modal [data-a=nwok]"); if (b) { e.preventDefault(); b.click(); } return; }   // táxon novo
  const b = $("#modal [data-a=cfok]") || $("#modal .pri"); if (b) { e.preventDefault(); if (el.blur) el.blur(); b.click(); }
});
// lembra quais partes retráteis estão abertas
document.addEventListener("toggle", e => { const d = e.target; if (d.dataset && d.dataset.k) V.open[d.dataset.k] = d.open; }, true);

// ----- início (chamado no fim do index.html) -----
function iniciar() {
  const s = today(); V.cal = { y: +s.slice(0, 4), m: +s.slice(5, 7) - 1, d: s };
  render();
  // muda de dia com o app aberto: redesenha
  let dia = s; setInterval(() => { if (today() !== dia) { dia = today(); if (!modalOn()) render(); } }, 60000);
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => { });
  if (typeof SY !== "undefined" && SY.on) syncLater(800);
}
