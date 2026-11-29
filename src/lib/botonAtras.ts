/**
 * Botón "Atrás" del celular (o del navegador):
 * si hay una ventana (<dialog>) o el menú lateral abierto, lo CIERRA
 * en vez de salir de la página.
 *
 * Cómo funciona: al abrir algo agregamos una entrada falsa al historial
 * (history.pushState). Al presionar "Atrás", el navegador quita esa entrada
 * y dispara "popstate": ahí cerramos lo que esté abierto.
 */

type Capa = {
  estaAbierta: () => boolean;
  cerrar: () => void;
};

const capas: Capa[] = [];
let hayEntrada = false; // ¿agregamos una entrada al historial?
let cerrandoConAtras = false; // el cierre lo provocó el botón Atrás

const algoAbierto = () => capas.some((capa) => capa.estaAbierta());

/** Registra algo que se puede abrir y cerrar (una ventana, un menú…) */
export function registrarCapa(capa: Capa) {
  capas.push(capa);
}

/** Avisar cuando se ABRE algo */
export function alAbrir() {
  if (hayEntrada) return; // ya hay una entrada (ej: formulario → confirmar)
  history.pushState({ capaAbierta: true }, "");
  hayEntrada = true;
}

/** Avisar cuando se CIERRA algo con su botón (X, Cancelar, fondo, Escape) */
export function alCerrar() {
  if (cerrandoConAtras) return;
  // Esperamos un instante por si enseguida se abre otra ventana (formulario → confirmar)
  setTimeout(() => {
    if (hayEntrada && !algoAbierto()) {
      hayEntrada = false;
      history.back(); // quitamos la entrada falsa para no "ensuciar" el historial
    }
  }, 50);
}

/** Para navegar a otra página justo después de cerrar (menú lateral) */
export function soltarEntrada(): boolean {
  const habia = hayEntrada;
  hayEntrada = false;
  return habia;
}

// El usuario presionó "Atrás"
window.addEventListener("popstate", () => {
  if (!hayEntrada) return;
  hayEntrada = false;
  cerrandoConAtras = true;
  capas.forEach((capa) => {
    if (capa.estaAbierta()) capa.cerrar();
  });
  cerrandoConAtras = false;
});

/** Conecta automáticamente TODAS las <dialog> de la página */
export function vigilarDialogos() {
  document.querySelectorAll("dialog").forEach((dialogo) => {
    registrarCapa({
      estaAbierta: () => dialogo.open,
      cerrar: () => dialogo.close(),
    });

    // Se entera solo cuando la ventana se abre o se cierra
    new MutationObserver(() => (dialogo.open ? alAbrir() : alCerrar())).observe(dialogo, {
      attributes: true,
      attributeFilter: ["open"],
    });
  });
}
