// =====================================================================
// Agenda de Pesquisa — drive.js: SINCRONIZAÇÃO PELO GOOGLE DRIVE
// Não há servidor: o app pede ao Google uma chave de acesso (token) que vale
// cerca de 1 hora. Com ela, guarda todos os dados num arquivo escondido do seu
// Drive (pasta do app: não aparece no Drive). Quando a chave vence, um toque em
// "Sincronizar" pede outra.
// Usa o mesmo cadastro no Google Cloud do Diário de Pesquisa, mas outro arquivo
// (agenda-pesquisa.json): os dois apps não mexem nos dados um do outro.
// =====================================================================
const GID = "1051160223290-i8l8egjeqhp5246u05mfphu26fshpskq.apps.googleusercontent.com";   // ID do cliente (Google Cloud)
const GSC = "https://www.googleapis.com/auth/drive.appdata";                                  // só a pasta escondida do app
const GAPI = "https://www.googleapis.com", DRV = "/drive/v3/files";
const ARQ = "agenda-pesquisa.json";   // nome do arquivo no Drive
const SYK = "agenda-sync";            // configuração da sincronização deste aparelho (não vai para o Drive)
let SY = { on: 0, email: "", last: 0, at: 0, tok: "", exp: 0, dev: "", pick: "" };
try { Object.assign(SY, JSON.parse(localStorage.getItem(SYK)) || {}); } catch (e) { }
if (!SY.dev) SY.dev = uid();
let GTC = null, GCB = null, GBUSY = 0, GQ = 0, GTM = 0, GERR = "";   // login, o que fazer depois do login, sincronizando?, pedido na fila, temporizador, último problema
const sySave = () => { try { localStorage.setItem(SYK, JSON.stringify(Object.assign({}, SY, { pick: "" }))); } catch (e) { } };
const tokOk = () => !!SY.tok && Date.now() < SY.exp - 60e3;   // a chave ainda vale (com 1 minuto de folga)?
function quando(t) { if (!t) return "nunca"; const m = Math.round((Date.now() - t) / 6e4); return m < 1 ? "agora há pouco" : m < 60 ? "há " + m + " min" : m < 1440 ? "há " + Math.round(m / 60) + " h" : new Date(t).toLocaleDateString("pt-BR"); }

// pede a chave de acesso: abre a janelinha do Google (por isso precisa vir de um toque na tela)
function gLogin(then) {
  const go = window.google && google.accounts && google.accounts.oauth2;
  if (!go) return toast(navigator.onLine ? "O login do Google ainda está carregando. Tente de novo." : "Sem internet");
  if (!GTC) GTC = go.initTokenClient({
    client_id: GID, scope: GSC, callback: r => GCB && GCB(r),
    error_callback: e => { const t = e && e.type; GERR = t === "popup_closed" ? "" : "login"; syncUI(); if (t === "popup_failed_to_open") toast("O navegador bloqueou a janela do Google. Toque em Sincronizar."); }
  });
  GCB = r => {
    if (!r || r.error) { GERR = "login"; syncUI(); return toast("Não foi possível entrar"); }
    if (!(r.scope || "").includes("drive.appdata")) { GERR = "sem permissão do Drive"; syncUI(); return toast("Permita o acesso ao Google Drive para sincronizar"); }
    SY.tok = r.access_token; SY.exp = Date.now() + (+r.expires_in || 3600) * 1e3; GERR = ""; sySave(); if (then) then();
  };
  GTC.requestAccessToken(SY.email ? { prompt: "", hint: SY.email } : { prompt: "consent" });
}
// chamada ao Google com a chave de acesso (devolve o JSON da resposta)
async function gF(path, o = {}) {
  const r = await fetch(GAPI + path, Object.assign({}, o, { headers: Object.assign({ Authorization: "Bearer " + SY.tok }, o.headers || {}) }));
  if (r.status === 401) { SY.tok = ""; SY.exp = 0; sySave(); const e = new Error("auth"); e.st = 401; throw e; }   // chave vencida
  if (r.status === 204) return null;
  const tx = await r.text(); let b = tx; try { b = tx ? JSON.parse(tx) : null; } catch (e) { }
  if (!r.ok) { const e = new Error((b && b.error && b.error.message) || "HTTP " + r.status); e.st = r.status; throw e; }
  return b;
}
// ---- um arquivo com todos os dados; appProperties.t = horário da última mudança ----
async function dFind() { const r = await gF(`${DRV}?spaces=appDataFolder&q=${encodeURIComponent(`name='${ARQ}' and trashed=false`)}&fields=files(id,appProperties)&pageSize=10`); return (r && r.files && r.files[0]) || null; }
async function dUp(id) {   // envia os dados (cria o arquivo na primeira vez)
  const B = "ap" + uid() + uid(), pr = { t: String(S.t || 0), dev: SY.dev }, meta = id ? { appProperties: pr } : { name: ARQ, parents: ["appDataFolder"], appProperties: pr };
  const body = "--" + B + "\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n" + JSON.stringify(meta) + "\r\n--" + B + "\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n" + JSON.stringify(S) + "\r\n--" + B + "--";
  return gF(`/upload/drive/v3/files${id ? "/" + id : ""}?uploadType=multipart&fields=id`, { method: id ? "PATCH" : "POST", headers: { "Content-Type": "multipart/related; boundary=" + B }, body });
}
// quando os dois aparelhos mudaram, a versão que não ficou é guardada aqui por 30 dias (Mais › Cópia de segurança)
const OUTD = 30;
function guardaOutra(o, de) { try { localStorage.setItem("agenda-outra", JSON.stringify({ t: Date.now(), de, data: o })); } catch (e) { } }
const outraV = () => { try { const O = JSON.parse(localStorage.getItem("agenda-outra")); if (O && O.t && Date.now() - O.t > OUTD * 864e5) { localStorage.removeItem("agenda-outra"); return null; } return O; } catch (e) { return null; } };
function outraH() {
  const O = outraV(); if (!O || !O.data) return "";
  return `<div class="card pad"><b>Versão guardada na sincronização</b><p class="note">${esc(O.de)}, ${quando(O.t)}. Quando os dois aparelhos mudam os dados antes de sincronizar, fica a versão mais recente e a outra é guardada aqui. Se algo sumiu, restaure; se está tudo certo, descarte (ela se apaga sozinha em ${OUTD} dias).</p><div class="tools"><button class="sec" data-a="outra">Restaurar</button><button class="dng" data-a="outd">Descartar</button></div></div>`;
}
// compara este aparelho com o Drive: manda, traz ou (1ª vez com dados dos dois lados) pergunta
async function driveSync() {
  const f = await dFind(), lt = S.t || 0;
  if (!f) { await dUp(""); SY.last = lt; return "up"; }
  const rt = +((f.appProperties || {}).t || 0), lc = lt !== SY.last, rc = rt !== SY.last;   // mudou aqui? mudou no Drive?
  if (!rc && !lc) return "";
  if (!rc) { await dUp(f.id); SY.last = lt; return "up"; }
  const R = await gF(`${DRV}/${f.id}?alt=media`);
  if (!R || !Array.isArray(R.tk)) throw new Error("arquivo do Drive inválido");
  const keep = !lc ? "drive" : SY.pick || (SY.last ? (lt > rt ? "local" : "drive") : "");   // mudou dos dois lados: fica a mais recente
  SY.pick = "";
  if (!keep) { const e = new Error("pick"); e.rt = rt; throw e; }
  if (keep === "local") { guardaOutra(R, "A que estava no Drive"); await dUp(f.id); SY.last = lt; return "conf-up"; }
  if (lc) guardaOutra(S, "A que estava neste aparelho");
  S = R; S.t = rt; fix(); persist(); SY.last = rt; return lc ? "conf-down" : "down";
}
// ---- SINCRONIZAR ----
async function syncNow(user) {
  if (!SY.on) return;
  if (!navigator.onLine) { GERR = "sem internet"; syncUI(); if (user) toast("Sem internet: sincroniza quando a conexão voltar"); return; }
  if (!tokOk()) { syncUI(); if (user) gLogin(() => syncNow(1)); return; }   // pede a chave de novo (só com um toque)
  if (GBUSY) { GQ = 1; return; }
  GBUSY = 1; GERR = ""; syncUI();
  let r = "";
  try {
    r = await driveSync(); SY.at = Date.now();
    if (r === "conf-up" || r === "conf-down") toast("Havia mudanças nos dois aparelhos: ficou a mais recente; a outra está em Mais › Cópia de segurança");
    else if (user) toast("Sincronizado");
  } catch (e) {
    if (e.message === "pick") { GBUSY = 0; syncUI(); return pickModal(e.rt); }
    GERR = e.message === "auth" ? "" : e.message || "erro";
    if (e.message !== "auth" && user) toast("Erro ao sincronizar: " + GERR);
  }
  GBUSY = 0; sySave(); syncUI();
  if (r === "down" || r === "conf-down" || (V.tab === "mais" && !modalOn())) softRender();
  if (GQ) { GQ = 0; syncLater(1000); }
}
// sincroniza daqui a pouco (junta várias mudanças seguidas num envio só); espera a janela fechar
function syncLater(ms) { clearTimeout(GTM); GTM = setTimeout(() => { if (modalOn()) return syncLater(3000); syncNow(); }, ms == null ? 4000 : ms); }
// nuvem no alto e faixa "Toque para sincronizar"
function syncUI() {
  const b = $("#sy"), bar = $("#sbar"); if (!b) return;
  b.hidden = !SY.on; b.className = GBUSY ? "busy" : !tokOk() ? "need" : GERR ? "err" : "ok";
  b.title = GBUSY ? "Sincronizando..." : !tokOk() ? "Toque para sincronizar" : GERR ? "Problema: " + GERR : "Sincronizado " + quando(SY.at);
  if (bar) bar.hidden = !(SY.on && !tokOk() && !GBUSY);
}
// 1ª sincronização neste aparelho com dados dos dois lados: qual versão usar?
function pickModal(rt) {
  openM(`<h3>Já há dados no Drive</h3><p class="cfm">Seu Google Drive tem dados do app (última mudança ${esc(quando(rt))}) e este aparelho também. Qual versão usar daqui em diante? A outra fica guardada em Mais › Cópia de segurança.</p><div class="r"><button class="pri" data-a="sypick" data-i="drive">Usar os do Drive</button><button class="sec" data-a="sypick" data-i="local">Usar os deste aparelho</button></div>`);
}
// cartão da conta na aba Mais
function driveH() {
  if (!SY.on) return `<div class="card pad"><p>Conecte sua conta Google para usar o app no celular e no computador com os mesmos dados.</p><p class="note">Os dados vão para uma pasta escondida do seu Google Drive, que só este app lê. Entre com a mesma conta em todos os aparelhos. Na primeira vez o Google avisa que o app “não foi verificado” (é um app pessoal): toque em Avançado › Acessar.</p><button class="pri wide" data-a="gcon">Entrar com Google</button></div>`;
  return `<div class="card pad"><p><b>${esc(SY.email || "Conta Google conectada")}</b><br><small>${GBUSY ? "Sincronizando..." : "Última sincronização: " + quando(SY.at)}${GERR ? " · problema: " + esc(GERR) : ""}</small></p>${tokOk() ? "" : `<p class="note">Por segurança, o Google libera o acesso por cerca de 1 hora de cada vez. Para continuar sincronizando, toque em Sincronizar agora (ou na faixa do alto).</p>`}<div class="tools"><button class="pri" data-a="sync">Sincronizar agora</button><button class="sec" data-a="gdes">Desconectar</button></div><p class="note">Enquanto o acesso vale, cada mudança vai sozinha para o Drive em poucos segundos. Ao abrir o app no outro aparelho, ele traz o que mudou. Sem internet, tudo continua funcionando e é enviado depois.</p></div>`;
}
// sincroniza ao voltar para o app e quando a internet volta
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && SY.on) syncLater(400); });
addEventListener("online", () => { if (SY.on) syncLater(400); });

// ===== AÇÕES DESTA PARTE =====
Object.assign(A, {
  gcon() { gLogin(async () => { try { const a = await gF("/drive/v3/about?fields=user(emailAddress)"); SY.email = (a && a.user && a.user.emailAddress) || SY.email; } catch (e) { } SY.on = 1; sySave(); render(); syncNow(1); }); },
  sync() { if (!SY.on) { V.tab = "mais"; render(); return; } syncNow(1); },
  gdes() { conf("Desconectar a conta Google neste aparelho? Os dados continuam aqui e no Drive; a sincronização só volta quando você entrar de novo.", "Desconectar", () => { Object.assign(SY, { on: 0, tok: "", exp: 0, email: "", last: 0, at: 0 }); GERR = ""; sySave(); closeM(); render(); }); },
  sypick(el) { SY.pick = el.dataset.i; closeM(); syncNow(1); },
  outd() { conf("Descartar a versão guardada? Os dados em uso não mudam.", "Descartar", () => { try { localStorage.removeItem("agenda-outra"); } catch (e) { } closeM(); render(); toast("Versão guardada descartada"); }); },
  outra() { conf("Trocar os dados atuais pela versão guardada? Os atuais ficam guardados no lugar dela.", "Restaurar", () => { const O = outraV(); if (!O || !O.data) return closeM(); rm("Versão guardada restaurada", () => { guardaOutra(S, "A que estava em uso antes de restaurar"); S = O.data; fix(); }); }); },
});
