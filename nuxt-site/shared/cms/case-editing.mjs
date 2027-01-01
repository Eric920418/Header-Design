export const caseLists={'data-storeCases':'storeCases','custom-cases':'items'}
export const uuidPattern=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i
export function isCaseList(id,path){
 return !!path&&caseLists[id]===path
}
export function editableTemplate(id,path){
 return (id==='knowledge-articles'&&path==='items')||isCaseList(id,path)
}

// A zero marks a new draft, while existing cases without a date keep their old slots.
// Order the source slots, then fill them in manual order. Sorting the actual cards by
// date would undo an editor's moves on every reload.
export function mergeCaseLists(stores,custom){
 const rank=row=>row.caseListedAt===0?Infinity:row.caseListedAt??0
 const slots=[...stores.map(row=>({store:true,rank:rank(row)})),...custom.map(row=>({store:false,rank:rank(row)}))]
 slots.sort((a,b)=>b.rank-a.rank)
 let s=0,c=0
 return slots.map(slot=>slot.store?stores[s++]:custom[c++])
}

// Keep each record's internal identity stable. The public slug is an optional alias.
export function caseEditingSchema(id,schema){
 const key=caseLists[id]
 if(!key||!schema.fields[key]?.item?.fields)return schema
 const list=structuredClone(schema.fields[key])
 const fields=list.item.fields
 list.item.fields={caseListedAt:{type:'number',min:0,hidden:true},urlSlug:{type:'string',label:'自訂案例網址',caseSlug:true},...fields}
 if(id==='custom-cases'){
  list.template.images=[]
  fields.images.template=''
  fields.article.item.fields.images.template=''
 }
 if(id==='data-storeCases'){
  // Seed arrays describe the old example, not a minimum number of photos or reviews.
  for(const name of ['reviews','images','article'])if(fields[name])fields[name].min=0
  if(fields.reviews)fields.reviews.template=''
  if(fields.images)fields.images.template=''
  const block=fields.article?.item?.fields
  if(block){
   if(block.paragraphs)block.paragraphs.editor='paragraph-text'
   fields.article.template={paragraphs:[]}
   for(const name of ['paragraphs','images','links'])if(block[name]){
    block[name].min=0
    block[name].template=name==='links'?{label:'',url:''}:''
   }
   if(block.imageLayout)block.imageLayout.enum=['single','pair']
  }
 }
 return {...schema,fields:{...schema.fields,[key]:list}}
}

export function blankStore(template){
 const blank=object=>Object.fromEntries(Object.entries(object).map(([key,v])=>
   [key,Array.isArray(v)?[]:v&&typeof v==='object'?blank(v):'']))
 return {...blank(template),article:[{paragraphs:[]}]}
}
export function caseUrlIssue(id,body,versions){
 const key=caseLists[id],seen=new Map(),live=new Map()
 const identity=row=>id==='custom-cases'?row.id:row.slug
 for(const [other,records] of Object.entries(versions)){
  for(const [stage,doc] of Object.entries(records)){
   for(const row of doc?.[caseLists[other]]||[]){
    const stable=other==='custom-cases'?row.id:row.slug
    if(other===id&&stage==='published')live.set(stable,row.urlSlug)
    if(other===id&&stage==='draft')continue
    for(const slug of [stable,row.urlSlug])if(slug)seen.set(slug.toLowerCase(),other+':'+stable)
   }
  }
 }
 for(const [i,row] of (body[key]||[]).entries()){
  const stable=identity(row),path=key+'.'+i+'.urlSlug',slug=row.urlSlug
  if(typeof stable!=='string'||!stable)return {path,message:'案例識別碼不正確。'}
  if(live.get(stable)&&live.get(stable)!==slug)return {path,message:'自訂案例網址已發布，無法修改。'}
  if(slug!==undefined&&slug!==''&&(typeof slug!=='string'||!/^[a-z0-9][a-z0-9_-]{0,159}$/i.test(slug)||uuidPattern.test(slug)))
   return {path,message:'請填 1–160 個英數字、連字號或底線，以英數字開頭，勿使用完整網址或系統識別碼。'}
  if(id==='data-storeCases'&&uuidPattern.test(stable))return {path,message:'此網址保留給同步案例。'}
  for(const value of [stable,slug].filter(Boolean)){
   const owner=id+':'+stable,lower=value.toLowerCase()
   if(seen.has(lower)&&seen.get(lower)!==owner)return {path,message:'此案例網址已被使用，請更換最後一段。'}
   seen.set(lower,owner)
  }
 }
}
