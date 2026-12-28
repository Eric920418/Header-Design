import assert from 'node:assert/strict'
import {createReadStream,readFileSync,existsSync,statSync} from 'node:fs'
import seed from '../shared/cms/seed.json' with {type:'json'}
import {brandSlug,isKitchenBrand} from '../server/cms/kitchen-brands.mjs'
import {inspectVideo,videoRange} from '../server/cms/video.mjs'
import {videoLimit,checkUpload} from '../shared/cms/upload-check.mjs'
import {validate} from '../server/cms/content.mjs'
import {documentSchema} from '../shared/cms/document-schema.mjs'
import {caseSpecs} from '../shared/cms/gallery-cases.mjs'
import {fieldImpacts} from '../shared/cms/impact-targets.mjs'
import {mediaLibrary} from '../shared/cms/media-library.mjs'
import {BUILDER_SERIES_ID} from '../shared/cms/builder-series.mjs'
import {pageEditorLink} from '../shared/cms/page-editors.mjs'

assert.equal(videoLimit,524288000)
for(const path of ['pages/admin/media.vue','components/admin/AdminUploadQueue.vue','components/admin/AdminMediaGrid.vue']){
 const component=readFileSync(new URL('../'+path,import.meta.url),'utf8')
 assert.match(component, /videoLimitMB.*MB/,path)
 assert.doesNotMatch(component, /MP4[^。\n]*\d+ MB/,path)
}
assert.equal(videoRange(undefined,100),null)
for(const r of ['bytes=-','bytes=-0','bytes=100-','bytes=10-9','bytes=1-2,3-4','items=0-10'])assert.equal(videoRange(r,100),false)
assert.deepEqual(videoRange('bytes=9-10',100),{start:9,end:10,length:2})
for(const r of ['bytes=-10','bytes=90-','bytes=90-105'])assert.deepEqual(videoRange(r,100),{start:90,end:99,length:10})
const header=new File(['0000ftypisom'],'invalid.mp4',{type:'video/mp4'})
await assert.rejects(checkUpload(header,'image'),/圖片/)
await assert.rejects(checkUpload({size:videoLimit+1,type:'video/mp4'},'video'),/500 MB/)
await assert.rejects(inspectVideo(header.stream(),header.size),/格式不符/)
await assert.rejects(inspectVideo(header.stream(),videoLimit+1),/500 MB/)
const movie=new URL('../../public/section-3/service-process/video/service-guide-2027-20261027.mp4',import.meta.url)
if(existsSync(movie))assert.match(await inspectVideo(createReadStream(movie),statSync(movie).size),/^[a-f0-9]{64}$/)

const template=seed.find(d=>d.id===BUILDER_SERIES_ID)
const brand='builder-brand-8d2a8062-641e-4279-9772-030927000135'
assert.ok(isKitchenBrand(brand))
assert.ok(!isKitchenBrand(BUILDER_SERIES_ID))
for(const slug of ['','catalogues','sakura-kitchen','../event','/other','brand?','a--b','UPPER','x'.repeat(81)])assert.throws(()=>brandSlug(slug))
const route='/builders/'+brandSlug('brand-2')
const edit=pageEditorLink('builder-series',{brand},'builder-series:品牌系列')
assert.equal(edit.query.brand,brand)
assert.equal(pageEditorLink('home',edit.query).query.brand,undefined)
const impact=fieldImpacts({documentId:BUILDER_SERIES_ID,path:'copy.field1'},{brandRoute:route})
assert.equal(impact[0].href,route+'#builder-sakura-hero-image')
const mid='fb8eee80-a89e-4b95-aa95-8d33342e1e26'
const body=structuredClone(template.data)
body.copy.field1='/media/'+mid
const [record]=mediaLibrary([{id:mid,uses:[],mime:'image/webp'}],[{id:brand,title:'Brand 2',route,body,schema:template.schema,versionId:'v',publishedId:'v'}])
assert.equal(record.locations[0].documentId,brand)
assert.equal(new URL(record.locations[0].editorHref,'https://example.org').searchParams.get('brand'),brand)
assert.equal(record.locations[0].targets[0].href,route+'#builder-sakura-hero-image')
const legacy=seed.find(d=>d.id==='custom-cases')
const schema=documentSchema(legacy.id,legacy.schema)
const custom={...legacy.schema.fields.items.template,form:'L 型',style:'現代'}
validate({items:[custom]},schema)
assert.equal(caseSpecs(custom).length,8)
assert.equal(caseSpecs(custom)[0].value,'現代')
assert.equal(caseSpecs(custom)[3].value,'L 型')
custom.article=[{title:'段落標題',paragraphs:['說明'],images:['/a.webp','/b.webp']}]
validate({items:[custom]},schema)
assert.throws(()=>validate({items:[{...custom,contact:{}}]},schema))
const videoFields=documentSchema('site-visuals',{type:'object',fields:{}}).fields
for(const k of ['serviceVideoSrc','brandVideoSrc'])assert.equal(videoFields[k].format,'url')
console.log('PASS: video formats and ranges, brand URL and media isolation, legacy and new custom cases')
