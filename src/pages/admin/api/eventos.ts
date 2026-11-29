import type { APIRoute } from "astro";
import { esquemaEvento } from "../../../lib/validacion";
import { COLUMNAS_EVENTO, prepararEvento, mensajeErrorEvento } from "../../../lib/eventos";

export const prerender = false;

const PERMISO = "eventos.gestionar";

// GET /admin/api/eventos → { eventos, expositores }
export const GET: APIRoute = async ({ locals }) => {
  if (!locals.usuario?.permisos.includes(PERMISO)) {
    return Response.json({ error: "No tienes permiso para gestionar eventos." }, { status: 403 });
  }

  // Dos consultas a la vez
  const [eventos, expositores] = await Promise.all([
    locals.supabase
      .from("eventos")
      .select(COLUMNAS_EVENTO)
      .order("fecha")
      .order("horaInicio")
      .order("createdAt", { referencedTable: "materiales" }),
    locals.supabase.from("expositores").select("id, nombre, apellido").order("apellido").order("nombre"),
  ]);

  if (eventos.error) return Response.json({ error: eventos.error.message }, { status: 500 });
  if (expositores.error) return Response.json({ error: expositores.error.message }, { status: 500 });

  return Response.json({
    eventos: eventos.data.map(prepararEvento),
    expositores: expositores.data,
  });
};

// POST /admin/api/eventos (JSON)
export const POST: APIRoute = async ({ locals, request }) => {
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
    .insert(resultado.data)
    .select(COLUMNAS_EVENTO)
    .single();

  if (error) {
    const { mensaje, estado } = mensajeErrorEvento(error);
    return Response.json({ error: mensaje }, { status: estado });
  }
  return Response.json(prepararEvento(data), { status: 201 });
};