import { urlPublica } from "./consultas";

// Evento + su expositor + sus materiales
export const COLUMNAS_EVENTO = `
  id, titulo, fecha, horaInicio, expositorId,
  expositor:expositores ( id, nombre, apellido ),
  materiales ( id, nombre, tipo, archivoUrl, tamanoBytes, createdAt )
`;

export const COLUMNAS_MATERIAL = "id, nombre, tipo, archivoUrl, tamanoBytes, createdAt";

type FilaMaterial = {
  id: string;
  nombre: string;
  tipo: string;
  archivoUrl: string;
  tamanoBytes: number | null;
  createdAt: string;
};

type FilaEvento = {
  id: string;
  titulo: string;
  fecha: string;
  horaInicio: string;
  expositorId: string;
  expositor: { id: string; nombre: string; apellido: string } | null;
  materiales: FilaMaterial[];
};

/** Agrega el enlace de descarga al material */
export function prepararMaterial(material: FilaMaterial) {
  return { ...material, url: urlPublica("materiales", material.archivoUrl, true) };
}

/** "19:00:00" → "19:00" y materiales con enlace */
export function prepararEvento(evento: FilaEvento) {
  return {
    ...evento,
    horaInicio: evento.horaInicio.slice(0, 5),
    materiales: evento.materiales.map(prepararMaterial),
  };
}

export function mensajeErrorEvento(error: { code?: string; message: string }) {
  if (error.code === "23505") {
    return { mensaje: "Ya hay un evento programado ese día a esa hora.", estado: 409 };
  }
  if (error.code === "23503") {
    return { mensaje: "El expositor elegido ya no existe. Recarga la página.", estado: 400 };
  }
  if (error.code === "23514") {
    return { mensaje: "Algún dato no cumple las reglas. Revisa el formulario.", estado: 400 };
  }
  return { mensaje: error.message, estado: 500 };
}

export function mensajeErrorMaterial(error: { code?: string; message: string }) {
  if (error.code === "23505") {
    return { mensaje: "Ya hay un material con ese nombre en este evento.", estado: 409 };
  }
  if (error.code === "23503") {
    return { mensaje: "El evento ya no existe. Recarga la página.", estado: 400 };
  }
  return { mensaje: error.message, estado: 500 };
}

/** ¿Es una ruta de Storage (y no un enlace completo)? */
export const esRuta = (valor: string | null): valor is string =>
  Boolean(valor && !valor.startsWith("http"));