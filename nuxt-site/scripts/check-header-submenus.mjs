import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {headerDocument,headerSubmenuSchema,submenuLabel,seriesMenuLabel,updateSubmenu,headerSeriesFields,headerSeriesEditorTarget,withoutSeriesMenuLabel,usesSeriesSettings} from '../shared/cms/header-submenus.mjs'
import {documentSchema} from '../shared/cms/document-schema.mjs'
import {editingSchema} from '../shared/cms/presentation.mjs'
import {validate} from '../server/cms/content.mjs'
import {checkPageBody} from '../server/cms/page-editors.mjs'
import {pageEditor,pageBlocks,seriesCardEditorLink,seriesCardRedirect} from '../shared/cms/page-editors.mjs'
import {pageChanges} from '../shared/cms/changes.mjs'
const doc=JSON.parse(await readFile(new URL('../shared/cms/seed.json',import.meta.url))).find(d=>d.id===headerDocument),snapshot=JSON.stringify(doc),body=doc.data,schema=documentSchema(doc.id,doc.schema),page=pageEditor('menu')
assert.deepEqual(headerSubmenuSchema(doc.id,schema),schema)
assert.equal(editingSchema(schema,doc.id).fields.leftNav.item.fields.children.item.fields.displayLabel.label,'子選單顯示文字')
validate(body,schema)
const children=body.leftNav[0].children
assert.deepEqual(children.map(submenuLabel),['品牌系列','設計靈感','廚房裝修指南','品牌系列型錄'])
for(const legacy of ['桌機左標題','桌機右標題','手機展開文字',''])assert.equal(seriesMenuLabel(body.leftNav[0],legacy),legacy,'Unedited legacy headings must not change')
let updated=updateSubmenu(children,0,'displayLabel','廚房系列',children)
assert.equal(submenuLabel(updated[0]),'廚房系列');assert.equal(updated[0].label,children[0].label)
for(const legacy of ['桌機左標題','手機展開文字'])assert.equal(seriesMenuLabel({...body.leftNav[0],children:updated},legacy),'廚房系列')
assert.deepEqual(updateSubmenu(updated,0,'displayLabel',children[0].label,children),children,'Revert must remove the optional override')
const saved=structuredClone(updated);updated=updateSubmenu(saved,0,'displayLabel','其他名稱',saved);assert.deepEqual(updateSubmenu(updated,0,'displayLabel','廚房系列',saved),saved)
for(const [index,key,value] of [[1,'label','靈感案例'],[1,'to','/knowledge'],[3,'external',false]]){
 const changed=updateSubmenu(children,index,key,value,children);assert.equal(changed[index][key],value)
 children.forEach((child,i)=>{if(i!==index)assert.deepEqual(changed[i],child)})
 const next={...body,leftNav:body.leftNav.map((item,i)=>i===0?{...item,children:changed}:item)}
 validate(next,schema);checkPageBody(page,doc.id,body,next,schema)
 const changes=pageChanges(pageBlocks(page,[{...doc,schema}]),[{...doc,body,schema}],{[doc.id]:body},{[doc.id]:next})
 assert.equal(changes.length,1);assert.equal(changes[0].path,`leftNav.0.children.${index}.${key}`)
}
assert.deepEqual(updateSubmenu(updateSubmenu(children,1,'external',true,children),1,'external',false,children),children,'Revert must not introduce a false flag')
const next={...body,leftNav:body.leftNav.map((item,i)=>i===0?{...item,children:updateSubmenu(children,0,'displayLabel','系列選單',children)}:item)}
validate(next,schema);checkPageBody(page,doc.id,body,next,schema);assert.equal(next.leftNav[0].seriesMega,true);assert.deepEqual(next.copy,body.copy)
const invalid=structuredClone(next);invalid.leftNav[0].children[0].displayLabel=' ';assert.throws(()=>validate(invalid,schema),e=>e.statusCode===400&&/不可空白/.test(e.message))
assert.equal(JSON.stringify(doc),snapshot)
console.log('PASS submenu order, label/link edits, independent legacy headings, explicit series override, immutable other items, exact revert, scoped writes and blank-name validation')
const blocks=pageBlocks(page,[{...doc,schema}]),left=blocks.find(b=>b.id==='menu:左側主導覽')
assert(!blocks.some(b=>b.id==='menu:品牌系列選單設定'),'Series settings must have one owner')
assert(left.aliases.includes('menu:品牌系列選單設定'));assert(left.aliases.includes('menu:展開選單中的系列文字'))
for(const path of headerSeriesFields.filter(p=>p!=='copy.text7'))assert.equal(blocks.filter(b=>b.fields.some(f=>f.path===path)).length,1)
assert.equal(editingSchema(schema,doc.id).fields.copy.fields.text7.hidden,true,'Retired restriction hint must not remain editable')
for(const block of ['menu:品牌系列選單設定','menu:展開選單中的系列文字']){
 const query={section:'shared',sitePage:'menu',block,field:'copy.text5',q:'系列',page:'2'},target=headerSeriesEditorTarget(query,body)
 assert.deepEqual(target,{...query,block:'menu:左側主導覽',list:headerDocument+':leftNav',item:'0',submenu:'series'})
 assert.equal(headerSeriesEditorTarget(target,body),undefined,'Canonical links must not redirect again')
 assert.equal(headerSeriesEditorTarget({...target,item:'1'},body),undefined,'An old field query must not trap later menu selections')
}
assert.equal(usesSeriesSettings({seriesMega:false},{seriesMega:true}),true,'Cancelling a disabled series menu must still restore its related title changes')
assert.equal(usesSeriesSettings({label:'廚房產品'},{}),false)
assert.equal(headerSeriesEditorTarget({block:'menu:右側主導覽'},body),undefined)
assert.equal(headerSeriesEditorTarget({block:'menu:品牌系列選單設定'},{leftNav:[]}),undefined)
assert.equal(headerSeriesEditorTarget({block:'menu:品牌系列選單設定'},{leftNav:[body.leftNav[1],body.leftNav[0]]}).item,'1')
const unified=updateSubmenu(children,0,'displayLabel','共用系列名稱',children)
assert.deepEqual(withoutSeriesMenuLabel(unified),children);assert.deepEqual(withoutSeriesMenuLabel(children),children)
for(const path of ['copy.text3','copy.text4','copy.text5','copy.text6','copy.text16']){
 const next=structuredClone(body);next.copy[path.slice(5)]='驗證文字'
 validate(next,schema);checkPageBody(page,doc.id,body,next,schema)
 const edits=pageChanges(blocks,[{...doc,schema}],{[doc.id]:body},{[doc.id]:next});assert.equal(edits.length,1);assert.equal(edits[0].blockId,left.id)
}
assert.equal(JSON.stringify(doc),snapshot)
console.log('PASS one series-settings owner, retained source paths, exact redirects with reordered parent, original-title restoration and isolated shared-field writes')

const cardScope='data-kitchenStyles:KITCHEN_STYLES'
const seriesList=seriesCardEditorLink(undefined,{section:'shared'})
const card=seriesCardEditorLink('harmony',{section:'shared'})
assert(!page.ids.includes('data-kitchenStyles'),'Editing the menu must never write shared series drafts')
assert(pageEditor('home').ids.includes('data-kitchenStyles'))
assert.deepEqual(seriesList,{path:'/admin/home',query:{section:'shared',returnPath:'/admin/content',sitePage:'home',block:'home:品牌系列'}})
assert.deepEqual(card,{...seriesList,query:{...seriesList.query,list:cardScope,item:'harmony'}})
assert.deepEqual(seriesCardRedirect({section:'shared',sitePage:'series',list:cardScope,item:'harmony'}),card)
console.log('PASS direct links to shared series cards with the homepage as their only editor')
