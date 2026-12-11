export const isArticleDocument=id=>['news-articles','knowledge-articles'].includes(id)
export const articleUrlPrefix=(id,article)=>id==='knowledge-articles'?'/knowledge/design/':`/news/${article?.summary?.category||'latest'}/`
export const articleUrlLocked=(published,article)=>!!published?.items?.some(row=>row.id===article?.id)
export function articleUrlSchema(id,schema){
 if(!isArticleDocument(id)||!schema.fields?.items?.item?.fields?.slug)return schema
 const items=schema.fields.items,item=items.item
 return {...schema,fields:{...schema.fields,items:{...items,item:{...item,fields:{...item.fields,slug:{...item.fields.slug,hidden:false,articleSlug:true,label:'自訂文章網址'}}}}}}
}
export function articleUrlIssue(id,previous,next,published){
 if(!isArticleDocument(id)||!Array.isArray(next?.items))return
 const saved=new Map((previous?.items||[]).map(row=>[row.id,row])),live=new Map((published?.items||[]).map(row=>[row.id,row])),seen=new Map()
 const key=row=>(articleUrlPrefix(id,row)+String(row.slug)).toLowerCase()
 for(const [index,row]of next.items.entries()){
  if(!row||typeof row!=='object')continue
  const old=saved.get(row.id),existing=live.get(row.id),path=`items.${index}.slug`
  if(existing&&row.slug!==existing.slug)return {path,message:'這篇文章已發布，自訂文章網址不可更改。'}
  if(existing&&id==='news-articles'&&row.summary?.category!==existing.summary?.category)return {path:`items.${index}.summary.category`,message:'這篇文章已發布，不能變更網址所屬分類。'}
  if(!old||row.slug!==old.slug){
   if(typeof row.slug!=='string'||!/^[A-Za-z0-9][A-Za-z0-9_-]{0,159}$/.test(row.slug))return {path,message:'自訂文章網址請填 1–160 個英文字母、數字、連字號（-）或底線（_），第一個字須為英文或數字；不要填完整網址、空白或斜線。'}
  }
  if(id==='knowledge-articles'&&row.slug?.toLowerCase()==='systemcabinet'&&row.id!=='systemcabinet')return {path,message:'此網址保留給系統櫃專題，請使用其他文章網址。'}
  const url=key(row),owner=(published?.items||[]).find(other=>other.id!==row.id&&key(other)===url)
  if(seen.has(url)||owner)return {path,message:'此文章網址已被使用，請更換最後一段。'}
  seen.set(url,row.id)
 }
}
