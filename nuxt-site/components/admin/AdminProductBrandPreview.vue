<script setup lang="ts">
import { productDoc, productFields, resolvedCopy } from '~/shared/cms/shared-copy.mjs'
const props=defineProps<{brand:string;bodies:Record<string,any>;focusedField?:string}>()
const info=computed(()=>props.bodies[productDoc]?.PRODUCT_BRANDS?.[props.brand])
const copy=computed(()=>resolvedCopy(productFields,props.bodies[productDoc],info.value))
const focus=(key:string)=>props.focusedField===`PRODUCT_BRANDS.${props.brand}.${key}`
</script>
<template>
 <div class="cms-page-position-scene cms-website-scene" data-position-kind="product-brand">
  <div class="cms-position-sitebar"><span>廚房產品</span><img src="/home-2026/logos/sakura-kitchen-horizontal.svg" alt="SAKURA KITCHEN" /><span>品牌介紹</span></div>
  <section v-if="info" class="cms-scene-target" aria-label="品牌首頁介紹與位置導覽">
   <div class="cms-scene-hero cms-product-brand-hero"><div class="cms-scene-hero-copy"><h3>{{ copy.heroTitle }}</h3><nav aria-label="品牌位置導覽示意" data-product-brand="label" :class="{'is-focused':focus('label')}">{{ copy.homeLabel }} ／ {{ info.label }}</nav></div></div>
   <section>
    <small>{{ copy.storyLabel }}</small>
    <h3>
     <span data-product-brand="storyChineseTitle" :class="{'is-focused':focus('storyChineseTitle')}">{{ copy.storyChineseTitle }}</span><br>
     <span data-product-brand="storyEnglishFirst" :class="{'is-focused':focus('storyEnglishFirst')}">{{ copy.storyEnglishFirst }}</span><br>
     <span data-product-brand="storyEnglishSecond" :class="{'is-focused':focus('storyEnglishSecond')}">{{ copy.storyEnglishSecond }}</span><br>
     <span data-product-brand="storyEnglishThird" :class="{'is-focused':focus('storyEnglishThird')||(!info.storyEnglishThird&&focus('name'))}">{{ copy.storyEnglishThird }}</span>
    </h3>
    <p data-product-brand="description" :class="{'is-focused':focus('description')}">{{ info.description }}</p>
    <AdminThumbnail :src="info.image" :alt="info.name+'品牌介紹圖片'" class="cms-scene-wide-image" data-product-brand="image" :class="{'is-focused':focus('image')}" />
   </section>
  </section>
  <p v-else class="cms-field-help">選擇品牌後可查看對應介紹與位置導覽。</p>
 </div>
</template>

<style scoped>
.cms-scene-hero.cms-product-brand-hero{min-height:130px;background-image:var(--cms-image-asset_7692def0,url('/section-3/store-songzhu.jpg'));background-size:cover;background-position:center;}
.cms-product-brand-hero nav{font-size:12px;color:white;}
</style>
