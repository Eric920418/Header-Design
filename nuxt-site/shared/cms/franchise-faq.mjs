import {headingLabels} from './heading-labels.mjs'
export const FRANCHISE_FAQ_DISPLAY_LIMIT = 4
export const franchiseFaqDocument='view-pages-franchising-intro'
export const franchiseFaqHeadingFields={
 faqEnglishLabel:{label:headingLabels.englishLabel,fallback:'Franchise FAQs',anchor:'franchise-faq-label'},
 faqChineseTitle:{label:headingLabels.chineseTitle,fallback:'了解加盟資訊',anchor:'franchise-faq-chinese-title'},
 faqEnglishTitleFirst:{label:headingLabels.englishTitleFirst,fallback:'Clear Answers To',anchor:'franchise-faq-english-first'},
 faqEnglishTitleSecond:{label:headingLabels.englishTitleSecond,fallback:'Your Main Questions',anchor:'franchise-faq-english-second'},
}
export const isFranchiseFaqHeading=path=>path.startsWith('copy.')&&Object.hasOwn(franchiseFaqHeadingFields,path.slice(5))
export function franchiseFaqHeading(copy={}){return Object.fromEntries(Object.entries(franchiseFaqHeadingFields).map(([key,f])=>[key,copy[key]??f.fallback]))}
export function franchiseFaqParts(value,second=false){return value===(second?'Your Main Questions':'Clear Answers To')?(second?[' Your ','Main',' Questions']:['Clear ','Answers',' To']):[String(value),'','']}
export function franchiseFaqSchema(id,schema){
 if(id!==franchiseFaqDocument)return schema
 const copy=schema.fields.copy,fields={...copy.fields}
 for(const[key,f]of Object.entries(franchiseFaqHeadingFields))fields[key]={type:'string',label:f.label,singleLine:true}
 return{...schema,fields:{...schema.fields,copy:{...copy,fields}}}
}
export function effectiveFranchiseFaqBody(id,body){return id===franchiseFaqDocument&&body?.copy?{...body,copy:{...body.copy,...franchiseFaqHeading(body.copy)}}:body}
export function franchiseFaqAnchor(path='',selected){
 if(isFranchiseFaqHeading(path))return franchiseFaqHeadingFields[path.slice(5)].anchor
 if(['copy.field52','copy.field53','copy.field54'].includes(path))return'franchise-faq-download-cover'
 if(['copy.field55','copy.text56'].includes(path))return'franchise-faq-download-title'
 if(path==='copy.text57')return'franchise-faq-download-description'
 const match=path.match(/^franchiseFaqItems\.(\d+)(?:\.(.*))?$/),index=match?.[1]??selected?.index
 if(index===undefined||Number(index)>=FRANCHISE_FAQ_DISPLAY_LIMIT)return'franchise-faq-title'
 return(match?.[2]==='question'?'franchise-faq-question-':match?.[2]==='answer'?'franchise-faq-panel-':'franchise-faq-item-')+index
}
