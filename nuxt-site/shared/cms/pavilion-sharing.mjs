export const pavilionDoc='data-brandPavilions'
const labels={name:'館別名稱',address:'地址',hours:'營業時間',image:'館別照片',alt:'照片替代文字'}
const overrideKey=key=>'builder_'+key
export function pavilionSchema(id,schema){
 if(id!==pavilionDoc||!schema.fields.brandPavilions?.item)return schema
 const list=schema.fields.brandPavilions,fields={...list.item.fields}
 for(const [key,label] of Object.entries(labels)){
  fields[overrideKey(key)]={type:'string',format:key==='image'?'media':'nav-label',label:'建商專區'+label,optional:true,pavilionSource:key}
 }
 return {...schema,fields:{...schema.fields,brandPavilions:{...list,item:{...list.item,fields}}}}
}
export function pavilionEditor(list,local){
 const fields=Object.fromEntries(Object.entries(list.item.fields).map(([key,s])=>[key,{
  ...s,...(key!=='id'&&!!s.pavilionSource!==local?{hidden:true}:{})
 }]))
 return {...list,pavilionScope:local?'builder':'shared',fixedItems:local||list.fixedItems,item:{...list.item,fields}}
}
export function pavilionPathAllowed(scope,path){
 if(!scope)return true
 const key=path?.split('.')[2]
 return scope==='builder'?!!key&&key.startsWith('builder_'):!key?.startsWith('builder_')
}
export function pavilionValues(rows,scope){
 if(!scope||!Array.isArray(rows))return rows
 return rows.map(row=>Object.fromEntries(Object.entries(row).filter(([key])=>key==='id'||pavilionPathAllowed(scope,'brandPavilions.0.'+key))))
}
export function builderPavilion(row){
 const result={...row}
 for(const key of Object.keys(labels))if(row[overrideKey(key)])result[key]=row[overrideKey(key)]
 return result
}
export function pavilionImpact(path,body){
 const [collection,index,key]=path.split('.')
 const row=body?.brandPavilions?.[index]
 if(collection!=='brandPavilions'||!row||!key)return
 const local=key.startsWith('builder_'), keep=!local&&!!row[overrideKey(key)]
 const brand={label:'集團品牌館 → '+row.name,href:'/about/exhibition#pavilion-tab-'+row.id}
 const builder={label:'建商專區 → 品牌館資訊與預約 → '+row.name,href:'/builders#builder-pavilion-tab-'+row.id}
 return {targets:local?[builder]:keep?[brand]:[brand,builder],retained:keep?['建商專區 · '+row.name]:[],unchanged:keep?[builder]:[]}
}
