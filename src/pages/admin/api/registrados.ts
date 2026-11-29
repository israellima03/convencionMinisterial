import type { APIRoute } from "astro";
import { esquemaRegistrado } from "../../../lib/validacion";
import { COLUMNAS_REGISTRADO, mensajeErrorRegistro } from "../../../lib/registrados";

export const prerender = false;


// GET /admin/api/registrados → lista de registrados en JSON
export const GET: APIRoute = async ({ locals }) => {
  if (!locals.usuario?.permisos.includes("registrados.ver")) {
    return Response.json({ error: "No tienes permiso para ver los registrados." }, { status: 403 });
  }

  const { data, error } = await locals.supabase
    .from("registrados")
    .select(COLUMNAS_REGISTRADO)
    .order("fechaRegistro", { ascending: false }); // los más recientes primero

  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json(data);
};

// POST /admin/api/registrados → crea un registrado (recibe JSON)
export const POST: APIRoute = async ({ locals, request }) => {
  if (!locals.usuario?.permisos.includes("registrados.crear")) {
    return Response.json({ error: "No tienes permiso para registrar." }, { status: 403 });
  }

  // 1) Leer el JSON
  let cuerpo: unknown;
  try {
    cuerpo = await request.json();
  } catch {
    return Response.json({ error: "Los datos no llegaron en formato JSON." }, { status: 400 });
  }

  // 2) Validar con zod
  const resultado = esquemaRegistrado.safeParse(cuerpo);
  if (!resultado.success) {
    const mensaje = resultado.error.issues[0]?.message ?? "Datos inválidos.";
    return Response.json({ error: mensaje }, { status: 400 });
  }

  // 3) Guardar (registradoPor y fechaRegistro se llenan solos en la base)
  const { data, error } = await locals.supabase
    .from("registrados")
    .insert(resultado.data)
    .select(COLUMNAS_REGISTRADO)
    .single();

  if (error) {
    const { mensaje, estado } = mensajeErrorRegistro(error);
    return Response.json({ error: mensaje }, { status: estado });
  }
  return Response.json(data, { status: 201 });
};