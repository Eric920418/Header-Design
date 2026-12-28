<script setup lang="ts">
import {videoLimitMB} from '~/shared/cms/upload-check.mjs'
import {mediaUseLabels,pdfUseCategories,pdfCategoryLabels} from '~/shared/cms/media-library.mjs'
import {imageDescriptionTitle,imageDescriptionHelp} from '~/shared/cms/auxiliary-labels.mjs'
import {workspaceFor} from '~/shared/cms/workflow.mjs'
definePageMeta({layout:'admin'})
const {api,message}=useCmsAdmin(),selected=ref<any>(null),error=ref(''),notice=ref(''),busy=ref(false),grid=ref<any>()
const baseline=ref(''),usageLabels:Record<string,string>=mediaUseLabels
const pdf=computed(()=>selected.value?.mime==='application/pdf')
const original=ref('')
const video=computed(()=>selected.value?.mime==='video/mp4')
function uploaded(item:any){
 grid.value?.show(item.mime==='video/mp4'?'video':item.mime==='application/pdf'?'pdf':'image')
}
const dirty=computed(()=>!!selected.value&&JSON.stringify(selected.value)!==baseline.value)
useCmsUnsaved(dirty)
function open(item:any){original.value=item.src;selected.value={...item};baseline.value=JSON.stringify(selected.value);error.value=''}
function close(){if(!busy.value&&(!dirty.value||window.confirm('檔案說明尚未儲存，確定關閉？')))selected.value=null}
async function save(archive=false){if(busy.value||selected.value?.linkedOnly)return;if(archive&&!window.confirm('收起後將無法在修改內容時選用，確定收起這個檔案？'))return;error.value='';busy.value=true;try{await api('media',{method:'PATCH',body:{...selected.value,archived:archive}});selected.value=null;await refreshNuxtData('cms-media');notice.value=archive?'已收起這個檔案。':'檔案說明已儲存。'}catch(e){error.value=message(e)}finally{busy.value=false}}
</script>
<template><div class="cms-page"><div class="cms-heading"><div><h1>圖片與檔案</h1><p class="cms-muted">依官網單元查找，點選檔案查看使用位置。JPG、PNG、WebP 每張最多 10 MB、4,000 萬像素，未加密的 PDF 最多 30 MB，MP4 最多 {{ videoLimitMB }} MB。</p></div></div>
<AdminUploadQueue @uploaded="uploaded" />
<p v-if="error&&!selected" class="cms-error" role="alert">{{ error }}</p><p v-if="notice" class="cms-notice" role="status">{{ notice }}</p><AdminMediaGrid ref="grid" @select="open" /><AdminDialog :open="!!selected" title="檔案用途與使用位置" wide @close="close"><form v-if="selected" class="cms-form" @submit.prevent="save()"><p v-if="error" class="cms-error" role="alert">{{ error }}</p><div class="cms-media-library-detail"><div class="cms-form"><div class="cms-media-photo cms-media-detail-preview"><video v-if="video" controls playsinline preload="metadata" :src="selected.src" @error="error='影片載入失敗，請檢查連線或重新登入。'" /><div v-else-if="selected.linkedOnly&&!selected.previewCover&&/^https?:/.test(selected.src)" class="cms-media-preview"><span class="cms-media-preview-state">未提供獨立封面，請由下方開啟 PDF 查看內容。</span></div><AdminMediaPreview v-else :src="selected.previewCover||selected.src" :origin-url="selected.previewCover?undefined:selected.originUrl" :name="selected.alt||selected.name" :pdf="pdf&&!selected.previewCover" @source="!selected.linkedOnly&&(original=$event)" /></div>
<template v-if="video"><p>{{ (selected.size/1048576).toFixed(1) }} MB · MP4</p><AdminCopyLink :path="selected.src" label="影片網址" /><p class="cms-field-help">尚未發布引用前僅登入後台可播放。請將網址貼到首頁品牌承諾或服務流程的影片網址欄位。</p></template>
<a v-else :href="original"  :download="pdf?selected.name:undefined" target="_blank" rel="noopener" class="cms-button">{{ pdf?'下載 PDF':'查看原圖 ↗' }}</a>
<label>檔案名稱<input v-model="selected.name" :readonly="selected.linkedOnly" required maxlength="255" /></label>
<label>{{ pdf||video?'檔案說明':imageDescriptionTitle }}<input v-model="selected.alt" :readonly="selected.linkedOnly" maxlength="500" /><small v-if="!pdf&&!video" class="cms-field-help">{{ imageDescriptionHelp }}</small></label>
<label v-if="!selected.linkedOnly">自訂分類<input v-model="selected.category" :readonly="selected.linkedOnly" maxlength="80" :list="pdf?'media-pdf-category-options':undefined" /></label><template v-if="pdf"><datalist id="media-pdf-category-options"><option v-for="c in pdfUseCategories" :key="c.key" :value="c.label" /></datalist><p v-if="!selected.linkedOnly" class="cms-field-help">尚未引用的 PDF 可選擇上述分類；已有用途會依引用位置歸類。</p></template>
</div><section class="cms-media-locations" aria-labelledby="media-location-title"><h3 id="media-location-title">使用位置</h3>
<p v-if="pdf" class="cms-media-pdf-category"><strong>PDF 分類：</strong>{{ pdfCategoryLabels(selected).join('／')||'未分類（待確認）' }}</p>
<p class="cms-media-usage">{{ usageLabels[selected.usage]||usageLabels.unverified }}</p>
<p class="cms-field-help">「內容引用」代表後台有設定此檔案；是否顯示仍取決於頁面開關、輪播及選取項目。官網入口只提供已發布且未關閉的內容位置。</p>
<ul v-if="selected.locations?.length" class="cms-media-location-list"><li v-for="(location,index) in selected.locations" :key="index">
 <strong>{{ location.page }} → {{ location.block }}</strong><span v-if="location.item">{{ location.item }}</span><span>{{ location.field }}</span>
 <small>{{ location.state==='published'?(location.visible?'已發布內容引用':'已發布但已關閉顯示'):'草稿引用・尚未發布' }}</small>
 <div class="cms-actions"><NuxtLink class="cms-button" :to="location.editorHref">前往編輯</NuxtLink><a v-for="target in location.targets" :key="target.href" class="cms-button" :href="target.href" target="_blank" rel="noopener" :aria-label="'查看官網：'+target.label">{{ location.targets.length>1?target.label:'查看官網位置 ↗' }}</a></div>
 <p v-if="location.state==='published'&&location.visible&&!location.targets.length" class="cms-field-help">此欄位尚無精準的官網位置，請由編輯入口核對用途。</p>
</li></ul>
<p v-else class="cms-muted">{{ selected.usage==='history'?'目前內容沒有引用此檔案。原檔保留給歷史版本還原使用。':'尚未找到可對應的頁面區塊，請勿僅依檔名刪除。' }}</p>
<details v-if="selected.uses.length"><summary>內容與版本引用紀錄（{{ selected.uses.length }}）</summary><ul><li v-for="u in selected.uses" :key="u.documentId">{{ workspaceFor(u.documentId)?.title||u.title }} · {{ u.state==='published'?'已發布':u.state==='draft'?'草稿':'過去版本' }}</li></ul></details>
</section></div>
<p v-if="selected.linkedOnly" class="cms-field-help">此 PDF 使用既有官網連結，請從上述使用位置編輯檔案連結與封面。</p><p v-else-if="selected.uses.length" class="cms-field-help">已記錄的引用可用於查看使用位置。仍有內容或版本引用時，收起功能會停用。</p><div v-if="!selected.linkedOnly" class="cms-actions"><button type="button" class="cms-button" :disabled="busy||selected.uses.length>0" @click="save(true)">收起不用的檔案</button><button class="cms-button cms-button-gold" :disabled="busy">{{ busy?'儲存中…':'儲存說明' }}</button></div></form></AdminDialog></div></template>
