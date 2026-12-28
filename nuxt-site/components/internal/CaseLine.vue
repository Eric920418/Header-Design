<script setup lang="ts">
import {caseParts} from '~/shared/cms/case-links.mjs'
defineProps<{text:string}>()
</script>
<template>
 <template v-for="(part,index) in caseParts(text)" :key="index">
  <a v-if="part.url" :href="part.url" target="_blank" rel="noopener noreferrer">{{ part.text }}</a>
  <template v-else>{{ part.text }}</template>
 </template>
</template>
<style scoped>
a {color:inherit;text-decoration:underline;text-underline-offset:4px;text-decoration-color:#c4a574}
</style>
