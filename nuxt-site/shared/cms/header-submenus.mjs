export const headerDocument='view-components-SiteHeader'
export const headerSeriesFields=['copy.text3','copy.text4','copy.text5','copy.text6','copy.text16','copy.text7','copy.text8','copy.text17']
export const headerSeriesTitleFields=['copy.text4','copy.text6','copy.text16']
export const headerSeriesHistoryFields=['copy.text7','copy.text8','copy.text17']
const oldSeriesBlocks=['menu:品牌系列選單設定','menu:展開選單中的系列文字']
export function headerSeriesEditorTarget(query,body){
 if(query.submenu==='series'&&!oldSeriesBlocks.includes(query.block))return
 if(!oldSeriesBlocks.includes(query.block)&&!headerSeriesFields.includes(query.field))return
 const index=body?.leftNav?.findIndex(item=>item.seriesMega)
 if(index===undefined||index<0)return
 const target={...query,block:'menu:左側主導覽',list:headerDocument+':leftNav',item:String(index),submenu:'series'}
 if(['block','list','item','submenu'].every(key=>query[key]===target[key]))return
 return target
}
export const usesSeriesSettings=(item,original)=>!!(item?.seriesMega||original?.seriesMega)
export function withoutSeriesMenuLabel(children){return children.map((child,index)=>{if(index!==0)return child;const next={...child};delete next.displayLabel;return next})}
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
