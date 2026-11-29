import type { APIRoute } from "astro";
import { esquemaUsuarioEdicion } from "../../../../lib/validacion";
import {
  COLUMNAS_USUARIO, prepararUsuario, esRolAdministrador, quedaOtroAdministrador,
} from "../../../../lib/usuarios";
import { supabaseAdmin } from "../../../../lib/supabaseAdmin";

export const prerender = false;

const PERMISO = "usuarios.gestionar";

// PATCH /admin/api/usuarios/ID  (JSON: nombre, apellido, rolId, activo)
export const PATCH: APIRoute = async ({ locals, params, request }) => {
  if (!locals.usuario?.permisos.includes(PERMISO)) {
    return Response.json({ error: "No tienes permiso para gestionar usuarios." }, { status: 403 });
  }

  let cuerpo: unknown;
  try {
    cuerpo = await request.json();
  } catch {
    return Response.json({ error: "Los datos no llegaron en formato JSON." }, { status: 400 });
  }

  const resultado = esquemaUsuarioEdicion.safeParse(cuerpo);
  if (!resultado.success) {
    return Response.json({ error: resultado.error.issues[0]?.message ?? "Datos inválidos." }, { status: 400 });
  }
  const datos = resultado.data;
  const id = params.id!;
  const esAdmin = await esRolAdministrador(locals.supabase, datos.rolId);

  // 🛡️ Protecciones contra "quedarse afuera"
  if (id === locals.usuario.id) {
    if (!datos.activo) return Response.json({ error: "No puedes desactivar tu propia cuenta." }, { status: 400 });
    if (!esAdmin) return Response.json({ error: "No puedes quitarte el rol de administrador." }, { status: 400 });
  }
  if ((!esAdmin || !datos.activo) && !(await quedaOtroAdministrador(locals.supabase, id))) {
    // Si este era el único admin activo y lo están bajando o desactivando
    const { data: actual } = await locals.supabase
      .from("usuarios")
      .select("activo, rol:roles ( nombre )")
      .eq("id", id)
      .maybeSingle();
    if (actual?.activo && actual.rol?.nombre === "administrador") {
      return Response.json({ error: "Debe quedar al menos un administrador activo." }, { status: 400 });
    }
  }

  const { data, error } = await locals.supabase
    .from("usuarios")
    .update(datos)
    .eq("id", id)
    .select(COLUMNAS_USUARIO)
    .maybeSingle();

  if (error) return Response.json({ error: error.message }, { status: 500 });
  if (!data) return Response.json({ error: "No se encontró el usuario." }, { status: 404 });

  return Response.json(prepararUsuario(data));
};

// DELETE /admin/api/usuarios/ID
export const DELETE: APIRoute = async ({ locals, params }) => {
  if (!locals.usuario?.permisos.includes(PERMISO)) {
    return Response.json({ error: "No tienes permiso para gestionar usuarios." }, { status: 403 });
  }
  const id = params.id!;

  if (id === locals.usuario.id) {
    return Response.json({ error: "No puedes eliminar tu propia cuenta." }, { status: 400 });
  }

  const { data: actual } = await locals.supabase
    .from("usuarios")
    .select(COLUMNAS_USUARIO)
    .eq("id", id)
    .maybeSingle();
  if (!actual) return Response.json({ error: "No se encontró el usuario." }, { status: 404 });

  const usuario = prepararUsuario(actual);

  // Si ya registró personas, NO se borra (se perdería "quién registró a quién")
  if (usuario.registros > 0) {
    return Response.json(
      {
        error: `${usuario.nombre} ${usuario.apellido} registró a ${usuario.registros} persona(s). Desactívalo en vez de eliminarlo.`,
      },
      { status: 409 },
    );
  }

  if (usuario.rol === "administrador" && usuario.activo && !(await quedaOtroAdministrador(locals.supabase, id))) {
    return Response.json({ error: "Debe quedar al menos un administrador activo." }, { status: 400 });
  }

  // Borrar la cuenta de login (el perfil se borra en CASCADA)
  const { error } = await supabaseAdmin.auth.admin.deleteUser(id);
  if (error) return Response.json({ error: `No se pudo eliminar: ${error.message}` }, { status: 500 });

  return new Response(null, { status: 204 });
};