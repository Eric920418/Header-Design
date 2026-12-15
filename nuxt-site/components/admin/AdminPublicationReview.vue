<script setup lang="ts">
defineProps<{review:any}>()
const selected=defineModel<string[]>({required:true})
</script>
<template>
 <section v-if="review?.selectSaved">
  <p v-if="!review.options.length" role="status">本頁目前沒有可單獨發布的已儲存修改。</p>
  <template v-else>
   <p>請勾選本次要更新到官網的內容。未勾選的項目會保留在草稿。</p>
   <div v-for="(option,index) in review.options" :key="option.key">
    <label class="cms-option">
     <input v-model="selected" type="checkbox" :value="option.key" :aria-describedby="'publish-change-'+index" />
     發布第 {{ index+1 }} 項
    </label>
    <AdminChangeList :id="'publish-change-'+index" :changes="option.changes" />
   </div>
  </template>
 </section>
 <section v-else-if="review">
  <p>只發布以下本次修改，其他已儲存的草稿會保留。</p>
  <AdminChangeList v-if="review.current.length" :changes="review.current" />
  <p v-else>本次修改已與官網相同。確認後只會同步這些欄位的草稿。</p>
 </section>
</template>
<style scoped>
.cms-option { display:flex; align-items:center; gap:10px; padding:12px 0; cursor:pointer; font-weight:600; }
.cms-option input { width:18px; height:18px; accent-color:#926026; }
</style>
