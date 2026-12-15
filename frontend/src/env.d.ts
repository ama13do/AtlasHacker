/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string
  readonly VITE_TURNSTILE_SITE_KEY?: string
  readonly VITE_SUPABASE_URL?: string
  readonly VITE_SUPABASE_ANON_KEY?: string
  // Contenedor de Google Tag Manager (GTM-XXXXXXX). Opcional: en producción ya usa el de HxNF
  readonly VITE_GTM_ID?: string
  // Proyecto de PostHog (phc_…) y su servidor. Opcionales: en producción ya usa el de HxNF
  readonly VITE_POSTHOG_KEY?: string
  readonly VITE_POSTHOG_HOST?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
