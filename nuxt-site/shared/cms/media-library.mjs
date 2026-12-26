import {BUILDER_SERIES_ID} from './builder-series.mjs'
import {documentSchema} from './document-schema.mjs'
import {pageEditors,pageBlocks,pageEditorLink,valueAt,inRowScope} from './page-editors.mjs'
import {workbenchBlocks,itemCaption,itemKey,itemWebsitePath} from './workbench.mjs'
import {fieldImpacts} from './impact-targets.mjs'
import {firstImage} from './workflow.mjs'
import {resourceGuide} from './presentation.mjs'
import {siteSections} from './navigation.mjs'

export const mediaUseLabels={published:'已發布內容引用',draft:'僅草稿引用',history:'僅歷史版本引用',unverified:'尚未確認用途'}
export const mediaUnits=[{key:'home',label:'首頁'},...siteSections]
export const pdfUseCategories=[
 {key:'series',label:'品牌系列型錄',pages:['series-catalogue'],documents:['view-pages-catalogues-kitchenware-catalog','data-catalogues']},
 {key:'products',label:'廚房產品型錄',pages:['product-catalogue'],documents:['view-pages-catalogues-catalog','data-productCatalogues']},
 {key:'builders',label:'建商專區型錄',pages:['builder-catalogues'],documents:['view-pages-builders-catalogues']},
 {key:'franchise',label:'加盟資料',pages:['franchise','franchise-download'],documents:['view-pages-franchising-intro','view-pages-franchising-download','data-franchise']},
]
export function pdfMediaCategories(media){
 if(media.mime!=='application/pdf')return []
 const current=pdfUseCategories.filter(c=>(media.locations||[]).some(l=>c.pages.includes(l.pageId)))
 if(current.length)return current.map(c=>c.key)
 const uses=media.uses||[],active=uses.filter(u=>u.state==='published'||u.state==='draft')
 const recorded=pdfUseCategories.filter(c=>(active.length?active:uses).some(u=>c.documents.includes(u.documentId)))
 if(recorded.length)return recorded.map(c=>c.key)
 return pdfUseCategories.filter(c=>c.label===media.category||c.key==='products'&&media.category==='廚房商品型錄').map(c=>c.key)
}
export function pdfCategoryLabels(media){
 const categories=pdfMediaCategories(media)
 return pdfUseCategories.filter(c=>categories.includes(c.key)).map(c=>c.label)
}
const key=value=>typeof value==='string'?value.split(/[?#]/)[0]:''
// Current article heroes use the store photo. Keep this retired template's bytes
// and version references intact, but stop offering it in the media library.
const retiredMediaSources=new Set(['/section-3/service-process/breadcrumb-df.jpg'])
export function isRetiredMedia(media,records=[]){
 const sources=[key(media.src),key(media.originUrl)].filter(Boolean)
 return sources.some(src=>retiredMediaSources.has(src))||records.some(record=>retiredMediaSources.has(key(record.originUrl))&&sources.includes('/media/'+record.id))
}
const linkString=link=>link.path+'?'+new URLSearchParams(link.query).toString()

// Read-only projection. Never infer that a published data reference proves a rendered image.
export function mediaLibrary(records,versions){
 const entries=[...records],bySource=new Map(),locations=new Map(records.map(m=>[m.id,[]]))
 for(const media of records)for(const src of ['/media/'+media.id,media.originUrl].filter(Boolean))bySource.set(key(src),media.id)
 const published=new Map(versions.filter(v=>v.versionId===v.publishedId).map(v=>[v.id,v]))
 for(const version of versions){
  const state=version.versionId===version.publishedId?'published':'draft',body=typeof version.body==='string'?JSON.parse(version.body):version.body
  const brand=version.id.startsWith('builder-brand-')
  const templateId=brand?BUILDER_SERIES_ID:version.id
  const raw=typeof version.schemaJson==='string'?JSON.parse(version.schemaJson):version.schema
  const schema=['site-visuals','custom-cases','data-productBrands'].includes(templateId)?documentSchema(templateId,raw):raw
  const docs=[...published.values()].filter(v=>v.id!==templateId&&!v.id.startsWith('builder-brand-')).map(v=>({id:v.id,schema:typeof v.schemaJson==='string'?JSON.parse(v.schemaJson):v.schema,body:typeof v.body==='string'?JSON.parse(v.body):v.body}))
  docs.push({id:templateId,schema,body})
  for(const page of pageEditors.filter(p=>p.ids.includes(templateId))){
   const blocks=workbenchBlocks(page.id,pageBlocks(page,docs))
   for(const block of blocks)for(const field of block.fields.filter(f=>f.documentId===templateId)){
    function scan(value,s,path,labels=[],row,rootIndex){
     if(typeof value==='string'){
      // Referenced PDFs may live on the original website without an uploaded Media row.
      // Expose their existing URL read-only instead of importing or copying the file.
      if(!bySource.has(key(value))&&/^(?:\/(?!\/)|https?:\/\/)/.test(value)&&/\.pdf(?:[?#]|$)/i.test(value)){
       const id='linked-pdf:'+value,filename=value.split(/[?#]/)[0].split('/').at(-1)
       let name=filename;try{name=decodeURIComponent(filename)}catch{}
       entries.push({id,src:value,originUrl:value,name,alt:row?itemCaption(row,rootIndex,field.schema):labels.at(-1)||name,mime:'application/pdf',category:'',archived:false,linkedOnly:true,previewCover:firstImage(row?.cover),uses:[]})
       bySource.set(key(value),id);locations.set(id,[])
      }
      const ids=new Set([bySource.get(key(value)),...[...value.matchAll(/\/media\/([a-f0-9-]{36})/gi)].map(m=>bySource.get('/media/'+m[1].toLowerCase()))].filter(Boolean))
      for(const id of ids){
       const linked=entries.find(m=>m.id===id&&m.linkedOnly)
       if(linked){const prior=linked.uses.find(u=>u.documentId===version.id);if(!prior)linked.uses.push({documentId:version.id,title:version.title,state});else if(state==='published')prior.state=state}
       const visible=body?.cmsSettings?.visible!==false&&row?.enabled!==false
       const rowHref=itemWebsitePath(version.id,row)
       const impacts=fieldImpacts({documentId:templateId,path,category:row?.summary?.category,slug:row?.slug,rowId:row?.id,blockHref:block.href},brand?{brandRoute:version.route,brandTitle:version.title}:{})
       const targets=(rowHref?[{label:page.name+' → '+(labels[0]||field.label),href:rowHref}]:impacts.length?impacts:block.anchor?[{label:page.name+' → '+block.name,href:block.href}]:[]).filter(t=>t.href?.startsWith('/')&&!t.href.startsWith('//'))
       const edit=pageEditorLink(page.id,brand?{brand:version.id}:{},block.id);edit.query.field=templateId+':'+path
       if(rootIndex!==undefined){edit.query.list=templateId+':'+field.path;edit.query.item=itemKey(row,rootIndex)}
       locations.get(id).push({documentId:version.id,state,unit:page.section,pageId:page.id,page:brand?version.title:page.name,block:page.id==='home'&&version.id.startsWith('view-components-home-')?resourceGuide(version.id)?.tabTitle||block.name:block.name,field:labels.at(-1)||field.label,item:row?itemCaption(row,rootIndex,field.schema):'',path,visible,editorHref:linkString(edit),targets:state==='published'&&visible?targets:[]})
      }
     }else if(Array.isArray(value))value.forEach((v,i)=>{if(inRowScope(s||{},v))scan(v,s?.item,path+'.'+i,[...labels,itemCaption(v,i,s)],row||v,rootIndex??i)})
     else if(value&&typeof value==='object')for(const[k,v]of Object.entries(value))if(!s?.fields?.[k]?.hidden)scan(v,s?.fields?.[k],path+'.'+k,[...labels,s?.fields?.[k]?.label||k],row,rootIndex)
    }
    scan(valueAt(body,field.path),field.schema,field.path,[field.label])
   }
  }
 }
 return entries.map(media=>{
  const found=[...new Map(locations.get(media.id).map(l=>[[l.documentId,l.state,l.pageId,l.path].join(':'),l])).values()]
  const uses=typeof media.uses==='string'?JSON.parse(media.uses||'[]'):media.uses||[]
  const units=[...new Set([...(found.length?[]:uses.flatMap(u=>pageEditors.filter(p=>p.ids.includes(u.documentId)).map(p=>p.section))),...found.flatMap(l=>[l.unit,...l.targets.flatMap(t=>{
   const path=t.href.split('#')[0],pages=pageEditors.filter(p=>p.href.split('#')[0]===path)
   return pages.map(p=>p.section)
  })])])]
  const usage=uses.some(u=>u.state==='published')?'published':uses.some(u=>u.state==='draft')?'draft':uses.length?'history':'unverified'
  return {...media,src:media.linkedOnly?media.src:'/media/'+media.id,uses,usage,locations:found,units}
 })
}
export function mediaLocationSummary(media){
 const current=(media.locations||[]).filter(l=>l.state==='published'),draft=(media.locations||[]).filter(l=>l.state==='draft')
 return [...new Set((current.length?current:draft).map(l=>l.page+'・'+l.block))]
}
export function mediaInCollection(item,collection){
 const located=(item.locations||[]).length>0
 return collection==='all'||collection==='current'&&['published','draft'].includes(item.usage)&&located||collection==='unverified'&&(item.usage==='unverified'||['published','draft'].includes(item.usage)&&!located)||collection==='history'&&item.usage==='history'
}
