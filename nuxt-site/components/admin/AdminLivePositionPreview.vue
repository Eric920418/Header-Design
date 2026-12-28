<script setup lang="ts">
import {inlinePreviewUrl} from '~/shared/cms/inline-preview.mjs'
const editor=inject<any>('cms-live-position-preview',null)
const props=defineProps<{pageId:string;documents:any[];href:string;slide?:number}>()
const {api,message}=useCmsAdmin()
const host=ref<HTMLElement>(),frame=ref<HTMLIFrameElement>(),width=ref(0),mobile=ref(false),frameUrl=ref(''),result=ref<any>(),error=ref(''),fieldErrors=ref<any[]>([]),state=ref('正在準備官網畫面…'),current=ref(false)
const viewportWidth=computed(()=>mobile.value?390:1440),viewportHeight=computed(()=>mobile.value?844:900)
const scale=computed(()=>Math.min(1,width.value/viewportWidth.value))
const viewportStyle=computed(()=>({height:Math.round(viewportHeight.value*scale.value)+'px'}))
const frameStyle=computed(()=>({width:viewportWidth.value+'px',height:viewportHeight.value+'px',transform:`scale(${scale.value})`}))
const snapshot=computed(()=>JSON.stringify({action:'preview',documents:props.documents}))
let mounted=false,ready=false,sequence=0,prepared='',loadedPath='',locationRequest=0,recovery=0,controller:AbortController|undefined,timer:ReturnType<typeof setTimeout>|undefined,deadline:ReturnType<typeof setTimeout>|undefined,observer:ResizeObserver|undefined
const desiredUrl=()=>inlinePreviewUrl(props.href,props.pageId,result.value?.previewToken||'',props.slide)
function armDeadline(){clearTimeout(deadline);deadline=setTimeout(()=>fail('官網預覽超過 20 秒沒有回應，請重試；目前輸入仍保留。'),20000)}
function fail(reason:string){clearTimeout(deadline);current.value=false;error.value=reason;state.value='目前輸入尚未套用到預覽';ready=false}
function postSnapshot(){
 if(!ready||!result.value||prepared!==snapshot.value)return
 state.value='正在套用目前輸入…';current.value=false
 frame.value?.contentWindow?.postMessage(JSON.parse(JSON.stringify({type:'sakura:preview',documents:result.value.documents,previewToken:result.value.previewToken})),location.origin)
 armDeadline()
}
function locate(){
 if(!ready||!result.value||prepared!==snapshot.value)return
 try{
  const url=desiredUrl(),path=url.split('#')[0].replace(/([?&])cmsDraft=[^&]*/,'$1cmsDraft=')
  if(path!==loadedPath){loadFrame();return}
  frame.value?.contentWindow?.postMessage({type:'sakura:locate',href:url,requestId:++locationRequest},location.origin)
 }catch(e){fail(message(e))}
}
function loadFrame(){
 const url=desiredUrl();loadedPath=url.split('#')[0].replace(/([?&])cmsDraft=[^&]*/,'$1cmsDraft=')
 ready=false;current.value=false;state.value='正在載入官網畫面…';frameUrl.value=url;armDeadline()
}
async function prepare(force=false){
 if(!mounted||!width.value||!props.documents.length)return
 controller?.abort();controller=new AbortController();const n=++sequence,signature=snapshot.value
 current.value=false;state.value='正在準備目前輸入…';error.value='';fieldErrors.value=[]
 try{
  const response=await api(editor?.editorApi||'page-editors/'+props.pageId,{method:'POST',body:JSON.parse(signature),timeout:20000,retry:0,signal:controller.signal})
  if(!mounted||n!==sequence||signature!==snapshot.value)return
  if(!Array.isArray(response?.documents)||typeof response?.previewToken!=='string')throw Error('官網預覽未收到完整內容，請重試。')
  result.value=response;prepared=signature
  if(force||!frameUrl.value||!ready)loadFrame();else postSnapshot()
 }catch(e:any){if(!mounted||n!==sequence||controller?.signal.aborted)return;fieldErrors.value=e.data?.data?.fieldErrors||[];fail(message(e))}
}
function schedule(){
 if(!mounted||!width.value)return
 sequence++;controller?.abort();clearTimeout(timer);current.value=false;state.value='正在準備目前輸入…'
 timer=setTimeout(()=>void prepare(),400)
}
function retry(){recovery=0;void prepare(true)}
function receive(event:MessageEvent){
 if(event.origin!==location.origin||event.source!==frame.value?.contentWindow)return
 if(event.data?.type==='sakura:ready'){ready=true;postSnapshot()}
 if(event.data?.type==='sakura:applied'&&event.data.previewToken===result.value?.previewToken&&prepared===snapshot.value){
  clearTimeout(deadline);current.value=true;error.value='';fieldErrors.value=[];recovery=0;state.value='目前輸入的官網畫面';locate()
 }
 if(event.data?.type==='sakura:located'&&event.data.requestId===locationRequest&&current.value&&prepared===snapshot.value){state.value=event.data.found?'目前輸入的官網畫面':'已顯示官網頁面，可在預覽內捲動查看'}
 if(event.data?.type==='sakura:preview-error'){
  fail(event.data.message||'官網預覽載入失敗，請重試。')
  if(event.data.previewExpired&&recovery<1){recovery++;void prepare(true)}
 }
}
const mobileMenu=computed(()=>props.href.includes('cmsFocus=mobile-menu'))
watch(mobileMenu,active=>{if(active)mobile.value=true})
watch(mobile,()=>{
 if(mounted&&frameUrl.value&&result.value){
  ready=false
  current.value=false
  state.value='正在切換預覽尺寸…'
  armDeadline()
 }
})
watch(snapshot,schedule)
watch(()=>props.pageId,()=>{sequence++;controller?.abort();clearTimeout(timer);clearTimeout(deadline);ready=false;result.value=undefined;prepared='';loadedPath='';frameUrl.value='';error.value='';schedule()})
watch(()=>[props.href,props.slide],()=>{if(ready&&current.value)locate()})
onMounted(()=>{
 mounted=true;mobile.value=mobileMenu.value||window.innerWidth<768;window.addEventListener('message',receive)
 observer=new ResizeObserver(entries=>{
  const previous=width.value;width.value=Math.max(0,(entries[0]?.contentRect.width||0)-2)
  if(!width.value){sequence++;controller?.abort();clearTimeout(timer);clearTimeout(deadline);ready=false;current.value=false}
  else if(!previous)void prepare()
 })
 if(host.value)observer.observe(host.value)
})
onBeforeUnmount(()=>{mounted=false;sequence++;controller?.abort();observer?.disconnect();clearTimeout(timer);clearTimeout(deadline);window.removeEventListener('message',receive)})
</script>

<template>
 <section ref="host" class="cms-live-position-preview" aria-label="官網即時預覽" :aria-busy="!current&&!error">
  <div class="cms-live-position-tools">
   <div role="group" aria-label="預覽螢幕尺寸"><button type="button" class="cms-button" :aria-pressed="!mobile" @click="mobile=false">桌機</button><button type="button" class="cms-button" :aria-pressed="mobile" @click="mobile=true">手機</button></div>
   <button type="button" class="cms-button" @click="retry">重新載入</button>
  </div>
  <p class="cms-live-position-state" role="status">{{ state }} · 不會更新官網</p>
  <div v-if="error" class="cms-error" role="alert"><p>{{ error }}</p><ul v-if="fieldErrors.length"><li v-for="(issue,index) in fieldErrors" :key="index">{{ issue.label||issue.path }}：{{ issue.message }}</li></ul><button type="button" class="cms-button" @click="retry">重試預覽</button></div>
  <div v-if="frameUrl&&width" class="cms-live-position-viewport" :class="{'is-stale':!current}" :style="viewportStyle"><iframe ref="frame" :key="frameUrl+mobile" :src="frameUrl" :style="frameStyle" title="右側目前輸入的官網畫面" @error="fail('官網畫面載入失敗，請重試；目前輸入仍保留。')" /></div>
  <p v-else-if="!error" class="cms-empty" role="status">正在載入實際官網版面…</p>
 </section>
</template>

<style scoped>
.cms-live-position-preview{min-width:0;max-width:100%;}
.cms-live-position-tools,.cms-live-position-tools>[role=group]{display:flex;align-items:center;gap:6px;flex-wrap:wrap;}
.cms-live-position-tools{justify-content:space-between;}
.cms-live-position-tools .cms-button{min-height:36px;padding:6px 10px;color:#1c1c1d;background:#fff;font-size:12px;}
.cms-live-position-tools .cms-button[aria-pressed=true]{background:#f7edda;border-color:#caa05c;}
.cms-live-position-state{margin:9px 0;color:#66625a;font-size:12px;line-height:1.6;}
.cms-live-position-viewport{position:relative;overflow:hidden;max-width:100%;background:#f5f4f1;border:1px solid #e5e3dd;border-radius:5px;}
.cms-live-position-viewport.is-stale{opacity:.6;}
.cms-live-position-viewport iframe{position:absolute;top:0;left:0;max-width:none;border:0;background:#fff;transform-origin:top left;}
.cms-live-position-preview .cms-error{white-space:pre-wrap;overflow-wrap:anywhere;}
</style>
