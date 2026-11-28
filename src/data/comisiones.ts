export type Comision = {
  nombre: string;
  responsable: string;
  telefono?: string; // opcional: si no hay, no se muestra el botón
};

export const comisiones: Comision[] = [
  { nombre: "Hospedaje", responsable: "Hno. Daniel Valencia Jora" },
  { nombre: "Alimentación", responsable: "Distrito 5 Quillacollo" },
  { nombre: "Monitoreo de Presentaciones", responsable: "Hno. Jesiel Velasco V." },
  { nombre: "Ujieres", responsable: "Ministerio de Jóvenes CBBA." },
  { nombre: "Registro", responsable: "Hno. Josue Beltrán" },
  { nombre: "Música", responsable: "Ptr. Darío López" },
];