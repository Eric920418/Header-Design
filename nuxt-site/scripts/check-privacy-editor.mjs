import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {documentSchema} from '../shared/cms/document-schema.mjs'
import {pageEditor,pageBlocks,pageFieldValue,withValue,privacyEditorRedirect} from '../shared/cms/page-editors.mjs'
import {hasPageChanges,pageChanges} from '../shared/cms/changes.mjs'
import {privacyBreadcrumb} from '../shared/cms/page-breadcrumbs.mjs'
import {checkPageBody} from '../server/cms/page-editors.mjs'
import {validate} from '../server/cms/content.mjs'
import {fieldImpacts} from '../shared/cms/impact-targets.mjs'
const source=JSON.parse(await readFile(new URL('../shared/cms/seed.json',import.meta.url))).find(d=>d.id==='view-pages-privacy'),snapshot=JSON.stringify(source),doc={...source,schema:documentSchema(source.id,source.schema)},page=pageEditor('privacy'),blocks=pageBlocks(page,[doc]),body=source.data
assert.deepEqual(blocks.filter(b=>!b.secondary).map(b=>b.name),['主視覺設定','麵包屑編輯設定','隱私權條款'])
const hero=blocks[0],trail=blocks[1],terms=blocks[2]
assert.deepEqual(hero.fields.map(f=>f.path),['copy.field1']);assert.equal(hero.fields[0].label,'主視覺標題')
assert.deepEqual(trail.fields.map(f=>f.path),['copy.breadcrumbHome','copy.breadcrumbList'])
assert.deepEqual(terms.fields.map(f=>f.path),['sections','numbers','copy.text2','copy.text3','copy.text4'])
assert.deepEqual(terms.fields.slice(-3).map(f=>f.label),['頁面標題','最後修訂日期','公司署名'])
assert.deepEqual(privacyBreadcrumb(),{breadcrumbHome:'首頁',breadcrumbList:'隱私權政策'})
assert(!Object.hasOwn(body.copy,'breadcrumbHome'));assert(!Object.hasOwn(body.copy,'breadcrumbList'))
for(const f of [...hero.fields,...trail.fields,...terms.fields.filter(f=>f.path.startsWith('copy.'))]){
 const next=withValue(body,f.path,' 驗證文字 ');validate(next,doc.schema);checkPageBody(page,doc.id,body,next,doc.schema)
 const changes=pageChanges(blocks,[doc],{[doc.id]:body},{[doc.id]:next});assert.equal(changes.length,1);assert.equal(changes[0].path,f.path)
 const owner=blocks.find(b=>b.fields.includes(f));assert.equal(changes[0].blockId,owner.id);assert.equal(changes[0].impacts[0].href,owner===terms&&f.path!=='copy.text2'?'/privacy#privacy-revision':owner.href)
 assert.deepEqual(next.sections,body.sections);assert.deepEqual(next.numbers,body.numbers)
 if(f.path.startsWith('copy.breadcrumb')){const blank=withValue(body,f.path,' ');assert.equal(pageFieldValue({[doc.id]:blank},f),'');assert(!hasPageChanges(blocks,{[doc.id]:body},{[doc.id]:blank}));assert.equal(privacyBreadcrumb(blank.copy)[f.path.slice(5)],privacyBreadcrumb()[f.path.slice(5)])}
}
for(const [field,block]of [[undefined,'隱私權條款'],['copy.field1','主視覺設定'],['copy.text2','隱私權條款'],['copy.text3','隱私權條款'],['copy.text4','隱私權條款'],['copy.breadcrumbHome','麵包屑編輯設定']]){
 const query={sitePage:'privacy',block:'privacy:頁面標題與修訂日期',field,q:'公司',page:'2'},link=privacyEditorRedirect(query)
 assert.deepEqual(link,{path:'/admin/content',query:{...query,block:'privacy:'+block}});assert.equal(privacyEditorRedirect(link.query),undefined)
}
assert.equal(privacyEditorRedirect({sitePage:'footer',block:'privacy:頁面標題與修訂日期'}),undefined)
assert(fieldImpacts({documentId:doc.id,path:'cmsSettings.visible'}).every(target=>target.href==='/privacy'),'Whole-page visibility must not be described as only changing the terms')
assert.equal(JSON.stringify(source),snapshot)
console.log('PASS privacy entry order, one owner per field, exact labels and targets, optional breadcrumb defaults without phantom writes, immutable legal copy and narrow legacy redirects')
