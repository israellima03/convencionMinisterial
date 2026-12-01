import { Constants, type Database } from "./database.types";

type Enums = Database["public"]["Enums"];

// Listas de valores (salen de la base de datos)
export const CARGOS = Constants.public.Enums.cargoRegistrado;
export const DENOMINATIVOS = Constants.public.Enums.denominativo;

// Cómo se muestra cada valor en pantalla
export const nombreCargo: Record<Enums["cargoRegistrado"], string> = {
  supervisorDistrital: "Supervisor Distrital",
  supervisorDepartamental: "Supervisor Departamental",
  pastorIglesiaLocal: "Pastor Iglesia Local",
  sinCargo: "Sin cargo",
};

export const nombreDenominativo: Record<Enums["denominativo"], string> = {
  pastor: "Pastor",
  pastora: "Pastora",
  obispo: "Obispo",
};

// Distrito 1 … Distrito 21 (para el combo)
export const DISTRITOS = Array.from({ length: 21 }, (_, i) => `Distrito ${i + 1}`);

// Para el carrusel de la fecha de nacimiento
export const MESES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];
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