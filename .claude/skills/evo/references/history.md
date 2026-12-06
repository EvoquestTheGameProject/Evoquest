# EvoQuest history and detail

## Timeline (from the repo and the chats)
1. v48 base game: DNA zoom intro, lab home screen with holographic PLAY NOW, character creator (gender), rainy lab, crumpled-paper
   cutscenes, stairwell, workbench (Venom Blaster, storage room), horned mutant viper/snake boss drawn from the user's reference art
   (vines, relit, animated per attack, hatchlings), pose-based player animation, touch controls, menu music "Curiosity Drive" with iOS
   unlock, procedural SFX, save transfer across addresses/updates (save codes, "Download Game + Progress"), single-file build from `src/`.
2. v52.2.0 (built elsewhere; kept as `chapter3-part6/base/`): Chapters 1-3 parts 1-5 (radio, fire chase, old forest, beach dream,
   river/dam bridge, water filter, port, ship deck/helm/motor room, Ridge Tower island, satellites, hidden lab, city harbor).
3. v52.3.0 Chapter 3 Part 6 (this work): stealth follow of the Evolved -> the Dome (glass + steel, flesh wall, heartbeat hatch pry) ->
   dark emergency route (scream echolocation, crowbar taps, armed pads, tone door low->high) -> The Containment Chamber (renamed from
   the second chamber; disassembly, science crafting of the Upgrade Core, VHS tapes on a TV, pick one weapon held two-handed) ->
   blast the flesh wall -> Growth Chamber (brain sample, 5-step EEG, message TIME CALIBRATOR GUARDED BY ACIDHORN) ->
   Acidhorn (3 phases 50/75/100 % of the snake's HP; rams platforms' supports, spit, summons, acid rain, stomp; parachute from
   tarp + cord; venom cells) -> Time Calibrator, end card.
4. Polish passes: Acidhorn redrawn three times, finally from the user's picture; arena textures; room life; light; SFX/beds; bug fixes.

## Acidhorn from the picture (14b-acidhorn-pic.js)
- Source picture 1254x1254 on black, 8 px blocks -> `assets/acidhorn.png` 157x157 RGBA (one art pixel per block).
- Background removed by flood fill from the border; enclosed holes filled with dark hide colour; the two far-side legs
  (outlined on black, polygons in native coords x87-108 and x48-63, y100-142) filled with dark armour + rim light.
- Runtime cut by polygons into head, tendril, body, ground slime and four legs (`P6PIC_LEGS` with seam rows and pivots; legs copy a
  9-row band of body above the seam so they swing without gaps). Per phase tint: 1 = bog/mud, 2 = acid awake, 3 = picture exact.
- Driven by the existing pose `B.pz` {rot,sink,hd,jaw,tail,sx,sy,shk,lg[4],lift[4],lsy,bob,glow,chest}; drips, canister bubbles,
  acid flowing along tubes, drool, hit flash, rim light, stun stars, death fade. Scale 0.6; falls back to `p6ZDrawRhino` old art.

## Sound added (patch/audio.js)
Voices: p6step p6roar p6charge p6spit p6slam p6stun p6hit p6pop p6die p6phase p6splash p6gusher p6sweeper p6hyper.
Beds: p6_street p6_dome p6_dark, p6_boss (+ :ph1/:ph2/:ph3 angrier each phase), p6_brain (heartbeat). Lab uses chapter 1 `lab`.

## Visual polish (17-polish.js)
Tile second pass (AO, slime/rust runs, cracks, hazard stripes, acid puddles + reflections, glass glints, veins), room motes
(spores, dust, embers), sparks in the Dome, flickering lab tubes, heartbeat vignette in the Growth Chamber, ripples + splash sound
in the arena, phase-3 acid embers, light shafts, 8-band wet-floor reflections and bloom (`P6_POST` per room), muzzle flashes, acid
spray on boss hits.

## Bugs fixed recently
Far legs cut out of Acidhorn; platforms drawn over the boss; boss bar overlapping Bag/Notes/Pause and the quest panel (now bottom
centre); arena/Growth Chamber haze washing out the player; brain/boss rooms using the Dome's sound bed.

## Known open issues
- "TAKE THE TARP" interaction label runs off the left edge (engine label code).
- The Archive and Voyage Home cutscenes open with ~4 s of black (probably intended).
- Many dev jumps only make sense from the right scene (by design).
