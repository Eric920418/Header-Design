import {caseLists} from '../../shared/cms/case-editing.mjs'
import {publishCaseOrder} from './publication.mjs'
import {hasReferences,validateReferences} from './series-sources.mjs'
import {validateProductDetails,checkDetailTargets} from './product-details.mjs'
import {productDoc,withCatalogueLines} from '../../shared/cms/shared-copy.mjs'
import {checkProductTargets,validateHeadingMap} from './product-headings.mjs'
import {catalogBrands,catalogProductFilter,editorVersionId,syncedProductMessage} from './catalog-source.mjs'
import {loadStaticAssetPaths} from '#cms-static-assets'
import {isDeepStrictEqual} from 'node:util'
import { documentSchema } from '../../shared/cms/document-schema.mjs'
import { query, transaction, randomUUID, fail, audit } from './database.mjs'
import { HOME_GALLERY_ID } from '../../shared/cms/gallery-cases.mjs'
import { HOME_STORES_ID, storeLocationIssue } from '../../shared/cms/store-location.mjs'
import { caseLibrary, validateGalleryCases } from './case-library.mjs'
import {contentAliases,publicContent,sharedSources} from '../../shared/cms/public-content.mjs'
import {articleTableIssue} from '../../shared/cms/article-tables.mjs'
import {systemCabinetSectionIssue} from '../../shared/cms/system-cabinet-sections.mjs'
import {validateEditorialLinks} from './editorial-links.mjs'
import {editingSchema} from '../../shared/cms/presentation.mjs'
import {rowName} from '../../shared/cms/workflow.mjs'
export {contentAliases}
export function safeLink(value) {
 if(typeof value!=='string'||value.length>2000||/[\u0000-\u001f\\]/.test(value)) return false
 if(value==='')return true
 if(value.startsWith('/')&&!value.startsWith('//')){try{const decoded=decodeURIComponent(value.split(/[?#]/)[0]);return !decoded.startsWith('//')&&!/[\\\u0000-\u001f]/.test(decoded)&&!decoded.split('/').includes('..')}catch{return false}}
 if(value.startsWith('#'))return true
 try{const u=new URL(value);return ['https:','http:','mailto:','tel:'].includes(u.protocol)&&!u.username&&!u.password}catch{return false}
}
export function normalizeVideos(value,schema,path='內容'){
 if(value===undefined||value===null)return value
 if(schema.type==='object'){for(const[k,s]of Object.entries(schema.fields))if(Object.hasOwn(value,k))value[k]=normalizeVideos(value[k],s,path+'.'+k)}
 else if(schema.type==='array'&&Array.isArray(value))return value.map((v,i)=>normalizeVideos(v,schema.item,`${path}[${i+1}]`))
 else if(schema.format==='youtube'&&typeof value==='string'&&!/^[A-Za-z0-9_-]{11}$/.test(value)){
  // The tail of a YouTube share link may include ?si=… or a time fragment.
  const shortId=/^([A-Za-z0-9_-]{11})(?:[?#][^\s]*)?$/.exec(value.trim())
  if(shortId)return shortId[1]
  try{const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password)throw Error();let id;if(['youtu.be','www.youtu.be'].includes(u.hostname))id=u.pathname.slice(1);else if(['youtube.com','www.youtube.com','m.youtube.com','www.youtube-nocookie.com'].includes(u.hostname)){if(u.pathname==='/watch')id=u.searchParams.get('v');else if(/^\/(embed|shorts)\//.test(u.pathname))id=u.pathname.split('/')[2]}if(!/^[A-Za-z0-9_-]{11}$/.test(id||''))throw Error();return id}catch{fail(400,`${path}：請貼上有效的 YouTube 影片網址`)}
 }return value
}
export function validate(value,schema,path='內容') {
 if(schema.productDetails)return validateProductDetails(value)
 if(schema.categoryHeadings)return validateHeadingMap(value)
 if(schema.type==='nullable'){if(value!==null&&typeof value!=='string')fail(400,`${path} 格式錯誤`);return}
 if(schema.type==='array'){
  if(!Array.isArray(value)||value.length<(schema.min||0)||value.length>2000)fail(400,`${path} 項目數不符（至少 ${schema.min||0} 項）`)
  if(schema.uniqueItems&&new Set(value.map(item=>JSON.stringify(item))).size!==value.length)fail(400,`${path} 不可包含重複項目`)
  const ids=new Set();for(const [i,v] of value.entries()){validate(v,schema.item,`${path}[${i+1}]`);const id=v?.id??v?.slug;if(id!==undefined){if(ids.has(String(id)))fail(400,`${path} 識別碼重複`);ids.add(String(id))}}
  if(schema.editor==='system-cabinet-sections'){const issue=systemCabinetSectionIssue(value);if(issue)fail(400,path+issue)}return
 }
 if(schema.type==='object'){
  if(!value||typeof value!=='object'||Array.isArray(value))fail(400,`${path} 必須是物件`)
  for(const key of Object.keys(value)){if(!Object.hasOwn(schema.fields,key))fail(400,`${path}.${key} 不支援`);validate(value[key],schema.fields[key],`${path}.${key}`)}
  for(const key of schema.required||[])if(!Object.hasOwn(value,key))fail(400,`${path}.${key} 為必填`);
  if(['article-table','material-table'].includes(schema.editor)){const issue=articleTableIssue(value,schema.editor==='material-table');if(issue)fail(400,`${path}：${issue}`)}return
 }
 if(value===undefined)return
 if(schema.enum&&!schema.enum.includes(value))fail(400,`${path} 選項無效`)
 if(typeof value!==schema.type)fail(400,`${path} 格式錯誤`)
 if(typeof value==='number'&&!Number.isFinite(value))fail(400,`${path} 必須是有限數字`)
 if(typeof value==='number'&&((schema.min!==undefined&&value<schema.min)||(schema.max!==undefined&&value>schema.max)))fail(400,`${schema.label||path} 須介於 ${schema.min}–${schema.max}`)
 if(typeof value==='string'){
  if(value.length>30000)fail(400,`${path} 最多 30000 字`)
  if(schema.format==='nav-label'&&!value.trim())fail(400,`${path} 不可空白`)
  if(['url','media'].includes(schema.format)&&!safeLink(value))fail(400,`${path} 網址不安全或格式錯誤`)
  if(schema.format==='youtube'&&!/^[A-Za-z0-9_-]{11}$/.test(value))fail(400,`${path} 必須是有效 YouTube 影片 ID`)
  if(schema.format==='media'&&value&&!value.startsWith('/')&&!/^https?:\/\//.test(value))fail(400,`${path} 素材需使用網站路徑或 HTTPS 網址`)
  if(schema.identity&&(!value.trim()||value.length>160||/[\/\\<>]/.test(value)))fail(400,`${path} 識別碼格式錯誤`)
 }
 if(Object.hasOwn(schema,'fixed')&&value!==schema.fixed)fail(400,`${path} 為固定版型設定`)
}
export function readableError(error,id,schema,body){
 if(!error.statusCode||error.statusCode>=500||error.fieldErrors?.length)return error
 const match=error.message.match(/^內容((?:\.[\w-]+|\[\d+\])*)/)
 if(match?.[1]){
  const path=match[1].replace(/\[(\d+)\]/g,(_,i)=>'.'+(Number(i)-1)).slice(1),parts=path.split('.');let s=schema,value=body
  const labels=parts.map(p=>{value=value?.[p];if(/^\d+$/.test(p)){s=s?.item;return value&&typeof value==='object'?rowName(value,Number(p)):`第 ${Number(p)+1} 項`}s=s?.fields?.[p];return s?.label||'內容'})
  error.message=error.message.replace(match[0],labels.join(' › '));error.fieldErrors=[{documentId:id,path,message:error.message}]
 }
 return error
}
function* mediaFields(value,schema,path='內容'){
 if(value===undefined||value===null)return
 if(schema.type==='object'){
  for(const [key,field] of Object.entries(schema.fields))yield* mediaFields(value[key],field,`${path}.${key}`)
 }else if(schema.type==='array'){
  for(const [index,item] of value.entries())yield* mediaFields(item,schema.item,`${path}[${index+1}]`)
 }else if(schema.format==='media'&&value){
  yield {value,path}
 }
}

function mediaError(id,body,schema,path,message){
 const error=Object.assign(new Error(path?`${path}：${message}`:message),{statusCode:400})
 throw path?readableError(error,id,editingSchema(schema,id),body):error
}

export async function validatePublicationMedia(id,body,schema){
 const staticPaths=await loadStaticAssetPaths()
 for(const {value,path} of mediaFields(body,schema)){
  if(!value.startsWith('/')||value.startsWith('/media/'))continue
  const pathname=decodeURIComponent(value.split(/[?#]/,1)[0])
  if(!staticPaths.has(pathname))mediaError(id,body,schema,path,`找不到網站素材 ${value}`)
 }
}

function managedMediaError(id,body,schema,mediaId,originUrl,message){
 const reference='/media/'+mediaId.toLowerCase()
 const field=Array.from(mediaFields(body,schema)).find(({value})=>value===originUrl||value.toLowerCase().includes(reference))
 mediaError(id,body,schema,field?.path,message)
}

export function mediaIds(body){return [...new Set([...JSON.stringify(body).matchAll(/\/media\/([a-f0-9-]{36})/gi)].map(m=>m[1]))]}
async function version(tx,doc,body,schema,actor){
 const id=randomUUID();await query('INSERT cms.Versions(id,documentId,body,actor) VALUES(@id,@documentId,@body,@actor)',{id,documentId:doc.id,body:JSON.stringify(body),actor},tx)
 const ids=mediaIds(body);const existing=(await query('SELECT id,originUrl FROM cms.Media WHERE originUrl IS NOT NULL',{},tx)).recordset;for(const m of existing)if(JSON.stringify(body).includes(JSON.stringify(m.originUrl)))ids.push(m.id)
 for(const mediaId of new Set(ids)){
 const m=(await query('SELECT archived FROM cms.Media WHERE id=@id',{id:mediaId},tx)).recordset[0];if(!m||m.archived)managedMediaError(doc.id,body,schema,mediaId,existing.find(asset=>asset.id===mediaId)?.originUrl,'內容引用不存在或已封存的素材')
 await query('INSERT cms.MediaRefs(mediaId,versionId) VALUES(@mediaId,@id)',{mediaId,id},tx)
 }return id
}
export async function sourceItems(id,tx){
 if(!Object.hasOwn(catalogBrands,id))fail(400,'未知來源')
 return(await query(`SELECT CONVERT(nvarchar(80),p.id) AS id,p.name FROM sync.BuyKitchenProducts p WHERE ${catalogProductFilter} ORDER BY p.name,p.id`,{brand:catalogBrands[id]},tx)).recordset
}
export function alignCatalogue(live,body){
 if(!body)return null
 const settings=new Map(body.items.map(item=>[item.id,item]))
 return {items:live.map(({id,name},sort)=>({
  enabled:true,featured:false,sort,...settings.get(id),id,name,
 })).sort((a,b)=>a.sort-b.sort)}
}
export async function alignSource(id,body,tx){return alignCatalogue(await sourceItems(id,tx),body)}
export async function getDocument(id,tx){const d=(await query('SELECT * FROM cms.Documents WHERE id=@id',{id},tx)).recordset[0];if(!d)fail(404,'找不到內容');return d}
// Normalize both sides of a draft comparison without editing stored versions.
export function parseVersionBody(id,json){
 const body=JSON.parse(json)
 return id===productDoc?withCatalogueLines(body):body
}
export async function readContent(id,preview=false){
 const shared=Object.hasOwn(sharedSources,id)
 const source=shared?sharedSources[id]:contentAliases[id]||id
 const d=await getDocument(source);const vid=preview?editorVersionId(d):d.publishedId||(shared?d.sharedVersionId:null);if(!vid)fail(404,'內容未發布')
 const v=(await query('SELECT body FROM cms.Versions WHERE id=@id',{id:vid})).recordset[0]
 return publicContent(id,JSON.parse(v.body))
}

function checkIdentities(previous,next,schema,path='內容'){
 if(schema.type==='object'){for(const [key,field] of Object.entries(schema.fields)){if(field.identity&&previous?.[key]!==undefined&&next?.[key]!==previous[key])fail(400,`${path}.${key} 已發布，不可更改`);if(next?.[key]!==undefined)checkIdentities(previous?.[key],next[key],field,`${path}.${key}`)}}
 else if(schema.type==='array'&&schema.item.type==='object')for(const n of next){const identity=Object.keys(schema.item.fields).find(k=>schema.item.fields[k].identity);const p=identity?previous?.find(x=>x[identity]===n[identity]):undefined;if(p)checkIdentities(p,n,schema.item,path)}
}
export async function changeDocument(id,input,user,connection,publication){
 if(id.trim().toLowerCase()==='catalog-cases')fail(403,'串接案例請回原系統管理。')
 if(!['save','publish','unpublish','restore'].includes(input.action))fail(400,'未知內容操作')
 if(input.action!=='save'&&user.role!=='admin')fail(403,'僅管理員可發布、下架或還原')
 const run=async tx=>{
 const d=(await query('SELECT * FROM cms.Documents WITH(UPDLOCK,HOLDLOCK) WHERE id=@id',{id},tx)).recordset[0];if(!d)fail(404,'找不到內容')
 if(input.revision!==d.revision)fail(409,'內容已被其他人修改，請先重新載入；本次輸入尚未覆蓋')
 // The catalogue document still controls withdrawal and relisting of the whole brand.
 const synced=Object.hasOwn(catalogBrands,d.id)
 if(synced&&(input.action==='save'||input.action==='restore'||input.action==='publish'&&d.publishedId))fail(403,syncedProductMessage)
 const schema=documentSchema(d.id,JSON.parse(d.schemaJson))
 let draft=d.draftId,published=d.publishedId
 if(input.action==='save'||input.action==='restore'){
 let body=input.body
 if(input.action==='restore'){const v=(await query('SELECT body FROM cms.Versions WHERE id=@version AND documentId=@id',{version:input.version,id},tx)).recordset[0];if(!v)fail(404,'版本不存在');body=parseVersionBody(d.id,v.body)}
 await validateEditorialLinks(d.id,body,tx)
 body=normalizeVideos(body,schema);validate(body,schema)
 if(hasReferences(d.id)&&draft){
  const before=parseVersionBody(d.id,(await query('SELECT body FROM cms.Versions WHERE id=@id',{id:draft},tx)).recordset[0].body)
  await validateReferences(d.id,before,body,tx)
 }
 if(d.id===productDoc){
  const previous=draft?JSON.parse((await query('SELECT body FROM cms.Versions WHERE id=@id',{id:draft},tx)).recordset[0].body):null
  if(input.action==='restore')checkDetailTargets(previous,body)
  else await checkProductTargets(previous,body,tx)
 }
 if(d.id==='data-builders'&&input.action==='save'){
  const previous=draft?JSON.parse((await query('SELECT body FROM cms.Versions WHERE id=@id',{id:draft},tx)).recordset[0].body):{}
  if(!isDeepStrictEqual(body.builderPartners,previous.builderPartners))fail(400,'合作夥伴已停止編輯，請重新載入建商專區後再調整。')
 }
 if(d.id===HOME_STORES_ID){const issue=storeLocationIssue(body);if(issue)fail(400,issue)}

 if(published){const previous=JSON.parse((await query('SELECT body FROM cms.Versions WHERE id=@id',{id:published},tx)).recordset[0].body);checkIdentities(previous,body,schema)}
 draft=await version(tx,d,body,schema,user.id)
 }else if(input.action==='publish'){
 const versionId=editorVersionId(d)
 if(!versionId)fail(400,'請先儲存草稿')
 // Only the locked group operation can supply a partial version, never the HTTP payload.
 const saved=parseVersionBody(d.id,(await query('SELECT body FROM cms.Versions WHERE id=@id',{id:versionId},tx)).recordset[0].body)
 let body=synced?saved:publication??saved
 // Group publications already include the server-assigned order in both versions.
 if(!publication&&Object.hasOwn(caseLists,d.id)){
  const live=published?JSON.parse((await query('SELECT body FROM cms.Versions WHERE id=@id',{id:published},tx)).recordset[0].body):null
  body=publishCaseOrder(d.id,live,saved,saved).target
 }
 await validateEditorialLinks(d.id,body,tx);validate(body,schema)
 if(d.id===productDoc){
  const previous=published?JSON.parse((await query('SELECT body FROM cms.Versions WHERE id=@id',{id:published},tx)).recordset[0].body):null
  await checkProductTargets(previous,body,tx)
 }
 if(publication&&published)checkIdentities(JSON.parse((await query('SELECT body FROM cms.Versions WHERE id=@id',{id:published},tx)).recordset[0].body),body,schema)
 if(d.id===HOME_STORES_ID){const issue=storeLocationIssue(body,true);if(issue)fail(400,issue)}
 if(d.id==='view-components-home-HomeHero'&&body.slides.some(i=>!i.image.trim()))fail(400,'每張輪播都需要桌機圖片；手機圖片可留空以沿用桌機圖')
 if(d.id===HOME_GALLERY_ID)validateGalleryCases(body.cases,await caseLibrary(tx))
 if(d.id.startsWith('builder-brand-')){
  if(['field1','field13','field22'].some(key=>!body.copy[key]?.trim())||!(body.copy.field4.trim()||body.copy.field6.trim()))fail(400,'請補齊品牌主圖片、至少一款品牌標誌、導覽卡片及品牌優勢圖片。')
  if(!body.series.length||body.series.some(row=>!row.name.trim()||!row.image.trim()||row.images?.some(src=>!src.trim())))fail(400,'請填寫每個系列的名稱、封面和相簿圖片，或移除空白項目。')
 }
 if(d.id==='data-storeCases')for(const row of body.storeCases){
  if(!row.title.trim()||!row.storeName.trim()||!row.cover||!row.images.length||row.images.some(src=>!src))fail(400,'門市案例發布前需填寫案例標題、門市名稱、列表封面及至少一張輪播圖片。可先儲存草稿。')
 }
 if(d.id==='custom-cases')for(const i of body.items){if(!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(i.id)||!i.title.trim()||!i.cover||!i.images.length||i.images.some(x=>!safeLink(x)||!x)||i.article?.some(section=>section.images.some(x=>!safeLink(x)||!x))||!i.form.trim()||!i.style.trim())fail(400,'案例需要有效識別碼、標題、封面、圖片、型式與風格')}
 if(d.id==='knowledge-articles')for(const i of body.items){if(!i.summary.title.trim()||!i.summary.cover||!i.summary.publishedAt|| (i.slug!=='systemcabinet'&&!i.detail.sections?.length))fail(400,'知識文章需要標題、列表封面、發布日期與內文')}
 if(d.id==='news-articles')for(const i of body.items){if(!i.summary.title.trim()||!i.summary.cover||(!i.detail.sections?.length&&!i.detail.paragraphs?.length&&i.summary.category!=='video')||!/^\d{4}-\d{2}-\d{2}/.test(i.summary.publishedAt))fail(400,'文章需要標題、封面與有效日期');if(i.summary.category==='video'&&!/^[A-Za-z0-9_-]{11}$/.test(i.detail.videoId||''))fail(400,'影音文章需要 YouTube 影片 ID')}
 await validatePublicationMedia(d.id,body,schema)
 // Validate every local media reference again at publication time.
 for(const mid of mediaIds(body)){const m=(await query('SELECT archived FROM cms.Media WHERE id=@id',{id:mid},tx)).recordset[0];if(!m||m.archived)managedMediaError(d.id,body,schema,mid,undefined,'發布內容包含不存在或封存素材')}
 published=isDeepStrictEqual(body,saved)?versionId:await version(tx,d,body,schema,user.id)
 if(!publication&&body!==saved&&Object.hasOwn(caseLists,d.id))draft=published
 }else{
  if(published&&(synced||Object.values(sharedSources).includes(d.id))){
   if(!Object.hasOwn(d,'sharedVersionId'))fail(409,'資料庫尚未啟用共用欄位保留功能，請先套用 sharedVersionId 欄位。此頁仍在線上。')
   await query('UPDATE cms.Documents SET sharedVersionId=publishedId WHERE id=@id',{id},tx)
  }
  published=null
 }
 await query('UPDATE cms.Documents SET draftId=@draft,publishedId=@published,revision=revision+1,updatedAt=SYSUTCDATETIME() WHERE id=@id',{id,draft,published},tx)
 await audit(user.id,input.action,id,tx);return{revision:d.revision+1,draftId:draft,publishedId:published}
 }
 return connection?run(connection):transaction(run)
}
