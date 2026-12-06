<script setup lang="ts">
import {GripVertical,Plus} from 'lucide-vue-next'
import {caseSources,caseSourceDisplayLabel,caseManagementRows,filterCaseManagement,storeCaseManagementLink} from '~/shared/cms/case-management.mjs'
import {pageEditorLink} from '~/shared/cms/page-editors.mjs'
const props=defineProps<{library:any[];customRows:any[];publishedCustom:any[];choose:(row:any,edit?:boolean,openPosition?:boolean)=>void;add:()=>void;reorder:(from:number,to:number)=>void;publication:(row:any)=>any}>()
const route=useRoute(),workbench=inject<any>('cms-workbench'),sourceId=useId(),searchId=useId()
const source=ref(caseSources.includes(String(route.query.caseSource))?String(route.query.caseSource):'')
const search=ref(typeof route.query.caseQuery==='string'?route.query.caseQuery:'')
const page=ref(Number.isSafeInteger(Number(route.query.casePage))&&Number(route.query.casePage)>0?Number(route.query.casePage):1),pageSize=6,dragged=ref<number|null>(null),returning=ref(false)
const all=computed(()=>caseManagementRows(props.library,props.customRows,props.publishedCustom))
const filtered=computed(()=>filterCaseManagement(all.value,source.value,search.value))
const pages=computed(()=>Math.max(1,Math.ceil(filtered.value.length/pageSize)))
const visible=computed(()=>filtered.value.slice((page.value-1)*pageSize,page.value*pageSize))
const state=computed(()=>({source:source.value,search:search.value,page:page.value}))
const sourceOptions=[
 {value:'',label:'全部來源',help:'查看所有來源的案例與草稿'},
 {value:'門市案例',label:caseSourceDisplayLabel('門市案例'),help:'在「服務 → 門市案例」編輯'},
 {value:'自建案例',label:caseSourceDisplayLabel('自建案例'),help:'按「新增案例」建立，在這裡編輯'},
 {value:'系統同步',label:caseSourceDisplayLabel('系統同步'),help:'由外部系統帶入，回原系統修改'},
]
const selected=(row:any)=>workbench?.selection.value?.value?.id===row.slug||workbench?.selection.value?.value?.slug===row.slug
const sortable=computed(()=>source.value==='自建案例'&&!search.value.trim()&&!workbench?.busy.value)
function choose(row:any,openPosition=true){
 if(row.customRow){props.choose(row.customRow,false,openPosition);return}
 if(!workbench)return
 workbench.editing.value='';workbench.focused.value='case-library'
 workbench.selection.value={scope:'case-library',caption:row.title,image:row.image,source:row.source,value:{...row,id:row.slug},documentId:row.source==='門市案例'?'data-storeCases':'catalog-cases',path:row.source==='門市案例'?'storeCases':'items',index:-1,href:row.route}
 if(openPosition)workbench.select?.(false)
}
async function addCase(){source.value='自建案例';search.value='';props.add();await nextTick();page.value=Math.floor(Math.max(0,props.customRows.length-1)/pageSize)+1}
function moveCase(from:number,to:number){
 if(!sortable.value||to<0||to>=props.customRows.length)return
 props.reorder(from,to);page.value=Math.floor(to/pageSize)+1
 nextTick(()=>document.querySelector<HTMLElement>('.cms-case-manager-row.is-selected .cms-case-order')?.focus())
}
function drop(event:DragEvent,row:any){
 if(sortable.value&&row.customRow&&dragged.value!==null&&event.dataTransfer?.getData('text/plain')==='cms-custom-case:'+dragged.value)moveCase(dragged.value,row.customRow.index)
 dragged.value=null
}
watch([source,search],()=>page.value=1)
watch(pages,count=>{if(page.value>count)page.value=count},{immediate:true})
watch(()=>workbench?.editing.value,async (editing,previous)=>{
 if(editing||!previous)return
 const row=all.value.find(selected)
 if(!row?.customRow)return
 returning.value=true
 if(source.value&&source.value!==row.source)source.value=row.source
 if(!filterCaseManagement([row],source.value,search.value).length)search.value=''
 await nextTick()
 const index=filtered.value.findIndex((item:any)=>item.key===row.key)
 if(index>=0){page.value=Math.floor(index/pageSize)+1;props.choose(row.customRow,false,false)}
 await nextTick();returning.value=false
 document.querySelector<HTMLElement>('.cms-case-manager-row.is-selected .cms-item-open')?.focus()
})
watch([visible,()=>workbench?.focused.value,()=>workbench?.editing.value],()=>{if(returning.value||workbench?.editing.value)return;if(!visible.value.length){if(workbench)workbench.selection.value=null;return}if(!visible.value.some(selected))choose(visible.value[0],false)},{immediate:true})
</script>
<template>
 <section class="cms-case-manager-list" aria-label="全部案例管理">
  <div class="cms-items-tools"><strong>全部案例 <span class="cms-count">{{ all.length }}</span></strong><button type="button" class="cms-button cms-button-gold" @click="addCase"><Plus :size="16" />新增案例</button></div>
  <fieldset class="cms-case-source-filter">
   <legend>依案例來源篩選</legend>
   <div class="cms-case-source-options">
    <label v-for="option in sourceOptions" :key="option.value" class="cms-case-source-option" :class="{'is-current':source===option.value}">
     <input v-model="source" type="radio" :name="sourceId" :value="option.value" :aria-describedby="sourceId+'-'+(option.value||'all')" />
     <span class="cms-case-source-name">{{ option.label }} <span class="cms-count">{{ option.value?all.filter(row=>row.source===option.value).length:all.length }}</span></span>
     <small :id="sourceId+'-'+(option.value||'all')">{{ option.help }}</small>
    </label>
   </div>
  </fieldset>
  <aside class="cms-case-home-guide" :aria-labelledby="sourceId+'-home'">
   <strong :id="sourceId+'-home'">首頁「設計案例」另外挑選</strong>
   <p>三種來源的已發布案例，都可另外選進首頁並排序。</p>
   <NuxtLink :to="pageEditorLink('home',route.query,'home:設計案例')" class="cms-button">設定首頁「設計案例」 →</NuxtLink>
  </aside>
  <div class="cms-field"><label :for="searchId">搜尋案例</label><input :id="searchId" v-model="search" type="search" aria-label="搜尋案例標題或門市" placeholder="輸入案例標題或門市名稱" /></div>
  <p class="cms-field-help">{{ caseSourceDisplayLabel(source)||'全部來源' }} · 共 {{ filtered.length }} 筆</p>
  <div class="cms-case-manager-rows">
   <article v-for="row in visible" :key="row.key" :data-row-key="row.customRow?.key" class="cms-case-manager-row" :class="{'is-selected':selected(row)}" @dragover.prevent @drop.prevent="drop($event,row)">
    <button type="button" class="cms-item-open" :aria-pressed="selected(row)" @click="choose(row)"><AdminThumbnail :src="row.image" :alt="row.title+'封面'" /><span><strong>{{ row.title||'尚未命名的案例' }}</strong><small v-if="row.store">{{ row.store }}</small></span></button>
    <div class="cms-case-manager-meta"><span class="cms-case-source">{{ caseSourceDisplayLabel(row.source) }}</span><span class="cms-publication-status">{{ row.customRow?publication(row.customRow).label:row.draftRemoved?'草稿已移除，官網仍顯示':'官網已刊登' }}</span></div>
    <div class="cms-case-manager-actions">
     <NuxtLink v-if="row.source==='門市案例'" :to="storeCaseManagementLink(row,route.query,state)" class="cms-button">編輯門市案例</NuxtLink>
     <button v-else-if="row.customRow" type="button" class="cms-button cms-item-edit" @click="props.choose(row.customRow,true)">編輯案例</button>
     <small v-else>{{ row.draftRemoved?'已從草稿移除':'請回原系統修改' }}</small>
     <template v-if="row.customRow&&source==='自建案例'">
      <button type="button" class="cms-case-order" :draggable="sortable" :disabled="!sortable" :aria-label="row.title+'，第 '+(row.customRow.index+1)+' 位；按上下方向鍵調整順序'" @dragstart="dragged=row.customRow.index;$event.dataTransfer?.setData('text/plain','cms-custom-case:'+dragged)" @dragend="dragged=null" @keydown.up.prevent="sortable&&moveCase(row.customRow.index,row.customRow.index-1)" @keydown.down.prevent="sortable&&moveCase(row.customRow.index,row.customRow.index+1)"><GripVertical :size="15" />{{ row.customRow.index+1 }}</button>
     </template>
    </div>
   </article>
   <p v-if="!filtered.length" class="cms-empty">{{ search?'找不到符合的案例。':source==='自建案例'?'尚未從本後台新增案例，請點選「新增案例」。':'目前沒有這個來源的案例。' }}</p>
  </div>
  <div class="cms-list-footer"><span>共 {{ filtered.length }} 筆<template v-if="filtered.length"> · 顯示 {{ (page-1)*pageSize+1 }}–{{ Math.min(page*pageSize,filtered.length) }} 筆</template></span><div v-if="pages>1" class="cms-actions"><button type="button" class="cms-button" :disabled="page===1" @click="page--">上一頁</button><button type="button" class="cms-button" :disabled="page===pages" @click="page++">下一頁 ›</button></div></div>
  <p v-if="source==='自建案例'" class="cms-field-help">拖曳序號或按上下方向鍵調整本後台新增案例的順序。搜尋時請先清除關鍵字。</p>
 </section>
</template>

<style scoped>
.cms-case-source-filter{min-width:0;margin:0;padding:0;border:0;}
.cms-case-source-filter legend{margin-bottom:8px;padding:0;font-size:13px;font-weight:600;}
.cms-case-source-options{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:8px;}
.cms-case-source-option{display:grid;grid-template-columns:16px minmax(0,1fr);align-content:start;gap:5px 8px;min-width:0;margin:0;padding:10px;border:1px solid var(--cms-line);border-radius:6px;background:#fff;cursor:pointer;}
.cms-case-source-option.is-current{border-color:var(--cms-gold);background:#fff8e8;}
.cms-case-source-option:focus-within{outline:2px solid var(--cms-gold);outline-offset:2px;}
.cms-case-source-option input{width:16px;min-width:16px;height:16px;min-height:16px;margin:3px 0 0;padding:0;accent-color:var(--cms-gold);}
.cms-case-source-name{font-size:13px;font-weight:600;line-height:1.6;overflow-wrap:anywhere;}
.cms-case-source-option small{grid-column:2;color:var(--cms-muted);font-size:12px;line-height:1.6;overflow-wrap:anywhere;}
.cms-case-home-guide{display:grid;justify-items:start;gap:6px;padding:12px;border:1px solid var(--cms-line);border-radius:6px;background:#f7f7f5;}
.cms-case-home-guide strong{font-size:13px;line-height:1.6;}
.cms-case-home-guide p{margin:0;color:var(--cms-muted);font-size:12px;line-height:1.6;}
.cms-case-home-guide .cms-button{min-height:40px;font-size:12px;white-space:normal;}
</style>
