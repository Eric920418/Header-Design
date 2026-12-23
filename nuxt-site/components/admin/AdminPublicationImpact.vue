<script setup lang="ts">
import { copyInfo, productDoc } from '~/shared/cms/shared-copy.mjs'
const props=defineProps<{page:string,report:any,examples?:Record<string,string>}>()
const preview=ref('')
const previewError=ref('')
const frame=ref<HTMLIFrameElement>()
function receive(event:MessageEvent){
 if(event.source!==frame.value?.contentWindow || event.origin!==location.origin)return
 if(event.data?.type==='sakura:preview-error')previewError.value=event.data.message
}
onMounted(()=>window.addEventListener('message',receive))
onUnmounted(()=>window.removeEventListener('message',receive))
function link(href:string){
 if(!href?.startsWith('/') || !props.report.previewToken)return ''
 const url=new URL(href,location.origin)
 if(url.origin!==location.origin)return ''
 url.searchParams.set('cmsPreview','page:'+props.page)
 url.searchParams.set('cmsDraft',props.report.previewToken)
 return url.href
}
function rows(change:any){
 const entries=[...change.targets,...(change.unchanged||[]).map((item:any)=>({...item,retained:true}))]
 const spec=copyInfo(change.documentId,change.path)
 return entries.flatMap(item=>{
  const href=item.href
  if(change.documentId!==productDoc||!spec)return [item]
  const key=href?.split('/')[2], detail=props.examples?.[key]
  if(!detail&&spec.area==='detail')return [{...item,label:item.label+'（目前沒有可預覽的商品）',href:''}]
  if(!detail||['list','hero'].includes(spec.area))return [item]
  const example={...item,label:item.label.split(' → ')[0]+' → 商品內頁',href:detail+'#'+(spec.area==='catalogue'?'product-catalogue-title':spec.anchor)}
  return spec.area==='detail'?[example]:[item,example]
 }).map(item=>({...item,url:link(item.href)}))
}
function openPhone(url:string){
 previewError.value=''
 preview.value=url
}
</script>
<template>
 <section v-if="report.summary.length" class="publication-impact">
  <h3>本次發布影響範圍</h3>
  <p class="cms-field-help">只預覽本次發布的修改。以下列出使用位置及代表頁，其他草稿會保留。預覽連結有效 5 分鐘。</p>
  <article v-for="(field,index) in report.summary" :key="index">
   <strong>{{ field.label }}</strong>
   <p v-if="field.included">套用至 {{ field.included.join('、') || '無' }}</p>
   <p v-else>{{ [...new Set(field.targets.map((t:any)=>t.label.split(' → ')[0]))].join('、') || '目前沒有公開使用位置' }}</p>
   <p v-if="field.retained?.length">保留自訂值 · {{ field.retained.join('、') }}</p>
   <p v-if="field.hidden?.length">未顯示此欄位 · {{ field.hidden.join('、') }}</p>
   <details v-if="field.targets.length||field.unchanged?.length">
    <summary>查看詳情及預覽</summary>
    <div v-for="(item,i) in rows(field)" :key="i" class="impact-link">
     <span>{{ item.label }}{{ item.retained?'（保留自訂）':'' }}</span>
     <template v-if="item.url">
      <a :href="item.url" target="_blank" rel="noopener noreferrer">桌機預覽 ↗</a>
      <button type="button" @click="openPhone(item.url)">手機預覽</button>
     </template>
    </div>
   </details>
  </article>
  <div v-if="preview">
   <button type="button" class="cms-button" @click="preview=''">關閉手機預覽</button>
   <p v-if="previewError" role="alert" class="cms-error">{{ previewError }}</p>
   <iframe ref="frame" title="本次發布手機預覽" :src="preview" width="390" height="570" />
  </div>
 </section>
</template>
<style scoped>
.publication-impact { padding-block:16px; overflow-wrap:anywhere }
.publication-impact article { padding:12px 0; border-top:1px solid #e8e4de }
.publication-impact iframe { max-width:100%; margin:12px auto }
.impact-link { display:flex; flex-wrap:wrap; gap:12px; padding:8px 0 }
.impact-link span { flex:1 1 180px }
.impact-link :is(a,button) { text-decoration:underline; color:#735321 }
</style>
