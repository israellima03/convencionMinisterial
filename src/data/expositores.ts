// ⚠️ DATOS TEMPORALES: en la Fase 6 vendrán de Supabase con esta MISMA forma.

export type Expositor = {
  id: string;
  nombre: string;
  apellido: string;
  cargo: string;
  fotoUrl: string | null;
};

export type Evento = {
  id: string;
  expositorId: string;
  titulo: string;
  fecha: string;       // "2026-12-03"
  horaInicio: string;  // "09:00"
};

export type TipoArchivo = "pdf" | "ppt" | "doc" | "imagen" | "video" | "otro";

export type Material = {
  id: string;
  eventoId: string;
  nombre: string;
  tipo: TipoArchivo;
  archivoUrl: string;
  tamanoBytes: number | null;
};

export const expositores: Expositor[] = [
  { id: "exp-1", nombre: "Carlos", apellido: "Pérez", cargo: "Director Internacional de Jóvenes", fotoUrl: null },
  { id: "exp-2", nombre: "Gabriel Elías", apellido: "Vidal", cargo: "Presbítero General", fotoUrl: null },
];

export const eventos: Evento[] = [
  { id: "ev-1", expositorId: "exp-1", titulo: "Mensaje", fecha: "2026-12-01", horaInicio: "19:00" },
  { id: "ev-2", expositorId: "exp-2", titulo: "Mensaje", fecha: "2026-12-02", horaInicio: "20:00" },
  { id: "ev-3", expositorId: "exp-1", titulo: "Conferencia I", fecha: "2026-12-03", horaInicio: "09:00" },
  { id: "ev-4", expositorId: "exp-2", titulo: "Aviva el fuego que hay en ti", fecha: "2026-12-03", horaInicio: "10:20" },
];

export const materiales: Material[] = [
  // DEMO: un material de ejemplo para ver cómo se muestra. Bórralo cuando conectemos Supabase.
  { id: "mat-1", eventoId: "ev-3", nombre: "Conferencia I (presentación)", tipo: "ppt", archivoUrl: "#", tamanoBytes: 12_400_000 },
  { id: "mat-2", eventoId: "ev-4", nombre: "Aviva el fuego (bosquejo)", tipo: "pdf", archivoUrl: "#", tamanoBytes: 850_000 },
];