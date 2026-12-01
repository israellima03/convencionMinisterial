import type { APIRoute } from "astro";
import { esquemaRegistrado, campoCarnet } from "../../../lib/validacion";
import { COLUMNAS_REGISTRADO, mensajeErrorRegistro } from "../../../lib/registrados";

export const prerender = false;

// GET /admin/api/registrados              → { registrados, departamentos }
// GET /admin/api/registrados?carnet=1234  → { registrado } (null si no está)
export const GET: APIRoute = async ({ locals, url }) => {
  if (!locals.usuario?.permisos.includes("registrados.ver")) {
    return Response.json({ error: "No tienes permiso para ver los registrados." }, { status: 403 });
  }

  // A) Buscar UNA persona por carnet
  const carnetBuscado = url.searchParams.get("carnet");
  if (carnetBuscado !== null) {
    const resultado = campoCarnet.safeParse(carnetBuscado);
    if (!resultado.success) {
      return Response.json({ error: resultado.error.issues[0]?.message ?? "Carnet inválido." }, { status: 400 });
    }

    const { data, error } = await locals.supabase
      .from("registrados")
      .select(COLUMNAS_REGISTRADO)
      .eq("carnet", resultado.data)
      .maybeSingle();

    if (error) return Response.json({ error: error.message }, { status: 500 });
    return Response.json({ registrado: data }); // null = no está en el padrón (no es un error)
  }

  // B) La lista completa + los departamentos para los combos
  const [registrados, departamentos] = await Promise.all([
    locals.supabase
      .from("registrados")
      .select(COLUMNAS_REGISTRADO)
      .order("fechaRegistro", { ascending: false, nullsFirst: false }) // confirmados recientes primero
      .order("apellido")
      .order("nombre"),
    locals.supabase.from("departamentos").select("id, nombre").order("id"),
  ]);

  if (registrados.error) return Response.json({ error: registrados.error.message }, { status: 500 });
  if (departamentos.error) return Response.json({ error: departamentos.error.message }, { status: 500 });

  return Response.json({ registrados: registrados.data, departamentos: departamentos.data });
};

// POST /admin/api/registrados → persona NUEVA: se crea y se confirma su asistencia
export const POST: APIRoute = async ({ locals, request }) => {
  if (!locals.usuario?.permisos.includes("registrados.crear")) {
    return Response.json({ error: "No tienes permiso para registrar." }, { status: 403 });
  }

  let cuerpo: unknown;
  try {
    cuerpo = await request.json();
  } catch {
    return Response.json({ error: "Los datos no llegaron en formato JSON." }, { status: 400 });
  }

  const resultado = esquemaRegistrado.safeParse(cuerpo);
  if (!resultado.success) {
    return Response.json({ error: resultado.error.issues[0]?.message ?? "Datos inválidos." }, { status: 400 });
  }

  const { data, error } = await locals.supabase
    .from("registrados")
    .insert({
      ...resultado.data,
      registradoPor: locals.usuario.id,          // quién lo registró
      fechaRegistro: new Date().toISOString(),   // la hora la pone el SERVIDOR
    })
    .select(COLUMNAS_REGISTRADO)
    .single();

  if (error) {
    const { mensaje, estado } = mensajeErrorRegistro(error);
    return Response.json({ error: mensaje }, { status: estado });
  }
  return Response.json(data, { status: 201 });
};