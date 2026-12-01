/**
 * Convierte "2026-12-03" en "Jueves 03 de diciembre".
 * Usamos timeZone "UTC" para que la fecha no se corra un día
 * por la zona horaria de Bolivia (UTC-4).
 */
export function formatearFecha(fechaIso: string): string {
  const texto = new Intl.DateTimeFormat("es-BO", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(fechaIso));

  // "jueves, 03 de diciembre" → "Jueves 03 de diciembre"
  const limpio = texto.replace(",", "");
  return limpio.charAt(0).toUpperCase() + limpio.slice(1);
}

/** Convierte 12_400_000 bytes en "11.8 MB". */
export function formatearTamano(bytes: number | null): string {
  if (bytes === null) return "";
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** "Carlos Pérez" → "CP" (para el círculo cuando no hay foto). */
export function iniciales(nombre: string, apellido: string): string {
  return `${nombre.charAt(0)}${apellido.charAt(0)}`.toUpperCase();
}
/** Convierte "2026-12-02" en "Mié 02" (para pantallas pequeñas). */
export function formatearFechaCorta(fechaIso: string): string {
  const texto = new Intl.DateTimeFormat("es-BO", {
    weekday: "short",
    day: "2-digit",
    timeZone: "UTC",
  }).format(new Date(fechaIso));

  // "mié, 02" → "Mié 02"
  const limpio = texto.replace(",", "").replace(".", "");
  return limpio.charAt(0).toUpperCase() + limpio.slice(1);
}

/**
 * Saca el ID de un enlace de YouTube.
 * Acepta: youtube.com/watch?v=ID, youtu.be/ID, youtube.com/live/ID,
 * youtube.com/embed/ID y youtube.com/shorts/ID. Si no lo reconoce, devuelve null.
 */
export function idYoutube(url: string): string | null {
  try {
    const enlace = new URL(url);
    if (enlace.hostname === "youtu.be") return enlace.pathname.slice(1) || null;

    const v = enlace.searchParams.get("v");
    if (v) return v;

    const partes = enlace.pathname.split("/"); // ["", "live", "ID"]
    if (["live", "embed", "shorts"].includes(partes[1])) return partes[2] || null;
    return null;
  } catch {
    return null; // no era una URL válida
  }
}


/** "1974-05-20" → "20/05/1974" (o "—" si no hay fecha) */
export function formatearNacimiento(fecha: string | null): string {
  if (!fecha) return "—";
  const [anio, mes, dia] = fecha.split("-");
  return `${dia}/${mes}/${anio}`;
}

/** Edad en años cumplidos a partir de "AAAA-MM-DD" (o null si no hay fecha) */
export function calcularEdad(fechaNacimiento: string | null, hoy = new Date()): number | null {
  if (!fechaNacimiento) return null;
  const [anio, mes, dia] = fechaNacimiento.split("-").map(Number);

  let edad = hoy.getFullYear() - anio;
  // Si este año todavía no llegó su cumpleaños, le falta 1
  const yaCumplio =
    hoy.getMonth() + 1 > mes || (hoy.getMonth() + 1 === mes && hoy.getDate() >= dia);
  if (!yaCumplio) edad--;

  return edad;
}