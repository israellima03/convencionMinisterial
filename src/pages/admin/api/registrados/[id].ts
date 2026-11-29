import type { APIRoute } from "astro";
import { esquemaRegistrado } from "../../../../lib/validacion";
import { COLUMNAS_REGISTRADO, mensajeErrorRegistro } from "../../../../lib/registrados";

export const prerender = false;

// PATCH /admin/api/registrados/ID → edita un registrado (recibe JSON)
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

  // Mismas reglas que al registrar
  const resultado = esquemaRegistrado.safeParse(cuerpo);
  if (!resultado.success) {
    const mensaje = resultado.error.issues[0]?.message ?? "Datos inválidos.";
    return Response.json({ error: mensaje }, { status: 400 });
  }

  const { data, error } = await locals.supabase
    .from("registrados")
    .update(resultado.data)
    .eq("id", params.id!)
    .select(COLUMNAS_REGISTRADO)
    .maybeSingle();

  if (error) {
    const { mensaje, estado } = mensajeErrorRegistro(error);
    return Response.json({ error: mensaje }, { status: estado });
  }
  if (!data) return Response.json({ error: "No se encontró el registrado." }, { status: 404 });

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