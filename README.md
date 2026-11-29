# 44° Convención Ministerial · IDP Bolivia

Sitio de la 44° Convención Ministerial de la Iglesia de Dios de la Profecía Bolivia («TESTIFIQUEMOS», 1 al 3 de diciembre de 2026).

- **Sitio público** (`/`): programa, expositores y materiales, informes, comisiones y ubicación.
- **Panel administrativo** (`/admin`): registro de participantes, expositores, eventos y materiales, informes y usuarios.

## Tecnologías

Astro 7 · Tailwind CSS 4 · Supabase (PostgreSQL, Auth y Storage) · Vercel

## Variables de entorno

Copia `.env.example` a `.env` y completa los valores desde Supabase (Project Settings → API Keys):

| Variable | Uso |
|---|---|
| `SUPABASE_URL` | URL del proyecto |
| `SUPABASE_ANON_KEY` | Clave pública (publishable) |
| `SUPABASE_SERVICE_ROLE_KEY` | Clave secreta: solo en el servidor, nunca con prefijo `PUBLIC_` ni en Git |

## Comandos

| Comando | Acción |
|---|---|
| `npm install` | Instala las dependencias |
| `npm run dev` | Servidor local en `localhost:4321` |
| `npm run build` | Compila para producción |

---

Desarrollado por **Contech** · cel. 68319277
