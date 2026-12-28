<script setup lang="ts">
import { galleryCaseRoute, galleryCaseLabel, galleryCaseEntry } from '~/shared/cms/gallery-cases.mjs'
import { caseSourceDisplayLabel } from '~/shared/cms/case-management.mjs'
const props=defineProps<{modelValue:any[];label:string;schema:any;documentId?:string;path?:string}>()
const sourceRow=(row:any)=>library.value.find(item=>item.slug===row.slug)
onMounted(load)
const selections=inject<any>('cms-item-selections',ref({})),workbench=inject<any>('cms-workbench',null)
const listSchema=computed(()=>({...props.schema,label:props.label,min:1,rowLabel:'store',rowImage:'image'}))
const emit=defineEmits<{'update:modelValue':[value:any[]]}>()
const {api,message}=useCmsAdmin()
const hintId=useId()
const picking=ref<number|null>(null),library=ref<any[]>([]),loading=ref(false),error=ref(''),query=ref(''),page=ref(1),openSlug=ref('')
const filtered=computed(()=>library.value.filter(i=>`${i.store} ${i.title} ${i.slug} ${i.source} ${caseSourceDisplayLabel(i.source)}`.toLowerCase().includes(query.value.trim().toLowerCase())))
const selected=computed(()=>new Set(props.modelValue.filter((_,index)=>index!==picking.value).map(i=>i.slug)))
watch(query,()=>page.value=1)
async function load(){loading.value=true;error.value='';try{library.value=await api('case-library')}catch(e){error.value=message(e)}finally{loading.value=false}}
function open(index:number,event:Event){(event.currentTarget as HTMLButtonElement).focus();query.value='';page.value=1;picking.value=index;void load()}
function choose(option:any){if(selected.value.has(option.slug)||!option.image)return;const entry=galleryCaseEntry(option),next=[...props.modelValue];if(picking.value===-1)next.push(entry);else if(picking.value!==null)next[picking.value]=entry;else return;emit('update:modelValue',next);openSlug.value=entry.slug;const scope=props.documentId+':'+props.path;selections.value[scope]=entry.slug;if(workbench){workbench.focused.value=scope;workbench.editing.value=scope}picking.value=null}
function setImage(index:number,image:string){emit('update:modelValue',props.modelValue.map((item,i)=>i===index?{...item,image}:item))}
function move(index:number,step:number){const next=[...props.modelValue],other=index+step;if(other<0||other>=next.length)return;[next[index],next[other]]=[next[other],next[index]];emit('update:modelValue',next)}
function remove(index:number){if(props.modelValue.length>1&&window.confirm('移除這個首頁案例？儲存並更新官網後才會生效。'))emit('update:modelValue',props.modelValue.filter((_,i)=>i!==index))}
</script>

<template>
  <p v-if="error&&picking===null" role="alert" class="cms-error">{{ error }}</p>
  <section class="cms-home-cases"  :aria-label="'首頁'+label">
    <AdminItems :model-value="modelValue" :schema="listSchema" :document-id="documentId" :path="path" @update:model-value="emit('update:modelValue',$event)">
      <template #add><button type="button" class="cms-button" @click="open(-1,$event)">新增案例</button></template>
      <template #editor="{row}">
        <div class="cms-actions"><button type="button" class="cms-button" @click="open(row.index,$event)">更換案例</button><a :href="sourceRow(row.value)?.route||galleryCaseRoute(row.value)" target="_blank" rel="noopener noreferrer" class="cms-button">查看案例 ↗</a></div>
        <div class="cms-fields cms-home-case-fields cms-card-fields">
          <label v-if="sourceRow(row.value)?.title||row.value.title" class="cms-field">{{ listSchema.item.fields.title.label }}<input :value="sourceRow(row.value)?.title||row.value.title" readonly /></label>
          <label v-if="sourceRow(row.value)?.store||row.value.store" class="cms-field">{{ listSchema.item.fields.store.label }}<input :value="sourceRow(row.value)?.store||row.value.store" readonly /></label>
          <p class="cms-field-help">名稱與連結由案例庫帶入，換圖只影響首頁。</p>
          <AdminFields :model-value="row.value.image" :schema="listSchema.item.fields.image" :document-id="documentId" :path="`${path}.${row.index}.image`" label="image" @update:model-value="setImage(row.index,$event)" />
          <label class="cms-field" :data-cms-document="documentId" :data-cms-path="`${path}.${row.index}.route`">{{ listSchema.item.fields.route.label }}<input :value="sourceRow(row.value)?.route||galleryCaseRoute(row.value)" readonly /></label>
        </div>
      </template>
    </AdminItems>
    <AdminDialog :open="picking!==null" :title="picking===-1?'新增案例':'更換案例'" wide @close="picking=null">
      <div class="cms-content-tools"><label class="cms-search"><input v-model="query" aria-label="搜尋案例庫" placeholder="搜尋門市或案例名稱" /></label><button class="cms-button" :disabled="loading" @click="load">重新整理</button></div>
      <p v-if="error" class="cms-error" role="alert">{{ error }}</p>
      <p v-if="loading" role="status">正在載入已發布案例…</p>
      <template v-else-if="!error">
        <p class="cms-field-help">在此挑選首頁要顯示的已發布案例。已選案例不能重複加入；原始資料未提供門市時，選取後可補填。</p>
        <div class="cms-media-grid cms-case-library">
          <article v-for="option in filtered.slice((page-1)*12,page*12)" :key="option.slug" class="cms-case-option">
            <button type="button" class="cms-media-card" :class="{selected:selected.has(option.slug)}" :disabled="selected.has(option.slug)||!option.image" :aria-label="`選取${galleryCaseLabel(option)}`" @click="choose(option)">
              <div class="cms-media-photo"><AdminImage v-if="option.image" :src="option.image" :alt="option.title||option.store" /><span v-else class="cms-pdf-tile">尚未設定圖片</span></div>
              <div class="cms-media-caption"><strong>{{ option.title||option.store }}</strong><span>{{ option.store||'未提供門市名稱' }}</span><span>{{ caseSourceDisplayLabel(option.source) }}{{ selected.has(option.slug)?' · 已選取':'' }}</span></div>
            </button>
            <a :href="option.route" target="_blank" rel="noopener noreferrer" class="cms-case-option-link">查看案例 ↗</a>
          </article>
        </div>
        <p v-if="!filtered.length" class="cms-empty">沒有符合的已發布案例。</p>
        <div v-if="filtered.length>12" class="cms-actions cms-pagination"><button type="button" class="cms-button" :disabled="page===1" @click="page--">上一頁</button><span>{{ page }} / {{ Math.ceil(filtered.length/12) }}</span><button type="button" class="cms-button" :disabled="page*12>=filtered.length" @click="page++">下一頁</button></div>
      </template>
    </AdminDialog>
  </section>
</template>
