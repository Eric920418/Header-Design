// Pure regression tests. No credentials, CMS writes or remote requests.
import assert from 'node:assert/strict'
import {projectPublication,savedPublication} from '../server/cms/publication.mjs'
import {pageBlocks,pageEditor} from '../shared/cms/page-editors.mjs'
import {documentSchema} from '../shared/cms/document-schema.mjs'
import {editingSchema} from '../shared/cms/presentation.mjs'
import seed from '../shared/cms/seed.json' with {type:'json'}

const {id,data:live,schema:raw}=seed.find(d=>d.id==='news-articles')
const schema=documentSchema(id,raw)
const draft=structuredClone(live)
const video=structuredClone(draft.items.find(item=>item.summary.category==='video'))
Object.assign(video,{id:'unpublished-video',slug:'unpublished-video'})
delete video.detail.caseLink
draft.items.unshift(video)
const latest=doc=>doc.items.find(item=>item.summary.category==='latest')
latest(draft).summary.excerpt='尚未發布'
const current=structuredClone(draft),expected=structuredClone(live)
latest(current).summary.title=latest(expected).summary.title='只發布這一欄'
const original=JSON.stringify({live,draft,current})
assert.deepEqual(projectPublication(live,draft,current),expected)
assert.deepEqual(projectPublication(live,draft,draft),live)
assert.equal(JSON.stringify({live,draft,current}),original)

function select(page,keys=[]){
 const fields=pageBlocks(pageEditor(page),[{id,schema}]).flatMap(block=>block.fields)
 return savedPublication({id,body:draft,publishedBody:live,revision:7,schema:editingSchema(schema,id),title:'消息'},fields,new Set(keys))
}
const options=select('news-video').options
assert.equal(options.length,1)
assert.equal(select('news-latest').options.length,1)
assert(!JSON.stringify(select('franchise').options).includes(video.slug))
const selected=[options[0].key]
assert.deepEqual(select('news-latest',selected).target,live)
assert.deepEqual(select('news-video').target,live)
assert.deepEqual(select('news-video',selected).target,{...live,items:[video,...live.items]})

const row=id=>({id,title:id,image:'/'+id+'.png',url:'/'+id})
const [a,b,c,d,e]=['a','b','c','d','e'].map(row)
const pending={...a,image:'/draft.jpg'}
assert.deepEqual(projectPublication([a,b,c],[d,pending,c],[d,c,pending]),[c,b,a])
assert.deepEqual(projectPublication([a,b,c],[d,pending,c],[e,d,pending]),[e,a,b])
assert.deepEqual(projectPublication([a,b,c],[d,pending,c],[d,{...pending,title:'A'},c]),[{...a,title:'A'},b,c])
assert.throws(()=>projectPublication([a,b,c,d],[b,a,c,d],[b,a,d,c]),e=>e.statusCode===409)
assert.throws(()=>projectPublication([a],[d,a],[{...d,title:'D'},a]),e=>e.statusCode===409)
assert.throws(()=>projectPublication(['a','b'],['draft','a','b'],['draft','new','b']),e=>e.statusCode===409)
assert.throws(()=>projectPublication([a],[a],[a,a]),e=>e.statusCode===409)
console.log('PASS isolated fields, hidden drafts, category selection, stable row additions/removals/order, conflicts and immutability')
