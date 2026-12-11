import {headingLabels} from './heading-labels.mjs'
export const franchiseAdvantagesDocument='view-pages-franchising-intro'
export const franchiseAdvantageNumberTextLabel='卡片編號後的文字'
export const franchiseAdvantageHeadingFields={
 text26:{label:headingLabels.englishLabel,fallback:'Franchise Advantages',anchor:'franchise-advantages-label'},
 advantagesChineseTitle:{label:headingLabels.chineseTitle,fallback:'專業品牌實力',anchor:'franchise-advantages-chinese-title'},
 advantagesEnglishTitleFirst:{label:headingLabels.englishTitleFirst,fallback:'Success',anchor:'franchise-advantages-english-first'},
 advantagesEnglishTitleSecond:{label:headingLabels.englishTitleSecond,fallback:'Starts Here',anchor:'franchise-advantages-english-second'},
}
export const isFranchiseAdvantageHeading=path=>path.startsWith('copy.')&&Object.hasOwn(franchiseAdvantageHeadingFields,path.slice(5))
export function franchiseAdvantagesHeading(copy={}){return Object.fromEntries(Object.entries(franchiseAdvantageHeadingFields).map(([key,f])=>[key,copy[key]??f.fallback]))}
export function franchiseAdvantageSecondParts(value){return String(value).match(/^(\S+)(\s[\s\S]*)$/)?.slice(1)||[String(value),'']}
export function franchiseAdvantagesSchema(id,schema){
 if(id!==franchiseAdvantagesDocument)return schema
 const copy=schema.fields.copy,fields={...copy.fields}
 for(const[key,f]of Object.entries(franchiseAdvantageHeadingFields))if(key!=='text26')fields[key]={type:'string',label:f.label,singleLine:true}
 return{...schema,fields:{...schema.fields,copy:{...copy,fields}}}
}
export function effectiveFranchiseAdvantagesBody(id,body){return id===franchiseAdvantagesDocument&&body?.copy?{...body,copy:{...body.copy,...franchiseAdvantagesHeading(body.copy)}}:body}
export function franchiseAdvantageAnchor(path='',selected,rows=[]){
 if(isFranchiseAdvantageHeading(path))return franchiseAdvantageHeadingFields[path.slice(5)].anchor
 if(path==='copy.text30')return'franchise-advantages-introduction'
 const match=path.match(/^franchiseAdvantages\.(\d+)(?:\.(.*))?$/),row=match?rows[Number(match[1])]||selected?.value:selected?.value||rows[0]
 if(!row?.id)return'advantages'
 const root='franchise-advantage-'+row.id,part=match?.[2]||''
 if(path==='copy.text31'||part==='number')return root+'-meta'
 if(['image','imageAlt','badge'].includes(part))return root+'-image'
 if(['title','summary'].includes(part))return root+'-'+part
 const feature=part.match(/^features\.(\d+)/)?.[1]
 return feature!==undefined?root+'-feature-'+feature:root
}
