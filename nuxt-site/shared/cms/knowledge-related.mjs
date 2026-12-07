import {headingLabels} from './heading-labels.mjs'

export const knowledgeRelatedDocument='view-pages-knowledge-design-slug-'
export const knowledgeRelatedBlock='knowledge:文章下方延伸閱讀'
export const knowledgeRelatedHref='/knowledge/design/systemcabinet#knowledge-related-heading'
export const knowledgeRelatedFields={
 relatedEnglishLabel:{label:headingLabels.englishLabel,value:'Straight From The Newsroom'},
 relatedChineseTitle:{label:headingLabels.chineseTitle,value:'廚房知識與靈感'},
 relatedEnglishTitle:{label:'區塊英文主標題',value:{first:'Take A Look',second:'At Our Latest',third:'Articles'}},
 relatedButtonText:{label:'按鈕文字',value:'更多廚房知識'},
}

export function knowledgeRelatedHeading(copy={}){
 const result=Object.fromEntries(Object.entries(knowledgeRelatedFields).map(([key,field])=>[key,copy[key]??field.value]))
 result.relatedEnglishTitle={...knowledgeRelatedFields.relatedEnglishTitle.value,...copy.relatedEnglishTitle}
 return result
}

export function knowledgeRelatedSchema(id,schema){
 if(id!==knowledgeRelatedDocument)return schema
 const copy=schema.fields.copy
 const fields=Object.fromEntries(Object.entries(knowledgeRelatedFields).map(([key,{label,value}])=>[key,typeof value==='string'
  ?{type:'string',label,singleLine:true}
  :{type:'object',label,fields:Object.fromEntries(['first','second','third'].map((part,index)=>[part,{type:'string',label:['第一行文字','第二行文字','第三行文字'][index],singleLine:true}]))}]))
 const {moreDestination,...original}=copy.fields
 return {...schema,fields:{...schema.fields,copy:{...copy,fields:{...original,...fields,moreDestination}}}}
}

export function effectiveKnowledgeRelatedBody(id,body){
 return id===knowledgeRelatedDocument&&body?.copy?{...body,copy:{...body.copy,...knowledgeRelatedHeading(body.copy)}}:body
}

export const isKnowledgeRelatedField=path=>path==='copy.moreDestination'||Object.keys(knowledgeRelatedFields).some(key=>path==='copy.'+key||path.startsWith('copy.'+key+'.'))

// Match the article footer: retain published ordering, exclude this article, and show two cards.
export const knowledgeRelatedArticles=(articles=[],currentId='systemcabinet')=>articles.filter(article=>article.id!==currentId).slice(0,2).map(article=>({...article,categoryLabel:'廚房裝修指南'}))
