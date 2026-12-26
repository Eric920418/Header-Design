import {detailPattern,detailLabels,detailLines} from './product-details.mjs'
import {pavilionSchema} from './pavilion-sharing.mjs'
import {headingLabels} from './heading-labels.mjs'
import {categoryPath,defaultCategoryTitle,headingKey,headingKeyPattern,headingLabel,headingParent,productTrail} from './product-headings.mjs'
// Optional scalar fields keep source selection and value in a single publication change.
// Absence means inherit. Empty text is meaningful for optional descriptions only.
export const productDoc = 'data-productBrands'
export const seriesDoc = 'data-kitchenSeries'
export const productNames = { sakura:'SAKURA 廚電', svago:'SVAGO', teka:'TEKA' }
const field = (section, label, fallback, area, anchor) => ({section,label,fallback,area,anchor})
const catalogue = (label, value) => field('商品型錄', label, value, 'catalogue', 'product-catalogue-heading')
const breadcrumb = (label, value) => field('麵包屑編輯設定',label,value,'breadcrumb','product-brand-breadcrumb')
const search = (label, value) => field('全部商品搜尋', label, value, 'search', 'near-suction-products-title')
const related = (label, value) => field('相關商品',label,value,'related','related-products-title')
const detail = (label, value, anchor) => field('商品內頁', label, value, 'detail', anchor)
const story = (label, value) => field('品牌介紹', label, value, 'story', 'sakura-product-story-title')
export const productFields = {
  catalogueLabel: {...catalogue(headingLabels.englishLabel,'Product Catalogue'),brandSource:'name',suffix:' Product Catalogue'},
  catalogueTitle: catalogue(headingLabels.chineseTitle,'廚房商品型錄'),
  catalogueFirst: catalogue(headingLabels.englishTitleFirst,'Kitchen Product'),
  catalogueLast: catalogue(headingLabels.englishTitleSecond,'Catalogues'),
  catalogueButton: {...catalogue('按鈕文字','廚房商品型錄下載'),
    help:'顯示在商品列表與商品內頁的型錄標題下方，僅修改按鈕上的文字。'},
  catalogueDestination: {...catalogue('按鈕連結','/catalogues/catalog'), commonLabel:'按鈕與卡片連結', url:true,
    help:'商品列表與商品內頁的型錄按鈕和兩張型錄卡片共用此連結。'},
  catalogueDescription: {...catalogue('介紹文字','集中查看五大商品型錄與產品保養重點。'),blank:true,
    help:'顯示在商品列表與商品內頁的型錄按鈕下方。留白時隱藏這段文字。'},
  previewLabel: {...catalogue('型錄卡片英文標籤','Catalogue Preview'), commonLabel:'卡片英文標籤'},
  heroTitle: field('主視覺標題','主視覺標題','Kitchen Appliances','hero','sakura-product-title'),
  homeLabel: breadcrumb('首頁連結文字','首頁'),
  allLabel: {...breadcrumb('全部商品頁目前位置文字','全部產品'),page:'all'},
  detailLabel: {...breadcrumb('商品內頁目前位置文字','產品介紹'),page:'detail'},
  storyLabel: story(headingLabels.englishLabel,'Kitchen Appliances'),
  storyChineseTitle: story(headingLabels.chineseTitle,'廚房產品'),
  storyEnglishFirst: story(headingLabels.englishTitleFirst,'Enjoy Kitchen'),
  storyEnglishSecond: story(headingLabels.englishTitleSecond,'Living With'),
  storyEnglishThird: {...story('區塊英文主標題（第三段）',''),brandSource:'name'},
  listEnglish: field('商品列表','區塊英文主標題','Smart Kitchen Living','list','near-suction-products-title'),
  searchLabel: search('搜尋欄名稱','搜尋產品名稱／型號'),
  searchHint: search('搜尋輸入提示','輸入產品名稱或型號'),
  searchButton: search('搜尋按鈕文字','搜尋'),
  noResults: search('沒有搜尋結果時的提示','沒有符合條件的產品，請更換搜尋文字。'),
  featuresTitle: detail('產品特色標題','產品特色','product-features-title'),
  attachmentsTitle: detail('附件區標題','產品資料','product-attachments-title'),
  specsLabel: detail('規格按鈕與彈窗標題','詳細規格','product-attachments-title'),
  backLabel: detail('返回列表按鈕文字','返回商品列表','product-back-link'),
  relatedLabel: related(headingLabels.englishLabel,'KITCHEN PRODUCT'),
  relatedSuffix: {...related('品牌名稱後方文字','廚電'),help:'品牌名稱沿用「品牌介紹」。只有同系列還有其他商品時才會出現這一區。'},
}
export const seriesFields = {
  exploreLabel: field('主視覺輪播','探索案例按鈕文字','探索設計案例','hero','ai-kitchen-hero-title'),
  introTitle: field('探索廚房美學','系列介紹標題','探索廚房美學','intro','ai-kitchen-intro'),
  appliancesLabel: field('套系與特色','套系配備標題','廚電配備','suites','series-suites'),
  finishesTitle: field('板材顏色選擇','板材區塊標題','板材顏色選擇','finishes','finish-heading'),
  bookingLabel: field('板材顏色選擇','預約按鈕文字','立即預約','finishes','finish-heading'),
  equipmentTitle: field('廚房電器推薦','推薦電器區塊標題','廚房電器推薦','equipment','equipment-heading'),
  casesTitle: field('風格廚房實例','案例區塊標題','風格廚房實例','cases','cases-heading'),
  moreCasesLabel: field('風格廚房實例','無案例時的按鈕文字','探索設計靈感','cases','cases-heading'),
}
export const commonKey = key => 'shared_' + key
const commonLabel = info => info.commonLabel ?? info.label
// The old first line was two independently inherited fragments. Resolve each
// against the same version before joining, including partial brand overrides.
export function withCatalogueLines(body) {
  if(!body?.PRODUCT_BRANDS)return body
  const left=body.shared_catalogueEnglish??'Kitchen'
  const right=body.shared_catalogueAccent??'Product'
  const {shared_catalogueEnglish,shared_catalogueAccent,...result}=body
  if(shared_catalogueEnglish!==undefined||shared_catalogueAccent!==undefined){
    result.shared_catalogueFirst??=left+' '+right
  }
  result.PRODUCT_BRANDS=Object.fromEntries(Object.entries(body.PRODUCT_BRANDS).map(([key,row])=>{
    const {catalogueEnglish,catalogueAccent,...brand}=row
    // Normalize older revisions on read so the first override can be
    // published one language at a time, without inserting default titles.
    brand.categoryHeadings??={}
    brand.productDetails??={}
    if(catalogueEnglish!==undefined||catalogueAccent!==undefined){
      brand.catalogueFirst??=(catalogueEnglish??left)+' '+(catalogueAccent??right)
    }
    return [key,brand]
  }))
  return result
}
export const productSharedPaths = [
  ...Object.keys(productFields).filter(key=>!productFields[key].brandSource).map(commonKey),
  ...Object.keys(productNames).flatMap(brand=>['PRODUCT_BRANDS.'+brand+'.listEnglish',headingParent(brand)]),
]
export const copyFieldsFor = id => id === productDoc ? productFields : id === seriesDoc ? seriesFields : undefined
export function copyInfo(id,path) {
  const fields=copyFieldsFor(id)
  if(!fields || !path) return
  if(id===productDoc && path.includes('.productDetails')){
    const [root,row,key,child,...other]=path.split('.')
    if(root!=='PRODUCT_BRANDS'||!Object.hasOwn(productNames,row)||key!=='productDetails'||other.length)return
    const match=child&&detailPattern.exec(child)
    if(child!==undefined&&!match)return
    return {key,row,common:false,section:'商品清單',area:'product',child,item:match?.[1],field:match?.[2],
      label:match?detailLabels[match[2]]:'商品詳情'}
  }
  if(id===productDoc && path.includes('.categoryHeadings')){
    const [root,row,key,child,...other]=path.split('.')
    if(root!=='PRODUCT_BRANDS'||!Object.hasOwn(productNames,row)||key!=='categoryHeadings'||other.length)return
    const match=child&&headingKeyPattern.exec(child)
    if(child!==undefined&&!match)return
    return {...productFields.listEnglish,key,row,common:false,categoryId:match?Number(match[1]):undefined,
      lang:match?.[2],label:match?headingLabel(match[2]):'分類與系列中英文主標題'}
  }
  const common=path.startsWith('shared_')
  const key=common ? path.slice(7) : path.split('.').at(-1)
  if(!Object.hasOwn(fields,key) || (common && fields[key].brandSource))return
  if(!common && path.split('.').length!==3)return
  const row=path.split('.')[1]
  if(!common && (id===productDoc ? !path.startsWith('PRODUCT_BRANDS.') : !path.startsWith('KITCHEN_SERIES_PAGES.')))return
  const info=fields[key]
  return {...info,label:common?commonLabel(info):info.label,key,common,row}
}
export function isCustom(info, value) {
  return typeof value==='string' && (info.blank || !!value.trim())
}
export function inheritedCopy(body,info,row) {
  if(info.brandSource)return row?.[info.brandSource] ? row[info.brandSource]+(info.suffix||'') : info.fallback
  const shared=body?.[commonKey(info.key)]
  return isCustom(info,shared) ? shared : info.fallback
}
export function copyValue(body,info,row) {
  return isCustom(info,row?.[info.key]) ? row[info.key] : inheritedCopy(body,info,row)
}
export function resolvedCopy(fields,body,row) {
  return Object.fromEntries(Object.entries(fields).map(([key,info])=>[key,copyValue(body,{...info,key},row)]))
}
export function sharedCopySchema(id,schema) {
  const defs=copyFieldsFor(id)
  if(!defs)return pavilionSchema(id,schema)
  const fields={...schema.fields}
  const overrides={}
  for(const [key,info] of Object.entries(defs)){
    const spec={type:'string',optional:true,label:info.label,singleLine:!info.blank,sharedCopy:true,
      ...(info.url?{format:'url',destination:true}:info.blank?{}:{format:'nav-label'})}
    if(!info.brandSource)fields[commonKey(key)]={...spec,label:commonLabel(info)}
    overrides[key]=spec
  }
  const extend=s=>{
    // Older schemas already include the destination before the heading.
    const original=Object.entries(s.fields).filter(([key])=>!Object.hasOwn(overrides,key))
    return {...s,fields:{...Object.fromEntries(original),...overrides}}
  }
  if(id===productDoc){
    const brands=fields.PRODUCT_BRANDS
    if(!brands?.fields)return schema
    overrides.productDetails={type:'object',fields:{},productDetails:true,optional:true,label:'商品詳情'}
    overrides.categoryHeadings={type:'object',fields:{},categoryHeadings:true,optional:true,label:'分類與系列中英文主標題'}
    fields.PRODUCT_BRANDS={...brands,fields:Object.fromEntries(Object.entries(brands.fields).map(([k,v])=>[k,extend(v)]))}
  }else{
    const pages=fields.KITCHEN_SERIES_PAGES
    if(!pages?.item)return schema
    fields.KITCHEN_SERIES_PAGES={...pages,item:extend(pages.item)}
  }
  return {...schema,fields}
}
function listPreview(root,info) {
  const query=info.key==='noResults'?'?q=NO_MATCH_PREVIEW_000000':''
  return root+'/all'+query+'#'+(info.area==='hero'?'near-suction-page-title':info.anchor)
}
export function productPreview(brand,info,example='',page='') {
  const root='/products/'+brand
  if(info.area==='detail'||info.area==='related'||info.page==='detail')return example ? example+'#'+info.anchor : root+'/all'
  if(info.area==='search'||info.page==='all')return listPreview(root,info)
  if(page) return page+'#'+(info.area==='hero'&&page!==root?'near-suction-page-title':info.anchor)
  return ['hero','breadcrumb','story'].includes(info.area)?root+'#'+info.anchor:listPreview(root,info)
}
export const catalogueCards = items => (items||[]).filter(i=>['sakura-kitchen-2026','kitchenware-2026'].includes(i.id))
  .map(i=>i.id==='kitchenware-2026'?{...i,title:'櫻花整廚廚房配備型錄'}:i)


// Use the projected publication, not the editor draft, to determine exceptions.
export function copyScope(id,path,body,examples={},levels={}) {
  const spec=copyInfo(id,path)
  if(!spec)return
  const included=[], retained=[], hidden=[], targets=[], unchanged=[]
  if(id===productDoc&&spec.key==='productDetails'){
    if(spec.item){
      const label=detailName(spec,levels)
      if(levels?.[spec.row]?.published===false)hidden.push(label)
      else {included.push(label);targets.push({label,href:'/products/'+spec.row+'/item/'+spec.item})}
    }
    return {included,retained,hidden,targets,unchanged}
  }
  if(id===productDoc&&spec.key==='categoryHeadings'){
    const brand=spec.row, group=levels?.[brand]
    if(spec.categoryId){
      const route=categoryPath(brand,spec.categoryId)
      const title=productTrail(group?.pages,route)
      const label=productNames[brand]+' → '+(title||'分類 '+spec.categoryId)
      if(group&&(!title||!group.published))hidden.push(label)
      else {included.push(label);targets.push({label,href:route+'#'+spec.anchor})}
    }
    return {included,retained,hidden,targets,unchanged}
  }
  const add=(key,name,row,links,visible=true)=>{
    if(!spec.common && spec.row!==String(key))return
    if(!visible){hidden.push(name);return}
    const keep=spec.common && isCustom(spec,row?.[spec.key])
    ;(keep?retained:included).push(name)
    for(const [label,href] of links){
      if(href)(keep?unchanged:targets).push({label:name+' → '+label,href})
    }
  }
  if(id===productDoc){
    for(const [key,name] of Object.entries(productNames)){
      if(spec.key==='listEnglish'&&(spec.common||spec.row===key)){
        const group=levels?.[key]
        if(group?.published===false){hidden.push(name);continue}
        const row=body?.PRODUCT_BRANDS?.[key]
        const skipBrand=spec.common&&isCustom(spec,row?.listEnglish)
        const pages=group?.pages||[]
        add(key,name,row,[[pages.length?'全部商品':'全部商品、分類及系列列表',listPreview('/products/'+key,spec)]])
        if(!skipBrand)for(const page of pages){
          const custom=!!row?.categoryHeadings?.[headingKey(page.id,'en')]
          const label=name+' → '+productTrail(pages,page.path)
          if(custom)retained.push(label)
          ;(custom?unchanged:targets).push({label,href:page.path+'#'+spec.anchor})
        }
        continue
      }
      if(spec.area==='story'){
        add(key,name,body?.PRODUCT_BRANDS?.[key],[[spec.section,productPreview(key,spec)]])
        continue
      }
      const root='/products/'+key, detail=examples[key], links=[]
      if(spec.area==='hero'||spec.area==='breadcrumb'&&!spec.page)links.push(['品牌首頁',root+'#'+spec.anchor])
      const listLabel=spec.area==='catalogue'
        ? '全部商品、搜尋、分類及系列列表 → '+(spec.url?'型錄按鈕及卡片':'商品型錄')
        : spec.area==='search'?spec.key==='noResults'?'無搜尋結果的商品列表':'全部商品搜尋欄'
        : spec.page==='all'?'全部商品頁麵包屑':'全部商品、分類及系列列表'
      const detailOnly=['detail','related'].includes(spec.area)||spec.page==='detail'
      if(!detailOnly)links.push([listLabel,listPreview(root,spec)])
      if(detailOnly&&!detail)links.push(['商品內頁',root+'/all'])
      if((detailOnly||spec.area==='catalogue'||spec.area==='breadcrumb'&&!spec.page)&&detail)links.push(['商品內頁',detail+'#'+spec.anchor])
      add(key,name,body?.PRODUCT_BRANDS?.[key],links)
    }
  }else{
    for(const [index,row] of (body?.KITCHEN_SERIES_PAGES||[]).entries()){
      const visible=spec.key==='appliancesLabel'?row.suites?.some(s=>s.equipment?.length):
        spec.key==='moreCasesLabel'?!row.cases?.length:true
      add(index,row.name,row,[[spec.section,'/home-style/'+encodeURIComponent(row.slug)+'#'+spec.anchor]],visible)
    }
  }
  return {included,retained,hidden,targets,unchanged}
}

function detailName(spec,levels){
  const model=levels?.[spec.row]?.models?.[spec.item]
  return productNames[spec.row]+' › '+(model?model+' · ':'')+'商品編號 '+spec.item
}

export function copyChange(id,path,previous,next,levels={}) {
  const spec=copyInfo(id,path)
  if(!spec)return {}
  const row=body=>id===productDoc?body?.PRODUCT_BRANDS?.[spec.row]:body?.KITCHEN_SERIES_PAGES?.[spec.row]
  if(id===productDoc&&spec.key==='productDetails'&&spec.child){
    const describe=body=>{
      const text=row(body)?.productDetails?.[spec.child]
      if(text===undefined)return '沿用商品系統'
      return '自訂 · '+(spec.field==='gallery'?detailLines(text).length+' 張圖片':text)
    }
    return {label:detailName(spec,levels)+' › '+spec.label,before:describe(previous),after:describe(next)}
  }
  if(id===productDoc&&spec.categoryId){
    const brand=spec.row, route=categoryPath(brand,spec.categoryId), pages=levels?.[brand]?.pages
    const page=pages?.find(p=>p.path===route)
    const describe=body=>{
      const item=row(body), text=item?.categoryHeadings?.[headingKey(spec.categoryId,spec.lang)]
      if(text)return '自訂 · '+text
      const inherited=spec.lang==='zh'?defaultCategoryTitle(brand,spec.categoryId,page?.title)||'商品分類名稱'
        :copyValue(body,{...productFields.listEnglish,key:'listEnglish'},item)
      return '沿用 · '+inherited
    }
    const name=productTrail(pages,route)||'分類 '+spec.categoryId
    return {label:productNames[brand]+' › '+name+' › '+spec.label,before:describe(previous),after:describe(next)}
  }
  const describe=body=>{
    const item=spec.common?undefined:row(body)
    const source=spec.common?'共用':isCustom(spec,item?.[spec.key])?'自訂':'沿用'
    return source+' · '+(copyValue(body,spec,item)||'空白')
  }
  const name=spec.common?(id===productDoc?'廚房產品共用設定':'品牌系列共用設定'):id===productDoc?productNames[spec.row]:row(next)?.name
  const label=['catalogueButton','catalogueDestination','catalogueDescription'].includes(spec.key) ? spec.section+' › '+spec.label : spec.label
  return {label:name+' › '+label,before:describe(previous),after:describe(next)}
}
