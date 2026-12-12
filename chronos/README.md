# EvoQuest Chronos, Chapter 3: The Power Core (patched)

`base/EvoQuest_Chronos_Chapter_3.html` is the original single-file build, never edited.
`patch/NN-*.js` are injected, in order, into the game's script just before the
`END CHAPTER 2, PART 3` anchor. They wrap existing functions and never rewrite them.

    node build.js                      # writes EvoQuest_Chronos_Chapter_3.html
    node tests/ch3-new-mechanics.js    # needs Playwright + Chromium; prints "no errors"

| File | What it adds for the player |
|---|---|
| 10-yard-linemen.js | The plant yard is patrolled by squads of Evolved linemen with lamp sight cones, who walk in step, pause, listen and alert each other. The yard gets masts, arcing transformers, steam vents and squads far in the background. |
| 20-booth-console.js | The guard booth is now cover plus a security console: 3 CCTV cameras and 3 noisemakers (gate horn, transformer floods, loading bay siren) with limited, recharging battery. Lure the squads off your route, then cross. |
| 30-office-drawers.js | Search the security desk's 3 drawers like the car trunk in chapter 2: drag and toss clutter to find the COMPUTER PASSWORD sheet. Tape covers the password: peel carefully, or the paper rips. A ripped sheet can still be read with a pencil rubbing on the notepad found in the middle drawer. |
| 40-evoware-vm.js | The office computer is a small virtual machine: BIOS, an animated red DNA "EvoWare" logo, login, a desktop with windows. Find the harbor map in Files, press PrtSc, open Printer 2100, press PRINT, pick the screenshot and print it. |

Dev entries: `c3_rbooth`, `c3_rdesk`, `c3_rvm`. The computer password is random each playthrough (5-letter word + 2 digits, stored in the save as `n.pw`; read it in tests with `__evoDW.pw`).
