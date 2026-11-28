import { createServerClient, parseCookieHeader } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { AstroCookies } from "astro";
import type { Database } from "./database.types";

/** El "truco" del usuario: "admin" → "admin@convencion.local" */
export const DOMINIO_USUARIOS = "convencion.local";

export function usuarioACorreo(usuario: string): string {
  return `${usuario.trim().toLowerCase()}@${DOMINIO_USUARIOS}`;
}

/**
 * Cliente de Supabase que LEE y ESCRIBE la sesión en las cookies.
 * Se crea uno nuevo en cada petición (cada visitante tiene sus propias cookies).
 */
export function crearClienteServidor(request: Request, cookies: AstroCookies) {
  return createServerClient<Database>(
    import.meta.env.SUPABASE_URL,
    import.meta.env.SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return parseCookieHeader(request.headers.get("Cookie") ?? "").map((cookie) => ({
            name: cookie.name,
            value: cookie.value ?? "",
          }));
        },
        setAll(cookiesParaGuardar) {
          cookiesParaGuardar.forEach(({ name, value, options }) => {
            cookies.set(name, value, options);
          });
        },
      },
    },
  );
}

/** Lo que el panel sabe del usuario que inició sesión */
export type UsuarioPanel = {
  id: string;
  nombre: string;
  apellido: string;
  usuario: string;
  rol: string;
  permisos: string[];
};

/**
 * Devuelve el usuario del panel con su rol y permisos,
 * o null si no hay sesión, si no tiene perfil o si está desactivado.
 */
export async function obtenerUsuarioPanel(
  supabase: SupabaseClient<Database>,
): Promise<UsuarioPanel | null> {
  // getUser() VERIFICA el token con Supabase (no confía ciegamente en la cookie)
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: perfil, error } = await supabase
    .from("usuarios")
    .select(`
      id, nombre, apellido, usuario, activo,
      rol:roles (
        nombre,
        rolPermisos ( permiso:permisos ( codigo ) )
      )
    `)
    .eq("id", user.id)
    .single();

  if (error || !perfil || !perfil.activo || !perfil.rol) return null;

  return {
    id: perfil.id,
    nombre: perfil.nombre,
    apellido: perfil.apellido,
    usuario: perfil.usuario,
    rol: perfil.rol.nombre,
    permisos: perfil.rol.rolPermisos
      .map((rp) => rp.permiso?.codigo)
      .filter((codigo): codigo is string => Boolean(codigo)),
  };
}