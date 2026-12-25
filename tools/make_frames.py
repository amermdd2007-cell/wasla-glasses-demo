"""Draws the demo eyeglass frames and writes them to ../frames.

Every frame is modelled in millimetres as signed distance fields, then lit as a
rounded solid, so acetate gets a real bevel and metal gets a real highlight.

For each frame three files come out:
  <id>.webp    the front, transparent where there is no material
  <id>-m.webp  the lens mask (white = lens)
  <id>-t.webp  small picture with the lenses in, for cards
and frames.json with the sizes the mirror needs.
"""
import json
import os
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parent.parent / "frames"
PX = float(os.environ.get("PX", 10))   # pixels per millimetre; PX=4 for a quick draft
PAD = 2.0          # empty millimetres round the frame


# ---------- helpers ----------
def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)


def blur(img, sigma):
    """Gaussian blur through the FFT; edges mirrored."""
    if sigma <= 0:
        return img
    r = int(max(1, round(sigma * 3)))
    pad = np.pad(img, r, mode="edge")
    h, w = pad.shape
    fy = np.fft.fftfreq(h)[:, None]
    fx = np.fft.rfftfreq(w)[None]
    g = np.exp(-2 * (np.pi * sigma) ** 2 * (fx * fx + fy * fy))
    return np.fft.irfft2(np.fft.rfft2(pad) * g, s=(h, w))[r:-r, r:-r].astype(np.float32)


def noise(shape, cell, rng):
    h, w = shape
    gh, gw = int(h / cell) + 3, int(w / cell) + 3
    g = rng.random((gh, gw)).astype(np.float32)
    im = Image.fromarray((g * 255).astype(np.uint8))
    big = im.resize((int(gw * cell), int(gh * cell)), Image.BICUBIC)
    return np.asarray(big, dtype=np.float32)[:h, :w] / 255.0


def hexrgb(s):
    s = s.lstrip("#")
    return np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)], dtype=np.float32) / 255


# ---------- lens outlines, unit box, x outward, y up ----------
SHAPES = {
    "wayfarer": [(-.96, .55), (-.80, .90), (-.3, .97), (.35, 1), (.86, .98), (1, .66), (.93, .05), (.76, -.6), (.42, -.95), (-.1, -1), (-.56, -.86), (-.84, -.42), (-.95, .1)],
    "cat": [(-.93, .30), (-.80, .64), (-.35, .78), (.25, .88), (.78, 1.04), (1.04, .94), (1.0, .42), (.84, -.18), (.50, -.74), (.02, -.98), (-.46, -.90), (-.80, -.52), (-.94, -.1)],
    "aviator": [(-.90, .50), (-.76, .86), (-.30, .98), (.30, 1), (.82, .84), (1, .36), (.90, -.22), (.58, -.76), (.16, -1), (-.26, -.90), (-.62, -.50), (-.84, 0)],
    "brow": [(-.97, .45), (-.82, .86), (-.3, .97), (.35, 1), (.86, .92), (1, .5), (.95, -.05), (.72, -.66), (.28, -.97), (-.2, -.99), (-.62, -.78), (-.90, -.25)],
    "butterfly": [(-.92, .35), (-.78, .76), (-.3, .90), (.3, .98), (.84, 1), (1.02, .72), (.98, .1), (.78, -.55), (.36, -.94), (-.12, -1), (-.56, -.84), (-.84, -.35)],
}
HEX = [(-.52, 1), (.55, 1), (1, .12), (.62, -1), (-.58, -1), (-1, .08)]


def smooth_closed(d, sig):
    seg = np.hypot(*(np.roll(d, -1, 0) - d).T)
    step = seg.mean()
    r = max(1, int(sig * 3 / step))
    k = np.exp(-0.5 * (np.arange(-r, r + 1) * step / sig) ** 2)
    k /= k.sum()
    return np.stack([np.convolve(np.concatenate([d[-r:, i], d[:, i], d[:r, i]]), k, mode="valid") for i in (0, 1)], 1)


def even(q, m):
    """Resample a closed line to m evenly spaced points."""
    q = np.vstack([q, q[:1]])
    s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(q, axis=0).T))])
    u = np.linspace(0, s[-1], m, endpoint=False)
    return np.stack([np.interp(u, s, q[:, i]) for i in (0, 1)], 1)


def catmull(p, per=60):
    """Closed centripetal Catmull-Rom spline."""
    out = []
    n = len(p)
    for i in range(n):
        p0, p1, p2, p3 = (p[(i + j - 1) % n] for j in range(4))
        t0 = 0.0
        t1 = t0 + np.linalg.norm(p1 - p0) ** .5
        t2 = t1 + np.linalg.norm(p2 - p1) ** .5
        t3 = t2 + np.linalg.norm(p3 - p2) ** .5
        t = np.linspace(t1, t2, per, endpoint=False)[:, None]
        a1 = (t1 - t) / (t1 - t0) * p0 + (t - t0) / (t1 - t0) * p1
        a2 = (t2 - t) / (t2 - t1) * p1 + (t - t1) / (t2 - t1) * p2
        a3 = (t3 - t) / (t3 - t2) * p2 + (t - t2) / (t3 - t2) * p3
        b1 = (t2 - t) / (t2 - t0) * a1 + (t - t0) / (t2 - t0) * a2
        b2 = (t3 - t) / (t3 - t1) * a2 + (t - t1) / (t3 - t1) * a3
        out.append((t2 - t) / (t2 - t1) * b1 + (t - t1) / (t2 - t1) * b2)
    return np.vstack(out)


def outline(kind, a, b, n=150):
    """Closed lens outline in mm, centred on 0, a wide and b tall."""
    t = np.linspace(0, 2 * np.pi, 720, endpoint=False)
    c, s = np.cos(t), np.sin(t)

    def sup(e, taper=0.0):
        x, y = np.sign(c) * np.abs(c) ** (2 / e), np.sign(s) * np.abs(s) ** (2 / e)
        return np.stack([x * (1 + taper * y), y], 1)

    if kind == "round":
        d = np.stack([c, s], 1)
    elif kind == "oval":
        d = sup(2.35)
    elif kind == "rect":
        d = sup(4.4, .035)
    elif kind == "square":
        d = sup(3.9, .05)
    elif kind == "panto":
        d = sup(2.25, .085)
    elif kind == "hex":
        d = even(np.array(HEX), 720)
    else:
        d = catmull(np.array(SHAPES[kind], dtype=np.float64))
    d = d * [a / 2, b / 2]
    d = smooth_closed(even(d, 720), 2.1 if kind == "hex" else .9)
    d -= (d.max(0) + d.min(0)) / 2
    d *= [a / np.ptp(d[:, 0]), b / np.ptp(d[:, 1])]
    return even(d, n)


def sd_poly(px, py, poly):
    """Signed distance to a closed polygon, negative inside."""
    best = np.full(px.shape, 1e9, dtype=np.float32)
    inside = np.zeros(px.shape, dtype=bool)
    a = poly
    b = np.roll(poly, -1, 0)
    for (ax, ay), (bx, by) in zip(a, b):
        ex, ey = bx - ax, by - ay
        wx, wy = px - ax, py - ay
        t = np.clip((wx * ex + wy * ey) / (ex * ex + ey * ey + 1e-9), 0, 1)
        dx, dy = wx - ex * t, wy - ey * t
        np.minimum(best, dx * dx + dy * dy, out=best)
        c = ((ay <= py) & (by > py)) | ((by <= py) & (ay > py))
        if c.any():
            cx = ax + (py - ay) / (ey if abs(ey) > 1e-9 else 1e-9) * ex
            inside ^= c & (px < cx)
    d = np.sqrt(best)
    return np.where(inside, -d, d)


def sd_curve(px, py, pts):
    best = np.full(px.shape, 1e9, dtype=np.float32)
    for (ax, ay), (bx, by) in zip(pts[:-1], pts[1:]):
        ex, ey = bx - ax, by - ay
        wx, wy = px - ax, py - ay
        t = np.clip((wx * ex + wy * ey) / (ex * ex + ey * ey + 1e-9), 0, 1)
        np.minimum(best, (wx - ex * t) ** 2 + (wy - ey * t) ** 2, out=best)
    return np.sqrt(best)


def bez(p0, p1, p2, n=26):
    t = np.linspace(0, 1, n)[:, None]
    p0, p1, p2 = map(np.array, (p0, p1, p2))
    return (1 - t) ** 2 * p0 + 2 * t * (1 - t) * p1 + t ** 2 * p2


# ---------- materials ----------
def acetate(spec, shape, X, Y, rng):
    kind = spec["mat"]
    h, w = shape
    if kind == "tortoise":
        n = .55 * noise(shape, 74, rng) + .3 * noise(shape, 34, rng) + .15 * noise(shape, 14, rng)
        n = (n - n.min()) / np.ptp(n)
        lo, mid, hi = hexrgb("#1d0f08"), hexrgb("#6b3410"), hexrgb("#c47a2c")
        m1 = smoothstep(.40, .54, n)[..., None]
        m2 = smoothstep(.58, .80, n)[..., None]
        return lo * (1 - m1) + (mid * (1 - m2) + hi * m2) * m1, np.ones(shape, np.float32)
    base = hexrgb(spec["color"])
    n = noise(shape, 90, rng)[..., None]
    col = base * (0.94 + .12 * n)
    if kind == "crystal":
        return col, np.full(shape, .46, np.float32)
    return col, np.ones(shape, np.float32)


def light_acetate(base, nx, ny, nz, edge, gloss):
    """Soft studio light: a big box above, a thin strip low, a dark floor."""
    diff = .50 + .50 * np.clip(.30 * -nx + .74 * ny + .60 * nz, 0, 1)
    rx, ry = 2 * nz * nx, 2 * nz * ny
    box = smoothstep(.42, .60, ry) * (1 - smoothstep(.86, .99, ry)) * (.55 + .45 * smoothstep(-.9, .5, -rx))
    strip = smoothstep(-.92, -.80, ry) * (1 - smoothstep(-.72, -.58, ry))
    fres = (1 - nz) ** 3
    c = base * diff[..., None]
    c = c + (gloss * (.62 * box + .16 * strip) + .16 * fres)[..., None]
    return c * (1 - .28 * edge)[..., None]


def light_metal(base, nx, ny, nz):
    ry = 2 * nz * ny
    rx = 2 * nz * nx
    env = .34 + .50 * smoothstep(-.2, .75, ry) - .22 * smoothstep(.0, -.55, ry)
    hot = np.exp(-((ry - .55) / .17) ** 2) + .45 * np.exp(-((ry + .68) / .14) ** 2)
    env = env + .16 * np.exp(-((rx + .5) / .3) ** 2)
    c = base * (env * 1.25)[..., None] + (hot * .62)[..., None] * (.45 + .55 * base)
    return c


# ---------- one frame ----------
def build(spec):
    W, a, b, dbl = spec["w"], spec["a"], spec["b"], spec["dbl"]
    kind, build_kind = spec["lens"], spec["build"]
    cx = dbl / 2 + a / 2
    top = b / 2 + 6
    H = b + 14
    w_px = int((W + 2 * PAD) * PX)
    h_px = int(H * PX)
    xs = (np.arange(w_px) + .5) / PX - (W + 2 * PAD) / 2
    ys = top + 1 - (np.arange(h_px) + .5) / PX
    half = w_px // 2
    X, Y = np.meshgrid(xs[w_px - half:], ys)
    X, Y = X.astype(np.float32), Y.astype(np.float32)

    poly = outline(kind, a, b)
    poly = poly + [cx, 0]
    lens = sd_poly(X, Y, poly)

    hy = spec.get("hy", .52) * b / 2          # hinge height
    rim = spec["rim"]
    parts_metal = None

    if build_kind == "acetate":
        up = smoothstep(-.7, .95, Y / (b / 2))
        out = smoothstep(cx - a * .1, cx + a * .5, X)
        t = rim * (.82 + .62 * up + .34 * up * out)
        body = lens - t
        # end piece, reaching to the hinge
        ex0, ex1 = cx + a / 2 - 3, W / 2
        eh = spec.get("eh", 5.4)
        ey = hy + .6 * smoothstep(ex0, ex1, X)
        qx = np.abs(X - (ex0 + ex1) / 2) - (ex1 - ex0) / 2 + 1.6
        qy = np.abs(Y - ey) - eh / 2 + 1.6
        end = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - 1.6
        body = smin(body, end, 3.2)
        # saddle bridge
        by = spec.get("by", .42) * b / 2
        bt = spec.get("bt", 5.2)
        arch = 2.0 * (1 - (X / (dbl / 2 + 2)) ** 2)
        br = np.maximum(np.abs(Y - by - arch) - bt / 2, X - (dbl / 2 + 1.5))
        body = smin(body, br, 3.4)
        solid = np.maximum(body, -(lens - .15))
        bevel = spec.get("bevel", 1.5)
    elif build_kind in ("metal", "brow"):
        wire = np.abs(lens - rim / 2) - rim / 2
        by = spec.get("by", .40) * b / 2
        edge = np.interp(by, *zip(*sorted((p[1], p[0]) for p in poly if p[0] < cx)))
        th = spec.get("bt", 1.7)
        c1 = bez((0, by + 3.0), (dbl * .28, by + 3.0), (edge - .2, by - .6))
        br = sd_curve(X, Y, c1) - th / 2
        solid = smin(wire, br, .7)
        if spec.get("double"):
            ty = b / 2 * .93
            e2 = np.interp(ty * .97, *zip(*sorted((p[1], p[0]) for p in poly if p[0] < cx)))
            c2 = bez((0, ty + .7), (dbl * .4, ty + .7), (e2 + 2.5, ty + .1))
            solid = smin(solid, sd_curve(X, Y, c2) - .8, .6)
        oedge = np.interp(hy, *zip(*sorted((p[1], p[0]) for p in poly if p[0] > cx)))
        c3 = bez((oedge + .2, hy), ((oedge + W / 2) / 2, hy + 1.2), (W / 2 - 1.2, hy + .6))
        solid = smin(solid, sd_curve(X, Y, c3) - 1.15, .8)
        bevel = max(rim / 2, .85)
        if build_kind == "brow":
            up = smoothstep(.06, .34, Y / (b / 2))
            out = smoothstep(cx, cx + a * .5, X)
            t = 1.0 + (4.0 + 1.6 * out) * smoothstep(.1, .9, Y / (b / 2))
            cap = np.maximum(lens - t, (.16 * b / 2 - Y) * .9)
            ex0, ex1 = cx + a / 2 - 4, W / 2
            qx = np.abs(X - (ex0 + ex1) / 2) - (ex1 - ex0) / 2 + 1.6
            qy = np.abs(Y - hy - .8) - 2.9 + 1.6
            end = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - 1.6
            cap = smin(cap, end, 2.6)
            parts_metal = solid
            solid = np.maximum(cap, -(lens - .15))
            bevel = 1.5
    else:  # rimless
        by = .34 * b / 2
        edge = np.interp(by, *zip(*sorted((p[1], p[0]) for p in poly if p[0] < cx)))
        br = sd_curve(X, Y, bez((0, by + 2.4), (dbl * .3, by + 2.4), (edge + 2.6, by - .4))) - .85
        oedge = np.interp(hy, *zip(*sorted((p[1], p[0]) for p in poly if p[0] > cx)))
        en = sd_curve(X, Y, bez((oedge - 2.8, hy - .2), ((oedge + W / 2) / 2, hy + 1), (W / 2 - 1, hy + .5))) - 1.0
        s1 = np.hypot(X - edge - 2.6, Y - by + .4) - 1.5
        s2 = np.hypot(X - oedge + 2.8, Y - hy + .2) - 1.5
        solid = np.minimum(np.minimum(br, en), np.minimum(s1, s2))
        bevel = .9

    # nose pads on metal builds
    pads = None
    if build_kind != "acetate":
        px0, py0 = dbl / 2 - 1.4, -.12 * b
        ang = .30
        rx = (X - px0) * np.cos(ang) + (Y - py0) * np.sin(ang)
        ry = -(X - px0) * np.sin(ang) + (Y - py0) * np.cos(ang)
        pads = (np.hypot(rx / 2.1, ry / 4.6) - 1) * 2.1
        arm = sd_curve(X, Y, bez((px0, py0 + 1.5), (px0 - .6, py0 + 5.5), (dbl / 2 + .3, py0 + 6.5))) - .45

    def full(h, sign=1):
        rest = w_px - half
        f = np.empty((h_px, w_px), np.float32)
        f[:, rest:] = h
        f[:, :half] = sign * h[:, ::-1]
        return f

    rng = np.random.default_rng(spec.get("seed", 7))
    shape = (h_px, w_px)
    aa = .5 / PX

    def shade(sd, bev, material):
        sd = full(sd)
        inside = np.clip(-sd / bev, 0, 1)
        height = np.sqrt(np.clip(1 - (1 - inside) ** 2, 0, 1)) * bev
        height = blur(height, .16 * PX * min(1, bev))
        gy, gx = np.gradient(height, 1 / PX)
        nx, ny = -gx, gy
        nz = 1 / np.sqrt(1 + nx * nx + ny * ny)
        nx, ny = nx * nz, ny * nz
        alpha = np.clip(.5 - sd / (2 * aa), 0, 1)
        edge = 1 - np.clip(-sd / .5, 0, 1)
        if material == "metal":
            return light_metal(hexrgb(spec["metal"]), nx, ny, nz), alpha
        base, op = acetate(spec, shape, X, Y, rng)
        c = light_acetate(base, nx, ny, nz, edge, spec.get("gloss", 1.0))
        if spec["mat"] == "crystal":
            op = np.clip(op + .42 * (1 - nz) + .35 * edge, 0, .92)
        return c, alpha * op

    rgb = np.zeros(shape + (3,), np.float32)
    al = np.zeros(shape, np.float32)

    def over(c, a_):
        nonlocal rgb, al
        c = np.clip(c, 0, 1)
        oa = a_ + al * (1 - a_)
        rgb = np.where(oa[..., None] > 1e-4,
                       (c * a_[..., None] + rgb * (al * (1 - a_))[..., None]) / np.maximum(oa, 1e-4)[..., None], c)
        al = oa

    if build_kind == "rimless":
        ring = np.clip(1 - np.abs(full(lens) + .3) / .42, 0, 1)
        over(np.ones(shape + (3,), np.float32) * hexrgb("#6f8f8c"), ring * .62)
    if pads is not None:
        f = full(pads)
        pa = np.clip(.5 - f / (2 * aa), 0, 1)
        rimp = np.clip(1 + f / .9, 0, 1)
        over(np.ones(shape + (3,), np.float32) * (.86 + .1 * rimp)[..., None], pa * (.26 + .34 * rimp))
        c, a_ = shade(arm, .45, "metal")
        over(c, a_)
    if parts_metal is not None:
        c, a_ = shade(parts_metal, max(rim / 2, .85), "metal")
        over(c, a_)
    c, a_ = shade(solid, bevel, "acetate" if build_kind in ("acetate", "brow") else "metal")
    over(c, a_)

    # rivets
    if spec.get("rivet"):
        rx0 = W / 2 - 4.6
        r = np.hypot((X - rx0) / 1.7, (Y - hy - .7) / .85) - 1
        c, a_ = shade(r * .85, .5, "metal")
        over(c, a_)

    mask = np.clip(.5 - full(lens) / (2 * aa), 0, 1)

    # temple colour: what the end piece looks like
    ex = int((W + PAD - 3) * PX)
    ey = int((top + 1 - hy - .5) * PX)
    patch = rgb[max(0, ey - 14):ey + 14, ex - 24:ex]
    pw = al[max(0, ey - 14):ey + 14, ex - 24:ex]
    tc = (patch * pw[..., None]).sum((0, 1)) / max(pw.sum(), 1e-3)
    if build_kind == "acetate" or build_kind == "brow":
        tc = hexrgb("#4a2712") if spec["mat"] == "tortoise" else hexrgb(spec["color"])
    else:
        tc = hexrgb(spec["metal"]) * .82

    meta = dict(
        id=spec["id"], w=W, imgW=w_px / PX, imgH=h_px / PX,
        pivotY=float(top + 1),          # mm from the top of the picture to the lens centre line
        hingeY=float(hy + .5), lensH=b,
        temple="#%02x%02x%02x" % tuple(int(v * 255) for v in np.clip(tc, 0, 1)),
        templeH=5.0 if build_kind == "acetate" else (4.0 if build_kind == "brow" else 1.7),
        templeA=.62 if spec.get("mat") == "crystal" else 1.0,
        tint=spec["tint"],
    )
    return rgb, al, mask, meta


def lens_layer(mask, tint, h):
    top, bot = hexrgb(tint["top"]), hexrgb(tint["bottom"])
    v = np.linspace(0, 1, h)[:, None]
    ys = np.where(mask.max(1) > .1)[0]
    v = np.clip((np.arange(h) - ys[0]) / max(1, ys[-1] - ys[0]), 0, 1)[:, None]
    col = top * (1 - v[..., None]) + bot * v[..., None]
    a = tint["aTop"] * (1 - v) + tint["aBottom"] * v
    return np.broadcast_to(col, mask.shape + (3,)), a * mask


def save(rgb, al, mask, meta):
    fid = meta["id"]
    h, w = al.shape
    im = np.dstack([np.clip(rgb, 0, 1), np.clip(al, 0, 1)])
    Image.fromarray((im * 255 + .5).astype(np.uint8), "RGBA").save(OUT / f"{fid}.webp", quality=90, alpha_quality=95, method=4)
    m = Image.fromarray((mask * 255).astype(np.uint8), "L").resize((w // 2, h // 2), Image.LANCZOS)
    m.save(OUT / f"{fid}-m.webp", quality=88, method=4)
    # card picture: lens under frame, with a soft diagonal glare
    lc, la = lens_layer(mask, meta["tint"], h)
    X, Y = np.meshgrid(np.linspace(0, 1, w), np.linspace(0, 1, h))
    u = (X * 2 % 1) + Y * .30
    gl = (smoothstep(.30, .36, u) * (1 - smoothstep(.52, .60, u)) * .16 + smoothstep(.64, .67, u) * (1 - smoothstep(.70, .74, u)) * .12) * mask
    lc = lc * (1 - gl[..., None]) + gl[..., None]
    la = la + gl * (1 - la)
    oa = al + la * (1 - al)
    c = (rgb * al[..., None] + lc * (la * (1 - al))[..., None]) / np.maximum(oa, 1e-4)[..., None]
    t = Image.fromarray((np.dstack([np.clip(c, 0, 1), oa]) * 255 + .5).astype(np.uint8), "RGBA")
    t.resize((720, round(h * 720 / w)), Image.LANCZOS).save(OUT / f"{fid}-t.webp", quality=88, method=4)


CLEAR = dict(top="#eaf4f3", bottom="#eaf4f3", aTop=.10, aBottom=.06)
G15 = dict(top="#1d2a22", bottom="#33453a", aTop=.90, aBottom=.80)
BROWN = dict(top="#3a2112", bottom="#7b4a25", aTop=.90, aBottom=.72)
FADE = dict(top="#17181b", bottom="#6b6a70", aTop=.93, aBottom=.42)
BLUE = dict(top="#16222e", bottom="#33495c", aTop=.90, aBottom=.78)
SMOKE = dict(top="#1c1e1c", bottom="#3b3f39", aTop=.92, aBottom=.80)

SPECS = [
    dict(id="w101", lens="wayfarer", build="acetate", mat="solid", color="#141416", metal="#c9ccd0", rivet=True, w=141, a=49, b=39, dbl=19, rim=2.9, hy=.66, tint=CLEAR),
    dict(id="w102", lens="panto", build="acetate", mat="tortoise", metal="#c8a25a", rivet=True, w=138, a=47, b=42, dbl=21, rim=2.5, hy=.46, by=.34, bt=5, tint=CLEAR, seed=12),
    dict(id="w103", lens="round", build="metal", metal="#d3a550", w=134, a=48, b=46, dbl=21, rim=1.5, hy=.30, by=.30, tint=CLEAR),
    dict(id="w104", lens="rect", build="metal", metal="#6d747b", w=140, a=54, b=34, dbl=18, rim=1.8, hy=.50, by=.42, tint=CLEAR),
    dict(id="w105", lens="square", build="acetate", mat="crystal", color="#cfdcda", metal="#d5d8da", rivet=True, w=144, a=52, b=43, dbl=18, rim=3.0, hy=.62, tint=CLEAR),
    dict(id="w106", lens="cat", build="acetate", mat="solid", color="#5d1424", metal="#d3a550", w=140, a=51, b=38, dbl=18, rim=2.5, hy=.84, by=.30, bt=4.6, eh=4.6, tint=CLEAR),
    dict(id="w107", lens="brow", build="brow", mat="solid", color="#1a1717", metal="#cfa14e", rivet=True, w=141, a=50, b=41, dbl=20, rim=1.4, hy=.62, by=.36, tint=CLEAR),
    dict(id="w108", lens="hex", build="metal", metal="#d49a82", w=137, a=51, b=45, dbl=19, rim=1.5, hy=.28, by=.32, tint=CLEAR),
    dict(id="w109", lens="oval", build="rimless", metal="#c3c8cd", w=137, a=52, b=36, dbl=18, rim=0, hy=.24, tint=dict(top="#d5e8e6", bottom="#d5e8e6", aTop=.20, aBottom=.14)),
    dict(id="w110", lens="oval", build="acetate", mat="solid", color="#1d3152", metal="#c9ccd0", w=134, a=48, b=35, dbl=19, rim=2.4, hy=.34, by=.26, bt=4.6, eh=4.8, tint=CLEAR),
    dict(id="w111", lens="rect", build="acetate", mat="solid", color="#2f4034", gloss=.42, metal="#c9ccd0", w=144, a=54, b=36, dbl=18, rim=2.8, hy=.58, tint=CLEAR),
    dict(id="s201", lens="aviator", build="metal", metal="#d3a550", double=True, w=142, a=58, b=50, dbl=14, rim=1.4, hy=.62, by=.44, tint=G15),
    dict(id="s202", lens="wayfarer", build="acetate", mat="tortoise", metal="#d3a550", rivet=True, w=145, a=51, b=41, dbl=18, rim=3.1, hy=.66, tint=BROWN, seed=31),
    dict(id="s203", lens="butterfly", build="acetate", mat="solid", color="#141314", metal="#d3a550", w=149, a=58, b=51, dbl=15, rim=2.7, hy=.60, by=.40, tint=FADE),
    dict(id="s204", lens="round", build="metal", metal="#3a3d41", w=137, a=50, b=48, dbl=20, rim=1.7, hy=.30, by=.30, tint=BLUE),
    dict(id="s205", lens="square", build="acetate", mat="solid", color="#4c5132", metal="#c9ccd0", rivet=True, w=147, a=54, b=45, dbl=17, rim=3.2, hy=.62, tint=SMOKE),
]


def job(s):
    rgb, al, mask, meta = build(s)
    save(rgb, al, mask, meta)
    return meta


def main():
    OUT.mkdir(exist_ok=True)
    only = set(sys.argv[1:])
    f = OUT / "frames.json"
    metas = json.loads(f.read_text("utf8")) if only and f.exists() else {}
    todo = [s for s in SPECS if not only or s["id"] in only]
    with ProcessPoolExecutor(max_workers=min(5, len(todo))) as ex:
        for meta in ex.map(job, todo):
            metas[meta["id"]] = meta
            print(meta["id"], end=" ", flush=True)
    f.write_text(json.dumps(metas, indent=1), "utf8")


if __name__ == "__main__":
    main()
