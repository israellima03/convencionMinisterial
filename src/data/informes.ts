// ⚠️ DATOS TEMPORALES: en la Fase 6 vendrán de la tabla `informes` de Supabase con esta MISMA forma.

export type FuenteVideo = "youtube" | "archivo";

export type Informe = {
  id: string;
  titulo: string;
  ministerio: string;

  // Encargado: puede ser un registrado (encargadoId) o una persona externa (nombre y apellido)
  encargadoId: string | null;
  encargadoNombre: string | null;
  encargadoApellido: string | null;
  encargadoCargo: string;

  // Video: enlace de YouTube o archivo subido. Mientras no lo pasen, queda en null.
  fuente: FuenteVideo;
  youtubeUrl: string | null;
  videoUrl: string | null;
};

// Encargados tomados del Comité Administrativo del programa oficial (PDF).
export const informes: Informe[] = [
  {
    id: "inf-1",
    titulo: "Informe Ministerio de Caballeros y Familia",
    ministerio: "Caballeros y Familia",
    encargadoId: null,
    encargadoNombre: "Juan Carlos",
    encargadoApellido: "Callisaya",
    encargadoCargo: "Director Nacional",
    fuente: "youtube",
    youtubeUrl: null,
    videoUrl: null,
  },
  {
    id: "inf-2",
    titulo: "Informe Ministerio de Damas",
    ministerio: "Damas",
    encargadoId: null,
    encargadoNombre: "Elizabeth",
    encargadoApellido: "Jiménez",
    encargadoCargo: "Directora Nacional",
    fuente: "youtube",
    youtubeUrl: null,
    videoUrl: null,
  },
  {
    id: "inf-3",
    titulo: "Informe Ministerio de Jóvenes",
    ministerio: "Jóvenes",
    encargadoId: null,
    encargadoNombre: null,
    encargadoApellido: null,
    encargadoCargo: "Director Nacional",
    fuente: "youtube",
    youtubeUrl: null,
    videoUrl: null,
  },
  {
    id: "inf-4",
    titulo: "Informe Ministerio de Adolescentes",
    ministerio: "Adolescentes",
    encargadoId: null,
    encargadoNombre: null,
    encargadoApellido: null,
    encargadoCargo: "Director Nacional",
    fuente: "youtube",
    youtubeUrl: null,
    videoUrl: null,
  },
  {
    id: "inf-5",
    titulo: "Informe Ministerio de Niños",
    ministerio: "Niños",
    encargadoId: null,
    encargadoNombre: "Ana Gabriela",
    encargadoApellido: "Carvajal",
    encargadoCargo: "Directora Nacional",
    fuente: "youtube",
    youtubeUrl: null,
    videoUrl: null,
  },
];
