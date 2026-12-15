import { watch } from 'vue'
import type { Router } from 'vue-router'
import type { PostHog, CaptureResult } from 'posthog-js'
import { useConsent } from '@/core/consent/consent'

// PostHog para el equipo de marketing: clics en cada botón (autocaptura), mapas de calor, clics sin efecto
// y grabaciones de sesión. Va aparte de Google Tag Manager (analytics.ts) y sigue sus mismas reglas:
// - Solo se descarga y se activa si la persona acepta la analítica en el aviso de cookies. Si la retira, se
//   deja de enviar y se borra lo que PostHog guardó en el navegador.
// - En el panel del equipo (/admin) no se envía nada ni se graba.
// - Nunca se envían datos personales. Los campos del formulario se ocultan siempre en las grabaciones, y en las
//   páginas con datos de la persona (el formulario y «Mi folio») también se oculta todo el texto, tanto en la
//   grabación como en el texto del elemento al que se hizo clic. Los clics se siguen contando.
// - Personas anónimas: nunca se llama a identify().
// En producción usa el proyecto de HxNF; VITE_POSTHOG_KEY lo cambia. En local no carga nada.
// La clave del proyecto (phc_…) es pública: va en el código del sitio de todos modos.

const POSTHOG_KEY =
  (import.meta.env.VITE_POSTHOG_KEY as string | undefined) ??
  (import.meta.env.PROD ? 'phc_CMYeSQYoKRWj7NVGXATp9PwJ8YkgC436QvhwsHZ4J5L2' : undefined)
// Por el mismo dominio (/ingest → PostHog, en vercel.json y vite.config.ts) para que los bloqueadores no lo corten
const POSTHOG_HOST = (import.meta.env.VITE_POSTHOG_HOST as string | undefined) ?? '/ingest'

let client: PostHog | null = null
let loading = false
let currentPath = typeof window !== 'undefined' ? window.location.pathname : '/'
let pausedRecording = false

const isStaffArea = (path: string) => path.startsWith('/admin')
// Formulario para subir testimonio y «Mi folio» (perfil, testimonios propios, edición y guía)
const isPersonalArea = (path: string) => /\/testimonios\/nuevo(\/|$)/.test(path) || path.startsWith('/mi-folio')
const pathNow = () => (typeof window !== 'undefined' ? window.location.pathname : currentPath)

// Quita el texto de los elementos de un clic (autocaptura, clics repetidos o sin efecto)
function stripElementText(properties: Record<string, unknown>) {
  delete properties.$el_text
  if (typeof properties.$elements_chain === 'string') {
    properties.$elements_chain = properties.$elements_chain.replace(/text="(?:[^"\\]|\\.)*"/g, '')
  }
  if (Array.isArray(properties.$elements)) {
    for (const element of properties.$elements as Record<string, unknown>[]) delete element.$el_text
  }
}

function beforeSend(event: CaptureResult | null): CaptureResult | null {
  if (!event) return null
  const path = pathNow()
  if (isStaffArea(path)) return null
  if (isPersonalArea(path) && event.properties) stripElementText(event.properties)
  return event
}

async function load() {
  if (client || loading || !POSTHOG_KEY) return
  loading = true
  try {
    // El grabador y los clics sin efecto van dentro del sitio: descargados de PostHog, los bloqueadores los cortan por su nombre
    const [{ default: posthog }] = await Promise.all([
      import('posthog-js'),
      import('posthog-js/dist/posthog-recorder'),
      import('posthog-js/dist/dead-clicks-autocapture'),
    ])
    posthog.init(POSTHOG_KEY, {
      api_host: POSTHOG_HOST,
      ui_host: 'https://us.posthog.com',
      defaults: '2026-08-30',
      person_profiles: 'identified_only',
      // Al retirar el consentimiento tampoco se guarda nada en el navegador
      opt_out_persistence_by_default: true,
      autocapture: true,
      capture_heatmaps: true,
      capture_dead_clicks: true,
      before_send: beforeSend,
      session_recording: {
        maskAllInputs: true,
        // Todo el texto pasa por aquí: se oculta solo en las páginas con datos de la persona
        maskTextSelector: '*',
        maskTextFn: (text) => (isPersonalArea(pathNow()) ? text.replace(/\S/g, '*') : text),
        // Sin encabezados ni cuerpos de las peticiones a la API (llevan folios y datos del testimonio)
        recordHeaders: false,
        recordBody: false,
      },
    })
    client = posthog
    syncArea(currentPath)
  } catch {
    // Sin conexión con PostHog o bloqueado por el navegador: el sitio sigue igual
  } finally {
    loading = false
  }
}

// Al entrar al panel se pausa la grabación; al salir, se reanuda si estaba grabando
function syncArea(path: string) {
  if (!client) return
  if (isStaffArea(path)) {
    if (client.sessionRecordingStarted()) {
      client.stopSessionRecording()
      pausedRecording = true
    }
  } else if (pausedRecording) {
    pausedRecording = false
    client.startSessionRecording()
  }
}

// Borra lo que PostHog guarda en el navegador (claves y cookies ph_…). Se queda la marca de que la persona no
// acepta (__ph_opt_in_out_…): sin ella PostHog volvería a enviar en esta misma visita.
function clearStorage() {
  try {
    for (const store of [localStorage, sessionStorage]) {
      for (const key of Object.keys(store)) if (key.startsWith('ph_')) store.removeItem(key)
    }
  } catch {
    // Sin acceso al almacenamiento
  }
  const host = window.location.hostname
  const domains = ['', host, `.${host}`, `.${host.split('.').slice(-2).join('.')}`]
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.split('=')[0]?.trim()
    if (!name?.startsWith('ph_')) continue
    for (const domain of domains) document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ''}`
  }
}

export function setupPosthog(router: Router) {
  if (!POSTHOG_KEY) return
  const { analytics } = useConsent()
  router.afterEach((to) => {
    currentPath = to.path
    if (client) syncArea(to.path)
    // Quien entró directo al panel y luego pasa a una página pública
    else if (analytics.value && !isStaffArea(to.path)) void load()
  })
  watch(
    analytics,
    (granted) => {
      if (granted) {
        if (client) {
          client.opt_in_capturing()
          syncArea(currentPath)
        } else if (!isStaffArea(currentPath)) void load()
      } else if (client) {
        client.stopSessionRecording()
        client.opt_out_capturing()
        clearStorage()
      }
    },
    { immediate: true },
  )
}

// Evento propio (los mismos de `track` en analytics.ts)
export function capturePosthog(event: string, params: Record<string, string | number | boolean | undefined>) {
  if (!client || isStaffArea(pathNow()) || client.has_opted_out_capturing()) return
  client.capture(event, params)
}
