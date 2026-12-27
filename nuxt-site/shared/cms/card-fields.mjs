// UI metadata only. Never reorder a stored array or translate a content key.
const title='卡片標題', zh='卡片中文標題', en='卡片英文標題', intro='卡片介紹文字'
const image='卡片圖片', alt='卡片圖片替代文字', link='卡片連結', number='卡片編號'
const catalogue={title,description:intro,cover:image,pdfUrl:null,downloadFilename:null}

// Insertion order is the editor's reading and keyboard order. A null label
// keeps the existing domain-specific caption and all of its controls.
const layouts={
 'data-kitchenStyles:KITCHEN_STYLES.*':{zh,en,desc:intro,image,route:link,available:null},
 'view-components-home-HomeStyleMarquee:styles.*':{zh,en,logo:'品牌標誌',images:'卡片圖片集',route:link},
 'view-components-home-HomeServices:services.*':{n:number,alt:null,excerpt:intro,img:image,logo:null,logoClass:null,captionTop:null,route:link},
 'view-components-home-LogoMarquee:logos.*':{name:'品牌名稱',src:'品牌標誌',to:'品牌連結'},
 'view-components-home-HomeGallery:cases.*':{title:'案例標題',store:null,image,route:'卡片連結（隨選取案例帶入）'},
 'data-kitchenSeries:KITCHEN_SERIES_PAGES.*.cases.*':{title,excerpt:intro,image,url:link},
 'data-kitchenSeries:KITCHEN_SERIES_PAGES.*.finishes.*':{name:'色卡名稱',image:'色卡圖片'},
 'data-kitchenSeries:KITCHEN_SERIES_PAGES.*.equipment.*':{model:null,name:null,image:'產品圖片',route:'產品連結'},
 'data-catalogues:KITCHEN_CATALOGUES.*':catalogue,
 'data-productCatalogues:PRODUCT_CATALOGUES.*':catalogue,
 'view-pages-builders-catalogues:catalogues.*':catalogue,
 'data-service:serviceSteps.*':{number,title,description:intro,expandedDescription:null,icon:null,emphasized:null},
 'data-brandAdvantage:brandFamilies.*':{title:zh,englishTitle:en,image},
 'data-brandAdvantage:brandBenefits.*':{number,title:zh,englishTitle:en,description:intro,image},
 'data-aboutUs:brandValues.*':{title:zh,eyebrow:en,description:intro,image},
 'data-aboutUs:brandHistory.*':{year:null,templateQuestion:title,description:intro,image,summary:alt,icon:null},
 'data-aboutUs:brandIdentities.*':{title,image},
 'data-franchise:franchiseAdvantages.*':{number,title,summary:intro,image,imageAlt:alt,features:null,badge:null},
 'data-franchise:franchiseMarketingStories.*':{shortTitle:'卡片小標',title,image,excerpt:null},
 'data-franchise:franchiseQualifications.*':{title,detail:intro,icon:null},
 'data-builders:builderBrandCards.*':{type:null,title:null,subtitle:intro,image,logo:null,href:link},
 'view-pages-builders-index:strengths.*':{value:'卡片數據',lines:intro,background:'卡片背景圖片'},
 'view-pages-builders-index:services.*':{title,copy:intro},
 'view-pages-builders-sakura-kitchen:series.*':{name:zh,subtitle:en,image,images:'卡片圖片集'},
 'view-components-SiteHeader:leftNav.*.mega.*':{label:title,image,logo:'品牌標誌',to:link},
}
const navigation={text15:title,text16:intro,field13:image,field14:alt,text17:'按鈕文字',field12:link}
export const navigationCardKeys=Object.keys(navigation)
const standalone={
 'view-pages-builders-sakura-kitchen:copy':navigation,
 'view-pages-catalogues-catalog:copy':{kitchenwareTitle:title},
 'custom-cases:items.*':{title:'案例標題',cover:'案例列表封面'},
 'data-storeCases:storeCases.*':{title:'案例標題',cover:'案例列表封面'},
}
export function cardFieldLabel(id,path){
 const split=path.lastIndexOf('.')
 const scope=id+':'+path.slice(0,split).replace(/\.\d+(?=\.|$)/g,'.*')
 return (layouts[scope]||standalone[scope])?.[path.slice(split+1)]
}
export function presentCardFields(id,path,schema){
 const scope=id+':'+path
 const layout=layouts[scope]
 const labels=layout||standalone[scope]
 if(!labels)return
 const fields=schema.fields
 for(const [key,label] of Object.entries(labels)){
  const field=fields[key]
  if(!field)continue
  if(label&&label!==field.label){
   field.positionLegacyLabel ||= field.label
   field.label=label
  }
  field.cardField=true
 }
 if(!layout)return
 schema.cardEditor=true
 const order=Object.keys(layout)
 const rest=Object.keys(fields).filter(k=>!Object.hasOwn(layout,k))
 // Preserve identity keys and future fields even on older database schemas.
 schema.fields=Object.fromEntries([...rest.filter(k=>fields[k].hidden),...order,...rest.filter(k=>!fields[k].hidden)]
  .filter(k=>Object.hasOwn(fields,k)).map(k=>[k,fields[k]]))
}
