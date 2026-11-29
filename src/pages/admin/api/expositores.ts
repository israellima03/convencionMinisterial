import type { APIRoute } from "astro";
import { esquemaExpositor, validarFoto } from "../../../lib/validacion";
import {
  COLUMNAS_EXPOSITOR, prepararExpositor, leerTextos, leerFoto,
  rutaNuevaFoto, mensajeErrorExpositor,
} from "../../../lib/expositores";

export const prerender = false;

const PERMISO = "expositores.gestionar";

// GET /admin/api/expositores
export const GET: APIRoute = async ({ locals }) => {
  if (!locals.usuario?.permisos.includes(PERMISO)) {
    return Response.json({ error: "No tienes permiso para gestionar expositores." }, { status: 403 });
  }

  const { data, error } = await locals.supabase
    .from("expositores")
    .select(COLUMNAS_EXPOSITOR)
    .order("apellido")
    .order("nombre");

  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json(data.map(prepararExpositor));
};

// POST /admin/api/expositores  (recibe FormData: textos + foto)
export const POST: APIRoute = async ({ locals, request }) => {
  if (!locals.usuario?.permisos.includes(PERMISO)) {
    return Response.json({ error: "No tienes permiso para gestionar expositores." }, { status: 403 });
  }

  let datos: FormData;
  try {
    datos = await request.formData();
  } catch {
    return Response.json({ error: "No se pudieron leer los datos del formulario." }, { status: 400 });
  }

  // 1) Validar textos
  const resultado = esquemaExpositor.safeParse(leerTextos(datos));
  if (!resultado.success) {
    return Response.json({ error: resultado.error.issues[0]?.message ?? "Datos inválidos." }, { status: 400 });
  }

  // 2) Validar foto
  const foto = leerFoto(datos);
  const errorFoto = validarFoto(foto);
  if (errorFoto) return Response.json({ error: errorFoto }, { status: 400 });

  // 3) Subir la foto (si hay)
  let fotoUrl: string | null = null;
  if (foto) {
    fotoUrl = rutaNuevaFoto(foto.type);
    const { error } = await locals.supabase.storage
      .from("fotos")
      .upload(fotoUrl, foto, { contentType: foto.type });
    if (error) {
      return Response.json({ error: `No se pudo subir la foto: ${error.message}` }, { status: 500 });
    }
  }

  // 4) Guardar el expositor
  const { data, error } = await locals.supabase
    .from("expositores")
    .insert({ ...resultado.data, fotoUrl })
    .select(COLUMNAS_EXPOSITOR)
    .single();

  if (error) {
    // Si no se guardó, borramos la foto para no dejar archivos huérfanos
    if (fotoUrl) await locals.supabase.storage.from("fotos").remove([fotoUrl]);
    const { mensaje, estado } = mensajeErrorExpositor(error);
    return Response.json({ error: mensaje }, { status: estado });
  }

  return Response.json(prepararExpositor(data), { status: 201 });
};