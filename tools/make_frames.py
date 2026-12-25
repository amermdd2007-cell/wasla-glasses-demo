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


# ---------- lens outlines: corners in a unit box, x outward, y up ----------
# Straight edges between the corners, then rounded by `soft` millimetres, which
# is what keeps the shapes clean and geometric.
CORNERS = {
    "square": [(-.93, 1), (0, 1.03), (1, .98), (1, .1), (.88, -1), (0, -1.03), (-.80, -1), (-.98, 0)],
    "dframe": [(-.98, .96), (0, 1.02), (1, 1), (1.0, .25), (.78, -.80), (.30, -1.03), (-.36, -1.03), (-.80, -.72), (-.95, .1)],
    "slim": [(-1, .94), (0, 1.02), (1, 1), (1, 0), (.90, -1), (0, -1.03), (-.84, -1), (-1, 0)],
    "octo": [(-.58, .97), (0, 1.02), (.60, 1), (1, .52), (1.0, -.22), (.56, -.96), (0, -1.03), (-.50, -.98), (-.95, -.36), (-1, .44)],
    "navigator": [(-.92, .94), (0, 1.02), (1, 1), (1.02, .30), (.80, -.62), (.34, -1.02), (-.20, -1), (-.62, -.62), (-.90, .2)],
    "cat": [(-.95, .52), (-.40, .80), (.40, .98), (1.10, 1.12), (1.04, .34), (.78, -.62), (.30, -1), (-.34, -1), (-.80, -.62), (-.98, 0)],
    "big": [(-.94, .84), (0, 1.0), (1.02, 1.02), (1.03, .30), (.84, -.66), (.36, -1), (-.28, -1.02), (-.74, -.70), (-.96, .1)],
}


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


def outline(kind, a, b, soft=5.0, n=170):
    """Closed lens outline in mm, centred on 0, a wide and b tall."""
    t = np.linspace(0, 2 * np.pi, 720, endpoint=False)
    c, s = np.cos(t), np.sin(t)
    if kind in CORNERS:
        d = even(np.array(CORNERS[kind], dtype=np.float64), 720)
    else:
        e, taper = {"round": (2.0, 0), "oval": (2.3, .02), "panto": (2.3, .09)}[kind]
        x, y = np.sign(c) * np.abs(c) ** (2 / e), np.sign(s) * np.abs(s) ** (2 / e)
        d = np.stack([x * (1 + taper * y), y], 1)
    d = d * [a / 2, b / 2]
    d = smooth_closed(even(d, 720), soft if kind in CORNERS else .9)
    d -= (d.max(0) + d.min(0)) / 2
    d *= [a / np.ptp(d[:, 0]), b / np.ptp(d[:, 1])]
    return even(d, n)


def shield_outline(w, b, notch, soft=4.5, n=300):
    """One lens across both eyes, with room for the nose."""
    h = w / 2
    right = [(0, b / 2), (h * .6, b / 2 * 1.0), (h, b / 2 * .84), (h * .99, -b * .02), (h * .86, -b * .34), (h * .62, -b * .49), (h * .36, -b * .48), (notch * 1.25, -b * .27), (notch * .6, -b * .02), (0, b * .04)]
    d = np.array(right + [(-x, y) for x, y in right[1:-1][::-1]], dtype=np.float64)
    d = smooth_closed(even(d, 1400), soft)
    d -= [0, (d[:, 1].max() + d[:, 1].min()) / 2]
    d *= [w / np.ptp(d[:, 0]), b / np.ptp(d[:, 1])]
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
def acetate(spec, shape, V, rng):
    """Colour and opacity of the sheet. V runs 0 at the top edge to 1 at the bottom."""
    kind = spec["mat"]
    if kind == "havana":
        n = .5 * noise(shape, 95, rng) + .32 * noise(shape, 42, rng) + .18 * noise(shape, 16, rng)
        n = (n - n.min()) / np.ptp(n)
        lo, mid, hi = (hexrgb(c) for c in spec["tones"])
        m1 = smoothstep(.34, .50, n)[..., None]
        m2 = smoothstep(.52, .74, n)[..., None]
        return lo * (1 - m1) + (mid * (1 - m2) + hi * m2) * m1, np.full(shape, spec.get("op", 1.0), np.float32)
    top = hexrgb(spec["color"])
    low = hexrgb(spec.get("color2", spec["color"]))
    g = smoothstep(*spec.get("fade", (.15, .9)), V)[..., None]
    n = noise(shape, 120, rng)[..., None]
    col = (top * (1 - g) + low * g) * (.96 + .08 * n)
    o1, o2 = spec.get("op", 1.0), spec.get("op2", spec.get("op", 1.0))
    return col, (o1 * (1 - g[..., 0]) + o2 * g[..., 0]).astype(np.float32)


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
def box(X, Y, x0, x1, y, h, r):
    qx = np.abs(X - (x0 + x1) / 2) - (x1 - x0) / 2 + r
    qy = np.abs(Y - y) - h / 2 + r
    return np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r


def build(spec):
    a, b, dbl = spec["a"], spec["b"], spec["dbl"]
    build_kind = spec["build"]
    shield = build_kind == "shield"
    top_t, low_t, side_t = spec.get("top", 1.4), spec.get("low", 1.4), spec.get("side", 1.4)
    W = spec["w"]
    cx = dbl / 2 + a / 2
    top = b / 2 + top_t + 5
    H = b + top_t + low_t + 10
    w_px = 2 * round((W + 2 * PAD) * PX / 2)     # even, so the two halves mirror
    h_px = int(H * PX)
    xs = (np.arange(w_px) + .5) / PX - (W + 2 * PAD) / 2
    ys = top + 1 - (np.arange(h_px) + .5) / PX
    half = w_px // 2
    X, Y = np.meshgrid(xs[w_px - half:], ys)
    X, Y = X.astype(np.float32), Y.astype(np.float32)

    if shield:
        poly = shield_outline(W - 2 * side_t - 3, b, spec.get("notch", 9), spec.get("soft", 6.5))
    else:
        poly = outline(spec["lens"], a, b, spec.get("soft", 5.0)) + [cx, 0]
    lens = sd_poly(X, Y, poly)

    hy = spec.get("hy", .52) * b / 2          # hinge height
    parts_metal = None
    inner = lambda y: np.interp(y, *zip(*sorted((p[1], p[0]) for p in poly if p[0] < cx)))
    outer = lambda y: np.interp(y, *zip(*sorted((p[1], p[0]) for p in poly if p[0] > cx)))
    up = smoothstep(-.75, .85, Y / (b / 2))
    out = smoothstep(cx, cx + a * .5, X)
    eh = spec.get("eh", 7.0)

    def flare(body, side):
        """Widens the outer rim up to the hinge in one sweep, so the front has no step."""
        reach = W / 2 - (cx + a / 2) - side
        rise = smoothstep(-.95 * b / 2, max(hy, .2 * b / 2), Y)
        body = body - reach * rise * smoothstep(-3, reach + side, X - (cx + a / 2))
        end = box(X, Y, cx + a / 2 - 2, W / 2, hy, eh, 1.8)
        body = smin(body, end, 7.0)
        lid = Y - (b / 2 + top_t + .1)
        body = -smin(-body, -lid, 2.5)
        return -smin(-body, W / 2 - X, 3.0)

    if build_kind == "acetate":
        t = low_t + (top_t - low_t) * up + (side_t - low_t) * out * (1 - up * .4)
        body = flare(lens - t, side_t)
        # bridge, with an arch underneath
        by, bt = spec.get("by", .5) * b / 2, spec.get("bt", 8.0)
        arch = 1.6 * (1 - np.clip(X / (dbl / 2 + 2), -1, 1) ** 2)
        br = np.maximum(np.abs(Y - by - arch * .6) - bt / 2, X - (dbl / 2 + 1.0))
        body = smin(body, br, spec.get("bflow", 4.5))
        if spec.get("double"):
            ty = b / 2 + top_t * .35
            bar = np.maximum(np.abs(Y - ty) - 1.9, X - (dbl / 2 + a * .2))
            body = smin(body, bar, 1.4)
        solid = np.maximum(body, -(lens - .15))
        bevel = spec.get("bevel", 1.5)
    elif shield:
        # a bar along the top that turns down into the hinge
        y0 = spec.get("bar", .12) * b
        rim = np.maximum(lens - top_t, -(lens + spec.get("lip", 1.2)))
        rim = np.maximum(rim, (y0 - Y) * .95)
        end = box(X, Y, W / 2 - 8, W / 2, hy, eh, 1.6)
        solid = smin(rim, end, 4.5)
        bevel = spec.get("bevel", 1.5)
    elif build_kind in ("metal", "brow"):
        rw = spec["rim"]
        wire = np.abs(lens - rw / 2) - rw / 2
        by, th = spec.get("by", .40) * b / 2, spec.get("bt", 1.7)
        e1 = inner(by)
        c1 = bez((0, by + 2.4), (dbl * .28, by + 2.4), (e1 - .2, by - .6))
        solid = smin(wire, sd_curve(X, Y, c1) - th / 2, .8)
        if spec.get("double"):
            ty = b / 2 * .94
            e2 = inner(ty * .97)
            c2 = np.array([(0, ty + rw * .3), (e2 + 3, ty + rw * .3)])
            solid = smin(solid, sd_curve(X, Y, c2) - th * .55, .7)
        e3 = outer(hy)
        c3 = bez((e3 + .2, hy), ((e3 + W / 2) / 2, hy + .5), (W / 2 - 1.2, hy + .3))
        solid = smin(solid, sd_curve(X, Y, c3) - max(1.15, th * .7), 1.1)
        bevel = max(rw / 2, .8)
        if build_kind == "brow":
            t = .7 + (top_t - .7) * smoothstep(.0, .75, Y / (b / 2))
            cap = np.maximum(lens - t, (.10 * b / 2 - Y) * .9)
            cap = -smin(-flare(cap, .7), Y - .16 * b / 2, 3.0)
            parts_metal = np.maximum(solid, -(lens - .1)) if spec.get("lower", True) else np.maximum(smin(sd_curve(X, Y, c1) - th / 2, cap + 1.0, .5), -(lens - .1))
            solid = np.maximum(cap, -(lens - .15))
            bevel = 1.4
    else:  # rimless
        by = .36 * b / 2
        e1, e3 = inner(by), outer(hy)
        br = sd_curve(X, Y, bez((0, by + 2.2), (dbl * .3, by + 2.2), (e1 + 2.6, by - .2))) - .9
        en = sd_curve(X, Y, bez((e3 - 3.2, hy), ((e3 + W / 2) / 2, hy + .3), (W / 2 - 1, hy + .3))) - 1.1
        s1 = np.hypot(X - e1 - 2.6, Y - by + .2) - 1.35
        s2 = np.hypot(X - e3 + 3.0, Y - hy) - 1.35
        solid = np.minimum(np.minimum(br, en), np.minimum(s1, s2))
        bevel = .9

    # nose pads on metal builds
    pads = None
    if build_kind in ("metal", "brow", "rimless"):
        px0, py0 = dbl / 2 - 1.2, -.12 * b
        ang = .30
        rx = (X - px0) * np.cos(ang) + (Y - py0) * np.sin(ang)
        ry = -(X - px0) * np.sin(ang) + (Y - py0) * np.cos(ang)
        pads = (np.hypot(rx / 2.0, ry / 4.2) - 1) * 2.0
        arm = sd_curve(X, Y, bez((px0, py0 + 1.5), (px0 - .6, py0 + 5), (inner(py0 + 6), py0 + 6))) - .4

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
        # a cut edge catches the light as one plane; a tumbled one rolls it
        cut = spec.get("cut") and material != "metal"
        height = inside * bev * .75 if cut else np.sqrt(np.clip(1 - (1 - inside) ** 2, 0, 1)) * bev
        height = blur(height, .16 * PX * min(1, bev))
        gy, gx = np.gradient(height, 1 / PX)
        nx, ny = -gx, gy
        nz = 1 / np.sqrt(1 + nx * nx + ny * ny)
        nx, ny = nx * nz, ny * nz
        alpha = np.clip(.5 - sd / (2 * aa), 0, 1)
        edge = 1 - np.clip(-sd / .5, 0, 1)
        if material == "metal":
            return light_metal(hexrgb(spec["metal"]), nx, ny, nz), alpha
        rows = np.where(alpha.max(1) > .5)[0]
        V = np.clip((np.arange(h_px) - rows[0]) / max(1, rows[-1] - rows[0]), 0, 1)
        base, op = acetate(spec, shape, np.broadcast_to(V[:, None], shape), rng)
        c = light_acetate(base * spec.get("gain", 1.0), nx, ny, nz, edge, spec.get("gloss", 1.0))
        # clear sheet looks denser where it is seen edge-on
        op = np.clip(op + (1 - op) * (.55 * (1 - nz) + .45 * edge), 0, 1)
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

    if build_kind in ("rimless", "shield") or not spec.get("lower", True):
        ring = np.clip(1 - np.abs(full(lens) + .3) / .42, 0, 1)
        over(np.ones(shape + (3,), np.float32) * hexrgb(spec.get("ring", "#6f8f8c")), ring * .7)
    if pads is not None:
        f = full(pads)
        pa = np.clip(.5 - f / (2 * aa), 0, 1)
        rimp = np.clip(1 + f / .9, 0, 1)
        over(np.ones(shape + (3,), np.float32) * (.86 + .1 * rimp)[..., None], pa * (.26 + .34 * rimp))
        c, a_ = shade(arm, .45, "metal")
        over(c, a_)
    if parts_metal is not None:
        c, a_ = shade(parts_metal, max(spec["rim"] / 2, .8), "metal")
        over(c, a_)
    c, a_ = shade(solid, bevel, "metal" if build_kind in ("metal", "rimless") else "acetate")
    over(c, a_)

    # a small metal inlay by the hinge
    if spec.get("inlay"):
        c, a_ = shade(box(X, Y, W / 2 - 6.6, W / 2 - 3.0, hy + .2, 1.5, .7), .5, "metal")
        over(c, a_)

    mask = np.clip(.5 - full(lens) / (2 * aa), 0, 1)

    metal_arm = build_kind in ("metal", "rimless")
    tc = hexrgb(spec["metal"]) * .82 if metal_arm else hexrgb(spec.get("arm", spec.get("color", "#222222")))
    meta = dict(
        id=spec["id"], w=W, imgW=w_px / PX, imgH=h_px / PX,
        pivotY=float(top + 1),          # mm from the top of the picture to the lens centre line
        hingeY=float(hy + .3), lensH=b,
        temple="#%02x%02x%02x" % tuple(int(v * 255) for v in np.clip(tc, 0, 1)),
        templeH=1.7 if metal_arm else min(6.4, eh * .86),
        templeA=float(min(1, spec.get("op", 1.0) + .2)),
        tint=spec["tint"],
    )
    if shield:
        meta["wrap"] = 8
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
GREY = dict(top="#17191c", bottom="#34383d", aTop=.93, aBottom=.84)
FADE = dict(top="#1b1a1e", bottom="#8a7f86", aTop=.92, aBottom=.36)
BLUE = dict(top="#17364f", bottom="#5b8bad", aTop=.86, aBottom=.62)
GREEN = dict(top="#1d3427", bottom="#4d6a4e", aTop=.90, aBottom=.76)
AMBER = dict(top="#8a3f0c", bottom="#e09a3e", aTop=.80, aBottom=.58)
ROSE = dict(top="#b4586a", bottom="#eab6a8", aTop=.62, aBottom=.36)
WINE = dict(top="#25060d", bottom="#7c1a2b", aTop=.95, aBottom=.84)
MIRROR = dict(top="#0f5fa8", bottom="#3fc9a0", aTop=.95, aBottom=.90)

GOLD, STEEL, GUN, ROSEGOLD = "#d8ae5e", "#c9ced3", "#50565d", "#d9a08a"

SPECS = [
    # optical
    dict(id="n301", lens="square", build="acetate", mat="solid", color="#111113", cut=True, w=145, a=52, b=39, dbl=19, soft=4.6, top=5.2, low=3.8, side=4.6, hy=.62, eh=11, by=.46, bt=11, metal=GOLD, inlay=True, tint=CLEAR),
    dict(id="n302", lens="panto", build="acetate", mat="solid", color="#a8520f", color2="#dc9a4c", op=0.74, op2=0.56, arm="#b5651d", w=139, a=51, b=43, dbl=21, top=4.6, low=3.4, side=4.0, hy=.52, eh=9, by=.40, bt=9, metal=GOLD, inlay=True, tint=CLEAR),
    dict(id="n303", lens="slim", build="acetate", mat="solid", color="#4a0f1c", cut=True, w=140, a=53, b=27, dbl=18, soft=3.4, top=3.8, low=3.0, side=3.8, hy=.52, eh=8, by=.44, bt=7, metal=STEEL, inlay=True, tint=CLEAR),
    dict(id="n304", lens="oval", build="metal", metal=STEEL, rim=2.3, w=135, a=52, b=31, dbl=20, hy=.30, by=.30, bt=2.2, tint=CLEAR),
    dict(id="n305", lens="octo", build="metal", metal=GOLD, rim=1.7, w=136, a=53, b=46, dbl=20, soft=4.6, hy=.36, by=.36, bt=1.9, tint=CLEAR),
    dict(id="n306", lens="big", build="acetate", mat="solid", color="#46525b", color2="#8d9ba3", op=0.66, op2=0.42, arm="#5d676f", w=146, a=54, b=44, dbl=18, soft=6, top=4.6, low=3.4, side=4.2, hy=.62, eh=9, by=.50, bt=9, metal=STEEL, inlay=True, tint=CLEAR),
    dict(id="n307", lens="dframe", build="acetate", mat="havana", tones=("#1f0f08", "#7a3b12", "#d08a35"), arm="#4d2811", w=145, a=52, b=40, dbl=19, soft=4.6, top=5.4, low=3.4, side=4.4, hy=.62, eh=10, by=.48, bt=10, metal=GOLD, inlay=True, tint=CLEAR, seed=12),
    dict(id="n308", lens="cat", build="acetate", mat="solid", color="#7a4fa8", color2="#b391d6", op=0.68, op2=0.48, arm="#8d6bb0", w=142, a=53, b=38, dbl=18, soft=4.4, top=4.4, low=3.0, side=3.6, hy=.78, eh=8, by=.42, bt=8, metal=GOLD, inlay=True, tint=CLEAR),
    dict(id="n309", lens="slim", build="rimless", metal=GOLD, w=136, a=54, b=35, dbl=18, soft=4.0, hy=.40, ring="#7d9a98", tint=dict(top="#d5e8e6", bottom="#d5e8e6", aTop=.20, aBottom=.14)),
    dict(id="n310", lens="navigator", build="metal", metal=GUN, double=True, rim=1.9, w=140, a=56, b=44, dbl=17, soft=5, hy=.62, by=.34, bt=2.0, tint=CLEAR),
    dict(id="n311", lens="round", build="acetate", mat="solid", color="#3f6a48", color2="#86ab80", op=0.68, op2=0.5, arm="#5f7f63", w=137, a=50, b=46, dbl=21, top=4.8, low=4.0, side=4.4, hy=.40, eh=9, by=.34, bt=9, metal=GOLD, inlay=True, tint=CLEAR),
    dict(id="n312", lens="dframe", build="brow", lower=False, mat="solid", color="#1b2c4a", cut=True, metal=STEEL, rim=1.4, top=5.0, w=138, a=54, b=39, dbl=19, soft=4.6, hy=.72, eh=6, by=.44, bt=2.4, tint=CLEAR),
    # sun
    dict(id="s401", lens="slim", build="acetate", mat="solid", color="#101012", cut=True, w=147, a=54, b=34, dbl=18, soft=3.6, top=6.2, low=4.6, side=5.6, hy=.50, eh=12, by=.36, bt=12, metal=GOLD, inlay=True, tint=GREY),
    dict(id="s402", lens="oval", build="acetate", mat="solid", color="#dcc59c", color2="#c9ab7a", w=145, a=55, b=38, dbl=19, top=5.6, low=5.2, side=5.4, hy=.30, eh=11, by=.24, bt=11, metal=GOLD, inlay=True, tint=BLUE),
    dict(id="s403", build="shield", mat="solid", color="#121214", w=148, a=60, b=50, dbl=16, notch=10, top=3.4, side=2.2, hy=.50, eh=11, ring="#3a0b14", tint=WINE),
    dict(id="s404", build="shield", mat="solid", color="#f4f5f3", gain=1.22, w=150, a=60, b=46, dbl=16, notch=10, top=3.8, side=2.4, hy=.48, eh=11, ring="#0d4a70", tint=MIRROR),
    dict(id="s405", lens="navigator", build="acetate", mat="solid", double=True, color="#a8430a", color2="#dd7a1e", op=0.76, op2=0.62, arm="#b9550f", w=149, a=57, b=48, dbl=16, soft=5.4, top=4.2, low=3.2, side=3.8, hy=.60, eh=9, by=.16, bt=5.5, metal=GOLD, tint=AMBER),
    dict(id="s406", lens="cat", build="acetate", mat="havana", tones=("#2a140a", "#8a4a1a", "#d99a4a"), arm="#5a2f14", w=147, a=54, b=41, dbl=17, soft=4.6, top=5.8, low=3.8, side=5.0, hy=.80, eh=10, by=.44, bt=10, metal=GOLD, inlay=True, tint=GREEN, seed=31),
    dict(id="s407", lens="octo", build="metal", metal=ROSEGOLD, rim=1.8, w=140, a=56, b=49, dbl=18, soft=5, hy=.38, by=.36, bt=2.0, tint=ROSE),
    dict(id="s408", lens="big", build="acetate", mat="solid", color="#141315", color2="#8f7f80", op=1, op2=.70, fade=(.35, .95), arm="#141315", w=152, a=59, b=51, dbl=16, soft=6.4, top=4.6, low=3.4, side=4.4, hy=.64, eh=10, by=.48, bt=9, metal=GOLD, inlay=True, tint=FADE),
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
