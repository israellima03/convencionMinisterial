export type Eje = {
  nombre: string;
  descripcion: string;
  icono: "evangelismo" | "discipulado" | "plantacion";
};

export const ejes: Eje[] = [
  {
    nombre: "Evangelismo",
    descripcion:
      "Llevar el mensaje de Cristo a cada ciudad y comunidad de Bolivia, testificando con palabras y con hechos.",
    icono: "evangelismo",
  },
  {
    nombre: "Discipulado",
    descripcion:
      "Formar creyentes maduros en la Palabra, que vivan y enseñen el evangelio a otros.",
    icono: "discipulado",
  },
  {
    nombre: "Plantación",
    descripcion:
      "Establecer nuevas iglesias donde aún no hay testimonio, extendiendo el Reino de Dios.",
    icono: "plantacion",
  },
];