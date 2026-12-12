/* ======================= VOICE: THE STORY READ ALOUD =======================
   A narrator reads the game to you, using the voices built into the browser and the device (the Web Speech API: nothing is
   downloaded, no files, works offline wherever the system has voices):
   * cutscene captions and the dream dialogue (each speaker gets their own voice and pitch);
   * the yellow-bordered story / lesson lines (only the ones that are shown: the quiet-toast filter still applies);
   * title cards ("ELITE PATROL") and room names when you arrive somewhere new;
   * documents you open (logs, letters, notes): read out automatically when they are plain text; every card and item card
     also gets a READ ALOUD button.
   VOICE button (bottom left, beside MENU) or the V key turns it on and off; the choice is saved. Cutscene lines interrupt a
   toast; a newer toast replaces an older one, so the voice never falls far behind the screen.
   Played game only (tests without __evoArcade stay silent). */
const NV = {
  on: (() => { try { return localStorage.getItem("evoVoice") !== "0"; } catch (e) { return true; } })(),
  ok: typeof window.speechSynthesis !== "undefined" && typeof window.SpeechSynthesisUtterance !== "undefined",
  voices: [], cur: null, last: "", lastT: 0, said: 0, queue: 0, log: []
};
const nvOn = () => NV.on && NV.ok && !arcOff();
function nvLoadVoices() {
  if (!NV.ok) return;
  const all = speechSynthesis.getVoices() || [];
  const en = all.filter((v) => /^en/i.test(v.lang));
  const pick = (en.length ? en : all).slice().sort((a, b) => (b.localService ? 1 : 0) - (a.localService ? 1 : 0));
  NV.voices = pick;
}
if (NV.ok) { nvLoadVoices(); try { speechSynthesis.addEventListener("voiceschanged", nvLoadVoices); } catch (e) {} }
/* who speaks: the narrator, the player, Dr. Morrow, the radio, the Evolved... a voice index, a pitch and a rate each */
const NV_CAST = {
  narrator: { v: 0, p: 1.0, r: 1.0 },
  morrow: { v: 1, p: 0.82, r: 0.95 },
  you: { v: 2, p: 1.12, r: 1.04 },
  radio: { v: 1, p: 0.9, r: 1.06 },
  dream: { v: 3, p: 0.7, r: 0.86 },
  evolved: { v: 1, p: 0.45, r: 0.82 },
  card: { v: 0, p: 0.9, r: 0.92 }
};
function nvWho(name) {
  const n = String(name || "").toLowerCase();
  if (!n) return "narrator";
  if (/morrow|doctor|dr\b/.test(n)) return "morrow";
  if (/radio|voice on|operator/.test(n)) return "radio";
  if (/dream|echo|it\b|the evolution|whisper/.test(n)) return "dream";
  if (/evolved|patrol|watcher/.test(n)) return "evolved";
  if (/you|me|tester|player/.test(n)) return "you";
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
function nvSay(text, who, pri) {
  if (!nvOn()) return;
  const s = nvClean(text); if (!s || s.length < 3) return;
  const now = performance.now();
  if (s === NV.last && now - NV.lastT < 6000) return;
  NV.last = s; NV.lastT = now; pri = pri || 1;
  try {
    const speaking = speechSynthesis.speaking || speechSynthesis.pending;
    if (speaking && (pri >= (NV.curPri || 1) || NV.queue >= 2)) { speechSynthesis.cancel(); NV.queue = 0; }
    const C = NV_CAST[who || "narrator"] || NV_CAST.narrator;
    const u = new SpeechSynthesisUtterance(s.slice(0, 600));
    const V = NV.voices; if (V.length) u.voice = V[C.v % V.length];
    u.pitch = C.p; u.rate = C.r * (NV.rate || 1); u.volume = 1;
    u.onstart = () => { NV.curPri = pri; }; u.onend = u.onerror = () => { NV.queue = Math.max(0, NV.queue - 1); };
    NV.queue++; speechSynthesis.speak(u); NV.said++;
    NV.log.push([who || "narrator", s.slice(0, 80)]); if (NV.log.length > 30) NV.log.shift();
  } catch (e) {}
}
function nvStop() { try { if (NV.ok) speechSynthesis.cancel(); NV.queue = 0; } catch (e) {} }
/* ---------------- what is read ---------------- */
/* 1. toasts: whatever the yellow box actually shows */
{ const _t = toast;
  toast = function (a, e) {
    const r = _t.apply(this, arguments);
    try { if (a && nvOn()) { const el = document.querySelector("#gt"); if (el && el.classList.contains("on") && el.innerHTML === String(a)) { const p = nvClean(a); if (p.split(" ").length >= 3) nvSay(a, "narrator", 1); } } } catch (e) {}
    return r;
  };
}
/* 2. cutscene captions ("Name: line" gets the speaker's voice). tnCap is a constant, so the caption box itself is watched */
function nvCapSay(t) { if (!t || !nvOn()) return; const m = /^\s*([A-Z][A-Za-z .'-]{1,24}):\s+(.+)$/.exec(t); if (m) nvSay(m[2], nvWho(m[1]), 3); else nvSay(t, "narrator", 3); }
(function nvCapWatch() {
  let last = "";
  setInterval(() => { try { const c = document.getElementById("tnCap"); if (!c) return; const t = c.hidden ? "" : (c.textContent || ""); if (t !== last) { last = t; if (t) nvCapSay(t); } } catch (e) {} }, 100);
})();
/* 3. title cards and room names */
{ const _c = crCard; crCard = function (t, s, ms) { const r = _c.apply(this, arguments); try { if (nvOn()) nvSay(t + (s ? ". " + s : ""), "card", 2); } catch (e) {} return r; }; }
{ const _e = enterRoom; NV.seen = {};
  enterRoom = function (t) { const r = _e.apply(this, arguments); try { if (nvOn() && typeof crIs === "function" && crIs() && !NV.seen[room]) { NV.seen[room] = 1; const R = rooms[room]; if (R && R.name) setTimeout(() => { if (!(speechSynthesis.speaking)) nvSay(R.name, "card", 1); }, 600); } } catch (e) {} return r; };
}
/* 4. the dream dialogue: speak each line when it starts typing, in the speaker's voice */
(function nvDream() {
  let lastWho = "", lastFull = "";
  setInterval(() => {
    try {
      if (!nvOn()) return; const w = document.getElementById("c3dWho"), t = document.getElementById("c3dTxt"); if (!w || !t || !t.offsetParent) return;
      const who = w.textContent || "", typed = t.textContent || ""; if (!typed) return;
      let full = typed;
      if (typeof C3_DL !== "undefined") { const L = C3_DL.find((q) => q[1] === who && String(q[2] || "").replace(/<[^>]+>/g, "").startsWith(typed.slice(0, 12))); if (L) full = L[2]; }
      if (full !== lastFull || who !== lastWho) { lastFull = full; lastWho = who; nvSay(full, nvWho(who), 3); }
    } catch (e) {}
  }, 150);
})();
/* 5. cards and documents: a READ ALOUD button on every card, and plain documents read automatically */
function nvCardText(card) {
  const c = card.cloneNode(true); c.querySelectorAll("button,canvas,.btns,script,style").forEach((q) => q.remove());
  return c.innerHTML;
}
function nvDecorate(card) {
  if (card._nv) return; card._nv = 1;
  const btns = card.querySelector(".btns"); if (!btns) return;
  const b = document.createElement("button"); b.className = "gbtn alt nvread"; b.type = "button"; b.textContent = "READ ALOUD";
  b.onclick = (e) => { e.stopPropagation(); if (speechSynthesis.speaking && NV.card === card) { nvStop(); return; } NV.card = card; const was = NV.on; NV.on = true; nvSay(nvCardText(card), "narrator", 3); NV.on = was; };
  btns.insertBefore(b, btns.firstChild);
  /* plain documents (no puzzle canvas, no answer buttons) are read out on their own */
  const plain = !card.querySelector("canvas") && card.querySelectorAll(".btns button").length <= 2 && !card.querySelector("input");
  if (plain && nvOn()) { NV.card = card; setTimeout(() => { if (card.isConnected) nvSay(nvCardText(card), "narrator", 3); }, 250); }
}
if (typeof MutationObserver !== "undefined") {
  new MutationObserver((ms) => {
    if (arcOff() || !NV.ok) return;
    for (const m of ms) for (const n of m.addedNodes) { if (n.nodeType !== 1) continue; const cards = n.classList && n.classList.contains("gcard") ? [n] : n.querySelectorAll ? n.querySelectorAll(".gcard") : []; for (const c of cards) try { nvDecorate(c); } catch (e) {} }
    for (const m of ms) for (const n of m.removedNodes) { if (n.nodeType === 1 && NV.card && (n === NV.card || (n.contains && n.contains(NV.card)))) { NV.card = null; nvStop(); } }
  }).observe(document.body, { childList: true, subtree: true });
}
/* ---------------- the switch ---------------- */
function nvSet(on) { NV.on = !!on; try { localStorage.setItem("evoVoice", on ? "1" : "0"); } catch (e) {} if (!on) nvStop(); else nvSay("Voice on.", "narrator", 2); nvBtn(); }
function nvBtn() {
  const gm = document.getElementById("gm"); if (!gm) return;
  let b = document.getElementById("evoVBtn");
  if (!b) {
    const st = document.createElement("style");
    st.textContent = "#evoVBtn{position:absolute;z-index:4;bottom:calc(env(safe-area-inset-bottom,0px) + 10px);min-height:30px;font-size:7px;font-family:inherit;background:#0b1020e6;border:2px solid #7fd8ff;color:#dff4ff;border-radius:3px;padding:4px 7px;display:flex;align-items:center;gap:5px;cursor:pointer}#evoVBtn[hidden]{display:none!important}#evoVBtn.off{border-color:#55607a;color:#8a94aa}#evoVBtn s{display:inline-block;width:8px;height:8px;background:#7fd8ff;clip-path:polygon(0 30%,35% 30%,80% 0,80% 100%,35% 70%,0 70%)}#evoVBtn.off s{background:#55607a}";
    document.head.appendChild(st);
    b = document.createElement("button"); b.id = "evoVBtn"; b.type = "button"; b.setAttribute("aria-label", "Voice narration on or off (V)");
    b.innerHTML = "<s></s><span>VOICE</span>"; b.onclick = (e) => { e.stopPropagation(); nvSet(!NV.on); b.blur(); };
    gm.appendChild(b);
  }
  const show = NV.ok && !arcOff() && !gm.hidden && !modal;
  b.hidden = !show; if (!show) return;
  b.classList.toggle("off", !NV.on); b.title = NV.on ? "Voice narration: ON (V)" : "Voice narration: OFF (V)";
  b.querySelector("span").textContent = NV.on ? "VOICE ON" : "VOICE OFF";
  const q = document.getElementById("gq2"); if (q) { const R = gm.getBoundingClientRect(), r = q.getBoundingClientRect(); if (r.width) { b.style.left = Math.round(r.right - R.left + 40) + "px"; b.style.bottom = Math.round(R.bottom - r.bottom) + "px"; } }
}
setInterval(() => { try { nvBtn(); } catch (e) {} }, 300);
addEventListener("keydown", (e) => { if ((e.key === "v" || e.key === "V") && !e.repeat && !arcOff() && !(e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) { const gm = document.getElementById("gm"); if (gm && !gm.hidden) nvSet(!NV.on); } });
document.addEventListener("visibilitychange", () => { if (document.hidden) nvStop(); });
window.__evoNV = { NV, nvSay, nvClean, nvSet, nvWho };
