// Existing CMS shapes are kept intact. Only exact, unambiguous legacy models
// are joined automatically. A selected product is identified by its item URL.
export function seriesListKind(id,path=''){
 if(id!=='data-kitchenSeries')return ''
 const match=/^(?:KITCHEN_SERIES_PAGES\.\d+|AI_KITCHEN_PAGE)\.(equipment|cases|suites\.\d+\.equipment)$/.exec(path)
 return match?(match[1].startsWith('suites.')?'suite':match[1]):''
}

export function libraryIndex(products,cases){
 const models=new Map()
 for(const row of products)models.set(row.model,models.has(row.model)?null:row)
 const byCase=new Map(cases.map(c=>[c.route,c]))
 for(const row of cases)if(row.slug){
  byCase.set('/gallery/'+encodeURIComponent(row.slug),row)
  if(row.source!=='門市案例')byCase.set('/design-inspiration/'+encodeURIComponent(row.slug),row)
 }
 return {models,byRoute:new Map(products.map(p=>[p.route,p])),cases:byCase}
}

export function sourceFor(kind,value,library){
 if(kind==='cases')return library.cases.get(value.url)
 if(kind==='suite')return library.models.get(value.trim().split(/\s+/)[0])
 if(/^\/products\/(sakura|svago|teka)\/item\//.test(value.route))return library.byRoute.get(value.route)
 return library.models.get(value.model.trim())
}

export function sourceValue(kind,row){
 if(kind==='cases')return {title:row.title,excerpt:row.excerpt||'',image:row.image,url:row.route}
 if(kind==='suite')return row.model+' '+row.name
 return {model:row.model,name:row.name,image:row.image,route:row.route}
}

export function projectSeries(body,library){
 function resolve(kind,value){
  const source=sourceFor(kind,value,library)
  if(!source)return value
  const current=sourceValue(kind,source)
  if(kind!=='suite'&&!current.image)current.image=value.image
  return current
 }
 for(const page of body.KITCHEN_SERIES_PAGES){
  page.equipment=page.equipment.map(row=>resolve('equipment',row))
  page.cases=page.cases.map(row=>resolve('cases',row))
  for(const suite of page.suites)if(suite.equipment)suite.equipment=suite.equipment.map(row=>resolve('suite',row))
 }
 body.AI_KITCHEN_PAGE=body.KITCHEN_SERIES_PAGES.find(s=>s.slug===body.AI_KITCHEN_PAGE?.slug)||body.KITCHEN_SERIES_PAGES[0]
 return body
}
