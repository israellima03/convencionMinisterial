import type { APIRoute } from "astro";
import { esquemaInforme } from "../../../../lib/validacion";
import {
  COLUMNAS_INFORME, prepararInforme, mensajeErrorInforme, videoExiste, armarFilaInforme,
} from "../../../../lib/informes";
import { esRuta } from "../../../../lib/eventos";

export const prerender = false;

const PERMISO = "informes.gestionar";

// PATCH /admin/api/informes/ID  (JSON + videoRuta nueva opcional + quitarVideo)
export const PATCH: APIRoute = async ({ locals, params, request }) => {
  if (!locals.usuario?.permisos.includes(PERMISO)) {
    return Response.json({ error: "No tienes permiso para gestionar informes." }, { status: 403 });
  }

  let cuerpo: Record<string, unknown>;
  try {
    cuerpo = await request.json();
  } catch {
    return Response.json({ error: "Los datos no llegaron en formato JSON." }, { status: 400 });
  }

  const resultado = esquemaInforme.safeParse(cuerpo);
  if (!resultado.success) {
    return Response.json({ error: resultado.error.issues[0]?.message ?? "Datos inválidos." }, { status: 400 });
  }

  const { data: actual, error: errorLeer } = await locals.supabase
    .from("informes")
    .select("videoUrl")
    .eq("id", params.id!)
    .maybeSingle();

  if (errorLeer) return Response.json({ error: errorLeer.message }, { status: 500 });
  if (!actual) return Response.json({ error: "No se encontró el informe." }, { status: 404 });

  // Decidir el video final: uno nuevo, quitarlo, o mantener el que tenía
  const videoNuevo = typeof cuerpo.videoRuta === "string" ? cuerpo.videoRuta : null;
  if (videoNuevo && !(await videoExiste(locals.supabase, videoNuevo))) {
    return Response.json({ error: "El video no llegó al almacenamiento. Intenta subirlo de nuevo." }, { status: 400 });
  }
  const videoFinal = videoNuevo ?? (cuerpo.quitarVideo === true ? null : actual.videoUrl);

  const armado = await armarFilaInforme(locals.supabase, resultado.data, videoFinal);
  if ("error" in armado) return Response.json({ error: armado.error }, { status: armado.estado });

  const { data, error } = await locals.supabase
    .from("informes")
    .update(armado.fila as never)
    .eq("id", params.id!)
    .select(COLUMNAS_INFORME)
    .maybeSingle();

  if (error) {
    if (videoNuevo) await locals.supabase.storage.from("videos").remove([videoNuevo]);
    const { mensaje, estado } = mensajeErrorInforme(error);
    return Response.json({ error: mensaje }, { status: estado });
  }
  if (!data) return Response.json({ error: "No se encontró el informe." }, { status: 404 });

  // Si el video viejo ya no se usa (cambió, se quitó o pasó a YouTube), borrarlo
  if (esRuta(actual.videoUrl) && actual.videoUrl !== data.videoUrl) {
    await locals.supabase.storage.from("videos").remove([actual.videoUrl]);
  }

  return Response.json(prepararInforme(data));
};

// DELETE /admin/api/informes/ID
export const DELETE: APIRoute = async ({ locals, params }) => {
  if (!locals.usuario?.permisos.includes(PERMISO)) {
    return Response.json({ error: "No tienes permiso para gestionar informes." }, { status: 403 });
  }

  const { data: actual, error: errorLeer } = await locals.supabase
    .from("informes")
    .select("videoUrl")
    .eq("id", params.id!)
    .maybeSingle();

  if (errorLeer) return Response.json({ error: errorLeer.message }, { status: 500 });
  if (!actual) return Response.json({ error: "No se encontró el informe." }, { status: 404 });

  const { error } = await locals.supabase.from("informes").delete().eq("id", params.id!);
  if (error) return Response.json({ error: error.message }, { status: 500 });

  if (esRuta(actual.videoUrl)) await locals.supabase.storage.from("videos").remove([actual.videoUrl]);
  return new Response(null, { status: 204 });
};