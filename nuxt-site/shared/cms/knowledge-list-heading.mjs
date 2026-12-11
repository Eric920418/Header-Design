import {headingLabels} from './heading-labels.mjs'

export const knowledgeListDocument='view-pages-knowledge-index'
export const knowledgeListBlock='knowledge:廚房裝修指南列表頁'
export const knowledgeListSelectionPath='listArticleIds'
export const isKnowledgeListSelection=path=>path===knowledgeListSelectionPath||path.startsWith(knowledgeListSelectionPath+'.')

export function knowledgeListArticleIds(body={},articles=[]){
 return Array.isArray(body?.listArticleIds)?[...body.listArticleIds]:articles.map(article=>article.id)
}

export function knowledgeListArticles(articles=[],ids){
 if(ids===undefined)return [...articles]
 const available=new Map(articles.map(article=>[article.id,article]))
 return [...new Set(Array.isArray(ids)?ids:[])].flatMap(id=>available.has(id)?[available.get(id)]:[])
}

export function withKnowledgeListArticleIds(body,ids,original=body,articles=[],forceExplicit=false){
 const next={...body}
 if(!forceExplicit&&JSON.stringify(ids)===JSON.stringify(knowledgeListArticleIds(original,articles))){
  if(Object.hasOwn(original,'listArticleIds'))next.listArticleIds=[...original.listArticleIds]
  else delete next.listArticleIds
 }else next.listArticleIds=[...ids]
 return next
}

// Keep one ordered selection in the list document; article checkboxes never change publication.
export function toggleKnowledgeListArticle(ids,id,checked,originalIds=[]){
 if(!checked)return ids.filter(value=>value!==id)
 return originalIds.includes(id)?restoreKnowledgeListArticle(ids,originalIds,id):[...new Set([...ids,id])]
}
export function featureKnowledgeListArticle(ids,id){
 return ids.includes(id)?[id,...ids.filter(value=>value!==id)]:[...ids]
}
export function restoreKnowledgeListArticle(ids,originalIds,id){
 if(ids.includes(id)===originalIds.includes(id))return [...ids]
 if(!originalIds.includes(id))return ids.filter(value=>value!==id)
 const next=[...ids],following=originalIds.slice(originalIds.indexOf(id)+1).find(value=>next.includes(value))
 const previous=originalIds.slice(0,originalIds.indexOf(id)).reverse().find(value=>next.includes(value))
 next.splice(following?next.indexOf(following):previous?next.indexOf(previous)+1:next.length,0,id)
 return next
}
export function hasNewKnowledgeArticles(items=[],originalItems=[]){
 const original=new Set(originalItems.map(item=>item.id))
 return items.some(item=>!original.has(item.id))
}
/** @param {{originalBody?:any,originalItems?:any[],articles?:any[]}} options */
export function withKnowledgeListItems(body,previousItems,nextItems,options={}){
 const {originalBody=body,originalItems=previousItems,articles=[]}=options
 const previous=new Set(previousItems.map(item=>item.id)),next=new Set(nextItems.map(item=>item.id))
 if(previous.size===next.size&&[...previous].every(id=>next.has(id)))return body
 const ids=knowledgeListArticleIds(body,articles).filter(id=>!previous.has(id)||next.has(id))
 return withKnowledgeListArticleIds(body,ids,originalBody,articles,hasNewKnowledgeArticles(nextItems,originalItems))
}
export function knowledgeListLayout(articles=[],ids){
 const selected=knowledgeListArticles(articles,ids)
 return {featured:selected[0],sidebar:selected.slice(1)}
}

export function knowledgeListSelectionChanges(previous,next,articles=[]){
 if(JSON.stringify(previous?.listArticleIds)===JSON.stringify(next?.listArticleIds))return []
 const names=new Map(articles.map(article=>[article.id,article.title]))
 const caption=body=>{
  const ids=knowledgeListArticleIds(body,articles)
  if(!ids.length)return '不顯示文章'
  return (body?.listArticleIds===undefined?'依發布順序顯示全部文章：':'指定文章：')+ids.map(id=>names.get(id)||'已下架或未發布的文章').join(' → ')
 }
 return [{path:knowledgeListSelectionPath,label:'列表頁文章清單',before:caption(previous),after:caption(next),kind:'selection'}]
}
export const knowledgeListFields={
 listEnglishLabel:{label:headingLabels.englishLabel,value:'Straight From The Newsroom'},
 listEnglishLead:{label:headingLabels.englishLead,value:'Explore Our'},
 listChineseTitle:{label:headingLabels.chineseTitle,value:'廚房裝修指南'},
 listEnglishTitle:{label:'區塊英文主標題',value:{before:'Take A ',accent:'Look At Our',after:' Latest Articles'}},
}

export function knowledgeListHeading(copy={}){
 const heading=Object.fromEntries(Object.entries(knowledgeListFields).map(([key,field])=>[key,copy[key]??field.value]))
 heading.listEnglishTitle={...knowledgeListFields.listEnglishTitle.value,...copy.listEnglishTitle}
 return heading
}

export function knowledgeListEnglishTitle(copy={}){
 const title=knowledgeListHeading(copy).listEnglishTitle
 return title.before+title.accent+title.after
}

export function withKnowledgeListEnglishTitle(copy,value,original=copy){
 const next={...copy}
 if(value===knowledgeListEnglishTitle(original)){
  if(Object.hasOwn(original,'listEnglishTitle'))next.listEnglishTitle={...original.listEnglishTitle}
  else delete next.listEnglishTitle
 }else next.listEnglishTitle={...copy.listEnglishTitle,before:value,accent:'',after:''}
 return next
}

export function knowledgeListSchema(id,schema){
 if(id!==knowledgeListDocument)return schema
 const copy=schema.fields.copy
 const fields=Object.fromEntries(Object.entries(knowledgeListFields).map(([key,{label,value}])=>[key,typeof value==='string'
  ?{type:'string',label,singleLine:true}
  :{type:'object',label,fields:Object.fromEntries(['before','accent','after'].map((part,index)=>[part,{type:'string',label:['前段文字','金色文字','後段文字'][index],singleLine:true}]))}]))
 return {...schema,fields:{...schema.fields,copy:{...copy,fields:{...copy.fields,...fields}},listArticleIds:{type:'array',label:'列表頁文章清單',uniqueItems:true,item:{type:'string',label:'文章'}}}}
}

export function effectiveKnowledgeListBody(id,body){
 return id===knowledgeListDocument&&body?.copy?{...body,copy:{...body.copy,...knowledgeListHeading(body.copy)}}:body
}

export const isKnowledgeListHeading=path=>Object.keys(knowledgeListFields).some(key=>path==='copy.'+key||path.startsWith('copy.'+key+'.'))
