/* ==========================================================================
   SUPER PIZZAS ALEX · Worker
   - Sirve la carta (carpeta public/) tal cual.
   - /api/pedido          → asigna el número de pedido del día (#1, #2, …) y
                            guarda el pedido para la pantalla de cocina.
                            El conteo vuelve a #1 cada medianoche, hora de Colombia.
   - /api/mesa            → pedido tomado por una mesera desde /mesera (con clave).
   - /api/cocina          → pedidos de HOY para la pantalla /cocina (con clave).
   - /api/cocina/marcar   → marca un pedido como impreso (con clave).
   - /api/reporte         → pedidos por día, para el reporte mensual (con clave).
   - /api/reiniciar       → vuelve a #1 el conteo de HOY y borra los pedidos de
                            hoy (pruebas o inicio de turno). Con clave.
   Claves (secretos en Cloudflare):
   - REPORTE_CLAVE  → la del dueño: reporte, reiniciar, cocina y meseras.
   - MESERAS_CLAVE  → la del equipo: solo meseras y cocina (no ve el reporte).

   Privacidad: los datos del cliente (nombre, dirección) se guardan solo
   durante el día. Al llegar el primer pedido del día siguiente se borran.
   ========================================================================== */
import { DurableObject } from "cloudflare:workers";

/* Nombre del contador. Cambiarlo arranca un contador nuevo desde cero. */
const CONTADOR = "contador-pizzas-alex";

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

/* Fecha de hoy en Colombia (UTC-5, sin horario de verano) → "2026-12-21" */
function hoyColombia(ahora = Date.now()) {
  return new Date(ahora - 5 * 3600 * 1000).toISOString().slice(0, 10);
}

/* Deja el pedido con solo los campos esperados y tamaños razonables */
const txt = (v, n) => String(v ?? "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n);
const ent = (v, min, max) => Math.min(max, Math.max(min, Math.round(Number(v) || 0)));
function limpiarPedido(p, tipo = "domicilio") {
  if (!p || typeof p !== "object" || !Array.isArray(p.items) || !p.items.length) return null;
  const base = {
    tipo,
    items: p.items.slice(0, 40).map((i) => ({
      c: ent(i.c, 1, 99), n: txt(i.n, 70), o: txt(i.o, 70), nota: txt(i.nota, 140), p: ent(i.p, 0, 10000000),
    })),
    total: ent(p.total, 0, 100000000),
  };
  if (tipo === "mesa") return { ...base, mesa: txt(p.mesa, 12) || "?", mesera: txt(p.mesera, 30), nota: txt(p.nota, 140) };
  return {
    ...base,
    nombre: txt(p.nombre, 60),
    entrega: p.entrega === "Domicilio" ? "Domicilio" : "Recoger en el local",
    dir: txt(p.dir, 140),
    ref: txt(p.ref, 140),
    hora: txt(p.hora, 30),
    pago: p.pago === "Transferencia" ? "Transferencia" : "Efectivo",
  };
}

/* Revisa la clave. equipo=true deja entrar también con la clave de meseras. */
function conClave(request, env, equipo = false) {
  if (!env.REPORTE_CLAVE) return json({ error: "Falta configurar la clave (REPORTE_CLAVE) en Cloudflare." }, 503);
  const c = request.headers.get("x-clave") || "";
  if (c && c === env.REPORTE_CLAVE) return null;
  if (equipo && env.MESERAS_CLAVE && c === env.MESERAS_CLAVE) return null;
  return json({ error: "Clave incorrecta." }, 401);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const contador = () => env.CONTADOR.get(env.CONTADOR.idFromName(CONTADOR));

    if (url.pathname === "/api/pedido" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch {}
      const id = String(body.id || "").slice(0, 40);
      if (!/^[a-zA-Z0-9-]{8,40}$/.test(id)) return json({ error: "id inválido" }, 400);
      return json(await contador().siguiente(id, limpiarPedido(body.pedido)));
    }

    if (url.pathname === "/api/mesa" && request.method === "POST") {
      const no = conClave(request, env, true); if (no) return no;
      let body = {};
      try { body = await request.json(); } catch {}
      const id = String(body.id || "").slice(0, 40);
      if (!/^[a-zA-Z0-9-]{8,40}$/.test(id)) return json({ error: "id inválido" }, 400);
      const pedido = limpiarPedido(body.pedido, "mesa");
      if (!pedido) return json({ error: "El pedido está vacío." }, 400);
      return json(await contador().siguiente("m-" + id, pedido));
    }

    if (url.pathname === "/api/acceso" && request.method === "GET") {
      return conClave(request, env, true) || json({ ok: true });
    }

    if (url.pathname === "/api/cocina" && request.method === "GET") {
      return conClave(request, env, true) || json(await contador().pedidosHoy());
    }

    if (url.pathname === "/api/cocina/marcar" && request.method === "POST") {
      const no = conClave(request, env, true); if (no) return no;
      let body = {};
      try { body = await request.json(); } catch {}
      return json(await contador().marcar(ent(body.numero, 1, 100000), body.estado === "nuevo" ? "nuevo" : "impreso"));
    }

    if (url.pathname === "/api/reporte") {
      return conClave(request, env) || json(await contador().reporte());
    }

    if (url.pathname === "/api/reiniciar" && request.method === "POST") {
      return conClave(request, env) || json(await contador().reiniciarHoy());
    }

    if (url.pathname.startsWith("/api/")) return json({ error: "No encontrado" }, 404);
    return env.ASSETS.fetch(request);
  },
};

/* Un solo contador para todo el restaurante. Guarda:
   d:<fecha>          → cuántos números se dieron ese día (para el reporte; se conserva)
   ids:<fecha>        → { idDelCarrito: número } para no dar dos números al mismo pedido
   o:<fecha>:<número> → el pedido completo, para la pantalla de cocina (solo el día) */
export class Contador extends DurableObject {
  async siguiente(id, pedido) {
    const fecha = hoyColombia();
    const ids = (await this.ctx.storage.get("ids:" + fecha)) || {};
    const clave = (n) => `o:${fecha}:${String(n).padStart(4, "0")}`;

    // El mismo carrito enviado otra vez: conserva el número y actualiza el pedido
    if (ids[id]) {
      const numero = ids[id];
      if (pedido) {
        const o = (await this.ctx.storage.get(clave(numero))) || { numero, creado: Date.now(), estado: "nuevo" };
        if (o.pedido && JSON.stringify(o.pedido) !== JSON.stringify(pedido) && o.estado === "impreso") o.cambiado = true;
        o.pedido = pedido; o.actualizado = Date.now();
        await this.ctx.storage.put(clave(numero), o);
      }
      return { numero, fecha, repetido: true };
    }

    const numero = ((await this.ctx.storage.get("d:" + fecha)) || 0) + 1;
    ids[id] = numero;
    const lote = { ["d:" + fecha]: numero, ["ids:" + fecha]: ids };
    if (pedido) lote[clave(numero)] = { numero, creado: Date.now(), estado: "nuevo", pedido };
    await this.ctx.storage.put(lote);

    // Borra los datos de clientes de días anteriores (privacidad)
    const viejos = [
      ...(await this.ctx.storage.list({ prefix: "ids:" })).keys(),
      ...(await this.ctx.storage.list({ prefix: "o:" })).keys(),
    ].filter((k) => !k.startsWith("ids:" + fecha) && !k.startsWith("o:" + fecha + ":"));
    for (let i = 0; i < viejos.length; i += 100) await this.ctx.storage.delete(viejos.slice(i, i + 100));

    return { numero, fecha };
  }

  async pedidosHoy() {
    const fecha = hoyColombia();
    const lista = await this.ctx.storage.list({ prefix: `o:${fecha}:` });
    return { fecha, pedidos: [...lista.values()].reverse() };
  }

  async marcar(numero, estado) {
    const k = `o:${hoyColombia()}:${String(numero).padStart(4, "0")}`;
    const o = await this.ctx.storage.get(k);
    if (!o) return { ok: false };
    o.estado = estado; o.cambiado = false;
    if (estado === "impreso") o.impreso = Date.now();
    await this.ctx.storage.put(k, o);
    return { ok: true };
  }

  async reiniciarHoy() {
    const fecha = hoyColombia();
    const hoy = [...(await this.ctx.storage.list({ prefix: `o:${fecha}:` })).keys()];
    const borrar = ["d:" + fecha, "ids:" + fecha, ...hoy];
    for (let i = 0; i < borrar.length; i += 100) await this.ctx.storage.delete(borrar.slice(i, i + 100));
    return { ok: true, fecha };
  }

  async reporte() {
    const dias = await this.ctx.storage.list({ prefix: "d:" });
    return {
      hoy: hoyColombia(),
      dias: [...dias].map(([k, v]) => ({ fecha: k.slice(2), pedidos: v })),
    };
  }
}
