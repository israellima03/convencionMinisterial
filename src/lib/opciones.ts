import { Constants, type Database } from "./database.types";

type Enums = Database["public"]["Enums"];

// Listas de valores (salen de la base de datos)
export const CARGOS = Constants.public.Enums.cargoRegistrado;
export const DEPARTAMENTOS = Constants.public.Enums.departamento;
export const GENEROS = Constants.public.Enums.genero;

// Cómo se muestra cada valor en pantalla
export const nombreCargo: Record<Enums["cargoRegistrado"], string> = {
  pastor: "Pastor",
  supervisorDistrital: "Supervisor Distrital",
  supervisorDepartamental: "Supervisor Departamental",
  obispo: "Obispo",
};

export const nombreDepartamento: Record<Enums["departamento"], string> = {
  laPaz: "La Paz",
  cochabamba: "Cochabamba",
  oruro: "Oruro",
  potosi: "Potosí",
  regionSur: "Región del Sur",
  regionOriente: "Región del Oriente",
};

export const nombreGenero: Record<Enums["genero"], string> = {
  masculino: "Masculino",
  femenino: "Femenino",
};

// Sugerencias para el campo "Ministerio" de los informes (del programa oficial)
export const MINISTERIOS_SUGERIDOS = [
  "Caballeros y Familia",
  "Damas",
  "Jóvenes",
  "Niños",
  "Discipulado",
  "Oración",
  "Cosecha",
  "Desarrollo de Liderazgo MDLD",
  "Servicio Social",
  "Mayordomía y Tesorería",
  "Supervisión La Paz",
  "Supervisión Oruro",
  "Supervisión Cochabamba",
  "Supervisión Región Oriente",
  "Supervisión Región Sur",
  "Supervisión Potosí",
];