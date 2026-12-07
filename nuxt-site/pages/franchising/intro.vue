<script setup lang="ts">
import {franchiseNewsHeading,franchiseNewsSecondParts} from '~/shared/cms/franchise-news-headings.mjs'
import {franchiseFaqHeading,franchiseFaqParts} from '~/shared/cms/franchise-faq.mjs'
import {franchiseSupportParts} from '~/shared/cms/franchise-support.mjs'
import {franchiseMarketingHeading,franchiseMarketingParts} from '~/shared/cms/franchise-marketing.mjs'
import {franchiseInvitationHeading} from '~/shared/cms/franchise-invitation.mjs'
import {franchiseAdvantagesHeading,franchiseAdvantageSecondParts} from '~/shared/cms/franchise-advantages.mjs'
import {franchisePartnersHeading,franchisePartnerHeadingParts,franchisePartnerVideoTitle} from '~/shared/cms/franchise-partners.mjs'
const cmsVisuals=await useCmsResource('site-visuals',{"images":{"asset_7692def0":"/section-3/store-songzhu.jpg","asset_7a7fece6":"/section-6/franchise/antra-original/h5-bg1.png","asset_39582b0b":"/section-6/franchise/antra-original/h5-bg02.png","asset_18ed1982":"/section-6/franchise/antra-original/h1-bg01.png","asset_52e702e4":"/section-6/franchise/antra-original/h1-bg01-1.png","asset_d0922f9d":"/section-6/franchise/antra-original/h1-bg02.png","asset_82b9dd3e":"/section-6/franchise/antra-original/h1-bg05.png","asset_38bb39f2":"/section-6/franchise/antra-original/h6-bg-3.png","asset_b3dcb152":"/section-6/builders/builder-hero.jpg","asset_1795db00":"/section-6/franchise/hero-store.jpg","asset_98d304fd":"/section-3/service-process/breadcrumb-df.jpg","asset_44761f00":"/section-5/brand-pavilion/pavilion-taichung.jpg","asset_9b0c0f62":"/home-2026/footer/kitchen-background.webp","asset_73c853de":"/services/h6-bg-2.jpg","asset_809f4bbe":"/section-3/store-chengde.jpg","asset_daa09d8d":"/section-5/brand-pavilion/banner.jpg","asset_10b5a86c":"/home-2026/brand-commitment-opening-frame.webp"},"brandVideoId":"wH374AF9wLI","franchiseVideoId":"sAuAjtpvZYk"})

const cmsCopy = await useCmsResource('view-pages-franchising-intro', {"copy":{"field1":"/section-6/franchise/hero-building.jpg","field2":"SAKURA KITCHEN 櫻花整體廚房門市建築外觀","text3":"FRANCHISE WITH US","text4":"為什麼選擇加盟","text5":"櫻花整體廚房?","text6":"為什麼選擇加盟櫻花整體廚房？","text7":"台灣櫻花陪伴消費者超過四十六年，在台灣家庭的滲透率超過73%，使用櫻花產品或服務的家庭總數超過700萬戶。","text8":"不僅連續36年獲得理想品牌，更穩坐熱水器、除油煙機、瓦斯爐三冠王寶座。","text9":"立即申請加盟 ","field10":"/section-6/franchise/hero-store.jpg","field11":"SAKURA KITCHEN 櫻花整體廚房加盟門市","field12":"/news/latest/2026-franchise-seminar","text13":"加盟說明會","text14":"加盟夥伴真實分享","text15":"Hear from Our Partners","text16":"","field17":"SAKURA KITCHEN Store Manager Stories","field18":"/section-6/franchise/marquee-1.webp","field19":"SAKURA KITCHEN 加盟夥伴與門市成果","field20":"/section-6/franchise/marquee-1.webp","field21":"","field22":"/section-6/franchise/marquee-2.webp","field23":"SAKURA KITCHEN 品牌活動與設計成果","field24":"/section-6/franchise/marquee-2.webp","field25":"","text26":"Franchise Advantages","text27":"Franchise ","text28":"Success Starts","text29":" Here","text30":"從生產、商品、品牌、展店到售後與人才培育，六大優勢建立能長期經營的完整系統。","text31":" · SAKURA","text32":"BUILD YOUR FUTURE WITH US","text33":"Join ","text34":"SAKURA KITCHEN","text35":"從開業到經營，讓您起步沒壓力！開店補助金讓您起步沒壓力，業績獎金幫您多賺一筆，還有專業教育訓練，穩穩站穩市場！","text36":"立即加盟","text37":"Celebrity ","text38":"Stories That","text39":" Inspire","text40":"Beautiful","text41":" Living","text42":"集團採用強勢整合行銷策略，結合多媒體廣告與數位行銷資源，持續推出高效宣傳活動，快速提升品牌影響力，為加盟店打造穩固的市場優勢。","text43":"加盟流程與辦法","field44":"/section-6/franchise/franchise-process.svg","field45":"加盟諮詢、資格審核、商圈與店址評估、營運計畫確認、簽約與店面規劃、教育訓練與實習、開幕與持續輔導七步流程","text46":"我要加盟","supportDestination":"","text47":"加盟資格與條件","text48":"最新加盟消息","text49":"Franchise Updates","text50":"","text51":"","field52":"/franchising/download","field53":"/section-6/franchise/franchise-download-cover-20261030.webp","field54":"櫻花整體廚房加盟資料封面","field55":"/franchising/download","text56":"加盟資料下載","text57":"報名加盟培訓課程，透過專業教育訓練與實戰支持，掌握廚具銷售核心技巧，為您開啟成功創業之路！","text58":"Franchise Information","text59":"Behind ","text60":"Every Statistic Pulses","text61":" A Human Story","field62":"/news/latest","text63":"查看更多 "},"cmsSettings":{"visible":true,"seoTitle":"","seoDescription":""}})

const newsHeading=computed(()=>franchiseNewsHeading(cmsCopy.copy))
const newsSecond=computed(()=>franchiseNewsSecondParts(newsHeading.value.newsEnglishTitleSecond))
const faqHeading=computed(()=>franchiseFaqHeading(cmsCopy.copy))
const faqFirst=computed(()=>franchiseFaqParts(faqHeading.value.faqEnglishTitleFirst))
const faqSecond=computed(()=>franchiseFaqParts(faqHeading.value.faqEnglishTitleSecond,true))
const supportItems=computed(()=>franchiseSupportHighlights.map(franchiseSupportParts))
const marketingHeading=computed(()=>franchiseMarketingHeading(cmsCopy.copy))
const marketingFirst=computed(()=>franchiseMarketingParts(marketingHeading.value.marketingEnglishTitleFirst))
const marketingSecond=computed(()=>franchiseMarketingParts(marketingHeading.value.marketingEnglishTitleSecond,true))
const invitationHeading=computed(()=>franchiseInvitationHeading(cmsCopy.copy))
const advantageHeading=computed(()=>franchiseAdvantagesHeading(cmsCopy.copy))
const advantageSecond=computed(()=>franchiseAdvantageSecondParts(advantageHeading.value.advantagesEnglishTitleSecond))
const partnerHeading=computed(()=>franchisePartnersHeading(cmsCopy.copy))
const partnerVideoTitle=computed(()=>franchisePartnerVideoTitle(cmsCopy.copy))
const partnerFirst=computed(()=>franchisePartnerHeadingParts(partnerHeading.value.partnersEnglishTitleFirst))
const partnerSecond=computed(()=>franchisePartnerHeadingParts(partnerHeading.value.partnersEnglishTitleSecond))

import emblaCarouselVue from 'embla-carousel-vue'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { FRANCHISE_FAQ_DISPLAY_LIMIT, FRANCHISE_FORM_URL as cmsSeed_FRANCHISE_FORM_URL, franchiseAdvantages as cmsSeed_franchiseAdvantages, franchiseFaqItems as cmsSeed_franchiseFaqItems, franchiseMarketingStories as cmsSeed_franchiseMarketingStories, franchiseQualifications as cmsSeed_franchiseQualifications, franchiseSupportHighlights as cmsSeed_franchiseSupportHighlights, franchiseTestimonials as cmsSeed_franchiseTestimonials,  } from '~/data/franchise'
import { newsArticles as cmsSeed_newsArticles } from '~/data/news'
import { franchiseNewsIds } from '~/shared/cms/public-content.mjs'
const { FRANCHISE_FORM_URL, franchiseAdvantages, franchiseFaqItems, franchiseMarketingStories, franchiseQualifications, franchiseSupportHighlights, franchiseTestimonials } = await useCmsResource('data-franchise', { FRANCHISE_FORM_URL: cmsSeed_FRANCHISE_FORM_URL, franchiseAdvantages: cmsSeed_franchiseAdvantages, franchiseFaqItems: cmsSeed_franchiseFaqItems, franchiseMarketingStories: cmsSeed_franchiseMarketingStories, franchiseQualifications: cmsSeed_franchiseQualifications, franchiseSupportHighlights: cmsSeed_franchiseSupportHighlights, franchiseTestimonials: cmsSeed_franchiseTestimonials })
const { newsArticles } = await useCmsResource('data-news', { newsArticles: cmsSeed_newsArticles })


useSeoMeta({
  title: '我要加盟｜SAKURA 整體廚房',
  description: '了解 SAKURA 整體廚房加盟優勢、總部支援、加盟流程與申請條件，加入全台專業廚房服務網絡。',
  ogTitle: '我要加盟｜SAKURA 整體廚房',
  ogDescription: '從自有工廠、品牌行銷、商圈評估到廚藝大學訓練，完整認識 SAKURA KITCHEN 加盟支援。',
  ogImage: '/section-6/franchise/hero-store.jpg',
})

const openFaq = ref(0)
const faqRoute=useRoute()
function syncFaqAnchor(hash=faqRoute.hash){const match=hash.match(/^#franchise-faq-(?:item|question|panel)-(\d+)$/);if(match&&Number(match[1])<FRANCHISE_FAQ_DISPLAY_LIMIT)openFaq.value=Number(match[1])}
watch(()=>faqRoute.hash,hash=>syncFaqAnchor(hash))
const [marketingViewport, marketingApi] = emblaCarouselVue({ align: 'start', loop: true, slidesToScroll: 1 })
// 奇數案例需兩輪交錯，避免無限循環時首尾同高。
const marketingSlides = computed(() => franchiseMarketingStories.length % 2 ? [...franchiseMarketingStories, ...franchiseMarketingStories] : franchiseMarketingStories)
const marketingPaused = ref(false)
const reducedMotion = useReducedMotion()
const marqueeRoot = ref<HTMLElement | null>(null)
const marqueeRatios = ref([0, 0])
const updateMarqueeRatio = (image: EventTarget | null, index: number) => {
  if (image instanceof HTMLImageElement && image.naturalWidth && image.naturalHeight) {
    marqueeRatios.value[index] = image.naturalWidth / image.naturalHeight
  }
}
let marketingTimer: ReturnType<typeof setInterval> | undefined
const activeAdvantageGroup = ref(0)
const advantageGroups = computed(() => Array.from(
  { length: Math.ceil(franchiseAdvantages.length / 2) },
  (_, index) => franchiseAdvantages.slice(index * 2, index * 2 + 2),
))
let advantageFrame = 0
const franchiseNews = franchiseNewsIds
  .map(id => newsArticles.find(article => article.id === id))
  .filter(article => article !== undefined)

const toggleFaq = (index: number) => {
  openFaq.value = openFaq.value === index ? -1 : index
}

const scrollMarketing = (direction: -1 | 1) => {
  if (direction > 0) marketingApi.value?.scrollNext(reducedMotion.value)
  else marketingApi.value?.scrollPrev(reducedMotion.value)
}

watch([marketingApi, reducedMotion], ([api, isReduced]) => {
  if (marketingTimer) clearInterval(marketingTimer)
  if (api && !isReduced) marketingTimer = setInterval(() => {
    if (!marketingPaused.value) scrollMarketing(1)
  }, 3500)
}, { immediate: true })

const updateActiveAdvantage = () => {
  cancelAnimationFrame(advantageFrame)
  advantageFrame = requestAnimationFrame(() => {
    const scenes = document.querySelectorAll<HTMLElement>('[data-advantage-group]')
    const viewportCenter = window.innerHeight * 0.5
    let closestIndex = 0
    let closestDistance = Number.POSITIVE_INFINITY

    scenes.forEach((scene) => {
      const rect = scene.getBoundingClientRect()
      const distance = Math.abs(rect.top + rect.height * 0.5 - viewportCenter)
      if (distance < closestDistance) {
        closestDistance = distance
        closestIndex = Number(scene.dataset.advantageGroup ?? 0)
      }
    })

    activeAdvantageGroup.value = closestIndex
  })
}

onMounted(() => {
  syncFaqAnchor()
  marqueeRoot.value?.querySelectorAll<HTMLImageElement>('.franchise-marquee__track > .franchise-image:first-child img').forEach(updateMarqueeRatio)
  updateActiveAdvantage()
  window.addEventListener('scroll', updateActiveAdvantage, { passive: true })
  window.addEventListener('resize', updateActiveAdvantage, { passive: true })
})

onBeforeUnmount(() => {
  if (marketingTimer) clearInterval(marketingTimer)
  cancelAnimationFrame(advantageFrame)
  window.removeEventListener('scroll', updateActiveAdvantage)
  window.removeEventListener('resize', updateActiveAdvantage)
})
useHead(() => ({ ...(cmsCopy.cmsSettings.seoTitle ? {title:cmsCopy.cmsSettings.seoTitle}:{}), meta: cmsCopy.cmsSettings.seoDescription ? [{name:'description',content:cmsCopy.cmsSettings.seoDescription}] : [] }))
</script>

<template>
  <template v-if="cmsCopy.cmsSettings.visible">
  <main class="franchise-page">
    <!-- Antra Home 05 / Banner Top / Elementor container 15c08dc -->
    <section id="introduction" class="franchise-hero hero-includes-header elementor-15c08dc" aria-labelledby="franchise-page-title">
      <InternalFranchiseImage :src="cmsCopy.copy.field1" :alt="cmsCopy.copy.field2" eager class="franchise-hero__background" />
      <span class="franchise-hero__overlay" aria-hidden="true" />
      <div class="source-rail-wide franchise-hero__inner internal-rail-safe">
        <div class="franchise-hero__grid">
          <div v-reveal="{ anim: 'opalMoveRight' }" data-ev="opalMoveRight" class="ev">
            <InternalSectionPill tone="dark">{{ cmsCopy.copy.text3 }}</InternalSectionPill>
            <h1 id="franchise-page-title">{{ cmsCopy.copy.text4 }}<span>{{ cmsCopy.copy.text5 }}</span></h1>
          </div>
          <div v-reveal="{ anim: 'opalMoveLeft', delay: 120 }" data-ev="opalMoveLeft" class="franchise-hero__aside ev">
            <p>{{ cmsCopy.copy.text7 }}</p>
            <p>{{ cmsCopy.copy.text8 }}</p>
            <div class="franchise-hero__actions">
              <NuxtLink id="franchise-hero-apply" :to="FRANCHISE_FORM_URL" target="_blank" rel="noopener" class="source-round-link source-round-link--hero">{{ cmsCopy.copy.text9 }}<span class="site-cta-icon source-round-link__icon"><ArrowRight aria-hidden="true" /></span></NuxtLink>
              <NuxtLink id="franchise-hero-seminar" :to="cmsCopy.copy.field12" target="_blank" rel="noopener" class="source-round-link source-round-link--hero">{{ cmsCopy.copy.text13 }}<span class="site-cta-icon source-round-link__icon"><ArrowRight aria-hidden="true" /></span></NuxtLink>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Antra Home 05 / Image Top / Elementor container 729c843 -->
    <div v-reveal="{ anim: 'opalMoveUp', delay: 260 }" data-ev="opalMoveUp" class="source-rail-wide franchise-hero-media elementor-729c843 ev">
      <InternalFranchiseImage :src="cmsCopy.copy.field10" :alt="cmsCopy.copy.field11" eager />
    </div>

    <!-- Antra Home 05 / About Antra / Elementor container df512f3 -->
    <section class="franchise-about elementor-df512f3" aria-labelledby="franchise-story-title">
      <div class="source-rail-wide internal-rail-safe">
        <div class="franchise-about__grid">
          <InternalTemplateHeadingRail v-reveal="{ anim: 'opalMoveRight' }" id="franchise-partners-label" :label="partnerHeading.partnersEnglishLabel" source="home5" class="source-heading-rail" />

          <div class="franchise-about__content">
            <h2 id="franchise-story-title" v-reveal="{ anim: 'opalMoveLeft', delay: 100 }"><b id="franchise-partners-chinese-title" class="franchise-partners-chinese"><InternalHeadingText :text="partnerHeading.partnersChineseTitle" /></b><span id="franchise-partners-english-first"><InternalHeadingText :text="partnerFirst[0]" /><span><InternalHeadingText :text="partnerFirst[1]" /></span></span><br /><span id="franchise-partners-english-second"><InternalHeadingText :text="partnerSecond[0]" /><span><InternalHeadingText :text="partnerSecond[1]" /></span></span></h2>
            <div v-reveal="{ anim: 'opalScaleUp' }" data-ev="opalScaleUp" id="franchise-partners-video" class="franchise-about__video ev">
              <InternalFranchiseVideo :video-id="cmsVisuals.franchiseVideoId" :title="partnerVideoTitle" />
            </div>

            <div class="franchise-testimonials">
              <article v-for="(testimonial, index) in franchiseTestimonials" :key="testimonial.name" :id="'franchise-partner-'+index" v-reveal="{ anim: 'opalMoveUp', delay: index * 100 }" data-ev="opalMoveUp" class="franchise-testimonial ev">
                <blockquote>「{{ testimonial.quote }}」</blockquote>
                <div class="franchise-testimonial__person">
                  <InternalFranchiseImage :src="testimonial.portrait" :alt="`${testimonial.name}${testimonial.role}`" />
                  <div><strong>{{ testimonial.name }} {{ testimonial.role }}</strong><span>{{ testimonial.tenure }} · {{ testimonial.store }}</span></div>
                </div>
              </article>
            </div>
          </div>
        </div>

        <div id="franchise-intro-marquee" ref="marqueeRoot" v-reveal="{ anim: 'opalScaleUp' }" class="franchise-marquees" tabindex="0" aria-label="SAKURA KITCHEN 加盟夥伴與品牌成果影像，聚焦時暫停移動">
          <div class="franchise-marquee" :style="{ '--marquee-image': marqueeRatios[0] ? `url(${JSON.stringify(cmsCopy.copy.field18)})` : 'none', '--marquee-ratio': marqueeRatios[0] }">
            <div class="franchise-marquee__track">
              <InternalFranchiseImage :src="cmsCopy.copy.field18" :alt="cmsCopy.copy.field19" fit="contain" eager @load.capture="updateMarqueeRatio($event.target, 0)" />
              <InternalFranchiseImage :src="cmsCopy.copy.field20" :alt="cmsCopy.copy.field21" fit="contain" eager aria-hidden="true" />
            </div>
          </div>
          <div class="franchise-marquee franchise-marquee--reverse" :style="{ '--marquee-image': marqueeRatios[1] ? `url(${JSON.stringify(cmsCopy.copy.field22)})` : 'none', '--marquee-ratio': marqueeRatios[1] }">
            <div class="franchise-marquee__track">
              <InternalFranchiseImage :src="cmsCopy.copy.field22" :alt="cmsCopy.copy.field23" fit="contain" eager @load.capture="updateMarqueeRatio($event.target, 1)" />
              <InternalFranchiseImage :src="cmsCopy.copy.field24" :alt="cmsCopy.copy.field25" fit="contain" eager aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Antra Home 05 / Blog silhouette / Elementor container 158f4e8 -->
    <section id="advantages" class="franchise-advantages elementor-158f4e8" aria-labelledby="franchise-advantage-title">
      <div class="source-rail internal-rail-safe">
        <div class="franchise-advantages__layout">
          <header v-reveal="{ anim: 'opalMoveRight' }" class="franchise-advantages__intro">
            <InternalSectionPill id="franchise-advantages-label">{{ advantageHeading.text26 }}</InternalSectionPill>
            <h2 id="franchise-advantage-title"><b id="franchise-advantages-chinese-title" class="franchise-strength-chinese"><InternalHeadingText :text="advantageHeading.advantagesChineseTitle" /></b><span id="franchise-advantages-english-first"><InternalHeadingText :text="advantageHeading.advantagesEnglishTitleFirst" /></span><br /><span id="franchise-advantages-english-second"><span><InternalHeadingText :text="advantageSecond[0]" /></span><InternalHeadingText :text="advantageSecond[1]" /></span></h2>
            <p id="franchise-advantages-introduction">{{ cmsCopy.copy.text30 }}</p>
            <strong aria-hidden="true">{{ String(activeAdvantageGroup + 1).padStart(2, '0') }}</strong>
          </header>

          <div class="franchise-advantage-scenes">
            <section v-for="(group, groupIndex) in advantageGroups" :key="groupIndex" :data-advantage-group="groupIndex" class="franchise-advantage-scene" :aria-label="`加盟優勢第 ${groupIndex + 1} 組`">
              <div class="franchise-post-grid layout-post-style-1">
                <article v-for="(advantage, index) in group" :key="advantage.id" :id="'franchise-advantage-'+advantage.id" class="franchise-post post-style-1">
                  <div v-reveal="{ anim: 'opalScaleUp', delay: index * 70 }" :id="'franchise-advantage-'+advantage.id+'-image'" class="franchise-post__media">
                    <InternalFranchiseImage :src="advantage.image" :alt="advantage.imageAlt" />
                    <span v-if="advantage.badge">{{ advantage.badge }}</span>
                  </div>
                  <div class="franchise-post__content">
                    <span :id="'franchise-advantage-'+advantage.id+'-meta'" v-reveal="{ anim: 'opalMoveUp' }">{{ advantage.number }}{{ cmsCopy.copy.text31 }}</span>
                    <h3 :id="'franchise-advantage-'+advantage.id+'-title'" v-reveal="{ anim: 'opalMoveUp', delay: 60 }"><InternalHeadingText :text="advantage.title" /></h3>
                    <p :id="'franchise-advantage-'+advantage.id+'-summary'" v-reveal="{ anim: 'opalMoveUp', delay: 100 }">{{ advantage.summary }}</p>
                    <ul v-reveal="{ anim: 'opalMoveUp', delay: 140 }" class="franchise-post__features" :aria-label="`${advantage.title}重點`">
                      <li v-for="(feature, featureIndex) in advantage.features" :key="feature.label" :id="'franchise-advantage-'+advantage.id+'-feature-'+featureIndex">
                        <InternalFranchiseImage :src="feature.icon" :alt="`${feature.label}圖示`" fit="contain" />
                        <span>{{ feature.label }}</span>
                      </li>
                    </ul>
                  </div>
                </article>
              </div>
            </section>
          </div>
        </div>
      </div>
    </section>

    <!-- Antra Home 07 / Newsletter / Elementor container 8ca2535 -->
    <section class="franchise-newsletter elementor-8ca2535" aria-labelledby="franchise-conversion-title">
      <div class="franchise-newsletter__content">
        <InternalSectionPill id="franchise-invitation-label" v-reveal="{ anim: 'opalMoveUp' }" tone="dark">{{ cmsCopy.copy.text32 }}</InternalSectionPill>
        <h2 id="franchise-conversion-title" v-reveal="{ anim: 'opalMoveUp', delay: 70 }">{{ invitationHeading.lead }}<span>{{ invitationHeading.accent }}</span></h2>
        <p id="franchise-invitation-description" v-reveal="{ anim: 'opalMoveUp', delay: 120 }">{{ cmsCopy.copy.text35 }}</p>
        <NuxtLink id="franchise-invitation-action" v-reveal="{ anim: 'opalScaleUp', delay: 170 }" :to="FRANCHISE_FORM_URL" target="_blank" rel="noopener" class="source-round-link source-round-link--news">{{ cmsCopy.copy.text36 }}<span class="site-cta-icon source-round-link__icon"><ArrowRight aria-hidden="true" /></span></NuxtLink>
      </div>
    </section>

    <!-- Antra Home 01 / Our Projects / Elementor container 1bcdd25 -->
    <section class="franchise-projects elementor-1bcdd25" aria-labelledby="franchise-marketing-title">
      <div class="source-rail internal-rail-safe">
        <header class="source-split-heading">
          <InternalTemplateHeadingRail v-reveal="{ anim: 'opalMoveRight' }" id="franchise-marketing-label" :label="marketingHeading.marketingEnglishLabel" density="compact" source="home1" class="source-heading-rail source-heading-rail--compact" />
          <div v-reveal="{ anim: 'opalMoveLeft', delay: 100 }">
            <h2 id="franchise-marketing-title"><span class="bilingual-heading-lead"><span id="franchise-marketing-lead" class="franchise-celebrity-eyebrow">{{ marketingHeading.marketingEnglishLead }}</span><b id="franchise-marketing-chinese-title" class="franchise-celebrity-chinese"><InternalHeadingText :text="marketingHeading.marketingChineseTitle" /></b></span><span class="bilingual-heading-english" style="color: inherit"><span id="franchise-marketing-english-first" style="color:inherit"><InternalHeadingText :text="marketingFirst[0]" /><span><InternalHeadingText :text="marketingFirst[1]" /></span></span><br /><span id="franchise-marketing-english-second" style="color:inherit"><InternalHeadingText :text="marketingSecond[0]" /><span><InternalHeadingText :text="marketingSecond[1]" /></span></span></span></h2>
            <p id="franchise-marketing-introduction">{{ cmsCopy.copy.text42 }}</p>
          </div>
        </header>

        <div v-reveal="{ anim: 'fadeIn' }" class="franchise-project-carousel">
          <div ref="marketingViewport" class="franchise-project-viewport" role="region" aria-roledescription="輪播" tabindex="0" aria-label="五個品牌行銷案例，可用左右方向鍵或觸控切換" @keydown.left.prevent="scrollMarketing(-1)" @keydown.right.prevent="scrollMarketing(1)">
            <div class="franchise-project-track elementor-widget-antra-project">
              <article v-for="(story, index) in marketingSlides" :key="`${story.title}-${index}`" :id="index < franchiseMarketingStories.length ? 'franchise-marketing-story-'+index : undefined" class="project-block" :aria-hidden="index >= franchiseMarketingStories.length ? true : undefined">
                <div :id="index < franchiseMarketingStories.length ? 'franchise-marketing-story-'+index+'-image' : undefined" class="project-block__media">
                  <InternalFranchiseImage :src="story.image" :alt="story.title" />
                  <div class="project-block__overlay">
                    <h3 :id="index < franchiseMarketingStories.length ? 'franchise-marketing-story-'+index+'-shortTitle' : undefined">{{ story.shortTitle }}</h3>
                    <span>{{ String(index % franchiseMarketingStories.length + 1).padStart(2, '0') }}</span>
                  </div>
                </div>
                <div class="project-block__content">
                  <p :id="index < franchiseMarketingStories.length ? 'franchise-marketing-story-'+index+'-title' : undefined">{{ story.title }}</p>
                </div>
              </article>
            </div>
          </div>
          <div class="franchise-project-controls" aria-label="品牌行銷案例輪播控制">
            <button type="button" aria-label="上一個行銷案例" @click="scrollMarketing(-1)"><ChevronLeft aria-hidden="true" /></button>
            <button type="button" :aria-pressed="marketingPaused" @click="marketingPaused = !marketingPaused">{{ marketingPaused ? '繼續輪播' : '暫停輪播' }}</button>
            <button type="button" aria-label="下一個行銷案例" @click="scrollMarketing(1)"><ChevronRight aria-hidden="true" /></button>
          </div>
        </div>
      </div>
    </section>

    <!-- PPT 6.1 / official process artwork and HTML support details -->
    <section id="franchise-process" class="franchise-process elementor-ef444c3" aria-labelledby="franchise-process-title">
      <div class="source-rail internal-rail-safe">
        <header class="franchise-process__heading">
          <h2 id="franchise-process-title" v-reveal="{ anim: 'opalMoveUp' }"><InternalHeadingText :text="cmsCopy.copy.text43" /></h2>
        </header>
        <div v-reveal="{ anim: 'opalScaleUp', delay: 70 }" class="franchise-process__rail-scroll" tabindex="0" aria-label="七步加盟流程，可橫向捲動查看">
          <InternalFranchiseImage :src="cmsCopy.copy.field44" :alt="cmsCopy.copy.field45" fit="contain" class="franchise-process__rail" />
        </div>

        <div class="franchise-process__details">
          <article id="franchise-support" v-reveal="{ anim: 'opalMoveRight' }" class="franchise-support-panel">
            <div class="franchise-support-panel__shade" aria-hidden="true" />
            <div class="franchise-support-panel__content">
              <div v-for="(item, index) in supportItems" :key="index" :id="'franchise-support-item-'+index" v-reveal="{ anim: 'opalMoveUp', delay: index * 65 }" class="franchise-support-item">
                <!-- 深色照片上的白／金標題保留原配色，不套一般內容的中英分色。 -->
                <h3><span :id="'franchise-support-item-'+index+'-heading'" style="color:inherit">{{ item.heading }}</span><template v-if="item.emphasis">{{ ' ' }}<span :id="'franchise-support-item-'+index+'-emphasis'">{{ item.emphasis }}</span></template><span v-else :id="'franchise-support-item-'+index+'-emphasis'" /></h3>
                <p :id="'franchise-support-item-'+index+'-description'">{{ item.description }}</p>
              </div>
              <NuxtLink id="franchise-support-action" v-reveal="{ anim: 'opalScaleUp', delay: 260 }" :to="cmsCopy.copy.supportDestination || FRANCHISE_FORM_URL" target="_blank" rel="noopener" class="franchise-support-panel__cta site-content-cta"><span>{{ cmsCopy.copy.text46 }}</span><span class="site-cta-icon"><ArrowRight aria-hidden="true" /></span></NuxtLink>
            </div>
          </article>

          <article v-reveal="{ anim: 'opalMoveLeft', delay: 90 }" class="franchise-qualification-panel">
            <h3 id="franchise-qualification-title"><InternalHeadingText :text="cmsCopy.copy.text47" /></h3>
            <div class="franchise-qualification-list">
              <div v-for="(item, index) in franchiseQualifications" :key="item.title" v-reveal="{ anim: 'opalMoveUp', delay: index * 65 }" class="franchise-qualification-item">
                <InternalFranchiseImage :src="item.icon" :alt="`${item.title}圖示`" fit="contain" />
                <div><h4><InternalHeadingText :text="item.title" /></h4><p>{{ item.detail }}</p></div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- Antra Home 04 / FAQ / Elementor container 83319f9 -->
    <section id="franchise-faq" class="franchise-faq elementor-83319f9" aria-labelledby="franchise-faq-title">
      <div class="source-rail internal-rail-safe franchise-faq__rail">
        <header class="franchise-faq__heading">
          <InternalTemplateHeadingRail
            v-reveal="{ anim: 'opalMoveRight' }"
            id="franchise-faq-label" :label="faqHeading.faqEnglishLabel"
            data-ev="opalMoveRight"
            class="franchise-faq__heading-rail ev"
          />
          <h2 id="franchise-faq-title" v-reveal="{ anim: 'opalMoveLeft' }" data-ev="opalMoveLeft" class="ev"><b id="franchise-faq-chinese-title" class="franchise-faq-chinese"><InternalHeadingText :text="faqHeading.faqChineseTitle" /></b><span id="franchise-faq-english-first" style="color:inherit"><InternalHeadingText :text="faqFirst[0]" /><span><InternalHeadingText :text="faqFirst[1]" /></span><InternalHeadingText :text="faqFirst[2]" /></span><br /><span id="franchise-faq-english-second" style="color:inherit"><InternalHeadingText :text="faqSecond[0]" /><span><InternalHeadingText :text="faqSecond[1]" /></span><InternalHeadingText :text="faqSecond[2]" /></span></h2>
        </header>

        <div class="franchise-faq__body">
          <div v-reveal="{ anim: 'opalMoveRight' }" data-ev="opalMoveRight" class="franchise-faq__list elementor-nested-accordion ev">
            <article v-for="(item, index) in franchiseFaqItems.slice(0, FRANCHISE_FAQ_DISPLAY_LIMIT)" :key="item.question" :id="'franchise-faq-item-'+index" class="franchise-faq__item">
              <h3>
                <button :id="'franchise-faq-question-'+index" type="button" :aria-expanded="openFaq === index" :aria-controls="`franchise-faq-panel-${index}`" @click="toggleFaq(index)">
                  <span class="franchise-faq__question"><span class="franchise-faq__number">{{ String(index + 1).padStart(2, '0') }}</span><InternalHeadingText :text="item.question" /></span>
                  <span class="franchise-faq__symbol" aria-hidden="true">{{ openFaq === index ? '−' : '+' }}</span>
                </button>
              </h3>
              <div :id="`franchise-faq-panel-${index}`" class="franchise-faq__panel" :class="{ 'is-open': openFaq === index }" role="region" :aria-hidden="openFaq !== index"><div><p>{{ item.answer }}</p></div></div>
            </article>
          </div>

          <aside v-reveal="{ anim: 'opalMoveLeft', delay: 100 }" data-ev="opalMoveLeft" class="franchise-faq__promo ev">
            <NuxtLink id="franchise-faq-download-cover" :to="cmsCopy.copy.field52" target="_blank" rel="noopener" class="franchise-faq__promo-image" :aria-label="cmsCopy.copy.field52 === '/franchising/download' ? '在新分頁開啟加盟資料下載頁' : '在新分頁開啟加盟資料封面連結'">
              <InternalFranchiseImage :src="cmsCopy.copy.field53" :alt="cmsCopy.copy.field54" fit="contain" />
              <span class="franchise-faq__promo-arrow site-cta-icon" aria-hidden="true"><ChevronRight /></span>
            </NuxtLink>
            <h3 id="franchise-faq-download-title"><NuxtLink :to="cmsCopy.copy.field55" target="_blank" rel="noopener"><InternalHeadingText :text="cmsCopy.copy.text56" /></NuxtLink></h3>
            <p id="franchise-faq-download-description">{{ cmsCopy.copy.text57 }}</p>
          </aside>
        </div>
      </div>
    </section>

    <!-- Antra Home 05 / Trusted Experience / Elementor container 836324d -->
    <section id="franchise-news" class="franchise-news elementor-836324d" aria-labelledby="franchise-news-title">
      <div class="source-rail internal-rail-safe">
        <InternalSectionPill id="franchise-news-label">{{ newsHeading.text58 }}</InternalSectionPill>
        <h2 id="franchise-news-title" v-reveal="{ anim: 'opalMoveUp' }"><span class="bilingual-heading-lead"><span id="franchise-news-lead" class="franchise-news-eyebrow">{{ newsHeading.newsEnglishLead }}</span><b id="franchise-news-chinese-title" class="franchise-news-chinese"><InternalHeadingText :text="newsHeading.newsChineseTitle" /></b></span><span class="bilingual-heading-english" style="color: inherit"><span id="franchise-news-english-first" style="color:inherit"><InternalHeadingText :text="newsHeading.newsEnglishTitleFirst" /></span><br /><span id="franchise-news-english-second" style="color:inherit"><InternalHeadingText :text="newsSecond[0]" /><span><InternalHeadingText :text="newsSecond[1]" /></span></span></span></h2>
        <div class="franchise-news__list">
          <NuxtLink v-for="article in franchiseNews" :key="article.id" :id="'franchise-news-article-'+article.id" :to="article.legacyPath" class="franchise-news-row">
            <i aria-hidden="true" /><h3><InternalHeadingText :text="article.title" /></h3><ArrowRight aria-hidden="true" />
          </NuxtLink>
        </div>
        <div v-reveal="{ anim: 'opalScaleUp', delay: 120 }" class="franchise-news__more"><NuxtLink id="franchise-news-more" :to="cmsCopy.copy.field62" class="source-round-link source-round-link--news">{{ cmsCopy.copy.text63 }}<span class="site-cta-icon source-round-link__icon"><ArrowRight aria-hidden="true" /></span></NuxtLink></div>
      </div>
    </section>
  </main>
</template>
</template>

<style scoped>
.franchise-page { overflow: clip; color: #1c1c1d; background: #fafafa; }
.source-rail-wide { width: min(1770px, calc(100% - 60px)); margin-inline: auto; box-sizing: border-box; }
.source-rail,
.franchise-about > .source-rail-wide { width: min(1770px, 100%); margin-inline: auto; padding-right: 56px; box-sizing: border-box; }

.source-round-link { position: relative; isolation: isolate; display: inline-flex; min-height: 52px; width: max-content; align-items: center; justify-content: center; gap: 11px; padding: 13px 21px; border: 1px solid rgb(255 255 255 / 22%); border-radius: 999px; color: #fff; font-family: var(--font-ui); font-size: 14px; line-height: 20px; transition: color .3s ease, border-color .3s ease, background-color .3s ease, transform .3s ease; }
.source-round-link__icon { display: inline-flex; width: 40px; height: 40px; flex: none; border-radius: 50%; }
.source-round-link svg { width: 18px; height: 18px; transition: transform .3s ease; }
.source-round-link svg.lucide-arrow-right { transform: rotate(-35deg); }
.source-round-link:hover { transform: translateY(-2px); }
.source-round-link:hover svg.lucide-arrow-right { transform: rotate(0); }
.source-round-link--gold { border-color: #caa05c; color: #1c1c1d; background: #caa05c; }
.source-round-link--hero { min-height: 60px; gap: 8px; padding: 9px 9px 9px 30px; font-size: 15px; line-height: 22px; letter-spacing: .5px; }
.source-round-link--hero svg { width: 40px; height: 40px; padding: 10px; border-radius: 50%; color: #fff; background: #caa05c; }
.source-round-link--hero svg.lucide-arrow-right { transform: rotate(-45deg); }
.source-round-link--hero:hover { border-color: #caa05c; color: #fff; background: #caa05c; transform: none; }

.franchise-hero { position: relative; z-index: 0; min-height: 910px; overflow: hidden; color: #fff; background: #1c1c1d; }
.franchise-hero__background { position: absolute; z-index: -2; inset: 0; opacity: .72; }
.franchise-hero__background :deep(img) { object-position: center 52%; transform: scale(1.02); }
.franchise-hero__overlay { position: absolute; z-index: -1; inset: 0; background: rgb(16 8 1 / 72%); }
.franchise-hero__inner { padding: 158px 30px 0; }
.franchise-hero__grid { display: grid; grid-template-columns: 64% 36%; align-items: end; }
.franchise-hero h1 { max-width: 960px; margin: 20px 0 0; color: #fff; font-family: var(--font-cjk-sans); font-size: clamp(32px, 4.4vw, 76px); font-weight: 700; line-height: 1.6; letter-spacing: 0; }
.franchise-hero h1 span { display: block; color: #caa05c; }
.franchise-hero__aside { width: min(454px, 100%); margin-left: 6px; }
.franchise-hero__aside p { margin: 0; color: rgb(255 255 255 / 82%); font-family: var(--font-ui); font-size: 15px; line-height: 24px; }
.franchise-hero__aside p + p { margin-top: 16px; }
.franchise-hero__actions { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; margin-top: 50px; }

.franchise-hero-media { position: relative; z-index: 9; height: clamp(520px, 42.5vw, 760px); margin-top: -400px; overflow: hidden; border-radius: 24px; container-type: inline-size; }
.franchise-hero-media :deep(img) { object-position: right 15%; }
.franchise-hero-media.is-visible :deep(img) { transform-origin: right top; animation: franchise-hero-kenburns 5s ease-out 1.51s both; }
.franchise-hero-media :deep(img[src="/section-6/franchise/hero-store.jpg"]) {
  /* The slats start 100px from the top of the 1919 × 1280 photo. */
  --storefront-crop: calc(100% * 100 / 1280);
  height: max(calc(100% * 1280 / 1180), calc(100cqw * 1280 / 1919));
  object-position: right top;
  translate: 0 calc(-1 * var(--storefront-crop));
  transform-origin: right var(--storefront-crop);
}
@keyframes franchise-hero-kenburns {
  from { transform: scale(1); }
  to { transform: scale(1.025); }
}

.franchise-about { padding: 124px 30px 0; background: #fff var(--cms-image-asset_38bb39f2, url('/section-6/franchise/antra-original/h6-bg-3.png')) top right / auto no-repeat; }
.franchise-about::after { position: absolute; pointer-events: none; content: ""; }
.franchise-about__grid { --template-heading-title-inset: 58px; display: grid; grid-template-columns: 30% 70%; }
.source-heading-rail { min-height: 100%; }
.franchise-about__content { padding: 70px 0 90px 58px; }
.franchise-about h2,
.franchise-advantages h2,
.franchise-projects h2,
.franchise-newsletter h2,
.franchise-process h2,
.franchise-news h2 { margin: 0; font-family: var(--font-display); font-size: 60px; font-weight: 400; line-height: 64px; letter-spacing: -.02em; }
.franchise-about h2 { max-width: 822px; margin-bottom: 50px; }
#franchise-story-title { min-width: 0; font-size: 50px; line-height: 1.2; text-transform: none; }
.franchise-partners-chinese { position: relative; top: -.06em; margin-right: 12px; color: #caa05c; font-family: var(--font-cjk-serif); font-size: 40px; font-weight: 600; line-height: 1.2; vertical-align: baseline; }
.franchise-about h2 span,
.franchise-advantages h2 span,
.franchise-projects h2 span,
.franchise-newsletter h2 span,
.franchise-process h2 span,
.franchise-news h2 span { color: #caa05c; }
.franchise-about__video { width: 100%; margin-bottom: 44px; }
.franchise-about__lead { max-width: 766px; margin: 0 0 44px; color: #1c1c1d; font-size: 20px; font-weight: 500; line-height: 24px; }
.franchise-testimonials { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 35px; }
.franchise-testimonial { padding-top: 25px; border-top: 1px solid #e3e3e8; }
.franchise-testimonial blockquote { margin: 0; color: #59585d; font-size: 16px; line-height: 25px; }
.franchise-testimonial__person { display: flex; align-items: center; gap: 14px; margin-top: 24px; }
.franchise-testimonial__person > :deep(.franchise-image) { width: 54px; height: 54px; flex: none; border-radius: 50%; }
.franchise-testimonial__person strong,
.franchise-testimonial__person span { display: block; }
.franchise-testimonial__person strong { font-family: var(--font-ui); font-size: 16px; font-weight: 400; }
.franchise-testimonial__person span { margin-top: 4px; color: #9f9fa4; font-size: 12px; }
@media (min-width: 768px) {
  .franchise-testimonials { row-gap: 24px; }
  .franchise-testimonial { display: grid; grid-row: span 2; grid-template-rows: subgrid; }
  .franchise-testimonial__person { align-self: start; align-items: flex-start; margin-top: 0; }
}
.franchise-marquees { display: grid; gap: 15px; margin-inline: calc(50% - 50vw); padding: 14px 0 88px; overflow: hidden; background: var(--cms-image-asset_7a7fece6, url('/section-6/franchise/antra-original/h5-bg1.png')) bottom left / auto no-repeat; }
.franchise-marquee { width: 100%; overflow: hidden; }
.franchise-marquee__track { display: flex; width: max-content; align-items: center; animation: franchise-marquee 38s linear infinite; }
.franchise-marquee--reverse .franchise-marquee__track { animation-direction: reverse; animation-duration: 34s; }
.franchise-marquee__track > :deep(.franchise-image) { width: auto; height: 180px; flex: none; background: transparent; }
.franchise-marquees:focus-within .franchise-marquee__track { animation-play-state: paused; }

.franchise-advantages { padding: 0 30px; background: #fafafa var(--cms-image-asset_82b9dd3e, url('/section-6/franchise/antra-original/h1-bg05.png')) top right / auto no-repeat; }
.franchise-advantages__layout { display: grid; grid-template-columns: 30% 70%; gap: 0; }
.franchise-advantages__intro { position: sticky; top: var(--site-header-height, 60px); display: flex; min-height: calc(100vh - var(--site-header-height, 60px)); align-self: start; flex-direction: column; justify-content: center; padding: 38px 58px 38px 0; }
.franchise-advantages__intro h2 { margin-top: 28px; }
#franchise-advantage-title { font-size: 50px; line-height: 1.2; text-transform: none; }
.franchise-strength-chinese { display: block; margin-bottom: 8px; color: #caa05c; font-family: var(--font-cjk-serif); font-size: 40px; font-weight: 600; line-height: 1.2; text-wrap: balance; }
.franchise-advantages__intro p { max-width: 360px; margin: 24px 0 0; color: #59585d; font-size: 16px; line-height: 25px; }
.franchise-advantages__intro > strong { display: block; margin-top: 34px; color: rgb(159 159 164 / 18%); font-family: var(--font-ui); font-size: 116px; font-weight: 400; line-height: 1; transition: opacity .25s ease, transform .25s ease; }
.franchise-advantage-scenes { min-width: 0; }
.franchise-advantage-scene { display: flex; align-items: center; padding: 46px 0; }
.franchise-post-grid { display: grid; width: 100%; grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: stretch; gap: 30px; }
.franchise-post { display: flex; flex-direction: column; }
.franchise-post__media { position: relative; aspect-ratio: 1.68 / 1; overflow: hidden; border-radius: 18px; }
.franchise-post__media > span { position: absolute; top: 16px; left: 16px; padding: 7px 13px; border-radius: 999px; color: #fff; background: #caa05c; font-family: var(--font-cjk-sans); font-size: 15px; line-height: 22px; }
.franchise-post:hover .franchise-post__media :deep(img) { transform: scale(1.045); }
.franchise-post__content { display: flex; flex: 1; flex-direction: column; padding-top: 15px; }
.franchise-post__content > span { color: #caa05c; font-size: 12px; line-height: 20px; }
.franchise-post h3 { margin: 5px 0 0; font-family: var(--font-cjk-serif); font-size: 25px; font-weight: 600; line-height: 34px; }
.franchise-post p { margin: 11px 0 14px; color: #59585d; font-family: var(--font-ui); font-size: 15px; line-height: 23px; }
.franchise-post__features { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 12px; margin: auto 0 0; padding: 12px 0 0; border-top: 1px solid #e3e3e8; list-style: none; }
.franchise-post__features li { display: flex; min-width: 0; flex-direction: column; align-items: center; gap: 5px; text-align: center; }
.franchise-post__features > li > :deep(.franchise-image) { width: 34px; height: 34px; background: transparent; }
.franchise-post__features span { color: #59585d; font-family: var(--font-cjk-sans); font-size: 14px; line-height: 20px; }

@media (min-width: 1025px) {
  .franchise-post-grid { grid-template-rows: auto auto auto 1fr auto; row-gap: 0; }
  .franchise-post { display: grid; grid-row: span 5; grid-template-rows: subgrid; }
  .franchise-post__content { display: grid; grid-row: span 4; grid-template-rows: subgrid; }
  .franchise-post__features { margin-top: 0; align-content: start; }
}

.franchise-projects { padding: 97px 30px 108px; background: #fafafa var(--cms-image-asset_d0922f9d, url('/section-6/franchise/antra-original/h1-bg02.png')) top right / auto no-repeat; }
#franchise-marketing-title { min-width: 0; font-size: 50px; line-height: 1.2; text-transform: none; }
#franchise-marketing-title .franchise-celebrity-eyebrow { display: inline-block; margin-right: 16px; border-bottom: 1px solid #bdbdbd; color: #1c1c1d; font-size: 18px; line-height: 22px; letter-spacing: 0; vertical-align: baseline; }
.franchise-celebrity-chinese { position: relative; top: -.06em; margin-right: 12px; color: #caa05c; font-family: var(--font-cjk-serif); font-size: 40px; font-weight: 600; line-height: 1.2; vertical-align: baseline; }
.source-split-heading { --template-heading-title-inset: 58px; display: grid; grid-template-columns: 30% 70%; margin-bottom: 59px; overflow: hidden; }
.source-split-heading > div:last-child { padding-left: 58px; }
.source-split-heading h2 { max-width: 100%; margin-top: 65px; }
.source-split-heading p { max-width: 636px; margin: 30px 0 0; color: #59585d; font-size: 16px; line-height: 25px; }
.franchise-project-viewport { overflow: hidden; touch-action: pan-y pinch-zoom; }
.franchise-project-track { display: flex; align-items: flex-start; padding: 0 0 12px; }
.franchise-project-controls { display: flex; justify-content: center; align-items: center; gap: 12px; margin-top: 24px; }
.franchise-project-controls button { display: inline-flex; min-height: 44px; align-items: center; justify-content: center; padding: 10px 16px; border: 1px solid #e3e3e8; border-radius: 999px; color: #59585d; background: #fff; font-size: 14px; cursor: pointer; }
.franchise-project-controls button:hover { border-color: #caa05c; }
.franchise-project-controls svg { width: 22px; height: 22px; }
.franchise-marquees:focus-visible,
.franchise-project-viewport:focus-visible,
.franchise-project-controls button:focus-visible,
.franchise-faq__item button:focus-visible { outline: 2px solid #caa05c; outline-offset: 4px; }
.project-block { flex: 0 0 calc((100% - 60px) / 3); min-width: 0; margin-right: 30px; overflow: hidden; border-radius: 18px; background: #fff; }
.project-block:nth-child(even) { margin-top: 50px; }
.project-block__media { position: relative; aspect-ratio: 1860 / 1400; overflow: hidden; border-radius: 18px; }
.project-block__media > :deep(.franchise-image) { height: 100%; }
.project-block__overlay { position: absolute; inset: 0; display: flex; align-items: flex-end; padding: 24px 58px 24px 22px; color: #fff; background: linear-gradient(180deg, transparent 36%, rgb(18 18 18 / 78%)); }
.project-block__overlay h3 { margin: 0; font-family: var(--font-display); font-size: 24px; font-weight: 400; line-height: 30px; }
.project-block__overlay span { position: absolute; right: 22px; bottom: 26px; color: rgb(255 255 255 / 65%); font-family: var(--font-ui); font-size: 18px; }
.project-block:hover :deep(img) { transform: scale(1.04); }
.project-block__content { min-height: 122px; padding: 20px 22px 24px; }
.project-block__content p { margin: 0; color: #1c1c1d; font-family: var(--font-cjk-serif); font-size: 20px; font-weight: 600; line-height: 30px; }

.franchise-newsletter { position: relative; isolation: isolate; display: grid; width: min(1770px, calc(100% - 60px)); min-height: 600px; place-items: center; margin: 110px auto 0; overflow: hidden; padding: 110px 30px 120px; border-radius: 26px; color: #fff; text-align: center; background: linear-gradient(180deg, rgb(15 14 13 / 35%), rgb(15 14 13 / 88%)), var(--cms-image-asset_b3dcb152, url('/section-6/builders/builder-hero.jpg')) center 58% / cover no-repeat; }
.franchise-newsletter::before { position: absolute; z-index: -1; inset: 0; background: linear-gradient(180deg, rgb(255 255 255 / 3%), rgb(0 0 0 / 26%)); content: ""; }
.franchise-newsletter__content { display: flex; max-width: 760px; flex-direction: column; align-items: center; }
.franchise-newsletter h2 { max-width: 650px; margin-top: 20px; }
.franchise-newsletter p { max-width: 720px; margin: 30px 0 0; color: rgb(255 255 255 / 82%); font-family: var(--font-ui); font-size: 15px; line-height: 24px; }
.franchise-newsletter .source-round-link { margin-top: 38px; }

.franchise-process { padding: 92px 30px 118px; background: #fff var(--cms-image-asset_52e702e4, url('/section-6/franchise/antra-original/h1-bg01-1.png')) center / cover no-repeat; }
.franchise-process__heading { display: flex; flex-direction: column; align-items: center; text-align: center; }
.franchise-process h2 { margin: 0; font-family: var(--font-cjk-serif); font-size: 30px; font-weight: 600; line-height: 40px; letter-spacing: .04em; }
.franchise-process__rail-scroll { width: 100%; margin-top: 34px; }
.franchise-process__rail-scroll:focus-visible { outline: 2px solid #caa05c; outline-offset: 6px; }
.franchise-process__rail { width: 100%; min-height: 251px; background: transparent; }
.franchise-process__rail :deep(img) { object-position: center; }
.franchise-process__details { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.12fr); width: min(1100px, 100%); min-height: 520px; margin: 42px auto 0; overflow: hidden; border: 1px solid rgb(227 227 232 / 82%); border-radius: 24px; box-shadow: 0 18px 50px rgb(28 28 29 / 7%); }
.franchise-support-panel { position: relative; isolation: isolate; overflow: hidden; padding: 48px 44px 44px; color: #fff; background: var(--cms-image-asset_1795db00, url('/section-6/franchise/hero-store.jpg')) center / cover no-repeat; }
.franchise-support-panel__shade { position: absolute; z-index: -1; inset: 0; background: linear-gradient(135deg, rgb(25 24 23 / 94%), rgb(28 28 29 / 78%)); }
.franchise-support-panel__content { position: relative; z-index: 1; }
.franchise-support-item + .franchise-support-item { margin-top: 24px; }
.franchise-support-item h3 { margin: 0; color: #fff; font-family: var(--font-cjk-serif); font-size: 18px; font-weight: 600; line-height: 27px; }
.franchise-support-item h3 span { color: #caa05c; }
.franchise-support-item p { margin: 5px 0 0; color: rgb(255 255 255 / 72%); font-family: var(--font-cjk-sans); font-size: 15px; line-height: 24px; }
.franchise-support-panel__cta { display: flex; width: max-content; min-height: 60px; align-items: center; gap: 8px; margin: 30px auto 0; padding: 9px 9px 9px 30px; border: 1px solid rgb(255 255 255 / 60%); border-radius: 999px; color: #fff; background: transparent; font-family: var(--font-cjk-sans); font-size: 15px; line-height: 24px; transition: background-color .3s ease; }
.franchise-support-panel__cta .site-cta-icon { display: grid; width: 40px; height: 40px; place-items: center; border-radius: 50%; background: #caa05c; transform: rotate(-45deg); transition: transform .3s ease; }
.franchise-support-panel__cta svg { width: 20px; height: 20px; }
.franchise-support-panel__cta:hover,
.franchise-support-panel__cta:focus-visible { background: #caa05c; }
.franchise-support-panel__cta:hover .site-cta-icon,
.franchise-support-panel__cta:focus-visible .site-cta-icon { transform: rotate(0); }
.franchise-support-panel__cta:focus-visible { outline: 2px solid #fff; outline-offset: 4px; }
.franchise-qualification-panel { padding: 48px 44px; background: rgb(255 255 255 / 92%); }
.franchise-qualification-panel > h3 { margin: 0 0 24px; font-family: var(--font-cjk-serif); font-size: 25px; font-weight: 600; line-height: 35px; }
.franchise-qualification-item { display: grid; grid-template-columns: 52px 1fr; gap: 20px; align-items: start; padding: 20px 0; border-top: 1px solid #e3e3e8; }
.franchise-qualification-item:first-child { border-top: 0; }
.franchise-qualification-item > :deep(.franchise-image) { width: 48px; height: 48px; background: transparent; }
.franchise-qualification-item h4 { margin: 0; font-family: var(--font-cjk-serif); font-size: 18px; font-weight: 600; line-height: 27px; }
.franchise-qualification-item p { margin: 4px 0 0; color: #59585d; font-family: var(--font-cjk-sans); font-size: 15px; line-height: 24px; }

.franchise-faq { overflow: hidden; padding: 100px 30px 130px; background: #fafafa; }
.franchise-faq__heading { display: grid; grid-template-columns: 30% 66.6666%; margin-bottom: 60px; }
.franchise-faq__heading h2 { min-width: 0; align-self: start; width: min(732px, 100%); margin: 64px 0 0; color: #1c1c1d; font-family: var(--font-display); font-size: 50px; font-weight: 400; line-height: 1.2; text-transform: none; }
.franchise-faq__heading h2 span { color: #caa05c; }
.franchise-faq-chinese { position: relative; top: -.06em; margin-right: 12px; color: #caa05c; font-family: var(--font-cjk-serif); font-size: 40px; font-weight: 600; line-height: 1.2; vertical-align: baseline; }
.franchise-faq__body { display: grid; grid-template-columns: 71% 29%; }
.franchise-faq__list { min-width: 0; }
.franchise-faq__item { border-top: 1px solid rgb(159 159 164 / 24%); }
.franchise-faq__item:last-child { border-bottom: 1px solid rgb(159 159 164 / 24%); }
.franchise-faq__item h3 { margin: 0; }
.franchise-faq__item button { display: flex; width: 100%; align-items: center; justify-content: space-between; gap: 24px; padding: 18px 0; border: 0; color: #1c1c1d; background: transparent; text-align: left; cursor: pointer; }
.franchise-faq__question { display: flex; min-width: 0; align-items: baseline; font-family: var(--font-cjk-serif); font-size: 20px; font-weight: 600; line-height: 30px; }
.franchise-faq__number { flex: none; margin-right: 26px; color: #9f9fa4; font-family: var(--font-cjk-sans); font-size: 16px; font-weight: 400; line-height: 30px; }
.franchise-faq__symbol { flex: none; color: #1c1c1d; font-family: var(--font-ui); font-size: 22px; line-height: 1; }
.franchise-faq__panel { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .4s ease; }
.franchise-faq__panel.is-open { grid-template-rows: 1fr; }
.franchise-faq__panel > div { overflow: hidden; }
.franchise-faq__panel p { width: min(100%, 832px); margin: 0; padding: 0 40px 32px; color: #59585d; font-family: var(--font-cjk-sans); font-size: 15px; line-height: 25px; }
.franchise-faq__promo { min-width: 0; padding-left: 100px; color: #1c1c1d; text-align: center; }
.franchise-faq__promo-image { position: relative; display: block; overflow: hidden; border-radius: 24px; background: #fff; }
.franchise-faq__promo-arrow { position: absolute; top: 50%; left: 50%; display: grid; width: 58px; height: 58px; place-items: center; border: 1px solid rgb(255 255 255 / 22%); border-radius: 50%; color: #fff; background: rgb(28 28 29 / 58%); backdrop-filter: blur(10px); transform: translate(-50%, -50%); }
.franchise-faq__promo-arrow svg { width: 34px; height: 34px; }
.franchise-faq__promo-image:hover .franchise-faq__promo-arrow,
.franchise-faq__promo-image:focus-visible .franchise-faq__promo-arrow { background: #caa05c; }
.franchise-faq__promo-image :deep(.franchise-image) { width: 100%; aspect-ratio: 774 / 1074; background: #fff; }
.franchise-faq__promo-image :deep(img) { transition: transform .5s ease; }
.franchise-faq__promo-image:hover :deep(img) { transform: scale(1.025); }
.franchise-faq__promo h3 { width: min(310px, 100%); margin: 30px auto 20px; font-family: var(--font-cjk-serif); font-size: 25px; font-weight: 600; line-height: 35px; }
.franchise-faq__promo h3 a { transition: color .3s ease; }
.franchise-faq__promo h3 a:hover { color: #a57b38; }
.franchise-faq__promo p { width: min(310px, 100%); margin: 0 auto; color: #737278; font-family: var(--font-cjk-sans); font-size: 15px; line-height: 25px; }

.franchise-news { padding: 108px 30px 86px; background: #fff var(--cms-image-asset_39582b0b, url('/section-6/franchise/antra-original/h5-bg02.png')) top right / auto no-repeat; }
.franchise-news h2 { max-width: 786px; margin-top: 28px; }
#franchise-news-title { min-width: 0; max-width: 100%; font-size: 50px; line-height: 1.2; text-transform: none; }
#franchise-news-title .franchise-news-eyebrow { display: inline-block; margin-right: 16px; border-bottom: 1px solid #bdbdbd; color: #1c1c1d; font-size: 18px; line-height: 22px; letter-spacing: 0; vertical-align: baseline; }
.franchise-news-chinese { position: relative; top: -.06em; margin-right: 12px; color: #caa05c; font-family: var(--font-cjk-serif); font-size: 40px; font-weight: 600; line-height: 1.2; vertical-align: baseline; }
.franchise-news__list { margin-top: 60px; border-top: 1px solid #e3e3e8; }
.franchise-news-row { display: grid; grid-template-columns: 14px 1fr 46px; gap: 18px; align-items: center; min-height: 84px; border-bottom: 1px solid #e3e3e8; }
.franchise-news-row > i { width: 6px; height: 6px; border-radius: 50%; background: #caa05c; }
.franchise-news-row h3 { margin: 0; font-family: var(--font-cjk-serif); font-size: 20px; font-weight: 600; line-height: 30px; transition: color .3s ease; }
.franchise-news-row > svg { width: 38px; height: 38px; padding: 10px; border: 1px solid #e3e3e8; border-radius: 50%; transition: border-color .3s ease, transform .3s ease; }
.franchise-news-row:hover h3 { color: #a57b38; }
.franchise-news-row:hover > svg { border-color: #caa05c; transform: translateX(3px); }
.franchise-news__more { display: flex; justify-content: center; margin-top: 50px; }
.source-round-link--news { min-height: 60px; gap: 8px; padding: 9px 9px 9px 30px; border-color: rgb(159 159 164 / 64%); color: #1c1c1d; background: #fff; font-family: var(--font-cjk-sans); font-size: 15px; line-height: 22px; }
.source-round-link--news svg { box-sizing: border-box; width: 40px; height: 40px; flex: none; padding: 10px; border-radius: 50%; color: #fff; background: #caa05c; }
.source-round-link--news svg.lucide-arrow-right { transform: rotate(-45deg); }
.source-round-link--news:hover { border-color: #caa05c; color: #fff; background: #caa05c; transform: none; }
.source-round-link--news:hover svg { color: #caa05c; background: #fff; }
.source-round-link--news:hover svg.lucide-arrow-right { transform: rotate(0); }

@keyframes franchise-marquee {
  to { transform: translateX(-50%); }
}
@keyframes franchise-marquee-background {
  to { background-position: calc(-1 * var(--marquee-ratio) * var(--marquee-height)) 0; }
}


@media (max-width: 1200px) {
  .franchise-about__grid,
  .source-split-heading { --template-heading-title-inset: 30px; }
  .franchise-hero__grid { align-items: start; }
  .franchise-hero__aside { margin-top: 0; }
  .franchise-about h2,
  .franchise-advantages h2,
  .franchise-projects h2,
  .franchise-newsletter h2,
  .franchise-news h2 { font-size: 50px; line-height: 55px; }
  .franchise-about__content,
  .source-split-heading > div:last-child { padding-left: 30px; }
  .franchise-post h3 { font-size: 24px; line-height: 30px; }
  .franchise-advantages__intro { padding-right: 34px; }
  .franchise-advantages__intro > strong { font-size: 92px; }
}

@media (max-width: 1024px) {
  .franchise-hero { min-height: 760px; }
  .franchise-hero__inner { padding-top: 110px; }
  .franchise-hero__grid { grid-template-columns: 58% 42%; }
  .franchise-hero__aside { margin-top: 0; }
  .franchise-hero__aside p { font-size: 16px; line-height: 24px; }
  .franchise-hero-media { height: 500px; margin-top: -260px; }
  .franchise-about { padding-top: 80px; }
  .franchise-about__grid { grid-template-columns: 27% 73%; }
  .franchise-advantages { padding-block: 90px; }
  .franchise-advantages__layout { grid-template-columns: 1fr; }
  .franchise-advantages__intro { position: static; min-height: auto; padding: 0 0 46px; }
  .franchise-advantages__intro > strong { display: none; }
  .franchise-advantage-scene { min-height: auto; padding: 0 0 55px; }
  .franchise-advantage-scene:last-child { padding-bottom: 0; }
  .franchise-post-grid { grid-template-columns: 1fr; gap: 40px; }
  .project-block { flex-basis: calc((100% - 30px) / 2); }
  .project-block:nth-child(even) { margin-top: 35px; }
  .franchise-process__details { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
  .franchise-support-panel,
  .franchise-qualification-panel { padding: 38px 32px; }
  .franchise-faq__promo { padding-left: 30px; }
}

@media (min-width: 768px) and (max-width: 880px) {
  .franchise-process__details { grid-template-columns: 1fr; }
  .franchise-faq__body { grid-template-columns: 1fr; gap: 50px; }
  .franchise-faq__promo { width: min(430px, 100%); padding-left: 0; }
}

@media (max-width: 1023px) {
  #franchise-news-title { font-size: 42px; }
  .franchise-news-chinese { font-size: 32px; }
  .franchise-faq__heading h2 { font-size: 42px; }
  .franchise-faq-chinese { font-size: 32px; }
  #franchise-marketing-title { font-size: 42px; }
  .franchise-celebrity-chinese { font-size: 32px; }
  #franchise-story-title { font-size: 42px; }
  .franchise-partners-chinese { font-size: 32px; }
  #franchise-advantage-title { font-size: 42px; }
  .franchise-strength-chinese { font-size: 32px; }
}

@media (max-width: 767px) {
  .franchise-news > .source-rail > :deep(.section-pill) { display: flex; margin-inline: auto; }
  #franchise-news-title { font-size: 34px; line-height: 39px; }
  #franchise-news-title .franchise-news-eyebrow { display: block; width: fit-content; margin: 0 auto 8px; }
  .franchise-news-chinese { display: block; top: auto; margin: 0 0 8px; font-size: 28px; }
  .franchise-faq-chinese { display: block; top: auto; margin: 0 0 8px; font-size: 28px; }
  #franchise-marketing-title { font-size: 30px; line-height: 35px; }
  #franchise-marketing-title .franchise-celebrity-eyebrow { display: block; width: fit-content; margin: 0 auto 8px; }
  .franchise-celebrity-chinese { display: block; top: auto; margin: 0 0 8px; font-size: 28px; }
  #franchise-story-title { font-size: 30px; line-height: 35px; }
  .franchise-partners-chinese { display: block; top: auto; margin: 0 0 8px; font-size: 28px; text-wrap: balance; }
  #franchise-advantage-title { font-size: 30px; line-height: 35px; }
  .franchise-strength-chinese { font-size: 28px; }
  .franchise-page .internal-rail-safe { padding-right: 0; }

  .source-rail,
  .franchise-about > .source-rail-wide {
    width: 100%;
    padding-right: 0;
  }

  .source-rail-wide { width: calc(100% - 30px); }
  .source-round-link { width: 100%; }
  .franchise-hero { min-height: 660px; }
  .franchise-hero__inner { width: 100%; padding: 100px 15px 0; }
  .franchise-hero__grid { grid-template-columns: 1fr; }
  .franchise-hero h1 { font-size: clamp(24px, 7.3vw, 32px); line-height: 1.5; }
  .franchise-hero__aside { width: 100%; margin: 35px 0 0; }
  .franchise-hero__aside p { font-size: 15px; line-height: 24px; }
  .franchise-hero__actions { margin-top: 28px; }
  .franchise-hero-media { height: 280px; margin-top: -60px; border-radius: 18px; }

  .franchise-about,
  .franchise-advantages,
  .franchise-projects,
  .franchise-newsletter,
  .franchise-process,
  .franchise-faq,
  .franchise-news { padding: 75px 15px 80px; }
  .franchise-about { background-size: 70% auto; }
  .franchise-about__grid { grid-template-columns: 1fr; }
  .franchise-about__grid > .source-heading-rail { justify-content: flex-start; }
  .franchise-about__grid > .source-heading-rail :deep(.section-pill) { margin-inline: 0; }
  .franchise-about__content { padding: 38px 0 50px; }
  .franchise-about h2,
  .franchise-advantages h2,
  .franchise-projects h2,
  .franchise-newsletter h2,
  .franchise-news h2 { font-size: 34px; line-height: 39px; }
  .franchise-process h2 { font-size: 30px; line-height: 40px; }
  .franchise-about h2 { margin-bottom: 34px; }
  .franchise-about__lead { margin-bottom: 28px; font-size: 16px; line-height: 24px; }
  .franchise-testimonials { grid-template-columns: 1fr; gap: 28px; }
  .franchise-testimonial blockquote { font-size: 14px; line-height: 23px; }
  /* 手機雙排直接顯示，不讓整組圖片依賴一次性的 Reveal 顯示狀態。 */
  .franchise-marquees.ev { visibility: visible; animation: none; }
  .franchise-marquees { gap: 24px; padding-bottom: 0; background: none; }
  /* 固定可視範圍重複背景，避免Safari搬動超寬圖片時漏繪；原img保留替代文字與錯誤。 */
  .franchise-marquee { --marquee-height: 200px; height: var(--marquee-height); background-image: var(--marquee-image); background-size: auto 100%; background-repeat: repeat-x; animation: franchise-marquee-background 38s linear infinite; }
  .franchise-marquee--reverse { --marquee-height: 180px; animation-direction: reverse; animation-duration: 34s; }
  .franchise-marquee__track { width: 100%; height: 100%; animation: none; }
  .franchise-marquee__track > :deep(.franchise-image) { width: 100%; height: 100%; }
  .franchise-marquee__track :deep(img) { opacity: 0; }
  .franchise-marquees:focus-within .franchise-marquee { animation-play-state: paused; }

  .franchise-advantages__layout { grid-template-columns: 1fr; }
  .franchise-advantages { padding-bottom: 0; }
  .franchise-advantages__intro { position: static; padding: 0 0 38px; }
  .franchise-advantages__intro > strong { display: none; }
  .franchise-advantage-scene { padding-bottom: 44px; }
  .franchise-post-grid { grid-template-columns: 1fr; gap: 40px; }
  .franchise-post h3 { font-size: 25px; line-height: 31px; }
  .franchise-post__features { grid-auto-flow: row; grid-template-columns: repeat(2, minmax(0, 1fr)); }

  .source-split-heading { grid-template-columns: 1fr; margin-bottom: 38px; }
  .source-split-heading > div:last-child { padding: 0; }
  .source-split-heading h2 { margin-top: 28px; }
  .source-split-heading p { font-size: 15px; line-height: 24px; }
  .project-block { flex-basis: 84vw; }
  .project-block:nth-child(even) { margin-top: 0; }
  .project-block__overlay h3 { font-size: 20px; line-height: 26px; }

  .franchise-newsletter { width: calc(100% - 30px); min-height: 560px; margin-top: 48px; padding: 80px 20px; border-radius: 20px; }
  .franchise-newsletter p { font-size: 15px; line-height: 24px; }
  .franchise-process__rail-scroll { overflow-x: auto; overscroll-behavior-inline: contain; padding-bottom: 10px; scrollbar-color: #caa05c #e3e3e8; scrollbar-width: thin; }
  .franchise-process__rail { width: 820px; min-height: 146px; }
  .franchise-process__details { grid-template-columns: 1fr; margin-top: 30px; }
  .franchise-support-panel,
  .franchise-qualification-panel { padding: 34px 24px; }
  .franchise-support-item + .franchise-support-item { margin-top: 20px; }
  .franchise-qualification-item { grid-template-columns: 48px 1fr; gap: 16px; }
  .franchise-qualification-item > :deep(.franchise-image) { width: 44px; height: 44px; }

  .franchise-faq__heading { grid-template-columns: 1fr; margin-bottom: 30px; text-align: center; }
  .franchise-faq__heading h2 { width: 100%; margin-top: 20px; font-size: 30px; line-height: 35px; }
  .franchise-faq__heading h2 br { display: none; }
  .franchise-faq__body { grid-template-columns: 1fr; gap: 42px; }
  .franchise-faq__promo { width: 100%; padding-left: 0; text-align: center; }
  .franchise-faq__promo-image { width: min(310px, 100%); margin-inline: auto; }
  .franchise-faq__promo h3,
  .franchise-faq__promo p { margin-inline: auto; }
  .franchise-faq__item button { align-items: flex-start; gap: 16px; padding: 18px 0; }
  .franchise-faq__question { align-items: flex-start; font-size: 18px; line-height: 28px; }
  .franchise-faq__number { margin-right: 14px; font-size: 14px; line-height: 30px; }
  .franchise-faq__symbol { padding-top: 5px; }
  .franchise-faq__panel p { padding: 0 0 26px 44px; font-size: 15px; line-height: 25px; }

  .franchise-news__list { margin-top: 40px; }
  .franchise-news-row { min-height: 76px; grid-template-columns: 10px 1fr 40px; gap: 12px; }
  .franchise-news-row h3 { font-size: 18px; line-height: 27px; }
}

@media (prefers-reduced-motion: reduce) {
  .franchise-hero-media.is-visible :deep(img) { animation: none; transform: none; }
  .franchise-marquee__track,
  .franchise-support-panel__cta { animation: none; }
  .franchise-marquee { overflow-x: auto; scrollbar-width: none; animation: none; background-image: none; }
  .franchise-marquee__track > :deep(.franchise-image:nth-child(2)) { display: none; }
  .source-round-link,
  .source-round-link svg,
  .franchise-support-panel__cta,
  .franchise-faq__promo-image :deep(img),
  .franchise-advantages__intro > strong,
  .franchise-faq__symbol,
  .franchise-faq__panel,
  .franchise-news-row h3,
  .franchise-news-row > svg { transition: none; }
  .source-round-link:hover,
  .source-round-link:hover svg,
  .franchise-news-row:hover > svg { transform: none; }
}
@media (max-width: 767px) and (prefers-reduced-motion: reduce) {
  .franchise-marquee__track { width: max-content; }
  .franchise-marquee__track > :deep(.franchise-image) { width: auto; }
  .franchise-marquee__track :deep(img) { width: auto; max-width: none; height: 100%; opacity: 1; }
}
</style>
