import type { APIRoute } from "astro";
import { COLUMNAS_REGISTRADO } from "../../../../../lib/registrados";

export const prerender = false;

// DELETE /admin/api/registrados/ID/asistencia → ANULA el registro de asistencia:
// vuelve a "Pendiente", como si nunca se hubiera registrado (sus datos se conservan)
export const DELETE: APIRoute = async ({ locals, params }) => {
  // Solo quien puede ELIMINAR (el administrador) puede anular
  if (!locals.usuario?.permisos.includes("registrados.eliminar")) {
    return Response.json({ error: "Solo el administrador puede anular un registro." }, { status: 403 });
  }

  const { data, error } = await locals.supabase
    .from("registrados")
    .update({ registradoPor: null, fechaRegistro: null })
    .eq("id", params.id!)
    .not("fechaRegistro", "is", null) // solo si estaba registrado
    .select(COLUMNAS_REGISTRADO)
    .maybeSingle();

  if (error) return Response.json({ error: error.message }, { status: 500 });
  if (!data) return Response.json({ error: "No se encontró, o ya estaba pendiente." }, { status: 404 });

  return Response.json(data);
};
