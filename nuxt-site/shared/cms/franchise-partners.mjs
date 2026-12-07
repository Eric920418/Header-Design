import {headingLabels} from './heading-labels.mjs'
export const franchisePartnersDocument='view-pages-franchising-intro'
export const franchisePartnerHeadingFields={
 partnersEnglishLabel:{label:headingLabels.englishLabel,fallback:'Our Partners',anchor:'franchise-partners-label'},
 partnersChineseTitle:{label:headingLabels.chineseTitle,fallback:'加盟夥伴真實分享',anchor:'franchise-partners-chinese-title'},
 partnersEnglishTitleFirst:{label:headingLabels.englishTitleFirst,fallback:'Here From Our',anchor:'franchise-partners-english-first'},
 partnersEnglishTitleSecond:{label:headingLabels.englishTitleSecond,fallback:'Franchise Partners',anchor:'franchise-partners-english-second'},
}
export const isFranchisePartnerHeading=path=>path.startsWith('copy.')&&Object.hasOwn(franchisePartnerHeadingFields,path.slice(5))
export function franchisePartnersHeading(copy={}){return Object.fromEntries(Object.entries(franchisePartnerHeadingFields).map(([key,field])=>[key,copy[key]??field.fallback]))}
export function franchisePartnerVideoTitle(copy={}){
 const title=franchisePartnersHeading(copy).partnersChineseTitle
 return String(title).trim()?title:franchisePartnerHeadingFields.partnersChineseTitle.fallback
}
export function franchisePartnerHeadingParts(value){return String(value).match(/^(\s*\S+\s+)([\s\S]*)$/)?.slice(1)||[String(value),'']}
export function franchisePartnersSchema(id,schema){
 if(id!==franchisePartnersDocument)return schema
 const copy=schema.fields.copy,fields={...copy.fields}
 if(fields.field17)fields.field17={...fields.field17,hidden:true}
 for(const[key,field]of Object.entries(franchisePartnerHeadingFields))fields[key]={type:'string',label:field.label,singleLine:true}
 return{...schema,fields:{...schema.fields,copy:{...copy,fields}}}
}
export function effectiveFranchisePartnersBody(id,body){return id===franchisePartnersDocument&&body?.copy?{...body,copy:{...body.copy,...franchisePartnersHeading(body.copy)}}:body}
export function franchisePartnerAnchor(path='',selected){
 if(isFranchisePartnerHeading(path))return franchisePartnerHeadingFields[path.slice(5)].anchor
 if(['copy.field17','franchiseVideoId'].includes(path))return'franchise-partners-video'
 const index=path.match(/^franchiseTestimonials\.(\d+)(?:\.|$)/)?.[1]??selected?.index
 return index!==undefined?'franchise-partner-'+index:'franchise-story-title'
}
