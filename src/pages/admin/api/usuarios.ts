import type { APIRoute } from "astro";
import { esquemaUsuarioNuevo } from "../../../lib/validacion";
import { COLUMNAS_USUARIO, prepararUsuario } from "../../../lib/usuarios";
import { usuarioACorreo } from "../../../lib/auth";
import { supabaseAdmin } from "../../../lib/supabaseAdmin";

export const prerender = false;

const PERMISO = "usuarios.gestionar";

// GET /admin/api/usuarios → { usuarios, roles, miId }
export const GET: APIRoute = async ({ locals }) => {
  if (!locals.usuario?.permisos.includes(PERMISO)) {
    return Response.json({ error: "No tienes permiso para gestionar usuarios." }, { status: 403 });
  }

  const [usuarios, roles] = await Promise.all([
    locals.supabase.from("usuarios").select(COLUMNAS_USUARIO).order("apellido").order("nombre"),
    locals.supabase.from("roles").select("id, nombre, descripcion").order("id"),
  ]);

  if (usuarios.error) return Response.json({ error: usuarios.error.message }, { status: 500 });
  if (roles.error) return Response.json({ error: roles.error.message }, { status: 500 });

  return Response.json({
    usuarios: usuarios.data.map(prepararUsuario),
    roles: roles.data,
    miId: locals.usuario.id,
  });
};

// POST /admin/api/usuarios → crea la cuenta de login + el perfil
export const POST: APIRoute = async ({ locals, request }) => {
  if (!locals.usuario?.permisos.includes(PERMISO)) {
    return Response.json({ error: "No tienes permiso para gestionar usuarios." }, { status: 403 });
  }

  let cuerpo: unknown;
  try {
    cuerpo = await request.json();
  } catch {
    return Response.json({ error: "Los datos no llegaron en formato JSON." }, { status: 400 });
  }

  const resultado = esquemaUsuarioNuevo.safeParse(cuerpo);
  if (!resultado.success) {
    return Response.json({ error: resultado.error.issues[0]?.message ?? "Datos inválidos." }, { status: 400 });
  }
  const datos = resultado.data;

  // 1) ¿Ya existe ese usuario?
  const { data: existente } = await locals.supabase
    .from("usuarios")
    .select("id")
    .eq("usuario", datos.usuario)
    .maybeSingle();
  if (existente) return Response.json({ error: "Ese usuario ya existe. Elige otro." }, { status: 409 });

  // 2) Crear la cuenta de login (necesita la CLAVE SECRETA)
  const { data: cuenta, error: errorCuenta } = await supabaseAdmin.auth.admin.createUser({
    email: usuarioACorreo(datos.usuario),
    password: datos.contrasena,
    email_confirm: true, // no necesita confirmar correo
  });

  if (errorCuenta || !cuenta.user) {
    const yaExiste = errorCuenta?.message.toLowerCase().includes("already");
    return Response.json(
      { error: yaExiste ? "Ese usuario ya existe. Elige otro." : `No se pudo crear la cuenta: ${errorCuenta?.message}` },
      { status: yaExiste ? 409 : 500 },
    );
  }

  // 3) Crear el perfil con la sesión del administrador (pasa por RLS)
  const { data, error } = await locals.supabase
    .from("usuarios")
    .insert({
      id: cuenta.user.id,
      nombre: datos.nombre,
      apellido: datos.apellido,
      usuario: datos.usuario,
      rolId: datos.rolId,
    })
    .select(COLUMNAS_USUARIO)
    .single();

  if (error) {
    // Deshacer: si no se guardó el perfil, borrar la cuenta recién creada
    await supabaseAdmin.auth.admin.deleteUser(cuenta.user.id);
    return Response.json({ error: `No se pudo guardar el perfil: ${error.message}` }, { status: 500 });
  }

  return Response.json(prepararUsuario(data), { status: 201 });
};