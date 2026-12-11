<script setup lang="ts">
import {knowledgeListDocument,knowledgeListSelectionPath} from '~/shared/cms/knowledge-list-heading.mjs'
defineProps<{checked:boolean;title:string}>()
const emit=defineEmits<{'update:checked':[value:boolean]}>()
</script>
<template>
 <div class="cms-knowledge-article-selection" :data-cms-document="knowledgeListDocument" :data-cms-path="knowledgeListSelectionPath">
  <label class="cms-checkbox"><input type="checkbox" :checked="checked" :aria-label="`在列表顯示：${title}`" @change="emit('update:checked',($event.target as HTMLInputElement).checked)" />顯示於廚房裝修指南列表頁</label>
 </div>
</template>
