<script setup lang="ts">
import {storeCases as seed} from '~/data/storeCases'
import {uuidPattern} from '~/shared/cms/case-editing.mjs'
definePageMeta({key: route=>route.path})
const route=useRoute()
const slug=String(route.params.slug)
const {storeCases}=uuidPattern.test(slug)?{storeCases:[]}:await useCmsResource('data-storeCases',{storeCases:seed})
const store=storeCases.find(row=>row.slug===slug||row.originalSlug===slug)
if(store&&store.slug!==slug)await navigateTo({path:'/gallery/'+encodeURIComponent(store.slug),query:route.query,hash:route.hash},{redirectCode:301,replace:true})
</script>
<template>
 <InternalStoreCaseDetail v-if="store" :item="store" :store-cases="storeCases" />
 <InternalDesignCaseDetail v-else :slug="slug" />
</template>
