<script setup lang="ts">
import { visibleSection } from '~/shared/cms/editorial-content.mjs'
import {systemCabinetSections} from '~/shared/cms/system-cabinet-sections.mjs'
const cmsCopy = await useCmsResource('view-pages-knowledge-design-systemcabinet', {"articleSections":undefined as any[]|undefined,"designStyleLinks":[{"label":"北歐風","to":"/design-inspiration?style=北歐風"},{"label":"現代風","to":"/design-inspiration?style=現代風"},{"label":"工業風","to":"/design-inspiration?style=工業風"}],"kitchenSeriesLinks":["鄉村","童樂","閤樂","臻美","潮派","君璽","大廚"],"copy":{"field1":"/knowledge","text2":"廚房裝修指南","text3":"廚房系統櫃材質重要嗎？4大重點告訴你！","text4":"廚房系統櫃材質有哪些？常見5大板材比較","text5":"塑合板、木芯板、密集板、美耐板與實木的基材、優缺點及用途比較","text6":"材質","text7":"手機與窄螢幕可左右滑動查看完整比較內容。","text8":"廚房系統櫃材質如何挑選？7步驟教你輕鬆選！","text9":"為了幫助你有條不紊地為自家廚房，選出最適合的系統櫃材質，以下用7大挑選步驟說明，讓你學會如何從預算到美學，從耐用度到環保安心選擇，一次搞定！","text10":" 色彩與紋理：根據家中風格（","text11":"等），挑選合適的木紋、石紋、亮面或霧面烤漆材質，營造統一氛圍。 ","text12":"門板造型：平面簡約、線條雕刻或格柵式鄉村風，各自展現不同氛圍，可依個人喜好與整體搭配做決定。","text13":" 門板顏色推薦：","field14":"/#kitchen-series","text15":"廚房系統櫃材質案例推薦","text16":"SAKURA KITCHEN","text17":"在廚房系統櫃材質的選擇上，始終堅持品質與安心兼具。從主打的MFC塑合板到頂級的FENIX奈米門板、自製的極晶門板，皆展現出對細節的高度重視。並搭配台灣櫻花自製封邊工藝與多道驗證測試，其耐用性與安全性更勝一籌。想了解更多廚房材質案例分享？那就快去看看","field18":"/catalogues/kitchenware-catalog","text19":"廚房系列型錄","text20":"吧！"},"cmsSettings":{"visible":true,"seoTitle":"","seoDescription":""}})
import { knowledgeRelatedArticles } from '~/shared/cms/knowledge-related.mjs'
import { knowledgeBreadcrumb } from '~/shared/cms/page-breadcrumbs.mjs'
const { copy: listCopy } = await useCmsResource('view-pages-knowledge-index', { copy: knowledgeBreadcrumb(), cmsSettings: { visible: true } })
const breadcrumbs = knowledgeBreadcrumb(listCopy)

import { systemCabinetCaseStudies as cmsSeed_systemCabinetCaseStudies, systemCabinetImportance as cmsSeed_systemCabinetImportance, systemCabinetMaterials as cmsSeed_systemCabinetMaterials, systemCabinetSelectionSteps as cmsSeed_systemCabinetSelectionSteps,  } from '~/data/kitchenSystemCabinet'
import { KITCHEN_GUIDE_ARTICLES as cmsSeed_KITCHEN_GUIDE_ARTICLES } from '~/data/kitchenGuides'
const { systemCabinetCaseStudies, systemCabinetImportance, systemCabinetMaterials, systemCabinetSelectionSteps } = await useCmsResource('data-kitchenSystemCabinet', { systemCabinetCaseStudies: cmsSeed_systemCabinetCaseStudies, systemCabinetImportance: cmsSeed_systemCabinetImportance, systemCabinetMaterials: cmsSeed_systemCabinetMaterials, systemCabinetSelectionSteps: cmsSeed_systemCabinetSelectionSteps })
const { KITCHEN_GUIDE_ARTICLES } = await useCmsResource('data-kitchenGuides', { KITCHEN_GUIDE_ARTICLES: cmsSeed_KITCHEN_GUIDE_ARTICLES })


const article = KITCHEN_GUIDE_ARTICLES.find(entry => entry.id === 'systemcabinet')!
const relatedGuideArticles = knowledgeRelatedArticles(KITCHEN_GUIDE_ARTICLES, article.id)

const articleSections = computed<any[]>(() => systemCabinetSections(cmsCopy).map((entry: any) =>
  entry.kind === 'content' ? { ...entry, content: visibleSection(entry.content) } : entry,
))

const designStyleLinks = cmsCopy.designStyleLinks

const kitchenSeriesLinks = cmsCopy.kitchenSeriesLinks

useSeoMeta({
  title: `${article.title}｜SAKURA 整體廚房`,
  description: article.excerpt,
  ogTitle: article.title,
  ogDescription: article.excerpt,
  ogImage: article.cover,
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
  <main class="knowledge-article-page">
    <section data-hero-photo="songzhu" class="knowledge-article-breadcrumb hero-includes-header" aria-label="廚房裝修指南麵包屑">
      <span class="knowledge-article-breadcrumb__overlay" aria-hidden="true" />
      <nav class="knowledge-article-breadcrumb__trail" id="knowledge-breadcrumb" aria-label="麵包屑" v-reveal="{ anim: 'opalMoveUp' }">
        <InternalSmartBreadcrumb preserve-hierarchy :fallback="[{ label: breadcrumbs.breadcrumbHome, to: '/' }, { label: breadcrumbs.breadcrumbList, to: '/knowledge' }]" v-slot="{ items, follow }">
          <template v-for="(item, index) in items" :key="index">
            <span v-if="index" aria-hidden="true">/</span>
            <NuxtLink v-if="item.to" :to="item.to" :aria-current="index === items.length - 1 ? 'page' : undefined" @click.capture="follow($event, item)">{{ item.label }}</NuxtLink>
            <span v-else aria-current="page">{{ item.label }}</span>
          </template>
        </InternalSmartBreadcrumb>
      </nav>
    </section>

    <article class="knowledge-article" aria-labelledby="system-cabinet-title">
      <header class="knowledge-article__header" v-reveal="{ anim: 'opalMoveUp' }">
        <div id="system-cabinet-return" class="knowledge-article__meta">
          <NuxtLink :to="cmsCopy.copy.field1">{{ cmsCopy.copy.text2 }}</NuxtLink>
          <time :datetime="article.publishedAt">{{ article.displayDate }}</time>
        </div>
        <h1 id="system-cabinet-title"><InternalHeadingText :text="article.title" /></h1>
      </header>

      <figure class="knowledge-article__cover" v-reveal="{ anim: 'opalScaleUp', delay: 100 }">
        <InternalGuideImage :src="article.cover" :alt="`${article.title}文章主圖`" eager />
      </figure>

      <div class="knowledge-article__content">
       <template v-for="entry in articleSections" :key="entry.id">
        <section v-if="entry.kind==='system-cabinet-importance'" id="system-cabinet-importance" class="knowledge-copy-block" v-reveal="{ anim: 'opalMoveUp' }">
          <h2><InternalHeadingText :text="cmsCopy.copy.text3" /></h2>
          <p>{{ article.excerpt }}</p>

          <div v-for="point in systemCabinetImportance" :key="point.title" class="knowledge-copy-block__point">
            <h3><InternalHeadingText :text="point.title" /></h3>
            <p v-for="paragraph in point.paragraphs" :key="paragraph">{{ paragraph }}</p>
          </div>
        </section>

        <section v-if="entry.kind==='system-cabinet-materials'" id="system-cabinet-materials" class="knowledge-copy-block" v-reveal="{ anim: 'opalMoveUp' }">
          <h2><InternalHeadingText :text="cmsCopy.copy.text4" /></h2>
          <div class="knowledge-material-table" tabindex="0" role="region" aria-label="常見五大廚房系統櫃板材比較表">
            <table>
              <caption>{{ cmsCopy.copy.text5 }}</caption>
              <thead>
                <tr>
                  <th scope="col">{{ cmsCopy.copy.text6 }}</th>
                  <th v-for="column in systemCabinetMaterials.columns" :key="column" scope="col">{{ column }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in systemCabinetMaterials.rows" :key="row.label">
                  <th scope="row">{{ row.label }}</th>
                  <td v-for="(value, valueIndex) in row.values" :key="`${row.label}-${valueIndex}`">{{ value }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="knowledge-material-table__hint">{{ cmsCopy.copy.text7 }}</p>
        </section>

        <section v-if="entry.kind==='system-cabinet-steps'" id="system-cabinet-steps" class="knowledge-copy-block" v-reveal="{ anim: 'opalMoveUp' }">
          <h2><InternalHeadingText :text="cmsCopy.copy.text8" /></h2>
          <p>{{ cmsCopy.copy.text9 }}</p>

          <div v-for="step in systemCabinetSelectionSteps" :key="step.title" class="knowledge-copy-block__point">
            <h3><InternalHeadingText :text="step.title" /></h3>
            <ul>
              <template v-if="step.title.startsWith('STEP6')">
                <li>{{ cmsCopy.copy.text10 }}<template v-for="(style, styleIndex) in designStyleLinks" :key="style.label"><NuxtLink :to="style.to"><strong>{{ style.label }}</strong></NuxtLink><span v-if="styleIndex < designStyleLinks.length - 1">、</span></template>{{ cmsCopy.copy.text11 }}</li>
                <li>{{ cmsCopy.copy.text12 }}</li>
                <li>{{ cmsCopy.copy.text13 }}<template v-for="(series, seriesIndex) in kitchenSeriesLinks" :key="series"><NuxtLink :to="cmsCopy.copy.field14"><strong>{{ series }}</strong></NuxtLink><span v-if="seriesIndex < kitchenSeriesLinks.length - 1">、</span></template>。
                </li>
              </template>
              <template v-else>
                <li v-for="bullet in step.bullets" :key="bullet">{{ bullet }}</li>
              </template>
            </ul>
          </div>
        </section>

        <section v-if="entry.kind==='system-cabinet-cases'" class="knowledge-copy-block knowledge-case-section" aria-labelledby="system-cabinet-cases" v-reveal="{ anim: 'opalMoveUp' }">
          <h2 id="system-cabinet-cases"><InternalHeadingText :text="cmsCopy.copy.text15" /></h2>

          <article v-for="(caseStudy, caseIndex) in systemCabinetCaseStudies" :key="caseStudy.title" class="knowledge-case">
            <h3>
              <a :href="caseStudy.url" target="_blank" rel="noopener noreferrer"><InternalHeadingText :text="caseStudy.title" /></a>
            </h3>
            <div class="knowledge-case__grid">
              <figure v-reveal="{ anim: 'opalScaleUp', delay: 100 }">
                <InternalGuideImage :src="caseStudy.image" :alt="caseStudy.imageAlt" />
              </figure>
              <div class="knowledge-case__copy">
                <p>{{ caseStudy.introduction }}</p>
                <ul>
                  <li v-for="highlight in caseStudy.highlights" :key="highlight">{{ highlight }}</li>
                </ul>
                <p>{{ caseStudy.conclusion }}</p>
              </div>
            </div>
            <span v-if="caseIndex < systemCabinetCaseStudies.length - 1" class="knowledge-case__divider" aria-hidden="true" />
          </article>
        </section>

        <section v-if="entry.kind==='system-cabinet-closing'" id="system-cabinet-closing" class="knowledge-copy-block knowledge-article__closing" v-reveal="{ anim: 'opalMoveUp' }">
          <p><strong>{{ cmsCopy.copy.text16 }}</strong>{{ cmsCopy.copy.text17 }}<NuxtLink :to="cmsCopy.copy.field18"><strong>{{ cmsCopy.copy.text19 }}</strong></NuxtLink>{{ cmsCopy.copy.text20 }}</p>
        </section>
        <section v-if="entry.kind==='content'&&entry.content" :id="'cms-system-section-'+entry.id" class="knowledge-copy-block knowledge-custom-section" v-reveal="{ anim: 'opalMoveUp' }">
         <h2 v-if="entry.content.heading"><InternalHeadingText :text="entry.content.heading" /></h2>
         <p v-for="(paragraph,index) in entry.content.paragraphs" :key="index">{{ paragraph }}</p>
         <InternalArticleTable v-if="entry.content.table" :table="entry.content.table" />
         <figure v-if="entry.content.image?.src"><InternalGuideImage :src="entry.content.image.src" :alt="entry.content.image.alt" /></figure>
         <div v-for="(point,index) in entry.content.points" :key="index" class="knowledge-copy-block__point">
          <h3 v-if="point.title?.trim()"><a v-if="point.url" :href="point.url" target="_blank" rel="noopener noreferrer"><InternalHeadingText :text="point.title" /></a><InternalHeadingText v-else :text="point.title" /></h3>
          <figure v-if="point.image?.src?.trim()"><InternalGuideImage :src="point.image.src" :alt="point.image.alt" /></figure>
          <p v-for="(paragraph,paragraphIndex) in point.paragraphs" :key="paragraphIndex">{{ paragraph }}</p>
         </div>
        </section>
       </template>
      </div>
    </article>

    <InternalKnowledgeRelatedCarousel :articles="relatedGuideArticles" variant="home07" />
  </main>
</template>
</template>

<style scoped src="~/assets/css/knowledge-article.css"></style>

<style scoped>
.knowledge-custom-section figure{margin:24px 0;overflow:hidden;border-radius:24px;}
.knowledge-custom-section :deep(img){display:block;width:100%;height:auto;}
.knowledge-copy-block ul {
  margin: 0;
  padding-left: 22px;
  list-style: disc;
}

.knowledge-copy-block li {
  margin-bottom: 9px;
  padding-left: 3px;
  color: #59585d;
  font-family: var(--font-cjk-sans);
  font-size: 15px;
  line-height: 25px;
}

.knowledge-copy-block li:last-child { margin-bottom: 0; }

.knowledge-copy-block li a {
  color: #caa05c;
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 4px;
  transition: color .3s ease;
}

.knowledge-copy-block li a:hover,
.knowledge-copy-block li a:focus-visible { color: #1c1c1d; }

.knowledge-material-table {
  width: 100%;
  overflow-x: auto;
  border: 1px solid #1c1c1d;
  background: #fff;
  overscroll-behavior-inline: contain;
  scrollbar-color: #caa05c #e3e3e8;
}

.knowledge-material-table:focus-visible {
  outline: 2px solid #caa05c;
  outline-offset: 4px;
}

.knowledge-material-table table {
  width: 100%;
  min-width: 900px;
  border-collapse: collapse;
  table-layout: auto;
  overflow-wrap: anywhere;
}

.knowledge-material-table caption {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

.knowledge-material-table th,
.knowledge-material-table td {
  min-width: 5em;
  padding: 16px 13px;
  border-right: 1px solid #1c1c1d;
  border-bottom: 1px solid #1c1c1d;
  color: #1c1c1d;
  font-size: 14px;
  line-height: 21px;
  text-align: center;
  vertical-align: middle;
}

.knowledge-material-table tr > :last-child { border-right: 0; }
.knowledge-material-table tbody tr:last-child > * { border-bottom: 0; }

.knowledge-material-table thead th {
  color: #1c1c1d;
  background: #f2dc62;
  font-weight: 700;
}

.knowledge-material-table tbody th {
  background: #fafafa;
  font-weight: 700;
}

.knowledge-material-table__hint {
  display: none;
  margin-top: 10px !important;
  color: #9f9fa4 !important;
  font-size: 13px !important;
}

.knowledge-case { margin-top: 52px; }
.knowledge-case:first-of-type { margin-top: 0; }

.knowledge-case h3 { margin-bottom: 24px; }

.knowledge-case__grid {
  display: grid;
  align-items: start;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 30px;
}

.knowledge-case h3 a {
  color: inherit;
  text-decoration: underline;
  text-decoration-color: #caa05c;
  text-underline-offset: 5px;
  transition: color .3s ease;
}

.knowledge-case h3 a:hover,
.knowledge-case h3 a:focus-visible { color: #caa05c; }

.knowledge-case figure {
  margin: 0;
  overflow: hidden;
  border-radius: 24px;
  background: #e3e3e8;
}

.knowledge-case figure :deep(.guide-image),
.knowledge-case figure :deep(.guide-image img) {
  display: block;
  width: 100%;
  height: auto;
}

.knowledge-case figure :deep(.guide-image img) { object-fit: contain; }

.knowledge-case__copy > p:first-child { margin-top: -5px; }
.knowledge-case__copy > p:last-child { margin-bottom: 0; }
.knowledge-case__copy ul { margin-bottom: 20px; }

.knowledge-case__divider {
  display: block;
  width: 100%;
  height: 1px;
  margin-top: 50px;
  background: #e3e3e8;
}

.knowledge-article__closing strong { color: #1c1c1d; }

.knowledge-article__closing a {
  color: #1c1c1d;
  font-weight: 600;
  text-decoration: underline;
  text-decoration-color: #caa05c;
  text-underline-offset: 4px;
}

@media (max-width: 767px) {
  .knowledge-material-table__hint { display: block; }
  .knowledge-case { margin-top: 42px; }
  .knowledge-case__grid { grid-template-columns: 1fr; gap: 24px; }
  .knowledge-case__copy > p:first-child { margin-top: 0; }
  .knowledge-case figure { border-radius: 18px; }
}

@media (prefers-reduced-motion: reduce) {
  .knowledge-copy-block li a,
  .knowledge-case h3 a { transition: none; }
}
</style>
