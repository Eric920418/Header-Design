<script setup lang="ts">
const props=defineProps<{brand:string;bodies:Record<string,any>;focusedField?:string}>()
const info=computed(()=>props.bodies['data-productBrands']?.PRODUCT_BRANDS?.[props.brand])
const focus=(key:string)=>props.focusedField===`PRODUCT_BRANDS.${props.brand}.${key}`
</script>
<template>
 <div class="cms-page-position-scene cms-website-scene" data-position-kind="product-brand">
  <div class="cms-position-sitebar"><span>廚房產品</span><img src="/home-2026/logos/sakura-kitchen-horizontal.svg" alt="SAKURA KITCHEN" /><span>品牌介紹</span></div>
  <section v-if="info" class="cms-scene-target" aria-label="品牌首頁介紹與位置導覽">
   <div class="cms-scene-hero cms-product-brand-hero"><div class="cms-scene-hero-copy"><h3>Kitchen Appliances</h3><nav aria-label="品牌位置導覽示意" data-product-brand="label" :class="{'is-focused':focus('label')}">首頁 ／ {{ info.label }}</nav></div></div>
   <section><small>Kitchen Appliances</small><h3>廚房產品 Enjoy Kitchen Living With <span data-product-brand="name" :class="{'is-focused':focus('name')}">{{ info.name }}</span></h3><p data-product-brand="description" :class="{'is-focused':focus('description')}">{{ info.description }}</p><AdminThumbnail :src="info.image" :alt="info.name+'品牌介紹圖片'" class="cms-scene-wide-image" data-product-brand="image" :class="{'is-focused':focus('image')}" /></section>
  </section>
  <p v-else class="cms-field-help">選擇品牌後可查看對應介紹與位置導覽。</p>
 </div>
</template>

<style scoped>
.cms-scene-hero.cms-product-brand-hero{min-height:130px;background-image:var(--cms-image-asset_7692def0,url('/section-3/store-songzhu.jpg'));background-size:cover;background-position:center;}
.cms-product-brand-hero nav{font-size:12px;color:white;}
</style>
