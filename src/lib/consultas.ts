import type { QueryData } from "@supabase/supabase-js";
import { supabase } from "./supabase";

type Bucket = "materiales" | "fotos" | "videos";

/**
 * En la base guardamos la RUTA del archivo dentro del bucket (ej: "conferencia-1.pdf").
 * Esta función la convierte en un enlace público para el navegador.
 * Si ya es un enlace completo (https://...), lo deja igual.
 */
export function urlPublica(
  bucket: Bucket,
  ruta: string | null,
  descargar = false,
): string | null {
  if (!ruta) return null;
  if (ruta.startsWith("http")) return ruta;

  return supabase.storage.from(bucket).getPublicUrl(ruta, { download: descargar }).data.publicUrl;
}

// ---------------------------------------------------------------
//  EVENTOS (con su expositor y sus materiales)
// ---------------------------------------------------------------
function consultaEventos() {
  return supabase
    .from("eventos")
    .select(`
      id,
      titulo,
      fecha,
      horaInicio,
      expositor:expositores ( id, nombre, apellido, cargo, fotoUrl ),
      materiales ( id, nombre, tipo, archivoUrl, tamanoBytes )
    `)
    .order("fecha")
    .order("horaInicio")
    .order("createdAt", { referencedTable: "materiales" });
}

// El tipo de cada fila lo deduce TypeScript a partir de la consulta
type FilaEvento = QueryData<ReturnType<typeof consultaEventos>>[number];

export async function obtenerEventos() {
  const { data, error } = await consultaEventos();

  if (error) {
    console.error("Error al cargar eventos:", error.message);
    return null; // el componente mostrará un aviso
  }

  return data.map((evento: FilaEvento) => ({
    ...evento,
    horaInicio: evento.horaInicio.slice(0, 5), // "19:00:00" → "19:00"
    expositor: evento.expositor && {
      ...evento.expositor,
      fotoUrl: urlPublica("fotos", evento.expositor.fotoUrl),
    },
    materiales: evento.materiales.map((material) => ({
      ...material,
      archivoUrl: urlPublica("materiales", material.archivoUrl, true) ?? "#",
    })),
  }));
}

// ---------------------------------------------------------------
//  INFORMES
// ---------------------------------------------------------------
export async function obtenerInformes() {
  const { data, error } = await supabase
    .from("informes")
    .select(
      "id, titulo, ministerio, encargadoNombre, encargadoApellido, encargadoCargo, fuente, youtubeUrl, videoUrl",
    )
    .order("ministerio");

  if (error) {
    console.error("Error al cargar informes:", error.message);
    return null;
  }

  return data.map((informe) => ({
    ...informe,
    videoUrl: urlPublica("videos", informe.videoUrl),
  }));
}