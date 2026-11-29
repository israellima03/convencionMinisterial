import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

// Perfil + nombre del rol + cuántas personas registró
export const COLUMNAS_USUARIO =
  "id, nombre, apellido, usuario, activo, rolId, rol:roles ( nombre ), registros:registrados ( count )";

type FilaUsuario = {
  id: string;
  nombre: string;
  apellido: string;
  usuario: string;
  activo: boolean;
  rolId: number;
  rol: { nombre: string } | null;
  registros: { count: number }[];
};

export function prepararUsuario(fila: FilaUsuario) {
  return {
    id: fila.id,
    nombre: fila.nombre,
    apellido: fila.apellido,
    usuario: fila.usuario,
    activo: fila.activo,
    rolId: fila.rolId,
    rol: fila.rol?.nombre ?? "—",
    registros: fila.registros[0]?.count ?? 0,
  };
}

/** ¿Ese rol es el de administrador? */
export async function esRolAdministrador(supabase: SupabaseClient<Database>, rolId: number) {
  const { data } = await supabase.from("roles").select("nombre").eq("id", rolId).maybeSingle();
  return data?.nombre === "administrador";
}

/** ¿Queda OTRO administrador activo además de este usuario? */
export async function quedaOtroAdministrador(supabase: SupabaseClient<Database>, sinContar: string) {
  const { count } = await supabase
    .from("usuarios")
    .select("id, rol:roles!inner ( nombre )", { count: "exact", head: true })
    .eq("activo", true)
    .eq("rol.nombre", "administrador")
    .neq("id", sinContar);
  return (count ?? 0) > 0;
}