<script setup lang="ts">
import { productNames, productFields, productDoc, copyValue } from '~/shared/cms/shared-copy.mjs'
import { productPreviewSteps } from '~/shared/cms/product-levels.mjs'
import { headingKey, headingPath, headingLabel, headingLimit, headingIssue, defaultCategoryTitle, productTrail } from '~/shared/cms/product-headings.mjs'
import { valueAt } from '~/shared/cms/page-editors.mjs'

type Brand = keyof typeof productNames
type Scope = 'common' | 'brand' | 'page'
type Language = 'en' | 'zh'
type Page = { path:string; parent?:string; id?:number; title?:string; label:string; hasChildren?:boolean }
const props=defineProps<{
  shared:boolean; brand:string; levels:Record<string,{pages:Page[];published:boolean}>
  body:any; baseline:any; busy:boolean; page:string; scope:Scope
  saveDraft:()=>Promise<boolean|undefined>
}>()
const emit=defineEmits<{
  brand:[brand:string]; page:[path:string]; scope:[scope:Scope]
  edit:[field:{documentId:string;path:string},value:string|undefined]
}>()
const uid=useId()
const scopes:Record<Scope,string>={common:'三品牌共用',brand:'品牌預設',page:'指定分類或系列'}
const languages:Language[]=['en','zh']
const brandName=computed(()=>productNames[props.brand as Brand])
const brandRow=computed(()=>props.body.PRODUCT_BRANDS[props.brand])
const pages=computed(()=>props.levels?.[props.brand]?.pages||[])
const current=computed(()=>pages.value.find(p=>p.path===props.page))
const trail=computed(()=>productTrail(pages.value,props.page)||'全部商品')
const local=computed(()=>props.scope==='page')
const steps=computed(()=>productPreviewSteps(local.value?pages.value:[
  ...pages.value,{label:'全部商品',path:'/products/'+props.brand+'/all'}
],props.page))
const scopeName=computed(()=>local.value?brandName.value+' › '+trail.value:props.scope==='brand'?brandName.value+'預設':'三品牌共用')
const baseEnglish=computed(()=>copyValue(props.body,{...productFields.listEnglish,key:'listEnglish'},undefined))
const brandEnglish=computed(()=>brandRow.value.listEnglish||baseEnglish.value)
const baseChinese=computed(()=>current.value?defaultCategoryTitle(props.brand,current.value.id,current.value.title):brandRow.value.name+' 全部產品')
const previewSources=computed(()=>{
  if(local.value)return []
  const sources=[]
  const headings=brandRow.value.categoryHeadings
  if(current.value&&headings?.[headingKey(current.value.id,'en')])sources.push('本頁英文主標題')
  else if(props.scope==='common'&&brandRow.value.listEnglish)sources.push('品牌英文主標題')
  if(current.value&&headings?.[headingKey(current.value.id,'zh')])sources.push('本頁中文主標題')
  return sources
})
function field(lang:Language){
  const path=local.value
    ?current.value?headingPath(props.brand,current.value.id,lang):''
    :lang==='zh'?'':props.scope==='brand'?'PRODUCT_BRANDS.'+props.brand+'.listEnglish':'shared_listEnglish'
  const raw=path?valueAt(props.body,path):undefined
  const inherited=lang==='zh'?baseChinese.value:local.value?brandEnglish.value:baseEnglish.value
  const custom=raw!==undefined
  const source=lang==='zh'?current.value?'商品系統的分類名稱':'品牌名稱與「全部產品」'
    :local.value&&brandRow.value.listEnglish?brandName.value+'的品牌預設':'三品牌共用設定'
  return {lang,path,raw,inherited,custom,source,
    value:raw??inherited,locked:!path||(props.scope!=='common'&&!custom),
    issue:custom?headingIssue(lang,raw):''}
}
const fields=computed(()=>languages.map(field))
const unsaved=computed(()=>fields.value.filter(f=>f.path&&f.raw!==valueAt(props.baseline,f.path)))
const pending=ref<null|(()=>void)>(null)
function change(fn:()=>void,previewOnly=false){
  if(!previewOnly&&unsaved.value.length)pending.value=fn
  else fn()
}
function switchScope(scope:Scope){
  if(scope===props.scope)return
  change(()=>{
    if(scope==='page'&&!current.value)emit('page',pages.value[0]?.path||'')
    emit('scope',scope)
  })
}
function pick(event:Event,old:string,brand=false){
  const select=event.target as HTMLSelectElement, next=select.value
  select.value=old
  change(()=>brand?emit('brand',next):emit('page',next),brand?props.scope==='common':!local.value)
}
function edit(path:string,value?:string){
  if(path)emit('edit',{documentId:productDoc,path},value)
}
async function proceed(save:boolean){
  const fn=pending.value
  if(save){
    if(!await props.saveDraft()){pending.value=null;return}
  }else{
    for(const f of unsaved.value)edit(f.path,valueAt(props.baseline,f.path))
  }
  pending.value=null
  fn?.()
}
function toggle(lang:Language,custom:boolean){
  const f=field(lang)
  if(f.custom===custom)return
  edit(f.path,custom?f.inherited:undefined)
  if(custom)nextTick(()=>{(document.getElementById(uid+lang) as HTMLInputElement)?.select()})
}
function stepLabel(index:number){
  const label=['商品大分類','商品子分類','商品系列'][index]||'第 '+(index+1)+' 層分類'
  return local.value?label:index===0?'預覽頁面':'預覽'+label
}
</script>

<template>
 <fieldset class="cms-edit-form product-headings" :disabled="busy">
  <legend>選擇編輯範圍</legend>
  <div class="scope-choice" role="group" aria-label="標題編輯範圍">
   <template v-for="(label,key) in scopes" :key="key">
    <button v-if="shared||key!=='common'" type="button" class="cms-button" :aria-pressed="scope===key" @click="switchScope(key)">{{ label }}</button>
   </template>
  </div>
  <div class="cms-field scope-picker">
   <label v-if="shared">{{ scope==='common'?'預覽品牌':'品牌' }}
    <select :value="brand" @change="pick($event,brand,true)">
     <option v-for="(name,key) in productNames" :key="key" :value="key" :disabled="!levels?.[key]?.published">{{ name }}{{ levels?.[key]?.published?'':'（已下架）' }}</option>
    </select>
   </label>
   <label v-for="(step,index) in steps" :key="step.parent">{{ stepLabel(index) }}
    <select :value="step.value" @change="pick($event,step.value)">
     <option v-if="step.parent" :value="step.parent">停在{{ pages.find(p=>p.path===step.parent)?.title }}</option>
     <option v-for="p in step.options" :key="p.path" :value="p.path">{{ p.title||p.label }}</option>
    </select>
   </label>
  </div>
  <p v-if="local&&!current" class="cms-field-help" role="status">目前沒有可選擇的商品分類，請確認商品同步狀態。右側顯示全部商品頁。</p>
  <template v-else>
   <div class="heading-scope" role="status">
    <strong>{{ scopeName }}</strong>
    <p v-if="local">只修改這一頁的主標題，其他層級、麵包屑和商品資料維持原樣。</p>
    <p v-else>預覽頁面只切換右側畫面。修改會套用到{{ scope==='common'?'三品牌':'這個品牌' }}沿用此設定的分類、系列與全部商品頁。</p>
    <p v-if="previewSources.length">{{ previewSources.join('、') }}已自訂，預覽保留自訂值。</p>
   </div>
   <h3>區塊標題設定</h3>
   <div v-for="f in fields" :key="f.lang" class="cms-field heading-field" :data-cms-document="productDoc" :data-cms-path="f.path">
    <div class="heading-choice">
     <label :for="uid+f.lang">{{ headingLabel(f.lang) }}</label>
     <div v-if="f.path&&scope!=='common'" class="scope-choice" role="group" :aria-label="headingLabel(f.lang)+'來源'">
      <button type="button" class="cms-button" :aria-pressed="!f.custom" @click="toggle(f.lang,false)">沿用</button>
      <button type="button" class="cms-button" :aria-pressed="f.custom" @click="toggle(f.lang,true)">自訂</button>
     </div>
    </div>
    <input :id="uid+f.lang" type="text" :value="f.value" :readonly="f.locked" :maxlength="headingLimit(f.lang)" :aria-describedby="uid+f.lang+'-help'" :aria-invalid="!!f.issue" @input="edit(f.path,($event.target as HTMLInputElement).value)" />
    <p :id="uid+f.lang+'-help'" class="cms-field-help">
     <template v-if="f.locked">沿用{{ f.source }}{{ f.path?'，選「自訂」即可修改':'' }}。</template>
     <template v-else-if="scope!=='common'">切回「沿用」將恢復為「{{ f.inherited }}」。</template>
     <template v-else>未自訂英文標題的品牌與分類會同步更新。</template>
    </p>
    <p v-if="f.issue" class="cms-error" role="alert">{{ f.issue }}</p>
   </div>
  </template>
 </fieldset>
 <AdminDialog v-if="pending" :open="true" title="切換前有尚未儲存的標題" @close="pending=null">
  <p>「{{ scopeName }}」的標題已修改。儲存草稿會一起保留本頁其他修改，尚不會更新官網。</p>
  <div class="cms-actions">
   <button type="button" class="cms-button" :disabled="busy" @click="pending=null">繼續編輯</button>
   <button type="button" class="cms-button" :disabled="busy" @click="proceed(false)">放棄本層修改並切換</button>
   <button type="button" class="cms-button cms-button-gold" :disabled="busy||fields.some(f=>!!f.issue)" @click="proceed(true)">儲存草稿並切換</button>
  </div>
 </AdminDialog>
</template>
<style scoped>
.product-headings{display:grid;gap:14px;min-width:0}
.product-headings legend,.product-headings h3{font-size:16px;font-weight:600}
.scope-picker,.heading-field{display:grid;gap:8px;margin:0;min-width:0}
.product-headings .scope-picker{grid-template-columns:repeat(auto-fit,minmax(min(100%,178px),1fr));align-items:end;gap:10px}
.scope-picker label:last-child:nth-child(odd){grid-column:1/-1}
.scope-picker label{display:grid;gap:4px;min-width:0}
.heading-choice,.scope-choice{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
.heading-choice{justify-content:space-between}
.scope-choice .cms-button{min-height:38px;padding:6px 10px}
.scope-choice [aria-pressed=true]{color:#553c17;background:#fcf1dc;border-color:#c79e5b;font-weight:650}
.heading-scope{border-left:3px solid #c79e5b;background:#faf7f1;color:#4c443a;padding:10px 12px;line-height:1.65;overflow-wrap:anywhere;font-size:14px}
.product-headings .heading-field input[type=text]:read-only{background:#f6f5f2;color:#57544d}
.heading-field input{scroll-margin-block:90px}
.cms-actions{flex-wrap:wrap;margin-top:16px}
@media(pointer:coarse){.scope-choice .cms-button{min-height:44px}}
</style>
