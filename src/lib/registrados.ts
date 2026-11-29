// Columnas que devuelve la API de registrados (incluye quién lo registró)
export const COLUMNAS_REGISTRADO = `
  id, nombre, apellido, genero, cargo, departamento, iglesia, telefono, fechaRegistro,
  registrador:usuarios ( nombre, apellido )
`;
/** Traduce los errores de la base a mensajes claros para el usuario */
export function mensajeErrorRegistro(error: { code?: string; message: string }): {
  mensaje: string;
  estado: number;
} {
  // 23505 = valor duplicado (regla UNIQUE)
  if (error.code === "23505") {
    return { mensaje: "Este número de teléfono ya está registrado.", estado: 409 };
  }
  // 23514 = no cumple una regla CHECK (ej: teléfono que no tiene 8 números)
  if (error.code === "23514") {
    return { mensaje: "Algún dato no cumple las reglas. Revisa el formulario.", estado: 400 };
  }
  return { mensaje: error.message, estado: 500 };
}