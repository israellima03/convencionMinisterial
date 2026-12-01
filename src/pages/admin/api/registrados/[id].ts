import type { APIRoute } from "astro";
import { esquemaRegistradoEdicion } from "../../../../lib/validacion";
import { COLUMNAS_REGISTRADO, mensajeErrorRegistro } from "../../../../lib/registrados";

export const prerender = false;

// PATCH /admin/api/registrados/ID → corrige datos y, si confirmar = true, registra su asistencia
export const PATCH: APIRoute = async ({ locals, params, request }) => {
  if (!locals.usuario?.permisos.includes("registrados.editar")) {
    return Response.json({ error: "No tienes permiso para editar." }, { status: 403 });
  }

  let cuerpo: unknown;
  try {
    cuerpo = await request.json();
  } catch {
    return Response.json({ error: "Los datos no llegaron en formato JSON." }, { status: 400 });
  }

  const resultado = esquemaRegistradoEdicion.safeParse(cuerpo);
  if (!resultado.success) {
    const mensaje = resultado.error.issues[0]?.message ?? "Datos inválidos.";
    return Response.json({ error: mensaje }, { status: 400 });
  }

  // Separamos "confirmar" (no es una columna) del resto de los datos
  const { confirmar, ...datos } = resultado.data;

  const cambios = confirmar
    ? { ...datos, registradoPor: locals.usuario.id, fechaRegistro: new Date().toISOString() }
    : datos;

  let consulta = locals.supabase.from("registrados").update(cambios).eq("id", params.id!);

  // 🛡️ Al confirmar: SOLO si todavía no estaba confirmado (evita el doble registro)
  if (confirmar) consulta = consulta.is("fechaRegistro", null);

  const { data, error } = await consulta.select(COLUMNAS_REGISTRADO).maybeSingle();

  if (error) {
    const { mensaje, estado } = mensajeErrorRegistro(error);
    return Response.json({ error: mensaje }, { status: estado });
  }

  if (!data) {
    // ¿No existe, o alguien ya lo confirmó hace un momento?
    if (confirmar) {
      const { data: actual } = await locals.supabase
        .from("registrados")
        .select(COLUMNAS_REGISTRADO)
        .eq("id", params.id!)
        .maybeSingle();

      if (actual?.asistencia) {
        const quien = actual.registrador
          ? `${actual.registrador.nombre} ${actual.registrador.apellido}`
          : "otro usuario";
        return Response.json({ error: `Esta persona ya fue registrada por ${quien}.` }, { status: 409 });
      }
    }
    return Response.json({ error: "No se encontró el registrado." }, { status: 404 });
  }

  return Response.json(data);
};

// DELETE /admin/api/registrados/ID
export const DELETE: APIRoute = async ({ locals, params }) => {
  if (!locals.usuario?.permisos.includes("registrados.eliminar")) {
    return Response.json({ error: "No tienes permiso para eliminar." }, { status: 403 });
  }

  const { error, count } = await locals.supabase
    .from("registrados")
    .delete({ count: "exact" })
    .eq("id", params.id!);

  if (error) return Response.json({ error: error.message }, { status: 500 });
  if (count === 0) return Response.json({ error: "No se encontró el registrado." }, { status: 404 });

  return new Response(null, { status: 204 });
};