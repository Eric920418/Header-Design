import {hasReferences,validateReferences} from './series-sources.mjs'
import {pavilionImpact,pavilionDoc} from '../../shared/cms/pavilion-sharing.mjs'
import {editorVersionColumn,editorVersionId,syncedProductMessage} from './catalog-source.mjs'
import {copyChange,copyScope,productDoc} from '../../shared/cms/shared-copy.mjs'
import {checkDetailTargets} from './product-details.mjs'
import {readProductLevels,checkProductTargets} from './product-headings.mjs'
import {fieldImpacts} from '../../shared/cms/impact-targets.mjs'
import {projectPublication,publishCaseOrder,savedPublication,withdrawalColumn} from './publication.mjs'
import {pageBlocks} from '../../shared/cms/page-editors.mjs'
import {workspaceNames} from '../../shared/cms/navigation.mjs'
import { documentSchema } from '../../shared/cms/document-schema.mjs'
import {query,transaction,fail} from './database.mjs'
import {parseVersionBody,sourceItems,alignCatalogue,getDocument,changeDocument,validate,normalizeVideos,readableError} from './content.mjs'
import {editingSchema,resourceGuide} from '../../shared/cms/presentation.mjs'
import {workspaceFor,workspaces,firstImage,changedItems} from '../../shared/cms/workflow.mjs'
import {createDraftPreview} from './previews.mjs'
import {validateEditorialLinks} from './editorial-links.mjs'
import {sameContent,contentChanges} from '../../shared/cms/changes.mjs'

export function workspaceInput(key,input){
 const w=workspaceFor(key)
 if(!w||w.id!==key)fail(404,'找不到要修改的區塊')
 if(!input||!['preview','review','save','publish','unpublish'].includes(input.action)||!Array.isArray(input.documents)||input.documents.length!==w.ids.length||new Set(input.documents.map(d=>d?.id)).size!==w.ids.length||input.documents.some(d=>!d||!w.ids.includes(d.id)||!Number.isSafeInteger(d.revision)))fail(400,'修改範圍不完整，請重新開啟此區塊；輸入仍保留在畫面上')
 return w
}
export {readableError}
export function workspaceSummariesFromRows(rows){
 const published=Object.fromEntries(rows.filter(d=>d.publishedBody).map(d=>[d.id,JSON.parse(d.publishedBody)]))
 return workspaceNames(workspaces,published).map(w=>{const docs=w.ids.map(id=>rows.find(d=>d.id===id)).filter(Boolean);return{...w,thumbnail:docs.map(d=>d.body?firstImage(JSON.parse(d.body)):'').find(Boolean)||'',updatedAt:docs.map(d=>d.updatedAt).sort((a,b)=>new Date(b)-new Date(a))[0],pending:docs.some(d=>!sameContent(d.body?JSON.parse(d.body):null,d.publishedBody?JSON.parse(d.publishedBody):null)),published:docs.some(d=>d.publishedId),missing:docs.length!==w.ids.length}})
}
export async function workspaceSummaries(){
 const rows=(await query(`SELECT d.id,d.revision,d.draftId,d.publishedId,d.updatedAt,v.body,p.body AS publishedBody FROM cms.Documents d LEFT JOIN cms.Versions v ON v.id=${editorVersionColumn} LEFT JOIN cms.Versions p ON p.id=d.publishedId`)).recordset
 return workspaceSummariesFromRows(rows)
}

export async function changeWorkspace(key,input,user,connection){
 const w=workspaceInput(key,input)
 return changeDocumentGroup(w,input,user,connection)
}
export async function changeDocumentGroup(w,input,user,connection,checkScope,brand,impactContext){
 const {action}=input,review=action==='review',publishing=review||action==='publish'
 if((publishing||action==='unpublish')&&user.role!=='admin')fail(403,'只有管理員可以更新官網或暫停顯示')
 if(input.selected!==undefined&&!Array.isArray(input.selected))fail(400,'請重新確認發布項目。')
 const selected=new Set(input.selected||[])
 const run=async tx=>{
  const documents=[],options=[]
  // Lock the entire group in a stable order and recheck every revision before writing.
  for(const item of [...input.documents].sort((a,b)=>a.id.localeCompare(b.id))){
   const d=action==='preview'||review?await getDocument(brand??item.id,tx):((await query('SELECT * FROM cms.Documents WITH(UPDLOCK,HOLDLOCK) WHERE id=@id',{id:brand??item.id},tx)).recordset[0])
   if(!d)fail(404,'此內容已不存在')
   if(brand)d.id=item.id
   if(d.revision!==item.revision)fail(409,'有人已修改這個區塊。你的輸入已保留，請先查看最新內容再決定如何調整。')
   const validationSchema=documentSchema(d.id,JSON.parse(d.schemaJson)),schema=editingSchema(validationSchema,d.id)
   try{
    const versionId=editorVersionId(d)
    const versions=(await query('SELECT id,body FROM cms.Versions WHERE id=@draft OR id=@published',{draft:versionId,published:d.publishedId},tx)).recordset
    const read=id=>parseVersionBody(d.id,versions.find(v=>v.id===id)?.body||'null')
    // Compare both versions with the same live catalogue. A source update isn't a CMS edit.
    const live=d.id.startsWith('catalog-')?await sourceItems(d.id,tx):null
    const versionBody=id=>live?alignCatalogue(live,read(id)):read(id)
    const previous=versionBody(versionId)??{},publishedBody=versionBody(d.publishedId)
    const changed=!sameContent(previous,item.body)
    if(live&&changed)fail(403,syncedProductMessage)
    if(d.id===productDoc&&changed&&!checkScope)checkDetailTargets(previous,item.body)
    if(checkScope&&changed)await checkScope(d,previous,item.body,validationSchema,tx)
    const body=changed?normalizeVideos(structuredClone(item.body),validationSchema):previous
    if(action==='preview'||changed){
     await validateEditorialLinks(d.id,body,tx)
     validate(body,validationSchema)
     if(changed&&hasReferences(d.id))await validateReferences(d.id,previous,body,tx)
    }
    documents.push({d,previous,body,publishedBody,validationSchema,schema,changed:!sameContent(previous,body)})
   }catch(e){throw readableError(e,d.id,schema,item.body)}
  }

  const current=documents.some(doc=>doc.changed)
  if(current&&selected.size)fail(400,'本次輸入與已儲存草稿請分開發布。')
  const plans=[],result=[],changes=[]
  const levels=review&&documents.some(({d})=>d.id===productDoc)?await readProductLevels(tx,w.brand):undefined
  for(const {d,previous,body,publishedBody,validationSchema,schema,changed} of documents){
   const id=d.id,title=id==='data-productBrands'?w.name||'廚房產品':resourceGuide(id).tabTitle||resourceGuide(id).title
   try{
    let target=publishedBody
    if(publishing&&changed){
     target=brand&&!publishedBody?body:projectPublication(publishedBody,previous,body)
     if(review)changes.push(...contentChanges(publishedBody,target,schema).map(c=>({...c,...copyChange(id,c.path,publishedBody,target,levels),documentId:id,location:title})))
    }else if(publishing&&!current&&editorVersionId(d)&&(publishedBody||!w.unpublishIds||w.unpublishIds.includes(id))&&!sameContent(publishedBody,body)){
     const fields=checkScope?pageBlocks(w,[{id,schema:validationSchema}]).flatMap(b=>b.fields):undefined
     const plan=savedPublication({id,revision:d.revision,publishedBody,body,schema,title},fields,selected,levels)
     target=plan.target
     options.push(...plan.options)
    }
    const publish=publishing&&!sameContent(target,publishedBody)
    if(review&&publish&&id===productDoc)await checkProductTargets(publishedBody,target,tx,levels)
    if(publish&&checkScope&&publishedBody)await checkScope(d,publishedBody,target,validationSchema,tx)
    const ordered=publish?publishCaseOrder(id,publishedBody,body,target):{draft:body,target}
    plans.push({d,body:ordered.draft,changed:changed||ordered.draft!==body,publish,target:ordered.target,schema,title,publishedBody})
   }catch(e){throw readableError(e,id,schema,body)}
  }
  const reviewing=review&&input.publicationPreview===true
  if(review&&!reviewing)return {current:changes,options,selectSaved:!current}
  if((action==='publish'||reviewing)&&!current&&(!selected.size||options.filter(o=>selected.has(o.key)).length!==selected.size))fail(400,'請勾選本次要發布的草稿項目，或重新載入後再試。')

  if(reviewing){
   const projected=plans.filter(p=>p.publish)
   const supportDestination=plans.find(p=>p.d.id==='view-pages-franchising-intro')?.target?.copy?.supportDestination
   const article=plans.find(p=>p.d.id==='news-articles')?.target?.items?.find(row=>row.enabled&&row.summary.category===w.category)
   const newsDetailRoute=article?'/news/'+w.category+'/'+encodeURIComponent(article.slug):undefined
   const context={...await impactContext?.(),supportDestination,newsDetailRoute,...(brand?{brandRoute:plans[0].d.route,brandTitle:plans[0].d.title}:{})}
   const summary=projected.flatMap(({d,target,publishedBody,schema})=>{
    const id=d.id
    return contentChanges(publishedBody,target,schema).map(change=>{
     const {path}=change, [key,index]=path.split('.')
     const row=(change.kind==='remove'?publishedBody:target)?.[key]?.[index]
     const scope={documentId:id,path,slug:row?.slug,category:row?.summary?.category,rowId:row?.id}
     const copy=copyScope(id,path,target,{},levels)
     const impact=copy||(id===pavilionDoc&&pavilionImpact(path,target))||{targets:fieldImpacts(scope,context,publishedBody,target)}
     if(id==='data-franchise'&&path==='FRANCHISE_FORM_URL'&&supportDestination){
      impact.retained=['總部支援']
      impact.unchanged=[{label:'總部支援',href:'/franchising/intro#franchise-support-action'}]
     }
     return {...scope,label:copyChange(id,path,publishedBody,target,levels).label||change.label,...impact}
    })
   })
   const previewToken=projected.length?await createDraftPreview(user.id,projected.map(p=>({id:brand??p.d.id,body:p.target})),tx):null
   return {summary,previewToken}
  }
  for(const {d,body,changed,publish,target,schema,title} of plans){
   const id=d.id
   try{
    let state={revision:d.revision,draftId:d.draftId,publishedId:d.publishedId}
    if(changed&&(action==='save'||action==='publish'))state=await changeDocument(brand??id,{action:'save',revision:state.revision,body},user,tx)
    if(publish)state=await changeDocument(brand??id,{action:'publish',revision:state.revision},user,tx,target)
    if(action==='unpublish'&&state.publishedId&&(!w.unpublishIds||w.unpublishIds.includes(id)))state=await changeDocument(brand??id,{action:'unpublish',revision:state.revision},user,tx)
    const history=action==='preview'?{}:{...(await query(`SELECT d.updatedAt,${withdrawalColumn} FROM cms.Documents d WHERE d.id=@id`,{id:brand??id},tx)).recordset[0],versions:(await query('SELECT v.id,v.createdAt,u.name AS actor FROM cms.Versions v LEFT JOIN cms.Users u ON u.id=v.actor WHERE documentId=@id ORDER BY createdAt DESC',{id:brand??id},tx)).recordset}
    const live=action==='unpublish'&&!state.publishedId?null:target
    result.push({id,...state,...history,body,...(action==='publish'?{publishedBody:live}:{}),changes:changedItems(live,body,schema),title})
   }catch(e){throw readableError(e,id,schema,body)}
  }
  return{documents:result,...(action==='preview'?{previewToken:await createDraftPreview(user.id,result,tx)}:{}),impacts:[...new Map(w.ids.flatMap(id=>resourceGuide(id).impacts).map(i=>[i.href+'|'+i.label,i])).values()]}
 }
 return action==='preview'||review?run(connection):connection?run(connection):transaction(run)
}
