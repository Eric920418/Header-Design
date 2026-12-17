<script setup lang="ts">
import KitchenBrand from './sakura-kitchen.vue'
definePageMeta({key:route=>route.path,validate:route=>/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(route.params.brand))})
const route=useRoute()
const brand=await useRequestFetch()<{id:string}>('/api/builder-brands',{query:{slug:route.params.brand,...(route.query.cmsPreview?{preview:'1'}:{})}}).catch(e=>{
 throw createError({statusCode:e.statusCode||503,message:e.data?.message||e.message})
})
</script>
<template><KitchenBrand :document-id="brand.id" /></template>
