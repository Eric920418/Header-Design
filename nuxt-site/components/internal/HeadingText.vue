<script setup lang="ts">
import { splitHeadingText } from '~/utils/headingText'
const props = defineProps<{ text?: string | number | null; monochrome?: boolean }>()
const parts = computed(() => splitHeadingText(props.text))
</script>

<template>
  <span v-if="monochrome" class="content-heading-text content-heading-text--plain">{{ text }}</span>
  <template v-else>
    <span v-for="(part, index) in parts" :key="index" class="content-heading-text" :class="part.english ? 'content-heading-text--english' : 'content-heading-text--chinese'">{{ part.text }}</span>
  </template>
</template>

<style scoped>
/* Only color text runs; existing heading line boxes, type and spacing stay on their original elements. */
.content-heading-text { display: contents !important; font: inherit !important; letter-spacing: inherit !important; }
.content-heading-text--plain,
.content-heading-text--chinese { color: #1c1c1d !important; }
.content-heading-text--english { color: #caa05c !important; }
</style>
