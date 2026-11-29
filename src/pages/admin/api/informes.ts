import type { APIRoute } from "astro";
import { esquemaInforme } from "../../../lib/validacion";
import {
  COLUMNAS_INFORME, prepararInforme, mensajeErrorInforme, videoExiste, armarFilaInforme,
} from "../../../lib/informes";

export const prerender = false;

const PERMISO = "informes.gestionar";

// GET /admin/api/informes → { informes, registrados }
export const GET: APIRoute = async ({ locals }) => {
  if (!locals.usuario?.permisos.includes(PERMISO)) {
    return Response.json({ error: "No tienes permiso para gestionar informes." }, { status: 403 });
  }

  const informes = await locals.supabase.from("informes").select(COLUMNAS_INFORME).order("ministerio");
  if (informes.error) return Response.json({ error: informes.error.message }, { status: 500 });

  // La lista de registrados solo si el usuario puede verlos
  let registrados: { id: string; nombre: string; apellido: string; iglesia: string }[] = [];
  if (locals.usuario.permisos.includes("registrados.ver")) {
    const { data } = await locals.supabase
      .from("registrados")
      .select("id, nombre, apellido, iglesia")
      .order("apellido")
      .order("nombre");
    registrados = data ?? [];
  }

  return Response.json({ informes: informes.data.map(prepararInforme), registrados });
};

// POST /admin/api/informes  (JSON: datos del formulario + videoRuta opcional)
export const POST: APIRoute = async ({ locals, request }) => {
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

  // ¿Viene un video recién subido? Comprobar que existe
  const videoRuta = typeof cuerpo.videoRuta === "string" ? cuerpo.videoRuta : null;
  if (videoRuta && !(await videoExiste(locals.supabase, videoRuta))) {
    return Response.json({ error: "El video no llegó al almacenamiento. Intenta subirlo de nuevo." }, { status: 400 });
  }

  const armado = await armarFilaInforme(locals.supabase, resultado.data, videoRuta);
  if ("error" in armado) return Response.json({ error: armado.error }, { status: armado.estado });

  const { data, error } = await locals.supabase
    .from("informes")
    .insert(armado.fila as never)
    .select(COLUMNAS_INFORME)
    .single();

  if (error) {
    if (videoRuta) await locals.supabase.storage.from("videos").remove([videoRuta]);
    const { mensaje, estado } = mensajeErrorInforme(error);
    return Response.json({ error: mensaje }, { status: estado });
  }

  return Response.json(prepararInforme(data), { status: 201 });
};