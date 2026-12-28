<script setup lang="ts">
import {caseParts,caseLinkAllowed} from '~/shared/cms/case-links.mjs'
import {seriesIntroText,seriesIntroParagraphs} from '~/shared/cms/series-editor.mjs'
const props=defineProps<{modelValue:string[];label:string;links?:boolean;readonly?:boolean;invalid?:boolean;describedby?:string}>()
const emit=defineEmits<{'update:modelValue':[value:string[]]}>()
const input=ref<HTMLTextAreaElement>(),text=computed(()=>seriesIntroText(props.modelValue))
const dialog=ref(false),linkText=ref(''),linkUrl=ref(''),notice=ref(''),existing=ref(false)
let start=0,end=0
function editLink(){
 const el=input.value!
 start=el.selectionStart
 end=el.selectionEnd
 const match=caseParts(el.value).find(part=>part.url&&start>=part.start!&&end<=part.end!)
 existing.value=!!match
 if(match){start=match.start!;end=match.end!}
 linkText.value=match?.text||el.value.slice(start,end)
 linkUrl.value=match?.url||''
 notice.value=''
 dialog.value=true
}
function applyLink(remove=false){
 const caption=linkText.value.trim(),href=linkUrl.value.trim().replaceAll('(','%28').replaceAll(')','%29')
 if(!caption||/[\[\]\r\n]/.test(caption)){notice.value='請填寫單行連結文字，不可包含方括號。';return}
 if(!remove&&!caseLinkAllowed(href)){notice.value='請輸入有效的 https、http、站內路徑、錨點、電話或電子郵件連結。';return}
 const insert=remove?caption:'['+caption+']('+href+')'
 emit('update:modelValue',seriesIntroParagraphs(text.value.slice(0,start)+insert+text.value.slice(end)))
 dialog.value=false
 nextTick(()=>{input.value?.focus();input.value?.setSelectionRange(start,start+insert.length)})
}
let observer:ResizeObserver|undefined,width=0
function resize(){
 const element=input.value
 if(!element)return
 element.style.height='auto'
 element.style.height=element.scrollHeight+element.offsetHeight-element.clientHeight+'px'
}
function update(event:Event){
 emit('update:modelValue',seriesIntroParagraphs((event.target as HTMLTextAreaElement).value,props.modelValue))
 resize()
}
watch(text,()=>nextTick(resize))
onMounted(()=>{
 resize()
 observer=new ResizeObserver(([entry])=>{if(entry&&entry.contentRect.width!==width){width=entry.contentRect.width;resize()}})
 if(input.value)observer.observe(input.value)
})
onBeforeUnmount(()=>observer?.disconnect())
</script>
<template>
 <div class="cms-field cms-paragraph-text"><label>{{ label }}<textarea ref="input" :value="text" :readonly="props.readonly" :aria-invalid="invalid" :aria-describedby="describedby" rows="6" @input="update" /></label>
 <template v-if="links&&!props.readonly">
  <button type="button" class="cms-button" @click="editLink">插入／編輯超連結</button>
  <p class="cms-field-help">選取文字後插入連結。將游標移至既有連結內，可編輯或移除連結。</p>
  <AdminDialog :open="dialog" title="插入／編輯超連結" @close="dialog=false">
   <div class="cms-fields">
    <label class="cms-field">連結文字<input v-model="linkText" /></label>
    <label class="cms-field">連結網址<input v-model="linkUrl" placeholder="https:// 或 /gallery/…" /></label>
    <p v-if="notice" role="alert" class="cms-error">{{ notice }}</p>
    <div class="cms-actions">
     <button type="button" class="cms-button cms-button-gold" @click="applyLink()">套用連結</button>
     <button v-if="existing" type="button" class="cms-button" @click="applyLink(true)">移除連結</button>
    </div>
   </div>
  </AdminDialog>
 </template>
 </div>
</template>
<style scoped>
.cms .cms-paragraph-text textarea{field-sizing:fixed;min-height:180px;max-height:none;overflow:hidden;resize:vertical;}
</style>
