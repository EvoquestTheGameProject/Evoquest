# EvoQuest Chronos, Chapters 3 to 8 (patched)

`base/EvoQuest_Chronos_Chapter_3.html` is the original single-file build, never edited.
`patch/NN-*.js` are injected, in order, into the game's script just before the
`END CHAPTER 2, PART 3` anchor. They wrap existing functions and never rewrite them.

    node build.js                      # writes EvoQuest_Chronos_Chapter_3.html
    node tests/ch3-new-mechanics.js        # needs Playwright + Chromium; prints "no errors"
    node tests/ch4-8-craft-and-fixes.js    # same

| File | What it adds for the player |
|---|---|
| 10-yard-linemen.js | The plant yard is patrolled by squads of Evolved linemen with lamp sight cones, who walk in step, pause, listen and alert each other. The yard gets masts, arcing transformers, steam vents and squads far in the background. |
| 20-booth-console.js | The guard booth is now cover plus a security console: 3 CCTV cameras and 3 noisemakers (gate horn, transformer floods, loading bay siren) with limited, recharging battery. Lure the squads off your route, then cross. |
| 30-office-drawers.js | Search the security desk's 3 drawers like the car trunk in chapter 2: drag and toss clutter to find the COMPUTER PASSWORD sheet. Tape covers the password: peel carefully, or the paper rips. A ripped sheet can still be read with a pencil rubbing on the notepad found in the middle drawer. |
| 40-evoware-vm.js | The office computer is a small virtual machine: BIOS, an animated red DNA "EvoWare" logo, login, a desktop with windows. Find the harbor map in Files, press PrtSc, open Printer 2100, press PRINT, pick the screenshot and print it. |
| 50-fixes-hud-hide-watch.js | The Grapple Pack no longer floats in the air while you hide. On phones the NOTES/pause buttons no longer cover the hearts and ammo, and the quest panel no longer covers the HUD buttons; toasts sit below them. The "rest in the shelter and watch the crane" cutscene and the shipyard's "watch / count the patrols" steps are gone: opening the shipyard door ends chapter 4. |
| 60-field-craft.js | Field crafting from chapter 4 on. Materials (scrap steel, copper wire, cloth, battery cells, antiseptic) glint in every room. The workbench (CRAFT button or C) builds gadgets part by part, with the science at each step: Buzzer Lure (throw it; Evolved and Seekers go to the noise), Flash Pop (dazzles Evolved in front; Seekers are blind), Field Dressing (+2 health). Gadgets are used with the gadget button or Q. The Electromagnet is a tool: the shipyard access card is now down the yard's storm drain on a steel clip, and you fish it out (steel is pulled; aluminium, copper and plastic are not; switching off lets go). |
| 70-shipyard-art.js | Chapter 5 shipyard rooms come alive: sea drizzle with splashes and puddles, sweeping searchlights, distant gantry cranes with blinking aviation lights, gulls, flood masts with light cones, turning amber beacons, background container stacks, a swinging crane hook, the magnet house's visible field lines (they fade as the stabilizers go off), and strip lights, drips and steam indoors. |
| 80-evolved-moves-dreams.js | Evolved now breathe when idle, jolt with a red "!" when they spot you, pitch forward with a red eye smear when chasing, tremble and pulse when calling others, reel when dazzled, sniff when lured, recoil when hit, kick up dust and cast shadows. The dreams' wake-up rooms are painted (shipyard shelter, lighthouse keeper's room, observatory bunk), dream Seekers creep with their own crouched long-armed gait, and the dreams get light shafts, drifting motes and the fair's strings of lamps. |

Dev entries: `c3_rbooth`, `c3_rdesk`, `c3_rvm`, `c3_rsdrain` (the storm drain with electromagnet parts). The computer password is random each playthrough (5-letter word + 2 digits, stored in the save as `n.pw`; read it in tests with `__evoDW.pw`).
