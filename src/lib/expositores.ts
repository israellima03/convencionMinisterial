import { urlPublica } from "./consultas";

// Columnas + cuántos eventos tiene cada expositor
export const COLUMNAS_EXPOSITOR = "id, nombre, apellido, cargo, fotoUrl, eventos(count)";

type FilaExpositor = {
  id: string;
  nombre: string;
  apellido: string;
  cargo: string;
  fotoUrl: string | null;
  eventos: { count: number }[];
};

/** Prepara la fila para el navegador: enlace público de la foto y cantidad de eventos */
export function prepararExpositor(fila: FilaExpositor) {
  return {
    id: fila.id,
    nombre: fila.nombre,
    apellido: fila.apellido,
    cargo: fila.cargo,
    fotoUrl: fila.fotoUrl,
    fotoPublica: urlPublica("fotos", fila.fotoUrl),
    cantidadEventos: fila.eventos[0]?.count ?? 0,
  };
}

/** Lee los campos de texto del FormData */
export function leerTextos(datos: FormData) {
  return {
    nombre: String(datos.get("nombre") ?? ""),
    apellido: String(datos.get("apellido") ?? ""),
    cargo: String(datos.get("cargo") ?? ""),
  };
}

/** Lee la foto del FormData (null si no eligieron ninguna) */
export function leerFoto(datos: FormData): File | null {
  const foto = datos.get("foto");
  return foto instanceof File && foto.size > 0 ? foto : null;
}

/** Ruta única para guardar la foto en el bucket "fotos" */
export function rutaNuevaFoto(tipo: string): string {
  const extension = tipo === "image/png" ? "png" : tipo === "image/webp" ? "webp" : "jpg";
  return `expositores/${crypto.randomUUID()}.${extension}`;
}

/** Traduce los errores de la base a mensajes claros */
export function mensajeErrorExpositor(error: { code?: string; message: string }) {
  if (error.code === "23505") {
    return { mensaje: "Ya existe un expositor con ese nombre y apellido.", estado: 409 };
  }
  if (error.code === "23514") {
    return { mensaje: "Algún dato no cumple las reglas. Revisa el formulario.", estado: 400 };
  }
  return { mensaje: error.message, estado: 500 };
}