import { defineMiddleware } from "astro:middleware";
import { crearClienteServidor, obtenerUsuarioPanel } from "./lib/auth";

const LOGIN = "/admin/login";

export const onRequest = defineMiddleware(async (context, next) => {
  // Quitamos la "/" final para comparar igual "/admin" y "/admin/"
  const ruta = context.url.pathname.replace(/\/$/, "") || "/";
  const esAdmin = ruta === "/admin" || ruta.startsWith("/admin/");

  // La landing y el resto del sitio: pasan directo
  if (!esAdmin) return next();

  // Panel: preparamos el cliente con sesión y averiguamos quién es
  const supabase = crearClienteServidor(context.request, context.cookies);
  context.locals.supabase = supabase;
  context.locals.usuario = await obtenerUsuarioPanel(supabase);

  const enLogin = ruta === LOGIN;

  // Sin sesión y fuera del login
  if (!context.locals.usuario && !enLogin) {
    // La API responde con JSON (la usa un script, no una persona)
    if (ruta.startsWith("/admin/api/")) {
      return Response.json(
        { error: "Tu sesión expiró. Vuelve a iniciar sesión." },
        { status: 401 },
      );
    }
    return context.redirect(LOGIN);
  }

  // Con sesión y en el login → al panel (ya estás dentro)
  if (context.locals.usuario && enLogin) {
    return context.redirect("/admin");
  }

  return next(); // puede pasar
});