/* ==========================================================================
   SUPER PIZZAS ALEX · Worker
   - Sirve la carta (carpeta public/) tal cual.
   - /api/pedido   → asigna el número de pedido del día (#1, #2, …).
                      Se reinicia cada medianoche, hora de Colombia.
   - /api/reporte  → pedidos por día (para el reporte mensual). Pide la clave
                      REPORTE_CLAVE, que se guarda como secreto en Cloudflare.
   - /api/reiniciar → vuelve a #1 el conteo de HOY (pruebas o inicio de turno).
                      Pide la misma clave. Los días anteriores no se tocan.
   ========================================================================== */
import { DurableObject } from "cloudflare:workers";

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

/* Nombre del contador. Cambiarlo arranca un contador nuevo desde cero
   (se usó para borrar los pedidos de prueba de la instalación). */
const CONTADOR = "contador-pizzas-alex";

/* Fecha de hoy en Colombia (UTC-5, sin horario de verano) → "2026-12-21" */
function hoyColombia(ahora = Date.now()) {
  return new Date(ahora - 5 * 3600 * 1000).toISOString().slice(0, 10);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/pedido" && request.method === "POST") {
      let id = "";
      try { id = String((await request.json()).id || "").slice(0, 40); } catch {}
      if (!/^[a-zA-Z0-9-]{8,40}$/.test(id)) return json({ error: "id inválido" }, 400);
      const contador = env.CONTADOR.get(env.CONTADOR.idFromName(CONTADOR));
      return json(await contador.siguiente(id));
    }

    if (url.pathname === "/api/reporte") {
      const clave = request.headers.get("x-clave") || "";
      if (!env.REPORTE_CLAVE) return json({ error: "Falta configurar la clave del reporte en Cloudflare." }, 503);
      if (clave !== env.REPORTE_CLAVE) return json({ error: "Clave incorrecta." }, 401);
      const contador = env.CONTADOR.get(env.CONTADOR.idFromName(CONTADOR));
      return json(await contador.reporte());
    }

    if (url.pathname === "/api/reiniciar" && request.method === "POST") {
      const clave = request.headers.get("x-clave") || "";
      if (!env.REPORTE_CLAVE) return json({ error: "Falta configurar la clave del reporte en Cloudflare." }, 503);
      if (clave !== env.REPORTE_CLAVE) return json({ error: "Clave incorrecta." }, 401);
      const contador = env.CONTADOR.get(env.CONTADOR.idFromName(CONTADOR));
      return json(await contador.reiniciarHoy());
    }

    if (url.pathname.startsWith("/api/")) return json({ error: "No encontrado" }, 404);
    return env.ASSETS.fetch(request);
  },
};

/* Un solo contador para todo el restaurante. Guarda:
   d:<fecha>   → cuántos números se dieron ese día
   ids:<fecha> → { idDelCarrito: número } para no dar dos números al mismo pedido */
export class Contador extends DurableObject {
  async siguiente(id) {
    const fecha = hoyColombia();
    const ids = (await this.ctx.storage.get("ids:" + fecha)) || {};
    if (ids[id]) return { numero: ids[id], fecha, repetido: true };

    const numero = ((await this.ctx.storage.get("d:" + fecha)) || 0) + 1;
    ids[id] = numero;
    await this.ctx.storage.put({ ["d:" + fecha]: numero, ["ids:" + fecha]: ids });

    // Limpia los ids de días anteriores (solo se necesitan los de hoy)
    const viejos = await this.ctx.storage.list({ prefix: "ids:" });
    const borrar = [...viejos.keys()].filter((k) => k !== "ids:" + fecha);
    if (borrar.length) await this.ctx.storage.delete(borrar);

    return { numero, fecha };
  }

  async reiniciarHoy() {
    const fecha = hoyColombia();
    await this.ctx.storage.delete(["d:" + fecha, "ids:" + fecha]);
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
