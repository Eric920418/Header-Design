<script setup lang="ts">
import {destinationGroups,destinationName} from '~/shared/cms/navigation.mjs'

const {data:workspaces}=useNuxtData<any[]>('cms-workspaces')
const {data:sitePages}=useNuxtData<any[]>('cms-pages')
const props=defineProps<{modelValue:string;label:string;invalid?:boolean;describedby?:string;autoDestination?:boolean;readonly?:boolean;destinationScope?:'news-categories'|'series';directUrl?:boolean}>()
const emit=defineEmits<{'update:modelValue':[value:string|undefined]}>()
const groups=computed(()=>destinationGroups(sitePages.value||[],workspaces.value||[],props.destinationScope))
const custom=ref(false)
const selected=computed(()=>{
 if(props.autoDestination&&!props.modelValue)return 'default'
 if(!props.modelValue)return ''
 return (!props.destinationScope&&props.modelValue==='/')||groups.value.some(group=>group.links.some(page=>page.href===props.modelValue))?props.modelValue:'current'
})
const currentName=computed(()=>destinationName(props.modelValue,destinationGroups(sitePages.value||[],workspaces.value||[])))
function choose(event:Event){
 const value=(event.target as HTMLSelectElement).value
 custom.value=value==='custom'
 if(!custom.value&&value!=='current')emit('update:modelValue',value==='default'?undefined:value)
}
function updateUrl(event:Event){
 const value=(event.target as HTMLInputElement).value
 custom.value=true
 emit('update:modelValue',props.autoDestination&&!value?undefined:value)
}
</script>
<template>
 <div class="cms-field" :role="directUrl?'group':undefined" :aria-label="directUrl?label:undefined">
  <template v-if="directUrl"><strong>{{ label }}</strong><label>連結網址<input type="text" inputmode="url" :value="modelValue" :readonly="props.readonly" :aria-invalid="invalid" :aria-describedby="describedby" placeholder="https://…" @input="updateUrl" /></label></template>
  <label v-else-if="props.readonly">{{ label }}<input :value="modelValue" readonly :aria-describedby="describedby" /></label>
  <label v-else>{{ label }}
   <select :aria-invalid="invalid" :aria-describedby="describedby" :value="custom?'custom':selected" @change="choose">
    <option value="" disabled>{{ destinationScope==='series'?'選擇已發布系列':destinationScope==='news-categories'?'選擇消息分類頁':'選擇官網頁面' }}</option>
    <option v-if="autoDestination" value="default">沿用既有連結</option>
    <option v-if="!destinationScope" value="/">首頁</option>
    <option v-if="selected==='current'" value="current">{{ currentName }}</option>
    <optgroup v-for="group in groups" :key="group.key" :label="group.label">
     <option v-for="page in group.links" :key="page.href" :value="page.href">{{ page.title }}</option>
    </optgroup>
    <option v-if="destinationScope!=='series'" value="custom">自行輸入連結</option>
   </select>
  </label>
  <label v-if="destinationScope==='series'&&modelValue">系列內頁網址<input :value="modelValue" readonly /></label>
  <label v-if="destinationScope!=='series'&&!directUrl&&(custom||selected==='current')&&!props.readonly">連結網址
   <input :aria-invalid="invalid" :aria-describedby="describedby" :value="modelValue" placeholder="https://…、tel:… 或 mailto:…" @input="updateUrl" />
  </label>
  <p v-if="destinationScope==='series'" class="cms-field-help">選擇已發布的系列，系統會自動帶入內頁網址。{{ selected==='current'?'目前連結未對應已發布系列，請重新選擇。':'' }}</p>
  <p v-if="!directUrl&&!modelValue&&autoDestination" class="cms-field-help">沿用官網原本連結，尚未另外設定。</p>
 </div>
</template>
