import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

// 🔒 Este archivo JAMÁS debe llegar al navegador
if (!import.meta.env.SSR) {
  throw new Error("supabaseAdmin solo puede usarse en el servidor.");
}

const claveSecreta = import.meta.env.SUPABASE_SERVICE_ROLE_KEY;
if (!claveSecreta) {
  throw new Error("Falta SUPABASE_SERVICE_ROLE_KEY en el archivo .env");
}

/**
 * Cliente con la CLAVE SECRETA: se salta el RLS.
 * Úsalo SOLO para lo que nadie más puede hacer: crear, cambiar contraseña
 * o eliminar cuentas de login (auth.users).
 */
export const supabaseAdmin = createClient<Database>(import.meta.env.SUPABASE_URL, claveSecreta, {
  auth: { autoRefreshToken: false, persistSession: false },
});