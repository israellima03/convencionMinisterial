import { z } from "astro/zod";
import { CARGOS, DEPARTAMENTOS, GENEROS } from "./opciones";

// Letras (con tildes, ü y ñ) y espacios. Nada de números ni símbolos.
const SOLO_LETRAS = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]+$/;

// Regla reutilizable para nombre y apellido
function textoPersona(campo: "nombre" | "apellido") {
  return z
    .string()
    .trim()
    .min(2, `El ${campo} debe tener al menos 2 letras.`)
    .max(50, `El ${campo} no puede tener más de 50 letras.`)
    .regex(SOLO_LETRAS, `El ${campo} solo puede tener letras (sin números ni símbolos).`)
    .transform((valor) => valor.replace(/\s+/g, " ")); // "Juan   Carlos" → "Juan Carlos"
}

export const esquemaRegistrado = z.object({
  nombre: textoPersona("nombre"),
  apellido: textoPersona("apellido"),
  genero: z.enum(GENEROS, { message: "Elige el género." }),
  cargo: z.enum(CARGOS, { message: "Elige el cargo." }),
  departamento: z.enum(DEPARTAMENTOS, { message: "Elige el departamento o región." }),
  iglesia: z
    .string()
    .trim()
    .min(2, "Escribe el nombre de la iglesia.")
    .max(100, "El nombre de la iglesia no puede tener más de 100 caracteres."),
  telefono: z
    .string()
    .trim()
    .regex(/^(\d{8})?$/, "El teléfono debe tener exactamente 8 números.")
    .optional()
    .transform((valor) => valor || null), // vacío → null
});

export type DatosRegistrado = z.infer<typeof esquemaRegistrado>;

// ===================== EXPOSITORES =====================

// Letras, espacios, puntos, comas y guiones (ej: "Dir. Internacional M.J.")
const TEXTO_CARGO = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ .,-]+$/;

export const esquemaExpositor = z.object({
  nombre: textoPersona("nombre"),
  apellido: textoPersona("apellido"),
  cargo: z
    .string()
    .trim()
    .min(3, "Escribe el cargo del expositor.")
    .max(100, "El cargo no puede tener más de 100 caracteres.")
    .regex(TEXTO_CARGO, "El cargo solo puede tener letras, espacios, puntos, comas y guiones.")
    .transform((valor) => valor.replace(/\s+/g, " ")),
});

export const FOTO_TIPOS = ["image/jpeg", "image/png", "image/webp"];
export const FOTO_MAX_MB = 2;

/** Valida la foto. Devuelve un mensaje de error, o null si está bien (o si no hay foto). */
export function validarFoto(archivo: File | null): string | null {
  if (!archivo || archivo.size === 0) return null; // la foto es opcional
  if (!FOTO_TIPOS.includes(archivo.type)) return "La foto debe ser JPG, PNG o WEBP.";
  if (archivo.size > FOTO_MAX_MB * 1024 * 1024) {
    return `La foto no puede pesar más de ${FOTO_MAX_MB} MB.`;
  }
  return null;
}

// ===================== EVENTOS =====================

export const DIAS_CONVENCION = ["2026-12-01", "2026-12-02", "2026-12-03"] as const;

// Letras, números, espacios y signos comunes de un título
const TEXTO_TITULO = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 .,;:¡!¿?"“”'()\-]+$/;

export const esquemaEvento = z.object({
  expositorId: z.string().uuid("Elige el expositor."),
  titulo: z
    .string()
    .trim()
    .min(3, "El título debe tener al menos 3 caracteres.")
    .max(150, "El título no puede tener más de 150 caracteres.")
    .regex(TEXTO_TITULO, "El título tiene símbolos no permitidos.")
    .transform((valor) => valor.replace(/\s+/g, " ")),
  fecha: z.enum(DIAS_CONVENCION, {
    message: "Elige un día de la convención (1, 2 o 3 de diciembre).",
  }),
  horaInicio: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Escribe la hora en formato HH:MM.")
    .refine((hora) => hora >= "06:00" && hora <= "23:00", "La hora debe estar entre las 06:00 y las 23:00."),
});

// ===================== MATERIALES =====================

export const MATERIAL_MAX_MB = 50;

// Extensión del archivo → tipo en la base (enum tipoArchivo)
const EXTENSIONES_MATERIAL = {
  pdf: "pdf",
  ppt: "ppt",
  pptx: "ppt",
  doc: "doc",
  docx: "doc",
  jpg: "imagen",
  jpeg: "imagen",
  png: "imagen",
  webp: "imagen",
} as const;

export const ACEPTA_MATERIAL = Object.keys(EXTENSIONES_MATERIAL).map((ext) => `.${ext}`).join(",");

export function extensionDe(nombreArchivo: string): string {
  return nombreArchivo.split(".").pop()?.toLowerCase() ?? "";
}

/** "conferencia.PPTX" → "ppt" · "foto.gif" → null */
export function tipoMaterial(nombreArchivo: string) {
  const extension = extensionDe(nombreArchivo) as keyof typeof EXTENSIONES_MATERIAL;
  return EXTENSIONES_MATERIAL[extension] ?? null;
}

/** Valida el archivo del material (sirve en el navegador y en el servidor) */
export function validarArchivoMaterial(archivo: { name: string; size: number } | null): string | null {
  if (!archivo || archivo.size === 0) return "Elige el archivo que quieres subir.";
  if (!tipoMaterial(archivo.name)) {
    return "El archivo debe ser PDF, PowerPoint, Word o una imagen (JPG, PNG, WEBP).";
  }
  if (archivo.size > MATERIAL_MAX_MB * 1024 * 1024) {
    return `El archivo no puede pesar más de ${MATERIAL_MAX_MB} MB.`;
  }
  return null;
}

export const esquemaMaterial = z.object({
  nombre: z
    .string()
    .trim()
    .min(3, "El nombre debe tener al menos 3 caracteres.")
    .max(150, "El nombre no puede tener más de 150 caracteres.")
    .transform((valor) => valor.replace(/\s+/g, " ")),
});