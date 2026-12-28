<script setup lang="ts">
const cmsCopy = await useCmsResource('view-pages-about-introduce', {"copy":{"text1":"SAKURA KITCHEN Stories","text2":"櫻花整體廚房紀事","text3":"","field4":"","text5":"SAKURA 品牌承諾","text6":"專屬品牌識別","text7":"Signature Brand Identity","text8":"","text9":"櫻花整體廚房之廚具，除於門板張貼SAKURA KITCHEN之品牌銘板外，亦會於下列地方標示 SAKURA Logo","field10":"body"},"cmsSettings":{"visible":true,"seoTitle":"","seoDescription":""}})

import { aboutPageCopy } from '~/shared/cms/brand-pages.mjs'
import { aboutBreadcrumb } from '~/shared/cms/page-breadcrumbs.mjs'
import emblaCarouselVue from 'embla-carousel-vue'
import { ChevronLeft, ChevronRight, Plus, X } from 'lucide-vue-next'
import { brandHistory as cmsSeed_brandHistory, brandHistoryHighlights as cmsSeed_brandHistoryHighlights, brandIdentities as cmsSeed_brandIdentities, brandValues as cmsSeed_brandValues } from '~/data/aboutUs'
const { brandHistory, brandHistoryHighlights, brandIdentities, brandValues } = await useCmsResource('data-aboutUs', { brandHistory: cmsSeed_brandHistory, brandHistoryHighlights: cmsSeed_brandHistoryHighlights, brandIdentities: cmsSeed_brandIdentities, brandValues: cmsSeed_brandValues })


const about = computed(() => aboutPageCopy(cmsCopy.copy))
const trail = computed(() => aboutBreadcrumb(cmsCopy.copy))
const historyFocus = useCmsFocus('about')
const historyIndex = Number(historyFocus.value)
const historyYear = brandHistory[historyIndex]?.year
const activeHistoryYear = ref(brandHistoryHighlights.find(row => row.year === historyYear)?.year ?? '1978')
const activeHistory = computed(() => brandHistoryHighlights.find(item => item.year === activeHistoryYear.value) ?? brandHistoryHighlights[0]!)
const [historyEmblaRef, historyEmblaApi] = emblaCarouselVue({ align: 'start', loop: false, slidesToScroll: 1 })
const historyPaused = ref(false)
const historyResetPhase = ref<'idle' | 'out' | 'in'>('idle')
const reducedMotion = useReducedMotion()
let historyTimer: ReturnType<typeof setInterval> | undefined
let historyResetIndex = 0
const activeValueId = ref<(typeof brandValues)[number]['id']>('service')
const valuesSection = ref<HTMLElement | null>(null)
const valuesStage = ref<HTMLElement | null>(null)
const mobileValues = ref(false)
const nativeValuesTimeline = ref(false)
let valuesProgress = -1
let valuesTop = 0
let valuesRange = 1
let valuesImages: HTMLElement[] = []
let valuesCards: HTMLElement[] = []
let valuesServiceRail: HTMLElement | null = null
let valuesObserver: ResizeObserver | undefined
let valuesFrame = 0

function refreshValuesLayout() {
  mobileValues.value = window.matchMedia('(max-width: 767px)').matches
  const section = valuesSection.value
  const stage = valuesStage.value
  if (mobileValues.value && section && stage) {
    valuesTop = parseFloat(getComputedStyle(stage).top) || 0
    // Use the fixed rail's real edge rather than estimating Safari toolbar/safe-area offsets.
    if (valuesServiceRail) {
      const height = `${Math.max(1, valuesServiceRail.getBoundingClientRect().top - valuesTop)}px`
      if (section.style.getPropertyValue('--value-visible-height') !== height) section.style.setProperty('--value-visible-height', height)
    }
    valuesRange = Math.max(1, section.offsetHeight - stage.offsetHeight)
  }
  valuesProgress = -1
  scheduleValuesProgress()
}

function updateValuesProgress() {
  valuesFrame = 0
  const section = valuesSection.value
  const stage = valuesStage.value
  if (!mobileValues.value || !section || !stage || !brandValues.length) return
  const progress = Math.max(0, Math.min(1, (valuesTop - section.getBoundingClientRect().top) / valuesRange))
  if (progress === valuesProgress) return
  valuesProgress = progress
  activeValueId.value = brandValues[Math.min(brandValues.length - 1, Math.floor(progress * brandValues.length))]!.id
  if (nativeValuesTimeline.value) return
  // Older browsers update only these layers, without rerendering Vue on every scroll frame.
  stage.style.setProperty('--value-image-shift', `${reducedMotion.value ? 0 : (progress - .5) * 24}px`)
  brandValues.forEach((_, index) => {
    for (const [key, value] of Object.entries(valuesLayerStyle(index) ?? {})) {
      valuesImages[index]?.style.setProperty(key, String(value))
      valuesCards[index]?.style.setProperty(key, String(value))
    }
  })
}

function scheduleValuesProgress() {
  if (!valuesFrame) valuesFrame = requestAnimationFrame(updateValuesProgress)
}

const valuesStyle = computed(() => ({
  '--value-count': brandValues.length,
}))
function valuesLayerStyle(index: number) {
  if (!mobileValues.value) return undefined
  if (nativeValuesTimeline.value) return {
    '--value-image-start': `${(index - .18) / brandValues.length * 100}%`,
    '--value-image-end': `${(index + .18) / brandValues.length * 100}%`,
    '--value-copy-start': `${(index === 0 ? 0 : index - .02) / brandValues.length * 100}%`,
    '--value-copy-end': `${(index + (index === brandValues.length - 1 ? .14 : .98)) / brandValues.length * 100}%`,
  }
  const phase = Math.max(0, valuesProgress) * brandValues.length
  const clamp = (value: number) => Math.max(0, Math.min(1, value))
  const incoming = index === 0 ? 1 : clamp((phase - index + .18) / .36)
  const enterCopy = index === 0 ? 1 : clamp((phase - index + .02) / .16)
  const leaveCopy = index === brandValues.length - 1 ? 1 : clamp((index + .98 - phase) / .16)
  const active = activeValueId.value === brandValues[index]?.id
  return {
    '--value-image-opacity': reducedMotion.value ? Number(active) : incoming,
    '--value-copy-opacity': reducedMotion.value ? Number(active) : enterCopy * leaveCopy,
    '--value-copy-y': `${reducedMotion.value ? 0 : (1 - enterCopy - (1 - leaveCopy)) * 18}px`,
    '--value-copy-visibility': enterCopy * leaveCopy > 0 || active ? 'visible' : 'hidden',
  }
}

const identityTrack = ref<HTMLElement | null>(null)
const identityViewportRatio = ref(1)
const identityScrollRatio = ref(0)
const identityLightboxOpen = ref(false)
const activeIdentityIndex = ref(0)
const activeIdentity = computed(() => brandIdentities[activeIdentityIndex.value] ?? brandIdentities[0]!)

function resetHistory(index: number) {
  const api = historyEmblaApi.value
  if (!api) return
  if (reducedMotion.value) {
    api.scrollTo(index, true)
    return
  }
  historyResetIndex = index
  historyResetPhase.value = 'out'
}

function finishHistoryReset() {
  const api = historyEmblaApi.value
  if (historyResetPhase.value === 'out' && api) {
    // Reposition only after fade-out so the full timeline never sweeps backwards.
    api.scrollTo(historyResetIndex, true)
    historyResetPhase.value = 'in'
  } else historyResetPhase.value = 'idle'
}

function moveHistory(direction: number) {
  const api = historyEmblaApi.value
  if (!api || historyResetPhase.value !== 'idle' || api.scrollSnapList().length < 2) return
  if (direction > 0) {
    if (api.canScrollNext()) api.scrollNext(reducedMotion.value)
    else resetHistory(0)
  } else if (api.canScrollPrev()) api.scrollPrev(reducedMotion.value)
  else resetHistory(api.scrollSnapList().length - 1)
}

function updateHistoryFocus(event: FocusEvent) {
  historyPaused.value = event.target instanceof HTMLElement && event.target.matches(':focus-visible')
}

function updateIdentityProgress() {
  const track = identityTrack.value
  if (!track) return
  const maximum = Math.max(0, track.scrollWidth - track.clientWidth)
  identityViewportRatio.value = Math.min(1, track.clientWidth / track.scrollWidth)
  identityScrollRatio.value = maximum === 0 ? 0 : track.scrollLeft / maximum
}

function openIdentity(index: number) {
  activeIdentityIndex.value = index
  identityLightboxOpen.value = true
}

function scrollIdentity(direction: number) {
  const track = identityTrack.value
  const card = track?.querySelector<HTMLElement>('.about-identity__card')
  if (!track || !card) return
  track.scrollBy({ left: direction * (card.offsetWidth + parseFloat(getComputedStyle(track).gap)), behavior: reducedMotion.value ? 'instant' : 'smooth' })
}

function closeIdentity() {
  identityLightboxOpen.value = false
}

function shiftIdentity(direction: number) {
  activeIdentityIndex.value = (activeIdentityIndex.value + direction + brandIdentities.length) % brandIdentities.length
}

function handleIdentityKeyboard(event: KeyboardEvent) {
  if (!identityLightboxOpen.value) return
  if (event.key === 'Escape') closeIdentity()
  if (event.key === 'ArrowLeft') shiftIdentity(-1)
  if (event.key === 'ArrowRight') shiftIdentity(1)
}

const identityProgressStyle = computed(() => ({
  width: `${identityViewportRatio.value * 100}%`,
  transform: `translateX(${identityScrollRatio.value * ((1 / identityViewportRatio.value) - 1) * 100}%)`,
}))

watch(reducedMotion, refreshValuesLayout)

watch([historyEmblaApi, reducedMotion], ([api, isReduced]) => {
  if (historyTimer) clearInterval(historyTimer)
  historyResetPhase.value = 'idle'
  if (api && historyFocus.value && brandHistory[historyIndex]) {
    api.scrollTo(historyIndex, true)
    return
  }
  if (api && !isReduced) historyTimer = setInterval(() => {
    if (!historyPaused.value) moveHistory(1)
  }, 3500)
}, { immediate: true })

onMounted(() => {
  nextTick(updateIdentityProgress)
  nativeValuesTimeline.value = CSS.supports('animation-timeline: view()') && CSS.supports('animation-range: contain 0% contain 100%')
  valuesImages = Array.from(valuesStage.value?.querySelectorAll<HTMLElement>('.about-values__image') ?? [])
  valuesCards = Array.from(valuesStage.value?.querySelectorAll<HTMLElement>('.about-values__card') ?? [])
  valuesServiceRail = document.querySelector<HTMLElement>('.floating-buttons')
  valuesObserver = new ResizeObserver(refreshValuesLayout)
  if (valuesSection.value) valuesObserver.observe(valuesSection.value)
  if (valuesStage.value) valuesObserver.observe(valuesStage.value)
  if (valuesServiceRail) valuesObserver.observe(valuesServiceRail)
  nextTick(refreshValuesLayout)
  window.addEventListener('resize', refreshValuesLayout)
  window.visualViewport?.addEventListener('resize', refreshValuesLayout)
  window.addEventListener('scroll', scheduleValuesProgress, { passive: true })
  window.addEventListener('resize', updateIdentityProgress)
  window.addEventListener('keydown', handleIdentityKeyboard)
})

onBeforeUnmount(() => {
  if (historyTimer) clearInterval(historyTimer)
  cancelAnimationFrame(valuesFrame)
  window.removeEventListener('scroll', scheduleValuesProgress)
  valuesObserver?.disconnect()
  window.removeEventListener('resize', refreshValuesLayout)
  window.visualViewport?.removeEventListener('resize', refreshValuesLayout)
  window.removeEventListener('resize', updateIdentityProgress)
  window.removeEventListener('keydown', handleIdentityKeyboard)
})

useSeoMeta({
  title: '關於我們｜SAKURA 整體廚房',
  description: '認識 SAKURA 整體廚房自 1978 年以來的品牌歷程、核心承諾與專屬品牌辨識。',
  ogTitle: '關於我們｜SAKURA 整體廚房',
  ogDescription: '從專業設計、品牌整合到永久免費安心健檢，了解 SAKURA 整體廚房如何陪伴台灣家庭打造理想廚房。',
  ogImage: '/section-5/about-us/banner-kitchen.jpg',
})
useHead(() => ({ ...(cmsCopy.cmsSettings.seoTitle ? {title:cmsCopy.cmsSettings.seoTitle}:{}), meta: cmsCopy.cmsSettings.seoDescription ? [{name:'description',content:cmsCopy.cmsSettings.seoDescription}] : [] }))
</script>

<template>
  <template v-if="cmsCopy.cmsSettings.visible">
  <main class="about-us-page">
    <InternalAboutUsHero :title="about.heroTitle" :home="trail.breadcrumbHome" :current="trail.breadcrumbList" />

    <section class="about-services" aria-labelledby="about-services-title">
      <div class="about-rail">
        <header class="about-services__heading">
          <InternalTemplateHeadingRail v-reveal="{ anim: 'opalMoveRight' }" :label="about.historyLabel" data-ev="opalMoveRight" class="ev" />
          <h2 id="about-services-title" v-reveal="{ anim: 'opalMoveLeft' }" data-ev="opalMoveLeft" class="ev"><span class="bilingual-heading-lead"><span class="about-stories-eyebrow">{{ about.historyLead }}</span><b class="about-stories-chinese"><InternalHeadingText :text="about.historyChineseFirst" /></b></span><span class="bilingual-heading-english" style="color: inherit"><InternalHeadingText :text="about.historyEnglishFirst" /></span><br /><b class="about-stories-chinese bilingual-heading-chinese-part"><InternalHeadingText :text="about.historyChineseSecond" /></b><span class="bilingual-heading-english" style="color: inherit"><InternalHeadingText :text="about.historyEnglishSecond" /></span></h2>
        </header>

        <div class="about-services__panel">
          <div v-reveal="{ anim: 'opalScaleUp' }" data-ev="opalScaleUp" class="about-services__visual ev">
            <InternalBrandImage
              :key="activeHistory.year"
              :src="activeHistory.image"
              :alt="`${activeHistory.year} ${activeHistory.summary ?? activeHistory.description}`"
              class="about-services__visual-image"
            />
            <div class="about-services__visual-shade" aria-hidden="true" />
            <div class="about-services__visual-copy">
              <span>{{ activeHistory.year }}</span>
            </div>
          </div>

          <div v-reveal="{ anim: 'opalMoveLeft', delay: 100 }" data-ev="opalMoveLeft" class="about-services__list ev" style="animation-delay:100ms">
            <div
              v-for="item in brandHistoryHighlights"
              :key="item.year"
              class="about-services__item"
              :class="{ 'is-open': activeHistoryYear === item.year }"
            >
              <button
                :id="`history-trigger-${item.year}`"
                type="button"
                :aria-expanded="activeHistoryYear === item.year"
                :aria-controls="`history-panel-${item.year}`"
                @click="activeHistoryYear = item.year"
              >
                <span class="about-services__question"><span class="about-services__year">{{ item.year }}</span>{{ item.templateQuestion ?? item.description }}</span>
                <span class="about-services__plus" aria-hidden="true">{{ activeHistoryYear === item.year ? '−' : '+' }}</span>
              </button>
              <div
                :id="`history-panel-${item.year}`"
                class="about-services__answer"
                :class="{ 'is-open': activeHistoryYear === item.year }"
                role="region"
                :aria-hidden="activeHistoryYear !== item.year"
                :aria-labelledby="`history-trigger-${item.year}`"
              >
                <div><p>{{ item.description }}</p></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="about-history" aria-label="櫻花整體廚房品牌紀事">
      <div class="about-rail">
        <div v-reveal="{ anim: 'fadeIn' }" class="about-history__carousel" @focusin="updateHistoryFocus" @focusout="historyPaused = false">
          <div id="about-history-carousel" ref="historyEmblaRef" class="about-history__viewport" :class="{ 'is-resetting': historyResetPhase === 'out', 'is-transitioning': historyResetPhase !== 'idle' }" :aria-busy="historyResetPhase !== 'idle'" role="region" aria-label="櫻花整體廚房品牌紀事輪播" tabindex="0" @transitionend.self="finishHistoryReset" @keydown.left.prevent="moveHistory(-1)" @keydown.right.prevent="moveHistory(1)">
            <div class="about-history__grid">
              <article
                v-for="item in brandHistory"
                :key="item.year"
                class="about-history__card"
              >
                <InternalBrandImage :src="item.image" :alt="`${item.year} 年品牌記事`" class="about-history__image" />
                <div class="about-history__content">
                  <span class="about-history__icon-slot"><img v-if="item.icon" :src="item.icon" :alt="cmsCopy.copy.field4" aria-hidden="true" class="about-history__icon" /></span>
                  <span class="about-history__year">{{ item.year }}</span>
                  <p>{{ item.description }}</p>
                </div>
              </article>
            </div>
          </div>
          <button type="button" class="about-history__nav about-history__nav--previous" :aria-disabled="historyResetPhase !== 'idle'" aria-label="上一則品牌記事" @click="moveHistory(-1)"><ChevronLeft aria-hidden="true" /></button>
          <button type="button" class="about-history__nav about-history__nav--next" :aria-disabled="historyResetPhase !== 'idle'" aria-label="下一則品牌記事" @click="moveHistory(1)"><ChevronRight aria-hidden="true" /></button>
        </div>
      </div>
    </section>

    <section ref="valuesSection" class="about-values elementor-widget-antra-banner-process" :class="{ 'has-native-values-timeline': nativeValuesTimeline }" :style="valuesStyle" aria-labelledby="about-values-title">
      <h2 id="about-values-title" class="sr-only">{{ cmsCopy.copy.text5 }}</h2>
      <div data-ev="opalScaleUp">
        <div ref="valuesStage" class="about-values__stage">
          <div class="about-values__image-list" aria-hidden="true">
            <InternalBrandImage
              v-for="(value, index) in brandValues"
              :key="value.id"
              :src="value.image"
              :alt="value.title.replace('\n', ' ')"
              class="about-values__image"
              :class="{ 'is-active': activeValueId === value.id }"
              :style="valuesLayerStyle(index)"
            />
          </div>
          <div class="about-values__shade" aria-hidden="true" />
          <div class="about-values__columns">
            <article
              v-for="(value, index) in brandValues"
              :key="value.id"
              class="about-values__card elementor-banner-process-item"
              :class="{ 'is-active': activeValueId === value.id }"
              :style="valuesLayerStyle(index)"
              :tabindex="mobileValues ? -1 : 0"
              :aria-hidden="mobileValues && activeValueId !== value.id ? true : undefined"
              @mouseenter="!mobileValues && (activeValueId = value.id)"
              @focus="!mobileValues && (activeValueId = value.id)"
              @click="!mobileValues && (activeValueId = value.id)"
            >
              <div class="about-values__copy banner-process-caption">
                <span class="number">{{ String(index + 1).padStart(2, '0') }}</span>
                <span class="about-values__eyebrow">{{ value.eyebrow }}</span>
                <h3 class="banner-process-title">{{ value.title }}</h3>
                <p
                  class="banner-process-content"
                  :class="{ 'is-empty': !value.description }"
                  :aria-hidden="!value.description"
                >{{ value.description || '\u00a0' }}</p>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>

    <section class="about-identity" aria-labelledby="about-identity-title">
      <div class="about-identity__rail">
        <header class="about-identity__heading">
          <InternalTemplateHeadingRail v-reveal="{ anim: 'opalMoveRight' }" :label="about.identityLabel" data-ev="opalMoveRight" class="ev" />
          <h2 id="about-identity-title" v-reveal="{ anim: 'opalMoveLeft' }" data-ev="opalMoveLeft" class="ev"><span class="bilingual-heading-lead"><span class="about-identity-eyebrow">{{ about.identityLead }}</span><b class="about-identity-chinese"><InternalHeadingText :text="about.identityChinese" /></b></span><span class="bilingual-heading-english" style="color: inherit"><InternalHeadingText :text="about.identityEnglishFirst" /><br /> <InternalHeadingText :text="about.identityEnglishSecond" /></span></h2>
        </header>

        <p class="about-identity__description">{{ cmsCopy.copy.text9 }}</p>

        <div class="about-identity__carousel">
        <div ref="identityTrack" class="about-identity__grid" role="region" aria-label="SAKURA 品牌辨識圖片輪播" tabindex="0" @scroll.passive="updateIdentityProgress" @keydown.left.prevent="scrollIdentity(-1)" @keydown.right.prevent="scrollIdentity(1)">
          <article
            v-for="(identity, index) in brandIdentities"
            :key="identity.id"
            v-reveal="{ anim: 'opalMoveUp', delay: Math.min(index * 80, 240) }"
            data-ev="opalMoveUp"
            class="about-identity__card ev"
            :style="{ animationDelay: `${Math.min(index * 80, 240)}ms` }"
          >
            <button type="button" class="about-identity__media" :aria-label="`放大查看${identity.title}`" @click="openIdentity(index)">
              <InternalBrandImage :src="identity.image" :alt="identity.title" class="about-identity__image" />
              <span class="about-identity__zoom" aria-hidden="true"><Plus /></span>
            </button>
            <h3><InternalHeadingText :text="identity.title" /></h3>
          </article>
        </div>
        <button type="button" class="about-identity__nav about-identity__nav--previous" aria-label="上一張品牌辨識" :disabled="identityScrollRatio <= .001" @click="scrollIdentity(-1)"><ChevronLeft aria-hidden="true" /></button>
        <button type="button" class="about-identity__nav about-identity__nav--next" aria-label="下一張品牌辨識" :disabled="identityScrollRatio >= .999 || identityViewportRatio >= 1" @click="scrollIdentity(1)"><ChevronRight aria-hidden="true" /></button>
        </div>
        <div class="about-identity__progress" aria-hidden="true"><span :style="identityProgressStyle" /></div>
      </div>
    </section>

    <Teleport :to="cmsCopy.copy.field10">
      <div v-if="identityLightboxOpen" class="identity-lightbox" role="dialog" aria-modal="true" :aria-label="`${activeIdentity.title} 放大圖片`" @click.self="closeIdentity">
        <button type="button" class="identity-lightbox__close" aria-label="關閉放大圖片" @click="closeIdentity"><X /></button>
        <button type="button" class="identity-lightbox__nav identity-lightbox__nav--previous" aria-label="上一張品牌辨識圖片" @click="shiftIdentity(-1)"><ChevronLeft /></button>
        <figure class="identity-lightbox__figure">
          <InternalBrandImage :src="activeIdentity.image" :alt="activeIdentity.title" class="identity-lightbox__image" />
          <figcaption>{{ activeIdentity.title }}</figcaption>
        </figure>
        <button type="button" class="identity-lightbox__nav identity-lightbox__nav--next" aria-label="下一張品牌辨識圖片" @click="shiftIdentity(1)"><ChevronRight /></button>
      </div>
    </Teleport>
  </main>
</template>
</template>

<style scoped>
.about-us-page { overflow: hidden; color: #1c1c1d; background: #fafafa; }
.about-rail { width: min(1410px, 100%); margin-inline: auto; }

.about-services { padding: 100px 30px 110px; background: #fafafa; }
.about-services__heading { display: grid; grid-template-columns: 30% 70%; align-items: start; margin-bottom: 58px; }
.about-services__heading h2 { min-width: 0; margin: 70px 0 0; font-family: var(--font-display); font-size: 50px; font-weight: 400; line-height: 1.2; text-transform: none; }
.about-services__heading h2 span { color: #caa05c; }
.about-services__heading h2 .about-stories-eyebrow { display: inline-block; margin-right: 16px; border-bottom: 1px solid #bdbdbd; color: #1c1c1d; font-size: 18px; line-height: 22px; vertical-align: baseline; }
.about-stories-chinese { position: relative; top: -.06em; margin-right: 12px; color: #caa05c; font-family: var(--font-cjk-serif); font-size: 40px; font-weight: 600; line-height: 1.2; vertical-align: baseline; }
.about-services__panel { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 30px; }
.about-services__visual { position: relative; min-height: 610px; overflow: hidden; border-radius: 24px; background: #1c1c1d; }
.about-services__visual-image { position: absolute; inset: 0; width: 100%; height: 100%; }
.about-services__visual-image :deep(img) { transition: opacity .45s ease, transform .75s ease; }
.about-services__visual-shade { position: absolute; inset: 0; background: linear-gradient(180deg, transparent 35%, rgb(0 0 0 / 78%) 100%); }
.about-services__visual-copy { position: absolute; inset-inline: 35px; bottom: 35px; color: #fff; }
.about-services__visual-copy span { display: block; color: #fff; font-family: var(--font-ui); font-size: 38px; line-height: 42px; }
.about-services__list { align-self: center; padding-left: 40px; }
.about-services__item { border-top: 1px solid rgb(159 159 164 / 24%); }
.about-services__item:last-child { border-bottom: 1px solid rgb(159 159 164 / 24%); }
.about-services__list button { display: flex; width: 100%; align-items: center; justify-content: space-between; gap: 24px; padding: 18px 0; border: 0; color: #1c1c1d; background: transparent; text-align: left; cursor: pointer; }
.about-services__year { width: 40px; flex: none; margin-right: 26px; color: #9f9fa4; font-family: var(--font-cjk-sans); font-size: 16px; font-weight: 600; line-height: 30px; }
.about-services__question { display: flex; min-width: 0; align-items: baseline; font-family: var(--font-cjk-serif); font-size: 20px; font-weight: 600; line-height: 30px; }
.about-services__plus { flex: none; color: #1c1c1d; font-family: var(--font-ui); font-size: 22px; line-height: 1; }
.about-services__answer { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .45s ease; }
.about-services__answer.is-open { grid-template-rows: 1fr; }
.about-services__answer > div { overflow: hidden; }
.about-services__answer p { margin: 0; padding: 0 40px 32px 66px; color: #59585d; font-family: var(--font-cjk-sans); font-size: 15px; line-height: 25px; }

.about-history { padding: 0 30px 120px; background: #fafafa; }
.about-history__carousel { position: relative; }
.about-history__viewport { overflow: hidden; transition: opacity 450ms ease; }
.about-history__viewport.is-resetting { opacity: 0; }
.about-history__viewport.is-transitioning { pointer-events: none; }
.about-history__grid { display: flex; margin-left: -30px; touch-action: pan-y pinch-zoom; }
.about-history__card { min-width: 0; flex: 0 0 25%; padding-left: 30px; }
.about-history__image { width: 130px; height: 130px; border-radius: 24px; }
.about-history__content { position: relative; padding: 28px 0 0; }
.about-history__icon-slot { display: block; width: 25px; height: 25px; margin-bottom: 20px; }
.about-history__icon { display: block; width: 25px; height: 25px; filter: invert(68%) sepia(23%) saturate(865%) hue-rotate(358deg) brightness(93%); }
.about-history__year { display: block; margin-bottom: 13px; color: #caa05c; font-family: var(--font-ui); font-size: 30px; line-height: 34px; }
.about-history__content p { margin: 0; color: #59585d; font-family: var(--font-cjk-sans); font-size: 14px; line-height: 22px; }
.about-history__nav { position: absolute; z-index: 2; top: 65px; display: grid; width: 48px; height: 48px; place-items: center; border: 1px solid #e3e3e8; border-radius: 50%; color: #1c1c1d; background: rgb(255 255 255 / 90%); box-shadow: 0 8px 24px rgb(0 0 0 / 10%); cursor: pointer; transition: color .3s ease, background .3s ease, transform .3s ease; }
.about-history__nav--previous { left: -24px; }
.about-history__nav--next { right: 58px; }
.about-history__nav:hover { color: #fff; background: #caa05c; transform: scale(1.05); }
.about-history__nav svg { width: 20px; height: 20px; }

.about-values { padding: 0; background: #1c1c1d; }
.about-values__stage { position: relative; min-height: 820px; overflow: hidden; color: #fff; background: #1c1c1d; }
.about-values__image-list,
.about-values__shade,
.about-values__columns { position: absolute; inset: 0; }
.about-values__image { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; transition: opacity .5s ease, transform 1.2s ease; transform: scale(1.03); }
.about-values__image.is-active { opacity: 1; transform: scale(1); }
.about-values__shade { z-index: 1; background: linear-gradient(180deg, rgb(185 183 174 / 0%) 0%, rgb(134 132 126 / 54%) 19.25%, rgb(0 0 0 / 64%) 64%); pointer-events: none; }
.about-values__columns { z-index: 2; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); }
.about-values__card { position: relative; min-width: 0; overflow: hidden; border-right: 1px solid rgb(255 255 255 / 24%); color: #fff; cursor: pointer; outline-offset: -3px; }
.about-values__copy { position: absolute; inset-inline: 0; bottom: 0; padding: 0 27px 57px 57px; transition: transform .5s ease; transform: translateY(68px); }
.about-values__card.is-active .about-values__copy,
.about-values__card:hover .about-values__copy,
.about-values__card:focus-visible .about-values__copy { transform: translateY(0); }
.about-values__copy .number { display: block; margin: 0 0 8px; color: #e3e3e8; font-family: var(--font-ui); font-size: 30px; line-height: 34px; opacity: .1; }
.about-values__card.is-active .number,
.about-values__card:hover .number,
.about-values__card:focus-visible .number { color: #caa05c; opacity: 1; }
.about-values__eyebrow { display: block; margin-bottom: 7px; color: #caa05c; font-family: var(--font-cjk-sans); font-size: 12px; line-height: 18px; letter-spacing: .1em; text-transform: uppercase; }
.about-values__copy h3 { width: min(300px, 100%); min-height: 88px; margin: 0; padding: 8px 0 20px; color: #fff; font-family: var(--font-cjk-serif); font-size: 30px; font-weight: 500; line-height: 40px; white-space: pre-line; }
.about-values__copy p { width: min(286px, 100%); min-height: 72px; margin: 0; color: #fff; font-family: var(--font-cjk-sans); font-size: 14px; line-height: 22px; opacity: 0; visibility: hidden; transition: opacity .5s ease; }
.about-values__copy p.is-empty { opacity: 0; visibility: hidden; }
.about-values__card.is-active p,
.about-values__card:hover p,
.about-values__card:focus-visible p { opacity: 1; visibility: visible; }
.about-values__card.is-active p.is-empty,
.about-values__card:hover p.is-empty,
.about-values__card:focus-visible p.is-empty { opacity: 0; visibility: hidden; }

.about-identity { padding: 120px 30px 124px; background: #fff; }
.about-identity__rail { width: min(1410px, 100%); margin-inline: auto; }
.about-identity__heading { display: grid; grid-template-columns: 30% 70%; margin-bottom: 55px; }
.about-identity__heading h2 { min-width: 0; margin: 70px 0 0; font-family: var(--font-display); font-size: 50px; font-weight: 400; line-height: 1.2; text-transform: none; }
.about-identity__heading h2 span { color: #caa05c; }
.about-identity__heading h2 .about-identity-eyebrow { display: inline-block; margin-right: 16px; border-bottom: 1px solid #bdbdbd; color: #1c1c1d; font-size: 18px; line-height: 22px; vertical-align: baseline; }
.about-identity-chinese { position: relative; top: -.06em; margin-right: 12px; color: #caa05c; font-family: var(--font-cjk-serif); font-size: 40px; font-weight: 600; line-height: 1.2; vertical-align: baseline; }
.about-identity__description { width: min(930px, 100%); margin: -25px auto 52px; color: #59585d; font-family: var(--font-cjk-sans); font-size: 16px; line-height: 26px; text-align: center; }
.about-identity__grid { display: flex; gap: 30px; overflow-x: auto; padding-bottom: 15px; scrollbar-width: none; scroll-snap-type: x mandatory; }
.about-identity__grid::-webkit-scrollbar { display: none; }
.about-identity__card { min-width: 0; flex: 0 0 calc((100% - 90px) / 4); scroll-snap-align: start; }
.about-identity__carousel { position: relative; }
.about-identity__nav { position: absolute; z-index: 2; top: calc(50% - 24px); display: grid; width: 48px; height: 48px; place-items: center; border: 1px solid rgb(255 255 255 / 70%); border-radius: 50%; color: #fff; background: rgb(28 28 29 / 70%); cursor: pointer; }
.about-identity__nav--previous { left: 12px; }
.about-identity__nav--next { right: 12px; }
.about-identity__nav:disabled { opacity: .35; cursor: default; }
.about-identity__nav:not(:disabled):hover,
.about-identity__nav:focus-visible { background: #caa05c; outline: 2px solid #fff; outline-offset: 2px; }
.about-identity__media { position: relative; display: block; width: 100%; overflow: hidden; border: 0; padding: 0; border-radius: 24px; background: #e3e3e8; cursor: zoom-in; text-align: left; }
.about-identity__media::after { position: absolute; inset: 0; content: ""; background: rgb(0 0 0 / 50%); opacity: 0; transition: opacity .5s ease; }
.about-identity__image { width: 100%; aspect-ratio: 660 / 800; border-radius: 24px; }
.about-identity__image :deep(img) { transition: transform .5s ease; }
.about-identity__zoom { position: absolute; z-index: 2; top: 50%; left: 50%; display: grid; width: 60px; height: 60px; place-items: center; border: 1px solid rgb(255 255 255 / 60%); border-radius: 50%; color: #fff; opacity: 0; transition: opacity .5s ease, transform .5s ease; transform: translate(-50%, -50%) scale(.75); }
.about-identity__zoom svg { width: 24px; height: 24px; }
.about-identity__card:hover .about-identity__media::after,
.about-identity__card:hover .about-identity__zoom,
.about-identity__media:focus-visible::after,
.about-identity__media:focus-visible .about-identity__zoom { opacity: 1; }
.about-identity__card:hover .about-identity__zoom,
.about-identity__media:focus-visible .about-identity__zoom { transform: translate(-50%, -50%) scale(1); }
.about-identity__card:hover .about-identity__image :deep(img),
.about-identity__media:focus-visible .about-identity__image :deep(img) { transform: scale(1.2); }
.about-identity__media:focus-visible { outline: 3px solid #caa05c; outline-offset: 3px; }
.about-identity__card h3 { margin: 17px 0 0; font-family: var(--font-cjk-sans); font-size: 16px; font-weight: 400; line-height: 24px; }
.about-identity__progress { height: 2px; margin-top: 28px; overflow: hidden; background: #e3e3e8; }
.about-identity__progress span { display: block; height: 100%; background: #caa05c; transition: width .25s ease, transform .25s ease; transform-origin: left center; }

.identity-lightbox { position: fixed; z-index: 310; inset: 0; display: grid; grid-template-columns: auto minmax(0, 900px) auto; align-items: center; justify-content: center; gap: 24px; padding: 70px 30px 40px; background: rgb(0 0 0 / 88%); backdrop-filter: blur(10px); }
.identity-lightbox__figure { min-width: 0; margin: 0; color: #fff; text-align: center; }
.identity-lightbox__image { width: min(660px, 72vh, calc((100dvh - 150px) * 660 / 800)); max-width: 100%; margin-inline: auto; aspect-ratio: 660 / 800; border-radius: 24px; }
.identity-lightbox__figure figcaption { margin-top: 16px; font-family: var(--font-cjk-sans); font-size: 16px; line-height: 24px; }
.identity-lightbox__close,
.identity-lightbox__nav { display: grid; width: 48px; height: 48px; place-items: center; border: 1px solid rgb(255 255 255 / 48%); border-radius: 50%; color: #fff; background: rgb(0 0 0 / 30%); cursor: pointer; }
.identity-lightbox__close { position: absolute; top: 22px; right: 22px; }
.identity-lightbox__close svg,
.identity-lightbox__nav svg { width: 22px; height: 22px; }
.identity-lightbox__close:focus-visible,
.identity-lightbox__nav:focus-visible { outline: 2px solid #caa05c; outline-offset: 4px; }

@media (max-width: 1366px) {
  .about-services__visual { min-height: 540px; }
  .about-services__list { padding-left: 15px; }
  .about-services__question { font-size: 20px; line-height: 30px; }
  .about-values__stage { min-height: 680px; }
  .about-values__copy { padding: 0 22px 42px 28px; }
  .about-values__copy h3 { font-size: 23px; line-height: 29px; }
  .about-identity__grid { gap: 24px; }
  .about-identity__card { flex-basis: calc((100% - 72px) / 4); }
}

@media (min-width: 768px) and (max-width: 1600px) {
  .about-history { padding-right: 110px; }
}

@media (max-width: 1024px) {
  .about-services,
  .about-identity { padding-block: 80px; }
  .about-services__heading,
  .about-identity__heading { grid-template-columns: 27% 73%; }
  .about-services__panel { grid-template-columns: minmax(0, 44%) minmax(0, 56%); }
  .about-services__visual { min-height: 500px; }
  .about-services__visual-copy { inset-inline: 25px; bottom: 25px; }
  .about-services__list { padding-left: 0; }
  .about-services__list button { gap: 24px; }
  .about-services__question { font-size: 20px; line-height: 30px; }
  .about-history { padding-bottom: 80px; }
  .about-history__card { flex-basis: 33.3333%; }
  .about-values__stage { min-height: 820px; }
  .about-values__columns { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .about-values__card:nth-child(-n+2) { border-bottom: 1px solid rgb(255 255 255 / 24%); }
  .about-values__copy { padding: 0 24px 32px; transform: translateY(68px); }
  .about-identity__grid { gap: 24px; }
  .about-identity__card { flex-basis: calc((100% - 48px) / 3); }
}

@media (max-width: 1023px) {
  .about-services__heading h2 { font-size: 42px; }
  .about-stories-chinese { font-size: 32px; }
  .about-identity__heading h2 { font-size: 42px; }
  .about-identity-chinese { font-size: 32px; }
}

@media (max-width: 767px) {
  /* hidden creates a scroll container and prevents the values stage from sticking. */
  .about-us-page { overflow: clip; }
  .about-services { padding: 60px 15px 65px; }
  .about-services__heading,
  .about-identity__heading { display: block; margin-bottom: 30px; text-align: center; }
  .about-services__heading h2,
  .about-identity__heading h2 { margin-top: 20px; font-size: 30px; line-height: 35px; }
  .about-services__heading h2 { padding-right: 0; }
  .about-identity__heading h2 { padding-right: 0; }
  .about-identity__heading h2 .about-identity-eyebrow { display: block; width: fit-content; margin: 0 auto 8px; }
  .about-identity-chinese { display: block; top: auto; margin: 0 0 8px; font-size: 28px; }
  .about-services__heading h2 .about-stories-eyebrow { display: block; width: fit-content; margin: 0 auto 8px; }
  .about-stories-chinese { display: block; top: auto; margin: 0 0 8px; font-size: 28px; }
  .about-services__panel { display: block; }
  .about-services__visual { min-height: 420px; }
  .about-services__visual-copy span { font-size: 30px; line-height: 35px; }
  .about-services__list { padding-top: 20px; }
  .about-services__list button { align-items: flex-start; gap: 16px; padding: 18px 0; }
  .about-services__question { font-size: 20px; line-height: 30px; }
  .about-services__year { width: 34px; margin-right: 14px; font-size: 14px; }
  .about-services__plus { padding-top: 5px; }
  .about-services__answer p { padding: 0 0 26px 48px; }
  .about-history { padding: 0 15px 65px; }
  .about-history__grid { margin-left: -18px; }
  .about-history__card { flex-basis: min(82vw, 300px); }
  .about-history__card { padding-left: 18px; }
  .about-history__image { width: 150px; height: 150px; }
  .about-history__nav { top: 75px; width: 42px; height: 42px; }
  .about-history__nav--previous { left: -8px; }
  .about-history__nav--next { right: -8px; }
  /* Keep the scroll track stable while the stage fills Safari's changing visible viewport. */
  .about-values { --value-scroll-height: max(180px, calc(100svh - var(--site-header-height) - var(--mobile-service-clearance, 0px))); --value-frame-height: var(--value-visible-height, max(1px, calc(100dvh - var(--site-header-height) - var(--mobile-service-clearance, 0px)))); height: calc(var(--value-scroll-height) * var(--value-count)); }
  .about-values > div[data-ev] { height: 100%; }
  .about-values__stage { position: sticky; top: var(--site-header-height); height: var(--value-frame-height); min-height: 0; }
  /* Scroll progress owns the blend; timed transitions would lag behind a reversing finger. */
  .about-values__image,
  .about-values__image.is-active { opacity: var(--value-image-opacity, 0); transform: translateY(clamp(calc(var(--value-frame-height) * -.025), var(--value-image-shift), calc(var(--value-frame-height) * .025))) scale(1.06); transition: none; }
  .about-values__shade { background: rgb(0 0 0 / 40%); }
  .about-values__columns { display: block; }
  .about-values__card { position: absolute; inset: 0; display: flex; align-items: flex-start; justify-content: center; padding: clamp(12px, 4svh, 40px) 20px; border: 0; overflow-y: auto; cursor: default; opacity: var(--value-copy-opacity, 0); visibility: var(--value-copy-visibility, hidden); pointer-events: none; transform: translateY(var(--value-copy-y, 0px)); transition: none; }
  .about-values__card:nth-child(-n+2) { border-bottom: 0; }
  .about-values__card.is-active { opacity: var(--value-copy-opacity, 1); visibility: var(--value-copy-visibility, visible); pointer-events: auto; transform: translateY(var(--value-copy-y, 0px)); transition: none; }
  .about-values__copy { position: relative; inset: auto; width: 100%; min-width: 0; margin-block: auto; padding: 0; overflow-wrap: anywhere; text-align: center; transform: none; transition: none; }
  .about-values__copy p { transition: none; }
  .has-native-values-timeline { view-timeline-name: --about-values; view-timeline-axis: block; view-timeline-inset: var(--site-header-height) calc(100% - var(--site-header-height) - var(--value-frame-height)); }
  .has-native-values-timeline .about-values__image,
  .has-native-values-timeline .about-values__image.is-active { animation: values-image-in linear both, values-image-pan linear both; animation-timeline: --about-values, --about-values; animation-range: contain var(--value-image-start) contain var(--value-image-end), contain 0% contain 100%; }
  .has-native-values-timeline .about-values__image:first-child { opacity: 1; animation-name: none, values-image-pan; }
  .has-native-values-timeline .about-values__card,
  .has-native-values-timeline .about-values__card.is-active { visibility: visible; animation: values-copy linear both; animation-timeline: --about-values; animation-range: contain var(--value-copy-start) contain var(--value-copy-end); }
  .has-native-values-timeline .about-values__card:first-child { animation-name: values-copy-first; }
  .has-native-values-timeline .about-values__card:last-child { animation-name: values-copy-last; }
  .has-native-values-timeline .about-values__card:only-child { animation: none; opacity: 1; transform: none; }
  @keyframes values-image-in { from { opacity: 0; } to { opacity: 1; } }
  @keyframes values-image-pan {
    from { transform: translate3d(0, max(-12px, calc(var(--value-frame-height) * -.025)), 0) scale(1.06); }
    to { transform: translate3d(0, min(12px, calc(var(--value-frame-height) * .025)), 0) scale(1.06); }
  }
  @keyframes values-copy {
    0% { opacity: 0; transform: translate3d(0, 18px, 0); }
    16%, 84% { opacity: 1; transform: translate3d(0, 0, 0); }
    100% { opacity: 0; transform: translate3d(0, -18px, 0); }
  }
  @keyframes values-copy-first {
    0%, 83.673469% { opacity: 1; transform: translate3d(0, 0, 0); }
    100% { opacity: 0; transform: translate3d(0, -18px, 0); }
  }
  @keyframes values-copy-last {
    from { opacity: 0; transform: translate3d(0, 18px, 0); }
    to { opacity: 1; transform: translate3d(0, 0, 0); }
  }
  .about-values__copy .number { font-size: clamp(20px, 3.8svh, 30px); line-height: 1.15; color: #caa05c; opacity: 1; }
  .about-values__copy h3 { width: 100%; min-height: 0; padding: 8px 0 12px; font-size: clamp(20px, 4svh, 30px); line-height: 1.35; white-space: normal; text-wrap: balance; }
  .about-values__copy p { width: 100%; min-height: 0; font-size: clamp(12px, 2svh, 15px); line-height: 1.5; opacity: 1; visibility: visible; }
  .about-values__copy p.is-empty { display: none; }
  .about-identity { padding: 65px 15px 70px; }
  .about-identity__grid { gap: 14px; margin-right: -15px; padding-right: 15px; }
  .about-identity__card { flex-basis: min(76vw, 285px); }
  .about-identity__description { margin: -5px 0 32px; font-size: 15px; line-height: 24px; text-align: left; }
  .about-identity__card h3 { margin-top: 12px; font-size: 15px; line-height: 21px; }
  .about-identity__progress { margin-top: 20px; }
  .identity-lightbox { grid-template-columns: 42px minmax(0, 1fr) 42px; gap: 8px; padding: 70px 12px 24px; }
  .identity-lightbox__nav { width: 42px; height: 42px; }
}

@media (max-width: 767px) and (prefers-reduced-motion: reduce) {
  .about-values.has-native-values-timeline .about-values__image,
  .about-values.has-native-values-timeline .about-values__card { animation: none; opacity: 0; transform: none; }
  .about-values.has-native-values-timeline .about-values__image.is-active,
  .about-values.has-native-values-timeline .about-values__card.is-active { opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .about-services__plus,
  .about-services__visual-image :deep(img),
  .about-history__nav,
  .about-history__viewport,
  .about-values__card,
  .about-values__image,
  .about-values__copy,
  .about-values__copy p,
  .about-identity__media::after,
  .about-identity__zoom,
  .about-identity__image :deep(img) { transition: none; }
  .service-answer-enter-active,
  .service-answer-leave-active { transition: none; }
}
</style>
