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