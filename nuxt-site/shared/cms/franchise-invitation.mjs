export const franchiseInvitationDocument='view-pages-franchising-intro'
export const franchiseInvitationTitleField='invitationEnglishTitle'
export function franchiseInvitationHeading(copy={}){
 const lead=copy.text33??'Join ',accent=copy.text34??'SAKURA KITCHEN',original=lead+accent,title=copy[franchiseInvitationTitleField]??original
 if(title===original)return{title,lead,accent}
 if(accent&&title.endsWith(accent))return{title,lead:title.slice(0,-accent.length),accent}
 const parts=title.match(/^(\S+\s+)([\s\S]*)$/)?.slice(1)||[title,'']
 return{title,lead:parts[0],accent:parts[1]}
}
export function franchiseInvitationSchema(id,schema){
 if(id!==franchiseInvitationDocument)return schema
 const copy=schema.fields.copy,fields={...copy.fields}
 for(const key of ['text33','text34'])fields[key]={...fields[key],hidden:true}
 fields[franchiseInvitationTitleField]={type:'string',label:'區塊英文主標題',singleLine:true}
 return{...schema,fields:{...schema.fields,copy:{...copy,fields}}}
}
export function effectiveFranchiseInvitationBody(id,body){return id===franchiseInvitationDocument&&body?.copy?{...body,copy:{...body.copy,[franchiseInvitationTitleField]:franchiseInvitationHeading(body.copy).title}}:body}
export function franchiseInvitationAnchor(path=''){
 if(path==='copy.text32')return'franchise-invitation-label'
 if(path==='copy.text35')return'franchise-invitation-description'
 return ['copy.text36','FRANCHISE_FORM_URL'].includes(path)?'franchise-invitation-action':'franchise-conversion-title'
}
