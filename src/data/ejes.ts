// Los 3 ejes de la visión nacional (resumen de las láminas oficiales)

export type Eje = {
  nombre: string;
  lema: string;
  icono: "evangelismo" | "discipulado" | "plantacion";
  color: "rojo" | "oro" | "azul"; // color del panel (como en las láminas)
  versiculo: { texto: string; cita: string };
  introduccion: string; // un párrafo corto
  practica: { titulo: string; texto: string }[]; // "¿Cómo lo llevaremos a la práctica?"
  cierre?: { antes?: string; destacado: string }; // frase final (opcional)
};

export const ejes: Eje[] = [
  {
    nombre: "Evangelismo",
    lema: "Salir al encuentro",
    icono: "evangelismo",
    color: "rojo",
    versiculo: {
      texto: "¿Y cómo oirán sin haber quién les predique?",
      cita: "Romanos 10:14",
    },
    introduccion:
      "Jesús no dijo «esperen a que el mundo venga»; dijo «Vayan». Evangelizar no es tarea solo del pastor: es el estilo de vida de cada creyente.",
    practica: [
      {
        titulo: "Intencionalidad en lo cotidiano",
        texto: "Tu trabajo, tu barrio y tu familia son tu campo misionero. Ora por tres personas que no conocen a Cristo y compárteles tu fe.",
      },
      {
        titulo: "Puentes con la comunidad",
        texto: "Servicio social, encuentros en hogares y eventos abiertos para invitar a quien hoy siente distancia de la iglesia.",
      },
    ],
    cierre: {
      destacado: "Si dejamos de salir al encuentro de los perdidos, perdemos nuestra razón de existir.",
    },
  },
  {
    nombre: "Discipulado",
    lema: "Echar raíces profundas",
    icono: "discipulado",
    color: "oro",
    versiculo: {
      texto: "Vayan y hagan discípulos a todas las naciones… enseñándoles a obedecer todo lo que les he mandado.",
      cita: "Mateo 28:19-20",
    },
    introduccion:
      "Cuando alguien entrega su vida a Cristo, nuestra responsabilidad apenas comienza: no podemos celebrar una decisión hoy y olvidarnos de esa persona mañana.",
    practica: [
      {
        titulo: "Grupos pequeños y mentoría",
        texto: "Que cada miembro pertenezca a un grupo donde lo conozcan por su nombre y pueda crecer en la Palabra.",
      },
      {
        titulo: "Ruta de formación clara",
        texto: "Pasar de consumidor espiritual a colaborador maduro: leer la Biblia, orar y servir con sus dones.",
      },
    ],
    cierre: {
      antes: "El evangelismo trae a las personas a la familia; ",
      destacado: "el discipulado les ayuda a echar raíces profundas.",
    },
  },
  {
    nombre: "Plantación de iglesias",
    lema: "Multiplicar el impacto",
    icono: "plantacion",
    color: "azul",
    versiculo: {
      texto: "Me serán testigos en Jerusalén, en toda Judea, en Samaria y hasta lo último de la tierra.",
      cita: "Hechos 1:8",
    },
    introduccion:
      "La iglesia primitiva se multiplicó llevando el evangelio a cada ciudad. Plantar iglesias es la forma más efectiva de alcanzar nuevas generaciones donde aún no hay una comunidad de fe.",
    practica: [
      {
        titulo: "Formación de nuevos líderes",
        texto: "Identificar, capacitar y mentorear a futuros pastores, maestros y plantadores en nuestras congregaciones.",
      },
      {
        titulo: "Cultura de generosidad y envío",
        texto: "Bendecir y enviar a hermanos a iniciar nuevas obras, respaldándolos con oración y recursos.",
      },
    ],
  },
];
