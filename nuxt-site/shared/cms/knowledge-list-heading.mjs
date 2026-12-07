import {headingLabels} from './heading-labels.mjs'

export const knowledgeListDocument='view-pages-knowledge-index'
export const knowledgeListBlock='knowledge:廚房裝修指南列表頁'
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

export function knowledgeListSchema(id,schema){
 if(id!==knowledgeListDocument)return schema
 const copy=schema.fields.copy
 const fields=Object.fromEntries(Object.entries(knowledgeListFields).map(([key,{label,value}])=>[key,typeof value==='string'
  ?{type:'string',label,singleLine:true}
  :{type:'object',label,fields:Object.fromEntries(['before','accent','after'].map((part,index)=>[part,{type:'string',label:['前段文字','金色文字','後段文字'][index],singleLine:true}]))}]))
 return {...schema,fields:{...schema.fields,copy:{...copy,fields:{...copy.fields,...fields}}}}
}

export function effectiveKnowledgeListBody(id,body){
 return id===knowledgeListDocument&&body?.copy?{...body,copy:{...body.copy,...knowledgeListHeading(body.copy)}}:body
}

export const isKnowledgeListHeading=path=>Object.keys(knowledgeListFields).some(key=>path==='copy.'+key||path.startsWith('copy.'+key+'.'))
