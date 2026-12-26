// Each field is an independent publication unit. Absence means use the current source value.
export const detailLabels={title:'商品名稱',features:'產品特色說明',gallery:'商品圖片'}
export const detailKey=(id,field)=>'p'+id+'_'+field
export const detailPattern=/^p([1-9]\d{0,8})_(title|features|gallery)$/
export const detailLines=value=>value.split(/\r?\n/).map(line=>line.trim()).filter(Boolean)
export const mediaImage=/^\/media\/[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i
export function detailIssue(field,value){
 if(!Object.hasOwn(detailLabels,field)||typeof value!=='string')return '商品詳情欄位或格式不正確。'
 if(!value.trim())return detailLabels[field]+'不可空白，請填寫內容或切回「沿用」。'
 if(field==='title'&&(/[\r\n]/.test(value)||value.length>160))return '商品名稱須為單行，最多 160 字。'
 if(field==='features'&&value.length>6000)return '產品特色說明最多 6000 字。'
 if(field==='gallery'){
  const images=detailLines(value)
  if(images.length>30||images.some(src=>src.length>2048))return '每項商品最多 30 張圖片，圖片網址最多 2048 字。'
  if(new Set(images).size!==images.length)return '商品圖片不可重複。'
  if(images.some(src=>!mediaImage.test(src)&&!src.startsWith('https://buy.sakura.com.tw/')))return '請使用該商品同步圖片或從圖片庫選擇圖片。'
 }
}
export function displayProduct(product,overrides){
 if(!product||!overrides)return product
 const read=field=>overrides[detailKey(product.id,field)]
 const title=read('title')?.trim()||product.title
 const features=read('features')?.trim()?detailLines(read('features')):product.features
 const gallery=read('gallery')?.trim()?detailLines(read('gallery')):product.gallery
 return {...product,title,features,gallery,image:gallery[0]||product.image}
}

// Keep other products' image collections and descriptions out of public page payloads.
export function forProduct(body,product){
 if(!body?.PRODUCT_BRANDS)return body
 const rows={}
 for(const [brand,row] of Object.entries(body.PRODUCT_BRANDS)){
  const productDetails=Object.fromEntries(Object.entries(row.productDetails||{}).filter(([key])=>brand+':'+detailPattern.exec(key)?.[1]===product))
  rows[brand]={...row,productDetails}
 }
 return {...body,PRODUCT_BRANDS:rows}
}
