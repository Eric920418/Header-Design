import {syncBreakdown} from '../../shared/cms/product-sync.mjs'
import {checkDetailTargets} from './product-details.mjs'
import { productLevels } from '../../shared/cms/product-levels.mjs'
import { headingKeyPattern, headingIssue } from '../../shared/cms/product-headings.mjs'
import { productNames } from '../../shared/cms/shared-copy.mjs'
import { catalogBrands, catalogProductFilter, editorVersionColumn } from './catalog-source.mjs'
import { query, fail } from './database.mjs'

// Only offer categories reachable from the same public catalogue as the preview.
// A transaction can have only one active SQL request at a time.
export async function readProductLevels(connection, brand, includeSync=false) {
  const catalogues=await query(`SELECT d.id,d.publishedId,v.body FROM cms.Documents d JOIN cms.Versions v ON v.id=${editorVersionColumn} WHERE d.id IN ('catalog-sakura','catalog-svago','catalog-teka')`,{},connection)
  const classes=await query("SELECT id,parent_id AS parentId,name FROM sync.BuyKitchenClasses WHERE channel=N'展板' ORDER BY sort,id",{},connection)
  const result={}
  for(const row of catalogues.recordset){
    const key=row.id.slice(8)
    if(brand&&key!==brand)continue
    const hidden=new Set(JSON.parse(row.body).items.filter(item=>item.enabled===false).map(item=>String(item.id)))
    const price=includeSync?',(SELECT MIN(price) FROM sync.BuyKitchenProductPrices WHERE product_id=p.id AND price>0) AS price':''
    const live=await query(`SELECT CONVERT(nvarchar(80),p.id) AS id,p.model,p.product_class_id_group AS classPath${price} FROM sync.BuyKitchenProducts p WHERE ${catalogProductFilter} ORDER BY p.name,p.id`,{brand:catalogBrands[row.id]},connection)
    const levels=productLevels(key,classes.recordset,live.recordset.filter(item=>!hidden.has(item.id)))
    result[key]={...levels,...(includeSync?{sync:syncBreakdown(key,classes.recordset,live.recordset)}:{}),published:!!row.publishedId,models:Object.fromEntries(live.recordset.map(item=>[item.id,item.model?.trim()]))}
  }
  return result
}

export function validateHeadingMap(value) {
  if(!value||typeof value!=='object'||Array.isArray(value))fail(400,'商品分類標題格式錯誤，請重新載入後再試。')
  for(const [key,text] of Object.entries(value)){
    const issue=headingIssue(headingKeyPattern.exec(key)?.[2],text)
    if(issue)fail(400,issue)
  }
}

// Allow a previously stored exception to remain dormant after a sync removes
// its category. Only new or changed text needs a live target.
export async function checkProductTargets(previous,next,connection,levels) {
  checkDetailTargets(previous,next)
  await checkHeadingTargets(previous,next,connection,levels)
}

export async function checkHeadingTargets(previous,next,connection,levels) {
  for(const [brand,name] of Object.entries(productNames)){
    const before=previous?.PRODUCT_BRANDS?.[brand]?.categoryHeadings
    const after=next?.PRODUCT_BRANDS?.[brand]?.categoryHeadings
    if(!after){
      if(before&&Object.keys(before).length)fail(409,name+' 的分類設定不完整，請重新載入後再試。')
      continue
    }
    validateHeadingMap(after)
    const changed=Object.keys(after).filter(key=>after[key]!==before?.[key])
    if(!changed.length)continue
    const group=(levels||await readProductLevels(connection,brand))[brand]
    const available=new Set(group?.pages.map(page=>page.id))
    for(const key of changed){
      const id=Number(headingKeyPattern.exec(key)[1])
      if(!available.has(id))fail(409,name+' 的分類 '+id+' 已無可顯示商品或已異動，請重新載入後確認分類。')
    }
  }
}
