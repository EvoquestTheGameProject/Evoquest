/* Records the lines in voices/lines.json with ElevenLabs into voices/clips/<key>.mp3 (then run: node build.js).
     ELEVENLABS_API_KEY=... node tools/voices/record.js [--max 10000] [--group 1-story] [--dry]
   Lines that already have a clip are skipped, so it can be stopped and run again. --max is a limit on characters
   (ElevenLabs charges per character). It stops at the first refusal, so it never burns credits in a loop. The key is only
   read from the environment: never write it into a file. */
const fs = require("fs"), path = require("path");
const D = path.join(__dirname, "..", "..", "voices"), arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const cast = JSON.parse(fs.readFileSync(path.join(D, "cast.json"))), lines = JSON.parse(fs.readFileSync(path.join(D, "lines.json")));
const max = +arg("max", 10000), group = arg("group", ""), dry = process.argv.includes("--dry"), key = process.env.ELEVENLABS_API_KEY || "", base = process.env.ELEVENLABS_BASE_URL || "https://api.elevenlabs.io";
const file = (l) => path.join(D, "clips", l.key + ".mp3");
(async () => {
  const todo = lines.filter((l) => (!group || l.group === group) && !fs.existsSync(file(l))); let used = 0, n = 0;
  if (!key && !dry) throw new Error("set ELEVENLABS_API_KEY first");
  fs.mkdirSync(path.join(D, "clips"), { recursive: true });
  for (const l of todo) {
    if (used + l.text.length > max) break;
    if (!dry) {
      const v = cast.voices[l.who] || cast.voices.narrator;
      const r = await fetch(base + "/v1/text-to-speech/" + v.voice + "?output_format=" + cast.format, { method: "POST", headers: { "xi-api-key": key, "content-type": "application/json" }, body: JSON.stringify({ text: l.text, model_id: cast.model }) });
      if (!r.ok) { console.error("stopped at " + l.key + ": " + r.status + " " + (await r.text()).slice(0, 300)); process.exitCode = 1; break; }
      const buf = Buffer.from(await r.arrayBuffer()); if (buf.length < 500) { console.error("stopped: empty audio for " + l.key); process.exitCode = 1; break; }
      fs.writeFileSync(file(l) + ".part", buf); fs.renameSync(file(l) + ".part", file(l));
    }
    used += l.text.length; n++; console.log(l.who.padEnd(9), l.text.slice(0, 90));
  }
  console.log((dry ? "would record " : "recorded ") + n + " lines, " + used + " characters; " + (todo.length - n) + " still to do");
})().catch((e) => { console.error(e.message); process.exit(1); });
