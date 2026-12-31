/* Builds chronos/EvoQuest_Chronos_Chapter_3.html: the untouched base file with every patch/*.js injected into the
   game closure, just before its last section marker (so the patches can wrap any function the game defines). */
const fs = require("fs"), path = require("path"), vm = require("vm");
const D = __dirname, BASE = path.join(D, "base", "EvoQuest_Chronos_Chapter_3.html"), OUT = path.join(D, "EvoQuest_Chronos_Chapter_3.html");
const ANCHOR = "/* ======================= END CHAPTER 2, PART 3 ======================= */";
const src = fs.readFileSync(BASE, "utf8");
const at = src.indexOf(ANCHOR);
if (at < 0 || src.indexOf(ANCHOR, at + 1) >= 0) throw new Error("anchor must occur exactly once in the base file");
const files = fs.readdirSync(path.join(D, "patch")).filter((f) => /^\d\d-.*\.js$/.test(f)).sort();
/* recorded ElevenLabs lines: voices/clips/<key>.mp3 -> EV_CLIPS (used by patch/96-voice.js) */
const CL = path.join(D, "voices", "clips"), clips = fs.existsSync(CL) ? fs.readdirSync(CL).filter((f) => /^[\w-]+\.mp3$/.test(f)).sort() : [];
const SF = path.join(D, "voices", "sfx"), sfx = fs.existsSync(SF) ? fs.readdirSync(SF).filter((f) => /^\w+\.mp3$/.test(f)).sort() : [];
const bank = (dir, l) => "{" + l.map((f) => JSON.stringify(f.slice(0, -4)) + ":" + JSON.stringify(fs.readFileSync(path.join(dir, f)).toString("base64"))).join(",") + "}";
let patch = "\n/* ---- chronos/voices/clips ---- */\nconst EV_CLIPS = " + bank(CL, clips) + ", EV_SFX = " + bank(SF, sfx) + ";\n";
for (const f of files) {
  const code = fs.readFileSync(path.join(D, "patch", f), "utf8");
  if (/<\/script/i.test(code)) throw new Error(f + ": contains </script");
  try { new vm.Script("(()=>{" + code + "\n})", { filename: f }); } catch (e) { throw new Error(f + ": " + e.message); }
  patch += "\n/* ---- chronos/patch/" + f + " ---- */\n" + code + "\n";
}
let out = src.slice(0, at) + patch + src.slice(at);
/* the base's save menu, three repairs (each must match exactly once):
   1. downloads go through the viewer's own save dialog when the page runs on claude.ai (plain downloads are blocked there);
   2. the game can be downloaded before you have played;
   3. the downloaded file keeps the scripts after the game (journal, controller...): they used to be left out */
const swap = (a, b) => { if (out.split(a).length !== 2) throw new Error("base text must occur exactly once: " + a.slice(0, 60)); out = out.replace(a, () => b); };
swap("function download(name,text,type){", 'let DLS=null;try{window.claude&&window.claude.use&&window.claude.use("downloads").then((d)=>{DLS=d;},()=>{});}catch(e){}function download(name,text,type){if(DLS){DLS.save({filename:name,data:new Blob([text],{type})}).then(()=>msg("Saved."),(e)=>msg(e&&e.code==="declined"?"Download cancelled.":"Could not save the file here. Try again."));return;}');
swap('if(!Object.keys(b.data).length){msg("Nothing to embed yet - play first.");return;}', "");
swap('"<script>"+main.textContent+"<\\/script>"+tail;', '"<script>"+main.textContent+"<\\/script>"+["evoJournal","evoQoL","evoNoZoom","evoPad"].map((i)=>{const e=$(i);return e?\'<script id="\'+i+\'">\'+e.textContent+"<\\/script>":"";}).join("")+tail;');
/* compile the whole game script once, so a patch can't break the file */
const re = /<script>([\s\S]*?)<\/script>/g; let m, n = 0;
while ((m = re.exec(out))) { if (m[1].indexOf("chronos/patch/") >= 0) { new vm.Script(m[1], { filename: "game-script" }); n++; } }
if (n !== 1) throw new Error("patched game script not found exactly once");
/* a search description for the hosted page, right after the title */
const META = '<meta name="claude:search" content="A single-file pixel-art adventure game: chapter 3 of the Chronos story. Sneak past squads of glowing-eyed linemen in a night power-plant yard, lure them with a guard booth console, rummage through desk drawers for a taped password and use a retro computer with a red DNA logo to screenshot and print a harbor map.">';
if (!out.includes('name="claude:search"')) out = out.replace("</title>", "</title>" + META);
fs.writeFileSync(OUT, out);
console.log("built", path.relative(process.cwd(), OUT), (out.length / 1048576).toFixed(2) + " MB,", files.length, "patch files:", files.join(", "), "+", clips.length, "voice clips,", sfx.length, "sound effects");
