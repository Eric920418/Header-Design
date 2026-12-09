import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {editingSchema} from '../shared/cms/presentation.mjs'
import {linkSettings,linkSetting,focusedLinkSetting,testLinkUrl} from '../shared/cms/link-settings.mjs'
import {pageEditor,pageBlocks} from '../shared/cms/page-editors.mjs'
import {pageChanges} from '../shared/cms/changes.mjs'
import {validate,safeLink} from '../server/cms/content.mjs'
import {checkPageBody} from '../server/cms/page-editors.mjs'
const doc=JSON.parse(await readFile(new URL('../shared/cms/seed.json',import.meta.url))).find(d=>d.id==='view-components-SiteFooter'),before=JSON.stringify(doc),schema=editingSchema(doc.schema,doc.id),page=pageEditor('footer'),blocks=pageBlocks(page,[doc]),block=blocks.find(b=>b.id==='footer:數位展板與社群連結')
assert.equal(Object.entries(linkSettings).flatMap(([id,fields])=>Object.entries(fields).filter(([,field])=>field.directUrl).map(([path])=>id+':'+path)).length,2)
for(const [key,label]of [['field4','數位展板連結'],['field7','YouTube 社群連結']]){
 const path='copy.'+key,field=schema.fields.copy.fields[key]
 assert.equal(field.label,label);assert.equal(field.directUrl,true);assert.equal(field.format,'url');assert.equal(field.destination,true)
 const target=focusedLinkSetting(block,{[doc.id]:doc.data},null,path,doc.id)
 assert.equal(target.effective,doc.data.copy[key]);assert.equal(target.label,label)
 const next={...doc.data,copy:{...doc.data.copy,[key]:'https://example.invalid/path?label=one&value=two#test'}}
 validate(next,doc.schema);checkPageBody(page,doc.id,doc.data,next,doc.schema)
 const changes=pageChanges(blocks,[doc],{[doc.id]:doc.data},{[doc.id]:next});assert.equal(changes.length,1);assert.equal(changes[0].path,path)
 for(const other of Object.keys(doc.data.copy).filter(k=>k!==key))assert.equal(next.copy[other],doc.data.copy[other])
 assert.equal(testLinkUrl(next.copy[key]),next.copy[key])
 const invalid={...next,copy:{...next.copy,[key]:'javascript:alert(1)'}};assert.throws(()=>validate(invalid,doc.schema),e=>e.statusCode===400&&/網址/.test(e.message))
}
assert.equal(schema.fields.copy.fields.field2.directUrl,undefined);assert.equal(linkSetting(doc.id,'sitemapGroups.0.links.0.1').directUrl,undefined)
for(const value of [undefined,null,'','not a url','/knowledge','//example.com','javascript:alert(1)','data:text/html,bad','https://user:secret@example.com','https://example.com\\path','https://example.com\n/path','https://'+'a'.repeat(2000)])assert.equal(testLinkUrl(value),'',String(value))
for(const value of ['https://example.com/','http://example.com/path?x=1&y=2#name','https://例子.台灣/測試']){assert.equal(testLinkUrl(value),value);assert(safeLink(value))}
assert.equal(JSON.stringify(doc),before)
console.log('PASS two direct URL fields, exact labels/values, unchanged other pickers, scoped edits, original icons and immutable content; safe HTTP/HTTPS test links and rejected unsafe input')
