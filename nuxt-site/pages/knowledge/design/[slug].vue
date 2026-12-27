<script setup lang="ts">
import { visibleSections } from '~/shared/cms/editorial-content.mjs'
const cmsCopy = await useCmsResource('view-pages-knowledge-design-slug-', {"copy":{"field1":"/knowledge","text2":"廚房裝修指南"},"cmsSettings":{"visible":true,"seoTitle":"","seoDescription":""}})
import { knowledgeRelatedArticles } from '~/shared/cms/knowledge-related.mjs'
import { knowledgeBreadcrumb } from '~/shared/cms/page-breadcrumbs.mjs'
const { copy: listCopy } = await useCmsResource('view-pages-knowledge-index', { copy: knowledgeBreadcrumb(), cmsSettings: { visible: true } })
const breadcrumbs = knowledgeBreadcrumb(listCopy)

import { KITCHEN_GUIDE_DETAILS as cmsSeed_KITCHEN_GUIDE_DETAILS } from '~/data/kitchenGuideDetails'
import { KITCHEN_GUIDE_ARTICLES as cmsSeed_KITCHEN_GUIDE_ARTICLES } from '~/data/kitchenGuides'
const { KITCHEN_GUIDE_DETAILS } = await useCmsResource('data-kitchenGuideDetails', { KITCHEN_GUIDE_DETAILS: cmsSeed_KITCHEN_GUIDE_DETAILS })
const { KITCHEN_GUIDE_ARTICLES } = await useCmsResource('data-kitchenGuides', { KITCHEN_GUIDE_ARTICLES: cmsSeed_KITCHEN_GUIDE_ARTICLES })


const route = useRoute()
const slug = String(route.params.slug)
const detail = KITCHEN_GUIDE_DETAILS.find(entry => entry.slug === slug)
const article = detail ? KITCHEN_GUIDE_ARTICLES.find(entry => entry.id === detail.articleId) : undefined
const isKitchenOutletArticle = slug === 'kitchen-outlet-planning'
const isKitchenIslandArticle = slug === 'knowledge31'

if (!detail || !article) {
  throw createError({ statusCode: 404, message: `廚房裝修指南「${slug}」不存在或尚未公開。` })
}

const sections = visibleSections(detail.sections)
const relatedGuideArticles = knowledgeRelatedArticles(KITCHEN_GUIDE_ARTICLES, article.id)

useSeoMeta({
  title: `${article.title}｜SAKURA 整體廚房`,
  description: article.excerpt,
  ogTitle: article.title,
  ogDescription: article.excerpt,
  ogImage: detail.cover?.src?.trim() || article.cover,
  ogType: 'article',
  articlePublishedTime: article.publishedAt,
})

useHead({
  link: [{ rel: 'canonical', href: article.legacyUrl }],
})
useHead(() => ({ ...(cmsCopy.cmsSettings.seoTitle ? {title:cmsCopy.cmsSettings.seoTitle}:{}), meta: cmsCopy.cmsSettings.seoDescription ? [{name:'description',content:cmsCopy.cmsSettings.seoDescription}] : [] }))
</script>

<template>
  <template v-if="cmsCopy.cmsSettings.visible">
  <main
    class="knowledge-detail-page"
    :class="{
      'knowledge-detail-page--kitchen-outlet': isKitchenOutletArticle,
      'knowledge-detail-page--kitchen-island': isKitchenIslandArticle,
    }"
  >
    <section data-hero-photo="songzhu" class="knowledge-detail-breadcrumb hero-includes-header" aria-label="廚房裝修指南麵包屑">
      <span class="knowledge-detail-breadcrumb__overlay" aria-hidden="true" />
      <nav class="knowledge-detail-breadcrumb__trail" id="knowledge-breadcrumb" aria-label="麵包屑" v-reveal="{ anim: 'opalMoveUp' }">
        <InternalSmartBreadcrumb preserve-hierarchy :fallback="[{ label: breadcrumbs.breadcrumbHome, to: '/' }, { label: breadcrumbs.breadcrumbList, to: '/knowledge' }]" v-slot="{ items, follow }">
          <template v-for="(item, index) in items" :key="index">
            <span v-if="index" aria-hidden="true">/</span>
            <NuxtLink v-if="item.to" :to="item.to" :aria-current="index === items.length - 1 ? 'page' : undefined" @click.capture="follow($event, item)">{{ item.label }}</NuxtLink>
            <span v-else aria-current="page">{{ item.label }}</span>
          </template>
        </InternalSmartBreadcrumb>
      </nav>
    </section>

    <article class="knowledge-detail" :aria-labelledby="`knowledge-detail-title-${article.id}`">
      <header class="knowledge-detail__header" v-reveal="{ anim: 'opalMoveUp' }">
        <div class="knowledge-detail__meta">
          <NuxtLink id="knowledge-return-link" :to="cmsCopy.copy.field1">{{ cmsCopy.copy.text2 }}</NuxtLink>
          <time :datetime="article.publishedAt">{{ article.displayDate }}</time>
        </div>
        <h1 :id="`knowledge-detail-title-${article.id}`"><InternalHeadingText :text="article.title" /></h1>
      </header>

      <figure v-if="detail.cover?.src?.trim()" class="knowledge-detail__cover" v-reveal="{ anim: 'opalScaleUp', delay: 100 }">
        <InternalGuideImage :src="detail.cover.src" :alt="detail.cover.alt" eager />
      </figure>

      <div class="knowledge-detail__content">
        <section
          v-for="{ section, index: sectionIndex } in sections"
          :id="'cms-article-section-'+(sectionIndex+1)"
          :key="sectionIndex"
          class="knowledge-detail-section"
          :class="{
            'knowledge-detail-section--cases': isKitchenOutletArticle && section.heading === '廚房插座設計案例介紹',
          }"
          v-reveal="{ anim: 'opalMoveUp' }"
        >
          <h2 v-if="section.heading"><InternalHeadingText :text="section.heading" /></h2>
          <p v-for="(paragraph, index) in section.paragraphs" :key="index">{{ paragraph }}</p>
          <InternalArticleTable v-if="section.table" :table="section.table" />

          <figure v-if="section.image?.src?.trim()" class="knowledge-detail-section__media" v-reveal="{ anim: 'opalScaleUp', delay: 100 }">
            <InternalGuideImage :src="section.image.src" :alt="section.image.alt" />
          </figure>

          <div v-for="(point, pointIndex) in section.points" :key="pointIndex" class="knowledge-detail-point">
            <h3 v-if="point.title?.trim()">
              <a v-if="point.url" :href="point.url" target="_blank" rel="noopener noreferrer"><InternalHeadingText :text="point.title" /></a>
              <template v-else><InternalHeadingText :text="point.title" /></template>
            </h3>
            <div class="knowledge-detail-point__body">
              <figure v-if="point.image?.src?.trim()" class="knowledge-detail-point__media" v-reveal="{ anim: 'opalScaleUp', delay: 100 }">
                <InternalGuideImage :src="point.image.src" :alt="point.image.alt" />
              </figure>
              <div class="knowledge-detail-point__copy">
                <p v-for="(paragraph, index) in point.paragraphs" :key="index">{{ paragraph }}</p>
              </div>
            </div>
          </div>
        </section>

        <section v-if="detail.video" class="knowledge-detail-video" aria-labelledby="knowledge-detail-video-title" v-reveal="{ anim: 'opalScaleUp' }">
          <h2 id="knowledge-detail-video-title" class="sr-only">{{ detail.video.title }}</h2>
          <InternalKnowledgeVideoPlayer
            :video-id="detail.video.id"
            :cover="detail.video.cover"
            :title="detail.video.title"
          />
        </section>

        <section v-if="detail.closing?.trim() || detail.links?.length" id="knowledge-closing-links" class="knowledge-detail-section knowledge-detail-closing" v-reveal="{ anim: 'opalMoveUp' }">
          <p v-if="detail.closing?.trim()">{{ detail.closing }}</p>
          <div v-if="detail.links?.length" class="knowledge-detail-links">
            <a v-for="link in detail.links" :key="link.url" :href="link.url" target="_blank" rel="noopener noreferrer">
              {{ link.label }}
            </a>
          </div>
        </section>

      </div>
    </article>

    <InternalKnowledgeRelatedCarousel :articles="relatedGuideArticles" variant="home07" />
  </main>
</template>
</template>

<style scoped src="~/assets/css/knowledge-article.css"></style>

<style scoped>
.knowledge-detail-section__media :deep(.guide-image),
.knowledge-detail-section__media :deep(.guide-image img),
.knowledge-detail-point__media :deep(.guide-image),
.knowledge-detail-point__media :deep(.guide-image img) {
  display: block;
  width: 100%;
  height: auto;
}

.knowledge-detail-section__media :deep(.guide-image img),
.knowledge-detail-point__media :deep(.guide-image img) { object-fit: contain; }

.knowledge-detail-section h3 a {
  color: inherit;
  text-decoration: underline;
  text-decoration-color: #caa05c;
  text-underline-offset: 5px;
  transition: color .3s ease;
}

.knowledge-detail-section h3 a:hover,
.knowledge-detail-section h3 a:focus-visible { color: #caa05c; }

.knowledge-detail-section__media,
.knowledge-detail-point__media {
  margin: 30px 0;
  overflow: hidden;
  border-radius: 24px;
  background: #e3e3e8;
}

.knowledge-detail-point__body { display: contents; }

.knowledge-detail-section--cases .knowledge-detail-point {
  margin-top: 52px;
  padding-bottom: 50px;
  border-bottom: 1px solid #e3e3e8;
}

.knowledge-detail-section--cases .knowledge-detail-point:first-of-type { margin-top: 0; }
.knowledge-detail-section--cases .knowledge-detail-point:last-child { padding-bottom: 0; border-bottom: 0; }
.knowledge-detail-section--cases .knowledge-detail-point h3 { margin: 0 0 24px; }

.knowledge-detail-section--cases .knowledge-detail-point__body {
  display: grid;
  align-items: start;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 30px;
}

.knowledge-detail-section--cases .knowledge-detail-point__media { margin: 0; }
.knowledge-detail-section--cases .knowledge-detail-point__copy:only-child { grid-column: 1 / -1; }
.knowledge-detail-section--cases .knowledge-detail-point__copy > p:first-child { margin-top: -5px; }
.knowledge-detail-section--cases .knowledge-detail-point__copy > p:last-child { margin-bottom: 0; }

.knowledge-detail-video {
  margin: 6px 0 54px;
}

.knowledge-detail-links {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  margin-top: 25px;
}

.knowledge-detail-links a {
  color: #1c1c1d;
  font-size: 15px;
  line-height: 25px;
  text-decoration: underline;
  text-decoration-color: #caa05c;
  text-underline-offset: 4px;
  transition: color .3s ease;
}

.knowledge-detail-links a:hover,
.knowledge-detail-links a:focus-visible { color: #caa05c; }

.knowledge-detail-page--kitchen-island .knowledge-detail-links a {
  font-weight: 700;
}

@media (max-width: 767px) {
  .knowledge-detail-section__media,
  .knowledge-detail-point__media { border-radius: 18px; }
  .knowledge-detail-section--cases .knowledge-detail-point { margin-top: 42px; padding-bottom: 42px; }
  .knowledge-detail-section--cases .knowledge-detail-point__body { grid-template-columns: 1fr; gap: 24px; }
  .knowledge-detail-section--cases .knowledge-detail-point__copy > p:first-child { margin-top: 0; }
}

@media (prefers-reduced-motion: reduce) {
  .knowledge-detail-section h3 a,
  .knowledge-detail-links a { transition: none; }
}
</style>
