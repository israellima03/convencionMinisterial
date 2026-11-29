import type { APIRoute } from "astro";
import { validarVideo, extensionDe } from "../../../../lib/validacion";

export const prerender = false;

// POST /admin/api/informes/subida  (JSON: nombreArchivo, tamano)
export const POST: APIRoute = async ({ locals, request }) => {
  if (!locals.usuario?.permisos.includes("informes.gestionar")) {
    return Response.json({ error: "No tienes permiso para subir videos." }, { status: 403 });
  }

  let cuerpo: { nombreArchivo?: unknown; tamano?: unknown };
  try {
    cuerpo = await request.json();
  } catch {
    return Response.json({ error: "Los datos no llegaron en formato JSON." }, { status: 400 });
  }

  const nombreArchivo = String(cuerpo.nombreArchivo ?? "");
  const tamano = Number(cuerpo.tamano ?? 0);

  const errorVideo = validarVideo({ name: nombreArchivo, size: tamano });
  if (errorVideo || tamano === 0) {
    return Response.json({ error: errorVideo ?? "Elige el video." }, { status: 400 });
  }

  const ruta = `informes/${crypto.randomUUID()}.${extensionDe(nombreArchivo)}`;
  const { data, error } = await locals.supabase.storage.from("videos").createSignedUploadUrl(ruta);
  if (error) return Response.json({ error: `No se pudo preparar la subida: ${error.message}` }, { status: 500 });

  return Response.json({ ruta, url: data.signedUrl });
};