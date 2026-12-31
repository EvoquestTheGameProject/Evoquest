/* ======================= VOICES INSTEAD OF TEXT =======================
   The game is told by voices, not by boxes of writing. Every line that can be HEARD is kept off the screen:
   * cutscene captions, the chapter 1 dialogue, the dream dialogue and the chapter openings are only spoken;
   * the yellow message box shrinks to its headline (short messages stay whole) while the rest is read out.
   The words come back by themselves whenever the voice can't do the job: VOICE off, game sound muted, or a browser with no
   working voice. The TEXT button (T key) shows them all the time, for anyone who wants or needs subtitles.
   WHO SPEAKS: a recorded ElevenLabs clip when there is one (chronos/voices/clips/<key>.mp3, put into the file by
   build.js as EV_CLIPS), otherwise the browser's own offline voice. nvKey(who, words) names the clip, so changing a line
   simply falls back to the browser voice until it is recorded again (tools/voices/).
   VOICE (V key) turns speech on and off; both choices are remembered. Captions wait for each other instead of cutting each
   other off. Every card has a READ ALOUD button and plain documents are read out.
   Played game only (tests without __evoArcade stay silent). */
const nvStore = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v !== "0"; } catch (e) { return d; } };
const NV_SP = typeof window.speechSynthesis !== "undefined" && typeof window.SpeechSynthesisUtterance !== "undefined";
const NV = {
  on: nvStore("evoVoice", true), text: nvStore("evoText", false),
  ok: NV_SP || Object.keys(EV_CLIPS).length > 1,
  voices: [], last: "", lastT: 0, said: 0, clips: 0, now: null, q: [], broken: false, log: [], box: null
};
const nvOn = () => NV.on && NV.ok && !arcOff();
function nvLoadVoices() {
  if (!NV_SP) return;
  const all = speechSynthesis.getVoices() || [];
  const en = all.filter((v) => /^en/i.test(v.lang));
  const pick = (en.length ? en : all).slice().sort((a, b) => (b.localService ? 1 : 0) - (a.localService ? 1 : 0));
  NV.voices = pick;
}
if (NV_SP) { nvLoadVoices(); try { speechSynthesis.addEventListener("voiceschanged", nvLoadVoices); } catch (e) {} }
/* who speaks: the narrator, the player, Dr. Morrow, the radio, the Evolved... a voice index, a pitch and a rate each */
const NV_CAST = {
  narrator: { v: 0, p: 1.0, r: 1.0 },
  morrow: { v: 1, p: 0.82, r: 0.95 },
  you: { v: 2, p: 1.12, r: 1.04 },
  radio: { v: 1, p: 0.9, r: 1.06 },
  dream: { v: 3, p: 0.7, r: 0.86 },
  evolved: { v: 1, p: 0.45, r: 0.82 },
  card: { v: 0, p: 0.9, r: 0.92 },
  vale: { v: 3, p: 0.95, r: 0.98 },
  hale: { v: 1, p: 0.88, r: 1.0 },
  kai: { v: 1, p: 1.2, r: 1.08 },
  mia: { v: 2, p: 1.35, r: 1.06 },
  leo: { v: 3, p: 1.25, r: 1.08 },
  kids: { v: 2, p: 1.6, r: 1.12 },
  barista: { v: 3, p: 1.05, r: 1.02 }
};
function nvWho(name) {
  const n = String(name || "").toLowerCase();
  if (!n || n === "narration") return "narrator";
  if (typeof playerName !== "undefined" && n === String(playerName).toLowerCase()) return "you";
  const m = /\b(vale|hale|kai|mia|leo|kids|barista)\b/.exec(n); if (m) return m[1];
  if (n === "???") return "dream";
  if (/morrow|doctor|dr\b/.test(n)) return "morrow";
  if (/radio|voice on|operator/.test(n)) return "radio";
  if (/dream|echo|it\b|the evolution|whisper/.test(n)) return "dream";
  if (/evolved|patrol|watcher/.test(n)) return "evolved";
  if (/\b(you|me|tester|player)\b/.test(n)) return "you";
  return "narrator";
}
/* text clean-up so it reads naturally: no tags, no shouting capitals, units said in words */
const NV_ACR = new Set(["EEG", "CCTV", "DNA", "UV", "LED", "TV", "ID", "OK", "AC", "DC", "CO2", "GPS", "SOS", "VM", "PC", "USB", "RNA", "ECG", "CPR", "AM", "PM", "UK", "US", "EVO"]);
function nvClean(h) {
  let s = String(h || "").replace(/<br\s*\/?>/gi, ". ").replace(/<\/(h[1-6]|p|div|li|tr)>/gi, ". ").replace(/<[^>]+>/g, " ");
  const ta = document.createElement("textarea"); ta.innerHTML = s; s = ta.value;
  s = s.replace(/[←-⇿■-◿☀-➿\u{1F300}-\u{1FAFF}]/gu, " ");
  s = s.replace(/(\d)\s?mA\b/g, "$1 milliamps").replace(/(\d)\s?kV\b/g, "$1 kilovolts").replace(/(\d)\s?V\b/g, "$1 volts").replace(/(\d)\s?A\b/g, "$1 amps")
    .replace(/(\d)\s?°C\b/g, "$1 degrees Celsius").replace(/(\d)\s?km\b/g, "$1 kilometres").replace(/(\d)\s?cm\b/g, "$1 centimetres").replace(/(\d)\s?m\b/g, "$1 metres")
    .replace(/(\d)\s?kg\b/g, "$1 kilograms").replace(/(\d)\s?Hz\b/g, "$1 hertz").replace(/(\d)\s?W\b/g, "$1 watts").replace(/\bvs\.?/gi, "versus").replace(/\be\.g\./gi, "for example");
  /* game text uses capitals for emphasis: say the words, don't spell them (real acronyms are kept) */
  s = s.replace(/\b[A-Z][A-Z'\-]+\b/g, (w) => NV_ACR.has(w) ? w : w.toLowerCase());
  s = s.replace(/(^|[.!?]\s+)([a-z])/g, (m, a, c) => a + c.toUpperCase()).replace(/\bi\b/g, "I");
  s = s.replace(/\s*\.(\s*\.)+/g, ". ").replace(/\s+/g, " ").trim();
  s = s.replace(/(^|[.!?]\s+)([a-z])/g, (m, a, c) => a + c.toUpperCase()).replace(/\.\s*\./g, ".");
  return s;
}
/* the name of a recorded line: who says it + the exact words */
function nvKey(who, words) {
  let a = 0x811c9dc5, b = 0x1b873593; const t = who + "|" + words;
  for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = Math.imul(b ^ c, 0x5bd1e995); b ^= b >>> 15; }
  return who + "-" + (a >>> 0).toString(16).padStart(8, "0") + (b >>> 0).toString(16).padStart(8, "0");
}
const nvMuted = () => { try { return !!(window.__audio && window.__audio.muted()); } catch (e) { return false; } };
const nvBusy = () => !!NV.now || NV.q.length > 0;
const nvClip = (who, words) => EV_CLIPS[nvKey(who, words)];
/* will this line really be heard? only then may its text stay off the screen */
function nvHeard(text, who) {
  if (!nvOn() || NV.text || nvMuted()) return false;
  if (NV_SP && NV.voices.length && !NV.broken) return true;
  return !!nvClip(who || "narrator", nvClean(text));
}
/* opts.queue: wait for the line being spoken instead of cutting it off (captions, story) */
function nvSay(text, who, pri, opts) {
  if (!nvOn() || nvMuted() || !window.__evoG) return; /* browsers refuse speech before the first tap or key */
  const s = nvClean(text); if (!s || s.length < 3) return;
  const now = performance.now();
  if (s === NV.last && now - NV.lastT < 6000) return;
  NV.last = s; NV.lastT = now; pri = pri || 1; who = who || "narrator";
  const it = { s, who, pri, keep: !!(opts && opts.queue), clip: nvClip(who, s) }, cur = NV.now;
  if (cur && !(cur.keep && (it.keep || pri < 2)) && pri >= cur.pri) nvStop();
  /* what is waiting: never a long tail. A caption pushes waiting messages out; the oldest message goes first */
  if (it.keep) NV.q = NV.q.filter((q) => q.keep);
  while (NV.q.length >= (it.keep ? 4 : 2)) NV.q.shift();
  NV.q.push(it); if (!NV.now) nvNext();
}
function nvNext() {
  const it = NV.q.shift(); if (!it) return; NV.now = it;
  let fin = 0; const done = () => { if (fin) return; fin = 1; clearTimeout(it.w); if (NV.now === it) { NV.now = null; nvNext(); } };
  const speak = () => {
    if (NV.now !== it || fin) return;
    if (!NV_SP) return done();
    try {
      const C = NV_CAST[it.who] || NV_CAST.narrator, u = new SpeechSynthesisUtterance(it.s.slice(0, 600)), V = NV.voices;
      if (V.length) u.voice = V[C.v % V.length];
      u.pitch = C.p; u.rate = C.r * (NV.q.length ? 1.12 : 1); u.volume = 1;
      /* a browser can list voices and still refuse to speak: if nothing starts, the text comes back */
      const fail = () => { if (NV.now === it) { NV.broken = true; nvRefresh(); done(); } };
      u.onstart = () => { clearTimeout(it.w); NV.broken = false; it.w = setTimeout(done, 4000 + it.s.length * 140); };
      u.onend = done; u.onerror = (e) => { /interrupted|canceled/.test(e && e.error || "") ? done() : fail(); };
      it.w = setTimeout(() => { try { speechSynthesis.cancel(); } catch (e) {} fail(); }, 3500); it.u = u;
      speechSynthesis.speak(u);
    } catch (e) { NV.broken = true; nvRefresh(); done(); }
  };
  NV.said++; NV.log.push([it.who, it.s.slice(0, 80), it.clip ? "clip" : "browser"]); if (NV.log.length > 30) NV.log.shift();
  if (it.clip) nvPlay(it, done, speak); else speak();
}
/* a recorded line, through the game's own audio context (already unlocked by the first tap) */
function nvPlay(it, done, fallback) {
  const A = window.__audio, c = A && A.ctx && A.ctx(); if (!c) return fallback();
  try {
    A.rs && A.rs(); const bin = atob(it.clip), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    let once = 0; const bad = () => { if (!once++) fallback(); };
    const go = (buf) => {
      if (NV.now !== it || once++) return; const n = c.createBufferSource(), g = c.createGain(); n.buffer = buf; g.gain.value = 0.95; n.connect(g); g.connect(c.destination);
      n.onended = done; it.n = n; n.start(); NV.clips++; it.w = setTimeout(done, buf.duration * 1000 + 1500);
    };
    const p = c.decodeAudioData(u.buffer, go, bad); p && p.catch && p.catch(bad);
  } catch (e) { fallback(); }
}
function nvStop() {
  const it = NV.now; NV.now = null; NV.q.length = 0; if (!it) return; clearTimeout(it.w);
  try { it.n && it.n.stop(); } catch (e) {} try { if (NV_SP && it.u) speechSynthesis.cancel(); } catch (e) {}
}
/* a clip that isn't a line of the game (the New Year greeting) */
function nvGreet(key) { if (!nvOn() || nvMuted() || !EV_CLIPS[key] || nvBusy()) return; NV.q.push({ s: "", who: "narrator", pri: 1, clip: EV_CLIPS[key] }); nvNext(); }
/* skipping a scene stops its voice */
document.addEventListener("click", (e) => { if (e.target && e.target.closest && e.target.closest("#cskip,#skip,#c3dSkip,#ndSkip")) nvStop(); }, true);
{ const s = document.createElement("style"); s.textContent = ".nvHid{opacity:0!important}"; document.head.appendChild(s); }
/* ---------------- what is read ---------------- */
/* 1. toasts: whatever the yellow box actually shows is read; the box itself keeps only the headline */
function nvHeadline(html) {
  const d = document.createElement("div"); d.innerHTML = String(html); const plain = (d.textContent || "").trim();
  if (plain.length <= 64) return html;
  const b = d.querySelector("b"), t = b && b.textContent.trim();
  if (t && t.length >= 4 && plain.startsWith(t)) return "<b>" + b.innerHTML + "</b>";
  const m = /^.{12,90}?[.!?…](?=\s|$)/.exec(plain); if (!m) return html;
  d.textContent = m[0]; return d.innerHTML;
}
{ const _t = toast, norm = document.createElement("div");
  toast = function (a, e) {
    const r = _t.apply(this, arguments);
    try {
      NV.box = null; const el = document.querySelector("#gt"); if (!a || !nvOn() || !el || !el.classList.contains("on")) return r;
      norm.innerHTML = String(a); if (el.innerHTML !== norm.innerHTML) return r; /* the quiet-toast filter dropped it */
      if (nvClean(a).split(" ").length < 3) return r;
      nvSay(a, "narrator", 1); NV.box = { full: String(a), short: nvHeadline(a) }; if (nvHeard(a, "narrator")) el.innerHTML = NV.box.short;
    } catch (x) {}
    return r;
  };
}
/* 2. cutscene captions. "Name: line" gets that speaker's voice; the others are your own thoughts. tnCap is a constant, so the
   caption box itself is watched (before the browser paints it, so a spoken caption never flashes up) */
function nvCapParse(t) { const m = /^\s*([A-Z][A-Za-z .'-]{1,24}):\s+(.+)$/.exec(t); return m ? [m[2], nvWho(m[1])] : [t, "you"]; }
(function nvCapWatch() {
  let last = "";
  const look = (c) => { const t = c.hidden ? "" : (c.textContent || ""); if (t === last) return; last = t; if (!t) return; const [s, who] = nvCapParse(t); nvSay(s, who, 3, { queue: 1 }); c.classList.toggle("nvHid", nvHeard(s, who)); };
  try { tnInitUI(); } catch (e) {} /* make the caption box now, so the very first caption is caught too */
  const find = () => { const c = document.getElementById("tnCap"); if (!c || typeof MutationObserver === "undefined") return void setTimeout(find, 100); look(c); new MutationObserver(() => { try { look(c); } catch (e) {} }).observe(c, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ["hidden"] }); };
  find();
})();
/* put the words back on (or off) the screen when TEXT, VOICE or the sound changes while a line is up */
function nvRefresh() {
  try {
    const c = document.getElementById("tnCap"); if (c && c.textContent) c.classList.toggle("nvHid", nvHeard(...nvCapParse(c.textContent)));
    const el = document.querySelector("#gt"); if (el && NV.box && el.classList.contains("on")) el.innerHTML = nvHeard(NV.box.full, "narrator") ? NV.box.short : NV.box.full;
  } catch (e) {}
}
/* 2b. chapter 1: the dialogue box is not typed out when it is heard; the scene waits for the voice (tap still skips) */
{ const _say = say;
  say = async function (t, a) {
    const who = nvWho(t); if (!nvHeard(a, who)) { nvSay(a, who, 3); return _say(t, a); }
    if (cutAbort) throw 0; hideDialog(); nvStop(); nvSay(a, who, 3);
    const t0 = performance.now(), min = 900, max = 6000 + a.length * 130; let hit = 0;
    await new Promise((res) => { const iv = setInterval(() => { const d = performance.now() - t0; if (cutAbort || NV.broken || nvMuted() || !NV.on || d > max || (d > min && !nvBusy())) { clearInterval(iv); res(); } }, 60); skipWait = () => { hit = 1; clearInterval(iv); nvStop(); res(); }; });
    if (cutAbort) { nvStop(); throw 0; }
    if (!hit && (NV.broken || nvMuted() || !NV.on)) return _say(t, a); /* the voice failed: show the line after all */
    await sleep(180);
  };
}
/* 3. title cards and room names */
{ const _c = crCard; crCard = function (t, s, ms) { const r = _c.apply(this, arguments); try { if (nvOn()) nvSay(t + (s ? ". " + s : ""), "card", 2); } catch (e) {} return r; }; }
{ const _e = enterRoom; NV.seen = {};
  enterRoom = function (t) { const r = _e.apply(this, arguments); try { if (nvOn() && typeof crIs === "function" && crIs() && !NV.seen[room]) { NV.seen[room] = 1; const R = rooms[room]; if (R && R.name) setTimeout(() => { if (!nvBusy()) nvSay(R.name, "card", 1); }, 600); } } catch (e) {} return r; };
}
/* 4. the dreams: each line in its speaker's voice as it starts; the words under the picture
   are left out when they are heard */
function nvDream(who, line) { nvSay(line, nvWho(who), 3, { queue: 1 }); }
{ const _d = c3DSub; let D0 = null, cap = -1;
  c3DSub = function (g, f) {
    const D = C3D, q = D && D.cap >= 0 && C3_DL[D.cap];
    if (q) { if (D !== D0) { D0 = D; cap = -1; } if (cap !== D.cap) { cap = D.cap; nvDream(q[1], q[2]); } if (nvHeard(q[2], nvWho(q[1]))) return; }
    return _d.apply(this, arguments);
  };
}
{ const _p = ndPaint; let D0 = null, cap = -1;
  ndPaint = function () {
    const D = ND, q = D && D.cap >= 0 && D.S.dl[D.cap]; if (!q) return _p.apply(this, arguments);
    if (D !== D0) { D0 = D; cap = -1; } if (cap !== D.cap) { cap = D.cap; nvDream(q[1], q[2]); }
    if (!nvHeard(q[2], nvWho(q[1]))) return _p.apply(this, arguments);
    const keep = D.capF; D.capF = -1e6; /* the painter skips a subtitle that is too old */
    try { return _p.apply(this, arguments); } finally { D.capF = keep; }
  };
}
/* 5. cards and documents: a READ ALOUD button on every card, and plain documents read automatically */
function nvCardText(card) {
  const c = card.cloneNode(true); c.querySelectorAll("button,canvas,.btns,script,style").forEach((q) => q.remove());
  return c.innerHTML;
}
function nvDecorate(card) {
  if (card._nv) return; card._nv = 1;
  const btns = card.querySelector(".btns"); if (!btns) return;
  const b = document.createElement("button"); b.className = "gbtn alt nvread"; b.type = "button"; b.textContent = "READ ALOUD";
  b.onclick = (e) => { e.stopPropagation(); if (nvBusy() && NV.card === card) { nvStop(); return; } NV.card = card; const was = NV.on; NV.on = true; nvSay(nvCardText(card), "narrator", 3); NV.on = was; };
  btns.insertBefore(b, btns.firstChild);
  /* plain documents (no puzzle canvas, no answer buttons) are read out on their own */
  const plain = !card.querySelector("canvas") && card.querySelectorAll(".btns button").length <= 2 && !card.querySelector("input");
  if (plain && nvOn()) { NV.card = card; setTimeout(() => { if (card.isConnected && card.offsetParent) nvSay(nvCardText(card), "narrator", 3); }, 250); }
}
if (typeof MutationObserver !== "undefined") {
  new MutationObserver((ms) => {
    if (arcOff() || !NV.ok) return;
    for (const m of ms) for (const n of m.addedNodes) { if (n.nodeType !== 1) continue; const cards = n.classList && n.classList.contains("gcard") ? [n] : n.querySelectorAll ? n.querySelectorAll(".gcard") : []; for (const c of cards) try { nvDecorate(c); } catch (e) {} }
    for (const m of ms) for (const n of m.removedNodes) { if (n.nodeType === 1 && NV.card && (n === NV.card || (n.contains && n.contains(NV.card)))) { NV.card = null; nvStop(); } }
  }).observe(document.body, { childList: true, subtree: true });
}
/* ---------------- the switches: VOICE and TEXT, beside MENU ---------------- */
function nvSet(on) { NV.on = !!on; try { localStorage.setItem("evoVoice", on ? "1" : "0"); } catch (e) {} if (!on) nvStop(); else { NV.broken = false; nvSay("Voice on.", "narrator", 2); } nvRefresh(); nvBtn(); }
function nvText(on) { NV.text = !!on; try { localStorage.setItem("evoText", on ? "1" : "0"); } catch (e) {} nvRefresh(); nvBtn(); }
function nvMk(gm, id, label, icon, fn) {
  const b = document.createElement("button"); b.id = id; b.className = "nvB"; b.type = "button"; b.setAttribute("aria-label", label);
  b.innerHTML = icon + "<span></span>"; b.onclick = (e) => { e.stopPropagation(); fn(); b.blur(); }; gm.appendChild(b); return b;
}
function nvBtn() {
  const gm = document.getElementById("gm"); if (!gm) return;
  let b = document.getElementById("evoVBtn"), x = document.getElementById("evoTBtn");
  if (!b) {
    const st = document.createElement("style");
    st.textContent = "#gm .nvB{position:absolute;z-index:4;bottom:calc(env(safe-area-inset-bottom,0px) + 10px);min-height:30px;font-size:8px;background:#0b1020e6;border:2px solid #7fd8ff;color:#dff4ff;border-radius:3px;padding:4px 7px;display:flex;align-items:center;gap:5px;cursor:pointer}#gm .nvB[hidden]{display:none!important}#gm .nvB.off{border-color:#55607a;color:#8a94aa}#evoVBtn s{display:inline-block;width:8px;height:8px;background:#7fd8ff;clip-path:polygon(0 30%,35% 30%,80% 0,80% 100%,35% 70%,0 70%)}#evoVBtn.off s{background:#55607a}";
    document.head.appendChild(st);
    b = nvMk(gm, "evoVBtn", "Voices on or off (V)", "<s></s>", () => nvSet(!NV.on));
    x = nvMk(gm, "evoTBtn", "Show spoken words as text, on or off (T)", "", () => nvText(!NV.text));
  }
  const show = NV.ok && !arcOff() && !gm.hidden && !modal;
  b.hidden = !show; x.hidden = !show || !NV.on; if (!show) return;
  b.classList.toggle("off", !NV.on); b.title = NV.on ? "Voices: ON (V)" : "Voices: OFF (V)"; b.setAttribute("aria-pressed", String(NV.on));
  x.classList.toggle("off", !NV.text); x.title = NV.text ? "Text for spoken lines: ON (T)" : "Text for spoken lines: OFF (T)"; x.setAttribute("aria-pressed", String(NV.text));
  b.querySelector("span").textContent = NV.on ? "VOICE ON" : "VOICE OFF"; x.querySelector("span").textContent = NV.text ? "TEXT ON" : "TEXT OFF";
  const q = document.getElementById("gq2"); if (q) { const R = gm.getBoundingClientRect(), r = q.getBoundingClientRect(); if (r.width) { b.style.left = Math.round(r.right - R.left + 40) + "px"; b.style.bottom = x.style.bottom = Math.round(R.bottom - r.bottom) + "px"; x.style.left = Math.round(r.right - R.left + 48 + b.offsetWidth) + "px"; } }
}
setInterval(() => { try { nvBtn(); const m = nvMuted(); if (m !== NV.m) { NV.m = m; if (m) nvStop(); nvRefresh(); } } catch (e) {} }, 300);
addEventListener("keydown", (e) => { const v = /^v$/i.test(e.key), t = /^t$/i.test(e.key); if (!(v || t) || e.repeat || e.ctrlKey || e.metaKey || e.altKey || arcOff() || (e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) return; const gm = document.getElementById("gm"); if (!gm || gm.hidden) return; if (v) nvSet(!NV.on); else if (NV.on) nvText(!NV.text); });
document.addEventListener("visibilitychange", () => { if (document.hidden) nvStop(); });
window.__evoNV = { NV, nvSay, nvClean, nvSet, nvText, nvWho, nvKey, nvHeard, nvHeadline, nvBusy, nvStop, say: (...a) => say(...a) };
