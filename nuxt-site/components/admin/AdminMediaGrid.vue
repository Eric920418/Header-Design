<script setup lang="ts">
import {videoLimitMB} from '~/shared/cms/upload-check.mjs'
import {mediaUseLabels,mediaUnits,mediaInCollection,mediaLocationSummary,pdfUseCategories,pdfMediaCategories,pdfCategoryLabels,isRetiredMedia} from '~/shared/cms/media-library.mjs'
const props=defineProps<{selected?:string;picking?:boolean;kind?:'image'|'pdf'|'video';multiple?:boolean;picks?:string[]}>()
const emit=defineEmits<{select:[media:any]}>()
const context=inject<any>('cms-media-context',ref([])),scope=ref(props.picking?'page':'all')
const uploadInput=ref<HTMLInputElement>(),{upload,uploading,progress,uploadError}=useCmsUpload()
async function uploadFile(event:Event){const file=(event.target as HTMLInputElement).files?.[0];if(!file)return;const result=await upload(file,props.kind);if(result&&props.picking)emit('select',result);(event.target as HTMLInputElement).value=''}
const {api,message}=useCmsAdmin(),query=ref(''),category=ref('全部'),page=ref(1)
const fileType=ref<'image'|'pdf'|'video'>('image'),usage=ref('current'),unit=ref('all'),pdfCategory=ref('all')
const useLabels:Record<string,string>=mediaUseLabels
const collections=[{id:'current',label:'目前內容引用'},{id:'history',label:'歷史素材'},{id:'unverified',label:'待確認用途'},{id:'all',label:'全部素材'}]
const unitLabels:Record<string,string>=Object.fromEntries(mediaUnits.map(u=>[u.key,u.label]))
const unitCaption=(item:any)=>item.mime==='application/pdf'?(pdfCategoryLabels(item).join('／')||'PDF 分類待確認'):(item.units||[]).map((key:string)=>unitLabels[key]).filter(Boolean).join('／')||(item.usage==='history'?'歷史版本保留':'用途待確認')
const collectionCount=(id:string)=>available.value.filter(i=>mediaInCollection(i,id)).length
const unitOptions=computed(()=>mediaUnits.filter(u=>available.value.some(i=>i.units?.includes(u.key))))
defineExpose({show})
const {data:media,error,pending,refresh}=await useAsyncData<any[]>('cms-media',()=>api('media'))
const kindFilter=computed(()=>props.kind||(props.picking?undefined:fileType.value))
const pdfMode=computed(()=>kindFilter.value==='pdf')
const matchesKind=(i:any)=>!kindFilter.value||(kindFilter.value==='pdf'?i.mime==='application/pdf':kindFilter.value==='video'?i.mime==='video/mp4':i.mime.startsWith('image/'))
const retiredSelection=computed(()=>!!props.selected&&isRetiredMedia({src:props.selected},media.value||[]))
const local=computed<any[]>(()=>kindFilter.value==='video'?[]:context.value.filter((i:any)=>kindFilter.value==='pdf'?i.pdf:!i.pdf))
const available=computed(()=>{
 const retired=(media.value||[]).filter(i=>isRetiredMedia(i)),records=(media.value||[]).filter(i=>!i.archived&&!isRetiredMedia(i)&&matchesKind(i)),extra=[...local.value]
 if(kindFilter.value!=='video'&&props.selected&&!extra.some(i=>i.src===props.selected))extra.unshift({src:props.selected,label:'目前使用的'+(props.kind==='pdf'?'檔案':'圖片'),pdf:props.kind==='pdf'})
 return [...extra.filter(i=>!isRetiredMedia(i,retired)&&!records.some(m=>m.src===i.src||m.originUrl===i.src)).map(i=>({id:'page:'+i.src,src:i.src,name:'',alt:i.label,category:'本頁使用',mime:i.pdf?'application/pdf':'image/unknown',uses:[],originUrl:i.src})),...records].sort((a,b)=>Number(current(b))-Number(current(a)))
})
const categories=computed(()=>['全部',...new Set(available.value.filter(i=>!i.linkedOnly).map(i=>i.category))])
function current(i:any){if(props.multiple)return !!props.picks?.includes(i.src);return !!props.selected&&(i.src===props.selected||i.originUrl===props.selected)}
function pageUse(i:any){return local.value.find(l=>l.src===i.src||l.src===i.originUrl)}
function description(i:any){return pageUse(i)?.label||i.alt||i.name||'素材'}
const filtered=computed(()=>available.value.filter(i=>(scope.value==='all'||scope.value==='page'&&!!pageUse(i)||scope.value==='current'&&current(i)||scope.value==='recent'&&!i.originUrl)&&(category.value==='全部'||i.category===category.value)&&(props.picking||mediaInCollection(i,usage.value))&&(unit.value==='all'||i.units?.includes(unit.value))&&(!pdfMode.value||pdfCategory.value==='all'||(pdfCategory.value==='unclassified'?!pdfMediaCategories(i).length:pdfMediaCategories(i).includes(pdfCategory.value)))&&`${pdfCategoryLabels(i).join(' ')} ${i.name} ${i.alt} ${pageUse(i)?.label||''} ${pageUse(i)?.location||''} ${mediaLocationSummary(i).join(' ')} ${(i.locations||[]).map((l:any)=>[l.item,l.field].join(' ')).join(' ')}`.toLocaleLowerCase().includes(query.value.trim().toLocaleLowerCase())))
watch([query,category,scope,fileType,usage,unit,pdfCategory],()=>page.value=1)
function show(kind:'video'|'pdf'|'image'){
 fileType.value=kind
 usage.value='all'
 page.value=1
 query.value=''
 category.value='全部'
 unit.value='all'
 pdfCategory.value='all'
}
watch(fileType,()=>{if(fileType.value==='video')usage.value='all';category.value='全部';unit.value='all';pdfCategory.value='all'})
watch(()=>filtered.value.length,()=>page.value=Math.max(1,Math.min(page.value,Math.ceil(filtered.value.length/12))))
if(props.multiple)scope.value='all'
else if(props.picking&&!local.value.length)scope.value=props.selected&&props.kind!=='video'?'current':'all'
</script>
<template>
 <div v-if="picking&&!multiple" class="cms-actions"><button type="button" class="cms-button" :disabled="uploading" @click="uploadInput?.click()">{{ uploading?(progress===100?'驗證及儲存中…':`上傳中 ${progress}%`):'上傳新檔案' }}</button><input ref="uploadInput" type="file" :accept="kind==='video'?'video/mp4':kind==='pdf'?'application/pdf':'image/jpeg,image/png,image/webp'" class="cms-sr-only" aria-label="選擇要上傳的檔案" @change="uploadFile" /></div>
 <p v-if="picking" class="cms-field-help">{{ kind==='video'?'支援 H.264 MP4，音訊請使用 AAC，單檔最多 '+videoLimitMB+' MB。':kind==='pdf'?'請選擇未加密的 PDF，單檔最多 30 MB。':'支援 JPG、PNG、WebP，單張最多 10 MB、4,000 萬像素。' }}</p>
 <p v-if="uploadError" class="cms-error" role="alert">{{ uploadError }}</p>
 <div v-if="picking&&kind!=='video'" class="cms-media-scopes" role="group" aria-label="找圖片或檔案的方式"><button v-for="s in [{id:'page',label:kind==='pdf'?'本頁檔案':'本頁圖片'},{id:'current',label:'目前使用'},{id:'recent',label:'最近上傳'},{id:'all',label:'全部素材'}]" :key="s.id" type="button" class="cms-button" :aria-pressed="scope===s.id" @click="scope=s.id;category='全部'">{{ s.label }}</button></div>
 <div v-else-if="!picking" class="cms-media-scopes" role="group" aria-label="檔案類型"><button type="button" class="cms-button" :aria-pressed="fileType==='image'" @click="fileType='image'">圖片</button><button type="button" class="cms-button" :aria-pressed="fileType==='pdf'" @click="fileType='pdf'">PDF</button><button type="button" class="cms-button" :aria-pressed="fileType==='video'" @click="show('video')">影片</button></div>
 <template v-if="!picking">
  <div class="cms-media-scopes" role="group" aria-label="素材使用範圍"><button v-for="c in collections" :key="c.id" type="button" class="cms-button" :aria-pressed="usage===c.id" @click="usage=c.id;category='全部';unit='all';query=''">{{ c.label }}（{{ collectionCount(c.id) }}）</button></div>
  <p class="cms-field-help cms-media-scope-help">{{ usage==='history'?'這些檔案只在過去版本有引用，已移出日常清單；保留原檔供版本還原使用。':usage==='unverified'?'這些檔案尚無可對應的編輯位置，或沒有引用紀錄；需核對官網用途，不能直接判定為可刪除。':usage==='all'?'包含目前內容、歷史版本及待確認用途的檔案。':'預設列出可對應編輯位置的已發布內容或草稿引用。點選檔案可查看頁面、區塊與編輯入口。' }}</p>
 </template>
 <div class="cms-media-tools"><label class="cms-search"><input v-model="query" type="search" aria-label="搜尋圖片或檔案" placeholder="搜尋檔案名稱、頁面或區塊用途" /></label><select v-if="pdfMode" v-model="pdfCategory" aria-label="PDF 用途分類"><option value="all">全部 PDF 分類</option><option v-for="c in pdfUseCategories" :key="c.key" :value="c.key">{{ c.label }}</option><option value="unclassified">未分類（待確認）</option></select><select v-else v-model="unit" aria-label="官網使用單元"><option value="all">全部官網單元</option><option v-for="u in unitOptions" :key="u.key" :value="u.key">{{ u.label }}</option></select><select v-if="categories.some(c=>!['全部','未分類','官網既有素材'].includes(c))" v-model="category" aria-label="圖片或檔案分類"><option v-for="c in categories" :key="c" :value="c">{{ c==='全部'?'全部自訂分類':c }}</option></select></div>
 <p v-if="!pending&&!error" class="cms-muted" role="status">共 {{ filtered.length }} {{ kindFilter==='video'?'部影片':fileType==='pdf'||kind==='pdf'?'份檔案':'張圖片' }}</p>
 <p v-if="error" class="cms-error" role="alert">{{ message(error) }} <button type="button" class="cms-button" @click="refresh()">重新載入素材</button></p><p v-if="pending" role="status">正在載入圖片與檔案…</p>
 <div class="cms-media-grid">
  <button v-for="item in filtered.slice((page-1)*12,page*12)" :key="item.id" type="button" class="cms-media-card" :class="{selected:current(item)}" :aria-pressed="picking?current(item):undefined" :aria-label="`${picking?'選擇':'檢視'} ${description(item)}${current(item)?'，目前使用':''}`" @click="emit('select',{...item,src:!multiple&&current(item)?selected:item.src})">
   <div class="cms-media-photo">
    <span v-if="item.mime==='video/mp4'" class="cms-media-preview-state">▶ MP4 · {{ (item.size/1048576).toFixed(1) }} MB</span><div v-else-if="item.linkedOnly&&!item.previewCover&&/^https?:/.test(item.src)" class="cms-media-preview"><span class="cms-media-preview-state">PDF 連結<br />未提供獨立封面，開啟檔案查看</span></div><AdminMediaPreview v-else :src="item.previewCover||item.src" :origin-url="item.previewCover?undefined:item.originUrl" :name="description(item)" :pdf="item.mime==='application/pdf'&&!item.previewCover" />
    <span v-if="current(item)" class="cms-current-media">{{ multiple?'已選取':'目前使用' }}</span>
   </div>
   <div class="cms-media-caption">
    <strong :title="description(item)">{{ pageUse(item)?.caption||description(item) }}</strong>
    <span>{{ pageUse(item)?'本頁・'+(pageUse(item).purpose||'圖片'):unitCaption(item) }}</span>
    <span v-if="!picking&&mediaLocationSummary(item).length" class="cms-media-location-summary">{{ mediaLocationSummary(item).slice(0,2).join('／') }}{{ mediaLocationSummary(item).length>2?' 等 '+mediaLocationSummary(item).length+' 個位置':'' }}</span>
    <span v-else-if="!picking" class="cms-media-location-summary">{{ item.usage==='history'?'目前內容沒有引用':item.uses?.length?'有內容引用，位置待確認':'用途待確認' }}</span>
    <span v-if="!picking" class="cms-media-usage" :class="{'is-published':item.usage==='published'}">{{ useLabels[item.usage]||useLabels.unverified }}</span>
    <small v-if="item.name&&item.name!==description(item)">{{ item.name }}</small>
   </div>
  </button>
 </div>
 <p v-if="!filtered.length&&!pending" class="cms-empty">{{ kindFilter==='video'?'目前沒有符合條件的影片。':scope==='page'?'本頁尚未使用這類素材。':scope==='current'?(retiredSelection?'這張舊圖已移出素材選項，請選擇其他圖片。':'這個欄位尚未選擇素材。'):scope==='recent'?'尚無上傳的素材。':pdfMode?'此分類目前沒有符合範圍的 PDF。':'沒有符合的素材。' }}<button v-if="scope!=='all'" type="button" class="cms-button" @click="scope='all';category='全部';query=''">查看全部素材</button></p>
 <div v-if="filtered.length>12" class="cms-actions cms-pagination"><button type="button" class="cms-button" :disabled="page===1" @click="page--">上一頁</button><span>{{ page }} / {{ Math.ceil(filtered.length/12) }} · 共 {{ filtered.length }} 筆</span><button type="button" class="cms-button" :disabled="page*12>=filtered.length" @click="page++">下一頁</button></div>
</template>
