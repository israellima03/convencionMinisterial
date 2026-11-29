import type { APIRoute } from "astro";
import { esquemaContrasena } from "../../../../../lib/validacion";
import { supabaseAdmin } from "../../../../../lib/supabaseAdmin";

export const prerender = false;

// POST /admin/api/usuarios/ID/contrasena  (JSON: contrasena, confirmar)
export const POST: APIRoute = async ({ locals, params, request }) => {
  if (!locals.usuario?.permisos.includes("usuarios.gestionar")) {
    return Response.json({ error: "No tienes permiso para gestionar usuarios." }, { status: 403 });
  }

  let cuerpo: unknown;
  try {
    cuerpo = await request.json();
  } catch {
    return Response.json({ error: "Los datos no llegaron en formato JSON." }, { status: 400 });
  }

  const resultado = esquemaContrasena.safeParse(cuerpo);
  if (!resultado.success) {
    return Response.json({ error: resultado.error.issues[0]?.message ?? "Datos inválidos." }, { status: 400 });
  }

  // ¿Existe ese usuario en el panel?
  const { data: perfil } = await locals.supabase.from("usuarios").select("id").eq("id", params.id!).maybeSingle();
  if (!perfil) return Response.json({ error: "No se encontró el usuario." }, { status: 404 });

  const { error } = await supabaseAdmin.auth.admin.updateUserById(params.id!, {
    password: resultado.data.contrasena,
  });
  if (error) return Response.json({ error: `No se pudo cambiar la contraseña: ${error.message}` }, { status: 500 });

  return new Response(null, { status: 204 });
};