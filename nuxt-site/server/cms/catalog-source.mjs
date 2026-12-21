// 83096 is the source category for whole-kitchen layouts, including SHINE layouts.
export const catalogProductFilter = `p.channel=N'展板' AND p.Brand=@brand
  AND (p.Brand<>N'櫻花' OR NOT EXISTS (
    SELECT 1 FROM STRING_SPLIT(p.product_class_id_group, ',') AS category
    WHERE TRIM(category.value)='83096'
  ))`
