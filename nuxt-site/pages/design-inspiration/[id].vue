<script setup lang="ts">
// Keep existing bookmarks, filters and draft previews working.
const route=useRoute()
const id=String(route.params.id)
const {items}=await useCmsResource('custom-cases',{items:[] as {id:string;urlSlug?:string}[]})
const alias=items.find(row=>row.id.toLowerCase()===id.toLowerCase())?.urlSlug
await navigateTo({path:'/gallery/'+encodeURIComponent(alias||id),query:route.query,hash:route.hash},{replace:true,redirectCode:301})
</script>
<template><span /></template>
