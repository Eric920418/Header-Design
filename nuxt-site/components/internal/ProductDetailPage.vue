<script setup lang="ts">
import emblaCarouselVue from 'embla-carousel-vue'
import { ArrowLeft, ArrowRight, Download, X } from 'lucide-vue-next'
import { PRODUCT_CATALOGUES as cmsSeed_PRODUCT_CATALOGUES } from '~/data/productCatalogues'
import { PRODUCT_BRANDS as cmsSeed_PRODUCT_BRANDS } from '~/data/productBrands'
import type { ProductBrand, ProductDetail } from '~/types/products'
const { PRODUCT_CATALOGUES } = await useCmsResource('data-productCatalogues', { PRODUCT_CATALOGUES: cmsSeed_PRODUCT_CATALOGUES })
import { productFields, resolvedCopy, catalogueCards } from '~/shared/cms/shared-copy.mjs'
import { displayProduct } from '~/shared/cms/product-details.mjs'
const { brand, identifier } = defineProps<{ brand: ProductBrand; identifier: string }>()
const route = useRoute()
const { data: source, error, status, refresh } = await useFetch<ProductDetail>(`/api/products/${brand}/items/${encodeURIComponent(identifier)}`, {query:useRoute().query.cmsPreview?{cmsPreview:useRoute().query.cmsPreview,...(useRoute().query.cmsDraft?{cmsDraft:useRoute().query.cmsDraft}:{})}:{}})
if (import.meta.server && error.value) setResponseStatus(error.value.statusCode ?? 500)
const brandContent = await useCmsResource('data-productBrands', { PRODUCT_BRANDS: cmsSeed_PRODUCT_BRANDS }, brand+':'+source.value?.id)
const info = brandContent.PRODUCT_BRANDS[brand]
const copy = resolvedCopy(productFields, brandContent, info)
const catalogueDestination = copy.catalogueDestination
const product = computed<ProductDetail|null>(()=>displayProduct(source.value,(info as { productDetails?:Record<string,string> }).productDetails))
const listPath = computed(() => {
  const id = Number(route.query.category)
  return product.value?.categories.some(category => category.id === id) ? `/products/${brand}/category/${id}` : `/products/${brand}/all`
})
const returnQuery = computed(() => Object.fromEntries(['q','page'].flatMap(key => typeof route.query[key] === 'string' ? [[key,route.query[key]]] : [])))
const breadcrumbs = computed(() => [{ label: copy.homeLabel, to: '/' }, { label: info.label, to: `/products/${brand}` },
  ...(product.value?.categories.map(category => ({ label: category.title, to: category.route })) ?? []), { label: copy.detailLabel }])
const activeImageIndex = ref(0)
const specificationsDialog = ref<HTMLDialogElement | null>(null)
const [relatedViewport, relatedApi] = emblaCarouselVue({ loop: true, align: 'start' })
const reducedMotion = useReducedMotion()
const catalogueHighlights = catalogueCards(PRODUCT_CATALOGUES)

const activeImage = computed(() => product.value?.gallery[activeImageIndex.value] ?? product.value?.image)
const relatedProducts = computed(() => {
  const current = product.value
  return current?.related?.filter(entry => entry.id !== current.id) ?? []
})


watch(() => product.value?.id, () => {
  activeImageIndex.value = 0
  nextTick(() => relatedApi.value?.scrollTo(0, true))
})

function selectPreviousImage() {
  const length = product.value?.gallery.length ?? 0
  if (length > 1) activeImageIndex.value = (activeImageIndex.value - 1 + length) % length
}

function selectNextImage() {
  const length = product.value?.gallery.length ?? 0
  if (length > 1) activeImageIndex.value = (activeImageIndex.value + 1) % length
}

function moveRelated(direction: number) {
  if (direction < 0) relatedApi.value?.scrollPrev(reducedMotion.value)
  else relatedApi.value?.scrollNext(reducedMotion.value)
}

function openSpecifications() {
  specificationsDialog.value?.showModal()
}

function closeSpecifications() {
  specificationsDialog.value?.close()
}

function closeSpecificationsOnBackdrop(event: MouseEvent) {
  if (event.target === specificationsDialog.value) closeSpecifications()
}

const formatPrice = (price: number) => `$${price.toLocaleString('en-US')}`

useSeoMeta({
  title: () => `${product.value?.model ?? '產品'} ${product.value?.title ?? ''}｜${info.name}`,
  description: () => product.value?.features.slice(0,2).join('；'),
  ogImage: () => product.value?.image ?? undefined,
})
</script>

<template>
  <main v-if="product && !error" class="product-detail-page">
    <section data-hero-photo="songzhu" class="product-detail-hero hero-includes-header" aria-label="產品導覽">
      <span class="product-detail-hero__overlay" aria-hidden="true" />
      <div v-reveal="{ anim: 'opalMoveUp' }" class="product-detail-hero__inner">
        <nav id="product-brand-breadcrumb" aria-label="麵包屑" class="product-detail-hero__trail">
          <InternalSmartBreadcrumb :fallback="breadcrumbs" v-slot="{ items, follow }">
            <template v-for="(item, index) in items" :key="index">
              <span v-if="index" aria-hidden="true">/</span>
              <NuxtLink v-if="item.to" :to="item.to" :aria-current="index === items.length - 1 ? 'page' : undefined" @click.capture="follow($event, item)">{{ item.label }}</NuxtLink>
              <span v-else aria-current="page">{{ item.label }}</span>
            </template>
          </InternalSmartBreadcrumb>
        </nav>
      </div>
    </section>

    <section class="product-overview" aria-labelledby="product-overview-title">
      <div class="product-detail-rail internal-rail-safe product-overview__grid">
        <div v-reveal="{ anim: 'opalMoveRight' }" class="product-gallery">
          <div class="product-gallery__stage">
            <Transition name="product-image" mode="out-in">
              <InternalProductCategoryImage
                v-if="activeImage"
                :key="activeImage"
                :src="activeImage"
                :alt="`${product.title} ${product.model}，商品圖片 ${activeImageIndex + 1}`"
              />
              <p v-else class="p-8 text-center" role="status">此產品尚未提供圖片。</p>
            </Transition>
            <div v-if="product.gallery.length > 1" class="product-gallery__controls" aria-label="商品圖片切換">
              <button type="button" aria-label="上一張商品圖片" @click="selectPreviousImage">
                <ArrowLeft aria-hidden="true" />
              </button>
              <button type="button" aria-label="下一張商品圖片" @click="selectNextImage">
                <ArrowRight aria-hidden="true" />
              </button>
            </div>
          </div>
          <p v-if="product.gallery.length" class="product-gallery__counter" aria-live="polite">
            {{ String(activeImageIndex + 1).padStart(2, '0') }} / {{ String(product.gallery.length).padStart(2, '0') }}
          </p>
        </div>

        <div v-reveal="{ anim: 'opalMoveUp', delay: 100 }" class="product-overview__content">
          <InternalSectionPill>{{ info.name }} Product</InternalSectionPill>
          <h1 id="product-overview-title"><InternalHeadingText :text="product.title" :monochrome="brand === 'sakura'" /></h1>
          <p class="product-model">{{ product.model }}</p>

          <div class="product-features">
            <h3 id="product-features-title"><InternalHeadingText :text="copy.featuresTitle" /></h3>
            <p v-if="!product.features.length">此產品尚未提供特色說明。</p>
            <ul>
              <li v-for="feature in product.features" :key="feature">{{ feature }}</li>
            </ul>
          </div>

          <div class="product-variants" aria-label="商品型號與建議售價">
            <p v-if="!product.variants.length">售價請洽門市。</p>
            <div v-for="(variant, index) in product.variants" :key="`${variant.model}-${index}`" class="product-variant-row">
              <span>{{ variant.model }}</span>
              <strong>{{ formatPrice(variant.price) }}</strong>
            </div>
          </div>

          <div class="product-actions" aria-labelledby="product-attachments-title">
            <h3 id="product-attachments-title"><InternalHeadingText :text="copy.attachmentsTitle" /></h3>
            <p v-if="!product.attachments.length" class="mb-4">此產品尚未提供附件。</p>
            <button type="button" class="product-action-button product-action-button--primary" @click="openSpecifications">
              <span>{{ copy.specsLabel }}</span>
              <span class="site-cta-icon product-action-button__icon"><ArrowRight aria-hidden="true" /></span>
            </button>
            <a
              v-for="attachment in product.attachments"
              :key="attachment.id"
              :href="attachment.url"
              target="_blank"
              rel="noopener noreferrer"
              class="product-action-button product-action-button--attachment"
            >
              <span>{{ attachment.label }}</span>
              <Download aria-hidden="true" />
            </a>
          </div>

          <div class="product-thumbnails" aria-label="選擇商品圖片">
            <button
              v-for="(image, index) in product.gallery"
              :key="image"
              type="button"
              :class="{ 'is-active': activeImageIndex === index }"
              :aria-label="`顯示第 ${index + 1} 張商品圖片`"
              :aria-pressed="activeImageIndex === index"
              @click="activeImageIndex = index"
            >
              <InternalProductCategoryImage :src="image" :alt="`${product.model} 縮圖 ${index + 1}`" />
            </button>
          </div>
          <NuxtLink id="product-back-link" :to="{ path: listPath, query: returnQuery }" class="mt-8 inline-flex items-center gap-2 rounded-full border border-[#caa05c] px-6 py-3">
            <ArrowLeft class="h-4 w-4" aria-hidden="true" />
            <span>{{ copy.backLabel }}</span>
          </NuxtLink>
        </div>
      </div>
    </section>

    <section v-if="relatedProducts.length" class="related-products" aria-labelledby="related-products-title">
      <div class="product-detail-rail internal-rail-safe">
        <div v-reveal="{ anim: 'opalMoveUp' }" class="related-products__heading">
          <div>
            <InternalSectionPill>{{ copy.relatedLabel }}</InternalSectionPill>
            <h2 id="related-products-title">
              <strong><span class="related-products__brand"><InternalHeadingText :text="info.name" /></span> <InternalHeadingText :text="copy.relatedSuffix" /></strong>
            </h2>
          </div>
          <div class="related-products__controls" aria-label="切換相關產品">
            <button type="button" aria-label="上一組相關產品" @click="moveRelated(-1)"><ArrowLeft aria-hidden="true" /></button>
            <button type="button" aria-label="下一組相關產品" @click="moveRelated(1)"><ArrowRight aria-hidden="true" /></button>
          </div>
        </div>

        <div ref="relatedViewport" class="related-products__viewport">
        <ul class="related-products__grid">
          <li v-for="item in relatedProducts" :key="item.id">
            <NuxtLink :to="item.route" class="related-product-card">
              <span
                class="related-product-card__image"
                :class="`related-product-card__image--${item.id}`"
              >
                <InternalProductCategoryImage v-if="item.image" :src="item.image" :alt="`${item.title} ${item.model}`" />
              </span>
              <span class="related-product-card__copy">
                <strong>{{ item.title }}</strong>
                <small>{{ item.model }}</small>
                <span v-if="item.price !== null">參考售價 <b>{{ formatPrice(item.price) }} 起</b></span><span v-else>售價請洽門市</span>
              </span>
            </NuxtLink>
          </li>
        </ul>
        </div>
      </div>
    </section>

    <section class="product-catalogue" aria-labelledby="product-catalogue-title">
      <div class="product-detail-rail internal-rail-safe product-catalogue__grid">
        <div id="product-catalogue-heading" v-reveal="{ anim: 'opalMoveRight' }" class="product-catalogue__copy">
          <InternalSectionPill>{{ copy.catalogueLabel }}</InternalSectionPill>
          <h2 id="product-catalogue-title">
            <span class="product-catalogue__chinese"><InternalHeadingText :text="copy.catalogueTitle" /></span>
            <span><InternalHeadingText :text="copy.catalogueFirst" /><br><InternalHeadingText :text="copy.catalogueLast" /></span>
          </h2>
          <NuxtLink :to="catalogueDestination" class="site-content-cta product-catalogue__cta" :aria-label="copy.catalogueButton">
            <span>{{ copy.catalogueButton }}</span>
            <span class="site-cta-icon"><ArrowRight aria-hidden="true" /></span>
          </NuxtLink>
          <p v-if="copy.catalogueDescription">{{ copy.catalogueDescription }}</p>
        </div>

        <div class="product-catalogue__cards">
          <NuxtLink
            v-for="(catalogue, index) in catalogueHighlights"
            :key="catalogue.id"
            :to="catalogueDestination"
            :aria-label="`前往${copy.catalogueTitle}：${catalogue.title}`"
            v-reveal="{ anim: 'opalMoveUp', delay: 100 + index * 100 }"
            class="product-catalogue-card"
          >
            <div class="product-catalogue-card__cover">
              <InternalProductCategoryImage :src="catalogue.cover" :alt="`${catalogue.title}封面預覽`" />
            </div>
            <span>{{ copy.previewLabel }}</span>
            <h3><InternalHeadingText :text="catalogue.title" /></h3>
          </NuxtLink>
        </div>
      </div>
    </section>

    <dialog
      ref="specificationsDialog"
      class="product-specifications-dialog"
      aria-labelledby="product-specifications-title"
      @click="closeSpecificationsOnBackdrop"
      @cancel.prevent="closeSpecifications"
    >
      <div class="product-specifications-dialog__panel" data-lenis-prevent>
        <div class="product-specifications-dialog__heading">
          <div>
            <span>{{ product.model }}</span>
            <h2 id="product-specifications-title"><InternalHeadingText :text="copy.specsLabel" /></h2>
          </div>
          <button type="button" :aria-label="'關閉' + copy.specsLabel" autofocus @click="closeSpecifications">
            <X aria-hidden="true" />
          </button>
        </div>
        <div class="product-specifications-dialog__table" role="region" :aria-label="copy.specsLabel + '，可上下捲動查看'">
          <p v-if="!product.properties.length" class="p-6">此產品尚未提供詳細規格。</p>
          <dl class="product-specifications-list">
            <template v-for="(property, index) in product.properties" :key="`${property.label}-${index}`">
              <dt>
                <span v-if="index === 0 || product.properties[index - 1]?.label !== property.label">{{ property.label }}</span>
                <span v-else class="sr-only">{{ property.label }}</span>
              </dt>
              <dd>{{ property.value }}</dd>
            </template>
          </dl>
        </div>
      </div>
    </dialog>
  </main>
  <main v-else class="page-container py-40"><InternalDesignLoadState label="產品資料" :pending="status === 'pending'" :error="error" @retry="refresh()" /><NuxtLink :to="`/products/${brand}`" class="mt-8 inline-block underline">返回品牌商品頁</NuxtLink></main>
</template>

<style scoped>
.product-detail-page { overflow: clip; color: #59585d; background: #fafafa; }
.product-detail-rail { width: min(1410px, 100%); margin-inline: auto; box-sizing: border-box; }
.product-detail-rail.internal-rail-safe { padding-inline: 43px; }

.product-detail-hero {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  color: #fff;
  background: var(--cms-image-asset_7692def0, url('/section-3/store-songzhu.jpg')) center 48% / cover no-repeat fixed;
}
.product-detail-hero__overlay { position: absolute; z-index: -1; inset: 0; background: #100801; opacity: .64; }
.product-detail-hero__inner { width: min(1410px, calc(100% - 60px)); margin-inline: auto; padding: 207px 0 139px; text-align: center; }
.product-detail-hero__trail { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px; font-family: var(--font-ui); font-size: 15px; line-height: 20px; text-transform: uppercase; }
.product-detail-hero__trail a { color: inherit; transition: color .3s ease; }
.product-detail-hero__trail a:hover,
.product-detail-hero__trail a:focus-visible { color: #caa05c; }

.product-overview { padding: 112px 30px 132px; background: #fafafa; }
.product-overview__grid { display: grid; grid-template-columns: minmax(0, 1.08fr) minmax(410px, .92fr); align-items: start; gap: clamp(58px, 6vw, 102px); }
.product-gallery { position: sticky; top: 92px; min-width: 0; }
.product-gallery__stage { position: relative; display: grid; overflow: hidden; aspect-ratio: 1; place-items: center; border-radius: 26px; background: #fff; }
.product-gallery__stage :deep(> img),
.product-gallery__stage :deep(.product-category-image-error) { grid-area: 1 / 1; }
.product-gallery__stage :deep(img) { padding: 28px; object-fit: contain; }
.product-gallery__controls { position: absolute; inset: 50% 25px auto; display: flex; justify-content: space-between; transform: translateY(-50%); pointer-events: none; }
.product-gallery__controls button { pointer-events: auto; }
.product-gallery__controls button,
.related-products__controls button { display: flex; width: 48px; height: 48px; align-items: center; justify-content: center; border: 1px solid #e3e3e8; border-radius: 50%; color: #1c1c1d; background: rgb(255 255 255 / 90%); cursor: pointer; transition: border-color .3s ease, color .3s ease, background-color .3s ease; }
.product-gallery__controls svg,
.related-products__controls svg { width: 19px; height: 19px; }
.product-gallery__controls button:hover,
.product-gallery__controls button:focus-visible,
.related-products__controls button:hover,
.related-products__controls button:focus-visible { border-color: #caa05c; color: #fff; background: #caa05c; }
.product-gallery__counter { margin: 18px 5px 0; color: #9f9fa4; font-family: var(--font-cjk-sans); font-size: 15px; line-height: 22px; letter-spacing: .08em; }
.product-image-enter-active,
.product-image-leave-active { transition: opacity .22s ease, transform .22s ease; }
.product-image-enter-from { opacity: 0; transform: scale(.985); }
.product-image-leave-to { opacity: 0; transform: scale(1.015); }

.product-overview__content { min-width: 0; padding-top: 4px; }
.product-overview__content > h1 { margin: 26px 0 8px; color: #1c1c1d; font-family: var(--font-cjk-serif); font-size: 38px; font-weight: 500; line-height: 50px; }
.product-model { margin: 0; color: #caa05c; font-family: var(--font-cjk-serif); font-size: 18px; font-weight: 500; line-height: 27px; letter-spacing: .08em; }
.product-features { padding: 41px 0 36px; border-bottom: 1px solid #e3e3e8; }
.product-features h3,
.product-actions h3 { margin: 0 0 18px; color: #1c1c1d; font-family: var(--font-cjk-sans); font-size: 18px; font-weight: 500; line-height: 27px; }
.product-features ul { display: grid; gap: 10px; margin: 0; padding: 0; list-style: none; }
.product-features li { position: relative; padding-left: 17px; font-family: var(--font-cjk-sans); font-size: 18px; line-height: 28px; }
.product-features li::before { position: absolute; top: 9px; left: 0; width: 5px; height: 5px; border-radius: 50%; background: #caa05c; content: ''; }
.product-variants { padding: 25px 0; border-bottom: 1px solid #e3e3e8; }
.product-variant-row { display: grid; grid-template-columns: minmax(0, 160px) max-content; align-items: baseline; justify-content: start; gap: 18px; padding: 8px 0; }
.product-variant-row span { min-width: 0; overflow-wrap: anywhere; color: #59585d; font-family: var(--font-cjk-sans); font-size: 18px; line-height: 27px; }
.product-variant-row strong { color: #1c1c1d; font-family: var(--font-cjk-sans); font-size: 18px; line-height: 27px; }
.product-actions { padding-top: 31px; }
.product-action-button { display: flex; width: 100%; align-items: center; justify-content: space-between; border-radius: 999px; font-family: var(--font-cjk-sans); font-size: 18px; line-height: 27px; text-decoration: none; transition: border-color .3s ease, color .3s ease, background-color .3s ease, transform .3s ease; }
.product-action-button--primary { min-height: 62px; border: 1px solid #1c1c1d; padding: 8px 9px 8px 27px; color: #fff; background: #1c1c1d; cursor: pointer; }
.product-action-button--primary:hover,
.product-action-button--primary:focus-visible { border-color: #caa05c; background: #caa05c; transform: translateY(-2px); }
.product-action-button__icon { position: relative; isolation: isolate; display: flex; width: 44px; height: 44px; align-items: center; justify-content: center; border-radius: 50%; color: #fff; background: #caa05c; transform: rotate(-45deg); transition: transform .5s ease; }
.product-action-button__icon svg { width: 19px; height: 19px; }
.product-action-button--primary:hover .product-action-button__icon,
.product-action-button--primary:focus-visible .product-action-button__icon { transform: rotate(0); }
.product-action-button--attachment { min-height: 54px; margin-top: 9px; border: 1px solid #e3e3e8; padding: 11px 20px 11px 26px; color: #59585d; background: #fff; }
.product-action-button--attachment svg { width: 18px; height: 18px; color: #caa05c; }
.product-action-button--attachment:hover,
.product-action-button--attachment:focus-visible { border-color: #caa05c; color: #1c1c1d; }
.product-action-button:focus-visible { outline: 2px solid #caa05c; outline-offset: 4px; }
.product-thumbnails { display: flex; flex-wrap: wrap; gap: 11px; margin-top: 28px; }
.product-thumbnails button { width: 92px; height: 92px; overflow: hidden; border: 1px solid #e3e3e8; border-radius: 14px; padding: 6px; background: #fff; cursor: pointer; transition: border-color .3s ease, box-shadow .3s ease; }
.product-thumbnails button.is-active { border-color: #caa05c; box-shadow: 0 0 0 1px #caa05c; }
.product-thumbnails button:focus-visible { outline: 2px solid #caa05c; outline-offset: 3px; }
/* Full diagnostics remain in the selected main image, not the tiny thumbnail. */
.product-thumbnails :deep(.product-category-image-error) { min-height: 0; gap: 0; padding: 4px; font-size: 12px; line-height: 18px; }
.product-thumbnails :deep(.product-category-image-error > span),
.product-thumbnails :deep(.product-category-image-error > code) { display: none; }

.related-products { padding: 120px 30px 135px; background: #fff; }
.related-products__heading { display: flex; align-items: end; justify-content: space-between; gap: 36px; margin-bottom: 54px; }
.related-products__heading h2 { display: flex; margin: 11px 0 0; color: #1c1c1d; flex-direction: column; font-weight: 500; }
.related-products__heading h2 strong { font-family: var(--font-cjk-serif); font-size: 40px; font-weight: 500; line-height: 50px; }
.related-products__brand { font-family: var(--font-cjk-sans); }
.related-products__controls { display: flex; flex: none; gap: 8px; padding-bottom: 5px; }
.related-products__viewport { overflow: hidden; }
.related-products__grid { display: flex; touch-action: pan-y pinch-zoom; margin: 0 0 0 -30px; padding: 0; list-style: none; }
.related-products__grid > li { flex: 0 0 25%; min-width: 0; padding-left: 30px; }
.related-product-card { display: block; min-width: 0; color: inherit; }
.related-product-card:focus-visible { border-radius: 20px; outline: 2px solid #caa05c; outline-offset: 6px; }
.related-product-card__image { display: block; overflow: hidden; aspect-ratio: 4 / 3; border-radius: 20px; background: #fff; }
.related-product-card__image :deep(img) { transform: translate(var(--related-product-shift-x, 0), var(--related-product-shift-y, 0)) scale(1); transition: transform .55s ease; }
.related-product-card__image--r7600 { --related-product-shift-x: -4%; --related-product-shift-y: -1%; }
.related-product-card__image--r7615 { --related-product-shift-x: -1.3%; --related-product-shift-y: .4%; }
.related-product-card__image--r7653 { --related-product-shift-x: -2.1%; --related-product-shift-y: 1.6%; }
.related-product-card__image--dr7396 { --related-product-shift-x: 1%; --related-product-shift-y: .3%; }
.related-product-card__image--dr7397 { --related-product-shift-x: -3.75%; --related-product-shift-y: -6%; }
.related-product-card__image--r7302a { --related-product-shift-x: -1.25%; --related-product-shift-y: -5.5%; }
.related-product-card__image--r7301a { --related-product-shift-x: -1.8%; --related-product-shift-y: -10%; }
.related-product-card__copy { display: block; padding: 20px 4px 0; }
.related-product-card__copy strong { display: block; min-height: 54px; color: #1c1c1d; font-family: var(--font-cjk-serif); font-size: 20px; font-weight: 500; line-height: 27px; transition: color .3s ease; }
.related-product-card__copy small { display: block; margin: 5px 0 13px; color: #85858a; font-family: var(--font-cjk-sans); font-size: 16px; line-height: 22px; }
.related-product-card__copy > span { color: #59585d; font-family: var(--font-cjk-sans); font-size: 14px; line-height: 21px; }
.related-product-card__copy b { color: #1c1c1d; font-family: var(--font-cjk-sans); font-size: 17px; }
.related-product-card:hover .related-product-card__image :deep(img) { transform: translate(var(--related-product-shift-x, 0), var(--related-product-shift-y, 0)) scale(1.045); }
.related-product-card:hover .related-product-card__copy strong { color: #caa05c; }

.product-catalogue { padding: 120px 30px 130px; background: #fff; }
.product-catalogue__grid { display: grid; grid-template-columns: minmax(0, .78fr) minmax(0, 1.22fr); align-items: center; gap: 70px; }
.product-catalogue__copy { overflow-wrap: anywhere; }
.product-catalogue__copy h2 { display: flex; margin: 27px 0 38px; color: #1c1c1d; flex-direction: column; font-weight: 500; }
.product-catalogue__copy h2 span { font-family: var(--font-display); font-size: 50px; font-weight: 400; line-height: 1.1; }
.product-catalogue__copy h2 .product-catalogue__chinese { margin-bottom: 8px; color: #caa05c; font-family: var(--font-cjk-serif); font-size: 40px; font-weight: 600; line-height: 1.2; }
.product-catalogue__cta { display: inline-flex; height: 60px; align-items: center; gap: 8px; border: 1px solid rgb(159 159 164 / 64%); border-radius: 999px; padding: 9px 9px 9px 30px; color: #1c1c1d; background: transparent; transition: color .3s ease, border-color .3s ease, background-color .3s ease, transform .3s ease; }
.product-catalogue__cta:hover,
.product-catalogue__cta:focus-visible { border-color: #caa05c; color: #fff; background: #caa05c; transform: translateY(-2px); }
.product-catalogue__cta:focus-visible { outline: 2px solid #caa05c; outline-offset: 4px; }
.product-catalogue__cta > span:first-child { white-space: nowrap; font-family: var(--font-cjk-sans); font-size: 15px; line-height: 22px; }
.product-catalogue__cta .site-cta-icon { position: relative; isolation: isolate; display: flex; width: 40px; height: 40px; align-items: center; justify-content: center; border-radius: 50%; color: #fff; background: #caa05c; transform: rotate(-45deg); transition: transform .5s ease; }
.product-catalogue__cta svg { width: 19px; height: 19px; }
.product-catalogue__cta:hover .site-cta-icon,
.product-catalogue__cta:focus-visible .site-cta-icon { transform: rotate(0); }
.product-catalogue__copy > p { margin: 18px 0 0; color: #9f9fa4; font-family: var(--font-cjk-sans); font-size: 13px; line-height: 20px; }
.product-catalogue__cards { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 30px; }
.product-catalogue-card { display: block; min-width: 0; color: inherit; }
.product-catalogue-card:focus-visible { outline: 2px solid #caa05c; outline-offset: 6px; border-radius: 24px; }
.product-catalogue-card__cover { aspect-ratio: 1.1; overflow: hidden; border-radius: 24px; background: #fafafa; }
.product-catalogue-card__cover :deep(img) { object-fit: cover; object-position: center 16%; transition: transform .55s ease; }
.product-catalogue-card > span { display: block; margin-top: 18px; color: #caa05c; font-family: var(--font-cjk-sans); font-size: 11px; line-height: 15px; letter-spacing: .1em; text-transform: uppercase; }
.product-catalogue-card h3 { margin: 7px 0 0; color: #1c1c1d; font-family: var(--font-cjk-serif); font-size: 20px; font-weight: 600; line-height: 28px; }
.product-catalogue-card:hover .product-catalogue-card__cover :deep(img) { transform: scale(1.04); }

.product-specifications-dialog { width: min(980px, calc(100% - 60px)); max-width: none; max-height: calc(100dvh - 60px); margin: auto; padding: 0; overflow: hidden; border: 0; border-radius: 24px; color: #59585d; background: #fafafa; box-shadow: 0 26px 80px rgb(0 0 0 / 38%); }
.product-specifications-dialog::backdrop { background: rgb(16 8 1 / 76%); backdrop-filter: blur(8px); }
.product-specifications-dialog__panel { max-height: calc(100dvh - 60px); overflow-y: auto; padding: 50px; overscroll-behavior: contain; scrollbar-gutter: stable; }
.product-specifications-dialog__heading { display: flex; align-items: start; justify-content: space-between; gap: 30px; margin-bottom: 34px; }
.product-specifications-dialog__heading span { color: #caa05c; font-family: var(--font-cjk-sans); font-size: 16px; line-height: 24px; letter-spacing: .08em; }
.product-specifications-dialog__heading h2 { margin: 7px 0 0; color: #1c1c1d; font-family: var(--font-cjk-serif); font-size: 46px; font-weight: 500; line-height: 58px; }
.product-specifications-dialog__heading button { display: flex; width: 48px; height: 48px; flex: none; align-items: center; justify-content: center; border: 1px solid #e3e3e8; border-radius: 50%; color: #1c1c1d; background: #fff; cursor: pointer; }
.product-specifications-dialog__heading button:hover { border-color: #caa05c; color: #fff; background: #caa05c; }
.product-specifications-dialog__heading button:focus-visible { border-color: #caa05c; outline: 2px solid #caa05c; outline-offset: 3px; }
.product-specifications-dialog__heading svg { width: 20px; height: 20px; }
.product-specifications-dialog__table { overflow: auto; overscroll-behavior-x: contain; }
.product-specifications-list { display: grid; min-width: 620px; grid-template-columns: minmax(220px, .78fr) minmax(0, 1.22fr); margin: 0; border-top: 1px solid #d9d9de; border-left: 1px solid #d9d9de; }
.product-specifications-list dt,
.product-specifications-list dd { margin: 0; border-right: 1px solid #d9d9de; border-bottom: 1px solid #d9d9de; padding: 16px 18px; font-family: var(--font-cjk-sans); font-size: 15px; line-height: 24px; }
.product-specifications-list dt { color: #1c1c1d; background: #fff; font-weight: 700; }
.product-specifications-list dd { background: #f9f9f9; }

@media (max-width: 1200px) and (min-width: 1025px) {
  .product-detail-hero__inner { padding: 160px 0 100px; }
}

@media (max-width: 1024px) {
  .product-detail-hero { background-attachment: scroll; }
  .product-detail-hero__inner { padding: 120px 0 80px; }
}

@media (max-width: 1023px) {
  .product-overview { padding-block: 90px 108px; }
  .product-overview__grid { grid-template-columns: minmax(0, 1fr) minmax(340px, .9fr); gap: 42px; }
  .product-gallery { position: static; }
  .related-products,
  .product-catalogue { padding-block: 96px; }
  .related-products__heading h2 strong { font-size: 38px; line-height: 45px; }
  .product-catalogue__copy h2 span { font-size: 42px; }
  .product-catalogue__copy h2 .product-catalogue__chinese { font-size: 32px; }
  .related-products__grid > li { flex-basis: 50%; }
  .product-catalogue__grid { gap: 42px; }
}

@media (max-width: 767px) {
  .product-detail-rail.internal-rail-safe { padding-inline: 0; }
  .product-detail-hero__inner { width: calc(100% - 30px); padding: 100px 0 60px; }
  .product-overview { padding: 62px 15px 80px; }
  .product-overview__grid { grid-template-columns: 1fr; gap: 44px; }
  .product-gallery__stage { border-radius: 18px; }
  .product-gallery__stage :deep(img) { padding: 14px; }
  .product-gallery__controls { inset-inline: 14px; }
  .product-gallery__controls button,
  .related-products__controls button { width: 43px; height: 43px; }
  .product-overview__content > h1 { margin-top: 22px; font-size: 34px; line-height: 44px; }
  .product-features { padding-top: 31px; }
  .product-thumbnails button { width: 78px; height: 78px; }
  .related-products { padding: 76px 15px 84px; }
  .related-products__heading { align-items: end; gap: 18px; margin-bottom: 38px; }
  .related-products__heading h2 strong { font-size: 34px; line-height: 42px; }
  .related-products__grid > li { flex-basis: 100%; }
  .related-product-card__image { border-radius: 18px; }
  .related-product-card__copy strong { min-height: 0; }
  .product-catalogue { padding: 74px 15px 82px; }
  .product-catalogue__grid { grid-template-columns: 1fr; }
  .product-catalogue__copy h2 { margin-block: 24px 30px; }
  .product-catalogue__copy h2 span { font-size: 30px; }
  .product-catalogue__copy h2 .product-catalogue__chinese { font-size: 28px; }
  .product-catalogue__cards { gap: 16px; }
  .product-catalogue-card__cover { border-radius: 18px; }
  .product-catalogue-card h3 { font-size: 18px; line-height: 23px; }
  .product-specifications-dialog { width: calc(100% - 30px); max-height: calc(100dvh - 30px); border-radius: 18px; }
  .product-specifications-dialog__panel { max-height: calc(100dvh - 30px); padding: 28px 20px; }
  .product-specifications-dialog__heading h2 { font-size: 36px; line-height: 42px; }
  .product-specifications-list { min-width: 0; grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); }
  .product-specifications-list dt, .product-specifications-list dd { padding: 12px; overflow-wrap: anywhere; }
}

@media (prefers-reduced-motion: reduce) {
  .product-action-button,
  .product-action-button__icon,
  .product-catalogue__cta,
  .product-catalogue__cta .site-cta-icon,
  .product-image-enter-active,
  .product-image-leave-active,
  .related-product-card__image :deep(img),
  .related-product-card__copy strong,
  .product-catalogue-card__cover :deep(img) { transition: none; }
  .related-product-card:hover .related-product-card__image :deep(img),
  .product-catalogue-card:hover .product-catalogue-card__cover :deep(img) { transform: none; }
  .product-action-button__icon::after,
  .product-catalogue__cta .site-cta-icon::after { animation: none; opacity: 0; }
}
</style>
