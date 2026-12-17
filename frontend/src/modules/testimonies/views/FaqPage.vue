<script setup lang="ts">
import { LEGAL, LEGAL_ROUTES } from '@/core/legal/legal'
import SiteFooter from '@/shared/components/SiteFooter.vue'
import SiteHeader from '@/shared/components/SiteHeader.vue'
import { DEFAULT_MAP_SLUG } from '@testimonies/data/maps'
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <SiteHeader />

    <main class="mx-auto w-full max-w-3xl flex-1 px-4 py-10 md:px-8 md:py-14">
      <h1 class="font-wide text-3xl font-black uppercase md:text-4xl">
        <span class="hl-box hl-pink hl-wrap" style="--hl-rot: -1deg">Preguntas frecuentes</span>
      </h1>

      <div class="mt-8 space-y-4">
        <details class="card-brut p-5">
          <summary class="cursor-pointer font-bold">¿Puedo participar de forma anónima?</summary>
          <p class="mt-3 leading-relaxed text-fg/80">
            Sí. Puedes publicar como persona anónima y dejar en blanco tus datos de contacto. Tu correo, tu teléfono y tu folio son privados.
            Marca la zona general si el punto exacto puede identificarte. Antes de adjuntar archivos, revisa si se ven rostros, domicilios
            o datos personales. Si tienes dudas de seguridad, escribe a <a :href="`mailto:${LEGAL.email}`" class="underline">{{ LEGAL.email }}</a>.
          </p>
          <p class="mt-2">
            <RouterLink :to="{ name: LEGAL_ROUTES.privacy.name }" class="font-semibold underline">Consulta el aviso de privacidad</RouterLink>
          </p>
        </details>

        <details class="card-brut p-5">
          <summary class="cursor-pointer font-bold">¿Qué son los Juicios por Nuestro Futuro?</summary>
          <p class="mt-3 leading-relaxed text-fg/80">
            Son un ejercicio ciudadano impulsado por Hackers x Nuestro Futuro. El Tribunal Popular por Nuestro Futuro reúne las experiencias de
            personas y comunidades para documentar daños, hacer preguntas a quienes toman decisiones y exigir que rindan cuentas públicamente.
          </p>
        </details>

        <details class="card-brut p-5">
          <summary class="cursor-pointer font-bold">¿Cómo se usará mi testimonio?</summary>
          <p class="mt-3 leading-relaxed text-fg/80">
            El equipo revisará tu relato antes de publicarlo. Con tu autorización, puede aparecer en el mapa y aportar evidencia al informe del
            Tribunal Popular. Puedes consultar, editar o retirar tu testimonio desde <RouterLink :to="{ name: 'my-folio' }" class="font-semibold underline">Mi folio</RouterLink>.
          </p>
        </details>

        <details class="card-brut p-5">
          <summary class="cursor-pointer font-bold">¿Qué experiencias puedo compartir?</summary>
          <p class="mt-3 leading-relaxed text-fg/80">
            Puedes contar lo que viviste o conoces de primera mano en México. Por ejemplo, apagones, cobros de luz difíciles de pagar, falta de
            electricidad, obstáculos para instalar paneles solares, impactos de un proyecto energético o afectaciones por la crisis climática, como
            el calor extremo, la escasez de agua o daños por inundaciones. Cuenta qué pasó, dónde y cómo te afectó a ti o a tu comunidad. Adjuntar
            fotos o documentos es opcional.
          </p>
        </details>

        <details class="card-brut p-5">
          <summary class="cursor-pointer font-bold">¿Por qué nos enfocamos en la energía?</summary>
          <p class="mt-3 leading-relaxed text-fg/80">
            El sector energético es el que más gases de efecto invernadero emite en México. Quemar gas, petróleo o carbón para producir energía
            contribuye al calentamiento global. Las decisiones sobre cómo generar y distribuir la electricidad también influyen en quién tiene
            acceso a un servicio confiable y asequible y qué comunidades enfrentan los impactos de los proyectos.
          </p>
          <p class="mt-2">
            <a
              href="https://www.datos.gob.mx/dataset/inventario_nacional_emisiones_gases_compuestos_efecto_invernadero_inegycei"
              class="font-semibold underline"
            >Inventario nacional de emisiones del INECC</a>
          </p>
        </details>
      </div>

      <RouterLink :to="{ name: 'testimony-new', params: { mapa: DEFAULT_MAP_SLUG } }" class="btn-hxnf btn-lime mt-8">
        Sube tu testimonio
      </RouterLink>
    </main>

    <SiteFooter />
  </div>
</template>
