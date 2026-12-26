import {query,fail} from './database.mjs'
import {catalogBrands,catalogProductFilter,editorVersionColumn} from './catalog-source.mjs'
import {detailPattern,detailIssue,detailLines,mediaImage} from '../../shared/cms/product-details.mjs'

export function validateProductDetails(map){
 if(!map||typeof map!=='object'||Array.isArray(map))fail(400,'商品詳情格式不正確。')
 for(const [key,value] of Object.entries(map)){
  const issue=detailIssue(detailPattern.exec(key)?.[2],value)
  if(issue)fail(400,issue)
 }
}

// Query only changed targets. A stale product must not block unrelated CMS edits.
export async function checkDetailTargets(previous,next,connection){
 for(const [doc,brand] of Object.entries(catalogBrands)){
  const code=doc.slice(8)
  const before=previous?.PRODUCT_BRANDS?.[code]?.productDetails||{}
  const after=next?.PRODUCT_BRANDS?.[code]?.productDetails
  if(after===undefined&&!Object.keys(before).length)continue
  validateProductDetails(after)
  const changed=Object.keys(after).filter(key=>after[key]!==before[key])
  if(!changed.length)continue
  const ids=new Set(changed.map(key=>detailPattern.exec(key)[1]))
  const catalog=(await query(`SELECT v.body FROM cms.Documents d JOIN cms.Versions v ON v.id=${editorVersionColumn} WHERE d.id=@doc`,{doc},connection)).recordset[0]
  const hidden=new Set(JSON.parse(catalog?.body||'{}').items?.filter(i=>i.enabled===false).map(i=>String(i.id)))
  const found=await query(`SELECT p.id FROM sync.BuyKitchenProducts p WHERE ${catalogProductFilter} AND p.id IN (SELECT TRY_CONVERT(int,value) FROM STRING_SPLIT(@ids,','))`,{brand,ids:[...ids].join(',')},connection)
  for(const row of found.recordset)if(!hidden.has(String(row.id)))ids.delete(String(row.id))
  if(ids.size)fail(409,brand+' 的商品 '+[...ids].join('、')+' 已移除、停用或不屬於此品牌，請重新載入後確認。')
  for(const key of changed){
   const [,id,field]=detailPattern.exec(key)
   if(field!=='gallery')continue
   const sources=detailLines(after[key])
   const files=await query("SELECT url FROM sync.BuyKitchenPublicFiles WHERE product_id=@id AND type IN ('main','product_images')",{id:Number(id)},connection)
   const original=new Set(files.recordset.flatMap(({url})=>{try{return [new URL(url).href]}catch{return []}}))
   for(const src of sources){
    if(original.has(src))continue
    if(!mediaImage.test(src)||!(await query("SELECT id FROM cms.Media WHERE id=@id AND archived=0 AND mime LIKE 'image/%'",{id:src.slice(7)},connection)).recordset.length)
     fail(400,'商品 '+id+' 的圖片已失效，請從該商品同步圖片或圖片庫重新選擇。')
   }
  }
 }
}
