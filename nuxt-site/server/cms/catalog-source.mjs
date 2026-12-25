export const catalogBrands={'catalog-sakura':'櫻花','catalog-svago':'SVAGO','catalog-teka':'TEKA'}
export const syncedProductMessage='商品清單由外部系統同步，請回原系統修改商品。若來源資料已更新，請重新載入後再試。'

// Keep old, unpublished product adjustments out of previews and brand relisting.
// The draft pointer and its history are preserved even if they differ from the live version.
export function editorVersionId(d){
 return Object.hasOwn(catalogBrands,d.id)?d.publishedId??d.sharedVersionId??d.draftId:d.draftId
}
export const editorVersionColumn=`CASE WHEN d.id IN (${Object.keys(catalogBrands).map(id=>"N'"+id+"'").join(',')})
 THEN COALESCE(d.publishedId,d.sharedVersionId,d.draftId) ELSE d.draftId END`

// 83096 is the source category for whole-kitchen layouts, including SHINE layouts.
export const catalogProductFilter = `p.channel=N'展板' AND p.Brand=@brand
  AND (p.Brand<>N'櫻花' OR NOT EXISTS (
    SELECT 1 FROM STRING_SPLIT(p.product_class_id_group, ',') AS category
    WHERE TRIM(category.value)='83096'
  ))`
