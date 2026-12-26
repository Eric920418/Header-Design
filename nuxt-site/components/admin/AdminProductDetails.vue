<script setup lang="ts">
import type { ProductBrand,ProductDetail } from '~/types/products'
import {detailLabels,detailKey,detailLines,detailIssue} from '~/shared/cms/product-details.mjs'
import {productNames,productDoc} from '~/shared/cms/shared-copy.mjs'

const props=defineProps<{
 brand:ProductBrand; id:string; values:Record<string,string>; baseline:Record<string,string>
 saveDraft:()=>Promise<boolean|undefined>; busy:boolean
}>()
const emit=defineEmits<{close:[];edit:[field:{documentId:string;path:string},value:string|undefined]}>()
type Field=keyof typeof detailLabels
const fields:Field[]=['title','gallery','features']
const source=shallowRef<ProductDetail>()
const error=ref(''),picker=ref<number>(),confirm=ref(false),imageError=ref('')
const uid=useId()
const key=(field:Field)=>detailKey(props.id,field)
const path=(field:Field)=>'PRODUCT_BRANDS.'+props.brand+'.productDetails.'+key(field)
const custom=(field:Field)=>props.values?.[key(field)]!==undefined
function original(field:Field){
 const value=source.value?.[field]
 return Array.isArray(value)?value.join('\n'):value||''
}
const value=(field:Field)=>props.values?.[key(field)]??original(field)
provide('cms-media-context',computed(()=>(source.value?.gallery||[]).map((src,index)=>({src,label:'同步商品圖片 '+(index+1),pdf:false}))))
const images=computed<string[]>(()=>detailLines(value('gallery')))
const modified=computed(()=>fields.filter(field=>props.values?.[key(field)]!==props.baseline?.[key(field)]))
function edit(field:Field,text?:string){
 emit('edit',{documentId:productDoc,path:path(field)},text)
}
function toggle(field:Field,on:boolean){
 if(custom(field)===on)return
 if(field==='gallery')imageError.value=''
 edit(field,on?original(field):undefined)
 if(on&&field!=='gallery')nextTick(()=>{(document.getElementById(uid+field) as HTMLInputElement)?.select()})
}
function order(index:number,offset:number){
 const result=[...images.value]
 const [item]=result.splice(index,1)
 if(offset&&item)result.splice(index+offset,0,item)
 imageError.value=''
 edit('gallery',result.join('\n'))
}
function pick(src:string){
 const result=[...images.value]
 const index=picker.value
 picker.value=undefined
 if(index===undefined)return
 if(result.some((image,i)=>image===src&&index!==i)){imageError.value='這張圖片已在清單內，請選其他圖片。';return}
 result[index]=src
 imageError.value=''
 edit('gallery',result.join('\n'))
}
async function load(){
 error.value=''
 try{
  const product=await $fetch<ProductDetail>('/api/products/'+props.brand+'/items/'+props.id,{retry:0})
  if(product.brand!==props.brand||String(product.id)!==props.id)throw Error('商品已異動，請重新載入清單。')
  source.value=product
 }catch(e:any){error.value=e.data?.message||e.message}
}
onMounted(load)
async function back(save:boolean){
 if(save){
  if(!await props.saveDraft()){confirm.value=false;return}
 }else for(const field of modified.value)edit(field,props.baseline?.[key(field)])
 confirm.value=false
 emit('close')
}
</script>
<template>
 <section class="detail-editor">
  <div class="detail-row">
   <h3>{{ productNames[brand] }} · {{ source?.model||id }}</h3>
   <button type="button" class="cms-button" @click="modified.length?confirm=true:emit('close')">返回清單</button>
  </div>
  <p v-if="error" class="cms-error" role="alert">{{ error }} <button type="button" class="cms-button" @click="load">重試</button></p>
  <p v-else-if="!source" role="status">正在讀取商品詳情…</p>
  <template v-else>
   <p class="cms-field-help">只修改這一件商品的內頁。清單與搜尋保留原始資料。型號、售價、規格與附件持續同步。</p>
   <div v-for="field in fields" :key="field" class="cms-field" :data-cms-document="productDoc" :data-cms-path="path(field)">
    <div class="detail-row">
     <strong :id="uid+field+'-label'">{{ detailLabels[field] }}</strong>
     <div role="group" :aria-label="detailLabels[field]+'來源'">
      <button v-for="on in [false,true]" :key="String(on)" type="button" class="cms-button" :aria-pressed="custom(field)===on" @click="toggle(field,on)">{{ on?'自訂':'沿用' }}</button>
     </div>
    </div>
    <input v-if="field==='title'" type="text" :id="uid+field" :aria-labelledby="uid+field+'-label'" :value="value(field)" :readonly="!custom(field)" maxlength="160" @input="edit(field,($event.target as HTMLInputElement).value)" />
    <template v-else-if="field==='features'">
     <textarea :id="uid+field" :aria-labelledby="uid+field+'-label'" :value="value(field)" :readonly="!custom(field)" rows="5" maxlength="6000" @input="edit(field,($event.target as HTMLTextAreaElement).value)" />
     <p class="cms-field-help">每行顯示為一項特色。</p>
    </template>
    <template v-else>
     <div v-for="(src,i) in images" :key="src" class="photo">
      <AdminImage :src="src" :alt="'商品圖片 '+(i+1)" />
      <span>{{ i===0?'主圖':i+1 }}</span>
      <template v-if="custom(field)">
       <button type="button" class="cms-button" @click="picker=i">更換</button>
       <button type="button" class="cms-button" :disabled="!i" :aria-label="'上移第 '+(i+1)+' 張'" @click="order(i,-1)">↑</button>
       <button type="button" class="cms-button" :disabled="i===images.length-1" :aria-label="'下移第 '+(i+1)+' 張'" @click="order(i,1)">↓</button>
       <button type="button" class="cms-button" @click="order(i,0)">移除</button>
      </template>
     </div>
     <button v-if="custom(field)&&images.length<30" type="button" class="cms-button" @click="picker=images.length">新增圖片</button>
     <p v-if="imageError" role="alert" class="cms-error">{{ imageError }}</p>
    </template>
    <p v-if="custom(field)&&detailIssue(field,value(field))" class="cms-error" role="alert">{{ detailIssue(field,value(field)) }}</p>
    <p v-if="custom(field)" class="cms-field-help">切回「沿用」會恢復商品系統的最新{{ detailLabels[field] }}。</p>
   </div>
  </template>
 </section>
 <AdminDialog v-if="picker!==undefined" :open="true" title="選擇商品圖片" wide @close="picker=undefined">
  <AdminMediaGrid picking kind="image" :selected="images[picker]" @select="pick($event.src)" />
 </AdminDialog>
 <AdminDialog v-if="confirm" :open="true" title="商品詳情尚未儲存" @close="confirm=false">
  <p>儲存草稿會保留本頁所有修改。放棄只會還原這件商品尚未儲存的內容。</p>
  <div class="cms-actions">
   <button type="button" class="cms-button" :disabled="busy" @click="confirm=false">繼續編輯</button>
   <button type="button" class="cms-button" :disabled="busy" @click="back(false)">放棄本商品修改</button>
   <button type="button" class="cms-button primary" :disabled="busy" @click="back(true)">儲存草稿並返回</button>
  </div>
 </AdminDialog>
</template>
<style scoped>
.detail-editor{display:grid;gap:12px;min-width:0}
.detail-editor .cms-field{display:grid;gap:8px;border-top:1px solid #e5e5e5;padding-top:14px;min-width:0}
.detail-row,.photo,.detail-row [role=group]{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.detail-row{justify-content:space-between}
.detail-editor .cms-button{padding:6px 10px;min-height:36px;font-size:14px}
.detail-editor [aria-pressed=true]{background:#fcf2df;color:#553919;border-color:#c99a53}
.detail-editor :read-only:is(input,textarea){background:#f7f6f4;color:#56514a}
.photo :deep(img){width:70px;height:66px;object-fit:contain;border:1px solid #eee;border-radius:6px}
.photo span{flex:1;font-size:14px}
</style>
