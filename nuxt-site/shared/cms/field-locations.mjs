const fields={
 'view-components-home-HomeGallery:cases.*.image':['首頁案例卡片圖片','顯示在首頁「設計案例」輪播卡片。'],
 'data-kitchenSeries:KITCHEN_SERIES_PAGES.*.finishes.*.image':['門板色卡圖片','品牌系列內頁「板材顏色選擇」的色卡。'],
 'data-kitchenSeries:KITCHEN_SERIES_PAGES.*.equipment.*.image':['推薦廚電圖片','品牌系列內頁「廚房電器推薦」的商品圖片。'],
 'data-kitchenSeries:KITCHEN_SERIES_PAGES.*.cases.*.image':['案例圖片','品牌系列內頁「風格廚房實例」的案例卡片。'],
 'data-kitchenSystemCabinet:systemCabinetMaterials.columns':['板材種類（表格上方）','由左至右排列各板材名稱；下方比較內容依相同順序對應。'],
 'data-kitchenSystemCabinet:systemCabinetMaterials.columns.*':['板材名稱（表格上方）','顯示於比較表上方，例如塑合板、木芯板。'],
 'data-kitchenSystemCabinet:systemCabinetMaterials.rows':['比較項目（表格各列）','各列比較基材、優點、缺點或用途。'],
 'data-kitchenSystemCabinet:systemCabinetMaterials.rows.*.label':['比較項目名稱（表格左欄）','比較表左側的項目名稱，例如基材、優點、缺點、用途。'],
 'data-kitchenSystemCabinet:systemCabinetMaterials.rows.*.values':['各板材的比較內容（由左至右）','每筆內容依序對應表格上方的板材種類。'],
 'data-kitchenSystemCabinet:systemCabinetMaterials.rows.*.values.*':['比較內容（對應上方板材）','顯示於這個比較項目與對應板材交會的儲存格。'],
 'data-kitchenSystemCabinet:systemCabinetCaseStudies.*.image':['系統櫃推薦案例圖片','系統櫃專題文章下方「推薦案例」的圖片。'],
 'data-productCatalogues:PRODUCT_CARE_CATEGORIES.*.label':['清潔保養分類按鈕文字','清潔與保養問答上方，用來切換廚電分類的按鈕。'],
 'data-productCatalogues:PRODUCT_CARE_CATEGORIES.*.questions.*.image':['保養問答說明圖片','選擇分類與問題後，顯示在該題解答中的圖片。'],
 'data-aboutUs:brandHistory.*.templateQuestion':['卡片標題','顯示在精選年份旁，展開後可查看介紹文字。'],
 'data-aboutUs:brandHistory.*.summary':['卡片圖片替代文字','用來描述精選年份的照片，供螢幕閱讀器使用。'],
 'data-aboutUs:brandHistory.*.description':['卡片介紹文字','顯示在品牌紀事輪播卡片上，精選年份展開後也會顯示。'],
 'data-aboutUs:brandHistory.*.image':['卡片圖片','品牌歷史時間軸中對應年份的照片。'],
 'data-aboutUs:brandValues.*.title':['卡片中文標題','顯示在英文標題下方，可按 Enter 換行。'],
 'data-aboutUs:brandValues.*.eyebrow':['卡片英文標題','顯示在卡片編號與中文標題之間。'],
 'data-aboutUs:brandValues.*.description':['卡片介紹文字','顯示在中文標題下方。桌機滑鼠移到卡片上時顯示，留空則不顯示。'],
 'data-aboutUs:brandValues.*.image':['卡片圖片','選取這張品牌承諾卡片時顯示的背景圖片。'],
 'data-aboutUs:brandIdentities.*.title':['卡片標題'],
 'data-aboutUs:brandIdentities.*.image':['卡片圖片','關於我們「專屬品牌識別」區塊的圖片。'],
 'data-brandAdvantage:brandFamilies.*.title':['卡片中文標題','顯示在家庭情境照片下方。'],
 'data-brandAdvantage:brandFamilies.*.englishTitle':['卡片英文標題','顯示在家庭情境卡片的中文標題下方。'],
 'data-brandAdvantage:brandFamilies.*.image':['卡片圖片','品牌優勢頁「家庭情境」區塊的照片。'],
 'data-brandAdvantage:brandBenefits.*.number':['卡片編號','顯示在品牌優勢卡片上。'],
 'data-brandAdvantage:brandBenefits.*.title':['卡片中文標題','品牌優勢卡片的中文標題。'],
 'data-brandAdvantage:brandBenefits.*.englishTitle':['卡片英文標題','品牌優勢卡片的英文標題。'],
 'data-brandAdvantage:brandBenefits.*.description':['卡片說明文字','顯示在品牌優勢卡片標題下方。'],
 'data-brandAdvantage:brandBenefits.*.image':['卡片圖片','品牌優勢頁各項優勢圖文使用的照片。'],
 'data-brandPavilions:brandPavilions.*.image':['品牌館照片','品牌館介紹與建商專區中，對應館別使用的照片。'],
 'data-franchise:franchiseAdvantages.*.image':['卡片圖片','加盟介紹「專業品牌實力」中的優勢卡片圖片。'],
 'data-franchise:franchiseAdvantages.*.features.*.label':['優勢圖示下方文字','加盟優勢卡片中，各重點圖示下方的文字。'],
 'data-franchise:franchiseMarketingStories.*.image':['品牌信賴案例圖片','加盟介紹「品牌信賴」輪播中的案例照片。'],
 'view-pages-franchising-download:brochurePages.*.label':['預覽頁辨識名稱（後台清單用）','只用來辨識後台的預覽頁；官網圖片下方顯示的是頁碼。'],
 'view-pages-franchising-download:brochurePages.*.image':['PDF 頁面預覽圖片','加盟資料下載頁中，PDF 各頁的預覽圖片。'],
 'view-pages-builders-index:services.*.label':['舊版服務標語（目前未顯示）','保留舊值；官網目前只顯示服務標題與說明。'],
 'view-pages-builders-index:services.*.eyebrow':['舊版服務英文標籤（目前未顯示）','保留舊值；官網目前只顯示服務標題與說明。'],
 'view-pages-builders-sakura-kitchen:series.*.name':['系列中文名稱','建商廚房品牌頁面下方的品牌系列卡片標題。'],
 'view-pages-builders-sakura-kitchen:series.*.image':['系列卡片圖卡','建商廚房品牌頁面下方的品牌系列卡片。'],
 'view-pages-builders-sakura-kitchen:series.*.subtitle':['系列英文名稱','建商廚房品牌頁面下方的品牌系列卡片英文標題。'],
 'view-components-SiteHeader:leftNav.*.mega.*.image':['桌機展開選單品牌圖片','桌機導覽列「廚房產品」展開選單中的品牌圖片。'],
}
export function fieldLocationPresentation(id,path){
 const normalized=path.replace(/\.\d+(?=\.|$)/g,'.*')
 const brand=/^PRODUCT_BRANDS\.(sakura|svago|teka)\.(label|image|name|description)$/.exec(path)
 if(id==='data-productBrands'&&brand){
  const labels={label:['位置導覽文字','品牌頁、商品列表與商品內頁上方的位置導覽名稱。'],image:['品牌介紹圖片','品牌首頁介紹段落旁的品牌圖片。'],name:['品牌名稱','用於商品分類卡片與列表標題。品牌介紹的英文第三段未自訂時也沿用這個名稱。'],description:['品牌介紹文字','品牌首頁介紹段落，也用於該品牌頁與商品列表的搜尋引擎摘要。']}
  const [label,help]=labels[brand[2]]
  return{label:brand[1].toUpperCase()+' '+label,help,...(['label','name'].includes(brand[2])?{singleLine:true}:{})}
 }
 const match=fields[id+':'+normalized]
 return match?{label:match[0],help:match[1],...(/目前未顯示/.test(match[0])?{readOnly:true}:{})}:undefined
}
export function fieldLocationTarget(id,path,bodies={}){
 if(id==='view-pages-about-advantage'){
  if(['copy.heroImage','copy.heroStageAlt'].includes(path))return{href:'/about/advantage#brand-hero-image'}
  if(path.startsWith('copy.storeFirst'))return{href:'/about/advantage#brand-store-first'}
  if(path.startsWith('copy.storeSecond'))return{href:'/about/advantage#brand-store-second'}
 }
 const brand=/^PRODUCT_BRANDS\.(sakura|svago|teka)\.(label|image|name|description)$/.exec(path)
 if(id==='data-productBrands'&&brand){
  const [,key,field]=brand
  const separateName=field==='name'&&bodies[id]?.PRODUCT_BRANDS?.[key]?.storyEnglishThird?.trim()
  const anchor={label:'product-brand-breadcrumb',image:'product-brand-image',name:separateName?'sakura-product-list-title':'sakura-product-story-title',description:'product-brand-description'}[field]
  const note=separateName?'英文第三段已自訂，這裡預覽分類卡片上的品牌名稱。':field==='label'?'同一名稱也用於商品列表與商品內頁的位置導覽。':''
  return{href:'/products/'+key+'#'+anchor,label:fieldLocationPresentation(id,path)?.label||'品牌介紹',note}
 }
 if(id==='data-kitchenSystemCabinet'&&/^systemCabinetSelectionSteps\.\d+\.bullets(?:\.|$)/.test(path)){const index=Number(path.split('.')[1]);if(bodies[id]?.systemCabinetSelectionSteps?.[index]?.title?.startsWith('STEP6'))return{href:'/knowledge/design/systemcabinet#system-cabinet-steps',label:'第六步的條列說明',note:'這份舊版條列內容目前未顯示於官網；第六步使用「挑選步驟與推薦連結」中的文字、設計風格與廚房系列設定。'}}
 if(id==='data-kitchenSystemCabinet'&&path.startsWith('systemCabinetMaterials'))return{href:'/knowledge/design/systemcabinet#system-cabinet-materials',label:'板材比較表'}
 if(id==='view-pages-franchising-download'&&/^brochurePages\.\d+\.(label|image)$/.test(path))return{href:'/franchising/download#franchise-catalogue-preview',label:fieldLocationPresentation(id,path)?.label,note:path.endsWith('.label')?'這是後台清單的辨識名稱；官網只顯示圖片與頁碼。':''}
 if(id==='view-pages-builders-index'&&/^services\.\d+\.(label|eyebrow)$/.test(path))return{href:'/builders#builder-dedicated-services',label:fieldLocationPresentation(id,path)?.label,note:'此舊欄位目前未顯示於官網；右側僅標示服務標題與說明所在區域。'}
}
export const fieldLocationDefinitions=fields
