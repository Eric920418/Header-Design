import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {newArticleTable,editArticleTable,articleTableIssue,articleTableSchema,articleTablesSchema,editMaterialTable} from '../shared/cms/article-tables.mjs'
import {documentSchema} from '../shared/cms/document-schema.mjs'
import {editingSchema} from '../shared/cms/presentation.mjs'
import {validate} from '../server/cms/content.mjs'
import {publicContent} from '../shared/cms/public-content.mjs'
import {systemCabinetDocument,systemCabinetSections,withSystemCabinetSections} from '../shared/cms/system-cabinet-sections.mjs'
const seed=JSON.parse(await readFile(new URL('../shared/cms/seed.json',import.meta.url))),snapshot=JSON.stringify(seed)
const table={caption:'比較表',headers:['甲','乙','丙'],rows:[['A1','B1','C1'],['A2','B2','C2']]},before=JSON.stringify(table)
assert.deepEqual(editArticleTable(table,'remove-column',1),{...table,headers:['甲','丙'],rows:[['A1','C1'],['A2','C2']]})
assert.deepEqual(editArticleTable(table,'remove-row',0).rows,[table.rows[1]])
assert.equal(editArticleTable(table,'cell',1,'修改',2).rows[1][2],'修改')
assert.equal(editArticleTable(table,'header',1,'標題').headers[1],'標題')
assert.equal(JSON.stringify(table),before)
let matrix=newArticleTable()
for(let i=0;i<30;i++)matrix=editArticleTable(matrix,'add-column')
for(let i=0;i<110;i++)matrix=editArticleTable(matrix,'add-row')
assert.equal(matrix.headers.length,20);assert.equal(matrix.rows.length,100);validate(matrix,articleTableSchema)
for(let i=0;i<30;i++)matrix=editArticleTable(matrix,'remove-column',0)
for(let i=0;i<110;i++)matrix=editArticleTable(matrix,'remove-row',0)
assert.deepEqual(matrix,{headers:[''],rows:[['']]});assert.equal(articleTableIssue(matrix),undefined)
for(const invalid of [{headers:[],rows:[[]]},{headers:['A'],rows:[]},{headers:['A','B'],rows:[['A']]},{headers:['A'],rows:[['A','B']]},{headers:['A'],rows:[['A'],null]},{headers:['A'],rows:[[42]]},{headers:['A'],rows:[['A']],html:'<script>'}])assert.throws(()=>validate(invalid,articleTableSchema),e=>e.statusCode===400)
validate({headers:['<script>alert(1)</script>'],rows:[['<img src=x onerror=alert(1)>']]},articleTableSchema) // renderer must escape all cells
for(const id of ['knowledge-articles','news-articles']){
 const doc=seed.find(d=>d.id===id),schema=documentSchema(id,doc.schema),body=structuredClone(doc.data)
 validate(body,schema);assert.deepEqual(documentSchema(id,schema),schema,'Schema extensions must be idempotent')
 const ui=editingSchema(schema,id),sections=ui.fields.items.item.fields.detail.fields.sections
 assert.equal(sections.insertTemplates[0].label,'新增表格');assert.equal(sections.item.fields.table.editor,'article-table');assert.equal(sections.item.fields.table.label,'內文表格')
 const item=body.items.find(i=>i.slug!=='systemcabinet');item.detail.sections||=[];item.detail.sections.push({table});validate(body,schema)
 const projected=publicContent(id==='knowledge-articles'?'data-kitchenGuideDetails':`data-${item.summary.category==='latest'?'latestArticles':item.summary.category==='activities'?'activityArticles':'mediaVideos'}`,body)
 assert(JSON.stringify(projected).includes('A2'),'Public projections must retain table cells')
 assert.deepEqual(articleTablesSchema(id,schema),schema)
}
const system=seed.find(d=>d.id===systemCabinetDocument),original=structuredClone(system.data),sections=systemCabinetSections(original)
const custom={id:'test-table',kind:'content',content:{table}}
const edited=withSystemCabinetSections(original,[...sections,custom],original);validate(edited,documentSchema(system.id,system.schema));assert.deepEqual(withSystemCabinetSections(edited,sections,original),original)
const materials=seed.find(d=>d.id==='data-kitchenSystemCabinet'),materialSchema=documentSchema(materials.id,materials.schema)
validate(materials.data,materialSchema)
const originalMaterials=materials.data.systemCabinetMaterials
const changedMaterials=editMaterialTable(editMaterialTable(originalMaterials,'add-column'),'add-row')
assert.equal(changedMaterials.columns.length,6);assert.equal(changedMaterials.rows.length,5);assert(changedMaterials.rows.every(row=>row.values.length===6))
assert.deepEqual(editMaterialTable(editMaterialTable(changedMaterials,'remove-column',6),'remove-row',4),originalMaterials)
assert.deepEqual(editMaterialTable(originalMaterials,'remove-column',0),originalMaterials)
assert.deepEqual(editMaterialTable(originalMaterials,'remove-row',0).rows,originalMaterials.rows.slice(1))
assert.equal(editMaterialTable(originalMaterials,'cell',1,'新標籤',0).rows[1].label,'新標籤')
const broken=structuredClone(materials.data);broken.systemCabinetMaterials.rows[0].values.pop();assert.throws(()=>validate(broken,materialSchema),e=>e.statusCode===400&&/儲存格數/.test(e.message))
assert.equal(JSON.stringify(seed),snapshot,'Read-only schemas and tests must never mutate seed data')
const renderer=await readFile(new URL('../components/internal/InternalArticleTable.vue',import.meta.url),'utf8');assert(!renderer.includes('v-html'));assert(renderer.includes('scope="col"'));assert(renderer.includes('overflow:auto'))
console.log('PASS immutable cell/row/column operations, minimum/maximum bounds, rectangular validation, existing material data, shared schemas, all public projections, optional-field restoration and escaped rendering')
