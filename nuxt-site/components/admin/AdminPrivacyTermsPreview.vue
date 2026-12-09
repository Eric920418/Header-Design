<script setup lang="ts">
const props=defineProps<{body?:any;selected?:any;focusedField?:string}>()
const rows=computed(()=>{
 const sections=props.body?.sections||[],index=['sections','numbers'].includes(props.selected?.path)?props.selected.index:0
 return sections[index]?[{value:sections[index],index}]:[]
})
const focused=(path:string)=>props.focusedField===path
</script>
<template>
 <article class="cms-privacy-terms-preview" aria-label="隱私權條款位置預覽">
  <p class="cms-privacy-title" :class="{'is-focused':focused('copy.text2')}">{{ body?.copy?.text2 }}</p>
  <section v-for="row in rows" :key="row.index">
   <h3><span :class="{'is-focused':focused('numbers.'+row.index)}">{{ body?.numbers?.[row.index] }}</span>{{ row.value.title }}</h3>
   <p v-for="(paragraph,index) in row.value.paragraphs||[]" :key="index" :class="{'is-focused':focused(`sections.${row.index}.paragraphs.${index}`)}">{{ paragraph }}</p>
   <ul v-if="row.value.items?.length"><li v-for="(item,index) in row.value.items" :key="index" :class="{'is-focused':focused(`sections.${row.index}.items.${index}`)}">{{ item }}</li></ul>
  </section>
  <footer><p :class="{'is-focused':focused('copy.text3')}">{{ body?.copy?.text3 }}</p><p :class="{'is-focused':focused('copy.text4')}">{{ body?.copy?.text4 }}</p></footer>
 </article>
</template>
<style scoped>
.cms-privacy-terms-preview{display:grid;gap:20px;font-size:14px;line-height:1.8;overflow-wrap:anywhere}.cms-privacy-title{padding-bottom:16px;border-bottom:1px solid #e3e3e8}.cms-privacy-terms-preview h3{font-size:18px;font-weight:600}.cms-privacy-terms-preview section p,.cms-privacy-terms-preview li{margin-top:12px}.cms-privacy-terms-preview h3 span{color:#a9772b;margin-right:4px}.cms-privacy-terms-preview ul{list-style:disc;padding-left:20px}.cms-privacy-terms-preview footer{padding-top:16px;border-top:1px solid #e3e3e8;color:#69686d}.cms-privacy-terms-preview .is-focused{outline:2px solid #caa05c;background:#fff8e5}
</style>
