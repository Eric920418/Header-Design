<script setup lang="ts">
const cmsCopy = await useCmsResource('view-pages-gallery-index', {"copy":{"text1":"Stores","text2":"依地區篩選案例門市","text3":"區域","text4":"全部","text5":"縣市","text6":" 間案例門市","text7":"此區域尚無案例資料","text8":"目前沒有符合條件的正式案例，請選擇其他區域或縣市。","text9":"查看全部案例"},"cmsSettings":{"visible":true,"seoTitle":"","seoDescription":""}})

import { storeBreadcrumb } from '~/shared/cms/page-breadcrumbs.mjs'
const breadcrumb=computed(()=>storeBreadcrumb(cmsCopy.copy))

import { MapPin } from 'lucide-vue-next'
import type { StoreCaseSummary } from '~/types/content'
import { regionCities as cmsSeed_regionCities, storeCaseSummaries as cmsSeed_storeCaseSummaries } from '~/data/storeCases'
const { regionCities, storeCaseSummaries } = await useCmsResource('data-storeCases', { regionCities: cmsSeed_regionCities, storeCaseSummaries: cmsSeed_storeCaseSummaries })


const route = useRoute()
const router = useRouter()
const regions = Object.keys(regionCities)

const queryString = (value: unknown) => typeof value === 'string' ? value : ''

const selectedRegion = computed(() => {
  const value = queryString(route.query.region)
  return regions.includes(value) ? value : ''
})

// 門市案例可能使用「台北市」，縣市選單則使用「臺北市」。
const cityKey = (city: string) => city.trim().replace(/^台/, '臺')
const storeLabel = (item: StoreCaseSummary) => {
  const name = item.storeName.trim().replace(/^櫻花整體廚房\s*/, '')
  return [cityKey(item.city), name].filter(Boolean).join('・')
}

const availableCities = computed(() => selectedRegion.value ? regionCities[selectedRegion.value] ?? [] : [])
const selectedCity = computed(() => {
  const value = queryString(route.query.city)
  return availableCities.value.find(city => cityKey(city) === cityKey(value)) ?? ''
})

const previewFocus = useCmsFocus('stores')
const areaCases = computed(() => previewFocus.value === 'empty' ? [] : storeCaseSummaries.filter(item =>
  (!selectedRegion.value || item.region === selectedRegion.value)
  && (!selectedCity.value || cityKey(item.city) === cityKey(selectedCity.value)),
))
const availableStores = computed(() => [...new Set(areaCases.value.map(storeLabel))])
const selectedStore = computed(() => {
  const value = queryString(route.query.store)
  return availableStores.value.includes(value) ? value : ''
})
const filteredCases = computed(() => selectedStore.value
  ? areaCases.value.filter(item => storeLabel(item) === selectedStore.value)
  : areaCases.value)
const { currentPage, totalPages, paginatedItems: paginatedCases } = useListPagination(filteredCases)

const updateFilters = async (region = '', city = '', store = '') => {
  const query = { ...route.query }
  delete query.region
  delete query.city
  delete query.store
  delete query.page
  if (region) query.region = region
  if (city) query.city = city
  if (store) query.store = store
  await router.push({ query })
}

const selectRegion = (region: string) => updateFilters(region)
const selectCity = (city: string) => updateFilters(selectedRegion.value, city)
const selectStore = (event: Event) => updateFilters(selectedRegion.value, selectedCity.value, (event.target as HTMLSelectElement).value)

useSeoMeta({
  title: '案例門市｜SAKURA 整體廚房',
  description: '依區域與縣市探索 SAKURA 整體廚房安康店、承德店與松竹店案例。',
  ogTitle: '案例門市｜SAKURA 整體廚房',
  ogDescription: '安康店、承德店與松竹店的真實整體廚房案例。',
})
useHead(() => ({ ...(cmsCopy.cmsSettings.seoTitle ? {title:cmsCopy.cmsSettings.seoTitle}:{}), meta: cmsCopy.cmsSettings.seoDescription ? [{name:'description',content:cmsCopy.cmsSettings.seoDescription}] : [] }))
</script>

<template>
  <template v-if="cmsCopy.cmsSettings.visible">
  <main>
    <section data-hero-photo="songzhu" class="antra-gallery-breadcrumb hero-includes-header" aria-labelledby="gallery-page-title">
      <div class="antra-gallery-breadcrumb__overlay" aria-hidden="true" />
      <div class="antra-gallery-breadcrumb__inner" v-reveal="{ anim: 'opalMoveUp' }">
        <h1 id="gallery-page-title">{{ cmsCopy.copy.text1 }}</h1>
        <nav id="gallery-breadcrumb" aria-label="麵包屑" class="antra-gallery-breadcrumb__trail">
          <InternalSmartBreadcrumb :fallback="[{ label: breadcrumb.breadcrumbHome, to: '/' }, { label: breadcrumb.breadcrumbList }]" v-slot="{ items, follow }">
            <template v-for="(item, index) in items" :key="index">
              <span v-if="index" aria-hidden="true">/</span>
              <NuxtLink v-if="item.to" :to="item.to" :aria-current="index === items.length - 1 ? 'page' : undefined" @click.capture="follow($event, item)">{{ item.label }}</NuxtLink>
              <span v-else aria-current="page">{{ item.label }}</span>
            </template>
          </InternalSmartBreadcrumb>
        </nav>
      </div>
    </section>

    <section aria-labelledby="gallery-filter-title" class="antra-store-gallery">
      <div class="antra-store-gallery__rail internal-rail-safe">
        <h2 id="gallery-filter-title" class="sr-only">{{ cmsCopy.copy.text2 }}</h2>

        <div class="antra-store-filter" aria-label="案例門市篩選" v-reveal="{ anim: 'opalMoveUp' }">
          <div class="antra-store-filter__row">
            <span class="antra-store-filter__label">{{ cmsCopy.copy.text3 }}</span>
            <div class="antra-store-filter__options" role="group" aria-label="選擇區域">
              <button type="button" :aria-pressed="selectedRegion === ''" :class="{ 'is-active': selectedRegion === '' }" @click="selectRegion('')">{{ cmsCopy.copy.text4 }}</button>
              <button v-for="region in regions" :key="region" type="button" :aria-pressed="selectedRegion === region" :class="{ 'is-active': selectedRegion === region }" @click="selectRegion(region)">{{ region }}</button>
            </div>
          </div>

          <div v-if="selectedRegion" class="antra-store-filter__row antra-store-filter__row--cities">
            <span class="antra-store-filter__label">{{ cmsCopy.copy.text5 }}</span>
            <div class="antra-store-filter__options" role="group" :aria-label="`${selectedRegion}縣市`">
              <button v-for="city in availableCities" :key="city" type="button" :aria-pressed="selectedCity === city" :class="{ 'is-active': selectedCity === city }" @click="selectCity(city)">{{ city }}</button>
            </div>
          </div>

          <div v-if="availableStores.length" class="antra-store-filter__row">
            <label for="gallery-store" class="antra-store-filter__label">門市</label>
            <select id="gallery-store" :value="selectedStore" @change="selectStore">
              <option value="">全部門市</option>
              <option v-for="store in availableStores" :key="store" :value="store">{{ store }}</option>
            </select>
          </div>
        </div>

        <div aria-live="polite" class="antra-store-gallery__result-count" v-reveal="{ anim: 'opalMoveUp', delay: 80 }">
          {{ selectedStore ? 1 : availableStores.length }}{{ cmsCopy.copy.text6 }}，共 {{ filteredCases.length }} 筆案例
        </div>

        <div
          v-if="filteredCases.length"
          :key="`grid-${selectedRegion}-${selectedCity}-${selectedStore}-${currentPage}`"
          class="antra-store-grid"
          v-reveal="{ anim: 'opalMoveUp', delay: 100 }"
        >
          <InternalStoreCard v-for="item in paginatedCases" :key="item.slug" :item="item" />
        </div>

        <div
          v-else
          :key="`empty-${selectedRegion}-${selectedCity}`"
          class="antra-store-empty"
          role="status"
          v-reveal="{ anim: 'opalMoveUp', delay: 100 }"
        >
          <MapPin aria-hidden="true" />
          <div>
            <h2><InternalHeadingText :text="cmsCopy.copy.text7" /></h2>
            <p>{{ cmsCopy.copy.text8 }}</p>
          </div>
          <button type="button" @click="updateFilters()">{{ cmsCopy.copy.text9 }}</button>
        </div>
        <InternalListPagination :current-page="currentPage" :total-pages="totalPages" label="案例門市分頁" />
      </div>
    </section>
  </main>
</template>
</template>

<style scoped>
.antra-gallery-breadcrumb {
  position: relative;
  isolation: isolate;
  min-height: 360px;
  overflow: hidden;
  background: var(--cms-image-asset_7692def0, url('/section-3/store-songzhu.jpg')) center 45% / cover no-repeat fixed;
  color: #fff;
}

.antra-gallery-breadcrumb__overlay {
  position: absolute;
  inset: 0;
  z-index: -1;
  background: #100801;
  opacity: .64;
}

.antra-gallery-breadcrumb__inner {
  width: min(1410px, calc(100% - 60px));
  margin-inline: auto;
  padding: 138px 0 97px;
  text-align: center;
}

.antra-gallery-breadcrumb h1 {
  margin: 0 0 35px;
  color: #fff;
  font-family: var(--font-display);
  font-size: 80px;
  font-weight: 400;
  line-height: .9523809524;
}

.antra-gallery-breadcrumb__trail {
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

.antra-gallery-breadcrumb__trail a {
  color: #fff;
  transition: color .3s ease;
}

.antra-gallery-breadcrumb__trail a:hover { color: #caa05c; }

.antra-store-gallery {
  overflow: hidden;
  padding: 100px 30px 130px;
  background: #fafafa;
}

.antra-store-gallery__rail {
  width: min(1410px, 100%);
  margin-inline: auto;
}

.antra-store-filter {
  border-top: 1px solid #e3e3e8;
  border-bottom: 1px solid #e3e3e8;
}

.antra-store-filter__row {
  display: grid;
  grid-template-columns: 112px minmax(0, 1fr);
  min-height: 74px;
  align-items: center;
}

.antra-store-filter__row + .antra-store-filter__row { border-top: 1px solid #e3e3e8; }

.antra-store-filter select {
  box-sizing: border-box;
  width: min(100%, 320px);
  min-width: 0;
  min-height: 44px;
  padding: 7px 18px;
  border: 1px solid #d0d0d5;
  border-radius: 24px;
  background-color: #fff;
  color: #59585d;
  font-family: var(--font-cjk-sans);
  font-size: 16px;
  cursor: pointer;
}

.antra-store-filter select:focus-visible {
  outline: 2px solid #986d2a;
  outline-offset: 2px;
}

.antra-store-filter__label {
  color: #59585d;
  font-family: var(--font-cjk-sans);
  font-size: 16px;
  line-height: 24px;
}

.antra-store-filter__options {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 25px;
  padding-block: 14px;
}

.antra-store-filter button {
  position: relative;
  box-sizing: border-box;
  min-height: 40px;
  padding: 7px 26px;
  border: 1px solid #d0d0d5;
  border-radius: 24px;
  color: #59585d;
  background: transparent;
  font-family: var(--font-cjk-sans);
  font-size: 16px;
  font-weight: 500;
  line-height: 26px;
  white-space: nowrap;
  cursor: pointer;
  transition: color .3s ease, border-color .3s ease, background-color .3s ease;
}

.antra-store-filter__row:first-child button { min-width: 104px; }
.antra-store-filter__row--cities button { min-width: 110px; }

@media (min-width: 1025px) {
  .antra-store-filter__options { display: grid; grid-template-columns: repeat(7, 110px); }
  .antra-store-filter button { justify-self: start; }
}

.antra-store-filter button:hover {
  border-color: rgba(202, 160, 92, .45);
  color: #1c1c1d;
}

.antra-store-filter button.is-active {
  border-color: #caa05c;
  color: #fff;
  background: #caa05c;
}

.antra-store-gallery__result-count {
  margin-top: 36px;
  color: #59585d;
  font-family: var(--font-cjk-sans);
  font-size: 16px;
  line-height: 24px;
}

.antra-store-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 30px;
  margin-top: 30px;
}

.antra-store-empty {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 22px;
  align-items: center;
  min-height: 180px;
  margin-top: 30px;
  padding: 36px 0;
  border-top: 1px solid #e3e3e8;
  border-bottom: 1px solid #e3e3e8;
}

.antra-store-empty > svg {
  width: 38px;
  height: 38px;
  color: #caa05c;
}

.antra-store-empty h2 {
  margin: 0;
  color: #1c1c1d;
  font-family: var(--font-display);
  font-size: 28px;
  font-weight: 400;
  line-height: 34px;
}

.antra-store-empty p {
  margin: 7px 0 0;
  color: #59585d;
  font-size: 16px;
  line-height: 24px;
}

.antra-store-empty button {
  min-height: 48px;
  padding: 11px 24px;
  border: 1px solid #9f9fa4;
  border-radius: 30px;
  color: #1c1c1d;
  background: transparent;
  font-size: 15px;
  line-height: 24px;
  white-space: nowrap;
  transition: color .3s ease, border-color .3s ease, background-color .3s ease;
}

.antra-store-empty button:hover {
  border-color: #caa05c;
  color: #fff;
  background: #caa05c;
}

@media (max-width: 1024px) {
  .antra-gallery-breadcrumb {
    min-height: 285px;
    background-attachment: scroll;
  }

  .antra-gallery-breadcrumb__inner { padding-block: 80px; }
  .antra-store-gallery { padding-block: 80px; }
  .antra-store-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@media (max-width: 767px) {
  .antra-gallery-breadcrumb { min-height: 204px; }

  .antra-gallery-breadcrumb__inner {
    width: calc(100% - 30px);
    padding: 80px 0 60px;
  }

  .antra-gallery-breadcrumb h1 {
    margin-bottom: 15px;
    font-size: 30px;
    line-height: 35px;
  }

  .antra-store-gallery { padding: 60px 15px; }

  .antra-store-filter__row {
    grid-template-columns: 1fr;
    gap: 4px;
    padding-block: 14px;
  }

  .antra-store-filter__row--cities { padding-top: 18px; }
  .antra-store-filter__label { font-size: 16px; }

  .antra-store-filter__options {
    gap: 8px;
    padding-block: 0;
  }

  .antra-store-filter button {
    min-height: 32px;
    padding: 4px 16px;
    font-size: 16px;
  }

  .antra-store-gallery__result-count { margin-top: 28px; }

  .antra-store-grid {
    grid-template-columns: 1fr;
    margin-top: 24px;
  }

  .antra-store-empty {
    grid-template-columns: 1fr;
    gap: 16px;
    padding: 32px 0;
  }

  .antra-store-empty h2 { font-size: 24px; line-height: 30px; }
  .antra-store-empty button { justify-self: start; }
}

@media (prefers-reduced-motion: reduce) {
  .antra-gallery-breadcrumb { background-attachment: scroll; }

  .antra-store-filter button,
  .antra-store-empty button,
  .antra-gallery-breadcrumb__trail a {
    transition: none;
  }
}
</style>
