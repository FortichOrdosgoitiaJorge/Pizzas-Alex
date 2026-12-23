# Super Pizzas Alex · Carta digital con pedidos por WhatsApp

Carta web de **Super Pizzas Alex Fast Food**. El cliente arma su pedido desde el celular y lo envía por WhatsApp al restaurante, completo y con el total sumado.

**Sitio:** https://pizzas-alex.platos.workers.dev

---

## Qué hace

- Carta completa por categorías: Pizzas, Perros, Salchipapas, Picadas y Bebidas.
- Pizzas por tamaño: porción, mediana (8 porciones) o familiar (12 porciones), con o sin borde de queso.
- Buscador, platos destacados ("Para antojarse") y accesos rápidos por categoría.
- Ficha de cada plato con opciones, cantidad y notas.
- Carrito con total automático, botón para vaciarlo y sugerencia de bebida.
- Entrega a **domicilio** o para **recoger**.
- Pago en **efectivo** o por **transferencia**, con QR y llave para copiar.
- Envía el pedido ordenado al WhatsApp del negocio.

### Reglas de pedido

| Entrega | Pago | Qué pasa |
|---|---|---|
| Domicilio | Efectivo | Paga al recibir. |
| Domicilio | Transferencia | Paga antes y envía el comprobante por WhatsApp. |
| Recoger | Efectivo | Se prepara cuando el cliente avisa que va en camino. |
| Recoger | Transferencia | Paga antes y envía el comprobante por WhatsApp. |

La página **no guarda datos** de los clientes ni procesa pagos. Todo llega por WhatsApp al restaurante.

---

## Estructura del proyecto

```
pizzas-alex/
├── public/              ← Lo que se publica en internet
│   ├── index.html       ← Diseño y funcionamiento (casi nunca se toca)
│   ├── menu.js          ← CARTA Y CONFIGURACIÓN (lo que se edita)
│   ├── propuesta.html   ← Pantalla de costos para el dueño (/propuesta)
│   ├── reporte.html     ← Reporte de pedidos por día (/reporte, con clave)
│   ├── cocina.html      ← Pantalla de pedidos e impresión de tirillas (/cocina, con clave)
│   ├── mesera.html      ← Toma de pedidos de las meseras desde el celular (/mesera, con clave)
│   ├── logo.svg         ← Logo del restaurante (vector, se ve nítido en cualquier tamaño)
│   ├── icono.svg        ← Ícono de la pestaña del navegador (la tajada)
│   ├── icono-180.png    ← Ícono al guardar la página en el celular
│   └── pago-qr.png      ← QR de pago por transferencia (de prueba)
├── qr/                  ← QR que abre la carta (para imprimir, no se publica)
│   ├── qr-carta-pizzas-alex.png   ← versión con logo, lista para imprimir
│   └── qr-carta-simple.png        ← solo el código
├── marca/               ← Material de marca (no se publica)
│   ├── carta-pizzas-alex.png      ← carta original (referencia)
│   ├── logo-pizzas-alex.svg       ← logo en vector, fondo transparente
│   ├── logo-pizzas-alex-HD.png    ← logo en PNG grande, para imprimir o redes
│   ├── icono-pizzas-alex.svg      ← solo la tajada
│   └── fuente/                    ← script y fuente para regenerar el logo
├── src/
│   └── worker.js        ← Contador, pedidos de cocina y API del reporte
├── wrangler.jsonc       ← Configuración de Cloudflare
└── README.md
```

---

## Cómo hacer cambios

Casi todo se cambia en **`public/menu.js`**. Al guardar en GitHub, Cloudflare publica la nueva versión sola en uno o dos minutos (cuando el repositorio esté conectado).

### Cambiar un precio

Busca el plato y cambia el número después de `p:` (sin puntos ni signo de pesos):

```js
{n:"Sencillo", p:10000},   // $10.000
{n:"Sencillo", p:11000},   // $11.000
```

### Cambiar los precios de las pizzas

Todos los sabores usan la misma lista de tamaños (`TAM`), al inicio de `menu.js`. `v` son los tamaños y `pr` sus precios, **en el mismo orden**:

```js
const TAM = {t:"Elige el tamaño", v:["Porción","Mediana · 8 porciones", ...], pr:[5000,28000, ...]};
```

### Agregar un sabor de pizza

```js
{n:"Mexicana", p:5000, d:PD, o:TAM},
```

### Agregar un plato

Copia una línea parecida dentro de la categoría y cambia los datos:

```js
{n:"Nombre del plato", p:20000, d:"Ingredientes o descripción."},
```

### Quitar un plato

Borra su línea completa, la que empieza con `{n:` y termina con `},`.

### Destacar un plato en "Para antojarse"

Agrega `f:1`:

```js
{n:"Hawaiana", p:5000, d:PD, o:TAM, f:1},
```

### Poner foto a un plato

1. Sube la foto a la carpeta `public/`, por ejemplo `pizza-hawaiana.jpg`. Lo ideal es una foto cuadrada y que pese poco, menos de 300 KB.
2. Agrega `img:"pizza-hawaiana.jpg"` al plato.

### Cambiar el WhatsApp, la llave de pago o quitar la etiqueta de demo

Al inicio de `menu.js`:

```js
window.CONFIG = {
  WHATSAPP: "573106473181",     // 57 + celular, sin espacios ni "+"
  llavePago: "...",             // llave o número de cuenta
  demo: false                   // false = sin etiqueta "Versión demo"
};
```

### Cambiar el QR de pago

Reemplaza `public/pago-qr.png` por el QR real del negocio, con el **mismo nombre de archivo**.

### Antes de guardar

- Cada plato termina en `},` (con coma).
- No se borraron llaves `{ }`, corchetes `[ ]` ni comillas `" "`.
- Los precios van sin puntos: `28000`, no `28.000`.

Si algo se daña, en GitHub puedes volver a la versión anterior desde el historial del archivo (**History**).

---

## Publicación

Se publica en **Cloudflare Workers** (plan gratis), igual que Vibras Grill y Hola Fast Food.

- **Automática:** cada cambio guardado en la rama principal se publica solo (Worker `pizzas-alex`, conectado a este repositorio).
- **Manual (desde el PC):** con Node.js instalado, desde la carpeta del proyecto:
  ```
  npx wrangler deploy
  ```

### Probar antes de publicar (opcional)

```
npx wrangler dev
```

Abre la dirección local que aparece en la terminal.

---

## Número de pedido del día (plan Plus)

Con `plan: "plus"` en `menu.js`, cada pedido llega a WhatsApp con un número: **🧾 Pedido #14**.

- El conteo vuelve a **#1 cada medianoche** (hora de Colombia), así que nunca crece demasiado.
- Si el cliente toca "Enviar" dos veces con el mismo carrito, conserva el mismo número.
- Si un cliente abre WhatsApp pero no envía el mensaje, ese número se pierde. Es normal que a veces se salten números.
- **Respaldo:** si el contador no responde en 3 segundos, el pedido sale igual con un código de hora, por ejemplo `#19:42-B`. El cliente nunca se queda sin poder pedir.
- Para el plan Básico, cambia a `plan: "basico"` y el número desaparece del mensaje.

El contador vive en `src/worker.js` (Cloudflare Durable Object, plan gratis).

### Reporte de pedidos

https://pizzas-alex.platos.workers.dev/reporte muestra los pedidos por día, el promedio, el mejor día y los días más fuertes de la semana. Tiene un botón para copiar el resumen y mandarlo por WhatsApp.

Está protegido con una clave que se configura **una sola vez** en Cloudflare:

1. Workers & Pages → `pizzas-alex` → **Settings** → **Variables and secrets** → **Add**.
2. Tipo **Secret**, nombre `REPORTE_CLAVE`, y como valor la clave que quieras.
3. Guarda con **Deploy**.

En la misma página está **Reiniciar conteo de hoy** (doble toque para confirmar): el siguiente pedido sale #1. Es para después de hacer pruebas o al abrir el turno; los días anteriores no se tocan. No hace falta usarlo a diario: el conteo vuelve a #1 solo a medianoche.

La clave no va en el código ni en GitHub. Para probar en el PC, crea un archivo `.dev.vars` con `REPORTE_CLAVE=algo` (ya está excluido de Git).

---

## Toma de pedidos de las meseras (plan Pro)

https://pizzas-alex.platos.workers.dev/mesera, en el celular de cada mesera.

- Entran con **su nombre** y la **clave del equipo** (`MESERAS_CLAVE`). El celular lo recuerda.
- Buscan o eligen productos, con sus opciones, cantidad y nota. Al final escogen la **mesa** (1 a 10, u "Otra" como Barra o Terraza) y tocan **Enviar a cocina**.
- El pedido llega a `/cocina` con su número del día, la mesa y quién lo tomó. No pasa por WhatsApp.
- Si se cae el internet, el pedido no se pierde: queda en el celular para reenviarlo.
- El número de mesas se cambia en `menu.js` (`mesas: 10`).
- Para tenerla a la mano: en el celular, abrir la página y usar **Agregar a pantalla de inicio**.

### Claves

| Secreto en Cloudflare | Quién la usa | Qué abre |
|---|---|---|
| `REPORTE_CLAVE` | El dueño | Reporte, reiniciar conteo, cocina y meseras |
| `MESERAS_CLAVE` | Meseras y cocina | Solo `/mesera` y `/cocina` (no ve el reporte de ventas) |

Se agregan en **pizzas-alex → Settings → Variables and secrets → Add → Secret**. Si una mesera deja de trabajar, se cambia `MESERAS_CLAVE` y listo.

---

## Pantalla de cocina e impresión de pedidos

https://pizzas-alex.platos.workers.dev/cocina queda abierta en el computador del restaurante.

- Cada pedido que el cliente envía desde la carta aparece solo, con un **timbre fuerte** (y vibración en Android) que **se repite cada 20 segundos** hasta que alguien toque la pantalla. El botón **Probar sonido** sirve para revisar el volumen al empezar el turno. En el celular, el volumen que cuenta es el de **multimedia** y, en iPhone, el interruptor de silencio debe estar apagado.
- Los pedidos llegan con su número (el mismo del WhatsApp), productos, notas, total, cliente, entrega y forma de pago.
- **🖨 Imprimir** saca la tirilla de 58 mm y pasa el pedido a "Impresos". Se puede reimprimir.
- Si el cliente cambia el pedido después de imprimirlo, vuelve a "Por imprimir" marcado como **"Cambió después de imprimir"**, y la tirilla sale con **PEDIDO MODIFICADO**.
- Se entra con la clave del dueño o con la del equipo.
- Muestra juntos los pedidos de la carta (etiqueta **Carta**) y los de las meseras (etiqueta **Mesa 4**), con filtros para ver solo unos u otros. La tirilla de mesa sale con **MESA 4** en grande y el nombre de la mesera.
- Si el cliente toca "Enviar" pero no manda el WhatsApp, el pedido igual aparece. Lo normal es imprimir cuando llega el mensaje.
- Si el contador no respondió (respaldo con código de hora), ese pedido **no** aparece en la pantalla; llega solo por WhatsApp.

**Privacidad:** el nombre y la dirección de los clientes se guardan solo durante el día. Se borran solos con el primer pedido del día siguiente, y también con "Reiniciar conteo de hoy". El reporte solo guarda cuántos pedidos hubo.

### Instalar la impresora (una sola vez)

1. **Impresora recomendada:** térmica de 58 mm **USB** (por ejemplo SAT Q15U o Jaltech JAL58M). Por USB es más confiable que por Bluetooth en un computador.
2. Instala el driver que trae la impresora en Windows y, en sus preferencias, elige papel de **58 mm**.
3. En Chrome abre `/cocina`, toca **Imprimir** en un pedido de prueba y, en la ventana de impresión, elige la impresora térmica, **Márgenes: ninguno** y desactiva **Encabezados y pies de página**.

### Imprimir con un solo toque (sin ventana de impresión)

1. Deja la impresora térmica como **predeterminada** en Windows.
2. Crea un acceso directo de Chrome en el escritorio. Clic derecho → **Propiedades** → en **Destino**, al final, agrega un espacio y:
   ```
   --kiosk-printing https://pizzas-alex.platos.workers.dev/cocina
   ```
3. Cierra Chrome del todo y ábrelo desde ese acceso directo. Ahora **Imprimir** saca la tirilla de una, sin preguntar.

---

## Propuesta de costos

Pantalla para mostrarle al dueño la inversión: https://pizzas-alex.platos.workers.dev/propuesta

- No aparece en la carta; solo la ve quien tenga el enlace.
- Tres planes: **Básico** ($150.000 + $30.000/mes), **Plus** ($200.000 + $40.000/mes, con número de pedido y reporte) y **Pro** ($250.000 + $50.000/mes, además con pantalla de cocina, impresión y toma de pedidos de meseras; impresora aparte).
- Los precios, lo que incluye cada plan, los extras y el WhatsApp del botón "Quiero empezar" se cambian al inicio del `<script>` de `public/propuesta.html` (objeto `P`).
- Al cerrar el trato se puede borrar el archivo.

---

## QR

Todos en la carpeta `qr/`. Apuntan a direcciones fijas: **no hay que reimprimirlos** cuando cambien precios o platos.

| Archivo | Para quién | Abre |
|---|---|---|
| `qr-1-carta-clientes.png` | Clientes (mesas, mostrador, cajas de domicilio, redes) | la carta |
| `qr-2-meseras.png` | Cada mesera, una sola vez | `/mesera` |
| `qr-3-cocina.png` | El celular del mostrador con la impresora | `/cocina` |
| `qr-4-reporte-dueno.png` | Solo el dueño | `/reporte` |
| `QR-Pizzas-Alex-para-imprimir.pdf` | Hoja con los 4 para imprimir y recortar | |
| `qr-carta-pizzas-alex.png` | Afiche grande de la carta para clientes | la carta |
| `qr-propuesta.png` | Para mostrarle la propuesta al dueño | `/propuesta` |

**Escanear una sola vez:** `/mesera` y `/cocina` tienen un botón **📲 Instalar app** debajo del ingreso. En Android/Chrome instala la app de una (si no aparece el aviso, menú ⋮ → **Instalar app** o **Agregar a pantalla principal**). En iPhone el botón muestra los pasos: Compartir → **Agregar a inicio**. Queda un ícono "Meseras" o "Cocina" y, como el celular guarda el nombre y la clave, **la app entra sola** al abrirla. Si se cambia la clave, pedirá la nueva una vez. La cocina además mantiene la pantalla encendida mientras está abierta. Como los navegadores no dejan sonar nada hasta que alguien toque la pantalla, al abrirla aparece **"Toca aquí para activar el sonido de pedidos"**: hay que tocarlo una vez al empezar el turno.

Para regenerar los QR: `marca/fuente/generar-qr.py`.

---

## WhatsApp automatizado (sin costo)

La línea del restaurante ya es **WhatsApp Business**. Desde la app, en *Herramientas para la empresa*:

- **Mensaje de bienvenida:** responde solo con el enlace de la carta cuando un cliente escribe.
- **Mensaje de ausencia:** fuera del horario, responde con el mismo enlace.
- **Respuestas rápidas:** por ejemplo `/carta` para enviar el enlace y `/recibido` para confirmar un pedido.

---

## Pendientes antes de la entrega final

- [ ] Cambiar `CONFIG.WHATSAPP` al número del negocio (`573106473181`); hoy está el número de prueba
- [ ] QR de pago real (`public/pago-qr.png`) y llave en `CONFIG.llavePago`
- [ ] `CONFIG.demo` en `false`
- [ ] Confirmar si se puede recoger en el local
- [ ] Confirmar si la porción aplica para todos los sabores
- [ ] Ingredientes o descripción de perros, salchipapas y picadas
- [ ] Dirección del local y horario
- [ ] Tarifas o zonas de domicilio
- [ ] Fotos de los platos
- [ ] Imagen para compartir el enlace (og.jpg)
- [ ] Revisar textos y precios con el dueño
- [x] Worker `pizzas-alex` en Cloudflare conectado al repositorio
- [x] QR que abre la carta (`qr/`)
- [x] Número de pedido del día y reporte (plan Plus)
- [x] Pantalla de cocina con impresión de tirillas (`/cocina`)
- [x] Toma de pedidos de meseras (`/mesera`)
- [ ] Configurar los secretos `REPORTE_CLAVE` y `MESERAS_CLAVE` en Cloudflare
- [ ] Comprar e instalar la impresora térmica de 58 mm USB
- [ ] Pruebas en Android, iPhone y navegador de Instagram

---

## Seguridad

- Cuentas de Cloudflare y GitHub con contraseña fuerte y **verificación en dos pasos**.
- No subir contraseñas ni datos privados a este repositorio.
- Lo ideal es que el repositorio sea **privado**.

---

Desarrollado por **Jorge Andrés Fortich Ordosgoitia**, ingeniero de sistemas.
