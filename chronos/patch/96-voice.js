/* ======================= CHARACTER VOICES =======================
   Only CHARACTERS have voices: you (your lines and thoughts in cutscenes), Dr. Vale, Dr. Hale, Dr. Morrow, the radio, the
   Evolved and the people in the dreams. There is no narrator: message boxes, titles, room names, documents and narration
   are never read out, they are simply text.
   * A line that is heard is not also written over the picture. The words come back by themselves when a voice can't do the
     job (VOICE off, game muted, no working voice in the browser).
   * WHO SPEAKS: a recorded ElevenLabs clip when there is one (chronos/voices/clips/<key>.mp3, put into the file by
     build.js as EV_CLIPS), otherwise the browser's own offline voice stands in. nvKey(who, words) names the clip.
   * SOUND EFFECTS: a recorded ElevenLabs effect (voices/sfx/<name>.mp3 -> EV_SFX) replaces the built-in sound of that name.
   * One small button beside MENU (V key) steps through VOICE, VOICE + TEXT and TEXT; the choice is remembered.
   Played game only (tests without __evoArcade stay silent). */
const nvStore = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v !== "0"; } catch (e) { return d; } };
const NV_SP = typeof window.speechSynthesis !== "undefined" && typeof window.SpeechSynthesisUtterance !== "undefined";
const NV = {
  on: nvStore("evoVoice", true), text: nvStore("evoText", false),
  ok: NV_SP || Object.keys(EV_CLIPS).length > 0,
  voices: [], last: "", lastT: 0, said: 0, clips: 0, now: null, q: [], broken: false, log: []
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
const nvChar = (who) => who !== "narrator" && who !== "card";
const nvBusy = () => !!NV.now || NV.q.length > 0;
const nvClip = (who, words) => EV_CLIPS[nvKey(who, words)];
/* will this line really be heard? only then may its text stay off the screen */
function nvHeard(text, who) {
  if (!nvOn() || NV.text || nvMuted() || !nvChar(who || "narrator")) return false;
  if (NV_SP && NV.voices.length && !NV.broken) return true;
  return !!nvClip(who || "narrator", nvClean(text));
}
/* opts.queue: wait for the line being spoken instead of cutting it off (captions, story) */
function nvSay(text, who, pri, opts) {
  if (!nvOn() || nvMuted() || !window.__evoG) return; /* browsers refuse speech before the first tap or key */
  who = who || "narrator"; if (!nvChar(who)) return;
  const s = nvClean(text); if (!s || s.length < 3) return;
  const now = performance.now();
  if (s === NV.last && now - NV.lastT < 6000) return;
  NV.last = s; NV.lastT = now; pri = pri || 1;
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
/* recorded sound effects take over from the built-in ones of the same name */
if (window.SFX && Object.keys(EV_SFX).length) {
  const _p = window.SFX.p, buf = {}, last = {};
  window.SFX.p = function (name) {
    const b = EV_SFX[name], A = window.__audio, c = A && A.ctx && A.ctx(); if (!b || !c || c.state !== "running" || A.muted()) return _p.apply(this, arguments);
    const q = buf[name]; if (!q) { buf[name] = 1; const bin = atob(b), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); const r = c.decodeAudioData(u.buffer, (d) => { buf[name] = d; }, () => {}); r && r.catch && r.catch(() => {}); }
    if (!q || q === 1) return _p.apply(this, arguments); /* still being unpacked: the built-in sound this time */
    const t = performance.now(); if (t - (last[name] || 0) < 90) return; last[name] = t; const n = c.createBufferSource(), g = c.createGain(); n.buffer = q; g.gain.value = 0.5; n.connect(g); g.connect(c.destination); n.start(); NV.sfx = (NV.sfx || 0) + 1;
  };
}
/* skipping a scene stops its voice */
document.addEventListener("click", (e) => { if (e.target && e.target.closest && e.target.closest("#cskip,#skip,#c3dSkip,#ndSkip")) nvStop(); }, true);
{ const s = document.createElement("style"); s.textContent = ".nvHid{opacity:0!important}"; document.head.appendChild(s); }
/* ---------------- what is read ---------------- */
/* 1. cutscene captions. "Name: line" gets that speaker's voice; the others are your own thoughts. tnCap is a constant, so the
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
  } catch (e) {}
}
/* 2. chapter 1: the dialogue box is not typed out when it is heard; the scene waits for the voice (tap still skips) */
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
/* 3. the dreams: each line in its speaker's voice as it starts; the words under the picture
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
/* ---------------- the switch ---------------- */
function nvMode(on, text) { NV.on = !!on; NV.text = !!text; try { localStorage.setItem("evoVoice", on ? "1" : "0"); localStorage.setItem("evoText", text ? "1" : "0"); } catch (e) {} if (!on) nvStop(); else NV.broken = false; nvRefresh(); nvBtn(); }
function nvNextMode() { if (NV.on && !NV.text) nvMode(true, true); else if (NV.on) nvMode(false, false); else nvMode(true, false); }
function nvBtn() {
  const gm = document.getElementById("gm"); if (!gm) return; let b = document.getElementById("evoVBtn");
  if (!b) {
    const st = document.createElement("style"); st.textContent = "#gm #evoVBtn{position:absolute;z-index:4;font-size:7px;background:#0b1020cc;border:2px solid #55607a;color:#dff4ff;border-radius:3px;padding:0 7px;cursor:pointer}#gm #evoVBtn[hidden]{display:none}"; document.head.appendChild(st);
    b = document.createElement("button"); b.id = "evoVBtn"; b.type = "button"; b.onclick = (e) => { e.stopPropagation(); nvNextMode(); b.blur(); }; gm.appendChild(b);
  }
  b.hidden = !(NV.ok && !arcOff() && !gm.hidden && !modal); if (b.hidden) return;
  const L = !NV.on ? "TEXT" : NV.text ? "VOICE + TEXT" : "VOICE"; if (b.textContent !== L) { b.textContent = L; b.title = "Characters speak as: " + L.toLowerCase() + " (V)"; b.setAttribute("aria-label", b.title); }
  const q = document.getElementById("gq2"); if (q) { const R = gm.getBoundingClientRect(), r = q.getBoundingClientRect(); if (r.width) { b.style.left = Math.round(r.right - R.left + 40) + "px"; b.style.bottom = Math.round(R.bottom - r.bottom) + "px"; b.style.height = Math.round(r.height) + "px"; } }
}
setInterval(() => { try { nvBtn(); const m = nvMuted(); if (m !== NV.m) { NV.m = m; if (m) nvStop(); nvRefresh(); } } catch (e) {} }, 300);
addEventListener("keydown", (e) => { if (!/^v$/i.test(e.key) || e.repeat || e.ctrlKey || e.metaKey || e.altKey || arcOff() || (e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) return; const gm = document.getElementById("gm"); if (gm && !gm.hidden) nvNextMode(); });
document.addEventListener("visibilitychange", () => { if (document.hidden) nvStop(); });
window.__evoNV = { NV, nvSay, nvClean, nvMode, nvWho, nvKey, nvHeard, nvBusy, nvStop, say: (...a) => say(...a) };
