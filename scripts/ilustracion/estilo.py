"""The house style of the drawings: hand-cut masses, three planes of tone, grain instead of gradients, brush-like lines."""
import math, random

def pt(p): return f'{p[0]:.1f} {p[1]:.1f}'

def curve(pts, closed=True):
    """Smooth path through the points"""
    n = len(pts); d = 'M' + pt(pts[0])
    for i in range(n if closed else n - 1):
        g = (lambda k: pts[k % n]) if closed else (lambda k: pts[min(max(k, 0), n - 1)])
        a, b, c, e = g(i - 1), g(i), g(i + 1), g(i + 2)
        d += f'C{pt((b[0]+(c[0]-a[0])/6, b[1]+(c[1]-a[1])/6))} {pt((c[0]-(e[0]-b[0])/6, c[1]-(e[1]-b[1])/6))} {pt(c)}'
    return d + ('Z' if closed else '')

def poly(pts): return 'M' + 'L'.join(map(pt, pts)) + 'Z'
def fill(d, color, extra=''): return f'<path d="{d}" fill="{color}" {extra}/>'

def brush(pts, w, color, extra='', taper=(0, 0)):
    """A line that swells and thins, never a uniform stroke"""
    out = []; n = len(pts) - 1; L = []; R = []
    for i, (x, y) in enumerate(pts):
        a, b = pts[max(i-1, 0)], pts[min(i+1, n)]
        k = math.hypot(b[0]-a[0], b[1]-a[1]) or 1; nx, ny = -(b[1]-a[1])/k, (b[0]-a[0])/k
        t = i / n; e = taper[0] if t < .5 else taper[1]
        h = w / 2 * (e + (1 - e) * math.sin(math.pi * min(max(t, .02), .98)) ** .6)
        L.append((x+nx*h, y+ny*h)); R.append((x-nx*h, y-ny*h))
    return fill(curve(L + R[::-1]) if n > 1 else poly(L + R[::-1]), color, extra)

class Art:
    """Collects gradients; `shade` lays a second tone over a shape, dissolving in grain"""
    def __init__(s, w, h, seed=3):
        s.w, s.h, s.defs, s.body, s.k = w, h, [], [], 0; random.seed(seed)
    def add(s, *x): s.body += x
    def shade(s, d, color, a, b, top=1, end=0, mid=None):
        s.k += 1; i = f'g{s.k}'
        m = f'<stop offset="{mid[0]}" stop-color="{color}" stop-opacity="{mid[1]}"/>' if mid else ''
        s.defs.append(f'<linearGradient id="{i}" gradientUnits="userSpaceOnUse" x1="{a[0]}" y1="{a[1]}" x2="{b[0]}" y2="{b[1]}"><stop stop-color="{color}" stop-opacity="{top}"/>{m}<stop offset="1" stop-color="{color}" stop-opacity="{end}"/></linearGradient>')
        s.add(f'<path d="{d}" fill="url(#{i})" filter="url(#grain)"/>')
    def glow(s, c, r, color, o=.9, ry=None):
        s.k += 1; i = f'g{s.k}'
        s.defs.append(f'<radialGradient id="{i}"><stop stop-color="{color}" stop-opacity="{o}"/><stop offset="1" stop-color="{color}" stop-opacity="0"/></radialGradient>')
        s.add(f'<ellipse cx="{c[0]}" cy="{c[1]}" rx="{r}" ry="{ry or r}" fill="url(#{i})" filter="url(#grain)"/>')
    def group(s, attrs, f): s.add(f'<g {attrs}>'); f(); s.add('</g>')
    def svg(s):
        F = f'x="0" y="0" width="{s.w}" height="{s.h}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"'
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {s.w} {s.h}"><defs>'
          f'<filter id="grain" {F}><feTurbulence type="fractalNoise" baseFrequency="1.15" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2.6 0 0 0 -.8" result="n"/>'
          '<feColorMatrix in="SourceGraphic" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="a"/><feComposite in="a" in2="n" operator="arithmetic" k2="1" k3="1" k4="-1"/><feComponentTransfer result="m"><feFuncA type="linear" slope="2.2"/></feComponentTransfer>'
          '<feComponentTransfer in="SourceGraphic" result="c"><feFuncA type="linear" slope="400"/></feComponentTransfer><feComposite in="c" in2="m" operator="in"/></filter>'
          f'<filter id="cut" {F}><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="8"/><feDisplacementMap in="SourceGraphic" scale="3.4" xChannelSelector="R" yChannelSelector="G"/></filter>'
          + ''.join(s.defs) + '</defs><g filter="url(#cut)">' + ''.join(s.body) + '</g></svg>')
