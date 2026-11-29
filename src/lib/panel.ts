// Funciones para los scripts del panel (corren en el navegador)

/** Llama a la API con JSON (GET, DELETE, etc.) */
export async function pedirJson<T>(url: string, opciones: RequestInit = {}): Promise<T> {
  const respuesta = await fetch(url, {
    ...opciones,
    headers: { "Content-Type": "application/json" },
  });
  if (respuesta.status === 204) return undefined as T;
  const cuerpo = await respuesta.json();
  if (!respuesta.ok) throw new Error(cuerpo.error ?? "Ocurrió un error.");
  return cuerpo as T;
}

/** Envía un formulario con archivos (FormData) */
export async function enviarFormulario<T>(url: string, metodo: "POST" | "PATCH", datos: FormData): Promise<T> {
  // ⚠️ SIN "Content-Type": el navegador lo pone solo, con el separador de las partes
  const respuesta = await fetch(url, { method: metodo, body: datos });
  const cuerpo = await respuesta.json();
  if (!respuesta.ok) throw new Error(cuerpo.error ?? "Ocurrió un error.");
  return cuerpo as T;
}

/** Convierte los problemas de zod en { campo: mensaje } (uno por campo) */
export function erroresPorCampo(
  problemas: readonly { path: readonly PropertyKey[]; message: string }[],
): Record<string, string> {
  const errores: Record<string, string> = {};
  for (const problema of problemas) {
    errores[String(problema.path[0])] ??= problema.message;
  }
  return errores;
}

/** Muestra los mensajes debajo de cada campo (spans con data-error-de="campo") */
export function mostrarErrores(formulario: HTMLFormElement, errores: Record<string, string>) {
  formulario.querySelectorAll<HTMLElement>("[data-error-de]").forEach((span) => {
    const nombre = span.dataset.errorDe!;
    const mensaje = errores[nombre] ?? "";
    span.textContent = mensaje;
    span.classList.toggle("hidden", !mensaje);

    // Puede ser UN campo, o una LISTA de radios con el mismo name
    const control = formulario.elements.namedItem(nombre);
    const controles = control instanceof RadioNodeList ? [...control] : control ? [control] : [];
    controles.forEach((elemento) => {
      if (!(elemento instanceof HTMLElement)) return;
      elemento.classList.toggle("border-rojo", Boolean(mensaje));
      elemento.setAttribute("aria-invalid", String(Boolean(mensaje)));
    });;
  });
}

/** Aviso flotante abajo (necesita un elemento con id="aviso") */
export function mostrarAviso(mensaje: string) {
  const aviso = document.getElementById("aviso");
  if (!aviso) return;
  aviso.textContent = mensaje;
  aviso.classList.remove("hidden");
  setTimeout(() => aviso.classList.add("hidden"), 3000);
}


/**
 * Sube un archivo DIRECTO a Supabase Storage usando una URL firmada,
 * avisando el porcentaje de avance (para la barra de progreso).
 */
export function subirConProgreso(
  url: string,
  archivo: File,
  alAvanzar: (porcentaje: number) => void,
): Promise<void> {
  return new Promise((resolver, rechazar) => {
    const peticion = new XMLHttpRequest();
    peticion.open("PUT", url);
    peticion.setRequestHeader("x-upsert", "false"); // no reemplazar si ya existe

    peticion.upload.onprogress = (evento) => {
      if (evento.lengthComputable) alAvanzar(Math.round((evento.loaded / evento.total) * 100));
    };
    peticion.onload = () => {
      if (peticion.status >= 200 && peticion.status < 300) resolver();
      else rechazar(new Error(`No se pudo subir el archivo (código ${peticion.status}).`));
    };
    peticion.onerror = () => rechazar(new Error("Se perdió la conexión al subir el archivo."));

    const datos = new FormData();
    datos.append("cacheControl", "3600");
    datos.append("", archivo);
    peticion.send(datos);
  });
}