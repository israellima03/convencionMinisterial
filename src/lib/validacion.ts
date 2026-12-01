import { z } from "astro/zod";
import { CARGOS, DENOMINATIVOS, DISTRITOS } from "./opciones";
import { idYoutube } from "./formato";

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

// ===================== REGISTRADOS (PADRÓN) =====================

// Carnet: 5 a 10 números y, si tiene, un complemento (ej: 1234567-1A)
const FORMATO_CARNET = /^\d{5,10}(-[0-9A-Z]{1,2})?$/;

export const campoCarnet = z
  .string()
  .trim()
  .toUpperCase() // "1234567-1a" → "1234567-1A"
  .regex(FORMATO_CARNET, "El carnet debe tener de 5 a 10 números (con complemento así: 1234567-1A).");

// Mismos límites que la base (BLOQUE O)
export const NACIMIENTO_MIN = "1920-01-01";
export const NACIMIENTO_MAX = "2010-12-31";

// Distrito e iglesia: texto libre de 2 a 100
function textoLugar(campo: "distrito" | "iglesia") {
  const nombre = campo === "distrito" ? "el distrito" : "el nombre de la iglesia";
  return z
    .string()
    .trim()
    .min(2, `Escribe ${nombre}.`)
    .max(100, `${campo === "distrito" ? "El distrito" : "El nombre de la iglesia"} no puede tener más de 100 caracteres.`)
    .transform((valor) => valor.replace(/\s+/g, " "));
}

export const esquemaRegistrado = z.object({
  carnet: campoCarnet,
  nombre: textoPersona("nombre"),
  apellido: textoPersona("apellido"),
  denominativo: z.enum(DENOMINATIVOS, { message: "Elige el denominativo." }),
  cargo: z.enum(CARGOS, { message: "Elige el cargo." }),
  fechaNacimiento: z
    .string({ message: "Elige la fecha de nacimiento." })
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Elige la fecha de nacimiento.")
    .refine(
      (fecha) => fecha >= NACIMIENTO_MIN && fecha <= NACIMIENTO_MAX,
      "La fecha de nacimiento debe estar entre 1920 y 2010.",
    ),
  credenciales: z
    .enum(["si", "no"], { message: "Indica si tiene credenciales." })
    .transform((valor) => valor === "si"), // "si" → true · "no" → false
  departamentoId: z.coerce
    .number({ message: "Elige el departamento o región." })
    .int()
    .positive("Elige el departamento o región."),
  distrito: z.string({ message: "Elige el distrito." }).refine((valor) => DISTRITOS.includes(valor), "Elige el distrito."),
  iglesia: textoLugar("iglesia"),
  telefono: z
    .string()
    .trim()
    .regex(/^(\d{8})?$/, "El teléfono debe tener exactamente 8 números.")
    .optional()
    .transform((valor) => valor || null), // vacío → null
});

// Editar o confirmar: los mismos datos + "¿registrar su asistencia?"
export const esquemaRegistradoEdicion = esquemaRegistrado.extend({
  confirmar: z.boolean().default(false),
});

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

// ===================== INFORMES =====================

const UUID = /^[0-9a-f-]{36}$/i;

export const esquemaInforme = z
  .object({
    titulo: z
      .string()
      .trim()
      .min(3, "El título debe tener al menos 3 caracteres.")
      .max(150, "El título no puede tener más de 150 caracteres.")
      .regex(TEXTO_TITULO, "El título tiene símbolos no permitidos.")
      .transform((valor) => valor.replace(/\s+/g, " ")),
    ministerio: z
      .string()
      .trim()
      .min(3, "Escribe el ministerio.")
      .max(120, "El ministerio no puede tener más de 120 caracteres.")
      .regex(TEXTO_CARGO, "El ministerio solo puede tener letras, espacios, puntos, comas y guiones.")
      .transform((valor) => valor.replace(/\s+/g, " ")),
    modoEncargado: z.enum(["registrado", "externo"], { message: "Elige quién presenta el informe." }),
    encargadoId: z.string().optional(),
    encargadoNombre: z.string().optional(),
    encargadoApellido: z.string().optional(),
    encargadoCargo: z
      .string()
      .trim()
      .min(3, "Escribe el cargo del encargado.")
      .max(120, "El cargo no puede tener más de 120 caracteres.")
      .regex(TEXTO_CARGO, "El cargo solo puede tener letras, espacios, puntos, comas y guiones.")
      .transform((valor) => valor.replace(/\s+/g, " ")),
    fuente: z.enum(["youtube", "archivo"], { message: "Elige de dónde viene el video." }),
    youtubeUrl: z
      .string()
      .trim()
      .optional()
      .transform((valor) => valor || null),
  })
  // Reglas que DEPENDEN de lo que se eligió
  .superRefine((datos, ctx) => {
    if (datos.modoEncargado === "registrado") {
      if (!datos.encargadoId || !UUID.test(datos.encargadoId)) {
        ctx.addIssue({ code: "custom", path: ["encargadoId"], message: "Elige al encargado de la lista." });
      }
    } else {
      for (const campo of ["encargadoNombre", "encargadoApellido"] as const) {
        const palabra = campo === "encargadoNombre" ? "nombre" : "apellido";
        const resultado = textoPersona(palabra).safeParse(datos[campo] ?? "");
        if (!resultado.success) {
          ctx.addIssue({ code: "custom", path: [campo], message: resultado.error.issues[0].message });
        }
      }
    }

    if (datos.fuente === "youtube" && datos.youtubeUrl && !idYoutube(datos.youtubeUrl)) {
      ctx.addIssue({ code: "custom", path: ["youtubeUrl"], message: "El enlace no es un video de YouTube válido." });
    }
  });

export type DatosInforme = z.infer<typeof esquemaInforme>;

// ----- Video subido -----
export const VIDEO_MAX_MB = 50;
const EXTENSIONES_VIDEO = ["mp4", "webm", "mov"];
export const ACEPTA_VIDEO = ".mp4,.webm,.mov";

/** El video es opcional; si viene, debe ser MP4/WEBM/MOV y de hasta 50 MB */
export function validarVideo(archivo: { name: string; size: number } | null): string | null {
  if (!archivo || archivo.size === 0) return null;
  if (!EXTENSIONES_VIDEO.includes(extensionDe(archivo.name))) return "El video debe ser MP4, WEBM o MOV.";
  if (archivo.size > VIDEO_MAX_MB * 1024 * 1024) {
    return `El video no puede pesar más de ${VIDEO_MAX_MB} MB. Para videos más pesados, súbelo a YouTube y pega el enlace.`;
  }
  return null;
}

// ===================== USUARIOS DEL PANEL =====================

const FORMATO_USUARIO = /^[a-z0-9._-]+$/;

const contrasenaSegura = z
  .string()
  .min(8, "La contraseña debe tener al menos 8 caracteres.")
  .max(72, "La contraseña no puede tener más de 72 caracteres.")
  .regex(/[A-Za-z]/, "La contraseña debe tener al menos una letra.")
  .regex(/\d/, "La contraseña debe tener al menos un número.");

// Nombre, apellido y rol (para crear y para editar)
const datosBaseUsuario = {
  nombre: textoPersona("nombre"),
  apellido: textoPersona("apellido"),
  rolId: z.coerce.number().int().positive("Elige un rol."),
};

export const esquemaUsuarioNuevo = z
  .object({
    ...datosBaseUsuario,
    usuario: z
      .string()
      .trim()
      .toLowerCase()
      .min(3, "El usuario debe tener al menos 3 caracteres.")
      .max(30, "El usuario no puede tener más de 30 caracteres.")
      .regex(
        FORMATO_USUARIO,
        "El usuario solo puede tener letras minúsculas, números, punto, guion o guion bajo (sin espacios ni tildes).",
      ),
    contrasena: contrasenaSegura,
    confirmar: z.string(),
  })
  .refine((datos) => datos.contrasena === datos.confirmar, {
    path: ["confirmar"],
    message: "Las contraseñas no coinciden.",
  });

export const esquemaUsuarioEdicion = z.object({
  ...datosBaseUsuario,
  activo: z.boolean(),
});

export const esquemaContrasena = z
  .object({ contrasena: contrasenaSegura, confirmar: z.string() })
  .refine((datos) => datos.contrasena === datos.confirmar, {
    path: ["confirmar"],
    message: "Las contraseñas no coinciden.",
  });