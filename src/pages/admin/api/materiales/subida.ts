import type { APIRoute } from "astro";
import { validarArchivoMaterial, extensionDe } from "../../../../lib/validacion";

export const prerender = false;

const UUID = /^[0-9a-f-]{36}$/i;

// POST /admin/api/materiales/subida  (JSON: eventoId, nombreArchivo, tamano)
// Devuelve una URL firmada para subir el archivo DIRECTO a Storage
export const POST: APIRoute = async ({ locals, request }) => {
  if (!locals.usuario?.permisos.includes("materiales.gestionar")) {
    return Response.json({ error: "No tienes permiso para subir materiales." }, { status: 403 });
  }

  let cuerpo: { eventoId?: unknown; nombreArchivo?: unknown; tamano?: unknown };
  try {
    cuerpo = await request.json();
  } catch {
    return Response.json({ error: "Los datos no llegaron en formato JSON." }, { status: 400 });
  }

  const eventoId = String(cuerpo.eventoId ?? "");
  const nombreArchivo = String(cuerpo.nombreArchivo ?? "");
  const tamano = Number(cuerpo.tamano ?? 0);

  if (!UUID.test(eventoId)) return Response.json({ error: "Evento inválido." }, { status: 400 });

  // Mismas reglas que en el navegador: tipo y tamaño
  const errorArchivo = validarArchivoMaterial({ name: nombreArchivo, size: tamano });
  if (errorArchivo) return Response.json({ error: errorArchivo }, { status: 400 });

  // ¿Existe el evento?
  const { data: evento } = await locals.supabase.from("eventos").select("id").eq("id", eventoId).maybeSingle();
  if (!evento) return Response.json({ error: "El evento ya no existe. Recarga la página." }, { status: 404 });

  // Ruta única dentro de la carpeta del evento
  const ruta = `eventos/${eventoId}/${crypto.randomUUID()}.${extensionDe(nombreArchivo)}`;

  const { data, error } = await locals.supabase.storage.from("materiales").createSignedUploadUrl(ruta);
  if (error) return Response.json({ error: `No se pudo preparar la subida: ${error.message}` }, { status: 500 });

  return Response.json({ ruta, url: data.signedUrl });
};