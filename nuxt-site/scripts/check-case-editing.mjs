import assert from 'node:assert/strict'
import sharp from 'sharp'
import {caseUrlIssue,blankStore,editableTemplate} from '../shared/cms/case-editing.mjs'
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
