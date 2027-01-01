import {caseLists} from '../../shared/cms/case-editing.mjs'
import {pavilionPathAllowed} from '../../shared/cms/pavilion-sharing.mjs'
import {copyChange} from '../../shared/cms/shared-copy.mjs'
import {sameContent,contentChanges} from '../../shared/cms/changes.mjs'
import {inRowScope,valueAt} from '../../shared/cms/page-editors.mjs'
import {fail} from './database.mjs'

const identity=row=>row && typeof row==='object' ? row.id??row.slug : undefined
const conflict=()=>fail(409,'此項目尚未刊登，或清單已有其他草稿，無法安全合併。請先儲存草稿，再勾選要發布的項目。')

// Assign the cross-list position only on first publication. Keep partial drafts
// independent and never refresh a case's position on a text edit or manual move.
export function publishCaseOrder(id,live,draft,target,now=Date.now()){
 const key=caseLists[id]
 if(!key)return {draft,target}
 const previous=new Map((live?.[key]||[]).map(row=>[identity(row),row]))
 const newlyListed=new Set()
 for(const row of target[key]){
  const old=previous.get(identity(row))
  // A whole-page restore must preserve existing slots, including undated legacy cases.
  if(row.enabled!==false&&(old?old.caseListedAt===0:live||row.caseListedAt===0))newlyListed.add(identity(row))
 }
 if(!newlyListed.size)return {draft,target}
 const stamp=row=>newlyListed.has(identity(row))?{...row,caseListedAt:now}:row
 // When only some new drafts are published, the remaining ones must still
 // default to the front on their own release. Leave manual moves past older rows intact.
 const included=new Set(target[key].map(identity))
 const pending=[],released=[]
 let end=0
 for(const row of draft[key]){
  if(row.caseListedAt!==0)break
  if(included.has(identity(row)))released.push(row)
  else pending.push(row)
  end++
 }
 const rows=[...pending,...released,...draft[key].slice(end)]
 return {draft:{...draft,[key]:rows.map(stamp)},target:{...target,[key]:target[key].map(stamp)}}
}

// Apply only the edits from before → after to a separate live tree. Never copy
// an entire draft parent just because one of its descendants changed.
export function projectPublication(live,before,after,choose=()=>true,path=''){
 if(sameContent(before,after))return live
 if(Array.isArray(before)&&Array.isArray(after)){
  if(!Array.isArray(live))conflict()
  const rows=[...before,...after,...live]
  if(rows.every(row=>identity(row)!=null)){
   return projectRows(live,before,after,choose,path)
  }
  // Positional rows cannot be matched reliably across independent splices.
  if(before.length!==after.length||live.length!==before.length){
   if(!sameContent(live,before))conflict()
   return choose(path,'list')?after:live
  }
  if(!sameContent(live,before)){
   for(let i=0;i<before.length;i++){
    if(!sameContent(before[i],live[i])&&!sameContent(before[i],after[i]))conflict()
   }
  }
  return before.map((row,i)=>projectPublication(live[i],row,after[i],choose,path+'.'+i))
 }
 if(before&&after&&typeof before==='object'&&typeof after==='object'&&!Array.isArray(before)&&!Array.isArray(after)){
  if(!live||typeof live!=='object')conflict()
  const result={...live}
  for(const key of new Set([...Object.keys(before),...Object.keys(after)])){
   const value=projectPublication(live[key],before[key],after[key],choose,path?path+'.'+key:key)
   if(value===undefined)delete result[key]
   else result[key]=value
  }
  return result
 }
 if((typeof before==='object'||typeof after==='object')&&!sameContent(live,before))conflict()
 return choose(path,'field')?after:live
}

function projectRows(live,before,after,choose,path){
 const index=items=>{
  const map=new Map(items.map(row=>[identity(row),row]))
  if(map.size!==items.length)conflict()
  return map
 }
 const prior=index(before),next=index(after),result=index(live)
 let order=[...result.keys()]
 for(const [i,row] of before.entries()){
  const id=identity(row)
  if(!next.has(id)&&choose(path+'.'+i,'remove'))result.delete(id)
 }
 order=order.filter(id=>result.has(id))
 const common=[...prior.keys()].filter(id=>next.has(id))
 const reordered=[...next.keys()].filter(id=>prior.has(id))
 if(!sameContent(common,reordered)&&choose(path,'order')){
  // Two different reorder operations cannot be combined by replacing the whole
  // ordering: that would also publish moves made before this editing session.
  const existing=order.filter(id=>prior.has(id)&&next.has(id))
  if(!sameContent(existing,common.filter(id=>result.has(id))))conflict()
  const queue=reordered.filter(id=>result.has(id))
  let position=0
  order=order.map(id=>prior.has(id)&&next.has(id)?queue[position++]:id)
 }
 for(const [i,row] of after.entries()){
  const id=identity(row),itemPath=path+'.'+i
  if(prior.has(id)){
   if(sameContent(prior.get(id),row))continue
   if(!result.has(id))conflict()
   result.set(id,projectPublication(result.get(id),prior.get(id),row,choose,itemPath))
  }else if(choose(itemPath,'add')){
   if(result.has(id))conflict()
   const anchor=after.slice(i+1).map(identity).find(key=>result.has(key))
   order.splice(anchor===undefined?order.length:order.indexOf(anchor),0,id)
   result.set(id,row)
  }
 }
 return order.map(id=>result.get(id))
}

// The client only selects keys. Paths, labels and values come from the locked
// versions, with revision checks performed before any selection is applied.
export function savedPublication({id,revision,publishedBody,body,schema,title},fields,selected,levels){
 const options=[]
 const changes=contentChanges(publishedBody,body,schema)
 const choose=(path,kind)=>{
  const source=kind==='remove'?publishedBody:body
  const field=fields?.find(f=>{
   if(f.documentId!==id||!(path===f.path||path.startsWith(f.path+'.')))return false
   if(!pavilionPathAllowed(f.schema.pavilionScope,path))return false
   if(kind==='order')return !f.schema.rowIds
   return inRowScope(f.schema,valueAt(source,path.split('.').slice(0,f.path.split('.').length+1).join('.')))
  })
  if(fields&&!field&&path)return false
  const key=JSON.stringify([id,revision,path,kind])
  const matches=changes.filter(c=>(!path||c.path===path||c.path.startsWith(path+'.'))&&
   (kind==='order'||kind==='remove'||kind==='add'?kind===c.kind&&c.path===path:true))
  const entries=matches.length?matches:[{label:kind==='order'?'排列順序':field?.schema.label||title,before:'目前官網',after:'已儲存的版本'}]
  options.push({key,changes:entries.map(c=>{
   const article=Array.isArray(source?.[c.path?.split('.')[0]])?source[c.path.split('.')[0]][c.path.split('.')[1]]:null
   return {...c,...copyChange(id,c.path,publishedBody,body,levels),documentId:id,location:title,category:article?.summary?.category,slug:article?.slug,rowId:article?.id}
  })})
  return selected.has(key)
 }
 const target=publishedBody==null
  ?(choose('','restore')?body:null)
  :projectPublication(publishedBody,publishedBody,body,choose)
 return {target,options}
}

// Read existing pause history without exposing audit entries to the client.
export const withdrawalColumn=`CAST(CASE WHEN d.publishedId IS NULL AND EXISTS (
 SELECT 1 FROM cms.Audit a WHERE a.subject=d.id AND a.action='unpublish'
) THEN 1 ELSE 0 END AS bit) AS withdrawn`
