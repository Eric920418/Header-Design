<script setup lang="ts">
import { NuxtLink } from '#components'
import emblaCarouselVue from 'embla-carousel-vue'
import { ArrowRight, ArrowUpRight, Check, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { KITCHEN_EQUIPMENT_DETAIL_ROUTES, type KitchenSeriesPageData } from '~/data/kitchenSeries'
import { KITCHEN_EQUIPMENT_CUTOUTS } from '~/data/kitchenEquipmentCutouts'
import { kitchenHeroStory } from '~/shared/cms/kitchen-series-hero.mjs'
import { heroSeriesTitle } from '~/shared/cms/hero-media.mjs'
import { KITCHEN_STYLES as cmsSeed_KITCHEN_STYLES } from '~/data/kitchenStyles'
const { KITCHEN_STYLES } = await useCmsResource('data-kitchenStyles', { KITCHEN_STYLES: cmsSeed_KITCHEN_STYLES })


const { data, copy } = defineProps<{ data: KitchenSeriesPageData, copy: Record<string,string> }>()
const destinations = computed(() => data.buttonDestinations)
const homeHero = await useCmsResource('view-components-home-HomeHero', { slides: [] as { route?: string; title: string }[], cmsSettings: { visible: true, seoTitle: '', seoDescription: '' } })
const heroTitle = heroSeriesTitle(homeHero.slides, `/home-style/${data.slug}`) || data.name
const heroSeriesSubtitle = ['aikitchen', 'basic-plus'].includes(data.slug) ? '' : KITCHEN_STYLES.find(style => style.slug === data.slug)?.zh
const reducedMotion = useReducedMotion()
const currentHero = ref(0)
const activeHeroStory = computed(() => kitchenHeroStory(data, data.heroSlides[currentHero.value]))
const previousHero = ref(0)
const heroTransition = ref(0)
const activeSuiteIndex = ref(0)
const activeSuiteImageIndex = ref(0)
const casesPaused = ref(false)
const casesInteracted = ref(false)
const seriesOpen = ref(false)
const [casesViewport, casesApi] = emblaCarouselVue({ loop: true, align: 'start', skipSnaps: false, duration: 24 })
const [equipmentViewport, equipmentApi] = emblaCarouselVue(computed(() => ({ loop: false, align: 'start' as const, slidesToScroll: 1, duration: reducedMotion.value ? 0 : 24 })))
const equipmentCanPrev = ref(false)
const equipmentCanNext = ref(false)

watch(equipmentApi, (api, _oldApi, onCleanup) => {
  if (!api) return
  const update = () => {
    equipmentCanPrev.value = api.canScrollPrev()
    equipmentCanNext.value = api.canScrollNext()
  }
  update()
  api.on('select', update).on('reInit', update)
  onCleanup(() => { api.off('select', update).off('reInit', update) })
}, { immediate: true })

const activeSuite = computed(() => data.suites[activeSuiteIndex.value]!)
const suiteDescriptions = computed(() => data.slug === 'clever' && activeSuite.value.descriptions.length > 1 ? [activeSuite.value.descriptions.join(' ')] : activeSuite.value.descriptions)
const activeSuiteImages = computed(() => activeSuite.value.images)
const activeSuitePrimaryImage = computed(() => activeSuiteImages.value[activeSuiteImageIndex.value]!)
const activeSuiteSecondaryImage = computed(() => activeSuiteImages.value[(activeSuiteImageIndex.value + 1) % activeSuiteImages.value.length]!)
const visibleEquipment = data.equipment.map(equipment => ({ ...equipment, route: !equipment.route || equipment.route === '/products/sakura' ? KITCHEN_EQUIPMENT_DETAIL_ROUTES[equipment.model] || equipment.route : equipment.route }))
const casesLoop = computed(() => data.cases.length > 1 ? [...data.cases, ...data.cases] : data.cases)
let heroTimer: ReturnType<typeof setInterval> | undefined
let casesTimer: ReturnType<typeof setInterval> | undefined
let stopMotionWatch: (() => void) | undefined
let caseMorphFrame: number | undefined

function showHero(index: number) {
  previousHero.value = currentHero.value
  currentHero.value = (index + data.heroSlides.length) % data.heroSlides.length
  heroTransition.value += 1
}

function changeHero() {
  showHero(currentHero.value + 1)
}

function activateSuite(index: number) {
  if (index === activeSuiteIndex.value) return
  activeSuiteIndex.value = index
  activeSuiteImageIndex.value = 0
}
const seriesRoute = useRoute()
watch(() => seriesRoute.hash, hash => {
  const index = data.suites.findIndex(suite => '#suite-tab-' + suite.id === hash)
  if (index >= 0) activateSuite(index)
})
function revealSuiteFromHash() {
  const index = data.suites.findIndex(suite => '#suite-tab-' + suite.id === window.location.hash)
  if (index >= 0) activateSuite(index)
}

function handleSuiteKeydown(event: KeyboardEvent) {
  const last = data.suites.length - 1
  const next = event.key === 'ArrowDown' ? (activeSuiteIndex.value + 1) % data.suites.length
    : event.key === 'ArrowUp' ? (activeSuiteIndex.value + last) % data.suites.length
    : event.key === 'Home' ? 0 : event.key === 'End' ? last : undefined
  if (next === undefined) return
  event.preventDefault()
  activateSuite(next)
  nextTick(() => document.getElementById(`suite-tab-${activeSuite.value.id}`)?.focus({ preventScroll: true }))
}

function showPreviousSuiteImage() {
  const imageCount = activeSuiteImages.value.length
  if (imageCount < 2) return
  activeSuiteImageIndex.value = (activeSuiteImageIndex.value - 1 + imageCount) % imageCount
}

function showNextSuiteImage() {
  const imageCount = activeSuiteImages.value.length
  if (imageCount < 2) return
  activeSuiteImageIndex.value = (activeSuiteImageIndex.value + 1) % imageCount
}

function formatGalleryNumber(value: number) {
  return String(value).padStart(2, '0')
}

function handleCasesKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowRight') {
    casesInteracted.value = true
    casesApi.value?.scrollNext()
  }
  if (event.key === 'ArrowLeft') {
    casesInteracted.value = true
    casesApi.value?.scrollPrev()
  }
}

function stopCasesAutoplay() {
  casesInteracted.value = true
}

function updateCaseMorph() {
  const viewport = casesViewport.value
  if (!(viewport instanceof HTMLElement)) return

  const viewportRect = viewport.getBoundingClientRect()
  const slides = viewport.querySelectorAll<HTMLElement>('.ai-cases__slide')
  const firstSlide = slides.item(0)
  const slidePitch = firstSlide?.getBoundingClientRect().width || 1
  const targetCenter = viewportRect.left + viewportRect.width / 2
  const morphEnabled = window.innerWidth > 1024

  slides.forEach((slide) => {
    const card = slide.querySelector<HTMLElement>('.ai-case-card')
    if (!card) return

    const cardRect = card.getBoundingClientRect()
    const distance = Math.abs(cardRect.left + cardRect.width / 2 - targetCenter)
    const focus = morphEnabled ? Math.max(0, Math.min(1, 1 - distance / slidePitch)) : 0
    const geometryFocus = 1 - Math.pow(1 - focus, 6)
    const sideImageHeight = cardRect.width / 1.40625
    const imageHeight = sideImageHeight + (560 - sideImageHeight) * geometryFocus

    card.style.setProperty('--case-focus', focus.toFixed(4))
    card.style.setProperty('--case-image-height', `${imageHeight.toFixed(2)}px`)
    card.style.setProperty('--case-image-radius', `${(24 * (1 - geometryFocus)).toFixed(2)}px`)
  })
}

function scheduleCaseMorph() {
  if (caseMorphFrame !== undefined) return
  caseMorphFrame = window.requestAnimationFrame(() => {
    caseMorphFrame = undefined
    updateCaseMorph()
  })
}

watch(casesApi, (api, _oldApi, onCleanup) => {
  if (!api) return
  nextTick(scheduleCaseMorph)
  api.on('scroll', scheduleCaseMorph)
  api.on('select', scheduleCaseMorph)
  api.on('settle', scheduleCaseMorph)
  api.on('reInit', scheduleCaseMorph)
  api.on('pointerDown', stopCasesAutoplay)
  onCleanup(() => {
    api.off('scroll', scheduleCaseMorph)
    api.off('select', scheduleCaseMorph)
    api.off('settle', scheduleCaseMorph)
    api.off('reInit', scheduleCaseMorph)
    api.off('pointerDown', stopCasesAutoplay)
  })
}, { immediate: true })

onMounted(() => {
  revealSuiteFromHash()
  window.addEventListener('hashchange', revealSuiteFromHash)
  window.addEventListener('resize', scheduleCaseMorph, { passive: true })
  stopMotionWatch = watch(reducedMotion, (reduced) => {
    if (heroTimer) clearInterval(heroTimer)
    if (casesTimer) clearInterval(casesTimer)
    heroTimer = undefined
    casesTimer = undefined
    if (!reduced) {
      heroTimer = setInterval(changeHero, 5000)
      casesTimer = setInterval(() => {
        if (!casesPaused.value && !casesInteracted.value) casesApi.value?.scrollNext()
      }, 4000)
    }
  }, { immediate: true })
})
onBeforeUnmount(() => {
  window.removeEventListener('hashchange', revealSuiteFromHash)
  if (heroTimer) clearInterval(heroTimer)
  if (casesTimer) clearInterval(casesTimer)
  if (caseMorphFrame !== undefined) window.cancelAnimationFrame(caseMorphFrame)
  window.removeEventListener('resize', scheduleCaseMorph)
  stopMotionWatch?.()
})

useSeoMeta({
  title: `${data.name}｜櫻花整體廚房`,
  description: data.intro.paragraphs.join(' '),
  ogTitle: `${data.name}｜櫻花整體廚房`,
  ogDescription: data.intro.title,
  ogImage: data.heroSlides[0],
})
</script>

<template>
  <main class="ai-kitchen-page">
    <section aria-labelledby="ai-kitchen-hero-title" class="ai-hero hero-includes-header">
      <div class="hidden" aria-hidden="true">
        <img v-for="image in data.heroSlides" :key="image" :src="image" alt="" loading="eager" decoding="async">
      </div>
      <div class="absolute inset-0 bg-[#6f6d69]" aria-hidden="true" />
      <div v-if="heroTransition > 0" class="absolute inset-0 overflow-hidden">
        <InternalBrandImage :src="data.heroSlides[previousHero]" :alt="`${data.name} 廚房空間`" eager class="hero-page1-image-settled h-full w-full" />
      </div>
      <div :key="`mask-${heroTransition}-${currentHero}`" class="hero-page1-image-layer hero-page1-image-layer-masked">
        <InternalBrandImage :src="data.heroSlides[currentHero]" :alt="`${data.name} 輪播轉場圖片`" eager class="hero-page1-image-active h-full w-full" />
        <span class="absolute inset-0 bg-[rgba(16,8,1,.46)]" aria-hidden="true" />
      </div>
      <div :key="`final-${heroTransition}-${currentHero}`" class="hero-page1-image-layer hero-page1-image-layer-final">
        <InternalBrandImage :src="data.heroSlides[currentHero]" :alt="`${data.name} 廚房空間`" eager class="hero-page1-image-active h-full w-full" />
      </div>
      <span class="absolute inset-0 z-[3] bg-gradient-to-r from-black/55 via-black/15 to-black/10" aria-hidden="true" />
      <span class="absolute inset-x-0 bottom-0 z-[3] h-[45%] bg-gradient-to-t from-black/70 via-black/20 to-transparent" aria-hidden="true" />

      <div class="ai-hero__heading hero-template-top pointer-events-none translate-y-[24px] z-[5] transition-transform duration-500" :class="[seriesOpen ? 'lg:translate-x-[200px]' : 'lg:translate-x-0', { 'ai-hero__heading--story': activeHeroStory }]">
        <div :key="`title-${heroTransition}`" class="hero-slide-copy">
          <div aria-hidden="true" class="mb-[20px] h-[30px]" />
          <h1 id="ai-kitchen-hero-title" class="hero-template-title m-0 font-display font-normal tracking-[-1px] text-white">{{ activeHeroStory?.title || heroTitle }}</h1>
          <h2 v-if="activeHeroStory?.subtitle || heroSeriesSubtitle" class="ai-hero__subtitle">{{ activeHeroStory?.subtitle || heroSeriesSubtitle }}</h2>
          <template v-if="activeHeroStory">
            <div class="ai-hero__description hero-template-description"><p v-for="paragraph in activeHeroStory.paragraphs" :key="paragraph">{{ paragraph }}</p></div>
          </template>
        </div>
      </div>

      <div class="ai-hero__inner">
        <div class="ai-hero__bottom">
          <div class="ai-hero__story-controls" :aria-label="`${data.name} 輪播控制`">
            <button type="button" :disabled="data.heroSlides.length < 2" aria-label="上一張品牌圖片" @click="showHero(currentHero - 1)"><ChevronLeft /></button>
            <button type="button" :disabled="data.heroSlides.length < 2" aria-label="下一張品牌圖片" @click="showHero(currentHero + 1)"><ChevronRight /></button>
          </div>
          <div class="ai-hero__actions">
            <NuxtLink :to="destinations?.catalogue || `/catalogues/kitchenware-catalog?series=${data.slug}`" target="_blank" rel="noopener noreferrer" class="ai-hero__catalogue-link" aria-label="前往品牌系列型錄列表頁">
              <span>品牌系列<br>型錄</span>
            </NuxtLink>
            <NuxtLink :to="destinations?.explore || '/design-inspiration'" class="ai-hero__explore-link">
              <span>{{ copy.exploreLabel }}</span><ArrowUpRight aria-hidden="true" />
            </NuxtLink>
          </div>
        </div>
      </div>
      <span class="ai-hero__watermark" aria-hidden="true">Kitchen</span>
    </section>

    <aside class="ai-series-drawer" :class="{ 'is-open': seriesOpen }" aria-label="品牌系列快速選單">
      <div id="series-quick-menu" :aria-hidden="!seriesOpen" :inert="seriesOpen ? undefined : true" class="ai-series-drawer__panel">
        <NuxtLink
          v-for="style in KITCHEN_STYLES"
          :key="style.slug"
          :to="style.route || '/#kitchen-series'"
          :aria-current="style.slug === data.slug ? 'page' : undefined"
          :class="{ 'is-active': style.slug === data.slug }"
        >
          {{ style.zh }}
        </NuxtLink>
      </div>
      <button type="button" aria-controls="series-quick-menu" :aria-expanded="seriesOpen" :aria-label="seriesOpen ? '收合品牌系列選單' : '展開品牌系列選單'" @click="seriesOpen = !seriesOpen">
        <ChevronRight aria-hidden="true" />
        <span>品牌系列</span>
      </button>
    </aside>

    <section id="ai-kitchen-intro" aria-labelledby="ai-intro-title" class="ai-intro">
      <div class="page-container">
        <div class="ai-section-heading">
          <InternalTemplateHeadingRail v-reveal="{ anim: 'opalMoveRight' }" label="Kitchen Collections" />
          <h2 id="ai-collections-heading" v-reveal="{ anim: 'opalMoveLeft', delay: 100 }">
            <span class="bilingual-heading-lead"><span class="ai-collections-eyebrow">Explore Our</span>
            <span class="ai-collections-chinese"><InternalHeadingText :text="copy.introTitle" /></span></span><br class="ai-collections-mobile-break">
            {{ ' ' }}<span class="bilingual-heading-english" style="color: inherit"><InternalHeadingText text="Creative " /><span class="ai-collections-accent"><InternalHeadingText text="Projects That" /></span><InternalHeadingText text=" Define Our Style" /></span>
          </h2>
        </div>
        <div class="ai-intro__content">
          <h3 id="ai-intro-title" v-reveal="{ anim: 'opalMoveRight' }"><InternalHeadingText :text="data.intro.title" /></h3>
          <div v-reveal="{ anim: 'opalMoveLeft', delay: 120 }" class="ai-intro__paragraphs">
            <p v-for="paragraph in data.intro.paragraphs" :key="paragraph">{{ paragraph }}</p>
          </div>
        </div>

        <div id="series-suites" v-reveal="{ anim: 'opalMoveUp' }" class="ai-suite-stage">
          <div :key="`${activeSuite.id}-${activeSuiteImageIndex}-left`" class="ai-suite-image ai-suite-image--left-top">
            <InternalBrandImage :src="activeSuitePrimaryImage" :alt="`${activeSuite.name} 套系空間 ${activeSuiteImageIndex + 1}`" class="h-full w-full" />
          </div>
          <div :key="`${activeSuite.id}-${activeSuiteImageIndex}-right`" class="ai-suite-image ai-suite-image--right-top">
            <InternalBrandImage :src="activeSuiteSecondaryImage" :alt="`${activeSuite.name} 套系空間 ${(activeSuiteImageIndex + 1) % activeSuiteImages.length + 1}`" class="h-full w-full" />
          </div>

          <div class="ai-suite-center">
            <div class="ai-suite-tabs" role="tablist" :aria-label="`${data.name} 套系與特色`" aria-orientation="vertical" @keydown="handleSuiteKeydown">
              <button
                v-for="(suite, index) in data.suites"
                :id="`suite-tab-${suite.id}`"
                :key="suite.id"
                type="button"
                role="tab"
                :aria-selected="activeSuiteIndex === index"
                :aria-controls="`suite-panel-${suite.id}`"
                :tabindex="activeSuiteIndex === index ? 0 : -1"
                :class="{ 'is-active': activeSuiteIndex === index }"
                @focus="activateSuite(index)"
                @click="activateSuite(index)"
              >
                <span class="ai-suite-tabs__icon"><Check v-if="activeSuiteIndex === index" /></span>
                <span>{{ suite.name }}</span>
              </button>
            </div>
            <div class="ai-suite-controls" aria-label="套系圖片切換">
              <button type="button" :disabled="activeSuiteImages.length < 2" :aria-label="`上一張 ${activeSuite.name} 圖片`" @click="showPreviousSuiteImage"><ChevronLeft aria-hidden="true" /></button>
              <span aria-live="polite">{{ formatGalleryNumber(activeSuiteImageIndex + 1) }} / {{ formatGalleryNumber(activeSuiteImages.length) }}</span>
              <button type="button" :disabled="activeSuiteImages.length < 2" :aria-label="`下一張 ${activeSuite.name} 圖片`" @click="showNextSuiteImage"><ChevronRight aria-hidden="true" /></button>
            </div>
          </div>
        </div>

        <div
          :id="`suite-panel-${activeSuite.id}`"
          :key="`${activeSuite.id}-details`"
          role="tabpanel"
          :aria-labelledby="`suite-tab-${activeSuite.id}`"
          class="ai-suite-details"
          :class="{ 'ai-suite-details--two-columns': !activeSuite.equipment.length }"
        >
          <div>
            <span class="ai-suite-details__number">0{{ activeSuiteIndex + 1 }}</span>
            <p class="ai-suite-details__name">{{ activeSuite.name }}</p>
            <h3 v-for="headline in activeSuite.headlines" :key="headline"><InternalHeadingText :text="headline" /></h3>
          </div>
          <div>
            <p v-for="description in suiteDescriptions" :key="description" class="ai-suite-details__description">{{ description }}</p>
            <a v-for="link in activeSuite.links" :key="link.url" :href="link.url" target="_blank" rel="noopener noreferrer" class="text-[#8d6b35] underline">{{ link.label }}（另開分頁）</a>
          </div>
          <div v-if="activeSuite.equipment.length">
            <p class="ai-suite-details__equipment-title">{{ copy.appliancesLabel }}</p>
            <ul>
              <li v-for="item in activeSuite.equipment" :key="item">{{ item }}</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section aria-labelledby="finish-heading" class="ai-finishes">
      <div class="page-container">
        <div class="ai-centered-heading ai-finish-heading">
          <p v-reveal="{ anim: 'opalMoveUp' }">Material Selection</p>
          <h2 id="finish-heading" v-reveal="{ anim: 'opalMoveUp', delay: 90 }"><span class="ai-finish-heading__chinese"><InternalHeadingText :text="copy.finishesTitle" /></span><InternalHeadingText text="Explore Our " /><span><InternalHeadingText text="Color Collection" /></span></h2>
        </div>
        <div class="ai-finishes__grid">
          <article v-for="(finish, index) in data.finishes" :key="finish.code" v-reveal="{ anim: 'opalMoveUp', delay: index * 70 }">
            <InternalBrandImage
              :src="finish.image"
              :alt="`${finish.code} ${finish.name} 門板`"
              class="ai-finishes__image"
              :class="{
                'ai-finishes__image--light': finish.code === 'D0032' || (data.slug === 'clever' && finish.code === 'D8410'),
                'ai-finishes__image--borderless': data.slug === 'basic-plus' && finish.code === 'K540D',
              }"
            />
            <div class="ai-finishes__caption">
              <p>{{ finish.code }}</p>
              <h3><InternalHeadingText :text="finish.name" /></h3>
            </div>
          </article>
        </div>
        <div v-reveal="{ anim: 'opalMoveUp', delay: 160 }" class="mt-10 flex justify-center md:mt-12">
          <a :href="destinations?.booking || 'https://pse.is/9kq37z'" target="_blank" rel="noopener noreferrer" :aria-label="copy.bookingLabel + '，另開分頁'" class="site-content-cta group/cta inline-flex h-[60px] items-center gap-2 rounded-full border border-[rgba(159,159,164,.64)] py-[9px] pl-[30px] pr-[9px] text-[#1C1C1D] transition-colors hover:border-[#CAA05C] hover:bg-[#CAA05C] hover:text-white focus-visible:border-[#CAA05C] focus-visible:bg-[#CAA05C] focus-visible:text-white">
            <span class="font-cjk-sans text-[15px]">{{ copy.bookingLabel }}</span>
            <span class="site-cta-icon flex h-10 w-10 -rotate-45 items-center justify-center rounded-full bg-[#CAA05C] text-white transition-transform group-hover/cta:rotate-0 group-focus-visible/cta:rotate-0"><ArrowRight aria-hidden="true" class="h-5 w-5" /></span>
          </a>
        </div>
      </div>
    </section>

    <section aria-labelledby="equipment-heading" class="ai-equipment">
      <div class="page-container">
        <div class="ai-centered-heading ai-appliance-heading">
          <p v-reveal="{ anim: 'opalMoveUp' }">Explore Our</p>
          <h2 id="equipment-heading" v-reveal="{ anim: 'opalMoveUp', delay: 90 }"><span class="ai-appliance-heading__chinese"><InternalHeadingText :text="copy.equipmentTitle" /></span><span><InternalHeadingText text="Kitchen Appliance" /></span></h2>
        </div>
        <div v-reveal="{ anim: 'opalMoveUp', delay: 160 }" class="ai-equipment__carousel" role="region" aria-roledescription="carousel" :aria-label="`${data.name} 推薦廚電`" tabindex="0" @keydown.left.prevent="equipmentApi?.scrollPrev()" @keydown.right.prevent="equipmentApi?.scrollNext()">
          <div id="equipment-carousel" ref="equipmentViewport" class="ai-equipment__viewport">
            <div class="ai-equipment__grid">
              <article v-for="equipment in visibleEquipment" :key="equipment.model" class="ai-equipment__item">
                <component :is="equipment.route ? NuxtLink : 'div'" :to="equipment.route || undefined" :target="equipment.route.startsWith('https://') ? '_blank' : undefined" :rel="equipment.route.startsWith('https://') ? 'noopener noreferrer' : undefined" class="ai-equipment__card" :aria-label="equipment.route ? `查看 ${equipment.model} ${equipment.name}` : undefined">
                  <div class="ai-equipment__visual">
                    <InternalBrandImage :src="KITCHEN_EQUIPMENT_CUTOUTS[equipment.image] || equipment.image" :alt="`${equipment.model} ${equipment.name}`" fit="contain" class="ai-equipment__image" />
                    <span v-if="equipment.route" class="ai-equipment__action" aria-hidden="true"><ArrowRight /></span>
                  </div>
                  <h3><span><InternalHeadingText :text="equipment.model" /></span><InternalHeadingText :text="equipment.name" /></h3>
                </component>
              </article>
            </div>
          </div>
          <div class="ai-equipment__controls" aria-label="推薦廚電切換">
            <button type="button" aria-label="上一個推薦廚電" aria-controls="equipment-carousel" :disabled="!equipmentCanPrev" @click="equipmentApi?.scrollPrev()"><ChevronLeft aria-hidden="true" /></button>
            <button type="button" aria-label="下一個推薦廚電" aria-controls="equipment-carousel" :disabled="!equipmentCanNext" @click="equipmentApi?.scrollNext()"><ChevronRight aria-hidden="true" /></button>
          </div>
        </div>
      </div>
    </section>

    <section aria-labelledby="cases-heading" class="ai-cases">
      <div class="page-container">
        <div class="ai-cases__heading">
          <InternalTemplateHeadingRail v-reveal="{ anim: 'opalMoveRight' }" label="Recommended Cases" class="ai-cases__heading-label" />
          <h2 id="cases-heading" v-reveal="{ anim: 'opalMoveLeft', delay: 90 }">
            <span class="bilingual-heading-lead"><span class="ai-collections-eyebrow">Explore Our</span>
            <span class="ai-collections-chinese"><InternalHeadingText :text="copy.casesTitle" /></span></span><br class="ai-collections-mobile-break">
            {{ ' ' }}<span class="bilingual-heading-english" style="color: inherit"><InternalHeadingText text="Take A " /><span class="ai-collections-accent"><InternalHeadingText text="Look At Our" /></span><InternalHeadingText text=" Latest Articles" /></span>
          </h2>
        </div>
        <div
          v-if="data.cases.length"
          ref="casesViewport"
          class="ai-cases__viewport"
          aria-roledescription="carousel"
          aria-label="推薦設計案例"
          tabindex="0"
          @focusin="casesPaused = true"
          @focusout="casesPaused = false"
          @keydown="handleCasesKeydown"
        >
          <div class="ai-cases__track">
            <div v-for="(item, index) in casesLoop" :key="`${item.url}-${index}`" class="ai-cases__slide">
              <a :href="item.url" target="_blank" rel="noopener noreferrer" class="ai-case-card" :class="{ 'ai-case-card--initial-center': index === 1 }">
                <div class="ai-case-card__image"><InternalBrandImage :src="item.image" :alt="item.title" class="h-full w-full" /></div>
                <div class="ai-case-card__body ai-case-card__body--side">
                  <h3><InternalHeadingText :text="item.title" /></h3>
                  <p>{{ item.excerpt }}</p>
                </div>
                <div class="ai-case-card__body ai-case-card__body--featured" aria-hidden="true">
                  <h3>{{ item.title }}</h3>
                </div>
              </a>
            </div>
          </div>
        </div>
        <div v-else class="rounded-3xl bg-[#fafafa] p-10 text-center font-cjk-sans">
          <p>此系列目前尚無公開推薦案例。</p>
          <NuxtLink :to="destinations?.moreCases || '/design-inspiration'" class="mt-5 inline-flex rounded-full border border-[#caa05c] px-8 py-3 hover:bg-[#caa05c] hover:text-white">{{ copy.moreCasesLabel }}</NuxtLink>
        </div>
      </div>
    </section>
  </main>
</template>

<style scoped>
.ai-kitchen-page { overflow: clip; background: #fff; color: #1c1c1d; }
.ai-hero { position: relative; height: 840px; overflow: hidden; background: #6f6d69; color: #fff; }
/* Keep focus on carousel controls from scrolling the clipped hero content. */
.ai-hero:has(.ai-hero__heading--story) { overflow: clip; }
.ai-hero__inner { position: relative; z-index: 5; width: min(1584px, calc(100% - 60px)); height: 100%; margin-inline: auto; padding-top: 118px; }
.ai-hero__heading h1 { max-width: 100%; text-transform: none; }
.ai-hero__subtitle { margin: 30px 0 12px; font-family: var(--font-cjk-sans); font-size: 24px; font-weight: 700; line-height: 1.5; }
.ai-hero__description { font-family: var(--font-cjk-sans); font-size: 15px; line-height: 26px; }
.ai-hero__description p { margin: 0; }
.ai-hero__bottom { position: absolute; right: 86px; bottom: 28px; display: flex; width: max-content; align-items: center; gap: 22px; }
.ai-hero__actions { display: grid; min-height: 142px; grid-template-columns: 108px 140px; align-items: center; gap: 22px; border: 1px solid rgb(255 255 255 / 15%); border-radius: 24px; background: rgb(37 35 35 / 48%); padding: 14px 18px; backdrop-filter: blur(18px); }
.ai-hero__explore-link { display: inline-flex; min-height: 44px; align-items: center; justify-content: space-between; gap: 12px; color: #fff; font-family: var(--font-cjk-sans); font-size: 16px; line-height: 20px; }
.ai-hero__explore-link:hover { color: #caa05c; }
.ai-hero__explore-link:focus-visible { outline: 2px solid #caa05c; outline-offset: 4px; border-radius: 4px; }
.ai-hero__explore-link svg { width: 22px; height: 22px; flex-shrink: 0; }
.ai-hero__catalogue-link { display: inline-flex; width: 98px; height: 98px; align-items: center; justify-content: center; border: 1px solid rgb(202 160 92 / 72%); border-radius: 50%; color: #fff; font-family: var(--font-cjk-sans); font-size: 13px; line-height: 18px; text-align: center; transition: color .3s ease, background-color .3s ease, transform .3s ease; }
.ai-hero__catalogue-link:hover, .ai-hero__catalogue-link:focus-visible { color: #1c1c1d; background: #caa05c; transform: translateY(-3px); }
.ai-hero__story-controls { display: flex; justify-content: flex-end; gap: 8px; }
.ai-hero__story-controls button { display: flex; width: 40px; height: 40px; align-items: center; justify-content: center; border: 1px solid rgb(255 255 255 / 24%); border-radius: 50%; color: #fff; transition: color .3s ease, border-color .3s ease, background-color .3s ease; }
.ai-hero__story-controls button:hover, .ai-hero__story-controls button:focus-visible { border-color: #caa05c; color: #1c1c1d; background: #caa05c; }
.ai-hero__story-controls svg { width: 17px; height: 17px; }
.ai-hero__story-controls button:disabled { opacity: .35; cursor: default; pointer-events: none; }
.ai-hero__watermark { position: absolute; z-index: 4; right: max(30px, calc((100vw - 1584px) / 2)); bottom: -90px; color: rgb(255 255 255 / 10%); font-family: var(--font-display); font-size: clamp(190px, 18vw, 320px); line-height: .8; pointer-events: none; }

.ai-series-drawer { position: fixed; top: calc(50% - 72px); left: 0; z-index: 80; display: flex; align-items: flex-start; transform: translateX(-190px); transition: transform .45s ease; }
.ai-series-drawer.is-open { transform: translateX(0); }
.ai-series-drawer__panel { width: 190px; border-block: 1px solid rgb(255 255 255 / 12%); background: rgb(28 28 29 / 78%); padding-block: 10px; backdrop-filter: blur(14px); }
.ai-series-drawer__panel a { display: block; border-left: 2px solid transparent; padding: 8px 20px; color: rgb(255 255 255 / 80%); font-family: var(--font-cjk-sans); font-size: 15px; line-height: 22px; white-space: nowrap; transition: color .3s ease, border-color .3s ease, background-color .3s ease; }
.ai-series-drawer__panel a:hover, .ai-series-drawer__panel a:focus-visible, .ai-series-drawer__panel a.is-active { border-left-color: #caa05c; color: #caa05c; background: rgb(255 255 255 / 6%); }
.ai-series-drawer > button { display: flex; width: 40px; height: 144px; flex-direction: column; align-items: center; justify-content: center; gap: 9px; border: 1px solid rgb(255 255 255 / 12%); border-radius: 0 17px 17px 0; color: rgb(255 255 255 / 88%); background: rgb(28 28 29 / 72%); backdrop-filter: blur(14px); transition: color .3s ease, background-color .3s ease; }
.ai-series-drawer > button:hover, .ai-series-drawer > button:focus-visible { color: #caa05c; background: rgb(28 28 29 / 88%); }
.ai-series-drawer > button svg { width: 18px; height: 18px; transition: transform .45s ease; }
.ai-series-drawer.is-open > button svg { transform: rotate(180deg); }
.ai-series-drawer > button span { font-family: var(--font-cjk-sans); font-size: 15px; line-height: 18px; letter-spacing: .28em; writing-mode: vertical-rl; }

.ai-intro { padding: 100px 0; background: #fafafa; }
.ai-section-heading { display: grid; grid-template-columns: 30% 70%; align-items: start; }
.ai-section-heading h2 { min-width: 0; max-width: 800px; margin: 70px 0 0; color: #1c1c1d; font-size: 50px; line-height: 1.2; text-transform: none; }
.ai-collections-chinese, .ai-collections-accent, .ai-centered-heading h2 span { color: #caa05c; }
.ai-collections-eyebrow { display: inline-block; margin-right: 16px; border-bottom: 1px solid #c5c5c5; font-size: 18px; vertical-align: middle; }
.ai-collections-chinese { display: inline-block; position: relative; top: -.06em; margin-right: 12px; font-family: var(--font-cjk-serif); font-size: 40px; font-weight: 600; vertical-align: baseline; }
.ai-collections-mobile-break { display: none; }
.ai-intro__content { display: grid; grid-template-columns: minmax(0, 1fr) 190px minmax(0, 1fr); gap: 24px; margin-top: 64px; padding-top: 44px; border-top: 1px solid #e3e3e8; }
.ai-intro__content h3 { grid-column: 1; max-width: 520px; margin: 0; font-family: var(--font-cjk-serif); font-size: 30px; font-weight: 500; line-height: 40px; letter-spacing: .02em; text-transform: none; }
.ai-intro__paragraphs { display: grid; grid-column: 3; gap: 8px; align-content: start; padding-top: 5px; color: #59585d; font-family: var(--font-cjk-sans); font-size: 15px; line-height: 25px; }
.ai-intro__paragraphs p { margin: 0; }

.ai-suite-stage { display: grid; grid-template-columns: minmax(0, 1fr) 190px minmax(0, 1fr); grid-template-rows: 420px; gap: 24px; margin-top: 60px; }
.ai-suite-image { position: relative; overflow: hidden; border-radius: 24px; animation: ai-suite-image-in .8s cubic-bezier(.25,.46,.45,.94) both; }
.ai-suite-image::after { position: absolute; inset: 0; background: linear-gradient(to top, rgb(0 0 0 / 16%), transparent 55%); content: ''; pointer-events: none; }
.ai-suite-image--left-top { grid-column: 1; grid-row: 1; }
.ai-suite-image--right-top { grid-column: 3; grid-row: 1; }
.ai-suite-center { grid-column: 2; grid-row: 1; display: flex; min-width: 0; flex-direction: column; align-self: center; gap: 18px; }
.ai-suite-tabs { display: flex; flex-direction: column; }
.ai-suite-tabs button { position: relative; display: grid; grid-template-columns: 26px 1fr; align-items: center; gap: 9px; width: 100%; min-height: 56px; border-bottom: 1px solid #e3e3e8; color: #9f9fa4; text-align: left; transition: color .35s; }
.ai-suite-tabs button:first-child { border-top: 1px solid #e3e3e8; }
.ai-suite-tabs button::after { position: absolute; right: 0; bottom: -1px; left: 0; height: 1px; transform: scaleX(0); transform-origin: left; background: #caa05c; content: ''; transition: transform .8s cubic-bezier(.25,.46,.45,.94); }
.ai-suite-tabs button.is-active { color: #1c1c1d; }
.ai-suite-tabs button.is-active::after { transform: scaleX(1); }
.ai-suite-tabs__icon { display: flex; width: 24px; height: 24px; align-items: center; justify-content: center; border-radius: 7px; background: #caa05c; color: #fff; }
.ai-suite-tabs__icon svg { width: 14px; height: 14px; }
.ai-suite-tabs button > span:last-child { font-family: "Bodoni Moda", var(--font-cjk-sans), serif; font-size: 18px; line-height: 24px; }
.ai-suite-controls { display: flex; align-items: center; justify-content: center; gap: 10px; }
.ai-suite-controls button { display: inline-flex; width: 42px; height: 42px; flex: 0 0 auto; align-items: center; justify-content: center; border: 1px solid #d8d8dc; border-radius: 50%; color: #1c1c1d; background: #fff; transition: color .3s ease, border-color .3s ease, background-color .3s ease, transform .3s ease; }
.ai-suite-controls button:hover, .ai-suite-controls button:focus-visible { border-color: #caa05c; color: #fff; background: #caa05c; transform: translateY(-2px); }
.ai-suite-controls button:disabled { border-color: #e3e3e8; color: #c6c6ca; background: #fafafa; cursor: not-allowed; transform: none; }
.ai-suite-controls button svg { width: 17px; height: 17px; }
.ai-suite-controls > span { min-width: 48px; color: #9f9fa4; font-family: var(--font-cjk-sans); font-size: 12px; line-height: 18px; letter-spacing: .08em; text-align: center; }
.ai-suite-details { display: grid; grid-template-columns: 1.05fr 1fr 1fr; gap: 50px; margin-top: 22px; border-radius: 24px; background: #fff; padding: 42px 50px; box-shadow: 0 28px 80px -48px rgb(0 0 0 / 45%); animation: ai-suite-content-in .8s ease both; }
.ai-suite-details__number { color: #e3e3e8; font-family: var(--font-display); font-size: 54px; line-height: 1; }
.ai-suite-details__name { margin: -18px 0 20px 42px; color: #caa05c; font-family: var(--font-cjk-serif); font-size: 25px; font-weight: 500; line-height: 36px; }
.ai-suite-details h3 { margin: 6px 0 0; font-family: var(--font-cjk-serif); font-size: 20px; font-weight: 500; line-height: 30px; text-transform: none; }
.ai-suite-details--two-columns { grid-template-columns: 1fr 2fr; }
.ai-suite-details > div:nth-child(2) { display: flex; flex-direction: column; align-self: start; justify-content: flex-start; padding-top: 49px; text-align: left; }
.ai-suite-details__description { margin: 0 0 12px; color: #59585d; font-family: var(--font-cjk-sans); font-size: 15px; line-height: 25px; text-wrap: pretty; }
.ai-suite-details__equipment-title { margin: 0 0 14px; color: #caa05c; font-family: var(--font-cjk-serif); font-size: 20px; font-weight: 500; line-height: 28px; }
.ai-suite-details ul { margin: 0; padding: 0; list-style: none; }
.ai-suite-details li { padding: 7px 0; border-bottom: 1px solid #e3e3e8; color: #59585d; font-family: var(--font-cjk-sans); font-size: 14px; line-height: 21px; }
@keyframes ai-suite-image-in { from { clip-path: inset(0 0 100% 0); opacity: .2; } to { clip-path: inset(0); opacity: 1; } }
@keyframes ai-suite-content-in { from { opacity: 0; transform: translateY(22px); } to { opacity: 1; transform: none; } }

.ai-finishes, .ai-equipment, .ai-cases { padding: 120px 0; }
.ai-finishes { padding-bottom: 60px; background: #fff; }
.ai-centered-heading { text-align: center; }
.ai-centered-heading > p { margin: 0 0 17px; color: #9f9fa4; font-family: var(--font-cjk-sans); font-size: 12px; letter-spacing: 1px; text-transform: uppercase; }
.ai-centered-heading h2 { margin: 0; font-size: 60px; line-height: 64px; text-transform: none; }
.ai-centered-heading--compact h2 { font-size: 52px; line-height: 58px; }
.ai-finish-heading h2, .ai-appliance-heading h2 { font-size: 50px; line-height: 1.2; }
.ai-finish-heading h2 .ai-finish-heading__chinese, .ai-appliance-heading h2 .ai-appliance-heading__chinese { display: block; margin-bottom: 8px; color: #1c1c1d; font-family: var(--font-cjk-serif); font-size: 40px; font-weight: 600; }
.ai-finishes__grid { --columns: 6; --gap: 20px; display: flex; flex-wrap: wrap; justify-content: center; gap: var(--gap); margin-top: 55px; }
.ai-finishes__grid article { min-width: 0; flex: 0 0 calc((100% - (var(--columns) - 1) * var(--gap)) / var(--columns)); }
.ai-finishes__image { aspect-ratio: 1; border-radius: 24px; transition: transform .5s; }
.ai-finishes__image--light { border: 1px solid #e3e3e8; background: #fff; }
.ai-finishes__image--light :deep(img) { transform: scale(1.012); }
/* K540D 原圖自帶灰框，僅裁去最外緣，保留板材顏色。 */
.ai-finishes__image--borderless :deep(img) { transform: scale(1.012); }
.ai-finishes__grid article:hover .ai-finishes__image { transform: translateY(-7px); }
.ai-finishes__caption { width: calc(100% - 8px); margin: -2px auto 0; border: 1px solid #e3e3e8; background: #fff; padding: 10px 14px 13px; }
.ai-finishes__caption p { margin: 0; color: #9f9fa4; font-family: var(--font-cjk-sans); font-size: 13px; line-height: 18px; }
.ai-finishes__caption h3 { margin: 2px 0 0; font-family: var(--font-cjk-sans); font-size: 18px; font-weight: 400; line-height: 24px; text-transform: none; }

.ai-equipment { position: relative; overflow: hidden; padding-top: 60px; background: #fafafa; }
.ai-equipment::before { position: absolute; inset: 0; opacity: .035; background-image: linear-gradient(#1c1c1d 1px, transparent 1px), linear-gradient(90deg, #1c1c1d 1px, transparent 1px); background-size: 46px 46px; content: ''; pointer-events: none; }
.ai-equipment .page-container { position: relative; }
.ai-equipment__carousel { margin-top: 60px; }
.ai-equipment__viewport { overflow: hidden; }
.ai-equipment__grid { --columns: 5; --gap: 24px; display: flex; flex-wrap: nowrap; gap: var(--gap); touch-action: pan-y pinch-zoom; }
.ai-equipment__item { min-width: 0; flex: 0 0 calc((100% - (var(--columns) - 1) * var(--gap)) / var(--columns)); }
.ai-equipment__controls { display: flex; justify-content: center; gap: 12px; margin-top: 30px; }
.ai-equipment__controls button { display: grid; width: 44px; height: 44px; place-items: center; border: 1px solid #d7d7da; border-radius: 50%; color: #59585d; background: #fff; cursor: pointer; }
.ai-equipment__controls button:not(:disabled):hover { color: #fff; background: #caa05c; border-color: #caa05c; }
.ai-equipment__controls button:disabled { opacity: .35; cursor: default; }
.ai-equipment__controls svg { width: 20px; height: 20px; }
.ai-equipment__card { position: relative; display: block; color: inherit; }
.ai-equipment__card:focus-visible { outline: 2px solid #caa05c; outline-offset: -2px; }
.ai-equipment__visual { position: relative; }
.ai-equipment__image { aspect-ratio: 1.2; background: transparent; }
.ai-equipment__image :deep(img) { transition: opacity .35s ease; }
@media (min-width: 768px) {
  a.ai-equipment__card:focus-visible .ai-equipment__image :deep(img) { opacity: .6; }
}
@media (min-width: 768px) and (hover: hover) and (pointer: fine) {
  a.ai-equipment__card:hover .ai-equipment__image :deep(img) { opacity: .6; }
}
.ai-equipment__item h3 { margin: 20px auto 0; max-width: 220px; color: #59585d; font-family: var(--font-cjk-sans); font-size: 15px; font-weight: 400; line-height: 22px; text-align: center; text-transform: none; }
.ai-equipment__item h3 span { display: block; margin-bottom: 3px; color: #1c1c1d; font-family: var(--font-cjk-sans); font-size: 18px; font-weight: 500; }
.ai-equipment__action { position: absolute; top: 50%; left: 50%; display: grid; width: 60px; height: 60px; place-items: center; border: 1px solid rgb(255 255 255 / 72%); border-radius: 50%; color: #fff; background: #caa05c; opacity: 0; transform: translate(-50%, -50%) scale(.76) rotate(-45deg); transition: opacity .35s ease, transform .35s ease, background-color .35s ease; pointer-events: none; }
.ai-equipment__action svg { width: 24px; height: 24px; }
.ai-equipment__card:hover .ai-equipment__action, .ai-equipment__card:focus-visible .ai-equipment__action { opacity: 1; transform: translate(-50%, -50%) scale(1) rotate(0); }

.ai-cases { background: #fff; }
.ai-cases__heading { display: grid; grid-template-columns: 30% 70%; }
.ai-cases__heading > h2 { min-width: 0; max-width: 750px; margin: 0; padding: 64px 0 60px; font-size: 50px; line-height: 1.2; text-transform: none; }
.ai-cases__viewport { overflow: hidden; cursor: grab; outline: none; }
.ai-cases__viewport:focus-visible { box-shadow: 0 0 0 2px #caa05c inset; }
.ai-cases__viewport:active { cursor: grabbing; }
.ai-cases__track { display: flex; margin-left: -30px; touch-action: pan-y pinch-zoom; }
.ai-cases__slide { min-width: 0; flex: 0 0 33.333333%; padding-left: 30px; }
.ai-case-card { --case-focus: 0; --case-image-radius: 24px; position: relative; display: block; min-width: 0; height: 560px; overflow: hidden; border-radius: 24px; color: #1c1c1d; background: #fff; }
.ai-case-card--initial-center { --case-focus: 1; --case-image-height: 560px; --case-image-radius: 0px; }
.ai-case-card__image { position: relative; width: 100%; height: var(--case-image-height, auto); aspect-ratio: 1.40625; overflow: hidden; border-radius: 24px 24px var(--case-image-radius) var(--case-image-radius); will-change: height, border-radius; }
.ai-case-card__image::after { position: absolute; inset: 32% 0 0; background: linear-gradient(180deg, transparent, rgb(53 52 49 / 56%) 30%, #353431 100%); content: ''; opacity: var(--case-focus); pointer-events: none; will-change: opacity; }
.ai-case-card__image :deep(img) { transition: transform .5s; }
.ai-case-card:hover .ai-case-card__image :deep(img) { transform: scale(1.1); }
.ai-case-card__body { padding-top: 22px; }
.ai-case-card__body h3 { display: -webkit-box; overflow: hidden; margin: 0 0 19px; font-family: var(--font-cjk-serif); font-size: 20px; font-weight: 500; line-height: 30px; text-transform: none; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
.ai-case-card__body p { display: -webkit-box; overflow: hidden; margin: 0; color: #59585d; font-family: var(--font-cjk-sans); font-size: 15px; line-height: 25px; -webkit-box-orient: vertical; -webkit-line-clamp: 3; }
.ai-case-card__body--side { opacity: calc(1 - var(--case-focus)); transform: translateY(calc(var(--case-focus) * 18px)); will-change: opacity, transform; }
.ai-case-card__body--featured { position: absolute; inset-inline: 0; bottom: 0; z-index: 2; padding: 40px 50px 44px; color: #fff; opacity: var(--case-focus); pointer-events: none; transform: translateY(calc((1 - var(--case-focus)) * 24px)); will-change: opacity, transform; }
.ai-case-card__body--featured h3 { margin: 0; }

@media (min-width: 1025px) {
  .ai-hero__inner { padding-left: clamp(0px, calc(70px - (100vw - 1584px) / 2), 40px); }
}

@media (max-width: 1200px) {
  .ai-hero { height: 760px; }
  .ai-hero__inner { padding-top: 95px; }
  .ai-hero__bottom { gap: 16px; }
  .ai-hero__actions { grid-template-columns: 98px 140px; gap: 16px; }
  .ai-intro__content { grid-template-columns: minmax(0, 1fr) 164px minmax(0, 1fr); gap: 18px; }
  .ai-suite-stage { grid-template-columns: minmax(0, 1fr) 164px minmax(0, 1fr); grid-template-rows: 360px; gap: 18px; }
  .ai-suite-tabs button { min-height: 50px; }
  .ai-suite-tabs button > span:last-child { font-size: 17px; line-height: 22px; }
  .ai-suite-controls { gap: 7px; }
  .ai-suite-controls button { width: 38px; height: 38px; }
  .ai-suite-details { gap: 30px; padding: 36px; }
  .ai-finishes__grid { --gap: 14px; }
  .ai-finishes__caption { padding-inline: 10px; }
}

@media (max-width: 1024px) {
  .ai-hero { height: 720px; }
  .ai-hero__inner { padding-top: 80px; }
  .ai-centered-heading:not(.ai-finish-heading):not(.ai-appliance-heading) h2 { font-size: 48px; line-height: 53px; }
  .ai-intro__content { grid-template-columns: minmax(0, 1fr) 148px minmax(0, 1fr); gap: 14px; }
  .ai-suite-stage { grid-template-columns: minmax(0, 1fr) 148px minmax(0, 1fr); grid-template-rows: 320px; gap: 14px; }
  .ai-suite-tabs button { min-height: 48px; }
  .ai-suite-tabs button > span:last-child { font-size: 16px; line-height: 21px; }
  .ai-suite-controls button { width: 36px; height: 36px; }
  .ai-suite-controls > span { min-width: 42px; font-size: 11px; }
  .ai-suite-details { grid-template-columns: 1fr 1fr; }
  .ai-suite-details > div:last-child { grid-column: 1 / -1; }
  .ai-finishes__grid { --columns: 3; --gap: 24px; }
  .ai-cases__slide { flex-basis: 50%; }
  .ai-case-card { height: auto; overflow: visible; border-radius: 0; }
  .ai-case-card__image { height: auto !important; aspect-ratio: 1.40625; border-radius: 24px; }
  .ai-case-card__image::after { display: none; }
  .ai-case-card__body--side { opacity: 1; transform: none; }
  .ai-case-card__body--featured { display: none; }
}

@media (max-width: 1023px) {
  .ai-finish-heading h2, .ai-appliance-heading h2 { font-size: 42px; }
  .ai-finish-heading h2 .ai-finish-heading__chinese, .ai-appliance-heading h2 .ai-appliance-heading__chinese { font-size: 32px; }
  .ai-section-heading h2, .ai-cases__heading > h2 { font-size: 42px; }
  .ai-collections-chinese { font-size: 32px; }
  .ai-series-drawer { display: none; }
}

@media (max-width: 767px) {
  .ai-hero { height: 760px; }
  .ai-hero__inner { width: auto; margin: 0 15px; padding-top: 66px; }
  .ai-hero__heading { top: 96px; width: auto; margin: 0 15px; }
  .ai-hero__heading h1 { font-size: 50px; line-height: 60px; }
  .ai-hero__heading--story { width: calc(100% - 30px); margin-inline: auto; }
  .ai-hero__subtitle { margin: 24px 0 12px; font-size: 20px; }
  .ai-hero__bottom { right: 0; bottom: 18px; flex-direction: column; align-items: flex-end; gap: 12px; }
  .ai-hero__actions { min-height: 98px; grid-template-columns: 70px 98px; gap: 12px; border-radius: 18px; padding: 14px; }
  .ai-hero__explore-link { gap: 6px; font-size: 12px; line-height: 18px; }
  .ai-hero__explore-link svg { width: 16px; height: 16px; }
  .ai-hero__catalogue-link { width: 70px; height: 70px; font-size: 11px; line-height: 15px; }
  .ai-hero__story-controls { justify-content: flex-start; }
  .ai-hero__watermark { right: 15px; bottom: -26px; font-size: 100px; }
  .ai-intro, .ai-finishes, .ai-equipment, .ai-cases { padding: 60px 0; }
  .ai-section-heading { display: flex; flex-direction: column; align-items: center; gap: 28px; text-align: center; }
  .ai-section-heading h2 { margin-top: 0; }
  .ai-centered-heading h2, .ai-centered-heading--compact h2 { font-size: 32px; line-height: 37px; }
  .ai-finish-heading h2, .ai-appliance-heading h2 { font-size: 30px; line-height: 1.2; }
  .ai-finish-heading h2 .ai-finish-heading__chinese, .ai-appliance-heading h2 .ai-appliance-heading__chinese { font-size: 28px; }
  .ai-section-heading h2 { font-size: 30px; }
  .ai-collections-chinese { margin-right: 0; font-size: 28px; }
  .ai-intro__content { display: block; margin-top: 40px; padding-top: 32px; text-align: center; }
  .ai-intro__content h3 { margin-inline: auto; }
  .ai-intro__paragraphs { margin-top: 28px; }
  .ai-suite-stage { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: auto 240px; gap: 12px; margin-top: 40px; }
  .ai-suite-center { grid-column: 1 / -1; grid-row: 1; gap: 14px; }
  .ai-suite-tabs { display: grid; grid-template-columns: 1fr 1fr; }
  .ai-suite-tabs button { min-height: 50px; border: 1px solid #e3e3e8; padding: 0 10px; }
  .ai-suite-tabs button:first-child { border-top: 1px solid #e3e3e8; }
  .ai-suite-tabs button > span:last-child { font-size: 16px; }
  .ai-suite-image--left-top { grid-column: 1; grid-row: 2; }
  .ai-suite-image--right-top { grid-column: 2; grid-row: 2; }
  .ai-suite-image { border-radius: 16px; }
  .ai-suite-details { display: block; margin-top: 16px; padding: 28px 22px; }
  .ai-suite-details > div:nth-child(2) { padding-top: 0; }
  .ai-suite-details > div + div { margin-top: 28px; }
  .ai-suite-details h3 { font-size: 20px; line-height: 30px; }
  .ai-finishes { padding-bottom: 40px; }
  .ai-equipment { padding-top: 40px; }
  .ai-finishes__grid { --columns: 2; --gap: 14px; row-gap: 20px; margin-top: 38px; }
  .ai-finishes__image { border-radius: 16px; }
  .ai-equipment__carousel { margin-top: 38px; }
  .ai-equipment__grid { --columns: 2; --gap: 14px; }
  .ai-equipment__action { width: 52px; height: 52px; opacity: 1; transform: translate(-50%, -50%); }
  .ai-cases__heading { display: block; text-align: center; }
  .ai-cases__heading > h2 { margin-inline: auto; padding: 28px 0 30px; font-size: 30px; line-height: 1.2; }
  .ai-cases__viewport { margin-top: 38px; }
  .ai-cases__slide { flex-basis: 100%; }
  .ai-case-card__body { min-height: 0; padding-top: 18px; }
  .ai-case-card__body h3 { font-size: 20px; line-height: 30px; }
}

@media (max-width: 390px) {
  .ai-suite-stage { grid-template-rows: auto 220px; }
  .ai-suite-tabs button { grid-template-columns: 24px 1fr; gap: 7px; }
  .ai-suite-tabs__icon { width: 22px; height: 22px; }
}

@media (prefers-reduced-motion: reduce) {
  .ai-suite-image, .ai-suite-details { animation: none; }
  .ai-series-drawer, .ai-finishes__image, .ai-equipment__image :deep(img), .ai-equipment__action, .ai-case-card :deep(img) { transition: none; }
}
</style>
