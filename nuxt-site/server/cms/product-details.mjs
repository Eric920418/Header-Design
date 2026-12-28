import {isDeepStrictEqual} from 'node:util'
import {fail} from './database.mjs'
import {catalogBrands,syncedProductMessage} from './catalog-source.mjs'
import {detailPattern,detailIssue} from '../../shared/cms/product-details.mjs'

export function validateProductDetails(map){
 if(!map||typeof map!=='object'||Array.isArray(map))fail(400,'商品詳情格式不正確。')
 for(const [key,value] of Object.entries(map)){
  const issue=detailIssue(detailPattern.exec(key)?.[2],value)
  if(issue)fail(400,issue)
 }
}

// Retain historical overrides verbatim. No edit, deletion or restore may change them.
export function checkDetailTargets(previous,next){
 for(const doc of Object.keys(catalogBrands)){
  const code=doc.slice(8)
  const before=previous?.PRODUCT_BRANDS?.[code]?.productDetails??{}
  const after=next?.PRODUCT_BRANDS?.[code]?.productDetails??{}
  if(!isDeepStrictEqual(before,after))fail(403,syncedProductMessage)
 }
}
