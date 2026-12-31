/* Lists every spoken line of the built game with its clip name, who says it and its length -> voices/lines.json
   node tools/voices/extract.js        (build first; needs playwright)
   Order = what to record first: story, chapter 1, cutscenes, dreams, then the message boxes. */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), vm = require("vm");
const D = path.join(__dirname, "..", ".."), HTML = path.join(D, "EvoQuest_Chronos_Chapter_3.html"), OUT = path.join(D, "voices", "lines.json");
const src = fs.readFileSync(HTML, "utf8");
const lit = (s) => { try { return vm.runInNewContext(s); } catch (e) { return ""; } };
/* only whole string arguments: "abc" followed by , or ) (a glued-together line has numbers in it and stays on the browser voice) */
const STR = "(\"(?:[^\"\\\\\\n]|\\\\.)*\"|'(?:[^'\\\\\\n]|\\\\.)*')\\s*(?=[,)])";
const grab = (re) => [...src.matchAll(new RegExp(re, "g"))];
const raw = [];
const add = (group, who, text) => { if (text) raw.push({ group, who, text }); };
grab("\\bsay\\(\\s*(\"[^\"]*\"|playerName)\\s*,\\s*" + STR).forEach((m) => add("2-chapter1", m[1] === "playerName" ? "@you" : lit(m[1]), lit(m[2])));
grab("\\btnCap\\(\\s*" + STR).forEach((m) => add("3-cutscene", "@cap", lit(m[1])));
grab("[?:]\\s*" + STR.replace("(?=[,)])", "(?=[:)])")).filter((m) => /tnCap\([^;]{0,400}$/.test(src.slice(Math.max(0, m.index - 400), m.index))).forEach((m) => add("3-cutscene", "@cap", lit(m[1])));
grab("\\btoast\\(\\s*" + STR).forEach((m) => add("5-message", "narrator", lit(m[1])));
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.addInitScript(() => { window.__evoSkipIntro = 1; window.__evoP6Test = 1; window.__evoArcade = 1; });
  await p.goto("file://" + HTML); await p.waitForFunction(() => window.__evoNV && window.__evoP6);
  const extra = await p.evaluate(() => { const E = (s) => window.__evoP6.eval(s), o = []; const S = window.__evoST;
    for (const k in S.ST_OPEN) S.ST_OPEN[k].lines.forEach((t) => o.push(["1-story", "narrator", t]));
    E("[C3_DL,ND_FAIR.dl,ND_CAMP.dl,ND_FAIR8.dl]").forEach((L) => L.forEach((q) => o.push(["4-dream", q[1], q[2]]))); return o; });
  extra.forEach((e) => add(...e));
  const res = await p.evaluate((raw) => { const V = window.__evoNV; return raw.map((r) => {
    let who = r.who, text = r.text; if (who === "@cap") { const m = /^\s*([A-Z][A-Za-z .'-]{1,24}):\s+(.+)$/.exec(text); who = m ? V.nvWho(m[1]) : "you"; if (m) text = m[2]; } else if (who === "@you") who = "you"; else if (who !== "narrator") who = V.nvWho(who);
    const t = V.nvClean(text); return { group: r.group, who, text: t, key: V.nvKey(who, t) }; }); }, raw);
  await b.close();
  const seen = new Map(); res.filter((r) => r.text.length >= 3 && (r.group !== "5-message" || r.text.split(" ").length >= 3)).sort((a, c) => a.group < c.group ? -1 : a.group > c.group ? 1 : 0).forEach((r) => { const o = seen.get(r.key); if (o && o.text !== r.text) throw new Error("two lines share the key " + r.key); if (!o) seen.set(r.key, r); });
  const L = [...seen.values()]; fs.writeFileSync(OUT, JSON.stringify(L, null, 1) + "\n");
  const sum = {}; L.forEach((l) => { const s = sum[l.group] = sum[l.group] || [0, 0]; s[0]++; s[1] += l.text.length; });
  for (const g in sum) console.log(g.padEnd(12), String(sum[g][0]).padStart(4), "lines", String(sum[g][1]).padStart(6), "characters");
  console.log("total       ", String(L.length).padStart(4), "lines", String(L.reduce((a, l) => a + l.text.length, 0)).padStart(6), "characters ->", path.relative(process.cwd(), OUT));
})();
