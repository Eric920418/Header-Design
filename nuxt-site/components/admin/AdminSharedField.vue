<script setup lang="ts">
import { commonKey, copyInfo, inheritedCopy, isCustom, productDoc, productNames } from '~/shared/cms/shared-copy.mjs'
import { pageEditorLink } from '~/shared/cms/page-editors.mjs'
const props = defineProps<{ documentId:string, path:string, modelValue?:string, schema:any }>()
const emit = defineEmits<{ 'update:modelValue':[value?:string] }>()
const bodies = inject<any>('cms-shared-bodies',ref({}))
const route = useRoute()
const id = useId()
const pavilion=computed(()=>props.schema.pavilionSource)
const spec = computed<any>(()=>pavilion.value?{label:props.schema.label,common:false,image:props.schema.format==='media'}:copyInfo(props.documentId,props.path))
const source = computed(()=>pavilion.value?'品牌館共用設定':props.documentId===productDoc?'廚房產品共用設定':'品牌系列共用設定')
const inherited = computed(()=>{
 const body=bodies.value[props.documentId]
 if(pavilion.value)return body?.brandPavilions?.[Number(props.path.split('.')[1])]?.[pavilion.value]
 return inheritedCopy(body,spec.value,body?.PRODUCT_BRANDS?.[spec.value.row])
})
const picker=ref(false)
const editing = ref(false)
watch(()=>props.path,()=>{editing.value=false;picker.value=false})
watch(()=>props.modelValue,value=>{if(value===undefined)editing.value=false})
const custom = computed(()=>editing.value || isCustom(spec.value,props.modelValue))
const locked = computed(()=>!spec.value.common && !custom.value)
const value = computed(()=>locked.value ? inherited.value : props.modelValue ?? spec.value.fallback)
const exceptions = computed(()=>{
 const body=bodies.value[props.documentId]
 const rows=props.documentId===productDoc ? Object.entries(body?.PRODUCT_BRANDS||{}).map(([key,item])=>({name:productNames[key as keyof typeof productNames],item})) : (body?.KITCHEN_SERIES_PAGES||[]).map((item:any)=>({name:item.name,item}))
 return rows.filter(({item}:any)=>isCustom(spec.value,item[spec.value.key])).map(({name}:any)=>name)
})
function toggle(){
 const enable=locked.value
 editing.value=enable
 emit('update:modelValue',enable?inherited.value:undefined)
}
function focusSource(){
 const node=document.querySelector<HTMLElement>('[data-cms-path="'+commonKey(spec.value.key)+'"]')
 const parent=node?.closest('details')
 if(parent)parent.open=true
 node?.querySelector<HTMLElement>('input,textarea')?.focus()
}
</script>
<template>
 <div class="cms-field shared-field">
  <label :for="id">{{ spec.label }}</label>
  <p v-if="spec.common" class="cms-field-help" :id="id+'-hint'">
   <span>{{ documentId===productDoc?'三個廚電品牌預設沿用此欄位。':'所有系列預設沿用此欄位。' }}</span>
   <span v-if="exceptions.length">保留自訂值的有{{ exceptions.join('、') }}。</span>
  </p>
  <p v-else-if="spec.key==='catalogueLabel'" class="cms-field-help" :id="id+'-hint'">
   {{ locked?'沿用品牌名稱加上「Product Catalogue」。':'已個別自訂。' }}顯示在本品牌商品列表與內頁的型錄標題上方。
  </p>
  <p v-else-if="spec.brandSource" class="cms-field-help" :id="id+'-hint'">
   {{ locked?'沿用下方的品牌名稱。':'已個別自訂。' }}修改第三段只影響本品牌介紹標題。
  </p>
  <p v-else class="cms-field-help" :id="id+'-hint'">
   {{ locked?'沿用'+source:'已個別自訂，後續共用更新會保留此值。' }}
   <NuxtLink v-if="pavilion" :to="pageEditorLink('pavilions',route.query,'pavilions:品牌館地址與時間')">前往共用設定</NuxtLink>
   <NuxtLink v-else-if="documentId===productDoc" :to="pageEditorLink('products-shared',route.query,'products-shared:'+spec.section)">前往共用設定</NuxtLink>
   <button v-else type="button" class="underline" @click="focusSource">查看共用設定</button>
  </p>
  <template v-if="spec.image">
   <AdminImage v-if="value" :src="value" :alt="spec.label" class="cms-field-thumbnail" />
   <button v-if="!locked" type="button" class="cms-button" @click="picker=true">更換照片</button>
   <AdminDialog :open="picker" title="選擇館別照片" wide @close="picker=false"><AdminMediaGrid picking kind="image" :selected="value" @select="emit('update:modelValue',$event.src);picker=false" /></AdminDialog>
  </template>
  <component v-else type="text" :is="spec.blank?'textarea':'input'" :id="id" :value="value" :readonly="locked" :aria-describedby="spec.help ? id+'-hint '+id+'-help' : id+'-hint'" :placeholder="spec.url?'請輸入站內路徑或完整網址':''" @input="emit('update:modelValue',($event.target as HTMLInputElement).value)" />
  <p v-if="spec.help" :id="id+'-help'" class="cms-field-help">{{ spec.help }}<span v-if="spec.blank && !spec.common && !locked">若要同步共用內容，請按「恢復沿用」。</span></p>
  <div v-if="!spec.common" class="shared-actions">
   <button type="button" class="cms-button" @click="toggle">{{ locked?'個別自訂':'恢復沿用' }}</button>
   <span v-if="!locked&&!spec.image" class="cms-field-help">恢復後將沿用「{{ inherited || '空白' }}」</span>
  </div>
 </div>
</template>
<style scoped>
.shared-field { display:grid; gap:6px; margin-block:8px 16px; overflow-wrap:anywhere }
.shared-field a { text-decoration:underline }
.shared-field :read-only:is(input,textarea) { background:#f6f5f2; color:#57544d }
.shared-actions { display:flex; align-items:center; gap:10px; flex-wrap:wrap }
</style>
