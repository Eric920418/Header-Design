import {headingLabels} from './heading-labels.mjs'
import {franchiseNewsIds} from './public-content.mjs'
export const franchiseNewsDocument='view-pages-franchising-intro'
export const franchiseNewsHeadingFields={
 text58:{location:'最新加盟資訊 → 區塊左側的英文小標籤',label:headingLabels.englishLabel,fallback:'Franchise Information',anchor:'franchise-news-label'},
 newsEnglishLead:{location:'最新加盟資訊 → 中文主標題前的小字',label:headingLabels.englishLead,fallback:'Explore Our',anchor:'franchise-news-lead'},
 newsChineseTitle:{location:'最新加盟資訊 → 文章清單上方的中文主標題',label:headingLabels.chineseTitle,fallback:'最新加盟資訊',anchor:'franchise-news-chinese-title'},
 newsEnglishTitleFirst:{location:'最新加盟資訊 → 中文主標題旁的英文第一行',label:headingLabels.englishTitleFirst,fallback:'Latest Franchise News',anchor:'franchise-news-english-first'},
 newsEnglishTitleSecond:{location:'最新加盟資訊 → 英文主標題第二行',label:headingLabels.englishTitleSecond,fallback:'With SAKURA KITCHEN',anchor:'franchise-news-english-second'},
}
export const isFranchiseNewsHeading=path=>path.startsWith('copy.')&&Object.hasOwn(franchiseNewsHeadingFields,path.slice(5))
export function franchiseNewsHeading(copy={}){return Object.fromEntries(Object.entries(franchiseNewsHeadingFields).map(([key,f])=>[key,copy[key]??f.fallback]))}
export function franchiseNewsSecondParts(value){return value==='With SAKURA KITCHEN'?[' With ','SAKURA KITCHEN']:String(value).match(/^(\S+\s+)([\s\S]*)$/)?.slice(1)||[String(value),'']}
export function franchiseNewsSchema(id,schema){
 if(id!==franchiseNewsDocument)return schema
 const copy=schema.fields.copy,fields={...copy.fields}
 for(const[key,f]of Object.entries(franchiseNewsHeadingFields))if(key!=='text58')fields[key]={type:'string',label:f.label,singleLine:true}
 return{...schema,fields:{...schema.fields,copy:{...copy,fields}}}
}
export function effectiveFranchiseNewsBody(id,body){return id===franchiseNewsDocument&&body?.copy?{...body,copy:{...body.copy,...franchiseNewsHeading(body.copy)}}:body}
export function franchiseNewsAnchor(path='',selected,rows=[]){
 if(isFranchiseNewsHeading(path))return franchiseNewsHeadingFields[path.slice(5)].anchor
 if(['copy.text63','copy.field62'].includes(path))return'franchise-news-more'
 const index=path.match(/^items\.(\d+)(?:\.|$)/)?.[1],item=index!==undefined?rows[Number(index)]:selected?.value
 return franchiseNewsIds.includes(item?.id)?'franchise-news-article-'+item.id:'franchise-news-title'
}
