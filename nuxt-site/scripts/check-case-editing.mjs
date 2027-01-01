import {publishCaseOrder,projectPublication} from '../server/cms/publication.mjs'
import {caseManagementRows} from '../shared/cms/case-management.mjs'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {caseUrlIssue,blankStore,editableTemplate,mergeCaseLists,isCaseList} from '../shared/cms/case-editing.mjs'
import {caseLinkAllowed,caseParts} from '../shared/cms/case-links.mjs'
import {publicContent} from '../shared/cms/public-content.mjs'
import {normalizeMedia} from '../server/cms/media.mjs'
import {checkUpload,uploadFile,videoLimit} from '../shared/cms/upload-check.mjs'
import {checkPageBody} from '../server/cms/page-editors.mjs'
import {pageEditor} from '../shared/cms/page-editors.mjs'
import {documentSchema} from '../shared/cms/document-schema.mjs'
import seed from '../shared/cms/seed.json' with {type:'json'}

const id='data-storeCases',custom='custom-cases'
const store=seed.find(d=>d.id===id)
const schema=documentSchema(id,store.schema)
const blank=blankStore(schema.fields.storeCases.template)
assert.deepEqual(blank.article,[{paragraphs:[]}])
assert.deepEqual(blank.images,[])
assert.equal(blank.contact.phone,'')
assert.equal(blank.title,'')
assert(editableTemplate('knowledge-articles','items')&&editableTemplate(id,'storeCases')&&editableTemplate(custom,'items'))
assert(!editableTemplate('catalog-cases','items'))
assert(!isCaseList(id,'storeCases.0.images')&&!isCaseList(custom,'items.0.article')&&!isCaseList('knowledge-articles','items'))
const oldStores=[{slug:'s1'},{slug:'s2'}],oldCustom=[{id:'a'},{id:'b'}]
const keys=rows=>rows.map(r=>r.id??r.slug)
const merge=(stores,items)=>keys(mergeCaseLists(stores,items))
assert.deepEqual(merge(oldStores,oldCustom),['s1','s2','a','b'])
const saved={items:[{id:'d',caseListedAt:0},{id:'c',caseListedAt:0},...oldCustom]}
const live={items:oldCustom}
const onlyD=projectPublication(live,live,saved,path=>path==='items.0')
const first=publishCaseOrder(custom,live,saved,onlyD,100)
assert.deepEqual(merge(oldStores,first.target.items),['d','s1','s2','a','b'])
assert.deepEqual(keys(first.draft.items),['c','d','a','b'])
assert.equal(saved.items[0].caseListedAt,0)
const storeDraft={storeCases:[{slug:'s3',caseListedAt:0},...oldStores]}
const stores=publishCaseOrder(id,{storeCases:oldStores},storeDraft,storeDraft,200).target.storeCases
assert.deepEqual(merge(stores,first.target.items),['s3','d','s1','s2','a','b'])
const second=publishCaseOrder(custom,first.target,first.draft,first.draft,300)
assert.deepEqual(merge(stores,second.target.items),['c','s3','d','s1','s2','a','b'])
const manual=structuredClone(second.target)
manual.items.push(manual.items.shift())
manual.items[0].title='修改舊案例'
const edited=publishCaseOrder(custom,second.target,manual,manual,400)
assert.deepEqual(edited.target,manual)
assert.deepEqual(merge(stores,manual.items),['d','s3','a','s1','s2','b','c'])
const rows=caseManagementRows([...stores.map(r=>({...r,source:'門市案例'})),{source:'來源案例',slug:'cloud'}],manual.items.map((value,index)=>({value,index})),manual.items)
assert.deepEqual(keys(rows),[...merge(stores,manual.items),'cloud'])
assert.deepEqual(keys(mergeCaseLists(stores,saved.items)),['d','c','s3','s1','s2','a','b'])
const mixed={items:[saved.items[0],{...saved.items[1],enabled:false},...oldCustom]}
const posted=publishCaseOrder(custom,live,mixed,mixed,500)
assert.deepEqual(posted.draft,posted.target,'A hidden case in the release must not create a phantom draft order change')
assert.equal(posted.target.items[1].caseListedAt,0)
assert.deepEqual(keys(publicContent(custom,posted.target).items),['d','a','b'])
assert.deepEqual(publishCaseOrder(custom,null,manual,manual,600).target,manual)
const next=structuredClone(store.data)
next.storeCases[0].article.reverse()
next.storeCases.push({...blank,slug:'new-copy',urlSlug:'my-gallery'})
checkPageBody(pageEditor('store-cases'),id,store.data,next,schema)
const row=publicContent(id,next).storeCases.at(-1)
assert.equal(row.slug,'my-gallery')
assert.equal(row.originalSlug,'new-copy')
assert.equal(next.storeCases.at(-1).slug,'new-copy')
const item={id:'ab123456-abcd-4abc-a123-abcdef123456'}
const versions={[id]:{published:next},[custom]:{draft:{items:[item]}}}
const testUrl=urlSlug=>caseUrlIssue(custom,{items:[{...item,urlSlug}]},versions)
for(const invalid of ['new-copy','MY-GALLERY','../123',item.id,'//test','帶空白 123','/gallery/test'])assert(testUrl(invalid),invalid)
assert.equal(testUrl('taipei-home_1'),undefined)
assert(caseUrlIssue(id,{storeCases:[{slug:'new-copy',urlSlug:'another'}]},versions))
assert.equal(caseUrlIssue(id,next,versions),undefined)
assert.deepEqual(caseParts('來看[案例](/gallery)和[產品](https://example.org/)').map(p=>p.url),[undefined,'/gallery',undefined,'https://example.org/'])
for(const url of ['//fake','javascript:alert','data:text/html,hello','https://u:p@example.com','/\\site']){
 assert(!caseLinkAllowed(url))
 assert(!caseParts('[文字]('+url+')').some(p=>p.url))
}
const image=sharp({create:{width:20,height:13,channels:4,background:'#ff009988'}})
for(const [ext,mime]of [['jpg','image/jpeg'],['png','image/png'],['PNG','image/x-png'],['png','']]){
 const bytes=await (ext==='jpg'?image.clone().jpeg():image.clone().png()).toBuffer()
 const file=uploadFile(new File([bytes],'case.'+ext,{type:mime}))
 await checkUpload(file,'image')
 const saved=await normalizeMedia(bytes,file.type)
 assert.equal(saved.mime,'image/webp')
 if(ext!=='jpg')assert.equal((await sharp(saved.bytes).metadata()).hasAlpha,true)
}
const wrong=new File([await image.clone().jpeg().toBuffer()],'wrong.png',{type:'image/png'})
await checkUpload(wrong,'image')
assert.equal((await normalizeMedia(Buffer.from(await wrong.arrayBuffer()),wrong.type)).mime,'image/webp')
const mp4=new File(['0000ftypisom'],'video.mp4',{type:'video/mp4'})
for(const size of [282*1024**2,videoLimit])await checkUpload({size,type:mp4.type,slice:mp4.slice.bind(mp4)},'video')
assert.equal(videoLimit,500*1024**2)
console.log('PASS blank cases, reordering, protected identities, case routes, links, transparent PNG, JPEG and video sizes')
