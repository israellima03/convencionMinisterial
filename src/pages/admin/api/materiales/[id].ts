import type { APIRoute } from "astro";
import { esRuta } from "../../../../lib/eventos";

export const prerender = false;

// DELETE /admin/api/materiales/ID
export const DELETE: APIRoute = async ({ locals, params }) => {
  if (!locals.usuario?.permisos.includes("materiales.gestionar")) {
    return Response.json({ error: "No tienes permiso para eliminar materiales." }, { status: 403 });
  }

  const { data: actual, error: errorLeer } = await locals.supabase
    .from("materiales")
    .select("archivoUrl")
    .eq("id", params.id!)
    .maybeSingle();

  if (errorLeer) return Response.json({ error: errorLeer.message }, { status: 500 });
  if (!actual) return Response.json({ error: "No se encontró el material." }, { status: 404 });

  const { error } = await locals.supabase.from("materiales").delete().eq("id", params.id!);
  if (error) return Response.json({ error: error.message }, { status: 500 });

  if (esRuta(actual.archivoUrl)) {
    await locals.supabase.storage.from("materiales").remove([actual.archivoUrl]);
  }
  return new Response(null, { status: 204 });
};