import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import type { DatosInforme } from "./validacion";
import { urlPublica } from "./consultas";

export const COLUMNAS_INFORME =
  "id, titulo, ministerio, encargadoId, encargadoNombre, encargadoApellido, encargadoCargo, fuente, youtubeUrl, videoUrl, createdAt";

type FilaInforme = {
  id: string;
  titulo: string;
  ministerio: string;
  encargadoId: string | null;
  encargadoNombre: string | null;
  encargadoApellido: string | null;
  encargadoCargo: string;
  fuente: "youtube" | "archivo";
  youtubeUrl: string | null;
  videoUrl: string | null;
  createdAt: string;
};

/** Agrega el enlace público del video subido */
export function prepararInforme(informe: FilaInforme) {
  return { ...informe, videoPublico: urlPublica("videos", informe.videoUrl) };
}

export function mensajeErrorInforme(error: { code?: string; message: string }) {
  if (error.code === "23505") return { mensaje: "Ya existe un informe para ese ministerio.", estado: 409 };
  if (error.code === "23514") return { mensaje: "Algún dato no cumple las reglas. Revisa el formulario.", estado: 400 };
  return { mensaje: error.message, estado: 500 };
}

/** ¿El video realmente está en Storage? (dentro de la carpeta "informes/") */
export async function videoExiste(supabase: SupabaseClient<Database>, ruta: string): Promise<boolean> {
  if (!ruta.startsWith("informes/")) return false;
  const nombre = ruta.slice("informes/".length);
  const { data } = await supabase.storage.from("videos").list("informes", { search: nombre });
  return Boolean(data?.some((archivo) => archivo.name === nombre));
}

/**
 * Arma la fila a guardar a partir de los datos validados:
 * - encargado registrado → copia su nombre y apellido (la landing no puede leer "registrados")
 * - según la fuente, deja YouTube o el video subido
 */
export async function armarFilaInforme(
  supabase: SupabaseClient<Database>,
  datos: DatosInforme,
  videoUrl: string | null,
): Promise<{ fila: Record<string, unknown> } | { error: string; estado: number }> {
  let encargado: { encargadoId: string | null; encargadoNombre: string; encargadoApellido: string };

  if (datos.modoEncargado === "registrado") {
    const { data: persona } = await supabase
      .from("registrados")
      .select("id, nombre, apellido")
      .eq("id", datos.encargadoId!)
      .maybeSingle();

    if (!persona) return { error: "El encargado elegido ya no está registrado. Recarga la página.", estado: 400 };
    encargado = { encargadoId: persona.id, encargadoNombre: persona.nombre, encargadoApellido: persona.apellido };
  } else {
    const limpiar = (texto?: string) => (texto ?? "").trim().replace(/\s+/g, " ");
    encargado = {
      encargadoId: null,
      encargadoNombre: limpiar(datos.encargadoNombre),
      encargadoApellido: limpiar(datos.encargadoApellido),
    };
  }

  return {
    fila: {
      titulo: datos.titulo,
      ministerio: datos.ministerio,
      ...encargado,
      encargadoCargo: datos.encargadoCargo,
      fuente: datos.fuente,
      youtubeUrl: datos.fuente === "youtube" ? datos.youtubeUrl : null,
      videoUrl: datos.fuente === "archivo" ? videoUrl : null,
    },
  };
}