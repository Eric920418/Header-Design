import {headingLabels} from './heading-labels.mjs'
export const franchiseMarketingDocument='view-pages-franchising-intro'
export const franchiseMarketingHeadingFields={
 marketingEnglishLabel:{label:headingLabels.englishLabel,fallback:'CELEBRITY STORIES',anchor:'franchise-marketing-label'},
 marketingEnglishLead:{label:headingLabels.englishLead,fallback:'Explore Our',anchor:'franchise-marketing-lead'},
 marketingChineseTitle:{label:headingLabels.chineseTitle,fallback:'品牌信賴',anchor:'franchise-marketing-chinese-title'},
 marketingEnglishTitleFirst:{label:headingLabels.englishTitleFirst,fallback:'Celebrity Stories',anchor:'franchise-marketing-english-first'},
 marketingEnglishTitleSecond:{label:headingLabels.englishTitleSecond,fallback:'Of Inspired Living',anchor:'franchise-marketing-english-second'},
}
export const isFranchiseMarketingHeading=path=>path.startsWith('copy.')&&Object.hasOwn(franchiseMarketingHeadingFields,path.slice(5))
export function franchiseMarketingHeading(copy={}){return Object.fromEntries(Object.entries(franchiseMarketingHeadingFields).map(([key,f])=>[key,copy[key]??f.fallback]))}
export function franchiseMarketingParts(value,second=false){const parts=String(value).match(/^([\s\S]*\s)(\S+)$/)?.slice(1)||['',String(value)];return second&&value==='Of Inspired Living'?[' Of Inspired ','Living']:parts}
export function franchiseMarketingSchema(id,schema){
 if(id!==franchiseMarketingDocument)return schema
 const copy=schema.fields.copy,fields={...copy.fields}
 for(const[key,f]of Object.entries(franchiseMarketingHeadingFields))fields[key]={type:'string',label:f.label,singleLine:true}
 return{...schema,fields:{...schema.fields,copy:{...copy,fields}}}
}
export function effectiveFranchiseMarketingBody(id,body){return id===franchiseMarketingDocument&&body?.copy?{...body,copy:{...body.copy,...franchiseMarketingHeading(body.copy)}}:body}
export function franchiseMarketingAnchor(path='',selected){
 if(isFranchiseMarketingHeading(path))return franchiseMarketingHeadingFields[path.slice(5)].anchor
 if(path==='copy.text42')return'franchise-marketing-introduction'
 const match=path.match(/^franchiseMarketingStories\.(\d+)(?:\.(.*))?$/),index=match?.[1]??selected?.index
 if(index===undefined)return'franchise-marketing-title'
 const part=match?.[2];return'franchise-marketing-story-'+index+(part&&['image','shortTitle','title'].includes(part)?'-'+part:'')
}
