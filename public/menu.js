/* ==========================================================================
   SUPER PIZZAS ALEX · CONFIGURACIÓN Y CARTA
   Este es el ÚNICO archivo que normalmente hay que editar.
   - Precios: cambia el número después de  p:   (sin puntos: 28000 = $28.000)
   - Opciones con precio distinto: v:[...] son las opciones y pr:[...] sus precios, en el mismo orden
   - Plato destacado en "Para antojarse": agrega  f:1
   - Foto de un plato: sube la imagen a la carpeta public/ y agrega  img:"nombre.jpg"
   Revisa que cada línea termine en coma y que no se borren llaves { } ni corchetes [ ].
   ========================================================================== */

window.CONFIG = {
  // WhatsApp que recibe los pedidos: 57 + celular, sin espacios ni "+"
  // PRUEBA: número de Jorge. Número real de Pizzas Alex: "573106473181"
  WHATSAPP: "573234632125",
  // Llave o número de cuenta para transferencias (se muestra junto al QR de pago)
  llavePago: "LLAVE O NÚMERO DE LA CUENTA",
  // true = muestra la etiqueta "Versión demo" arriba. Ponlo en false al entregar.
  demo: true,
  // "plus"   = cada pedido lleva número del día (#1, #2…, se reinicia a medianoche)
  // "basico" = sin número de pedido
  plan: "plus",
  // Número de mesas del local (para la toma de pedidos de las meseras, plan Pro)
  mesas: 10
};

/* Tamaños de pizza: v son las opciones y pr sus precios, en el mismo orden */
const TAM = {t:"Elige el tamaño", v:["Porción","Mediana · 8 porciones","Mediana con borde de queso","Familiar · 12 porciones","Familiar con borde de queso"], pr:[5000,28000,35000,60000,75000]};
const PD = "Por porción, mediana (8 porciones) o familiar (12 porciones). Con o sin borde de queso.";

/* Grupos de la carta (g) y prefijo para el mensaje (pre) */
window.GROUPS = {pizzas:"Nuestras pizzas", rapida:"Comida rápida", inicio:"Para compartir", bebidas:"Bebidas"};

window.MENU = [
 {id:"pizzas", t:"Pizzas", g:"pizzas", pre:"Pizza", items:[
  {n:"Pepperoni", p:5000, d:PD, o:TAM, f:1},
  {n:"Hawaiana", p:5000, d:PD, o:TAM, f:1},
  {n:"Pollo con champiñones", p:5000, d:PD, o:TAM, f:1},
  {n:"Jamón", p:5000, d:PD, o:TAM},
  {n:"Chorizo", p:5000, d:PD, o:TAM}]},
 {id:"perros", t:"Perros", g:"rapida", pre:"Perro", items:[
  {n:"Sencillo", p:10000},
  {n:"Ranchero", p:12000},
  {n:"Suizo", p:15000},
  {n:"Doble salchicha", p:15000},
  {n:"Perro picada", p:15000, f:1}]},
 {id:"salchipapa", t:"Salchipapas", g:"rapida", pre:"Salchipapa", items:[
  {n:"Sencilla", p:12000},
  {n:"Ranchera", p:16000, f:1},
  {n:"Suiza", p:16000}]},
 {id:"picadas", t:"Picadas", g:"inicio", items:[
  {n:"Picada personal", p:17000},
  {n:"Picada para 2 personas", p:30000, f:1},
  {n:"Picada para 3 personas", p:40000},
  {n:"Picada familiar", p:60000, d:"Para 4 a 5 personas."}]},
 {id:"gaseosas", t:"Gaseosas y más", g:"bebidas", cp:1, items:[
  {n:"Gaseosa 400 ml", p:4000, o:{t:"Elige la bebida", v:["Coca-Cola","Kola Román","Cuatro"]}},
  {n:"Gaseosa 1.5 L", p:8000, o:{t:"Elige la bebida", v:["Coca-Cola","Kola Román","Cuatro"]}},
  {n:"Jinger", p:4000},
  {n:"Jugo Hit", p:4000},
  {n:"Soda Bretaña", p:4000},
  {n:"Agua Brisa", p:2500}]},
 {id:"cerveza", t:"Cerveza", g:"bebidas", cp:1, legal:1, items:[
  {n:"Cerveza nacional lata", p:3500}]}
];
