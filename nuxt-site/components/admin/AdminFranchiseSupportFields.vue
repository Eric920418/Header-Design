<script setup lang="ts">
import {franchiseSupportParts,updateFranchiseSupportPart} from '~/shared/cms/franchise-support.mjs'
const keys=['heading','emphasis','description'] as const
type SupportKey=typeof keys[number]
const props=defineProps<{modelValue:any;originalValue?:any;schema:any;documentId?:string;path:string}>()
const emit=defineEmits<{'update:modelValue':[value:any]}>()
const index=computed(()=>Number(props.path.split('.').at(-1)))
const initial=shallowRef({...props.modelValue})
watch(()=>props.path,()=>initial.value={...props.modelValue})
const parts=computed(()=>franchiseSupportParts(props.modelValue,index.value))
function update(key:SupportKey,value:string){emit('update:modelValue',updateFranchiseSupportPart(props.modelValue,index.value,key,value,props.originalValue||initial.value))}
</script>
<template>
 <div class="cms-support-editor"><p class="cms-field-help">這三個欄位分別對應官網的白色標題、金色文字與下方說明，不會因為輸入驚嘆號而重新分段。</p>
 <AdminFields v-for="key in keys" :key="key" :model-value="parts[key]" :schema="schema.fields[key]" :document-id="documentId" :path="path+'.'+key" @update:model-value="update(key,$event)" />
 </div>
</template>
