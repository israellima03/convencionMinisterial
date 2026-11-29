import type { APIRoute } from "astro";
import { esquemaExpositor, validarFoto } from "../../../../lib/validacion";
import {
  COLUMNAS_EXPOSITOR, prepararExpositor, leerTextos, leerFoto,
  rutaNuevaFoto, mensajeErrorExpositor,
} from "../../../../lib/expositores";

export const prerender = false;

const PERMISO = "expositores.gestionar";
const esRuta = (valor: string | null): valor is string => Boolean(valor && !valor.startsWith("http"));

// PATCH /admin/api/expositores/ID  (FormData: textos + foto nueva opcional + quitarFoto)
export const PATCH: APIRoute = async ({ locals, params, request }) => {
  if (!locals.usuario?.permisos.includes(PERMISO)) {
    return Response.json({ error: "No tienes permiso para gestionar expositores." }, { status: 403 });
  }

  let datos: FormData;
  try {
    datos = await request.formData();
  } catch {
    return Response.json({ error: "No se pudieron leer los datos del formulario." }, { status: 400 });
  }

  const resultado = esquemaExpositor.safeParse(leerTextos(datos));
  if (!resultado.success) {
    return Response.json({ error: resultado.error.issues[0]?.message ?? "Datos inválidos." }, { status: 400 });
  }

  const foto = leerFoto(datos);
  const errorFoto = validarFoto(foto);
  if (errorFoto) return Response.json({ error: errorFoto }, { status: 400 });

  const quitarFoto = datos.get("quitarFoto") === "true";

  // ¿Qué foto tiene ahora?
  const { data: actual, error: errorLeer } = await locals.supabase
    .from("expositores")
    .select("fotoUrl")
    .eq("id", params.id!)
    .maybeSingle();

  if (errorLeer) return Response.json({ error: errorLeer.message }, { status: 500 });
  if (!actual) return Response.json({ error: "No se encontró el expositor." }, { status: 404 });

  // Decidir la foto final: nueva, quitada, o la misma
  let fotoUrl = actual.fotoUrl;
  let fotoSubida: string | null = null;

  if (foto) {
    fotoSubida = rutaNuevaFoto(foto.type);
    const { error } = await locals.supabase.storage
      .from("fotos")
      .upload(fotoSubida, foto, { contentType: foto.type });
    if (error) {
      return Response.json({ error: `No se pudo subir la foto: ${error.message}` }, { status: 500 });
    }
    fotoUrl = fotoSubida;
  } else if (quitarFoto) {
    fotoUrl = null;
  }

  const { data, error } = await locals.supabase
    .from("expositores")
    .update({ ...resultado.data, fotoUrl })
    .eq("id", params.id!)
    .select(COLUMNAS_EXPOSITOR)
    .maybeSingle();

  if (error) {
    if (fotoSubida) await locals.supabase.storage.from("fotos").remove([fotoSubida]);
    const { mensaje, estado } = mensajeErrorExpositor(error);
    return Response.json({ error: mensaje }, { status: estado });
  }
  if (!data) return Response.json({ error: "No se encontró el expositor." }, { status: 404 });

  // Si la foto cambió o se quitó, borramos la vieja del almacenamiento
  if (esRuta(actual.fotoUrl) && actual.fotoUrl !== fotoUrl) {
    await locals.supabase.storage.from("fotos").remove([actual.fotoUrl]);
  }

  return Response.json(prepararExpositor(data));
};

// DELETE /admin/api/expositores/ID
export const DELETE: APIRoute = async ({ locals, params }) => {
  if (!locals.usuario?.permisos.includes(PERMISO)) {
    return Response.json({ error: "No tienes permiso para gestionar expositores." }, { status: 403 });
  }

  // Antes de borrar: su foto y los archivos de los materiales de sus eventos
  const { data: actual, error: errorLeer } = await locals.supabase
    .from("expositores")
    .select("fotoUrl, eventos ( materiales ( archivoUrl ) )")
    .eq("id", params.id!)
    .maybeSingle();

  if (errorLeer) return Response.json({ error: errorLeer.message }, { status: 500 });
  if (!actual) return Response.json({ error: "No se encontró el expositor." }, { status: 404 });

  // Borrar la fila (eventos y materiales se borran en CASCADA)
  const { error } = await locals.supabase.from("expositores").delete().eq("id", params.id!);
  if (error) return Response.json({ error: error.message }, { status: 500 });

  // Limpiar los archivos de Storage
  const archivosMateriales = actual.eventos
    .flatMap((evento) => evento.materiales.map((material) => material.archivoUrl))
    .filter(esRuta);

  if (esRuta(actual.fotoUrl)) await locals.supabase.storage.from("fotos").remove([actual.fotoUrl]);
  if (archivosMateriales.length) await locals.supabase.storage.from("materiales").remove(archivosMateriales);

  return new Response(null, { status: 204 });
};