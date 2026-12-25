import {HOME_PROJECT_ID,HOME_SERVICES_ID,homeChineseTitle} from './home-headings.mjs'

// Public names are resolved from published content, independently of editable drafts.
export const siteSections=[
 {key:'design',label:'設計案例',shortLabel:'案例',anchor:'/design-inspiration'},
 {key:'products',label:'廚房產品',shortLabel:'產品',anchor:'/products/sakura'},
 {key:'service',label:'門市與服務',shortLabel:'服務',anchor:'/gallery'},
 {key:'news',label:'優惠消息',shortLabel:'消息',anchor:'/news'},
 {key:'brand',label:'品牌承諾',shortLabel:'品牌',anchor:'/about/introduce'},
 {key:'franchise',label:'我要加盟',shortLabel:'加盟',anchor:'/franchising/intro'},
 {key:'builders',label:'建商專區',shortLabel:'建商',anchor:'/builders'},
 {key:'shared',label:'網站共用設定',shortLabel:'共用',anchor:''},
]
const home=[
 ['HomeHero','首頁輪播圖片','圖片與按鈕',[]],
 ['HomeProject','品牌系列','標題與系列卡片',['text1','text2']],
 ['HomeServices','廚房產品','品牌圖片與連結',['text1','text2']],
 ['HomeGallery','設計案例','輪播案例與按鈕',['text3']],
 ['HomeWhatWeDo','品牌承諾','介紹文字與按鈕',[]],
 ['HomeStoreLocation','櫻花整體廚房全台門市據點','地圖與門市資料',['text2','text3']],
 ['HomeStyleMarquee','設計風格圖片','風格名稱與圖片',[]],
 ['LogoMarquee','集團品牌標誌','標誌圖片與連結',[]],
]
const entries=[
 ['view-pages-about-exhibition','brand','櫻花集團品牌館','館別介紹與圖片','/about/exhibition'],
 ['view-pages-about-introduce','brand','關於我們','品牌故事與圖片','/about/introduce'],
 ['view-pages-about-advantage','brand','品牌優勢','介紹與常見問題','/about/advantage'],
 ['view-pages-service-process','service','服務流程','步驟與常見問題','/service-process'],
 ['view-pages-franchising-intro','franchise','加盟介紹','介紹與申請入口','/franchising/intro'],
 ['view-pages-builders-index','builders','建商專區首頁','介紹與合作資訊','/builders'],
 ['view-pages-catalogues-catalog','products','廚房商品型錄','型錄與保養問答','/catalogues/catalog'],
 ['view-pages-catalogues-kitchenware-catalog','design','品牌系列型錄','封面與下載檔案','/catalogues/kitchenware-catalog'],
 ['view-pages-knowledge-design-systemcabinet','design','系統櫃專題','文章內容','/knowledge/design/systemcabinet'],
 ['data-kitchenSeries','design','品牌系列','各系列介紹與圖片','series'],
 ['news-articles','news','優惠消息','消息、活動與影音內容','/news'],
 ['knowledge-articles','design','廚房裝修指南','文章內容','/knowledge'],
 ['custom-cases','design','設計靈感','案例內容','/design-inspiration'],
 ['data-storeCases','service','案例門市','門市與案例內容','/gallery'],
 ['data-productBrands','products','廚房產品','品牌介紹與圖片',''],
 ['catalog-sakura','products','SAKURA 廚電','外部系統同步商品（唯讀）','/products/sakura'],
 ['catalog-svago','products','SVAGO','外部系統同步商品（唯讀）','/products/svago'],
 ['catalog-teka','products','TEKA','外部系統同步商品（唯讀）','/products/teka'],
 ['view-components-SiteHeader','shared','網站選單','選單名稱與連結',''],
 ['view-components-SiteFooter','shared','網站頁尾','聯絡資訊與連結',''],
 ['site-visuals','shared','共用背景與影片','圖片與影片',''],
 ...[
 ['builders-catalogues','builders','建商專區型錄','封面與下載檔案','/builders/catalogues'],
 ['builders-sakura-kitchen','builders','廚房品牌','品牌管理、介紹與系列卡片','/builders/sakura-kitchen'],
 ['design-inspiration-index','design','設計靈感','頁面標題與按鈕','/design-inspiration'],
 ['design-inspiration-id-','design','設計靈感','案例共用文字','/design-inspiration'],
 ['franchising-download','franchise','加盟資料下載','檔案介紹與圖片','/franchising/download'],
 ['franchising-form','franchise','加盟申請表單','表單標題與說明','/franchising/form'],
 ['gallery-index','service','案例門市','列表標題與篩選文字','/gallery'],
 ['gallery-slug-','service','案例門市','案例共用文字與按鈕','/gallery'],
 ['knowledge-index','design','廚房裝修指南','列表標題','/knowledge'],
 ['knowledge-design-slug-','design','廚房裝修指南','文章共用文字','/knowledge'],
 ['news-index','news','優惠消息','分類與列表標題','/news'],
 ['news-latest-index','news','最新消息','列表文字','/news/latest'],
 ['news-latest-slug-','news','最新消息','文章共用文字','/news/latest'],
 ['news-activities-index','news','優惠活動','列表文字','/news/activities'],
 ['news-activities-slug-','news','優惠活動','文章共用文字','/news/activities'],
 ['news-video-index','news','媒體影音','列表文字','/news/video'],
 ['news-video-slug-','news','媒體影音','影片共用文字','/news/video'],
 ['privacy','shared','隱私權政策','條款文字','/privacy'],
 ].map(([id,...rest])=>['view-pages-'+id,...rest]),
]
export const nameBindings=Object.fromEntries([...home.map(([id,name,purpose,fields])=>['view-components-home-'+id,{section:'home',name,purpose,fields}]),...entries.map(([id,section,name,purpose,route])=>[id,{section,name,purpose,route}])])
const text=value=>typeof value==='string'?value.replace(/\s+/g,' ').trim():''
const pathname=value=>typeof value==='string'?value.split(/[?#]/)[0]:''
export function seriesPageLinks(body){return(body?.KITCHEN_SERIES_PAGES||[]).filter(page=>text(page.slug)&&text(page.name)).map(page=>({href:'/home-style/'+encodeURIComponent(page.slug),title:text(page.name)}))}
function links(item){return[...(item.children||[]),...(item.mega||[]),item]}
export function sectionNames(published={}){
 const header=published['view-components-SiteHeader']||{},nav=[...(header.leftNav||[]),...(header.rightNav||[])]
 return siteSections.map((s,index)=>{const order=s.anchor?nav.findIndex(n=>links(n).some(c=>pathname(c.to)===s.anchor)):-1;return{...s,label:text(nav[order]?.label)||s.label,order:order<0?100+index:order}}).sort((a,b)=>a.order-b.order)
}
export function workspaceNames(workspaces,published={}){
 const header=published['view-components-SiteHeader']||{},nav=[...(header.leftNav||[]),...(header.rightNav||[])],sections=sectionNames(published)
 return workspaces.map(w=>{
  const b=nameBindings[w.id];if(!b)throw new Error('缺少官網位置名稱：'+w.id)
  const sectionTitle=b.section==='home'?'首頁':sections.find(s=>s.key===b.section).label
  let pageTitle=b.name
  if(w.id===HOME_PROJECT_ID||w.id===HOME_SERVICES_ID)pageTitle=text(homeChineseTitle(w.id,published[w.id]?.copy))||b.name
  else if(b.fields?.length){const values=b.fields.map(key=>text(published[w.id]?.copy?.[key]));if(values.every(Boolean))pageTitle=values.join('')}
  else if(b.route==='series')pageTitle=text(nav.find(n=>n.seriesMega)?.children?.find(c=>!c.to)?.label)||b.name
  else if(b.route){pageTitle=text(nav.flatMap(links).find(n=>pathname(n.to)===b.route)?.label)||b.name
   if(b.route==='/catalogues/catalog')pageTitle=text(header.copy?.text20)||pageTitle
   if(b.route==='/knowledge/design/systemcabinet')pageTitle=text(published['knowledge-articles']?.items?.find(i=>i.slug==='systemcabinet')?.summary?.title)||pageTitle
  }else if(w.id==='data-productBrands')pageTitle=sectionTitle
  let pageLinks=[{href:b.route&&b.route!=='series'?b.route:w.href,title:pageTitle}]
  if(w.id.startsWith('catalog-'))pageLinks.push({href:w.href,title:pageTitle+'｜商品列表'})
  if(w.id==='news-articles')pageLinks.push(...(published['news-articles']?.items||[])
   .filter(article=>article.enabled&&['latest','activities','video'].includes(article.summary?.category)&&text(article.slug)&&text(article.summary?.title))
   .map(article=>({href:'/news/'+article.summary.category+'/'+encodeURIComponent(article.slug),title:({latest:'最新消息文章',activities:'優惠活動文章',video:'媒體影音文章'})[article.summary.category]+'｜'+text(article.summary.title)})))
  if(w.id==='data-productBrands')pageLinks=[]
  if(b.route==='series')pageLinks=seriesPageLinks(published['data-kitchenSeries'])
  return{...w,pageLinks,section:b.section,sectionTitle,sectionOrder:sections.find(s=>s.key===b.section)?.order??-1,pageTitle,purpose:b.purpose,title:pageTitle+'｜'+b.purpose,location:[sectionTitle,pageTitle,b.purpose],searchTerms:[w.title,b.name,b.purpose,sectionTitle,pageTitle,...w.ids].join(' ')}
 })
}
export function sectionForQuery(query={}){
 const section=typeof query.section==='string'?query.section:''
 if(section==='all'||siteSections.some(s=>s.key===section))return section
 return({pages:'all',cases:'design',products:'products',stores:'service',news:'news',settings:'shared'})[String(query.area)]||'all'
}
export function matchesWorkspace(workspace,search){const words=String(search).toLocaleLowerCase().trim().split(/\s+/);return words.every(word=>(workspace.title+' '+workspace.searchTerms).toLocaleLowerCase().includes(word))}

export function orderDesignWorkspaces(rows){
 const routes=['series','/design-inspiration','/knowledge','/catalogues/kitchenware-catalog']
 const rank=workspace=>{
  const route=nameBindings[workspace.id]?.route||''
  const index=routes.findIndex(parent=>route===parent||route.startsWith(parent+'/'))
  return index<0?routes.length:index
 }
 return [...rows].sort((a,b)=>rank(a)-rank(b))
}

export function orderNewsPages(pages,published={}){
 const header=published['view-components-SiteHeader']||{}
 const menu=[...(header.leftNav||[]),...(header.rightNav||[])].find(item=>pathname(item.to)==='/news')
 const categories=published['view-pages-news-index']?.newsCategories||[]
 const order=[...new Set(['/news',...(menu?.children||[]).map(link=>pathname(link.to)),...categories.map(link=>pathname(link.to))])]
 const ranks=new Map(order.map((path,index)=>[path,index]))
 const news=pages.filter(page=>page.section==='news')
 const rank=page=>ranks.get(pathname(page.href))??ranks.size
 news.sort((a,b)=>rank(a)-rank(b))
 let next=0
 return pages.map(page=>page.section==='news'?news[next++]:page)
}

export function navigationSections(rows=[]){
 return siteSections.map(s=>{const w=rows.find(w=>w.section===s.key);return{...s,label:w?.sectionTitle||s.label,order:w?.sectionOrder??siteSections.indexOf(s)+100}}).sort((a,b)=>a.order-b.order)
}

const pageSections={
 '/':[['/#kitchen-series','首頁的品牌系列'],['/#contact','首頁－全台門市據點']],
 '/builders':[['/builders#appointment','建商專區的預約表單']],
 '/franchising/intro':[
  ['/franchising/intro#introduction','加盟介紹的頁首'],
  ['/franchising/intro#advantages','加盟優勢'],
  ['/franchising/intro#franchise-process','加盟流程'],
  ['/franchising/intro#franchise-faq','了解加盟資訊'],
 ],
}

/** @returns {{key:string,label:string,links:{href:string,title:string}[]}[]} */
export function destinationGroups(pages=[],workspaces=[],scope=''){
 const seen=new Set(['/'])
 const unique=links=>links.filter(({href})=>{
  if(!href||seen.has(href))return false
  seen.add(href)
  return true
 })
 const sections=navigationSections(workspaces).map(section=>({
  key:section.key,
  label:section.key==='shared'?'其他頁面':section.label,
  links:unique(pages.filter(page=>page.section===section.key&&page.id!=='series'&&(section.key!=='shared'||page.id==='privacy'))
   .flatMap(page=>[page,...sectionLinks(page.href)]).concat(section.key==='news'?(workspaces.find(w=>w.id==='news-articles')?.pageLinks||[]).filter(link=>/^\/news\/(latest|activities|video)\//.test(link.href)):[])),
 }))
 const series=workspaces.find(w=>w.id==='data-kitchenSeries')
 const seriesLinks=unique(series?.pageLinks||[])
 sections.splice(sections.findIndex(section=>section.key==='design'),0,{key:'series',label:series?.pageTitle||'品牌系列',links:seriesLinks})
 if(pages.some(page=>page.href==='/'))sections.unshift({key:'home',label:'首頁',links:unique(sectionLinks('/'))})
 const scoped=scope==='series'?sections.filter(group=>group.key==='series'):scope==='news-categories'?sections.map(group=>({...group,links:group.links.filter(link=>['/news','/news/activities','/news/latest','/news/video'].includes(link.href))})):sections
 return scoped.filter(group=>group.links.length)
}

function sectionLinks(href){
 return (pageSections[href]||[]).map(([href,title])=>({href,title}))
}

export function destinationName(value,groups){
 if(!value)return ''
 if(value==='/')return '首頁'
 const links=groups.flatMap(group=>group.links)
 const exact=links.find(link=>link.href===value)
 if(exact)return exact.title
 if(/^tel:/i.test(value))return '電話 · '+value.slice(4)
 if(/^mailto:/i.test(value))return '電子郵件 · '+value.slice(7).split('?')[0]
 if(value.startsWith('#')||/^\/(?!\/)/.test(value)){
  const path=value.split(/[?#]/)[0]
  const parent=path==='/'?'首頁':links.find(link=>link.href===path)?.title
  return parent?parent+'的指定位置':'官網頁面 · '+value
 }
 if(/^https?:\/\//i.test(value)){
  try{return '外部網站 · '+new URL(value).hostname}catch{return '已儲存的連結'}
 }
 return '已儲存的連結'
}

export function namedEditorSchema(schema,id,pageTitle){
 const key=id.startsWith('catalog-')||['news-articles','knowledge-articles','custom-cases'].includes(id)?'items':({'data-kitchenStyles':'KITCHEN_STYLES','data-kitchenSeries':'KITCHEN_SERIES_PAGES','data-storeCases':'storeCases'})[id]
 if(!key||!schema.fields?.[key]||!pageTitle)return schema
 return{...schema,fields:{...schema.fields,[key]:{...schema.fields[key],label:pageTitle}}}
}
