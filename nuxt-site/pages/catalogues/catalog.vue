<script setup lang="ts">
const cmsCopy = await useCmsResource('view-pages-catalogues-catalog', {"copy":{"text1":"Kitchen Catalogue","text2":"五大廚房商品型錄","text3":"預覽","text4":"下載","text5":"Quick And Clear ","text6":"Answers","text7":"To Your Key","text8":" Questions","text9":"Step ","text10":"清潔小撇步"},"cmsSettings":{"visible":true,"seoTitle":"","seoDescription":""}})

import { ArrowUpRight, ChevronRight, Download } from 'lucide-vue-next'
import { PRODUCT_CARE_CATEGORIES as cmsSeed_PRODUCT_CARE_CATEGORIES, PRODUCT_CATALOGUES as cmsSeed_PRODUCT_CATALOGUES } from '~/data/productCatalogues'
import { productCatalogueBreadcrumb } from '~/shared/cms/page-breadcrumbs.mjs'
import { cataloguePreviewHref, productCatalogueText, productCatalogueTitle, productCareDescription } from '~/shared/cms/product-catalogue.mjs'
const { PRODUCT_CARE_CATEGORIES, PRODUCT_CATALOGUES } = await useCmsResource('data-productCatalogues', { PRODUCT_CARE_CATEGORIES: cmsSeed_PRODUCT_CARE_CATEGORIES, PRODUCT_CATALOGUES: cmsSeed_PRODUCT_CATALOGUES })
const catalogueList = PRODUCT_CATALOGUES.map(item => ({ ...item, title: productCatalogueTitle(item, cmsCopy.copy) }))
const breadcrumb = productCatalogueBreadcrumb(cmsCopy.copy)
const careText = (key: string) => productCatalogueText(cmsCopy.copy, key)

const careFocus = useCmsFocus('product-catalogue')
const [category = 1, question = 0] = careFocus.value.split('-').map(Number)
const activeCategoryIndex = ref(careFocus.value && PRODUCT_CARE_CATEGORIES[category] ? category : 1)
const activeQuestionIndex = ref(PRODUCT_CARE_CATEGORIES[activeCategoryIndex.value]?.questions[question] ? question : 0)

const activeCategory = computed(() => PRODUCT_CARE_CATEGORIES[activeCategoryIndex.value] ?? PRODUCT_CARE_CATEGORIES[0])
const activeQuestion = computed(() => activeCategory.value?.questions[activeQuestionIndex.value] ?? activeCategory.value?.questions[0])
const activeFeatureImage = computed(() => activeQuestion.value?.image || activeCategory.value?.questions.find(question => question.image)?.image || '')
const activeFeatureImageAlt = computed(() => activeQuestion.value?.imageAlt || `${activeCategory.value?.label}產品保養圖解`)
const activeFeatureDescription = computed(() => productCareDescription(activeQuestion.value, cmsCopy.copy))

function selectCategory(index: number) {
  activeCategoryIndex.value = index
  activeQuestionIndex.value = 0
}

function selectQuestion(index: number) {
  activeQuestionIndex.value = index
}

useSeoMeta({
  title: '廚房商品型錄｜SAKURA 整體廚房',
  description: '下載櫻花整體廚房、五金收納、櫻花石英石、SAKURA 廚電與進口廚電型錄，並查看廚房產品保養重點。',
  ogTitle: '廚房商品型錄｜SAKURA 整體廚房',
  ogDescription: '五大廚房商品型錄與瓦斯爐、除油煙機、烘碗機及洗碗機保養指南。',
  ogImage: PRODUCT_CATALOGUES[0]?.cover,
})
useHead(() => ({ ...(cmsCopy.cmsSettings.seoTitle ? {title:cmsCopy.cmsSettings.seoTitle}:{}), meta: cmsCopy.cmsSettings.seoDescription ? [{name:'description',content:cmsCopy.cmsSettings.seoDescription}] : [] }))
</script>

<template>
  <template v-if="cmsCopy.cmsSettings.visible">
  <main class="product-catalogue-page">
    <section data-hero-photo="songzhu" class="product-catalogue-hero hero-includes-header" aria-labelledby="product-catalogue-title">
      <span class="product-catalogue-hero__overlay" aria-hidden="true" />
      <div v-reveal="{ anim: 'opalMoveUp' }" class="product-catalogue-hero__inner">
        <h1 id="product-catalogue-title">{{ cmsCopy.copy.text1 }}</h1>
        <nav id="product-catalogue-breadcrumb" aria-label="麵包屑" class="product-catalogue-hero__trail">
          <InternalSmartBreadcrumb :fallback="[{ label: breadcrumb.breadcrumbHome, to: '/' }, { label: breadcrumb.breadcrumbParent, to: '/products/sakura' }, { label: breadcrumb.breadcrumbList }]" v-slot="{ items, follow }">
            <template v-for="(item, index) in items" :key="index">
              <span v-if="index" aria-hidden="true">/</span>
              <NuxtLink v-if="item.to" :to="item.to" :aria-current="index === items.length - 1 ? 'page' : undefined" @click.capture="follow($event, item)">{{ item.label }}</NuxtLink>
              <span v-else aria-current="page">{{ item.label }}</span>
            </template>
          </InternalSmartBreadcrumb>
        </nav>
      </div>
    </section>

    <section id="product-catalogue-list" class="product-catalogue-projects" aria-labelledby="product-catalogue-list-title">
      <div class="product-catalogue-rail internal-rail-safe">
        <h2 id="product-catalogue-list-title" class="sr-only">{{ cmsCopy.copy.text2 }}</h2>
        <ul class="product-catalogue-grid" aria-label="廚房商品型錄清單">
          <li
            v-for="(catalogue, index) in catalogueList"
            :key="catalogue.id"
            v-reveal="{ anim: 'opalMoveUp', delay: Math.min(index * 80, 240) }"
            class="product-catalogue-card"
          >
            <article>
              <a
                :href="cataloguePreviewHref(catalogue.pdfUrl)"
                target="_blank"
                rel="noopener noreferrer"
                class="product-catalogue-card__link"
                :aria-label="`開啟 PDF：${catalogue.title}`"
              >
                <span class="product-catalogue-card__visual">
                  <span class="product-catalogue-card__image">
                    <InternalProductCatalogueAsset :src="catalogue.cover" :alt="`${catalogue.title}封面`" />
                  </span>
                  <span class="product-catalogue-card__shade" aria-hidden="true" />
                  <span class="product-catalogue-card__action" aria-hidden="true">
                    <span>{{ cmsCopy.copy.text3 }}</span>
                    <span class="product-catalogue-card__arrow"><ArrowUpRight /></span>
                  </span>
                </span>
              </a>
              <div class="product-catalogue-card__text">
                <div class="product-catalogue-card__title-row">
                  <a :href="cataloguePreviewHref(catalogue.pdfUrl)" target="_blank" rel="noopener noreferrer"><strong><InternalHeadingText :text="catalogue.title" /></strong></a>
                  <a :href="`/api/catalogues/${catalogue.id}`" :download="`${catalogue.id}.pdf`" class="product-catalogue-card__download" :aria-label="`下載 PDF：${catalogue.title}`"><Download aria-hidden="true" /><span>{{ cmsCopy.copy.text4 }}</span></a>
                </div>
                <span>{{ catalogue.description }}</span>
              </div>
            </article>
          </li>
        </ul>
      </div>
    </section>

    <section class="product-care" aria-labelledby="product-care-title">
      <div class="product-catalogue-rail internal-rail-safe">
        <header v-reveal="{ anim: 'opalMoveUp' }" class="product-care__header">
          <InternalTemplateHeadingRail :label="careText('careEyebrow')" class="product-care__eyebrow" />
          <h2 id="product-care-title"><span class="product-care__chinese"><InternalHeadingText :text="careText('careChineseTitle')" /></span><InternalHeadingText :text="' '+careText('careEnglishStart')+' '" /><span><InternalHeadingText :text="careText('careEnglishAccent')" /></span><InternalHeadingText :text="' '+careText('careEnglishMiddle')+' '" /><span><InternalHeadingText :text="careText('careEnglishEnd')" /></span></h2>
        </header>

        <div v-if="activeCategory" class="product-care__layout">
          <div class="product-care__faq">
            <div class="product-care__filters" aria-label="產品保養問題分類">
          <button
            v-for="(category, index) in PRODUCT_CARE_CATEGORIES"
            :key="category.id"
            type="button"
            class="product-care__filter"
            :class="{ 'is-active': activeCategoryIndex === index }"
            :aria-pressed="activeCategoryIndex === index"
            @click="selectCategory(index)"
          >
            {{ category.label }}
          </button>
            </div>

            <div
              :id="`product-care-panel-${activeCategory.id}`"
              class="product-care__panel"
              :aria-label="`${activeCategory.label}保養問答`"
            >
              <div class="product-care__questions">
            <article
              v-for="(question, index) in activeCategory.questions"
              :key="question.id"
              class="product-care-question"
              :class="{ 'is-active': activeQuestionIndex === index }"
            >
              <button
                type="button"
                :aria-expanded="activeQuestionIndex === index"
                :aria-controls="`product-care-answer-${activeCategory.id}-${question.id}`"
                @click="selectQuestion(index)"
              >
                <span class="product-care-question__label"><span class="product-care-question__number">{{ String(index + 1).padStart(2, '0') }}</span>{{ question.question }}</span>
                <span class="product-care-question__symbol" aria-hidden="true">{{ activeQuestionIndex === index ? '−' : '+' }}</span>
              </button>
              <div
                v-show="activeQuestionIndex === index"
                :id="`product-care-answer-${activeCategory.id}-${question.id}`"
                class="product-care-question__answer"
              >
                <p v-if="question.intro">{{ question.intro }}</p>
                <ul v-if="question.details?.length">
                  <li v-for="detail in question.details" :key="`${detail.title}-${detail.body}`">
                    <strong v-if="detail.title">{{ detail.title }}</strong>
                    <span>{{ detail.body }}</span>
                  </li>
                </ul>
                <ol v-if="question.steps?.length">
                  <li v-for="(step, stepIndex) in question.steps" :key="step">
                    <span>{{ cmsCopy.copy.text9 }}{{ stepIndex + 1 }}</span>{{ step }}
                  </li>
                </ol>
                <p v-if="question.tip" class="product-care-question__tip"><strong>{{ cmsCopy.copy.text10 }}</strong>{{ question.tip }}</p>
              </div>
                </article>
              </div>
          </div>
          </div>

          <aside v-if="activeQuestion" class="product-care__feature" aria-live="polite">
            <a
              v-if="activeFeatureImage"
              :href="activeFeatureImage"
              target="_blank"
              rel="noopener noreferrer"
              class="product-care__media"
              :aria-label="`開啟完整圖片：${activeQuestion.question}`"
            >
              <InternalProductCatalogueAsset
                :src="activeFeatureImage"
                :alt="activeFeatureImageAlt"
                fit="cover"
                error-title="產品保養圖片載入失敗"
              />
              <span class="product-care__media-arrow site-cta-icon" aria-hidden="true"><ChevronRight /></span>
            </a>
            <h3><InternalHeadingText :text="activeQuestion.question" /></h3>
            <p>{{ activeFeatureDescription }}</p>
          </aside>
        </div>
      </div>
    </section>
  </main>
</template>
</template>

<style scoped>
.product-catalogue-page { overflow: clip; color: #59585d; background: #fafafa; }
.product-catalogue-rail { width: min(1410px, 100%); margin-inline: auto; box-sizing: border-box; }

.product-catalogue-hero {
  position: relative;
  isolation: isolate;
  min-height: 360px;
  overflow: hidden;
  color: #fff;
  background: var(--cms-image-asset_7692def0, url('/section-3/store-songzhu.jpg')) center 68% / cover no-repeat fixed;
}

.product-catalogue-hero__overlay { position: absolute; z-index: -1; inset: 0; background: #100801; opacity: .64; }
.product-catalogue-hero__inner { width: min(1410px, calc(100% - 60px)); margin-inline: auto; padding: 138px 0 97px; text-align: center; }
.product-catalogue-hero h1 { margin: 0 0 31px; color: #fff; font-family: var(--font-display); font-size: 80px; font-weight: 400; line-height: 1; }
.product-catalogue-hero__trail { display: flex; align-items: center; justify-content: center; gap: 10px; font-family: var(--font-cjk-sans); font-size: 15px; line-height: 22px; }
.product-catalogue-hero__trail a { color: inherit; transition: color .3s ease; }
.product-catalogue-hero__trail a:hover,
.product-catalogue-hero__trail a:focus-visible { color: #caa05c; }
#product-catalogue-breadcrumb, #product-catalogue-list, #product-care-title { scroll-margin-top: var(--site-header-height, 60px); }

.product-catalogue-projects { padding: 100px 30px 60px; background: #fff; }
.product-catalogue-card__title-row { display: flex; align-items: baseline; gap: 14px; justify-content: space-between; }
.product-catalogue-card__download { display: inline-flex; flex: none; min-width: 86px; height: 40px; align-items: center; justify-content: center; gap: 8px; border: 1px solid #d7d7dc; border-radius: 999px; padding-inline: 15px; color: #1c1c1d; background: transparent; font-family: var(--font-cjk-sans); font-size: 15px; font-weight: 500; line-height: 22px; transition: border-color .3s ease, color .3s ease, background-color .3s ease, transform .3s ease; }
.product-catalogue-card__download svg { width: 17px; height: 17px; }
.product-catalogue-card__download:focus-visible { outline: 2px solid #caa05c; outline-offset: 4px; }
.product-catalogue-card__download:hover,
.product-catalogue-card__download:focus-visible { border-color: #caa05c; color: #fff; background: #caa05c; transform: translateY(-2px); }
.product-catalogue-projects .internal-rail-safe { padding-inline: 43px; }
.product-catalogue-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 50px 30px; margin: 0; padding: 0; list-style: none; }
.product-catalogue-card,
.product-catalogue-card article { min-width: 0; }
.product-catalogue-card__link { display: block; color: inherit; }
.product-catalogue-card__visual { position: relative; display: block; overflow: hidden; border-radius: 24px; background: #e3e3e8; }
.product-catalogue-card__image { display: block; width: 100%; aspect-ratio: .8333333333; overflow: hidden; }
.product-catalogue-card__image :deep(img) { transition: transform .55s ease; }
.product-catalogue-card__shade { position: absolute; z-index: 1; inset: 0; background: linear-gradient(180deg, rgb(16 8 1 / 11%) 0%, rgb(16 8 1 / 2%) 78%); transition: opacity .45s ease; }
.product-catalogue-card__action { position: absolute; z-index: 3; right: 24px; bottom: 24px; display: flex; align-items: center; gap: 12px; color: #fff; font-family: var(--font-cjk-sans); font-size: 15px; line-height: 22px; opacity: 0; visibility: hidden; transform: translateY(16px); transition: opacity .5s ease, visibility .5s ease, transform .5s ease; }
.product-catalogue-card__arrow { display: flex; width: 64px; height: 64px; align-items: center; justify-content: center; border: 1px solid rgb(255 255 255 / 16%); border-radius: 50%; color: #fff; background: rgb(0 0 0 / 58%); backdrop-filter: blur(28px); }
.product-catalogue-card__arrow svg { width: 24px; height: 24px; }
.product-catalogue-card__text { display: block; padding-top: 19px; }
.product-catalogue-card__text strong { display: block; margin-bottom: 9px; color: #1c1c1d; font-family: var(--font-cjk-serif); font-size: 20px; font-weight: 500; line-height: 28px; transition: color .3s ease; }
.product-catalogue-card__text > span { display: block; color: #737278; font-family: var(--font-cjk-sans); font-size: 15px; line-height: 23px; }
.product-catalogue-card__link:hover .product-catalogue-card__shade,
.product-catalogue-card__link:focus-visible .product-catalogue-card__shade { background: linear-gradient(180deg, rgb(16 8 1 / 38%) 0%, rgb(16 8 1 / 8%) 78%); }
.product-catalogue-card__link:hover .product-catalogue-card__image :deep(img),
.product-catalogue-card__link:focus-visible .product-catalogue-card__image :deep(img) { transform: scale(1.035); }
.product-catalogue-card__link:hover .product-catalogue-card__action,
.product-catalogue-card__link:focus-visible .product-catalogue-card__action { opacity: 1; visibility: visible; transform: translateY(0); }
.product-catalogue-card:hover .product-catalogue-card__text strong,
.product-catalogue-card:focus-within .product-catalogue-card__text strong { color: #caa05c; }
.product-catalogue-card__link:focus-visible { outline: 2px solid #caa05c; outline-offset: 6px; border-radius: 24px; }

.product-care { padding: 48px 30px 138px; background: #f6f6f6; }
.product-care .internal-rail-safe { padding-inline: 43px; }
.product-care__header { display: grid; grid-template-columns: 270px minmax(0, 1fr) minmax(260px, 300px); align-items: start; gap: 34px; margin-bottom: 52px; }
.product-care__eyebrow { position: relative; display: inline-flex; width: fit-content; }
.product-care__header h2 { max-width: 650px; justify-self: center; margin: -5px 0 0; color: #1c1c1d; font-family: var(--font-cjk-serif); font-size: 30px; font-weight: 600; line-height: 40px; text-align: center; }
.product-care__header > p { margin: 4px 0 0; color: #59585d; font-family: var(--font-cjk-sans); font-size: 15px; line-height: 25px; }
.product-care__layout { display: grid; grid-template-columns: minmax(0, 1fr) 260px; gap: 70px; align-items: start; }
.product-care__filters { display: grid; width: 100%; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
.product-care__filter { width: 100%; height: 64px; min-width: 0; border: 1px solid rgb(227 227 232 / 90%); border-radius: 999px; padding: 0 24px; color: #59585d; background: #fff; font-family: var(--font-ui); font-size: 16px; line-height: 1; cursor: pointer; transition: border-color .3s ease, box-shadow .3s ease, color .3s ease, background-color .3s ease; }
.product-care__filter:hover,
.product-care__filter.is-active { color: #1c1c1d; border-color: rgb(202 160 92 / 50%); }
.product-care__filter:focus-visible { outline: 0; border-color: #caa05c; box-shadow: 0 0 0 3px rgb(202 160 92 / 17%); }
.product-care__panel { padding-top: 54px; }
.product-care__questions { border-top: 1px solid rgb(159 159 164 / 24%); }
.product-care-question { border-bottom: 1px solid rgb(159 159 164 / 24%); }
.product-care-question > button { display: flex; width: 100%; align-items: center; justify-content: space-between; gap: 24px; border: 0; padding: 18px 0; color: #1c1c1d; background: transparent; text-align: left; cursor: pointer; }
.product-care-question__label { display: flex; min-width: 0; align-items: baseline; font-family: var(--font-cjk-serif); font-size: 20px; font-weight: 600; line-height: 30px; }
.product-care-question__number { flex: none; margin-right: 26px; color: #9f9fa4; font-family: var(--font-cjk-sans); font-size: 16px; font-weight: 600; line-height: 30px; }
.product-care-question__symbol { flex: none; color: #1c1c1d; font-family: var(--font-ui); font-size: 22px; line-height: 1; }
.product-care-question > button:focus-visible { outline: 2px solid #caa05c; outline-offset: 5px; }
.product-care-question__answer { padding: 0 40px 32px; color: #59585d; font-family: var(--font-cjk-sans); font-size: 15px; line-height: 25px; }
.product-care-question__answer > p { margin: 0; }
.product-care-question__answer ul,
.product-care-question__answer ol { display: grid; gap: 9px; margin: 0; padding: 0; list-style: none; }
.product-care-question__answer li { display: grid; gap: 2px; }
.product-care-question__answer li strong { color: #1c1c1d; }
.product-care-question__answer li span { display: block; }
.product-care-question__answer ol li { grid-template-columns: 56px minmax(0, 1fr); gap: 10px; }
.product-care-question__answer ol li > span { color: #caa05c; font-size: 10px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; }
.product-care-question__tip { display: grid; gap: 4px; margin-top: 18px !important; padding: 15px 17px; border-left: 2px solid #caa05c; background: #fafafa; }
.product-care-question__tip strong { color: #1c1c1d; }
.product-care__feature { position: sticky; top: 90px; min-width: 0; }
.product-care__media { position: relative; display: block; width: 100%; aspect-ratio: .8; overflow: hidden; border-radius: 22px; background: #e9e9ec; }
.product-care__media :deep(.product-catalogue-asset) { width: 100%; height: 100%; }
.product-care__media :deep(img) { object-position: top center; transition: transform .55s ease; }
.product-care__media-arrow { position: absolute; right: 50%; top: 50%; display: flex; width: 58px; height: 58px; align-items: center; justify-content: center; border: 1px solid rgba(255,255,255,.22); border-radius: 50%; color: #fff; background: rgba(28,28,29,.58); box-shadow: 0 8px 22px rgba(0,0,0,.18); backdrop-filter: blur(10px); transform: translate(50%, -50%); transition: transform .35s ease, background-color .3s ease; }
.product-care__media-arrow svg { width: 34px; height: 34px; stroke-width: 2.2; }
.product-care__media:hover :deep(img),
.product-care__media:focus-visible :deep(img) { transform: scale(1.035); }
.product-care__media:hover .product-care__media-arrow,
.product-care__media:focus-visible .product-care__media-arrow { background: #caa05c; transform: translate(50%, -50%); }
.product-care__media:focus-visible { outline: 2px solid #caa05c; outline-offset: 5px; }
.product-care__feature h3 { margin: 30px 0 14px; color: #1c1c1d; font-family: var(--font-cjk-sans); font-size: 20px; font-weight: 500; line-height: 30px; }
.product-care__feature > p { margin: 0; color: #737278; font-family: var(--font-cjk-sans); font-size: 15px; line-height: 25px; }



@media (max-width: 1199px) {
  .product-care__layout { gap: 42px; }
}

@media (max-width: 1023px) {
  .product-catalogue-projects { padding-block: 80px 48px; }
  .product-catalogue-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .product-care { padding-block: 40px 115px; }
  .product-care__header { grid-template-columns: 150px minmax(0, 1fr); gap: 24px 30px; }
  .product-care__header > p { grid-column: 2; }
  .product-care__header h2 { font-size: 30px; line-height: 40px; }
  .product-care__layout { grid-template-columns: 1fr; }
  .product-care__feature { position: static; }
}

@media (max-width: 767px) {
  .product-catalogue-hero { min-height: 288px; background-attachment: scroll; }
  .product-catalogue-hero__inner { width: calc(100% - 30px); padding: 80px 0 60px; }
  .product-catalogue-hero h1 { margin-bottom: 25px; font-size: 46px; line-height: 50px; }
  .product-catalogue-projects { padding: 60px 15px 36px; }
  .product-catalogue-projects .internal-rail-safe,
  .product-care .internal-rail-safe { padding-inline: 0; }
  .product-catalogue-grid { grid-template-columns: 1fr; gap: 44px; }
  .product-catalogue-card__action { right: 18px; bottom: 18px; gap: 9px; opacity: 1; visibility: visible; transform: none; }
  .product-catalogue-card__arrow { width: 54px; height: 54px; }
  .product-catalogue-card__text strong { font-size: 20px; line-height: 28px; }
  .product-catalogue-card__download { min-width: 44px; width: 44px; height: 44px; padding: 0; }
  .product-catalogue-card__download span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  .product-care { padding: 32px 15px 92px; }
  .product-care__header { grid-template-columns: 1fr; gap: 0; margin-bottom: 38px; }
  .product-care__header > p { grid-column: auto; }
  .product-care__header h2 { margin-top: 20px; font-size: 30px; line-height: 40px; }
  .product-care__header > p { font-size: 15px; line-height: 24px; }
  .product-care__filters { grid-template-columns: 1fr; gap: 12px; }
  .product-care__filter { height: 58px; padding-inline: 20px; font-size: 16px; }
  .product-care__layout { gap: 38px; }
  .product-care__panel { padding-top: 42px; }
  .product-care-question > button { align-items: flex-start; gap: 16px; }
  .product-care-question__label { font-size: 20px; line-height: 30px; }
  .product-care-question__number { margin-right: 14px; font-size: 14px; }
  .product-care-question__symbol { padding-top: 5px; }
  .product-care-question__answer { padding: 0 0 26px 44px; }
  .product-care__media { border-radius: 18px; }
  .product-care__feature h3 { margin-top: 26px; font-size: 20px; line-height: 30px; }
}

@media (prefers-reduced-motion: reduce) {
  .product-catalogue-card__image :deep(img),
  .product-catalogue-card__shade,
  .product-catalogue-card__action,
  .product-catalogue-card__text strong,
  .product-catalogue-card__download,
  .product-care__filter,
  .product-care__media :deep(img),
  .product-care__media-arrow { transition: none; }
  .product-catalogue-card__link:hover .product-catalogue-card__image :deep(img),
  .product-catalogue-card__link:focus-visible .product-catalogue-card__image :deep(img) { transform: none; }
}

.product-care__header { grid-template-columns: 30% 66.6666%; align-items: start; gap: 0; }
.product-care__eyebrow { display: block; width: auto; align-self: stretch; }
.product-care__header h2 { position: static; min-width: 0; max-width: 732px; justify-self: start; margin: 64px 0 0; font-family: var(--font-display); font-size: 50px; font-weight: 400; line-height: 1.2; text-align: left; text-transform: none; transform: none; }
.product-care__header h2 span { color: #caa05c; }
.product-care__header h2 .product-care__chinese { display: inline-block; position: relative; top: -.06em; margin-right: 12px; font-family: var(--font-cjk-serif); font-size: 40px; font-weight: 600; vertical-align: baseline; }
@media (max-width: 1023px) { .product-care__header h2 { font-size: 42px; } .product-care__header h2 .product-care__chinese { font-size: 32px; } }
@media (max-width: 767px) { .product-care__header { grid-template-columns: 1fr; gap: 24px; } .product-care__header h2 { width: 100%; justify-self: center; margin-top: 20px; font-size: 30px; line-height: 35px; text-align: center; } }
@media (max-width: 767px) { .product-care__header h2 .product-care__chinese { display: block; margin: 0 0 8px; font-size: 28px; top: auto; } }
</style>
