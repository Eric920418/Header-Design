<script setup lang="ts">
import {serviceHeading} from '~/shared/cms/service-headings.mjs'
import {serviceBreadcrumb} from '~/shared/cms/page-breadcrumbs.mjs'
const cmsVisuals=await useCmsResource('site-visuals',{"images":{"asset_7692def0":"/section-3/store-songzhu.jpg","asset_7a7fece6":"/section-6/franchise/antra-original/h5-bg1.png","asset_39582b0b":"/section-6/franchise/antra-original/h5-bg02.png","asset_18ed1982":"/section-6/franchise/antra-original/h1-bg01.png","asset_52e702e4":"/section-6/franchise/antra-original/h1-bg01-1.png","asset_d0922f9d":"/section-6/franchise/antra-original/h1-bg02.png","asset_82b9dd3e":"/section-6/franchise/antra-original/h1-bg05.png","asset_38bb39f2":"/section-6/franchise/antra-original/h6-bg-3.png","asset_b3dcb152":"/section-6/builders/builder-hero.jpg","asset_1795db00":"/section-6/franchise/hero-store.jpg","asset_98d304fd":"/section-3/service-process/breadcrumb-df.jpg","asset_44761f00":"/section-5/brand-pavilion/pavilion-taichung.jpg","asset_9b0c0f62":"/home-2026/footer/kitchen-background.webp","asset_73c853de":"/services/h6-bg-2.jpg","asset_809f4bbe":"/section-3/store-chengde.jpg","asset_daa09d8d":"/section-5/brand-pavilion/banner.jpg","asset_10b5a86c":"/home-2026/brand-commitment-opening-frame.webp"},"serviceVideoSrc":"/section-3/service-process/video/service-guide-2027-20261027.mp4","brandVideoId":"wH374AF9wLI","franchiseVideoId":"sAuAjtpvZYk","serviceVideoCover":"/section-3/service-process/video/service-guide-2027-20261027-poster.webp"})

const cmsCopy = await useCmsResource('view-pages-service-process', {"copy":{"text1":"Our Process","text2":"從設計到實現，打造理想廚房","text3":" Bringing Your ","text4":"Dream Kitchen","text5":" To Life ","text6":"堅持用專業的服務，依照您的需求提供設計，希望以更完整、更貼心的服務，讓您最滿意。","field7":"SAKURA 整體廚房導購影片：服務人員協助顧客挑選理想廚房"},"cmsSettings":{"visible":true,"seoTitle":"","seoDescription":""}})

const introHeading=computed(()=>serviceHeading(cmsCopy.copy))
const breadcrumb=computed(()=>serviceBreadcrumb(cmsCopy.copy))

useSeoMeta({
  title: '服務流程｜SAKURA 整體廚房',
  description: '了解 SAKURA 整體廚房從專業諮詢、到府丈量、量身設計到完工驗收與售後服務的完整流程。',
  ogTitle: '服務流程｜SAKURA 整體廚房',
  ogDescription: '八步完成理想廚房，並解答服務、售後、原廠認證與品質保證常見問題。',
})
useHead(() => ({ ...(cmsCopy.cmsSettings.seoTitle ? {title:cmsCopy.cmsSettings.seoTitle}:{}), meta: cmsCopy.cmsSettings.seoDescription ? [{name:'description',content:cmsCopy.cmsSettings.seoDescription}] : [] }))
</script>

<template>
  <template v-if="cmsCopy.cmsSettings.visible">
  <main class="service-process-page">
    <section data-hero-photo="taichung" class="antra-breadcrumb hero-includes-header" aria-labelledby="service-page-title">
      <div class="antra-breadcrumb__overlay" aria-hidden="true" />
      <div class="antra-breadcrumb__inner" v-reveal="{ anim: 'opalMoveUp' }">
        <h1 id="service-page-title">{{ cmsCopy.copy.text1 }}</h1>
        <nav id="service-breadcrumb" aria-label="麵包屑" class="antra-breadcrumb__trail">
          <InternalSmartBreadcrumb :fallback='[{ label: breadcrumb.breadcrumbHome, to: "/" }, { label: breadcrumb.breadcrumbList }]' v-slot="{ items, follow }">
            <template v-for="(item, index) in items" :key="index">
              <span v-if="index" aria-hidden="true">/</span>
              <NuxtLink v-if="item.to" :to="item.to" :aria-current="index === items.length - 1 ? 'page' : undefined" @click.capture="follow($event, item)">{{ item.label }}</NuxtLink>
              <span v-else aria-current="page">{{ item.label }}</span>
            </template>
          </InternalSmartBreadcrumb>
        </nav>
      </div>
    </section>

    <section aria-labelledby="service-intro-title" class="antra-service-intro">
      <div class="antra-service-intro__rail">
        <header class="antra-service-intro__heading">
          <InternalTemplateHeadingRail v-reveal="{ anim: 'opalMoveRight' }" :label="introHeading.englishLabel" />
          <div v-reveal="{ anim: 'opalMoveLeft' }">
            <h2 id="service-intro-title">
              <b class="service-intro-chinese-title"><InternalHeadingText :text="cmsCopy.copy.text2" /></b><InternalHeadingText :text="introHeading.englishTitle" /></h2>
            <p>{{ cmsCopy.copy.text6 }}</p>
          </div>
        </header>
        <InternalServiceFlow />
      </div>
    </section>

    <section id="service-brand-video" aria-label="SAKURA 品牌影片" class="antra-service-video">
      <div v-reveal="{ anim: 'opalScaleUp' }" class="antra-service-video__rail">
        <InternalBrandVideo
          :cover="cmsVisuals.serviceVideoCover || '/section-3/service-process/video/service-guide-2027-20261027-poster.webp'"
          title="SAKURA 整體廚房導購影片"
          :src="cmsVisuals.serviceVideoSrc || '/section-3/service-process/video/service-guide-2027-20261027.mp4'"
          :alt="cmsCopy.copy.field7"
          flat
        />
      </div>
    </section>

    <InternalFaqAccordion id="service-guide" safe-rail class="service-guide-faq">
      <template #title>
        <span class="bilingual-heading-lead"><span class="service-faq-eyebrow">Explore Our</span><b class="service-faq-chinese-title"><InternalHeadingText text="服務指南" /></b></span><span class="bilingual-heading-english" style="color: inherit"><InternalHeadingText text="Clear " /><span class="service-faq-accent"><InternalHeadingText text="Answers" /></span><InternalHeadingText text=" To Your " /><span class="service-faq-accent"><InternalHeadingText text="Main" /></span><InternalHeadingText text=" Questions" /></span>
      </template>
    </InternalFaqAccordion>
  </main>
</template>
</template>

<style scoped>
.service-guide-faq :deep(.antra-faq-title) {
  min-width: 0;
  font-size: 50px;
  line-height: 1.2;
  text-transform: none;
}

.service-guide-faq :deep(.service-faq-accent) { color: #caa05c; }

.service-guide-faq :deep(.antra-faq-title .service-faq-eyebrow) {
  display: inline-block;
  margin-right: 16px;
  border-bottom: 1px solid #bdbdbd;
  color: #1c1c1d;
  font-size: 18px;
  line-height: 22px;
  vertical-align: baseline;
}

.service-guide-faq :deep(.service-faq-chinese-title) {
  position: relative;
  top: -.06em;
  margin-right: 12px;
  color: #caa05c;
  font-family: var(--font-cjk-serif);
  font-size: 40px;
  font-weight: 600;
  line-height: 1.2;
  vertical-align: baseline;
}

@media (max-width: 1023px) {
  .service-guide-faq :deep(.antra-faq-title) { font-size: 42px; }
  .service-guide-faq :deep(.service-faq-chinese-title) { font-size: 32px; }
}

@media (max-width: 767px) {
  .service-guide-faq :deep(.antra-faq-title) { font-size: 30px; line-height: 35px; }
  .service-guide-faq :deep(.antra-faq-title .service-faq-eyebrow) { display: block; width: fit-content; margin: 0 auto 8px; }
  .service-guide-faq :deep(.service-faq-chinese-title) { display: block; top: auto; margin: 0 0 8px; font-size: 28px; }
}

.antra-breadcrumb {
  position: relative;
  isolation: isolate;
  min-height: 360px;
  overflow: hidden;
  background: var(--cms-image-asset_44761f00, url('/section-5/brand-pavilion/pavilion-taichung.jpg')) center 61% / cover no-repeat;
  color: #fff;
}

.antra-breadcrumb__overlay {
  position: absolute;
  inset: 0;
  z-index: -1;
  background: #100801;
  opacity: .64;
}

.antra-breadcrumb__inner {
  width: min(1410px, calc(100% - 60px));
  margin-inline: auto;
  padding: 138px 0 97px;
  text-align: center;
}

.antra-breadcrumb h1 {
  margin: 0 0 35px;
  color: #fff;
  font-family: var(--font-display);
  font-size: 80px;
  font-weight: 400;
  line-height: .9523809524;
}

.antra-breadcrumb__trail {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  font-family: var(--font-cjk-sans);
  font-size: 15px;
  font-weight: 400;
  line-height: 22px;
  text-transform: uppercase;
}

.antra-breadcrumb__trail a { color: #fff; transition: color .3s ease; }
.antra-breadcrumb__trail a:hover { color: #caa05c; }

.antra-service-intro {
  overflow: hidden;
  padding: 100px 30px 110px;
  background: #fafafa;
}

.antra-service-intro__rail {
  width: min(1410px, 100%);
  margin-inline: auto;
}

.antra-service-intro__heading {
  --template-bilingual-label-top: 72px;
  display: grid;
  grid-template-columns: 30% 70%;
}

.antra-service-intro__heading > div:last-child {
  padding: 64px 0 30px;
}

.antra-service-intro h2 {
  width: min(920px, 100%);
  margin: 0 0 20px;
  color: #1c1c1d;
  font-family: var(--font-display);
  font-size: 50px;
  font-weight: 400;
  line-height: 1.2;
  text-transform: none;
}

.antra-service-intro h2 span { color: #caa05c; }
.service-intro-chinese-title { display: block; margin-bottom: 8px; color: #caa05c; font-family: var(--font-cjk-serif); font-size: 40px; font-weight: 600; line-height: 1.2; text-wrap: balance; }

.antra-service-intro p {
  width: min(766px, 100%);
  margin: 0;
  color: #59585d;
  font-family: var(--font-cjk-sans);
  font-size: 15px;
  line-height: 25px;
}

.antra-service-video {
  overflow: hidden;
  padding: 0 30px;
  background: #fafafa;
}

.antra-service-video__rail {
  width: min(1410px, 100%);
  margin-inline: auto;
}

.service-process-page :deep(.antra-faq-question) { font-size: 20px; line-height: 30px; }
.service-process-page :deep(.antra-faq-panel p) { padding-top: 0; }

@media (max-width: 1024px) {
  .antra-breadcrumb { min-height: 285px; }
  .antra-breadcrumb__inner { padding-block: 80px; }
  .antra-service-intro { padding-block: 80px; }
  .antra-service-intro__heading { --template-bilingual-label-top: 78px; }
  .antra-service-intro__heading > div:last-child { padding: 70px 0 40px; }
}

@media (max-width: 1023px) {
  .antra-service-intro h2 { font-size: 42px; }
  .antra-service-intro__heading { --template-bilingual-label-top: 73.2px; }
  .service-intro-chinese-title { font-size: 32px; }
}

@media (max-width: 767px) {
  .antra-breadcrumb { min-height: 204px; }
  .antra-breadcrumb__inner { width: calc(100% - 30px); padding: 80px 0 60px; }
  .antra-breadcrumb h1 { margin-bottom: 15px; font-size: 30px; line-height: 35px; }
  .antra-service-intro { padding: 60px 15px; }
  .antra-service-intro__rail {
    box-sizing: border-box;
    padding-right: 0;
  }
  .antra-service-intro__heading { grid-template-columns: 1fr; text-align: center; }
  .antra-service-intro__heading > div:first-child { display: none; }
  .antra-service-intro__heading > div:last-child { padding: 0 0 30px; }
  .antra-service-intro h2 { font-size: 30px; line-height: 35px; }
  .service-intro-chinese-title { font-size: 28px; }
  .antra-service-video { padding-inline: 15px; }
}

</style>
