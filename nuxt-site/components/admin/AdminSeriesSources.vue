<script setup lang="ts">
import {libraryIndex,sourceFor,sourceValue} from '~/shared/cms/series-sources.mjs'

const props=defineProps<{kind:string;title:string;rows:any[];min:number}>()
const emit=defineEmits<{update:[rows:any[]]}>()
const {api,message}=useCmsAdmin()
const isCase=computed(()=>props.kind==='cases')
const noun=computed(()=>isCase.value?'案例':'商品')
const search=ref(''), picking=ref<number|null>(null), limit=ref(20)
watch([search,picking],()=>{limit.value=20})
const {data,error,status,refresh}=await useAsyncData('cms-series-'+(isCase.value?'cases':'products'),
 ()=>api(isCase.value?'case-library':'series-products') as Promise<any[]>,{server:false})
const library=computed(()=>libraryIndex(isCase.value?[]:data.value||[],isCase.value?data.value||[]:[]))
const source=(row:any)=>sourceFor(props.kind,row,library.value)
const label=(row:any)=>typeof row==='string'?row:row.title||[row.model,row.name].filter(Boolean).join(' ')
const current=computed(()=>props.rows.map(row=>source(row)))
const choices=computed(()=>{
 const taken=new Set(current.value.map(row=>row?.route))
 const term=search.value.trim().toLowerCase()
 return (data.value||[]).filter(row=>!taken.has(row.route)&&
  (isCase.value?row.image:props.kind==='suite'?library.value.models.get(row.model):row.image)&&
  [label(row),row.store,row.brand].join(' ').toLowerCase().includes(term))
})
function choose(row:any){
 const index=picking.value
 if(index===null)return
 const next=props.rows.slice()
 next.splice(index,1,sourceValue(props.kind,row))
 emit('update',next)
 picking.value=null
}
function move(i:number,delta:number){
 const next=props.rows.slice()
 next.splice(i+delta,0,...next.splice(i,1))
 emit('update',next)
}
function open(index:number){search.value='';picking.value=index}
</script>
<template>
 <section class="cms-fields" :aria-label="title">
  <strong>{{ title }}（{{ rows.length }}）</strong>
  <p class="cms-field-help">{{ isCase?'僅列出已發布且有封面的案例。':'商品資料由外部系統同步。' }}此處只調整選取項目與順序。待重新選取的舊資料會保留原顯示。</p>
  <p v-if="status==='pending'" role="status">正在讀取{{ noun }}…</p>
  <div v-if="error" role="alert" class="cms-error">{{ message(error) }} <button type="button" class="cms-button" @click="refresh()">重試</button></div>
  <article v-for="(row,i) in rows" :key="i" class="source-row">
   <div class="source-label">
    <AdminThumbnail v-if="current[i]?.image||row.image" :src="current[i]?.image||row.image" :alt="label(current[i]||row)" />
    <div><strong>{{ label(current[i]||row) }}</strong>
     <p v-if="status==='success'" class="cms-field-help">{{ current[i]?(isCase?'案例庫帶入':'外部系統同步'):'待重新選取' }} · 唯讀</p>
    </div>
   </div>
   <div class="cms-actions">
    <button type="button" class="cms-button" :disabled="status!=='success'" @click="open(i)">更換{{ noun }}</button>
    <button type="button" class="cms-button" :disabled="!i" @click="move(i,-1)">上移</button>
    <button type="button" class="cms-button" :disabled="i===rows.length-1" @click="move(i,1)">下移</button>
    <button type="button" class="cms-button" :disabled="rows.length<=min" @click="emit('update',rows.filter((_,index)=>index!==i))">移除</button>
   </div>
  </article>
  <button type="button" class="cms-button" :disabled="status!=='success'" @click="open(rows.length)">新增{{ noun }}</button>
  <AdminDialog :open="picking!==null" :title="'選擇'+noun" @close="picking=null">
   <div v-if="picking!==null" class="cms-fields">
    <label class="cms-field">搜尋{{ isCase?'案例或門市':'品牌、型號或商品名稱' }}<input v-model="search" type="search" /></label>
    <p v-if="!choices.length">沒有符合條件的{{ noun }}。</p>
    <button v-for="row in choices.slice(0,limit)" :key="row.route" type="button" class="cms-button source-label" @click="choose(row)">
     <AdminThumbnail v-if="row.image" :src="row.image" alt="" />
     {{ row.brand?.toUpperCase()||row.store }} {{ label(row) }}
    </button>
    <button v-if="limit<choices.length" type="button" class="cms-button" @click="limit+=20">顯示更多（還有 {{ choices.length-limit }} 筆）</button>
   </div>
  </AdminDialog>
 </section>
</template>
<style scoped>
.source-row{display:grid;gap:8px;padding:12px 0;border-bottom:1px solid var(--cms-line)}
.source-label{display:flex;align-items:center;justify-content:flex-start;gap:10px;text-align:left;white-space:normal;overflow-wrap:anywhere;height:auto}
.source-label :deep(img){width:56px;height:44px;object-fit:contain}
</style>
