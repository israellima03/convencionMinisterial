import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

const url = import.meta.env.SUPABASE_URL;
const anonKey = import.meta.env.SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  throw new Error("Faltan SUPABASE_URL o SUPABASE_ANON_KEY en el archivo .env");
}

// Cliente PÚBLICO: obedece todas las políticas RLS (como un visitante sin login)
export const supabase = createClient<Database>(url, anonKey);