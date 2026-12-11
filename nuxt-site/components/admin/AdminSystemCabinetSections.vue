<script setup lang="ts">
import {pageFieldValue} from '~/shared/cms/page-editors.mjs'
import {systemCabinetDocument,systemCabinetSectionsPath,systemCabinetSections,systemCabinetSectionDefinition,systemCabinetSectionTitle,systemCabinetContentSchema} from '~/shared/cms/system-cabinet-sections.mjs'
const props=defineProps<{body:any;schema:any;bodies:any;groups:any[];openGroup?:string}>()
const emit=defineEmits<{'update:modelValue':[value:any[]];'update:field':[field:any,value:any];'section-focus':[value:any]}>()
const rows=computed<any[]>(()=>systemCabinetSections(props.body)),state=inject<any>('cms-item-selections',ref({})),root=ref<HTMLElement>(),errors=inject<any>('cms-field-errors',ref([])),expanded=ref(false)
const scope=systemCabinetDocument+':'+systemCabinetSectionsPath,hintId=useId()
const error=computed(()=>errors.value.filter((issue:any)=>issue.documentId===systemCabinetDocument&&(issue.path===systemCabinetSectionsPath||issue.path.startsWith(systemCabinetSectionsPath+'.'))).map((issue:any)=>issue.message).join('；'))
const hasContentError=computed(()=>!!error.value||errors.value.some((issue:any)=>props.groups.some(group=>group.fields.some((field:any)=>field.documentId===issue.documentId&&(issue.path===field.path||issue.path.startsWith(field.path+'.'))))))
function group(section:any){return props.groups.find(g=>g.key===systemCabinetSectionDefinition(section)?.group)}
function select(row:any){
 const source=group(row.value)
 emit('section-focus',{group:source?.key||'',documentId:source?.fields[0]?.documentId||systemCabinetDocument,path:source?.fields[0]?.path||`${systemCabinetSectionsPath}.${row.index}.content`})
}
function open(groupKey=''){
 expanded.value=true
 const row=groupKey?rows.value.find(section=>systemCabinetSectionDefinition(section)?.group===groupKey):undefined
 if(row){state.value={...state.value,[scope]:row.id};select({value:row,index:rows.value.indexOf(row)})}
 nextTick(()=>root.value?.querySelector<HTMLElement>('.cms-item-editor-heading,.cms-items-tools button')?.focus())
}
function openPath(path:string){const match=/^articleSections\.(\d+)/.exec(path);if(!match)return;const row=rows.value[Number(match[1])];if(row){expanded.value=true;state.value={...state.value,[scope]:row.id};select({value:row,index:Number(match[1])})}}
watch([()=>state.value[scope],()=>rows.value.map(section=>section.id).join('\0')],([key])=>{const row=rows.value.find(section=>section.id===key);if(row)select({value:row,index:rows.value.indexOf(row)})},{flush:'post'})
watch(()=>props.openGroup,value=>{if(value)open(value)},{immediate:true})
watch(hasContentError,value=>{if(value)expanded.value=true},{immediate:true})
defineExpose({open,openPath})
</script>
<template>
 <section ref="root" class="cms-knowledge-article-sections cms-system-cabinet-sections" :data-cms-document="systemCabinetDocument" :data-cms-path="systemCabinetSectionsPath" tabindex="-1" :aria-invalid="!!error" :aria-describedby="error?hintId:undefined">
  <details class="cms-secondary cms-system-cabinet-content" :open="expanded" @toggle="expanded=($event.target as HTMLDetailsElement).open">
   <summary>文章內文 <span class="cms-count">{{ rows.length }}</span></summary>
  <AdminItems hide-heading :model-value="rows" :schema="schema" :document-id="systemCabinetDocument" :path="systemCabinetSectionsPath" :display-name="section=>systemCabinetSectionTitle(section,body)" @update:model-value="emit('update:modelValue',$event)">
   <template #editor="{row}">
    <div v-if="group(row.value)" class="cms-fields" :data-position-group="group(row.value).key">
     <AdminFields v-for="field in group(row.value).fields" :key="field.documentId+':'+field.path" :model-value="pageFieldValue(bodies,field)" :schema="field.schema" :document-id="field.documentId" :path="field.path" :label="field.schema.type==='object'?field.label:undefined" @update:model-value="emit('update:field',field,$event)" />
    </div>
    <AdminFields v-else :model-value="row.value.content" :schema="systemCabinetContentSchema" :document-id="systemCabinetDocument" :path="`${systemCabinetSectionsPath}.${row.index}.content`" @update:model-value="emit('update:modelValue',rows.map((section,index)=>index===row.index?{...section,content:$event}:section))" />
   </template>
  </AdminItems>
  <p v-if="error" :id="hintId" class="cms-inline-error" role="alert">{{ error }}</p>
  </details>
 </section>
</template>
