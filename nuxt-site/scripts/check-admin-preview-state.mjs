import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {runInNewContext} from 'node:vm'
import {createRequire} from 'node:module'
import {createServer} from 'node:http'
import ts from 'typescript'
import {ref,computed,watch,nextTick,reactive} from 'vue'
import {valueAt} from '../shared/cms/page-editors.mjs'
import {itemPublication} from '../shared/cms/changes.mjs'
import {itemWebsitePath} from '../shared/cms/workbench.mjs'
import {productLevels,productPreviewOptions,productPreviewSteps} from '../shared/cms/product-levels.mjs'
import {copyInfo,productDoc,productPreview} from '../shared/cms/shared-copy.mjs'
import {contentAliases,publicContent,sharedSources} from '../shared/cms/public-content.mjs'

// Exercise the editor's actual handlers without a browser, SQL or content writes.
const source=await readFile(new URL('../components/admin/AdminResourceEditor.vue',import.meta.url),'utf8')
const script=source.match(/<script setup[^>]*>([\s\S]*?)<\/script>/)[1]
const parsed=ts.createSourceFile('editor.ts',script,ts.ScriptTarget.Latest,true)
const handlers=new Set(['failPreview','sendPreview','receive','checkPreview','reloadPreview'])
const code=ts.transpileModule(parsed.statements.filter(s=>ts.isFunctionDeclaration(s)&&handlers.has(s.name?.text)).map(s=>s.getText(parsed)).join('\n'),{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText
function editor(){
 const timers=new Map(),messages=[],requests=[];let timerId=0,token=0
 const frame={postMessage:message=>messages.push(message)}
 const state={docs:{value:[{id:'home'}]},bodies:{value:{home:{title:'保留的輸入'}}},workspace:{value:{id:'home'}},previewReady:{value:false},previewResult:{value:null},initialToken:{value:''},previewError:{value:''},previewState:{value:''},fieldErrors:{value:[]},previewFrame:{value:{contentWindow:frame}},previewNeedsReload:false,previewRecoveryAttempts:0,sequence:0,previewTimer:undefined,location:{origin:'https://cms.example'},JSON,
  payload:()=>({action:'preview',documents:[{id:'home',revision:1,body:structuredClone(state.bodies.value.home)}]}),
  message:e=>e.message,
  api:async(path,options)=>{requests.push({path,options});return{previewToken:'snapshot-'+ ++token,documents:[]}},
  setTimeout:(fn,ms)=>{const id=++timerId;timers.set(id,{fn,ms});return id},clearTimeout:id=>timers.delete(id),
 }
 runInNewContext(code+'\nthis.check=checkPreview;this.fail=failPreview;this.receiveMessage=receive;',state)
 return{state,timers,messages,requests,frame}
}
const {state,timers,messages,requests,frame}=editor()
await state.check();const firstToken=state.initialToken.value
assert.equal(state.previewState.value,'正在載入官網畫面…');assert.equal(timers.size,1)
state.fail('官網畫面無法載入，請確認網路後重試。');assert.equal(timers.size,0)
await state.check()
assert.notEqual(state.initialToken.value,firstToken,'After a failed frame, new input must load a fresh snapshot instead of waiting for the old frame')
assert.equal(state.previewState.value,'正在載入官網畫面…');assert.equal(timers.size,1)
assert.equal(requests.at(-1).options.timeout,20000);assert.equal(requests.at(-1).options.retry,0)
state.previewReady.value=true;await state.check()
assert.equal(state.previewState.value,'正在更新效果…');assert.equal(messages.length,1)
state.receiveMessage({origin:state.location.origin,source:frame,data:{type:'sakura:applied',previewToken:'stale'}})
assert.equal(timers.size,1,'An old acknowledgement must not finish the current update')
state.receiveMessage({origin:state.location.origin,source:frame,data:{type:'sakura:applied',previewToken:state.previewResult.value.previewToken}})
assert.equal(timers.size,0);assert.equal(state.previewState.value,'目前輸入的效果・尚未更新官網')
const appliedToken=state.initialToken.value
state.fail('官網預覽沒有回應，請重新載入預覽。')
assert.equal(state.previewReady.value,false)
state.receiveMessage({origin:state.location.origin,source:frame,data:{type:'sakura:applied',previewToken:state.previewResult.value.previewToken}})
assert.match(state.previewError.value,/沒有回應/,'A late acknowledgement cannot clear a failed preview')
await state.check();assert.notEqual(state.initialToken.value,appliedToken)
state.api=async()=>{throw Object.assign(Error('request timeout'),{cause:{name:'TimeoutError'}})}
await state.check();assert.match(state.previewError.value,/超過 20 秒/);assert.equal(state.bodies.value.home.title,'保留的輸入')
const overlap=editor(),pending=[]
overlap.state.api=()=>new Promise(resolve=>pending.push(resolve))
const old=overlap.state.check(),latest=overlap.state.check()
pending[1]({previewToken:'latest',documents:[]});await latest
pending[0]({previewToken:'old',documents:[]});await old
assert.equal(overlap.state.initialToken.value,'latest','A late response must not replace the newest preview')
console.log('PASS: failed-frame recovery, bounded requests, fresh snapshots, current-token acknowledgement, retained inputs and stale-response isolation')
const initial=editor();let initialChecks=0
Object.assign(initial.state,{docs:ref([]),bodies:ref({}),baseline:ref(''),active:ref(''),error:ref(''),props:{id:'home'},route:{query:{}},watch,timer:undefined})
initial.state.dirty=computed(()=>JSON.stringify(initial.state.bodies.value)!==initial.state.baseline.value)
initial.state.api=async()=>({id:'home',body:{title:'初始文字'}})
initial.state.checkPreview=()=>{initialChecks++}
const load=parsed.statements.find(s=>ts.isFunctionDeclaration(s)&&s.name?.text==='load').getText(parsed)
const bodyWatcher=parsed.statements.find(s=>ts.isExpressionStatement(s)&&s.getText(parsed).startsWith('watch(bodies,')).getText(parsed)
runInNewContext(ts.transpileModule(load+'\n'+bodyWatcher+'\nthis.loadBody=load;',{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText,initial.state)
await initial.state.loadBody();await nextTick()
for(const [id,timer]of initial.timers){initial.timers.delete(id);timer.fn()}
assert.equal(initialChecks,1,'Initial document loading must not start a second preview that interrupts the first iframe')
console.log('PASS: one initial preview check instead of two')

const pageSource=await readFile(new URL('../components/admin/AdminPageEditor.vue',import.meta.url),'utf8'),pageParsed=ts.createSourceFile('page-editor.ts',pageSource.match(/<script setup[^>]*>([\s\S]*?)<\/script>/)[1],ts.ScriptTarget.Latest,true)
const pageHandlers=new Set(['failPreview','sendPreview','receive','checkPreview','reloadPreview','showPreview','closePreview','save'])
const pageCode=ts.transpileModule(pageParsed.statements.filter(s=>ts.isFunctionDeclaration(s)&&pageHandlers.has(s.name?.text)||ts.isExpressionStatement(s)&&s.getText(pageParsed).startsWith('watch(bodies,')).map(s=>s.getText(pageParsed)).join('\n'),{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText
const idle={active:ref({id:'home:品牌系列'}),mobileMenuBlock:'menu:手機選單文字',editorApi:'page-editors/home',props:{id:'home'},docs:ref([{id:'home',revision:1}]),bodies:ref({home:{title:'仍保留的輸入'}}),baseline:ref({home:{title:'原始內容'}}),pending:ref(true),previewOpen:ref(false),previewReady:ref(false),previewResult:ref(null),initialToken:ref(''),previewError:ref(''),previewState:ref(''),fieldErrors:ref([]),previewFrame:ref(null),mobile:ref(false),busy:ref(false),error:ref(''),notice:ref(''),confirming:ref(false),controller:undefined,sequence:0,needsReload:false,recovery:0,timer:undefined,previewTimer:undefined,observer:undefined,JSON,AbortController,watch,nextTick,document:{querySelector:()=>null},window:{innerWidth:390},location:{origin:'https://cms.example'},setTimeout,clearTimeout,message:e=>e.message,focusError:async()=>{},refreshNuxtData:async()=>{}}
let idleRequests=0
idle.api=async()=>{idleRequests++;return{previewToken:'page-token',documents:[]}}
idle.payload=action=>({action,documents:[{id:'home',revision:1,body:idle.bodies.value.home}]})
runInNewContext(pageCode+'\nthis.open=showPreview;this.close=closePreview;this.check=checkPreview;this.savePage=save;this.fail=failPreview;this.receiveMessage=receive;',idle)
idle.bodies.value.home.title='關閉時修改';await nextTick();assert.equal(idleRequests,0,'Closed preview must make no validation requests')
idle.open();await nextTick();await new Promise(resolve=>setImmediate(resolve));assert.equal(idleRequests,1);assert.equal(idle.mobile.value,true);assert.equal(idle.initialToken.value,'page-token',idle.previewError.value)
idle.close();assert.equal(idle.previewResult.value,null);assert.equal(idle.initialToken.value,'');assert.equal(idle.controller.signal.aborted,true)
idle.bodies.value.home.title='關閉後繼續修改';await nextTick();assert.equal(idleRequests,1,'Closing preview cancels background updates')
await idle.check(false);assert.equal(idleRequests,2);assert.equal(idle.previewOpen.value,false);assert.equal(idle.previewResult.value,null,'Publish validation must not open a preview')
idle.api=async()=>({ok:true});await idle.savePage();assert.match(idle.error.value,/未回傳完整儲存結果/);assert.equal(idle.bodies.value.home.title,'關閉後繼續修改');assert.equal(idle.baseline.value.home.title,'原始內容')
idle.workbench={rows:ref({'home:slides':{order:['row-1'],saved:{'row-1':{title:'舊值'}}}})};idle.valueAt=valueAt;idle.bodies.value.home.slides=[{title:'新存檔值'}]
idle.api=async()=>({documents:[{id:'home',revision:2,body:JSON.parse(JSON.stringify(idle.bodies.value.home))}]});assert.equal(await idle.savePage(),true);assert.equal(idle.workbench.rows.value['home:slides'].saved['row-1'].title,'新存檔值');assert.equal(idle.baseline.value.home.slides[0].title,'新存檔值')
idle.reviewedInput=ref(JSON.stringify(idle.payload('review')))
idle.selectedChanges=ref(['selected-slide'])
const liveHome={title:'保留官網標題',slides:[{title:'新存檔值'}]}
idle.api=async(path,{body})=>{
 assert.deepEqual([...body.selected],['selected-slide'])
 return {documents:[{id:'home',revision:3,body:JSON.parse(JSON.stringify(idle.bodies.value.home)),publishedBody:structuredClone(liveHome)}]}
}
assert.equal(await idle.savePage('publish'),true)
assert.deepEqual(JSON.parse(JSON.stringify(idle.docs.value[0].publishedBody)),liveHome,'Use the server public snapshot, never copy pending drafts into it')
assert.equal(idle.bodies.value.home.title,'關閉後繼續修改')
idle.bodies.value.home.title='發布後的另一份草稿'
assert.equal(await idle.savePage('publish'),false)
assert.match(idle.error.value,/重新確認發布內容/)
idle.api=async()=>({documents:[{id:'home',revision:4,body:JSON.parse(JSON.stringify(idle.bodies.value.home)),publishedId:null}]})
await idle.savePage('unpublish');assert.equal(idle.docs.value[0].publishedBody,null)
console.log('PASS: successful save refreshes each item cancellation baseline; malformed responses preserve previous baselines and input')
assert.match(pageSource,/<aside v-if="previewOpen"/)
console.log('PASS: actual page editor is idle until preview is opened, defaults to phone on narrow screens, cancels on close, keeps confirmation separate, and retains input on malformed save responses')
// Execute the header's actual route decisions: new/hidden rows use private preview only.
const selection=ref({documentId:'news-articles',path:'items',index:0,value:{id:'new',slug:'new-test',enabled:true,summary:{category:'latest'}}})
const routeState={computed,itemPublication,itemWebsitePath,props:reactive({id:'news-latest'}),workbench:{selection},positionSelection:selection,docs:ref([{id:'news-articles',publishedBody:{items:[]}}]),active:ref({href:'/news/latest'}),activeDocs:ref([{publishedBody:{copy:{}}}]),pageData:ref({href:'/news/latest'}),caseManagement:ref(false),newsArticleList:ref(false),franchiseNews:ref(false),knowledgeArticles:ref(false),focusedLink:ref(null),positionBlock:ref(null),seriesLocation:path=>path,storeCasesPageId:'store-cases'}
Object.assign(routeState,{focusedDocument:ref(''),focusedField:ref(''),productDoc,copyInfo,productPreview,productPreviewOptions,sampleBrand:ref('sakura'),selectedProductPage:ref(''),})
const routing=pageParsed.statements.filter(s=>ts.isVariableStatement(s)&&['const productBrand=','const productLevels=','const productField=','const productPages=','const productPage=','const locationHref=','const publicLocation='].some(start=>s.getText(pageParsed).startsWith(start))).map(s=>s.getText(pageParsed)).join('\n')
runInNewContext(ts.transpileModule(routing+'\nthis.privatePath=locationHref;this.publicPath=publicLocation;',{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText,routeState)
assert.equal(routeState.publicPath.value,'');assert.equal(routeState.privatePath.value,'/news/latest/new-test')
routeState.docs.value[0].publishedBody.items=[JSON.parse(JSON.stringify(selection.value.value))];assert.equal(routeState.publicPath.value,'/news/latest/new-test')
selection.value.value.enabled=false;assert.equal(routeState.publicPath.value,'/news/latest/new-test','Draft hiding must not change the real website link');assert.equal(routeState.privatePath.value,'/news/latest','A hidden draft is previewed on its list, not a nonexistent detail')
routeState.docs.value[0].publishedBody.items[0].enabled=false;assert.equal(routeState.publicPath.value,'')
routeState.docs.value[0].publishedBody.items[0].enabled=true;selection.value.value.enabled=true
routeState.focusedLink.value={path:'items.0.detail.sections.0.links.0.url'};routeState.positionBlock.value={previewPage:'/news/latest/new-test#cms-article-links-1'}
assert.equal(routeState.publicPath.value,'/news/latest/new-test#cms-article-links-1');assert.equal(routeState.privatePath.value,'/news/latest/new-test#cms-article-links-1')
console.log('PASS: new and hidden content cannot expose a public 404 link; published links use the actual published identity')
for(const brand of ['sakura','svago','teka']){
 const id='catalog-'+brand,href='/products/'+brand
 const product={id:'1',enabled:true},detail='/products/'+brand+'/item/1'
 routeState.props.id='products-'+brand
 routeState.focusedLink.value=null
 routeState.positionBlock.value=routeState.active.value={kind:'products',href}
 routeState.docs.value=routeState.activeDocs.value=[{id,publishedBody:{items:[product]}}]
 selection.value=null
 assert.equal(routeState.privatePath.value,href)
 assert.equal(routeState.publicPath.value,href)
 selection.value={documentId:id,path:'items',value:product,index:0,href:detail}
 assert.equal(routeState.privatePath.value,detail)
 assert.equal(routeState.publicPath.value,detail)
 selection.value.value.enabled=false
 assert.equal(routeState.privatePath.value,href)
 assert.equal(routeState.publicPath.value,'')
}
console.log('PASS: read-only product lists open the requested product preview and avoid hidden detail links')
selection.value=null
for(const [brand,id,parentId] of [['sakura',5,83301],['svago',82001,81002],['teka',83314,83312]]){
 const root='/products/'+brand,cat=root+'/category/'+id,child=root+'/category/81111',leaf=root+'/category/81112'
 const levels=productLevels(brand,[
  {id,parentId,name:'家電'},{id:81111,parentId:id,name:'--- 電器'},{id:81112,parentId:81111,name:'系列A'},
  {id:81113,parentId:id,name:'隱藏'},{id:81114,parentId:81114,name:'循環'},
 ],[{id:1,classPath:id+',81111,81112'},{id:2,classPath:id+',81111,81112'},{id:3,classPath:id+',81113',enabled:false}])
 assert.equal(levels.related,true)
 assert.deepEqual(levels.pages.map(p=>p.path),[cat,child,leaf])
 assert.deepEqual(levels.pages.map(p=>p.label),['分類 · 家電','系列 · 電器','商品列表 · 系列A'])
 for(const area of ['hero','breadcrumb','catalogue','list']){
  for(const group of [levels,{pages:[]},undefined]){
   assert(!productPreviewOptions(brand,area,group).some(p=>p.path.endsWith('/all')))
  }
 }
 const options=productPreviewOptions(brand,'breadcrumb',levels)
 assert.deepEqual(productPreviewSteps(options,leaf).map(s=>s.value),[cat,child,leaf])
 assert.deepEqual(productPreviewSteps(options,cat).map(s=>s.value),[cat,cat])
 for(const common of [false,true]){
  routeState.props.id='products-'+(common?'shared':brand)
  routeState.sampleBrand.value=brand
  routeState.pageData.value={positionPresentation:{productLevels:{[brand]:{...levels,published:true}}}}
  routeState.activeDocs.value=[{publishedBody:{}}]
  for(const [key,page,expected] of [
    ['heroTitle',root,root+'#sakura-product-title'],['heroTitle',child,child+'#near-suction-page-title'],
    ['homeLabel',leaf,leaf+'#product-brand-breadcrumb'],['allLabel',leaf,root],
    ['detailLabel',child,levels.detail+'#product-brand-breadcrumb'],['listEnglish',leaf,leaf+'#near-suction-products-title'],
    ['catalogueButton',child,child+'#product-catalogue-heading'],['catalogueTitle',levels.detail,levels.detail+'#product-catalogue-heading'],
    ['noResults',leaf,root],
    ['relatedLabel',leaf,levels.detail+'#related-products-title'],['specsLabel',root,levels.detail+'#product-attachments-title'],
  ]){
   routeState.selectedProductPage.value=page
   routeState.active.value={fields:[{documentId:productDoc,path:(common?'shared_':'PRODUCT_BRANDS.'+brand+'.')+key,schema:{sharedCopy:true}}]}
   assert.equal(routeState.privatePath.value,expected,key)
   assert.equal(routeState.publicPath.value,expected,key)
  }
  routeState.selectedProductPage.value=root+'/all'
  for(const key of ['catalogueTitle','listEnglish']){
   routeState.active.value={fields:[{documentId:productDoc,path:(common?'shared_':'PRODUCT_BRANDS.'+brand+'.')+key,schema:{sharedCopy:true}}]}
   assert.equal(routeState.privatePath.value.split('#')[0],cat)
   assert.equal(routeState.publicPath.value.split('#')[0],cat)
  }
  routeState.pageData.value.positionPresentation.productLevels[brand]={published:true,pages:[]}
  assert.equal(routeState.privatePath.value,root)
  routeState.pageData.value.positionPresentation.productLevels[brand].published=false
  assert.equal(routeState.publicPath.value,'')
 }
}
console.log('PASS: category hierarchy, shared and custom fields, correct public and preview links for all three brands')
// A lazy fetch query may run after setup, outside the active Nuxt request context.
const productListSource=await readFile(new URL('../components/internal/ProductListPage.vue',import.meta.url),'utf8')
const productQuery=productListSource.slice(productListSource.indexOf('const route = useRoute()'),productListSource.indexOf('const search = ref('))
const capturedRoute=ref({page:'2',q:'GH',cmsPreview:'page:products-sakura',cmsDraft:'snapshot'})
let settingUp=true
const options=await runInNewContext(ts.transpileModule(`(async()=>{${productQuery};return data})()`,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText,{
 computed,category:29,brand:'sakura',useFetch:(_url,config)=>({data:config}),
 useRoute(){assert(settingUp,'useRoute must run during setup');return {get query(){return capturedRoute.value}}},
})
settingUp=false
assert.deepEqual({...options.query.value},{category:29,...capturedRoute.value})
capturedRoute.value={cmsDraft:'ignored'}
assert.deepEqual({...options.query.value},{category:29,page:'1',q:''})
const lateMessages=[],lateFrame={postMessage:m=>lateMessages.push(m)}
idle.previewFrame.value={contentWindow:lateFrame};idle.api=async()=>({previewToken:'late-ready',documents:[{id:'home',body:JSON.parse(JSON.stringify(idle.bodies.value.home))}]})
idle.open();await nextTick();await new Promise(resolve=>setImmediate(resolve));idle.fail('官網畫面載入超過 20 秒')
idle.receiveMessage({origin:idle.location.origin,source:idle.previewFrame.value.contentWindow,data:{type:'sakura:ready'}})
assert.equal(lateMessages.length,1,'A late ready signal must recover the current validated snapshot')
idle.receiveMessage({origin:idle.location.origin,source:idle.previewFrame.value.contentWindow,data:{type:'sakura:applied',previewToken:'late-ready'}})
assert.equal(idle.previewError.value,'');assert.equal(idle.previewState.value,'目前輸入的效果・尚未更新官網')
idle.fail('官網畫面載入超過 20 秒');idle.bodies.value.home.title='較新的尚未檢查輸入'
idle.receiveMessage({origin:idle.location.origin,source:idle.previewFrame.value.contentWindow,data:{type:'sakura:ready'}})
assert.equal(lateMessages.length,1,'A late frame must not claim an older snapshot represents newer input')
idle.close();assert.match(pageSource,/v-if="previewResult&&initialToken" :href="previewUrl" target="_blank" rel="noopener noreferrer"/)
console.log('PASS: late ready recovers only matching input; stalled embedded previews offer the protected standalone view')
const adminSource=await readFile(new URL('../composables/useCmsAdmin.ts',import.meta.url),'utf8'),adminContext={useState:()=>ref(null),useRequestFetch:()=>async()=>({})}
runInNewContext(ts.transpileModule(adminSource.replace('import.meta.client','true').replace('export function','function')+'\nthis.admin=useCmsAdmin();',{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText,adminContext)
assert.match(adminContext.admin.message({message:'[POST] timeout',cause:{name:'TimeoutError'}}),/超過時間/)
assert.match(adminContext.admin.message({message:'Failed to fetch'}),/無法連線/)
assert.equal(adminContext.admin.message({message:'transport',data:{message:'有人已修改內容',data:{traceId:'trace-test'}}}),'有人已修改內容\n追蹤編號：trace-test')
console.log('PASS: network and timeout errors use Chinese; server conflict details and trace IDs remain intact')

const resourceSource=await readFile(new URL('../composables/useCmsResource.ts',import.meta.url),'utf8')
function resources(preview=true,client=true){
 const states=new Map(),route={query:preview?{cmsPreview:'home',cmsDraft:'first'}:{}},requests=[]
 const context={contentAliases,publicContent,sharedSources,useRoute:()=>route,useState:(key,init)=>{if(!states.has(key))states.set(key,ref(init()));return states.get(key)},
  useAsyncData:async(key,fetch)=>({data:ref(await fetch()),error:ref(null)}),useNuxtApp:()=>({isHydrating:false,payload:{data:{}}}),
  useRequestFetch:()=>async path=>{requests.push(path);return{title:'官網原有文字'}},createError:options=>Object.assign(Error(options.message),options)}
 const code=ts.transpileModule(resourceSource.replace(/^import .*\n/,'').replace('export async function','async function').replaceAll('import.meta.client',String(client)),{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText
 runInNewContext(code+'\nthis.read=useCmsResource;',context)
 return{context,route,states,requests}
}
const cached=resources()
await cached.context.read('site-visuals',{});cached.route.query.cmsDraft='next';await cached.context.read('site-visuals',{})
assert.equal(cached.requests.length,1,'Unedited preview resources must not be fetched again on every text change')
cached.states.get('cms-unsaved-preview').value['site-visuals']={title:'目前修改的文字'}
assert.equal((await cached.context.read('site-visuals',{})).title,'目前修改的文字');assert.equal(cached.requests.length,1)
for(const fixture of [resources(false),resources(true,false)]){await fixture.context.read('site-visuals',{});await fixture.context.read('site-visuals',{});assert.equal(fixture.requests.length,2,'Published requests and server renders must remain fresh')}
const fresh=resources();await fresh.context.read('site-visuals',{});assert.equal(fresh.requests.length,1,'A new preview must load a fresh baseline')
console.log('PASS: unedited preview resources are reused; current input wins; fresh previews, SSR and the published site still fetch current data')
// Use the installed fetch client against a real silent server to verify cancellation.
const require=createRequire(import.meta.url),{$fetch}=await import(createRequire(require.resolve('nuxt/package.json')).resolve('ofetch'))
let attempts=0
const server=createServer(()=>{attempts++})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
try{
 const stalled=editor(),started=Date.now()
 stalled.state.api=(path,options)=>$fetch(`http://127.0.0.1:${server.address().port}`,options)
 await stalled.state.check()
 assert.match(stalled.state.previewError.value,/超過 20 秒/);assert(Date.now()-started<25000);assert.equal(attempts,1)
 assert.equal(stalled.state.bodies.value.home.title,'保留的輸入')
 console.log('PASS: a silent HTTP server is aborted after 20 seconds, without retries or input loss')
}finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve))}
