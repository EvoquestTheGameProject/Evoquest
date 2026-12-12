"""Draws the Chronos chapter 5 chase sprites (normal patrol, Elite Patrol, flesh ball, pop) at 2x world resolution
and writes ../../patch/98-elite-sprites.js (base64 PNG data, no external files). Run: python3 gen.py"""
import base64, io, json, os, sys
from hd import *
import elite_parts as EP

def patrol2(cv, ox, gy, pose="idle", t=0):
    """normal patrol: the player's build (about 64 px at 2x = 32 world px), black armour, one red visor"""
    bob = 1 if pose in ("walkA", "walkB") else 0
    leg = {"idle": ((-8, 7), (9, -6)), "walkA": ((-34, -14), (30, 8)), "walkB": ((30, 8), (-34, -14)), "bite": ((-30, -12), (42, 20)), "hurt": ((-10, 12), (14, -10))}[pose]
    arm = {"idle": ((10, 4), (-8, -3)), "walkA": ((34, 20), (-30, -14)), "walkB": ((-30, -14), (34, 20)), "bite": ((96, 100), (82, 88)), "hurt": ((-60, -40), (70, 52))}[pose]
    lean = {"idle": 0, "walkA": 2, "walkB": 2, "bite": 8, "hurt": -4}[pose]
    hip = (ox, gy - 26 - bob); ch = (ox + lean, gy - 39 - bob); sh = (ox + lean, gy - 44 - bob); hd = (ox + lean + (3 if pose == "bite" else 1), gy - 54 - bob)
    def lg(a, back):
        r = [c * (0.6 if back else 1) for c in BODY]
        k = polar(hip, a[0], 12.5); an = polar(k, a[1], 12.5); an = (an[0], min(an[1], gy - 2))
        shade_cap(cv, hip, k, 4.8, 3.6, r); shade_cap(cv, k, an, 3.6, 2.4, r)
        shade_ell(cv, k[0] + 1, k[1], 2.8, 2.8, [c * (0.6 if back else 1) for c in BODY[2:]] + [BODY[5]], amb=0.3)
        toe = (an[0] + 6, gy - 1); shade_cap(cv, an, toe, 2.4, 2.0, r)
    def ar(a, back):
        s2 = (sh[0] + (-4 if back else 4), sh[1] + (2 if back else 0)); r = [c * (0.62 if back else 1) for c in BODY]
        el = polar(s2, a[0], 11); wr = polar(el, a[1], 11)
        shade_cap(cv, s2, el, 3.0, 2.4, r); shade_cap(cv, el, wr, 2.4, 1.8, r)
        shade_ell(cv, el[0], el[1], 2.8, 2.8, [c * (0.62 if back else 1) for c in BODY[2:]] + [BODY[5]], amb=0.3)
        line(cv, (s2[0] + 1, s2[1]), (el[0] + 1, el[1]), FLESH[2], 1)
        shade_ell(cv, wr[0], wr[1], 2.2, 2.6, r, amb=0.3)
        for off in (-28, 0, 28):
            tip = polar(wr, a[1] + off, 5); shade_cap(cv, wr, tip, 0.9, 0.7, r, grain=0.0, edge=False); cv.put(int(tip[0]), int(tip[1]), STEEL[5])
    ar(arm[1], True); lg(leg[0], True)
    shade_ell(cv, ox, hip[1] + 1, 7.4, 5.2, BODY, amb=0.2)
    shade_cap(cv, (ox, hip[1] - 1), (ox + lean * 0.7, gy - 34 - bob), 5.4, 6.6, BODY)
    shade_ell(cv, ch[0], ch[1], 10, 11, BODY, amb=0.22, pw=2.2)
    for k in range(4):
        y = ch[1] - 6 + k * 3.8; w = int(8.6 - abs(k - 1.5) * 1.2)
        for i in range(-w, w):
            cv.put(int(ch[0] + i), int(y), BODY[0]); cv.put(int(ch[0] + i), int(y + 1), BODY[4] if i < 2 else BODY[3])
    shade_rect(cv, ch[0] - 3, ch[1] - 6, 6, 9, BODY); line(cv, (ch[0], ch[1] - 6), (ch[0], ch[1] + 3), FLESH[3], 1)
    bloom(cv, ch[0], ch[1] - 2, 5, C(255, 50, 60), 0.3)
    lg(leg[1], False)
    for sgn, back in ((-1, True), (1, False)):
        px = sh[0] + sgn * 8.2; py = sh[1] + 1
        shade_ell(cv, px, py, 5.2, 4.6, [c * (0.7 if back else 1) for c in BODY], amb=0.25, pw=2.2)
        shade_rect(cv, px - 2, py - 6, 4, 3, GOLD)
    for off in (-3, 0, 3): line(cv, (sh[0] + off, sh[1] - 2), (hd[0] + off * 0.6, hd[1] + 6), FLESH[2] if off else STEEL[2], 1)
    shade_ell(cv, hd[0] + 1, hd[1] + 5, 4.6, 3.6, [c * 0.9 for c in BODY], amb=0.2)
    shade_ell(cv, hd[0], hd[1], 6.6, 8.2, BODY, amb=0.2, pw=2.5)
    shade_rect(cv, hd[0] - 7, hd[1] - 4, 15, 2, BODY)
    cv.rect(hd[0] - 5, hd[1] - 2, 12, 4, INK)
    vc = [C(150, 10, 24), C(220, 24, 44), C(255, 60, 70), C(255, 130, 120), C(255, 200, 190)]
    for i in range(11):
        u = abs(i - 5) / 5.0
        cv.put(int(hd[0] - 4 + i), int(hd[1] - 1), vc[min(4, int(3 - u * 2.5) + 1)]); cv.put(int(hd[0] - 4 + i), int(hd[1]), vc[min(4, int(4 - u * 3))]); cv.put(int(hd[0] - 4 + i), int(hd[1] + 1), vc[min(4, int(2 - u * 2) + 1)])
    bloom(cv, hd[0] + 1, hd[1], 13, vc[2], 0.8)
    for i in range(2): line(cv, (hd[0] + 4 + i, hd[1] + 4), (hd[0] + 4 + i, hd[1] + 6), BODY[0], 1)
    if pose == "bite":  # jaw plates hinge open, a red glow inside
        cv.rect(hd[0] - 1, hd[1] + 5, 6, 3, INK); line(cv, (hd[0], hd[1] + 6), (hd[0] + 4, hd[1] + 6), FLESH[4], 1)
    ar(arm[0], False)

def cell(w, h):
    return Cv(w, h)

def save(cv, name, out):
    im = cv.img(); buf = io.BytesIO(); im.save(buf, "PNG", optimize=True)
    out[name] = {"w": im.width, "h": im.height, "d": "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode()}
    return im

def elite_hurt(cv, ox, gy, t=0):
    EP.elite(cv, ox, gy, "stalk", t)

def flesh_ball(cv, cx, cy, r, ph, seed=3):
    rg = random.Random(seed)
    # veins creeping out over the surrounding containers (drawn first, under the ball)
    for i in range(14):
        a = i / 14.0 * 6.283 + rg.uniform(-0.2, 0.2); L = rg.uniform(r * 1.6, r * 3.0)
        end = (cx + math.cos(a) * L * 1.25, cy + math.sin(a) * L * 0.8)
        EP.vein(cv, (cx + math.cos(a) * r * 0.7, cy + math.sin(a) * r * 0.7), end, seed=i + seed, bend=2.6, w=1)
        for j in range(2):
            m = (cx + math.cos(a) * L * (0.45 + 0.2 * j), cy + math.sin(a) * L * (0.45 + 0.2 * j) * 0.7)
            b2 = (m[0] + rg.uniform(-14, 14), m[1] + rg.uniform(-12, 12)); EP.vein(cv, m, b2, seed=i * 3 + j, bend=1.6, w=1)
    # lumpy mass: overlapping shaded ellipsoids
    for k in range(9):
        a = k / 9.0 * 6.283; rr = r * 0.46
        shade_ell(cv, cx + math.cos(a) * rr * 0.9, cy + math.sin(a) * rr * 0.9, r * 0.5, r * 0.5, FLESH, amb=0.22, grain=0.14)
    shade_ell(cv, cx, cy, r * 0.95, r * 0.95, FLESH, amb=0.2, grain=0.15, pw=2.0)
    for i in range(9):  # surface veins and pustules
        a = rg.uniform(0, 6.283); d = rg.uniform(0.2, 0.8) * r
        EP.vein(cv, (cx, cy), (cx + math.cos(a) * d, cy + math.sin(a) * d), col=FLESH[4], seed=i + 9, bend=2.0)
    for i in range(7):
        a = rg.uniform(0, 6.283); d = rg.uniform(0.15, 0.75) * r
        shade_ell(cv, cx + math.cos(a) * d, cy + math.sin(a) * d, 3.2, 3.2, [FLESH[1], FLESH[2], FLESH[3], FLESH[4], FLESH[5], C(255, 214, 200)], amb=0.25, grain=0.1)
    # the hot core showing through, pulsing with ph
    k = 0.5 + 0.5 * math.sin(ph)
    shade_ell(cv, cx + 1, cy + 1, r * (0.28 + 0.06 * k), r * (0.28 + 0.06 * k), [FLESH[3], FLESH[4], FLESH[5], C(255, 214, 170), C(255, 240, 210), C(255, 255, 255)], amb=0.5, edge=False)
    bloom(cv, cx, cy, r * (1.3 + 0.25 * k), C(255, 90, 80), 0.9)

def main():
    out = {}
    # normal patrol (cells 64 x 84, feet at y=78, centre x=30)
    for p in ("idle", "walkA", "walkB", "bite", "hurt"):
        cv = cell(64, 84); patrol2(cv, 28, 78, p); save(cv, "pa_" + p, out)
    # elite (cells 128 x 176, feet at y=166, centre x=58)
    for p in ("stalk", "runA", "runB", "throw"):
        cv = cell(128, 176); EP.elite(cv, 58, 166, p, 0); save(cv, "el_" + p, out)
    for i in range(2):
        cv = cell(128, 176); EP.elite(cv, 58, 166, "vuln", i * 9); save(cv, "el_vuln" + str(i), out)
    cv = cell(128, 176); EP.elite(cv, 58, 166, "stalk", 0); save(cv, "el_hurt", out)
    # flesh ball with its veins (two pulse frames), 220 x 150
    for i in range(2):
        cv = cell(220, 150); flesh_ball(cv, 110, 78, 34, i * 3.14, seed=3); save(cv, "ball" + str(i), out)
    # the pop (fireball, flesh and metal chunks, veins), 160 x 140
    cv = cell(160, 140); EP.smoke_pop(cv, 80, 72); save(cv, "pop", out)
    meta = {"pa": {"w": 64, "h": 84, "ox": 28, "gy": 78}, "el": {"w": 128, "h": 176, "ox": 58, "gy": 166}, "ball": {"w": 220, "h": 150, "ox": 110, "gy": 78}, "pop": {"w": 160, "h": 140, "ox": 80, "gy": 72}}
    js = "/* GENERATED by tools/sprites/gen.py: do not edit. Chronos chapter 5 chase sprites, 2x world resolution, face right. */\nwindow.__EL_SPR = " + json.dumps({"meta": meta, "img": {k: v["d"] for k, v in out.items()}}, separators=(",", ":")) + ";\n"
    dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "patch", "98-elite-sprites.js")
    open(dst, "w").write(js); print("wrote", dst, len(js) // 1024, "KB", len(out), "images")
    # contact sheet for review
    sheet = Image.new("RGBA", (1500, 560), (40, 52, 80, 255)); x = 0
    for k in ("pa_idle", "pa_walkA", "pa_walkB", "pa_bite", "pa_hurt"):
        im = Image.open(io.BytesIO(base64.b64decode(out[k]["d"].split(",")[1]))); sheet.alpha_composite(im, (x, 4)); x += 70
    x = 0
    for k in ("el_stalk", "el_runA", "el_runB", "el_throw", "el_vuln0", "el_vuln1"):
        im = Image.open(io.BytesIO(base64.b64decode(out[k]["d"].split(",")[1]))); sheet.alpha_composite(im, (x, 100)); x += 132
    for k, dx in (("ball0", 800), ("ball1", 800 + 224), ("pop", 800 + 448)):
        im = Image.open(io.BytesIO(base64.b64decode(out[k]["d"].split(",")[1]))); sheet.alpha_composite(im, (dx % 1300, 290 if dx > 800 else 100))
    if len(sys.argv) > 1: sheet.resize((sheet.width * 2, sheet.height * 2), Image.NEAREST).convert("RGB").save(sys.argv[1])

if __name__ == "__main__":
    main()
