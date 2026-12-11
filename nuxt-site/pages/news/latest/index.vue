<script setup lang="ts">
const cmsCopy = await useCmsResource('view-pages-news-latest-index', {"copy":{"text1":"NEWS","text2":"最新消息文章列表"},"cmsSettings":{"visible":true,"seoTitle":"","seoDescription":""}})

import { newsArticles as cmsSeed_newsArticles } from '~/data/news'
import { latestNewsBreadcrumb } from '~/shared/cms/page-breadcrumbs.mjs'
const { newsArticles } = await useCmsResource('data-news', { newsArticles: cmsSeed_newsArticles })
const breadcrumb = computed(() => latestNewsBreadcrumb(cmsCopy.copy))

const latestArticles = computed(() => newsArticles.filter(article => article.category === 'latest'))
const { currentPage, totalPages, paginatedItems: paginatedArticles } = useListPagination(latestArticles)

useSeoMeta({
  title: '最新消息｜SAKURA 整體廚房',
  description: '瀏覽 SAKURA 整體廚房品牌館、加盟說明會與品牌最新動態。',
  ogTitle: '最新消息｜SAKURA 整體廚房',
  ogDescription: 'SAKURA 整體廚房最新消息列表。',
  ogImage: () => latestArticles.value[0]?.cover,
})
useHead(() => ({ ...(cmsCopy.cmsSettings.seoTitle ? {title:cmsCopy.cmsSettings.seoTitle}:{}), meta: cmsCopy.cmsSettings.seoDescription ? [{name:'description',content:cmsCopy.cmsSettings.seoDescription}] : [] }))
</script>

<template>
  <template v-if="cmsCopy.cmsSettings.visible">
  <main class="antra-latest-page">
    <section data-hero-photo="songzhu" class="antra-latest-breadcrumb hero-includes-header" aria-labelledby="latest-page-title">
      <div class="antra-latest-breadcrumb__overlay" aria-hidden="true" />
      <div class="antra-latest-breadcrumb__inner" v-reveal="{ anim: 'opalMoveUp' }">
        <h1 id="latest-page-title">{{ cmsCopy.copy.text1 }}</h1>
        <nav id="latest-breadcrumb" aria-label="麵包屑" class="antra-latest-breadcrumb__trail">
          <InternalSmartBreadcrumb :fallback="[{ label: breadcrumb.breadcrumbHome, to: '/' }, { label: breadcrumb.breadcrumbParent, to: '/news' }, { label: breadcrumb.breadcrumbList }]" v-slot="{ items, follow }">
            <template v-for="(item, index) in items" :key="index">
              <span v-if="index" aria-hidden="true">/</span>
              <NuxtLink v-if="item.to" :to="item.to" :aria-current="index === items.length - 1 ? 'page' : undefined" @click.capture="follow($event, item)">{{ item.label }}</NuxtLink>
              <span v-else aria-current="page">{{ item.label }}</span>
            </template>
          </InternalSmartBreadcrumb>
        </nav>
      </div>
    </section>

    <section aria-labelledby="latest-list-title" class="antra-latest-index">
      <div class="antra-latest-index__rail">
        <h2 id="latest-list-title" class="sr-only">{{ cmsCopy.copy.text2 }}</h2>
        <InternalNewsCategoryNav active="latest" />
        <div :key="currentPage" class="antra-latest-grid">
          <article
            v-for="(article, index) in paginatedArticles"
            :key="article.id"
            v-reveal="{ anim: 'opalMoveUp', delay: index * 100 }"
            class="antra-latest-post"
          >
            <NuxtLink :to="article.legacyPath" class="antra-latest-post__link">
              <div class="antra-latest-post__thumbnail">
                <InternalNewsImage
                  :src="article.cover"
                  :alt="`${article.title}文章封面`"
                  :eager="index === 0"
                  class="antra-latest-post__image"
                />
                <span class="antra-latest-post__category">{{ article.categoryLabel }}</span>
              </div>

              <div class="antra-latest-post__content">
                <div class="antra-latest-post__meta">
                  <time :datetime="article.publishedAt">{{ article.displayDate }}</time>
                </div>
                <h2><InternalHeadingText :text="article.title" /></h2>
                <p>{{ article.excerpt }}</p>
              </div>
            </NuxtLink>
          </article>
        </div>
        <InternalListPagination :current-page="currentPage" :total-pages="totalPages" label="最新消息分頁" />
      </div>
    </section>
  </main>
</template>
</template>

<style scoped>
.antra-latest-breadcrumb {
  position: relative;
  isolation: isolate;
  min-height: 360px;
  overflow: hidden;
  color: #fff;
  background: var(--cms-image-asset_7692def0, url('/section-3/store-songzhu.jpg')) center 48% / cover no-repeat fixed;
}

.antra-latest-breadcrumb__overlay {
  position: absolute;
  inset: 0;
  z-index: -1;
  background: #100801;
  opacity: .64;
}

.antra-latest-breadcrumb__inner {
  width: min(1410px, calc(100% - 60px));
  margin-inline: auto;
  padding: 138px 0 97px;
  text-align: center;
}

.antra-latest-breadcrumb h1 {
  margin: 0 0 35px;
  color: #fff;
  font-family: var(--font-display);
  font-size: 60px;
  font-weight: 400;
  line-height: 64px;
}

.antra-latest-breadcrumb__trail {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 10px;
  font-family: var(--font-cjk-sans);
  font-size: 15px;
  font-weight: 400;
  line-height: 20px;
  text-transform: uppercase;
}

.antra-latest-breadcrumb__trail a {
  color: #fff;
  transition: color .3s ease;
}

.antra-latest-breadcrumb__trail a:hover { color: #caa05c; }

.antra-latest-index {
  overflow: hidden;
  padding: 130px 30px 130px;
  background: #fafafa;
}

.antra-latest-index__rail {
  width: min(1410px, 100%);
  margin-inline: auto;
}

.antra-latest-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  column-gap: 30px;
  row-gap: 50px;
}

.antra-latest-post { min-width: 0; }

.antra-latest-post__link {
  display: block;
  color: inherit;
}

.antra-latest-post__link:focus-visible {
  outline: 2px solid #caa05c;
  outline-offset: 6px;
  border-radius: 24px;
}

.antra-latest-post__thumbnail {
  position: relative;
  display: flex;
  margin-bottom: 19px;
  overflow: hidden;
  border-radius: 24px;
}

.antra-latest-post__image {
  width: 100%;
  aspect-ratio: 1.40625;
}

.antra-latest-post:hover :deep(.antra-latest-post__image img) {
  transform: scale(1.1);
}

.antra-latest-post__category {
  position: absolute;
  top: 20px;
  left: 20px;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  min-height: 30px;
  padding: 8px 15px;
  border-radius: 100px;
  color: #fff;
  background: #caa05c;
  font-family: var(--font-cjk-sans);
  font-size: 14px;
  line-height: 14px;
}

.antra-latest-post__content { width: 90%; }

.antra-latest-post__meta {
  display: flex;
  align-items: center;
  margin-bottom: 3px;
}

.antra-latest-post__meta time {
  position: relative;
  padding-right: 13px;
  color: #9f9fa4;
  font-family: var(--font-cjk-sans);
  font-size: 14px;
  font-weight: 500;
  line-height: 24px;
  text-transform: uppercase;
}

.antra-latest-post__meta time::after {
  position: absolute;
  top: 50%;
  right: 0;
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: #caa05c;
  content: "";
  transform: translateY(-50%);
}

.antra-latest-post h2 {
  display: -webkit-box;
  margin: 0 0 19px;
  overflow: hidden;
  color: #1c1c1d;
  font-family: var(--font-cjk-serif);
  font-size: 20px;
  font-weight: 600;
  line-height: 30px;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.antra-latest-post p {
  display: -webkit-box;
  margin: 0;
  overflow: hidden;
  color: #59585d;
  font-family: var(--font-cjk-sans);
  font-size: 15px;
  line-height: 22px;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

@media (max-width: 1024px) {
  .antra-latest-breadcrumb {
    min-height: 285px;
    background-attachment: scroll;
  }

  .antra-latest-breadcrumb__inner { padding-block: 80px; }
  .antra-latest-index { padding-block: 100px 80px; }
  .antra-latest-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .antra-latest-post__content { width: 100%; }
}

@media (max-width: 767px) {
  .antra-latest-breadcrumb { min-height: 204px; }

  .antra-latest-breadcrumb__inner {
    width: calc(100% - 30px);
    padding: 80px 0 60px;
  }

  .antra-latest-breadcrumb h1 {
    margin-bottom: 15px;
    font-size: 30px;
    line-height: 35px;
  }

  .antra-latest-index { padding: 80px 15px 60px; }
  .antra-latest-grid { grid-template-columns: minmax(0, 1fr); }

}

@media (prefers-reduced-motion: reduce) {
  .antra-latest-breadcrumb { background-attachment: scroll; }
  .antra-latest-post:hover :deep(.antra-latest-post__image img) { transform: none; }
}
</style>
