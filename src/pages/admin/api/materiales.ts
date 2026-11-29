import type { APIRoute } from "astro";
import { esquemaMaterial, tipoMaterial } from "../../../lib/validacion";
import { COLUMNAS_MATERIAL, prepararMaterial, mensajeErrorMaterial } from "../../../lib/eventos";

export const prerender = false;

// POST /admin/api/materiales  (JSON: eventoId, nombre, ruta)
export const POST: APIRoute = async ({ locals, request }) => {
  if (!locals.usuario?.permisos.includes("materiales.gestionar")) {
    return Response.json({ error: "No tienes permiso para subir materiales." }, { status: 403 });
  }

  let cuerpo: { eventoId?: unknown; nombre?: unknown; ruta?: unknown };
  try {
    cuerpo = await request.json();
  } catch {
    return Response.json({ error: "Los datos no llegaron en formato JSON." }, { status: 400 });
  }

  const resultado = esquemaMaterial.safeParse({ nombre: cuerpo.nombre });
  if (!resultado.success) {
    return Response.json({ error: resultado.error.issues[0]?.message ?? "Datos inválidos." }, { status: 400 });
  }

  const eventoId = String(cuerpo.eventoId ?? "");
  const ruta = String(cuerpo.ruta ?? "");
  const carpeta = `eventos/${eventoId}`;

  // La ruta DEBE estar dentro de la carpeta del evento (nadie puede "inventar" otra)
  if (!ruta.startsWith(`${carpeta}/`)) {
    return Response.json({ error: "Ruta de archivo inválida." }, { status: 400 });
  }

  // ¿El archivo realmente llegó a Storage? Y su tamaño REAL
  const nombreArchivo = ruta.slice(carpeta.length + 1);
  const { data: archivos } = await locals.supabase.storage
    .from("materiales")
    .list(carpeta, { search: nombreArchivo });

  const archivo = archivos?.find((a) => a.name === nombreArchivo);
  if (!archivo) {
    return Response.json({ error: "El archivo no llegó al almacenamiento. Intenta subirlo de nuevo." }, { status: 400 });
  }

  const tipo = tipoMaterial(ruta);
  if (!tipo) {
    await locals.supabase.storage.from("materiales").remove([ruta]);
    return Response.json({ error: "Tipo de archivo no permitido." }, { status: 400 });
  }

  const { data, error } = await locals.supabase
    .from("materiales")
    .insert({
      eventoId,
      nombre: resultado.data.nombre,
      tipo,
      archivoUrl: ruta,
      tamanoBytes: Number(archivo.metadata?.size) || null,
    })
    .select(COLUMNAS_MATERIAL)
    .single();

  if (error) {
    // No se guardó: borramos el archivo para no dejarlo huérfano
    await locals.supabase.storage.from("materiales").remove([ruta]);
    const { mensaje, estado } = mensajeErrorMaterial(error);
    return Response.json({ error: mensaje }, { status: estado });
  }

  return Response.json(prepararMaterial(data), { status: 201 });
};