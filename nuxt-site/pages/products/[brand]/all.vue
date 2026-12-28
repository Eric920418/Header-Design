<script setup lang="ts">
import { isProductBrand } from '~/data/productBrands'
definePageMeta({ key: route => route.path })
const route = useRoute()
const brand = route.params.brand
if (!isProductBrand(brand)) throw createError({ statusCode: 404, message: '找不到指定的產品品牌', fatal: true })
</script>
<template>
  <!-- Old preview links can still point to the all-products search route. -->
  <InternalProductBrandPage v-if="route.query.cmsPreview !== undefined" :brand="brand" />
  <InternalProductListPage v-else :brand="brand" />
</template>
