import assert from 'node:assert/strict'
import {mediaLibrary,mediaInCollection,mediaLocationSummary,pdfUseCategories,pdfMediaCategories,pdfCategoryLabels,isRetiredMedia} from '../shared/cms/media-library.mjs'
import seed from '../shared/cms/seed.json' with {type:'json'}
const source=seed.find(d=>d.id==='view-pages-builders-catalogues'),data=structuredClone(source.data),schema=source.schema
const image='/media/11111111-1111-1111-1111-111111111111',pdf='/media/22222222-2222-2222-2222-222222222222'
data.catalogues[0].cover=image;data.catalogues[0].pdfUrl=pdf
const versions=[{id:source.id,schema,body:data,versionId:'pub',publishedId:'pub',draftId:'pub'}]
const rows=[{id:image.slice(7),name:'cover',uses:[{documentId:source.id,state:'published'}]},{id:pdf.slice(7),name:'file',uses:[{documentId:source.id,state:'published'}]},{id:'33333333-3333-3333-3333-333333333333',name:'old',uses:[{documentId:source.id,state:'history'}]},{id:'44444444-4444-4444-4444-444444444444',name:'unmapped',uses:[{documentId:source.id,state:'published'}]},{id:'55555555-5555-5555-5555-555555555555',name:'upload',uses:[]}]
const original=JSON.stringify({rows,versions}),result=mediaLibrary(rows,versions)
const retired={id:'66666666-6666-6666-6666-666666666666',originUrl:'/section-3/service-process/breadcrumb-df.jpg',name:'breadcrumb-df.jpg',uses:[{documentId:'site-visuals',state:'published'}]}
const retiredBefore=JSON.stringify(retired)
assert(isRetiredMedia(retired))
assert(isRetiredMedia({src:retired.originUrl+'?rev=2#preview'}))
assert(isRetiredMedia({src:'/media/'+retired.id},[retired]),'A selected media ID must not reintroduce the retired image')
assert(!isRetiredMedia({name:'breadcrumb-df.jpg',originUrl:'/uploads/custom-room.jpg'}),'Never retire a different image based only on its filename')
assert(!isRetiredMedia({originUrl:'/section-3/store-songzhu.jpg'}),'The current store hero remains available')
assert.equal(JSON.stringify(retired),retiredBefore,'Retiring a picker choice must preserve stored metadata and references')
assert.equal(JSON.stringify({rows,versions}),original,'Read-only projection must never mutate original values')
for(const m of result.slice(0,2)){
 assert.equal(m.usage,'published');assert(m.units.includes('builders'));assert(m.locations.length)
 const l=m.locations[0];assert.equal(l.page,'建商專區型錄');assert.equal(l.item,data.catalogues[0].title);assert(l.path.startsWith('catalogues.0.'))
 const url=new URL(l.editorHref,'https://example.invalid');assert.equal(url.searchParams.get('sitePage'),'builder-catalogues');assert.equal(url.searchParams.get('list'),source.id+':catalogues');assert.equal(url.searchParams.get('item'),data.catalogues[0].id)
 assert(l.targets.every(t=>t.href.startsWith('/builders/catalogues')))
 assert(mediaInCollection(m,'current'));assert(!mediaInCollection(m,'history'));assert(mediaLocationSummary(m).some(s=>s.includes('建商專區型錄')))
}
assert(mediaInCollection(result[2],'history'));assert(!mediaInCollection(result[2],'current'));assert.equal(result[2].locations.length,0)
assert(mediaInCollection(result[3],'unverified'));assert(!mediaInCollection(result[3],'current'));assert(mediaInCollection(result[4],'unverified'))
const draft=mediaLibrary(rows,[{...versions[0],versionId:'draft',draftId:'draft'}])[0]
assert.equal(draft.locations[0].state,'draft');assert.deepEqual(draft.locations[0].targets,[],'Draft must never point to the published page as proof')
const hidden=structuredClone(versions);hidden[0].body.cmsSettings={visible:false};assert(mediaLibrary(rows,hidden)[0].locations.every(l=>!l.visible&&!l.targets.length),'Closed page has no public usage link')
const byOrigin=mediaLibrary([{...rows[0],originUrl:'/cover.webp'}],[{...versions[0],body:{...data,catalogues:[{...data.catalogues[0],cover:'/cover.webp?rev=2'}]}}])[0];assert(byOrigin.locations.length,'Original URLs with cache query still match')
const without=mediaLibrary(rows,[{...versions[0],body:{...data,catalogues:[]}}]);assert.equal(without[0].locations.length,0,'Never retain stale locations after content changes')
const visual=seed.find(d=>d.id==='site-visuals'),visualBody=structuredClone(visual.data);visualBody.images.asset_10b5a86c=image
const shared=mediaLibrary([{...rows[0],uses:[{documentId:visual.id,state:'published'}]}],[{id:visual.id,schema:visual.schema,body:visualBody,versionId:'shared',publishedId:'shared',draftId:'shared'}])[0]
assert(shared.units.includes('home')&&shared.units.includes('shared'),'Shared image must retain all actual unit contexts')
assert(shared.locations.some(l=>l.pageId==='home')&&shared.locations.some(l=>l.pageId==='visuals'))
assert(shared.locations.every(l=>l.targets.some(t=>t.href==='/#brand-promise')),'Shared poster must point to its existing public section')
const disabledRows=structuredClone(versions);disabledRows[0].body.catalogues[0].enabled=false;assert(mediaLibrary(rows,disabledRows)[0].locations.every(l=>!l.visible&&!l.targets.length))
console.log('PASS read-only media locations, exact row editor links, unit grouping, original URLs, current/history/unmapped partitions, disabled pages, draft isolation and changed references')

const pdfOnly={mime:'application/pdf',name:'developer-catalogue.pdf',category:'官網既有素材',uses:[],locations:[]}
assert.equal(pdfUseCategories.length,4)
assert.deepEqual(pdfUseCategories.map(c=>c.label),['品牌系列型錄','廚房產品型錄','建商專區型錄','加盟資料'])
for(const c of pdfUseCategories){
 assert.deepEqual(pdfMediaCategories({...pdfOnly,locations:[{pageId:c.pages[0]}]}),[c.key])
 assert.deepEqual(pdfCategoryLabels({...pdfOnly,uses:[{documentId:c.documents[0],state:'history'}]}),[c.label])
 assert.deepEqual(pdfMediaCategories({...pdfOnly,category:c.label}),[c.key])
}
assert.deepEqual(pdfMediaCategories(pdfOnly),[],'Never guess PDF category from a filename')
assert.deepEqual(pdfMediaCategories({...pdfOnly,mime:'image/jpeg',category:'加盟資料'}),[])
assert.deepEqual(pdfMediaCategories({...pdfOnly,locations:[{pageId:'builder-catalogues'},{pageId:'series-catalogue'}]}),['series','builders'],'Shared PDF retains multiple current uses')
assert.deepEqual(pdfMediaCategories({...pdfOnly,locations:[{pageId:'builder-catalogues'}],uses:[{documentId:'data-franchise',state:'history'}]}),['builders'],'Current location supersedes old unrelated purpose')
assert.deepEqual(pdfMediaCategories({...pdfOnly,uses:[{documentId:'view-pages-builders-catalogues',state:'published'},{documentId:'data-franchise',state:'history'}]}),['builders'],'Published document supersedes historical use when no current block exists')
assert.deepEqual(pdfMediaCategories({...pdfOnly,category:'廚房商品型錄'}),['products'],'Legacy manual classification remains usable without rewriting metadata')
console.log('PASS four PDF classifications, exact current/history references, shared use, manual unreferenced PDFs, legacy labels and no filename guessing')

const linkedBody=structuredClone(data),linkedUrl='https://www.sakura-kitchenlife.com.tw/uploads/files/shares/Catalogue/existing.pdf';linkedBody.catalogues[0].pdfUrl=linkedUrl
const linkedVersions=[{...versions[0],body:linkedBody}],linkedBefore=JSON.stringify(linkedVersions),linked=mediaLibrary([],linkedVersions)
assert.equal(JSON.stringify(linkedVersions),linkedBefore,'Discovering linked PDFs must not mutate source data')
assert.equal(linked.length,1);assert(linked[0].linkedOnly);assert.equal(linked[0].src,linkedUrl);assert.equal(linked[0].originUrl,linkedUrl);assert.equal(linked[0].previewCover,image);assert.equal(linked[0].usage,'published');assert.deepEqual(pdfMediaCategories(linked[0]),['builders'])
assert.equal(mediaLibrary([{...rows[1],mime:'application/pdf',originUrl:linkedUrl}],linkedVersions).length,1,'Existing media record and linked URL must not duplicate a PDF')
const duplicated={...linkedBody,catalogues:[linkedBody.catalogues[0],{...linkedBody.catalogues[0],id:'second',title:'Second reference'}]};assert.equal(mediaLibrary([],[{...versions[0],body:duplicated}]).length,1)
const seriesSource=seed.find(d=>d.id==='data-catalogues'),series=mediaLibrary([],[{id:seriesSource.id,schema:seriesSource.schema,body:seriesSource.data,versionId:'series',publishedId:'series',draftId:'series'}]);assert.equal(series.length,8);assert(series.every(m=>m.linkedOnly&&pdfMediaCategories(m).includes('series')&&m.previewCover),'All eight existing series PDFs must be findable with original public covers')
console.log('PASS read-only linked PDFs, original URLs and covers, all eight series catalogues, exact editor locations and no duplicates or source writes')

const suiteSource=seed.find(d=>d.id==='data-kitchenSeries'),suitePdfs=mediaLibrary([],[{id:suiteSource.id,schema:suiteSource.schema,body:suiteSource.data,versionId:'suite',publishedId:'suite',draftId:'suite'}]);assert(suitePdfs.length);assert(suitePdfs.every(m=>!m.previewCover),'Never borrow a whole series hero image as an attached PDF cover');console.log('PASS suite attachment PDFs keep unknown classification and no borrowed cover')
