// Columnas que devuelve la API: datos + nombre del departamento + quién lo registró
export const COLUMNAS_REGISTRADO = `
  id, carnet, nombre, apellido, denominativo, cargo, fechaNacimiento, credenciales,
  departamentoId, distrito, iglesia, telefono, asistencia, fechaRegistro,
  departamento:departamentos ( nombre ),
  registrador:usuarios ( nombre, apellido )
`;

/** Traduce los errores de la base a mensajes claros para el usuario */
export function mensajeErrorRegistro(error: { code?: string; message: string }): {
  mensaje: string;
  estado: number;
} {
  // 23505 = valor duplicado (regla UNIQUE): ¿fue el carnet o el teléfono?
  if (error.code === "23505") {
    if (error.message.includes("Carnet")) {
      return { mensaje: "Ya existe una persona con ese carnet. Búscala por su carnet.", estado: 409 };
    }
    return { mensaje: "Este número de teléfono ya está registrado.", estado: 409 };
  }
  // 23503 = la llave foránea apunta a algo que no existe
  if (error.code === "23503") {
    return { mensaje: "El departamento elegido no existe.", estado: 400 };
  }
  // 23514 = no cumple una regla CHECK
  if (error.code === "23514") {
    return { mensaje: "Algún dato no cumple las reglas. Revisa el formulario.", estado: 400 };
  }
  return { mensaje: error.message, estado: 500 };
}