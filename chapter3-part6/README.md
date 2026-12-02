# Chapter 3, Part 6: the Evolved trail, the Dome, the dark route and the Containment Chamber

This adds the next part of the story to **EvoQuest Cinematic Edition v52.2.0**. The result is
`../EvoQuest_Cinematic_Edition_v52_3_0.html`, still one self-contained HTML file.

The v52 game is a single file built from a much newer source than `src/` in the repository root (which still builds v48),
so this part lives in its own folder and is **inserted into the v52.2.0 file at build time**:

```
node build.js            # base/…v52_2_0.html + src/*.js + patch/journal.js  ->  ../EvoQuest_Cinematic_Edition_v52_3_0.html
tests/run-all.sh         # headless end-to-end checks (Playwright + Chromium)
```

`build.js` inserts `src/*.js` (filename order) at the end of the game's main script, inside the game closure, exactly where every
earlier chapter part sits, so the code can use the engine's own hooks (`c7Step`, `c7Use`, `c7Back`, `c7Tint`, `c5Cut`, …).
It also syntax-checks the result, so a typo cannot ship as a blank screen. Do not put the text `</script` inside a source file.

## The story, step by step

After "Back to the City" (the old end card is gone) the quest continues:

1. **Follow the Evolved** (`02-follow.js`, room `fol`). A line of Evolved walks west through the burning streets, toward a time
   machine part. Stay behind them without being caught:
   * stand beside a wreck and press **USE** to hide (you vanish; only your eyes peek out);
   * the **last one turns round** now and then (a growl and a "!" first, then a red cone): be hidden or out of range;
   * **watchers on the roofs** sweep the street with red eye-beams: cross between sweeps, or hide;
   * **broken glass** crunches and makes a noise: jump over it; **a gunshot** is the loudest noise of all;
   * if they get far ahead they wait; if you get too close or are seen for about a second you are caught (Retry = last waypoint).
2. **The Dome** (`03-dome.js`, `03a-dome-art.js`, room `dome`). A shattered glass dome held up by steel columns, rings and braces, with the
   burnt city showing through the broken panes. The Evolved scatter into the vents and the big one walks into a wall of flesh that has
   burst through the steel bulkhead, which opens for it and closes. You can't follow. Read the green **EMERGENCY ROUTE** sign and
   **pry the hatch** off with the crowbar: a heartbeat mini-game (pull in the green "relaxed" window after the second beat; 4 bolts).
   The hatch springs shut behind you.
3. **The emergency route** (`04-dark.js`, room `dark`). Total darkness, stairs, gaps and pads, on a tall scrolling room.
   * **SCREAM** (F / K / the SHOOT button): the sound ripples out and the echo draws walls, stairs and gaps for a moment;
   * **TAP** (J / the PUNCH button): tap ahead with the crowbar; **touch pads** in the floor glow when tapped:
     red = armed (stepping on one zaps you), so jump them;
   * a **locker** that only the echo shows holds a VHS tape; at the end, three pads play three notes: tap them from the
     **lowest to the highest** (the carved bars near the door hint at it) to open the door.
4. **The Containment Chamber** (`06-lab.js`, `06a-lab-art.js`, `06b-lab-props.js`, `07-bench.js`, room `slab`). Containment tubes with the Evolved (different body parts), a
   **clean workbench**, supply shelves, a media room with a **TV**, and a test range.
   * Take the Venom Blaster **apart** on the workbench (four steps, in a safe order).
   * Build an **Upgrade Core** at the bench in three guided science steps, with no scavenger hunt: the right **material** for a pressure chamber
     (steel, not glass or rubber), the right part for an injector valve (a copper coil, an electromagnet) and a **catalyst**. Wrong picks explain why.
   * Find optional **VHS tapes** and play them on the TV (tracking sharpens the blurred ones).
   * Choose **one** of three weapons. They are held in **both hands**, drawn at the game's own pixel size.
5. **The new weapons** (`08-weapons.js`, `10-workshop.js`): Venom Gusher (single high-health target: stacking poison, ignores armour), Evo Sweeper
   (explosive crowd control) and Hypervex (piercing marksman shot, headshots). There are no training dummies; a lift in the lab takes you back up.
6. **Blast the flesh wall** (`11-brain.js`): back in the Dome the wall is a target (34 hp). Past it is **The Growth Chamber**: cut a sample from the
   Evolution's brain and use the **EEG** machine in five easy steps (ground clip, electrodes, amplifier gain, 50/60 Hz notch filter, count the waves in
   one second: alpha, 10 Hz). The decoded message is: *TIME CALIBRATOR GUARDED BY ACIDHORN, MUST PROTECT.*
7. **Acidhorn** (`12-boss.js`): a big arena of steel platforms on pillars. Health pools are 50 / 75 / 100 (% of the mutated snake's), phases:
   1. a plain bog rhino that **rams** (3 hearts). If he misses you, he rams a platform's supports and it collapses;
   2. acid eats his hide (ribs and jaw show), more platforms, he **spits acid** and **summons Evolved**;
   3. full form with canisters and tubes: ram combos, acid rain, a stomp shockwave, spit and summons.
   Acidhorn matches the concept picture: he is drawn in parts (torso, head, jaw, tail, four strapped legs, a canister rack) shaded with a height field, so he reads as
   a huge hunched dark purple-grey rhino with a long white curved horn, bone spikes, an open chest with ribs and a skull, glowing green canisters with looping tubes,
   and acid dripping onto slime puddles. The three forms are painted separately. He is animated from his state (gait and hoof dust, paw scrape and crouch before a
   charge, lowered horn at a gallop, drooping head when dazed, rear-up roar, leg-lift stomp, open jaw when spitting, slow collapse when he dies), with a title card,
   phase banners, damage numbers, hit-stop, a trailing health bar, camera framing for both of you, and an arena of his own: a bone-rib cathedral with acid vats.
   Make a **parachute** (a tarp at the far left and cord at the far right, any time) so a collapsing platform does no fall damage. Venom cells restore ammo.
   The part ends with the Time Calibrator and the summary card.

## Where things are

| File | What |
| --- | --- |
| `00-art.js` | the art toolkit (shaded boxes, spheres, limbs, glass, rust, rivets, palettes) and the three weapon sprites |
| `01-core.js` | state (`S.p6` inside the chapter 3 island state, so it is saved with the game), rooms, helpers, tiny Web Audio synth, hiding, retry |
| `02-follow.js` | the stealth street, covers, watchers, glass, cutscenes, the hook into the end of the city part |
| `03-dome.js` | the Dome's logic: the flesh wall, the heartbeat pry mini-game, the descent, cutscenes |
| `03a-dome-art.js` | the Dome's painters: glass-and-steel tiles, bulkhead, hatch, sign, vents, the far view from the streets |
| `04-dark.js` | the dark route: floor profile (`P6_KSEG`), echo renderer, pads, tone lock, falls |
| `05-items.js` | all new items, icons (24x24 pixel art) and info cards |
| `06-lab.js` | the lab's logic: searchable spots (`P6_LSPOT`), guide, arrow, cutscene |
| `06a-lab-art.js` | the wall tiles (chapter 1's `Me` painter + `we` overgrowth), the specimens, the tube parts |
| `06b-lab-props.js` | the bench, blueprint, cart, shelves, desk, TV, lockers... as shaded sprites, and the room drawing |
| `07-bench.js` | the workbench screen, recipes (`P6_REC`), the weapon picker and weapon art, the TV and tapes (`P6_TAPEDATA`) |
| `08-weapons.js` | the three weapons, targets, the test range |
| `08a-range-art.js` | painted sprites for the old range (still used for the ammo rack and banner art) |
| `10-workshop.js` | the educational workshop, the lab without scavenging, the lift, held two-handed weapons |
| `11-brain.js` | the flesh wall as a target, the Growth Chamber, the brain sample, the EEG mini-game |
| `12-boss.js` | Acidhorn: platforms, parachute, three phases and their attacks, minions, hit handling, plumbing |
| `13-acidhorn-art.js` | Acidhorn's painted parts (`p6Vol` height-field shading) in three forms, and the canister rack |
| `13b-arena.js` | Acidhorn's cathedral: bone-rib arches, acid vats with floating Evolved, pipes, alarm lamps, grating floor |
| `14-boss-fx.js` | his pose and animation, effects, damage numbers, camera framing, boss bar, banners, the opening cutscene |
| `15-held.js` | the three weapons as crisp 64x28 sprites with an outline, for holding in both hands |
| `16-brain-art.js` | the painted brain (vat and sample jar) and the EEG machine screen |
| `09-end.js` | the closing cutscene and the end card |
| `99-debug.js` | developer-menu buttons ("CHAPTER 3: THE EVOLVED TRAIL") and the optional test hooks |
| `patch/journal.js` | research notes, achievements and an "Evolved" creature entry for the journal |
| `patch/audio.js` | rain-free ambient beds (`p6_street`, `p6_dome`, `p6_dark`); the lab uses the chapter 1 `lab` bed |

## Notes

* Art: everything new is painted with the game's own pixel painter (`Ae`/`Lt`), dithered colour ramps (`c6Ramp`), noise and light from the
  upper left, into cached sprites (`p6Sprite`), the way the earlier chapters do. Rain only plays where it rains: the streets, dome, dark route
  and lab use their own beds, not `city_ruin` (whose hiss sounds like rain).
* All cutscene keys start with `c5` because the engine routes cutscenes by prefix.
* The new rooms carry the `c7` flag, so every older hook hands over to the new code only in these rooms.
* Stairs in the dark route are real steps (3.6 units); the engine reads the floor height from `rooms.dark.fy`, which is a getter.
* Saves: `c2Save` stores checkpoints (the streets after each waypoint, the Dome, every landing of the dark route, the lab). The old
  end card state (`cend`) resumes straight into the new cutscene.
* Test hooks (`window.__evoP6`) exist only with `#p6test` in the address or `window.__evoP6Test` set before the game loads.
