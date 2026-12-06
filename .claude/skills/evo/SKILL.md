---
name: evo
description: Everything needed to work on EvoQuest, the single-file HTML pixel-art browser game (repo EvoquestTheGameProject/Evoquest). Use whenever the user says "Evo skill", "/evo", or asks to change, fix, polish, test, build, preview or publish anything in EvoQuest - chapters, rooms, bosses (Acidhorn, the snake), weapons, crafting, cutscenes, art, VFX, SFX, saves.
---

# EvoQuest (Evo skill)

EvoQuest is a cinematic pixel-art adventure with science lessons built in. It ships as ONE self-contained HTML file that must work
offline, from `file://`, and inside artifact viewers. Read this whole file before touching the code; `references/` has the long detail.

## How the user wants things done

- **Match reference pictures exactly.** When the user sends a picture of a character/boss, use the picture itself as the sprite
  (detect its pixel grid, cut it into parts, animate the parts), do not redraw it from imagination. Check every part survived:
  dark details on a black background (e.g. far-side legs drawn as outlines) are easily lost by background removal - fill them back in.
- **Pixel art at the game's own pixel size.** No smooth vector art, no oversized sprites; light from the upper left; dithered ramps.
- **Everything animated and alive**: idle breathing, gait, telegraphs before attacks, drips, particles, hit flash, death sequence.
- **Educational**: puzzles teach real science (materials, circuits, EEG, filters, echoes). Wrong answers explain why.
- **No rain sound where it does not rain.** Each room gets its own ambient bed.
- **Show, don't send code.** The user previews in the Claude app: after a build, publish the HTML as an Artifact (same file path keeps
  the same URL) and give the link. A file attachment only shows source code.
- **Be serious and thorough**: review everything, run every test, look at screenshots yourself before claiming something looks right.
- Git: develop on the branch the session names; a stop hook asks for commit + push of the rebuilt HTML with its sources. If a commit
  is denied by the permission check, say so plainly and let the user decide; never work around it.

## Two builds - know which one you are in

| Output | Source | Build |
| --- | --- | --- |
| `EvoQuest_Cinematic_Edition_v48 2.html` (old) | `src/` (index.html + css + js/main + js/game) | `npm run build` / `npm run check` |
| `EvoQuest_Cinematic_Edition_v52_3_0.html` (current) | `chapter3-part6/base/..v52_2_0.html` + `chapter3-part6/src/*.js` + `patch/` + `assets/` | `cd chapter3-part6 && node build.js` |

All current work happens in **`chapter3-part6/`**. `build.js` inserts `src/*.js` (filename order) inside the game closure at the
marker `END CHAPTER 2, PART 3`, inlines `@@DATAURI:png:name.png@@` from `assets/`, patches the journal and the audio script
(`patch/journal.js`, `patch/audio.js`), and syntax-checks the result. Never write `</script` in a source file.
Always commit the rebuilt HTML together with its sources.

## Engine facts you will need

- Logical screen 192 x 108, drawn at 5x (960x540). `C2_FLOOR=92`. World coordinates in `ctx` with `camX`. Room tiles are 384x216
  canvases, one per 336 world units (`c5Tile(id,i,seed)`, painted with `Ae(t=>...)`, painter API `t.px/rect/grad/disc/light`).
- Rooms: `C2[id]`, `rooms[id]`, `De[id]` (env tint `{c,l,a,dk}` - a high `a` washes the player out). Part 6 rooms:
  `fol` streets, `dome`, `dark` emergency route, `slab` Containment Chamber, `brain` Growth Chamber, `boss` Acidhorn's arena.
- Extend by wrapping hooks, never by editing the base: `{const _s=c7Step;c7Step=function(){if(room==="x"){...;return;}return _s();};}`
  Hooks: `c7Step c7Use c7Enter c7Back c7Front c7Tint c7Walls c7Guide c7Arrow c5Cut c5Skip c5Tile c3Dev`. Later files wrap earlier ones.
- Helpers: `fill(col,x,y,w,h)`, `glow(x,y,r,"r,g,b",a)`, `text(...)`, `parts.push({x,y,vx,vy,g,life,c,s})`, `shake`, `hitStop`,
  `toast(html,ms)`, `tnCap(text)`, `c2Save(room)`, `updateGuide()`, `p6S()` (saved Part 6 state), `p6Is()`.
- Sound: `$sx(name)` -> `window.SFX.p(name)`; voices live in the separate audio script (`S`, `tone`, `noise`, `arp`, `D`, `ROOMS`,
  `MI` rate limits) - add voices/beds only through `patch/audio.js`. Room bed = `window.__evoRoom()` key, `window.__evoBoss()` adds `:state`.
  `p6Tone/p6Noise` is a tiny local synth for one-offs.
- Cutscene keys must start with `c5`. Dev menu: `C3_DEVBTN` group "CHAPTER 3: THE EVOLVED TRAIL" (`c3_wfol`, `c3_wdome`, `c3_wdark`,
  `c3_wlab`, `c3_wgusher|wsweeper|whyper`, `c3_wvwall`, `c3_wbrain`, `c3_wboss1..3`, `c3_wendcard`, ...).

## Map of chapter3-part6/src

`00-art` toolkit/palettes (`P6C`, `p6Box`, `p6Ell`, `p6Vol`) · `01-core` state, rooms, synth, retry · `02-follow` stealth chase ·
`03-dome`,`03a-dome-art` · `04-dark` echolocation route · `05-items` · `06-lab`,`06a`,`06b` Containment Chamber · `07-bench` workbench,
recipes, TV/tapes · `08-weapons` Gusher/Sweeper/Hypervex · `10-workshop` science crafting, lift, held weapons · `11-brain`,`16-brain-art`
flesh wall, Growth Chamber, EEG · `12-boss` Acidhorn logic · `13-acidhorn-art` old painted boss (fallback) · `13b-arena` arena tiles ·
`14-boss-fx` pose system (`B.pz`), FX, camera, boss bar, banners, intro · `14b-acidhorn-pic` **the picture-based Acidhorn** ·
`15-held` weapon sprites · `17-polish` texture second pass, room life, light shafts, floor reflections, bloom, muzzle flashes, audio routing ·
`99-debug` dev buttons and `window.__evoP6` test hooks.

## Testing (always)

```
cd chapter3-part6 && node build.js
NODE_PATH=/opt/node-tools/node_modules sh tests/run-all.sh      # 15 scripts, each must end "no errors"
```
Tests boot the built file in Playwright Chromium with `window.__evoSkipIntro=1; window.__evoP6Test=1`, then drive it through
`window.__evoP6` (`dev(id)`, `step(n)`, `eval(expr)`, `Z()`, `player()`). `15-fuzz-all-chapters.js` hits all 170 dev entries.
For screenshots: the camera follows only in the render loop, so wait real time (about 1.5 s) after moving the player. For a visual
audit, load a FRESH page per dev entry (overlays carry over otherwise) and build contact sheets. Audio checks need a click first
(autoplay) and the engine context from `SFX._ready()`.

## Publishing a playable preview

`Artifact` publish with `file_path` = the built HTML (icon `game`). Republish the same path to update the same URL. The page's own
download links do nothing inside the viewer; tell the user to use the repo file instead.

See `references/history.md` for the full feature history, the Acidhorn picture pipeline and known open issues.
