"""Genera los QR con título de Pizzas Alex en ../../qr/
Uso (desde esta carpeta): pip install qrcode pillow  y luego  python generar-qr.py"""
import qrcode, os
from qrcode.constants import ERROR_CORRECT_H
from PIL import Image, ImageDraw, ImageFont, ImageFilter

BASE = "https://pizzas-alex.platos.workers.dev"
AQUI = os.path.dirname(os.path.abspath(__file__))
SALIDA = os.path.join(AQUI, "..", "..", "qr")
LOGO = os.path.join(AQUI, "..", "logo-pizzas-alex-HD.png")
FUENTE = "/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf"
FUENTE2 = "/usr/share/fonts/truetype/google-fonts/Poppins-Medium.ttf"

TARJETAS = [
  {"archivo": "qr-1-carta-clientes", "ruta": "/", "chip": "PARA CLIENTES", "titulo": "Pide aquí",
   "sub": "Mira la carta y envía tu pedido por WhatsApp", "pasos": None},
  {"archivo": "qr-2-meseras", "ruta": "/mesera", "chip": "EQUIPO", "titulo": "Meseras",
   "sub": "Toma de pedidos desde tu celular",
   "pasos": ["Escanéalo una sola vez", "Toca “Instalar app” o “Agregar a pantalla de inicio”", "Entra con tu nombre y la clave del equipo"]},
  {"archivo": "qr-3-cocina", "ruta": "/cocina", "chip": "EQUIPO", "titulo": "Cocina",
   "sub": "Pedidos e impresión · celular del mostrador",
   "pasos": ["Escanéalo una vez en el celular de la impresora", "Toca “Instalar app” o “Agregar a pantalla de inicio”", "Entra con la clave y déjala abierta"]},
  {"archivo": "qr-4-reporte-dueno", "ruta": "/reporte", "chip": "SOLO DUEÑO", "titulo": "Reporte",
   "sub": "Pedidos por día y resumen del mes",
   "pasos": ["Escanéalo una sola vez", "Agrégalo a la pantalla de inicio", "Entra con la clave del dueño"]},
]

W, H = 1200, 1700
F = lambda s, f=FUENTE: ImageFont.truetype(f, s)

def fondo():
  bg = Image.new("RGB", (W, H), "#013a10")
  g = Image.new("RGB", (W, H), "#013a10"); d = ImageDraw.Draw(g)
  d.ellipse((500, -200, 1500, 800), fill="#0a6a26"); d.ellipse((-400, 700, 600, 1700), fill="#06561e")
  return Image.blend(bg, g.filter(ImageFilter.GaussianBlur(160)), 1).convert("RGBA")

def tarjeta(t):
  url = BASE + t["ruta"]
  q = qrcode.QRCode(error_correction=ERROR_CORRECT_H, box_size=20, border=2); q.add_data(url); q.make(fit=True)
  code = q.make_image(fill_color="#013a10", back_color="white").convert("RGB")
  im = fondo()
  logo = Image.open(LOGO).convert("RGBA"); lw = 420
  logo = logo.resize((lw, int(logo.height * lw / logo.width)), Image.LANCZOS)
  im.alpha_composite(logo, ((W - lw) // 2, 40))
  dr = ImageDraw.Draw(im)
  def ct(y, txt, f, c):
    w = dr.textlength(txt, font=f); dr.text(((W - w) / 2, y), txt, font=f, fill=c)
  # chip
  f = F(30); w = dr.textlength(t["chip"], font=f)
  x0 = (W - w) / 2 - 26; dr.rounded_rectangle((x0, 330, x0 + w + 52, 382), 26, fill="#F5C211")
  ct(334, t["chip"], f, "#1f2a00")
  ct(400, t["titulo"], F(110), "#FFD21F")
  ct(545, t["sub"], F(38, FUENTE2), "#e4efdc")
  cs = 620 if t["pasos"] else 700; y0 = 625; card = (W - cs - 60) // 2
  dr.rounded_rectangle((card, y0, card + cs + 60, y0 + cs + 60), 40, fill="white")
  im.paste(code.resize((cs, cs), Image.NEAREST), (card + 30, y0 + 30))
  y = y0 + cs + 100
  if t["pasos"]:
    for i, p in enumerate(t["pasos"], 1):
      dr.ellipse((150, y, 202, y + 52), fill="#F5C211"); n = str(i)
      dr.text((176 - dr.textlength(n, font=F(32)) / 2, y + 4), n, font=F(32), fill="#1f2a00")
      dr.text((230, y + 4), p, font=F(34, FUENTE2), fill="#ffffff"); y += 78
  else:
    ct(y + 10, "Escanea con la cámara de tu celular", F(40, FUENTE2), "#e4efdc"); y += 90
  ct(H - 90, url.replace("https://", ""), F(32), "#FFD21F")
  return im.convert("RGB")

if __name__ == "__main__":
  os.makedirs(SALIDA, exist_ok=True)
  hojas = []
  for t in TARJETAS:
    im = tarjeta(t); im.save(os.path.join(SALIDA, t["archivo"] + ".png")); hojas.append(im)
  # hoja carta (21,6 x 27,9 cm a 200 ppp) con las 4 tarjetas
  A = (1700, 2200); hoja = Image.new("RGB", A, "white"); m = 60
  cw = (A[0] - 3 * m) // 2; chh = int(cw * H / W)
  for i, im in enumerate(hojas):
    x = m + (i % 2) * (cw + m); y = m + (i // 2) * (chh + m)
    hoja.paste(im.resize((cw, chh), Image.LANCZOS), (x, y))
  d = ImageDraw.Draw(hoja)
  for i in range(0, A[0], 24): d.line((i, A[1] // 2, i + 12, A[1] // 2), fill="#bbbbbb", width=2)
  for i in range(0, A[1], 24): d.line((A[0] // 2, i, A[0] // 2, i + 12), fill="#bbbbbb", width=2)
  hoja.save(os.path.join(SALIDA, "QR-Pizzas-Alex-para-imprimir.pdf"), resolution=200)
  print("listo")
