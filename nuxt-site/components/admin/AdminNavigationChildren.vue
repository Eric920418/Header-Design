<script setup lang="ts">
import {submenuLabel,updateSubmenu,withoutSeriesMenuLabel,headerSeriesFields} from '~/shared/cms/header-submenus.mjs'
const props=defineProps<{modelValue:any[];schema:any;documentId?:string;path?:string}>()
const emit=defineEmits<{'update:modelValue':[value:any[]]}>()
const selected=ref<number|null>(null),root=ref<HTMLElement>(),errors=inject<any>('cms-field-errors',ref([]))
const active=computed(()=>selected.value===null?null:props.modelValue[selected.value]),base=computed(()=>`${props.path}.${selected.value}`)
const route=useRoute()
const messages=computed(()=>errors.value.filter((e:any)=>e.documentId===props.documentId&&(e.path===props.path||e.path===base.value||['label','displayLabel','external'].some(key=>e.path===base.value+'.'+key))).map((e:any)=>e.message))
function change(key:string,value:any){if(selected.value!==null)emit('update:modelValue',updateSubmenu(props.modelValue,selected.value,key,value,props.schema.originalItems||[]))}
function open(index:number){selected.value=index;nextTick(()=>root.value?.querySelector<HTMLElement>('.cms-nav-submenu-heading')?.focus())}
function back(){const index=selected.value;selected.value=null;nextTick(()=>root.value?.querySelector<HTMLButtonElement>(`[data-submenu-index="${index}"]`)?.focus())}
watch(()=>props.path,()=>selected.value=null)
watch(()=>route.query.submenu,value=>{if(value==='series')open(0)},{immediate:true})
watch(()=>errors.value,issues=>{if(issues.some((e:any)=>e.documentId===props.documentId&&headerSeriesFields.includes(e.path))){selected.value=0;return}const issue=issues.find((e:any)=>e.documentId===props.documentId&&e.path.startsWith(props.path+'.'));if(!issue)return;const index=Number(issue.path.slice((props.path||'').length+1).split('.')[0]);if(Number.isInteger(index)&&props.modelValue[index])selected.value=index},{immediate:true})
</script>
<template>
 <section ref="root" class="cms-nav-submenus" aria-label="子選單設定">
  <h3>子選單設定 <span class="cms-count">{{ modelValue.length }}</span></h3>
  <p class="cms-field-help">依官網順序設定選單名稱與導向。文章、案例及型錄 PDF 請到各內容管理單元維護。</p>
  <div class="cms-item-list">
   <div v-for="(child,index) in modelValue" :key="index" class="cms-nav-submenu-row" :class="{'is-selected':selected===index}">
    <span>{{ submenuLabel(child) }}</span><button type="button" class="cms-button" :data-submenu-index="index" :aria-label="'編輯子選單：'+submenuLabel(child)" @click="open(index)">編輯</button>
   </div>
  </div>
  <fieldset v-if="active" class="cms-fields cms-nav-submenu-editor" :data-cms-document="documentId" :data-cms-path="base">
   <div><h4 class="cms-nav-submenu-heading" tabindex="-1">編輯：{{ submenuLabel(active) }}</h4><button type="button" class="cms-button" @click="back">返回子選單清單</button></div>
   <label class="cms-field">子選單顯示文字<input :value="selected===0?submenuLabel(active):active.label" :data-cms-document="documentId" :data-cms-path="base+(selected===0?'.displayLabel':'.label')" :aria-invalid="!!messages.length" @input="change(selected===0?'displayLabel':'label',($event.target as HTMLInputElement).value)" /></label>
   <template v-if="selected===0"><p class="cms-field-help">此項使用既有品牌系列圖文選單；名稱同步用於桌機標題與手機展開項目。</p><AdminHeaderSeriesSettings :shared-name="active.displayLabel" @use-original-titles="emit('update:modelValue',withoutSeriesMenuLabel(modelValue))" /></template>
   <template v-else>
    <AdminFields :model-value="active.to||''" :schema="{...schema.item.fields.to,label:'子選單連結'}" :document-id="documentId" :path="base+'.to'" @update:model-value="change('to',$event)" />
    <label class="cms-checkbox"><input type="checkbox" :checked="!!active.external" :data-cms-document="documentId" :data-cms-path="base+'.external'" @change="change('external',($event.target as HTMLInputElement).checked)" />另開新分頁</label>
   </template>
  </fieldset>
  <p v-for="message in messages" :key="message" class="cms-inline-error" role="alert">{{ message }}</p>
 </section>
</template>
<style scoped>
.cms-nav-submenus{display:grid;gap:12px;min-width:0}.cms-nav-submenus h3{font-size:15px}.cms-nav-submenu-row{display:flex;align-items:center;gap:12px;justify-content:space-between;padding:8px;border-bottom:1px solid #ececf0;min-width:0}.cms-nav-submenu-row>span{overflow-wrap:anywhere}.cms-nav-submenu-row.is-selected{background:#fbf2e1}.cms-nav-submenu-row .cms-button{flex:none;min-height:44px}.cms-nav-submenu-editor{border:1px solid #e5d5b8;padding:12px;border-radius:6px}.cms-nav-submenu-editor>div{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap}.cms-nav-submenu-heading{font-size:15px;overflow-wrap:anywhere}
</style>
