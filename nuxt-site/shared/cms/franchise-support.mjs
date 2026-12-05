export const franchiseSupportDocument='data-franchise'
export const franchiseSupportField='franchiseSupportHighlights'
export const franchiseSupportFields={
 heading:{type:'string',label:'白色標題',singleLine:true,help:'顯示在深色照片上，每個支援項目的白色標題。'},
 emphasis:{type:'string',label:'金色強調文字',singleLine:true,help:'接在白色標題後方；留空就不顯示金色文字。'},
 description:{type:'string',label:'下方說明',help:'顯示在該項標題下方；不需要用驚嘆號分隔。'},
}
export function franchiseSupportParts(item={},index=0){
 const [first,...rest]=String(item.detail??'').split('！')
 return{heading:item.heading??(index===0?first+'！':item.title??''),emphasis:item.emphasis??(index===0?'':first+'！'),description:item.description??rest.join('！')}
}
export function franchiseSupportSchema(id,schema){
 if(id!==franchiseSupportDocument)return schema
 const array=schema.fields[franchiseSupportField],item=array.item
 return{...schema,fields:{...schema.fields,[franchiseSupportField]:{...array,rowLabel:'heading',editor:'franchise-support',item:{...item,fields:{...item.fields,title:{...item.fields.title,hidden:true},detail:{...item.fields.detail,hidden:true},...franchiseSupportFields}}}}}
}
export function effectiveFranchiseSupportBody(id,body){return id===franchiseSupportDocument&&Array.isArray(body?.[franchiseSupportField])?{...body,[franchiseSupportField]:body[franchiseSupportField].map((item,index)=>({...item,...franchiseSupportParts(item,index)}))}:body}
export function franchiseSupportAnchor(path='',selected){
 if(['copy.text46','copy.supportDestination'].includes(path))return'franchise-support-action'
 const match=path.match(/^franchiseSupportHighlights\.(\d+)(?:\.(.*))?$/),index=match?.[1]??selected?.index
 if(index===undefined)return'franchise-support'
 const field=match?.[2],root='franchise-support-item-'+index
 return root+(Object.hasOwn(franchiseSupportFields,field||'')?'-'+field:'')
}

export function updateFranchiseSupportPart(item,index,key,value,baseline=item){
 const next={...item},legacy={...item};for(const field of Object.keys(franchiseSupportFields))delete legacy[field]
 if(Object.hasOwn(baseline||{},key)&&value===franchiseSupportParts(baseline,index)[key])next[key]=baseline[key]
 else if(value===franchiseSupportParts(legacy,index)[key])delete next[key]
 else next[key]=value
 return next
}
