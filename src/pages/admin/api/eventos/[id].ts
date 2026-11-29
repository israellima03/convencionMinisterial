import type { APIRoute } from "astro";
import { esquemaEvento } from "../../../../lib/validacion";
import { COLUMNAS_EVENTO, prepararEvento, mensajeErrorEvento, esRuta } from "../../../../lib/eventos";

export const prerender = false;

const PERMISO = "eventos.gestionar";

// PATCH /admin/api/eventos/ID (JSON)
export const PATCH: APIRoute = async ({ locals, params, request }) => {
  if (!locals.usuario?.permisos.includes(PERMISO)) {
    return Response.json({ error: "No tienes permiso para gestionar eventos." }, { status: 403 });
  }

  let cuerpo: unknown;
  try {
    cuerpo = await request.json();
  } catch {
    return Response.json({ error: "Los datos no llegaron en formato JSON." }, { status: 400 });
  }

  const resultado = esquemaEvento.safeParse(cuerpo);
  if (!resultado.success) {
    return Response.json({ error: resultado.error.issues[0]?.message ?? "Datos inválidos." }, { status: 400 });
  }

  const { data, error } = await locals.supabase
    .from("eventos")
    .update(resultado.data)
    .eq("id", params.id!)
    .select(COLUMNAS_EVENTO)
    .maybeSingle();

  if (error) {
    const { mensaje, estado } = mensajeErrorEvento(error);
    return Response.json({ error: mensaje }, { status: estado });
  }
  if (!data) return Response.json({ error: "No se encontró el evento." }, { status: 404 });

  return Response.json(prepararEvento(data));
};

// DELETE /admin/api/eventos/ID
export const DELETE: APIRoute = async ({ locals, params }) => {
  if (!locals.usuario?.permisos.includes(PERMISO)) {
    return Response.json({ error: "No tienes permiso para gestionar eventos." }, { status: 403 });
  }

  // Antes de borrar: las rutas de sus archivos
  const { data: actual, error: errorLeer } = await locals.supabase
    .from("eventos")
    .select("materiales ( archivoUrl )")
    .eq("id", params.id!)
    .maybeSingle();

  if (errorLeer) return Response.json({ error: errorLeer.message }, { status: 500 });
  if (!actual) return Response.json({ error: "No se encontró el evento." }, { status: 404 });

  // Borrar la fila (sus materiales se borran en CASCADA)
  const { error } = await locals.supabase.from("eventos").delete().eq("id", params.id!);
  if (error) return Response.json({ error: error.message }, { status: 500 });

  // Limpiar los archivos de Storage
  const archivos = actual.materiales.map((material) => material.archivoUrl).filter(esRuta);
  if (archivos.length) await locals.supabase.storage.from("materiales").remove(archivos);

  return new Response(null, { status: 204 });
};