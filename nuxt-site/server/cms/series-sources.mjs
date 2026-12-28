import {isDeepStrictEqual} from 'node:util'
import {query,fail} from './database.mjs'
import {catalogBrands,catalogProductFilter} from './catalog-source.mjs'
import {caseLibrary} from './case-library.mjs'
import {HOME_GALLERY_ID,galleryCaseEntry,galleryCaseRoute} from '../../shared/cms/gallery-cases.mjs'
import {libraryIndex,projectSeries,sourceFor,sourceValue} from '../../shared/cms/series-sources.mjs'

const seriesId='data-kitchenSeries'
export const hasReferences=id=>id===seriesId||id===HOME_GALLERY_ID

export async function seriesProducts(tx){
 const docs=(await query("SELECT d.id,v.body FROM cms.Documents d JOIN cms.Versions v ON v.id=d.publishedId WHERE d.id IN ('catalog-sakura','catalog-svago','catalog-teka')",{},tx)).recordset
 const products=[]
 for(const doc of docs){
  const disabled=new Set(JSON.parse(doc.body).items.filter(p=>p.enabled===false).map(p=>String(p.id).toLowerCase()))
  const brand=doc.id.slice(8)
  const rows=(await query(`SELECT p.id,p.model,p.name,
    (SELECT TOP(1) f.url FROM sync.BuyKitchenPublicFiles f WHERE f.product_id=p.id AND f.type IN ('main','product_images')
      ORDER BY CASE WHEN f.type='main' THEN 0 WHEN f.url LIKE N'%情境%' THEN 3 WHEN f.url LIKE N'%部件%' OR f.url LIKE N'%提籠%' OR f.url LIKE N'%排水管%' OR f.url LIKE N'%下水器%' THEN 2 ELSE 1 END,COALESCE(f.sort,2147483647),f.id) AS image
    FROM sync.BuyKitchenProducts p WHERE ${catalogProductFilter} ORDER BY p.model,p.id`,{brand:catalogBrands[doc.id]},tx)).recordset
  for(const p of rows){
   if(disabled.has(String(p.id).toLowerCase())||!p.model?.trim())continue
   const image=/^https:\/\/buy\.sakura\.com\.tw\//i.test(p.image)?p.image:''
   products.push({brand,model:p.model.trim(),name:p.name.trim(),image,route:'/products/'+brand+'/item/'+p.id})
  }
 }
 return products
}

export async function projectReferences(id,body){
 if(!hasReferences(id))return body
 if(id===seriesId){
  const linked=body.KITCHEN_SERIES_PAGES.some(s=>s.cases.some(c=>c.url.startsWith('/')))
  return projectSeries(body,libraryIndex(await seriesProducts(),linked?await caseLibrary():[]))
 }
 const bySlug=new Map((await caseLibrary()).map(row=>[row.slug,row]))
 body.cases=body.cases.map(row=>{
  const source=bySlug.get(row.slug)
  return source?{...galleryCaseEntry(source),image:row.image||source.image}:row
 })
 return body
}

export function checkReferences(id,previous,next,library){
 const deny=()=>fail(403,'來源資料為唯讀，請從清單重新選取，或回原系統修改。')
 if(id===HOME_GALLERY_ID){
  for(const item of next.cases){
   const original=previous.cases.find(row=>row.slug===item.slug)
   const source=library.cases.get(galleryCaseRoute(item))
   const matches=row=>row&&row.slug===item.slug&&row.title===item.title&&row.store===item.store&&galleryCaseRoute(row)===galleryCaseRoute(item)
   if(!matches(original)&&!matches(source&&galleryCaseEntry(source)))deny()
  }
  return
 }
 function checkList(kind,old,rows){
  const kept=[...(old||[])]
  for(const row of rows||[]){
   const i=kept.findIndex(v=>isDeepStrictEqual(v,row))
   if(i!==-1){kept.splice(i,1);continue}
   const source=sourceFor(kind,row,library)
   if(!source||!isDeepStrictEqual(sourceValue(kind,source),row))deny()
  }
 }
 if(!isDeepStrictEqual(previous.AI_KITCHEN_PAGE,next.AI_KITCHEN_PAGE))deny()
 for(const page of next.KITCHEN_SERIES_PAGES){
  const old=previous.KITCHEN_SERIES_PAGES.find(p=>p.slug===page.slug)
  checkList('equipment',old?.equipment,page.equipment)
  checkList('cases',old?.cases,page.cases)
  for(const suite of page.suites)checkList('suite',old?.suites.find(s=>s.id===suite.id)?.equipment,suite.equipment)
 }
}

export async function validateReferences(id,previous,next,tx){
 if(!hasReferences(id))return
 const products=id===seriesId?await seriesProducts(tx):[]
 checkReferences(id,previous,next,libraryIndex(products,await caseLibrary(tx)))
}
