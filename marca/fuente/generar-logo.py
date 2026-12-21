"""Genera el logo de Super Pizzas Alex en SVG: ../logo-pizzas-alex.svg y ../icono-pizzas-alex.svg
Uso, desde esta carpeta:  pip install fonttools brotli   y luego   python generar-logo.py
Marco de referencia: 530 x 336."""
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen

F = "fredoka-latin-700-normal.woff2"  # Fredoka Bold (licencia OFL)
font = TTFont(F)
gs = font.getGlyphSet()
cmap = font.getBestCmap()


def text_path(txt, box, track=0, skip_dot=False):
    """Devuelve el path SVG del texto encajado en box=(x0,y0,x1,y1) (y hacia abajo)."""
    # 1) medir
    x = 0
    items = []
    for ch in txt:
        if ch == " ":
            x += gs[cmap[ord(" ")]].width + track
            continue
        g = cmap[ord(ch)]
        items.append((g, x))
        x += gs[g].width + track
    bp = BoundsPen(gs)
    for g, ox in items:
        gs[g].draw(TransformPen(bp, (1, 0, 0, 1, ox, 0)))
    xmin, ymin, xmax, ymax = bp.bounds
    x0, y0, x1, y1 = box
    sx = (x1 - x0) / (xmax - xmin)
    sy = (y1 - y0) / (ymax - ymin)
    sp = SVGPathPen(gs, ntos=lambda v: f"{v:.1f}")
    for g, ox in items:
        # fuente: y hacia arriba -> SVG: y hacia abajo
        t = (sx, 0, 0, -sy, x0 + (ox - xmin) * sx, y0 + ymax * sy)
        gs[g].draw(TransformPen(sp, t))
    return sp.getCommands()


pizzas = text_path("Pizzas", (12, 12, 361, 123), track=-4)
alex = text_path("Alex", (34, 131, 246, 214), track=-6)
super_ = text_path("SUPER", (164, 13, 272, 40), track=10)
fast = text_path("FAST FOOD", (27, 241, 192, 265), track=8)

INK = "#3a2016"   # contorno café oscuro de la pizza

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 530 336" role="img" aria-label="Super Pizzas Alex Fast Food">
<defs>
  <linearGradient id="txt" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#5FA52E"/><stop offset=".5" stop-color="#A9CB34"/><stop offset="1" stop-color="#F4D43A"/>
  </linearGradient>
  <linearGradient id="txt2" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#9CC537"/><stop offset=".5" stop-color="#EDD83C"/><stop offset="1" stop-color="#F9D63A"/>
  </linearGradient>
  <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#FFE45C"/><stop offset="1" stop-color="#F2C21E"/>
  </linearGradient>
  <linearGradient id="cheese" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#FFDA4A"/><stop offset="1" stop-color="#F6BE2C"/>
  </linearGradient>
  <linearGradient id="crust" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#F2B27A"/><stop offset="1" stop-color="#E08F55"/>
  </linearGradient>
  <radialGradient id="pep" cx=".4" cy=".35" r=".7">
    <stop offset="0" stop-color="#F04A3A"/><stop offset="1" stop-color="#C8222A"/>
  </radialGradient>
  <g id="leaf"><path d="M-11 0 C-6 -8 6 -8 11 0 C6 8 -6 8 -11 0Z" fill="#4E9A3A" stroke="{INK}" stroke-width="2.2"/><path d="M-8 0 H8" stroke="#2F6E26" stroke-width="1.6" stroke-linecap="round"/></g>
</defs>

<!-- ===== Tajada de pizza ===== -->
<g stroke-linejoin="round" stroke-linecap="round">
  <!-- queso (cuña) con goteos -->
  <path d="M356 60 C430 84 470 146 476 222
           C446 232 416 236 398 238
           C394 252 396 270 392 284 C388 298 368 298 368 284 C368 270 368 256 362 248
           C350 250 340 254 338 266 C336 280 336 302 320 304 C304 304 304 286 304 272 C304 262 300 258 292 260
           C282 262 272 266 264 268
           C258 278 258 290 250 296 C240 302 232 292 236 280
           C226 286 218 292 211 290 C203 286 206 276 212 268
           C238 210 296 116 356 60Z"
        fill="url(#cheese)" stroke="{INK}" stroke-width="3.6"/>
  <!-- labio inferior del queso -->
  <path d="M226 268 C300 244 390 232 470 216" fill="none" stroke="#E5A425" stroke-width="7" opacity=".7"/>
  <!-- manchitas -->
  <g fill="#E9A92A" opacity=".8">
    <ellipse cx="352" cy="78" rx="4" ry="2.6"/><ellipse cx="410" cy="128" rx="4.5" ry="3"/><ellipse cx="342" cy="140" rx="3.5" ry="2.4"/>
    <ellipse cx="452" cy="178" rx="5" ry="3"/><ellipse cx="300" cy="214" rx="4" ry="2.6"/><ellipse cx="402" cy="210" rx="4" ry="2.6"/>
    <ellipse cx="270" cy="250" rx="3.5" ry="2.4"/><ellipse cx="430" cy="96" rx="3" ry="2"/>
  </g>
  <!-- borde (corteza) -->
  <path d="M350 50 C344 30 364 20 392 22 C456 28 514 82 526 170 C530 196 526 222 506 240
           C488 252 466 240 468 214 C462 152 430 96 374 72 C360 66 352 60 350 50Z"
        fill="url(#crust)" stroke="{INK}" stroke-width="3.6"/>
  <path d="M370 34 C444 42 500 96 512 176" fill="none" stroke="#F8C894" stroke-width="7" opacity=".7"/>
  <path d="M370 70 C430 94 464 150 474 210" fill="none" stroke="#C9773F" stroke-width="5" opacity=".55"/>
  <path d="M404 30 C412 32 418 38 420 44 M500 92 C506 98 510 106 511 114 M514 128 C518 134 520 142 520 150" fill="none" stroke="{INK}" stroke-width="2.4"/>
  <!-- extremo enrollado -->
  <ellipse cx="494" cy="226" rx="30" ry="22" transform="rotate(-18 494 226)" fill="#E89A62" stroke="{INK}" stroke-width="3.6"/>
  <ellipse cx="497" cy="224" rx="16" ry="11" transform="rotate(-18 497 224)" fill="none" stroke="#C9773F" stroke-width="3"/>
  <!-- pepperoni -->
  <g stroke="{INK}" stroke-width="3.2">
    <circle cx="392" cy="112" r="27" fill="url(#pep)"/>
    <circle cx="318" cy="184" r="31" fill="url(#pep)"/>
  </g>
  <g fill="#FF8A78" opacity=".9">
    <circle cx="382" cy="100" r="2.4"/><circle cx="396" cy="96" r="2"/><circle cx="404" cy="108" r="2.2"/><circle cx="384" cy="120" r="2"/><circle cx="400" cy="124" r="2.2"/>
    <circle cx="306" cy="172" r="2.4"/><circle cx="322" cy="166" r="2.2"/><circle cx="334" cy="180" r="2.4"/><circle cx="308" cy="194" r="2.2"/><circle cx="326" cy="200" r="2.4"/>
  </g>
  <!-- albahaca -->
  <use href="#leaf" transform="translate(440 164) rotate(28) scale(1.45)"/>
  <use href="#leaf" transform="translate(382 198) rotate(-24) scale(1.35)"/>
  <use href="#leaf" transform="translate(262 200) rotate(-60) scale(1.35)"/>
  <use href="#leaf" transform="translate(228 234) rotate(-8) scale(1.25)"/>
  <use href="#leaf" transform="translate(220 250) rotate(40) scale(1.1)"/>
</g>

<!-- ===== Letras ===== -->
<g stroke-linejoin="round">
  <!-- Pizzas -->
  <path d="{pizzas}" fill="none" stroke="#0E3B12" stroke-width="15"/>
  <path d="{pizzas}" fill="none" stroke="#F3F1B0" stroke-width="10.5"/>
  <path d="{pizzas}" fill="none" stroke="#1F5E19" stroke-width="6"/>
  <path d="{pizzas}" fill="url(#txt)"/>
  <!-- Alex -->
  <path d="{alex}" fill="none" stroke="#0E3B12" stroke-width="15"/>
  <path d="{alex}" fill="none" stroke="#F3F1B0" stroke-width="10.5"/>
  <path d="{alex}" fill="none" stroke="#1F5E19" stroke-width="6"/>
  <path d="{alex}" fill="url(#txt2)"/>
  <!-- SUPER / FAST FOOD -->
  <path d="{super_}" fill="url(#gold)" stroke="#0E3B12" stroke-width="5" paint-order="stroke"/>
  <path d="{fast}" fill="url(#gold)" stroke="#0E3B12" stroke-width="5" paint-order="stroke"/>
</g>
</svg>'''
open("../logo-pizzas-alex.svg", "w").write(svg)
# icono: solo la tajada
a = svg.index("<!-- ===== Letras ===== -->"); b = svg.index("</svg>")
ico = svg[:a] + svg[b:]
ico = ico.replace('viewBox="0 0 530 336" role="img" aria-label="Super Pizzas Alex Fast Food"', 'viewBox="196 6 340 310"')
open("../icono-pizzas-alex.svg", "w").write(ico)
print(len(svg))
