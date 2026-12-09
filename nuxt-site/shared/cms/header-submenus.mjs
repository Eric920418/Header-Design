export const headerDocument='view-components-SiteHeader'
export function submenuLabel(child){return child?.displayLabel??child?.label??''}
// Existing desktop headings and mobile text remain independent until an explicit override is saved.
export function seriesMenuLabel(item,legacy){return item?.children?.[0]?.displayLabel??legacy}
export function updateSubmenu(children,index,key,value,original=[]){
 if(!children[index])return children
 const before=original[index]||{label:children[index].label},next={...children[index]},initial=key==='displayLabel'?submenuLabel(before):key==='external'?!!before.external:before[key]??''
 if(value===initial){if(Object.hasOwn(before,key))next[key]=before[key];else delete next[key]}
 else next[key]=value
 return children.map((child,i)=>i===index?next:child)
}
export function headerSubmenuSchema(id,schema){
 const children=schema.fields?.leftNav?.item?.fields?.children
 if(id!==headerDocument||!children)return schema
 const left=schema.fields.leftNav
 return{...schema,fields:{...schema.fields,leftNav:{...left,item:{...left.item,fields:{...left.item.fields,children:{...children,item:{...children.item,fields:{...children.item.fields,displayLabel:{type:'string',format:'nav-label',label:'子選單顯示文字'}}}}}}}}}
}
