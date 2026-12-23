import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {runInNewContext} from 'node:vm'
import ts from 'typescript'
import {inlinePreviewUrl,inlinePreviewTarget} from '../shared/cms/inline-preview.mjs'

const url=new URL(inlinePreviewUrl('/gallery?region=北部#gallery-filter-title','stores','token',2),'https://cms.example')
assert.equal(url.pathname,'/gallery');assert.equal(url.searchParams.get('region'),'北部');assert.equal(url.hash,'#gallery-filter-title')
assert.equal(url.searchParams.get('cmsPreview'),'page:stores');assert.equal(url.searchParams.get('cmsDraft'),'token');assert.equal(url.searchParams.get('cmsInspector'),'1');assert.equal(url.searchParams.get('cmsSlide'),'2')
assert(!inlinePreviewUrl('/','home','token',-1).includes('cmsSlide'))
for(const href of ['https://other.example/','//other.example/','/\\other.example/','/admin/users','/api/admin/audit','/media/test','/%61dmin/users','/%2fother.example/','/privacy\n'])assert.throws(()=>inlinePreviewTarget(href))

const source=await readFile(new URL('../components/admin/AdminLivePositionPreview.vue',import.meta.url),'utf8'),script=source.match(/<script setup[^>]*>([\s\S]*?)<\/script>/)[1]
const parsed=ts.createSourceFile('inline.ts',script,ts.ScriptTarget.Latest,true)
const names=new Set(['armDeadline','fail','postSnapshot','locate','loadFrame','prepare','schedule','retry','receive'])
const code=ts.transpileModule(parsed.statements.filter(s=>ts.isFunctionDeclaration(s)&&names.has(s.name?.text)).map(s=>s.getText(parsed)).join('\n'),{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText
function harness(){
 const requests=[],messages=[],timers=new Map();let timerId=0
 const frame={postMessage:m=>messages.push(m)},props={pageId:'privacy',href:'/privacy#privacy-terms',documents:[{id:'view-pages-privacy',revision:1,body:{copy:{text2:'原標題'}}}]}
 const state={props,editor:undefined,mounted:true,ready:false,sequence:0,prepared:'',loadedPath:'',locationRequest:0,recovery:0,controller:undefined,timer:undefined,deadline:undefined,width:{value:570},frame:{value:{contentWindow:frame}},frameUrl:{value:''},result:{value:undefined},error:{value:''},fieldErrors:{value:[]},current:{value:false},state:{value:''},location:{origin:'https://cms.example'},AbortController,JSON,
  snapshot:{get value(){return JSON.stringify({action:'preview',documents:props.documents})}},
  message:e=>[e.data?.message||e.message,e.data?.data?.traceId].filter(Boolean).join('\n'),
  api:(path,options)=>new Promise((resolve,reject)=>requests.push({path,options,resolve,reject})),
  setTimeout:(fn,ms)=>{const id=++timerId;timers.set(id,{fn,ms});return id},clearTimeout:id=>timers.delete(id),
 }
 state.desiredUrl=()=>inlinePreviewUrl(props.href,props.pageId,state.result.value?.previewToken||'',props.slide)
 runInNewContext(code,state)
 const respond=(index,token)=>requests[index].resolve({documents:JSON.parse(requests[index].options.body?JSON.stringify(requests[index].options.body.documents):'[]'),previewToken:token})
 return{state,requests,messages,timers,frame,respond}
}
const h=harness(),s=h.state
const first=s.prepare();assert.equal(h.requests.length,1)
s.props.documents[0].body.copy.text2='更新標題'
h.respond(0,'outdated');await first
assert.equal(s.result.value,undefined,'A response for outdated input must never load into the frame')
const latest=s.prepare();h.respond(1,'current');await latest
assert.equal(s.result.value.previewToken,'current');assert.match(s.frameUrl.value,/cmsDraft=current/)
assert.equal(h.requests[1].options.timeout,20000);assert.equal(h.requests[1].options.retry,0)
s.receive({origin:'https://other.example',source:h.frame,data:{type:'sakura:ready'}})
s.receive({origin:s.location.origin,source:{},data:{type:'sakura:ready'}})
assert.equal(h.messages.length,0,'Both origin and frame window must match')
s.receive({origin:s.location.origin,source:h.frame,data:{type:'sakura:ready'}})
assert.equal(h.messages.at(-1).type,'sakura:preview')
s.receive({origin:s.location.origin,source:h.frame,data:{type:'sakura:applied',previewToken:'outdated'}})
assert.equal(s.current.value,false)
s.receive({origin:s.location.origin,source:h.frame,data:{type:'sakura:applied',previewToken:'current'}})
assert.equal(s.current.value,true);assert.equal(h.messages.at(-1).type,'sakura:locate')
const oldLocation=s.locationRequest;s.props.href='/privacy#privacy-revision';s.locate()
s.receive({origin:s.location.origin,source:h.frame,data:{type:'sakura:located',requestId:oldLocation,found:false}})
assert.equal(s.state.value,'目前輸入的官網畫面','An old location result must not change the current status')
const next=s.prepare();h.requests[2].reject({data:{message:'完整欄位錯誤',data:{traceId:'trace-test',fieldErrors:[{path:'copy.text2',message:'標題過長'}]}}});await next
assert.match(s.error.value,/完整欄位錯誤\ntrace-test/);assert.equal(s.fieldErrors.value[0].message,'標題過長');assert.equal(s.current.value,false)
const failedState=s.state.value
s.receive({origin:s.location.origin,source:h.frame,data:{type:'sakura:located',requestId:s.locationRequest,found:true}})
assert.equal(s.state.value,failedState,'Location acknowledgements cannot hide a failed preview')
const refresh=s.prepare(true);h.respond(3,'recovered');await refresh
assert.match(s.frameUrl.value,/cmsDraft=recovered/)
const timeout=[...h.timers.values()].find(t=>t.ms===20000);assert(timeout);timeout.fn();assert.match(s.error.value,/20 秒/)
const count=h.requests.length;s.width.value=0;await s.prepare();s.width.value=570;s.mounted=false;await s.prepare();assert.equal(h.requests.length,count,'Hidden and unmounted previews must not request snapshots')
console.log('PASS actual-page preview: local URL boundaries, preserved anchors/query/slide, stale input responses, frame origin/source isolation, token/location acknowledgement ordering, complete field errors, recovery, timeouts and hidden/unmounted requests')
