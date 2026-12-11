<script setup lang="ts">
import {headerSeriesTitleFields,headerSeriesHistoryFields} from '~/shared/cms/header-submenus.mjs'
const props=defineProps<{sharedName?:string}>()
const emit=defineEmits<{'use-original-titles':[]}>()
const settings=inject<any>('cms-header-series-settings',null)
const fields=computed<any[]>(()=>settings?.fields.value||[])
const titles:Record<string,string>={'copy.text3':'左側英文標籤','copy.text4':'桌機左側標題','copy.text5':'系列卡片英文標籤','copy.text6':'桌機系列卡片標題','copy.text16':'手機展開項目文字'}
const visible=computed(()=>fields.value.filter(field=>!headerSeriesHistoryFields.includes(field.path)))
const history=computed(()=>fields.value.filter(field=>headerSeriesHistoryFields.includes(field.path)))
function value(field:any){return props.sharedName!==undefined&&headerSeriesTitleFields.includes(field.path)?props.sharedName:settings.value(field)}
</script>
<template>
 <section v-if="settings" class="cms-header-series-settings" aria-label="品牌系列選單設定">
  <h4>品牌系列選單設定</h4>
  <p class="cms-field-help">此處設定選單標題。可從「品牌圖文選單」逐張開啟共用卡片並編輯圖片、文字與連結。</p>
  <div v-if="sharedName!==undefined" class="cms-field-help"><p>桌機與手機標題共用上方的子選單名稱。</p><button type="button" class="cms-button" @click="emit('use-original-titles')">改用各位置標題</button></div>
  <AdminFields v-for="field in visible" :key="field.path" :model-value="value(field)" :schema="{...field.schema,label:titles[field.path],readOnly:sharedName!==undefined&&headerSeriesTitleFields.includes(field.path)}" :document-id="field.documentId" :path="field.path" @update:model-value="settings.update(field,$event)" />
  <details class="cms-secondary"><summary>歷史提示文字（目前未使用）</summary><p class="cms-field-help">目前所有系列皆已開放，以下舊提示保留原值，不顯示於官網。</p><AdminFields v-for="field in history" :key="field.path" :model-value="settings.value(field)" :schema="{...field.schema,readOnly:true}" :document-id="field.documentId" :path="field.path" /></details>
 </section>
</template>
<style scoped>
.cms-header-series-settings{display:grid;gap:16px;min-width:0}.cms-header-series-settings h4{font-size:15px}.cms-header-series-settings .cms-button{margin-top:8px;min-height:44px}
</style>
