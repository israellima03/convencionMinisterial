export type ItemPrograma = {
  hora: string;
  titulo: string;
  detalle?: string[];     // líneas extra (opcional)
  destacado?: boolean;    // mensajes y conferencias se resaltan
};

export type BloquePrograma = {
  nombre?: "Mañana" | "Tarde" | "Noche";
  moderador?: string;
  items: ItemPrograma[];
};

export type DiaPrograma = {
  id: string;          // se usa para las pestañas
  fecha: string;       // formato ISO: AAAA-MM-DD
  bloques: BloquePrograma[];
};

export const programa: DiaPrograma[] = [
  {
    id: "dia1",
    fecha: "2026-12-01",
    bloques: [
      {
        moderador: "Obpo. Martín Mamani",
        items: [
          { hora: "16:00", titulo: "Registro" },
          { hora: "17:30", titulo: "Alabanzas – Cochabamba" },
          { hora: "17:50", titulo: "Bienvenida", detalle: ["Apertura de la Convención a cargo del Supervisor Nacional"] },
          { hora: "18:30", titulo: "Himnos / Ofrendas" },
          {
            hora: "19:00",
            titulo: "Mensaje · Dr. Carlos Pérez",
            detalle: ["Director Internacional de Jóvenes", "Representante de las Oficinas Internacionales"],
            destacado: true,
          },
          {
            hora: "20:00",
            titulo: "Informes Ministeriales Nacionales (1er grupo)",
            detalle: [
              "Ministerio de Caballeros y Familia",
              "Ministerio de Damas",
              "Ministerio de Jóvenes",
              "Ministerio de Adolescentes",
              "Ministerio de Niños",
            ],
          },
          { hora: "21:30", titulo: "Anuncios y receso" },
        ],
      },
    ],
  },
  {
    id: "dia2",
    fecha: "2026-12-02",
    bloques: [
      {
        nombre: "Mañana",
        moderador: "Obpo. Luis Portillo",
        items: [
          { hora: "06:00", titulo: "Oración" },
          { hora: "08:30", titulo: "Alabanzas – La Paz" },
          {
            hora: "09:00",
            titulo: "Informe de Directores Nacionales (2do grupo)",
            detalle: [
              "Director Nacional de Oración",
              "Director Nacional de Cosecha",
              "Director Nacional del MDLD",
              "Servicio Social",
            ],
          },
          { hora: "10:00", titulo: "Alabanzas – Oruro" },
          { hora: "10:20", titulo: "Comité de Mayordomía y Tesorería Nacional", detalle: ["Proyecto Financiero"] },
          { hora: "12:20", titulo: "Anuncios y almuerzo" },
        ],
      },
      {
        nombre: "Tarde",
        moderador: "Obpo. Guzmán Rojas",
        items: [
          { hora: "16:00", titulo: "Alabanzas – Potosí" },
          {
            hora: "16:30",
            titulo: "Informes de Supervisores Departamentales / Regionales",
            detalle: ["La Paz", "Oruro", "Cochabamba", "Región Oriente", "Región Sur", "Potosí"],
          },
          { hora: "18:00", titulo: "Anuncios" },
        ],
      },
      {
        nombre: "Noche",
        moderador: "Obpo. Celso Gutiérrez",
        items: [
          { hora: "19:30", titulo: "Alabanzas – Cochabamba" },
          { hora: "19:50", titulo: "Ofrendas" },
          { hora: "20:00", titulo: "Mensaje · Obpo. Gabriel E. Vidal", detalle: ["Presbítero General"], destacado: true },
          {
            hora: "21:00",
            titulo: "Reconocimiento al Supervisor Nacional",
            detalle: ["Ordenación de nuevos ministros"],
          },
          { hora: "21:30", titulo: "Anuncios" },
        ],
      },
    ],
  },
  {
    id: "dia3",
    fecha: "2026-12-03",
    bloques: [
      {
        moderador: "Obpo. Marco A. Torrez",
        items: [
          { hora: "06:00", titulo: "Oración" },
          { hora: "08:30", titulo: "Alabanzas – Región Oriente" },
          { hora: "09:00", titulo: "Conferencia I · Dr. Carlos Pérez", detalle: ["Director Internacional de Jóvenes"], destacado: true },
          { hora: "09:50", titulo: "Tiempo del Supervisor Nacional", detalle: ["Impulso sobre los 3 ejes"] },
          { hora: "10:00", titulo: "Alabanzas – Región Sur" },
          {
            hora: "10:20",
            titulo: "Conferencia II · Obpo. Gabriel E. Vidal",
            detalle: ["“Aviva el fuego que hay en ti”"],
            destacado: true,
          },
          { hora: "11:30", titulo: "Nombramientos" },
          { hora: "12:00", titulo: "Lectura del Acta de la Convención" },
          { hora: "12:30", titulo: "Oración final" },
        ],
      },
    ],
  },
];