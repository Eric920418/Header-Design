<script setup lang="ts">
function videoUrl(value:string){
 const url=value.trim()
 return url.startsWith(location.origin+'/media/')?url.slice(location.origin.length):url
}
import {seriesListKind} from '~/shared/cms/series-sources.mjs'
import {highlightedYears} from '~/shared/cms/preview-focus.mjs'
import {fixedDestinationName} from '~/shared/cms/link-settings.mjs'
import {auxiliarySettingsTitle,auxiliarySettingsHelp} from '~/shared/cms/auxiliary-labels.mjs'
import {imageReadingHelp} from '~/shared/cms/presentation.mjs'

const props=defineProps<{modelValue:any;schema:any;label?:string;path?:string;documentId?:string;errorPaths?:string[];hideLabel?:boolean}>()
const emit=defineEmits<{'update:modelValue':[value:any]}>()
const picker=ref(false),title=computed(()=>props.schema.label||'內容項目'),hintId=useId(),errors=inject<any>('cms-field-errors',ref([]))
const fieldError=computed(()=>errors.value?.filter((e:any)=>e.documentId===props.documentId&&([(props.path||'').replace(/^\./,''),...props.errorPaths||[]].includes(e.path)||props.schema.editor==='paragraph-text'&&e.path.startsWith(props.path+'.'))).map((e:any)=>e.message).join('；'))
const describedby=computed(()=>[props.schema.help?hintId+'-help':'',fieldError.value?hintId:''].filter(Boolean).join(' ')||undefined)
const fields=computed(()=>Object.entries(props.schema.fields||{}).filter(([key,s]:any)=>{
 if(props.documentId==='data-aboutUs'&&/^brandHistory\.\d+$/.test(props.path||'')&&['templateQuestion','summary'].includes(key)&&!highlightedYears.includes(props.modelValue?.year))return false
 return !Object.hasOwn(s,'fixed')&&!s.hidden
}) as [string,any][])
const contentFields=computed(()=>fields.value.filter(([,field])=>!field.imageReading||field.inlineReading))
const imageReadingGroups=computed(()=>{
 const groups=new Map<string,[string,any][]>()
 for(const entry of fields.value){
  const [,field]=entry
  if(!field.imageReading||field.inlineReading)continue
  const group=field.readingGroup||'圖片'
  if(!groups.has(group))groups.set(group,[])
  groups.get(group)!.push(entry)
 }
 return [...groups]
})
const asset=computed(()=>props.schema.format==='media'||['pdfUrl','brochureUrl','FRANCHISE_BROCHURE_URL'].includes(props.label||''))
const pdf=computed(()=>['pdfUrl','brochureUrl'].includes(props.label||'')||/PDF|型錄檔案/.test(title.value))
function set(key:string,value:any){
 const defaults=props.schema.fields?.src?.clearableImage?{src:'',alt:''}:{}
 const next={...defaults,...props.modelValue,[key]:value}
 if(value===undefined)delete next[key]
 emit('update:modelValue',props.schema.optional&&!Object.keys(next).length?undefined:next)
}
</script>
<template>
 <div class="cms-field-node" :class="{'cms-card-field':schema.cardField}" :data-cms-document="documentId" :data-cms-path="path">
 <AdminSharedField v-if="(schema.sharedCopy || schema.pavilionSource) && path && documentId" :schema="schema" :model-value="modelValue" :document-id="documentId" :path="path" @update:model-value="emit('update:modelValue',$event)" />
 <AdminArticleTable v-else-if="schema.editor==='article-table'||schema.editor==='material-table'" :model-value="modelValue" :document-id="documentId" :path="path" :legacy="schema.editor==='material-table'" @update:model-value="emit('update:modelValue',$event)" />
 <fieldset v-else-if="schema.type==='object'" class="cms-fields" :class="{'cms-card-fields':schema.cardEditor}">
  <legend v-if="label&&!schema.hideLegend">{{ title }}</legend>
  <AdminStoreLocation v-if="schema.editor==='store-location'" :model-value="modelValue" @update:model-value="emit('update:modelValue',$event)" />
  <template v-for="[key,field] in contentFields" :key="key">
   <details v-if="key==='cmsSettings'||key==='seo'" class="cms-secondary">
    <summary>顯示與搜尋引擎設定</summary>
    <AdminFields :model-value="modelValue?.[key]" :schema="field" :document-id="documentId" :label="key" :path="`${path?path+'.':''}${key}`" @update:model-value="set(key,$event)" />
   </details>
   <AdminFields v-else :model-value="modelValue?.[key]" :schema="field" :document-id="documentId" :label="key" :path="`${path?path+'.':''}${key}`" @update:model-value="set(key,$event)" />
  </template>
  <AdminHeroImages v-if="schema.editor==='hero-images'" :model-value="modelValue" :style="{'--hero-pan-x': Number(path?.split('.').at(-1)) % 2 === 1 ? '4%' : '-4%'}" @update:model-value="emit('update:modelValue',$event)" />
  <details v-for="[group,imageReadingFields] in imageReadingGroups" :key="group" class="cms-secondary cms-image-reading">
   <summary>{{ auxiliarySettingsTitle(group,group==='圖片') }}</summary>
   <p class="cms-field-help">{{ group==='圖片'?imageReadingHelp:auxiliarySettingsHelp(group) }}</p>
   <AdminFields v-for="[key,field] in imageReadingFields" :key="key" :model-value="modelValue?.[key]" :schema="field" :document-id="documentId" :label="key" :path="`${path?path+'.':''}${key}`" @update:model-value="set(key,$event)" />
  </details>
 </fieldset>
 <AdminSeriesSources v-else-if="seriesListKind(documentId,path)" :kind="seriesListKind(documentId,path)" :title="title" :rows="modelValue||[]" :min="schema.min||0" @update="emit('update:modelValue',$event)" />
 <AdminHomeCases v-else-if="schema.editor==='home-cases'" :model-value="modelValue" :schema="schema" :document-id="documentId" :path="path" :label="title" :invalid="!!fieldError" @update:model-value="emit('update:modelValue',$event)" />
 <AdminNavigationChildren v-else-if="schema.editor==='design-submenus'" :model-value="modelValue||[]" :schema="schema" :document-id="documentId" :path="path" @update:model-value="emit('update:modelValue',$event)" />
 <template v-else-if="schema.editor==='header-series-cards'">
  <AdminHeaderSeriesCards />
  <AdminItems v-if="modelValue?.length" :model-value="modelValue" :schema="{...schema,label:'自訂品牌圖文選單'}" :document-id="documentId" :path="path" @update:model-value="emit('update:modelValue',$event)" />
 </template>
 <AdminParagraphText v-else-if="documentId==='custom-cases'&&path?.endsWith('.description')" links :model-value="[modelValue||'']" :label="title" :readonly="schema.readOnly" :invalid="!!fieldError" :describedby="describedby" @update:model-value="emit('update:modelValue',$event.join('\n'))" />
 <AdminParagraphText :links="documentId==='custom-cases'||documentId==='data-storeCases'" v-else-if="schema.editor==='paragraph-text'" :model-value="modelValue||[]" :label="title" :readonly="schema.readOnly" :invalid="!!fieldError" :describedby="describedby" @update:model-value="emit('update:modelValue',$event)" />
 <template v-else-if="schema.type==='array'">
  <AdminImageBatch v-if="schema.item?.format==='media'&&!schema.fixedItems&&!schema.readOnly" :model-value="modelValue||[]" :max="schema.max" @update:model-value="emit('update:modelValue',$event)" />
  <AdminItems :model-value="modelValue||[]" :schema="schema" :document-id="documentId" :path="path" @update:model-value="emit('update:modelValue',$event)" />
 </template>
 <div v-else-if="schema.caseSlug" class="cms-field">
  <label>自訂案例網址<input type="text" autocomplete="off" :value="modelValue||''" :placeholder="schema.fallback" maxlength="160" :readonly="schema.readOnly" :aria-invalid="!!fieldError" :aria-describedby="describedby" @input="emit('update:modelValue',($event.target as HTMLInputElement).value.trim())" /></label>
  <p class="cms-field-help">{{ schema.readOnly?'自訂網址已發布並鎖定。':'只填最後一段，可用英數字、連字號與底線。留白使用原網址，自訂網址發布後鎖定。' }}</p>
  <code style="overflow-wrap:anywhere">/gallery/{{ modelValue||schema.fallback }}</code>
 </div>
 <AdminArticleUrl v-else-if="schema.articleSlug" :model-value="modelValue||''" :prefix="schema.articlePrefix" :readonly="schema.readOnly" :invalid="!!fieldError" :describedby="describedby" @update:model-value="emit('update:modelValue',$event)" />
 <div v-else-if="schema.fixedDestination" class="cms-field" role="group" :aria-label="title" :aria-describedby="describedby" tabindex="0"><strong>{{ title }}</strong><p>{{ fixedDestinationName(schema,modelValue) }}</p></div>
 <div v-else-if="schema.enum" class="cms-field"><label :for="hintId+'-select'">{{ title }}</label><select :id="hintId+'-select'" :value="modelValue" :disabled="schema.readOnly" :aria-describedby="describedby" :aria-invalid="!!fieldError" @change="emit('update:modelValue',($event.target as HTMLSelectElement).value)"><option v-if="schema.optionLabels&&!schema.enum.includes(modelValue)" :value="modelValue">{{ path?.endsWith('.imageLayout')?'預設單張顯示':'目前自訂尺寸（保留）' }}</option><option v-for="(v,index) in schema.enum" :key="v" :value="v">{{ schema.optionLabels?.[index]||({latest:'最新消息',activities:'優惠活動',video:'影片'} as any)[v]||v }}</option></select></div>
 <div v-else-if="schema.type==='boolean'" class="cms-field"><label class="cms-checkbox"><input type="checkbox" :checked="modelValue" :aria-describedby="describedby" :aria-invalid="!!fieldError" @change="emit('update:modelValue',($event.target as HTMLInputElement).checked)" />{{ title }}</label></div>
 <label v-else-if="schema.type==='number'" class="cms-field">{{ title }}<input type="number" :value="modelValue" :aria-invalid="!!fieldError" :aria-describedby="describedby" @input="emit('update:modelValue',Number(($event.target as HTMLInputElement).value))" /></label>
 <div v-else-if="schema.videoFile" class="cms-field">
  <label>{{ title }}<input type="text" inputmode="url" :value="modelValue" :aria-describedby="describedby" @input="emit('update:modelValue',videoUrl(($event.target as HTMLInputElement).value))" /></label>
  <button type="button" class="cms-button" @click="picker=true">選擇影片</button>
  <AdminDialog :open="picker" title="選擇影片" wide @close="picker=false"><AdminMediaGrid picking kind="video" :selected="modelValue" @select="emit('update:modelValue',$event.src);picker=false" /></AdminDialog>
 </div>
 <div v-else-if="asset"  class="cms-field"><strong>{{ title }}</strong><AdminImage v-if="modelValue&&!pdf" :src="modelValue" :alt="title" class="cms-field-thumbnail" :class="{'cms-field-thumbnail-dark':schema.previewTone==='dark'}" /><p v-else class="cms-field-help">{{ modelValue?'已選擇 PDF 檔案':'尚未選擇'+(pdf?'檔案':'圖片') }}</p><button type="button" class="cms-button" @click="($event.currentTarget as HTMLButtonElement).focus();picker=true">{{ schema.mediaButtonLabel||((modelValue?'更換':'選擇或上傳')+(pdf?'檔案':'圖片')) }}</button><button v-if="schema.clearableImage&&modelValue" type="button" class="cms-button" @click="emit('update:modelValue','')">取消使用這張圖片</button><AdminDialog :open="picker" :title="schema.mediaPickerTitle||(pdf?'選擇 PDF 檔案':'選擇圖片')" wide @close="picker=false"><AdminMediaGrid picking :selected="modelValue" :kind="pdf?'pdf':'image'" @select="emit('update:modelValue',$event.src);picker=false" /></AdminDialog></div>
 <AdminBrandDestination v-else-if="documentId==='data-builders'&&path?.startsWith('builderBrandCards.')&&path.endsWith('.href')" :label="title" :model-value="modelValue||''" @update:model-value="emit('update:modelValue',$event)" />
 <AdminPageLink v-else-if="schema.format==='url'&&schema.destination" :model-value="modelValue||''" :label="title" :invalid="!!fieldError" :describedby="describedby" :auto-destination="schema.autoDestination" :readonly="schema.readOnly" :destination-scope="schema.destinationScope" :direct-url="schema.directUrl" @update:model-value="emit('update:modelValue',$event)" />
 <div v-else class="cms-field" :class="{'cms-field-long':typeof modelValue==='string'&&modelValue.length>80}"><label><span v-if="hideLabel" class="cms-sr-only">{{ title }}</span><template v-else>{{ title }}</template><textarea v-if="!schema.format&&!schema.identity&&!schema.singleLine" :aria-describedby="describedby" :aria-invalid="!!fieldError" :readonly="schema.readOnly" :placeholder="schema.placeholder" :value="modelValue??''" rows="2" @input="emit('update:modelValue',($event.target as HTMLTextAreaElement).value)" /><input v-else :type="schema.inputType||'text'" :aria-describedby="describedby" :aria-invalid="!!fieldError" :readonly="schema.readOnly||schema.identity" :placeholder="schema.placeholder" :value="modelValue??''" @input="emit('update:modelValue',($event.target as HTMLInputElement).value)" /></label></div>
 <p v-if="schema.help" :id="hintId+'-help'" class="cms-field-help">{{ schema.help }}</p>
 <p v-if="fieldError" :id="hintId" class="cms-inline-error" role="alert">{{ fieldError }}</p>
 </div>
</template>
