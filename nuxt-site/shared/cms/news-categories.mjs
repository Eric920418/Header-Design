// One owner for category labels and links; article category assignments stay independent.
export const newsCategoryDocument='view-pages-news-index'
export const newsCategoryIds=['activities','latest','video']
export function newsOverviewEntry(body){
 return {label:body?.newsOverviewEntry?.label??'優惠消息',to:body?.newsOverviewEntry?.to||'/news'}
}
export function newsOverviewSchema(id,schema){
 if(id!==newsCategoryDocument)return schema
 return {...schema,fields:{...schema.fields,newsOverviewEntry:{type:'object',label:'總覽入口',fields:{label:{type:'string',label:'標籤文字',singleLine:true},to:{type:'string',format:'url',label:'標籤連結'}},required:['label','to']}}}
}
export function effectiveNewsOverviewBody(id,body){
 return id===newsCategoryDocument&&body?{...body,newsOverviewEntry:newsOverviewEntry(body)}:body
}
export function newsCategoryEntries(body){
 const rows=body?.newsCategories||[]
 // Fixed slots identify categories independently of editable wording/destinations.
 return rows.map((row,index)=>({...row,id:newsCategoryIds[index]||'category-'+index,index}))
}
export function newsCategoryDestination(to,query={}){
 if(!to.startsWith('/')||to.startsWith('//'))return to
 const url=new URL(to,'https://news-category.invalid')
 for(const [key,value] of Object.entries(query)){
  if(value===undefined||url.searchParams.has(key))continue
  for(const item of Array.isArray(value)?value:[value])url.searchParams.append(key,item??'')
 }
 return url.pathname+url.search+url.hash
}
export function isRetiredNewsCategoryField(documentId,path){
 if(!/^view-pages-news-(?:activities|latest|video)-slug-$/.test(documentId))return false
 // Keep overview label/link and the article-specific category values in stored history.
 return /^copy\.(?:field2|text3|field4|text5)$/.test(path)||(/^copy\.(?:field|text)\d+$/.test(path)&&Number(path.match(/\d+$/)[0])>=(documentId.includes('-latest-')?7:6))
}
