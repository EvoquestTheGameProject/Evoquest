# EvoQuest update playbook (for any AI or developer)

Read this whole file before changing anything. It is written so an AI with no memory of earlier sessions can work safely.
Companion docs: `README.md` (what each part is), `../.claude/skills/evo/` (short skill version and history).

---------------------------------------------------------------------------------------------------------------------
## 0. The five rules that matter most

1. **Work in `chapter3-part6/`.** That is where the current game is built. Do not touch `base/` (the frozen v52.2.0 game)
   and do not edit the built HTML by hand: it is regenerated from source every time.
2. **Always rebuild, then test, then look.** `node build.js`, then `sh tests/run-all.sh`, then screenshots of what you changed.
   A passing test does not prove something looks right.
3. **Wrap, don't rewrite.** New behaviour is added by wrapping an existing engine hook (section 4). Editing the base engine
   code is not allowed; overriding a function from a later file is the normal way.
4. **Commit the rebuilt HTML together with its sources**, and only when the user asks (or the session's standing instruction says to).
5. **Show the user the result, not code.** After a build, publish the HTML as a playable Artifact and give the link.
   A file attachment only shows source code to the user.

---------------------------------------------------------------------------------------------------------------------
## 1. What EvoQuest is

- A cinematic pixel-art adventure with science lessons built in (materials, circuits, EEG, filters, echoes, pressure).
- It ships as **one self-contained HTML file**. It must work offline, from `file://`, and inside artifact viewers.
  So: no external fonts, scripts or images at runtime; everything is painted by code or inlined as base64.
- Canvas 192 x 108 logical pixels, drawn at 5x (960 x 540). Pixel art only: `imageSmoothingEnabled = false` everywhere.
- Story, chapter 3 part 6 ("the Evolved trail"): follow the Evolved through the burning streets (stealth), reach the Dome,
  pry the hatch, go through the dark emergency route (echolocation), search the Containment Chamber (build an Upgrade Core,
  pick a weapon), blast the flesh wall, decode the EEG in the Growth Chamber, and beat Acidhorn in his cathedral arena.

---------------------------------------------------------------------------------------------------------------------
## 2. Repository map

```
Evoquest/
  README.md                         the v48 game (src/) and a pointer to v52.3
  EvoQuest_Cinematic_Edition_v48 2.html    older build (built from src/)
  EvoQuest_Cinematic_Edition_v52_3_0.html  CURRENT game, built by chapter3-part6/build.js
  src/ ... build.js ... tools/check.js     the v48 source tree (npm run build). Not the current game.
  .claude/skills/evo/               the Evo skill (short version + history)
  chapter3-part6/
    README.md                       the story, step by step, and the file table
    PLAYBOOK.md                     this file
    base/EvoQuest_Cinematic_Edition_v52_2_0.html   frozen base game (do not edit)
    build.js                        the assembler
    src/*.js                        Part 6 code, inserted in filename order
    patch/journal.js                research notes, achievements, creature entry (text inserted into the journal script)
    patch/audio.js                  ambient beds and sound voices (inserted into the audio script)
    assets/                         binary files inlined as base64 (acidhorn.png, acidhorn.png.orig is a backup - never ship it)
    tests/                          Playwright end-to-end scripts + run.js helper + run-all.sh
```

### Source files in `chapter3-part6/src` (in build order)

| File | Purpose |
| --- | --- |
| `00-art.js` | art toolkit: palettes (`P6C`), shaded boxes (`p6Box`), spheres (`p6Ell`), limbs, rivets, rust |
| `01-core.js` | state `P6` and saved state `p6S()` (inside the chapter-3 island state), room definitions (`p6Rooms`), synth (`p6Tone`, `p6Noise`), hiding, retry |
| `02-follow.js` | the stealth street `fol`: covers, watchers' red beams, glass, the last one turning round |
| `03-dome.js`, `03a-dome-art.js` | the Dome `dome`: flesh wall, heartbeat hatch pry, descent; painted glass and steel |
| `04-dark.js` | the dark emergency route `dark`: scream echo, crowbar taps, pads, tone door, falls |
| `05-items.js` | new items, 24x24 icons, info cards |
| `06-lab.js`, `06a-lab-art.js`, `06b-lab-props.js` | the Containment Chamber `slab`: spots, tiles, props, TV, lockers |
| `07-bench.js` | the workbench screen, recipes (`P6_REC`), tapes (`P6_TAPEDATA`), weapon picker |
| `08-weapons.js` | Venom Gusher, Evo Sweeper, Hypervex: firing, targets, test range |
| `08a-range-art.js` | old range sprites (ammo rack, banner) |
| `10-workshop.js` | educational science crafting, lift, two-handed held weapons (`p6HeldDraw`) |
| `11-brain.js`, `16-brain-art.js` | the flesh wall target, the Growth Chamber `brain`, the EEG mini-game |
| `12-boss.js` | Acidhorn logic: phases, attacks, platforms, parachute, minions, hits, plumbing |
| `13-acidhorn-art.js` | the old painted boss (fallback only) |
| `13b-arena.js` | the cathedral arena tiles (`p6PaintArena`) |
| `14-boss-fx.js` | boss pose system (`p6ZTarget`, `p6ZPoseStep`), FX (`p6ZFxStep`), draw order (`p6ZBack`, `p6ZFront`, `p6ZTint`), camera, boss bar, banners, opening cutscene (`p6CutBoss`) |
| `14b-acidhorn-pic.js` | THE picture-based Acidhorn (`p6picKit`, `P6PIC_LEGS`, `P6PIC_DRIPS`); overrides `p6ZDrawRhino` |
| `15-held.js` | the three weapons as 64x28 held sprites |
| `17-polish.js` | second texture pass, room life motes, light shafts, floor reflections and bloom (`P6_POST`), muzzle flashes, audio routing |
| `99-debug.js` | developer menu buttons (`C3_DEVBTN`), jump function `c3Dev`, test hooks `window.__evoP6` |

Build order matters: later files wrap earlier ones (for example `14b` overrides `p6ZDrawRhino` from `14`, and `17` wraps `c7Front` and `c7Tint`).
Keep new code in a NEW numbered file, or in the file that owns the feature. Choose the number so it sorts after what it overrides.

---------------------------------------------------------------------------------------------------------------------
## 3. The build

```
cd chapter3-part6
node build.js                     # writes ../EvoQuest_Cinematic_Edition_v52_3_0.html and prints its size (about 2.7 MB)
node build.js --out /tmp/x.html   # build somewhere else (scratch only)
```

What the build does, in order:
1. Reads `base/…v52_2_0.html`.
2. Concatenates `src/*.js` (sorted by file name), replacing `@@DATAURI:png:name.png@@` with a `data:image/png;base64,` URI from `assets/`.
3. Refuses if the source contains `</script` (it would break the page).
4. Inserts the code at the marker `END CHAPTER 2, PART 3` (must occur exactly once).
5. Inserts the journal additions (`patch/journal.js`) at three anchors, and the audio beds/voices (`patch/audio.js`) before `ROOMS.city_ruin=`, and the "the Evolved" see-line. Each anchor must match exactly once or the build fails.
6. Syntax-checks the game script and the journal script with `vm.Script`. A typo fails here instead of as a blank screen.

If the build says "insertion marker not found" or "journal anchor not found", the base file or an anchor string was changed. Do not work around it by editing the base; find the anchor.

---------------------------------------------------------------------------------------------------------------------
## 4. How to add or change code safely

### 4.1 Hooks already in the engine
The engine calls these functions by name; Part 6 replaces them with wrappers that delegate to the old one for other rooms:

| Hook | Called when |
| --- | --- |
| `c7Step()` | every frame, the room's logic |
| `c7Use(e)` | the player presses USE on an interaction `e` (`e.id` like `"c5_xxx"`) |
| `c7Enter(t)` | entering a room |
| `c7Back()` / `c7Front()` | drawing behind / in front of the actors |
| `c7Tint()` | drawing the room lighting overlay |
| `c7Walls()` | clamping the player to the room |
| `c7Guide()` / `c7Arrow()` | the quest panel text / the direction arrow |
| `c7Pre()`, `c7End()`, `c7Arrow()` | misc. routing (see `02-follow.js`) |
| `c5Cut()` / `c5Skip()` / `c5Tile(id,i,seed)` / `c5Esc()` / `c5CloseAll()` | cutscenes, skipping, room tile painter |
| `c3Dev(a)` | developer menu jumps (`c3_w…` ids) |
| `ammo`, `hp`, `invuln`, `hurtFlash`, `shake`, `hitStop`, `parts` | engine globals you can read/set |

### 4.2 The wrapper pattern (use exactly this)
```js
{const _s=c7Step; c7Step=function(){
  if(room==="boss"){ /* our code */ return; }
  return _s();
};}
```
- Always keep the `{ const _x = …; … }` block so the old function is captured once.
- Always call the old function for rooms that are not yours.
- For wrappers that must not break the game, wrap your draw code in `try{…}catch(e){}` (see `17-polish.js`).

### 4.3 Adding a new room
1. `p6Rooms()` in `01-core.js`: add `mk(id, name, width, height, seeds, env)`. Give it `p6:1` (done by `mk`).
2. Add it to `p6Is()` checks (automatic through `p6:1`).
3. Add `__evoRoom` routing if it needs its own ambient bed (see `01-core.js`, `11-brain.js`, `17-polish.js`).
4. Add tile painting via `c5Tile` (the `id` must be the room id).
5. Add `c7Enter`, `c7Step`, `c7Front`, `c7Back`, `c7Tint`, `c7Walls`, `c7Guide`, `c7Arrow` wrappers.
6. Add a developer-menu entry in `99-debug.js` (`C3_DEVBTN` group "CHAPTER 3: THE EVOLVED TRAIL") and a case in `c3Dev` (`c3_w…`).
7. Make every saved checkpoint with `c2Save(room)`, and make sure `p6Respawn()` handles the room.
8. Add a test script in `tests/` that reaches the room through `c3_w…` and asserts it draws without errors.

### 4.4 Interactions (USE targets)
Interactions are listed in `rooms[id].ints` as `{id:"c5_name", x, r, label}`, or through `c5Pick(fn)` in a step. `c5Pick` returns the nearest
interaction within radius `r` and its label. Check `c3TaskStep()` and `C3.task` before starting one: tasks block other input.

### 4.5 Cutscenes
- Cutscene keys must start with `c5` (the engine routes by prefix): e.g. `c5p6dome`.
- Start with `c3CutStart(key)`, end with `c3CutEnd()`. Captions: `tnCap(text)`. Use `C3.cut` to check whether one is playing.
- Freeze the game while a cutscene runs: check `C3.cut` before reacting to input.

### 4.6 Saves
- Part 6 state is `p6S()` (`S.p6` inside the chapter-3 island state). Add a new field to `p6Fresh()` in `01-core.js`
  so new saves get it; old saves must still load: read new fields with a default (`S.foo||0`).
- Checkpoints: `c2Save(room)`. Retry goes to the last checkpoint (`c5Retry` wrapper in `01-core.js`).
- Test with `tests/11-save-resume.js` after any state change.

### 4.7 Engine helpers you can use
| Helper | Use |
| --- | --- |
| `fill(col, x, y, w, h)` | filled rectangle in world units |
| `glow(x, y, r, "r,g,b", a)` | soft radial glow (use `lighter` composite for light) |
| `text(str, x, y, col, font)` | small text in the game font |
| `parts.push({x,y,vx,vy,g,life,c,s})` | particle (`g` = gravity, `s` = size) |
| `addFx({k:"ring",x,y,r0,r1,c,life})` / `addFx({k:"flash",…})` | ring and flash effects |
| `p6ZRing(x,y,r,col,life,w)` | boss-style ring |
| `shake = Math.max(shake, n)` | screen shake |
| `hitStop = Math.max(hitStop, n)` | freeze frames |
| `toast(html, ms)` | banner-style message in the room |
| `tnCap(text)` | cutscene caption |
| `updateGuide()` / `p6Q(html)` | quest panel |
| `camX` | camera x in world units (view is `camX .. camX+192`) |
| `C2_FLOOR` | floor y (92) |
| `Math.random()` | fine to use; determinism is not required by tests (tests use tolerant checks) |

---------------------------------------------------------------------------------------------------------------------
## 5. Art

### 5.1 Rules
- **Reference pictures are law.** When the user gives a reference image of a character or boss, the sprite must be taken
  from that image (detect its pixel grid, convert to the native resolution, cut into parts). Do not redraw from memory.
  Check that every part survived: dark outlines on a black background are often lost by background removal (this happened to
  Acidhorn's far legs). Compare a colour-boosted crop of the native sprite against the source.
- **Pixel size.** Sprites are drawn at native pixel size times the room scale. Do not add smooth gradients or anti-aliasing.
- **Light from the upper left** on everything. Use `c6Ramp` (dithered palettes) and noise `It(x,y,seed)` so neighbouring tiles line up.
- **Tiles are painted once** and cached (`C5.tiles[k]`). Painting per frame is too slow; cache sprites and blit them.
- **Tile seams:** tiles are 384 wide with a 336 step. Paint using world-space x (`O+x`) for noise so neighbours match.

### 5.2 Painting API (inside `c5Tile` painters)
`t.px(x,y,[r,g,b],alpha)`, `t.rect(x,y,w,h,col,alpha)`, `t.grad(y0,y1,[colors])`, `t.disc(x,y,r,col)`, `t.light(x,y,r,"#hex",a)`,
plus helpers `p6Box`, `p6Rivet`, `p6Ell`, `p6Limb`, `p6Vol`. `Ae(t=>…)` renders the painter into an offscreen canvas.

### 5.3 Second-pass texture (`17-polish.js`)
`p6PolArena`, `p6PolDome`, `p6PolLab`, `p6PolBrain` run once per tile after the painter (wrapped around `c5Tile`). Add detail there
rather than in the first painter when it should not change the base look.

### 5.4 Acidhorn (`14b-acidhorn-pic.js`)
- Source picture 1254 x 1254 on black, 8-pixel blocks -> `assets/acidhorn.png` 157 x 157 RGBA.
- Background removed by flood fill; enclosed holes filled with dark hide colour; far legs refilled (polygons at native x 87-108, 48-63; y 100-142).
- Parts cut by polygons: head `P6PIC_HEAD`, tendril `P6PIC_TEND`, legs `P6PIC_LEGS` (each leg copies a 9-row band of body above its seam).
- Phase tint in `p6picTint`: 1 = bog, 2 = acid awake, 3 = picture exact.
- Pose from `B.pz` (see `14-boss-fx.js`). Drips `P6PIC_DRIPS`, canisters `P6PIC_CANS`.
- To change his look: edit the PNG (keep a backup in `assets/`, do NOT ship `.orig`), then re-check the far legs and the phase tints.

### 5.5 Textures for a new room
1. Paint base tile with the room painter (`c5Tile`).
2. Add a second-pass function in `17-polish.js` (or a new file) that adds cracks, stains, reflections, lights.
3. Add environment tint `De[id]` with low `a` (`a` washes out the player when high; `a` 0.05-0.2 is safe).
4. Check the player in the screenshot is still crisp.

---------------------------------------------------------------------------------------------------------------------
## 6. Animation

- **Pose system** for Acidhorn: `p6ZTarget(B)` returns target values for the current state (`idle`, `charge`, `stun`, `tele`, `spit`, `summon`,
  `rain`, `stomp`, `trans`, `dead`, `intro`). `p6ZPoseStep(B)` eases the pose toward them each frame. Add a new state by adding a branch
  to `p6ZTarget` and a state entry in `p6ZFxStep`.
- **Per-frame effects** live in `p6ZFxStep` (state entry events, gait dust, steam, drips, phase-change rings, death sequence).
- **Room life** (ambient motion) lives in `17-polish.js` `p6VFront`: `p6VMotes` (floating particles), flickers, heartbeat, ripples.
- **Keep animations time-based by frame counter** (`P6Z.t`, `P6V.t`), not wall clock, so pausing works.

---------------------------------------------------------------------------------------------------------------------
## 7. Sound

- `$sx(name, a1, a2)` plays a named voice (rate-limited per name by `MI` in the audio script).
- Voices (`S` object in the engine audio script) are functions `(c, …) => …` using `tone`, `noise`, `arp`.
  Part 6 adds: `p6step p6roar p6charge p6spit p6slam p6stun p6hit p6pop p6die p6phase p6splash p6gusher p6sweeper p6hyper` (in `patch/audio.js`).
- **Add voices and beds only in `patch/audio.js`.** That file is inserted into the audio script. Voices go into `Object.assign(S, {…})`
  and rate limits into `Object.assign(MI, {…})`.
- **Ambient beds:** `ROOMS.<key>=(a)=>{…}` where `a.noise`, `a.osc`, `a.ev(minSec, maxSec, voice)` build a loop. The key is what
  `window.__evoRoom()` returns. Boss states use `ROOMS["p6_boss:ph2"]` style keys (`window.__evoBoss()` adds `:state`).
- Rain must not play where it does not rain (streets, dome, dark route and lab have their own beds).
- A voice that throws is caught by `p()`; check with `tests/16-polish-audio.js` (it calls every voice and asserts no throw).
- Browsers block audio until the user clicks: tests click first.

---------------------------------------------------------------------------------------------------------------------
## 8. Lighting and post-processing (`17-polish.js`)

- `c7Tint` runs over the room each frame. `p6Post()` (wrapping `c7Tint`) adds the floor reflection (8 bands, mirrored, rippling)
  and bloom (a 64x36 copy multiplied by itself, added back with `lighter`). Strength per room in `P6_POST`.
- `p6VShafts()` (wrapping `c7Front`) draws light shafts per room.
- Environment tint `De[id]` is set by the room's painter or `c10Env`. Keep `a` low (see 5.5).
- The arena vignette is in `p6ZTint`. Keep the boss bar at the bottom centre (`y=96`) so it does not cover the top-left HUD buttons.

---------------------------------------------------------------------------------------------------------------------
## 9. The developer menu and test hooks

- `window.__evoP6` (only when `window.__evoP6Test` is set before load, or `#p6test` is in the address):
  `dev(id)` jump, `step(n)` run n frames, `eval(expr)` run code in the game closure, `Z()` boss, `B` boss, `player()`, `room`, `S()` saved state, `P6` hide state, `tgs()` targets, `bench()`.
- Dev entries (the ones used by tests and screenshots): `c3_wfol`, `c3_wfol2`, `c3_wdome`, `c3_wdome2`, `c3_wdark`, `c3_wdark2`,
  `c3_wlab`, `c3_wlab2`, `c3_wgusher`, `c3_wsweeper`, `c3_whyper`, `c3_wvwall`, `c3_wbrain`, `c3_wboss1`, `c3_wboss2`, `c3_wboss3`, `c3_wendcard`.
  The whole menu has 170 entries (`15-fuzz-all-chapters.js` visits all of them).
- Adding a dev entry: add `["c3_wname","LABEL"]` to the `C3_DEVBTN` group in `99-debug.js`, and an `if(a==="c3_wname"){…}` branch in `c3Dev` that sets state and calls `c7DevGo(room, x)`.

---------------------------------------------------------------------------------------------------------------------
## 10. Testing (mandatory before reporting success)

```
cd chapter3-part6
node build.js
NODE_PATH=/opt/node-tools/node_modules sh tests/run-all.sh
```
- Runs 15 scripts (`01`–`05`, `07`–`16`; there is no `06`). Each prints "no errors" at its end, or throws.
- `run.js` boots the built file with `__evoSkipIntro=1` and `__evoP6Test=1`, and gives you `(page, E)` where `E(fn, arg)` runs code in the page.
- `10-fuzz.js` and `15-fuzz-all-chapters.js` press random input in every dev entry; "bad 0" is required.

### 10.1 Visual audit (do it for every visual change)
1. Write a small script that, for each dev entry you touched, opens a FRESH page (overlays carry over otherwise), jumps, steps, waits ~1.5 s real time, screenshots.
2. Build contact sheets with PIL (labelled thumbnails) and READ them yourself.
3. Look for: overlapping UI, boss hidden behind platforms, labels off-screen, washed-out player, text clipped, black frames.
4. Re-check at full size any spot you changed.

### 10.2 Audio check
Call each new voice through `SFX._S` after `SFX._ready()` (click first). Check beds through `SFX._ROOMS`. Listening is not possible here; say so in the report.

### 10.3 Preview for the user
Publish the built HTML as an Artifact (icon `game`). It is private until the owner shares it. Say that the page's own download link does not work in the viewer.

---------------------------------------------------------------------------------------------------------------------
## 11. Git and delivery

- Branch: `claude/venom-blaster-upgrade-phti0m` on `EvoquestTheGameProject/Evoquest`. Push with `git push -u origin <branch>`.
- Commit: source changes + the rebuilt `EvoQuest_Cinematic_Edition_v52_3_0.html` + tests, one logical change per commit.
- Commit messages: say what changed for the player, in plain words. Add the session trailers the environment gives you.
- Never force-push. If a push is rejected, `git fetch` and merge, then push again.
- Never commit `assets/acidhorn.png.orig` or scratch files. Check `git status` before committing.
- Only create a pull request if the user asks.
- If a commit or push is denied by a permission check, stop and tell the user; do not try another route.

---------------------------------------------------------------------------------------------------------------------
## 12. Working checklist for any change

1. Read the user's request twice. Note which room, which feature, and whether a reference picture is involved.
2. Find the code: section 2 table, then `grep -n` in `chapter3-part6/src`.
3. Pick the file. Edit with a wrapper if overriding engine behaviour (4.2).
4. If you add state, add it to `p6Fresh()` and read it with defaults.
5. If you add sound, edit `patch/audio.js`. If you add art, check the reference picture first (5.1).
6. `node build.js`. Fix any anchor or syntax error at once.
7. Run `tests/run-all.sh`. All 15 must print "no errors".
8. Screenshot every room and state you touched, fresh page each. Look at them.
9. Check the player is still visible and crisp. Check the HUD does not overlap the boss bar or quest panel.
10. Publish the Artifact preview and give the user the link.
11. Commit and push only if asked (or the standing instruction says so). Report exactly what was and was not pushed.
12. Report to the user: what changed (plain words), what you checked and how, what you could NOT check (audio, real device, timing feel), and what is still open.

---------------------------------------------------------------------------------------------------------------------
## 13. Known open issues (as of this playbook)

- "TAKE THE TARP" label at the far left of the arena runs off the screen (shared label code).
- Acidhorn's far-leg pair was refilled by hand; a new picture would need the same fix.
- Some dev jumps only make sense from the right scene (by design, but confusing).
- The Archive and Voyage Home cutscenes start with about 4 s of black (probably intended).
- The v48 `src/` tree is a separate older build; do not mix its code into the current game.

---------------------------------------------------------------------------------------------------------------------
## 14. Glossary

- **Evolved**: the mutated humans/creatures the player follows and later fights.
- **Acidhorn**: the boss rhino guardian of the Time Calibrator.
- **Dome**: the glass-and-steel hall with the flesh wall.
- **Containment Chamber** (room `slab`): the lab with tubes, bench, TV. Earlier called "the second chamber".
- **Growth Chamber** (room `brain`): the brain sample and EEG machine.
- **Upgrade Core**: crafted item for the weapon upgrade.
- **Venom cells**: pickups that restore ammo.
- **p6**: prefix for chapter-3 part-6 code and state.
- **c3 / c5 / c7**: prefixes of earlier chapter systems (cutscenes use `c5`, room hooks `c7`, dev entries `c3_`).
