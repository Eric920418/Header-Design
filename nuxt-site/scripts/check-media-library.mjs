import assert from 'node:assert/strict'
import {mediaLibrary,mediaInCollection,mediaLocationSummary} from '../shared/cms/media-library.mjs'
import seed from '../shared/cms/seed.json' with {type:'json'}
const source=seed.find(d=>d.id==='view-pages-builders-catalogues'),data=structuredClone(source.data),schema=source.schema
const image='/media/11111111-1111-1111-1111-111111111111',pdf='/media/22222222-2222-2222-2222-222222222222'
data.catalogues[0].cover=image;data.catalogues[0].pdfUrl=pdf
const versions=[{id:source.id,schema,body:data,versionId:'pub',publishedId:'pub',draftId:'pub'}]
const rows=[{id:image.slice(7),name:'cover',uses:[{documentId:source.id,state:'published'}]},{id:pdf.slice(7),name:'file',uses:[{documentId:source.id,state:'published'}]},{id:'33333333-3333-3333-3333-333333333333',name:'old',uses:[{documentId:source.id,state:'history'}]},{id:'44444444-4444-4444-4444-444444444444',name:'unmapped',uses:[{documentId:source.id,state:'published'}]},{id:'55555555-5555-5555-5555-555555555555',name:'upload',uses:[]}]
const original=JSON.stringify({rows,versions}),result=mediaLibrary(rows,versions)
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
