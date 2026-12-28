import {productDoc,copyInfo,copyValue,resolvedCopy,productFields} from './shared-copy.mjs'
import {publicContent} from './public-content.mjs'
import {previewFieldRole,clarifySharedBlock} from './shared-settings.mjs'
import {newsCategoryEntries,newsOverviewEntry} from './news-categories.mjs'
import {inspirationBreadcrumb,latestNewsBreadcrumb} from './page-breadcrumbs.mjs'
import {firstImage,rowName} from './workflow.mjs'
import {blockThumbnail,pageFieldValue,valueAt,withValue,desktopCatalogueFields,usesDesktopCatalogue} from './page-editors.mjs'
import {decoratePosition,franchiseMarqueeRows,franchiseSupportImageFallback,franchiseSupportImagePath,pagePositions,positionImage} from './positions.mjs'
import {builderHomeOneDocument,builderHomeOneImage,builderHomeOneImages} from './builder-home-one.mjs'
import {systemCabinetSectionTitle} from './system-cabinet-sections.mjs'
import {franchiseInvitationLinkLabel} from './link-settings.mjs'

const home=[
 ['主視覺輪播','首頁輪播圖片','首頁圖片、標題與連結','hero'],
 ['品牌系列','品牌系列','首頁系列卡片','cards'],
 ['設計風格','設計風格圖片','風格圖片與連結','cards'],
 ['廚房產品','廚房產品','首頁產品區塊','cards'],
 ['集團品牌標誌','集團品牌標誌','品牌標誌與連結','logos'],
 ['設計案例','設計案例','首頁案例輪播','cards'],
 ['品牌承諾','品牌承諾','品牌介紹與影片','video'],
 ['全台門市據點','全台門市據點','門市查詢入口','stores'],
]
const blockFieldLabels={
 'home:品牌承諾':{'view-components-home-HomeWhatWeDo:copy.text9':'按鈕文字','view-components-home-HomeWhatWeDo:copy.field8':'按鈕連結','site-visuals:brandVideoSrc':'影片網址'},
 'service:品牌影片':{'site-visuals:serviceVideoSrc':'影片網址'},
 'franchise:加盟資料下載入口':{'data-franchise:FRANCHISE_BROCHURE_URL':'加盟資料（PDF）'},
 'franchise-download:型錄管理':{'data-franchise:FRANCHISE_BROCHURE_URL':'加盟資料（PDF）'},
}
// Display groups only; original document paths and server write scopes stay intact.
export function workbenchBlocks(page,blocks,recentArticles){
 const result=[]
 for(const b of blocks){
  const h=page==='home'&&home.find(i=>b.id==='home:'+i[0])
  const old=page==='knowledge'&&b.name==='文章管理'?'文章列表':page.startsWith('news-')&&/管理$/.test(b.name)?'消息列表':''
  const fields=b.fields.map(f=>f.documentId==='news-articles'?{...f,schema:{...f.schema,label:({'news':'文章清單','news-latest':'文章清單','news-activities':'文章清單','news-video':'影音清單','franchise':'文章清單'})[page]||f.label,newItemLabel:({'news':'消息','news-latest':'消息','news-activities':'活動','news-video':'影片'})[page]||'文章',...(f.schema.newsOverview||page==='news-activities'?{searchLabel:'搜尋文章標題'}:page==='news-video'?{searchLabel:'搜尋影音標題'}:{})}}:f).map(f=>{const label=blockFieldLabels[b.id]?.[f.documentId+':'+f.path];return label?{...f,label,schema:{...f.schema,label}}:f})
  result.push(decoratePosition(page,{...b,...(b.id==='home:主視覺輪播'?{editorTitle:'輪播圖片'}:{}),name:h?.[1]||b.name,hint:b.hint||h?.[2]||(b.secondary&&b.name==='顯示與搜尋設定'?'官網顯示開關與搜尋結果文字':undefined)||(b.fields.some(f=>f.schema.type==='array')?'圖片、文字與順序':'標題、介紹與按鈕'),kind:b.kind||h?.[3]||(/門市|品牌館/.test(b.name)?'stores':/型錄/.test(b.name)?'catalogue':'content'),fields,aliases:[...new Set([b.id,...b.aliases||[],...(old?[page+':'+old]:[])])]}))
 }
 if(page==='franchise'){
  const invitation=result.find(block=>block.id==='franchise:加盟邀請'),source=result.find(block=>block.id==='franchise:主視覺標題')?.fields.find(f=>f.documentId==='data-franchise'&&f.path==='FRANCHISE_FORM_URL')
  if(invitation&&source&&!invitation.fields.some(f=>f.documentId===source.documentId&&f.path===source.path))invitation.fields.push({...source,aliasOf:'franchise:主視覺標題',label:franchiseInvitationLinkLabel,schema:{...source.schema,label:franchiseInvitationLinkLabel,destinationAfter:'view-pages-franchising-intro:copy.text36',help:'與主視覺申請按鈕共用同一網址；修改此處會同步變更。總部支援未另設連結時也會沿用。'}})
 }
 if(page==='franchise'){
  const invitation=result.find(block=>block.id==='franchise:加盟邀請'),order=['copy.text32','copy.invitationEnglishTitle','copy.text35','copy.text36','FRANCHISE_FORM_URL']
  if(invitation)invitation.fields.sort((a,b)=>(order.includes(a.path)?order.indexOf(a.path):99)-(order.includes(b.path)?order.indexOf(b.path):99))
 }
 if(page==='home')result.sort((a,b)=>(home.findIndex(i=>a.id==='home:'+i[0])+1||99)-(home.findIndex(i=>b.id==='home:'+i[0])+1||99))
 if(page==='news'&&recentArticles){
  const recent=result.find(block=>block.kind==='news-recent')
  const articles=result.find(block=>block.kind==='news-overview')?.fields.find(field=>field.documentId==='news-articles')
  if(recent&&articles)recent.fields.unshift({...articles,label:'側欄文章清單',schema:{...articles.schema,label:'側欄文章清單',recentArticleIds:recentArticles.map(article=>article.id)}})
 }
 return result.map(block=>clarifySharedBlock(page,block))
}
// Keep each hero action beside its own destination without moving stored values.
export function franchiseHeroGroups(block,fields=[]){
 if(block?.id!=='franchise:主視覺標題')return []
 const copy='view-pages-franchising-intro',key=f=>f.documentId+':'+f.path
 const apply=[copy+':copy.text9','data-franchise:FRANCHISE_FORM_URL'],seminar=[copy+':copy.text13',copy+':copy.field12']
 const media=[copy+':copy.field10',copy+':copy.field11'],actions=[...apply,...seminar]
 return [
  {id:'franchise-hero-copy',title:'',fields:fields.filter(f=>![...actions,...media].includes(key(f)))},
  {id:'franchise-hero-apply',title:'申請加盟按鈕文字與連結',fields:apply.flatMap(k=>fields.filter(f=>key(f)===k))},
  {id:'franchise-hero-seminar',title:'加盟說明會按鈕文字與連結',fields:seminar.flatMap(k=>fields.filter(f=>key(f)===k))},
  {id:'franchise-hero-store-image',title:'',fields:fields.filter(f=>media.includes(key(f)))},
 ].filter(group=>group.fields.length)
}
/**
 * @param {{id: string | number}[] | undefined} items
 * @param {(string | number)[]} ids
 * @returns {number[]}
 */
export function recentArticleIndexes(items,ids){
 const indexes=new Map((items||[]).map((item,index)=>[item.id,index]))
 return ids.flatMap(id=>{
  const index=indexes.get(id)
  return index===undefined?[]:[index]
 })
}
export function updateFranchiseMarqueeImage(body,path,value){
 const next=withValue(body,path,value),row=franchiseMarqueeRows.find(row=>row.image===path)
 return row&&valueAt(body,row.loop)===valueAt(body,path)?withValue(next,row.loop,value):next
}
export function franchiseSupportImage(bodies){
 return firstImage(valueAt(bodies['site-visuals'],franchiseSupportImagePath))||franchiseSupportImageFallback
}
export function updateFranchiseFaqDestination(body,value){
 const next=withValue(body,'copy.field52',value)
 return body.copy.field52===body.copy.field55?withValue(next,'copy.field55',value):next
}
export const itemKey=(value,index)=>String(value&&typeof value==='object'?(value.id??value.slug??index):index)
export function itemWebsitePath(documentId,item){
 if(!item)return ''
 if(documentId==='custom-cases'&&item.id)return `/gallery/${encodeURIComponent(item.urlSlug||item.id)}`
 if(!item.slug)return ''
 const slug=encodeURIComponent(item.slug)
 if(documentId==='news-articles'&&item.summary?.category)return `/news/${item.summary.category}/${slug}`
 if(documentId==='knowledge-articles')return `/knowledge/design/${slug}`
 if(documentId==='data-kitchenSeries')return `/home-style/${slug}`
 if(documentId==='data-storeCases')return `/gallery/${encodeURIComponent(item.urlSlug||item.slug)}`
 return ''
}
export function articleDateLabel(value){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value||''))return value||''
 const date=new Date(value+'T12:00:00Z')
 return Number.isNaN(date.getTime())?value:new Intl.DateTimeFormat('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'}).format(date).toUpperCase()
}
export function updateArticleField(article,path,value,documentId=''){
 let next=withValue(article,path,value)
 if(path==='summary.publishedAt'&&(!article.summary.displayDate||[article.summary.publishedAt,articleDateLabel(article.summary.publishedAt)].includes(article.summary.displayDate)))next=withValue(next,'summary.displayDate',articleDateLabel(value))
 // Once a guide editor clears the detail image, replacing the list image must not bring it back.
 const detailSrc=article.detail?.cover?.src
 const cleared=documentId==='knowledge-articles'&&detailSrc===''&&!!article.summary.cover
 if(path==='summary.cover'&&!cleared&&(!detailSrc||detailSrc===article.summary.cover))next=withValue(next,'detail.cover',{...article.detail?.cover,src:value,alt:article.detail?.cover?.alt||article.summary.title})
 if(path==='summary.title'&&article.detail?.cover?.alt===article.summary.title)next=withValue(next,'detail.cover.alt',value)
 return next
}
export function freshArticleValue(value,schema){
 if(schema.hidden||schema.readOnly||Object.hasOwn(schema,'fixed'))return value
 if(schema.type==='array')return []
 if(schema.fields&&value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([key,v])=>[key,schema.fields[key]?freshArticleValue(v,schema.fields[key]):v]))
 return schema.type==='string'?schema.enum?.[0]||'':value
}
export function itemCaption(value,index,schema={}){
 if(schema.editor==='system-cabinet-sections')return systemCabinetSectionTitle(value)
 if(schema.editor==='article-sections'&&value?.table)return value.heading||value.table.caption||'內文表格'
 if(typeof value!=='object')return schema.item?.format==='media'?'圖片 '+(index+1):String(value||'文字 '+(index+1))
 if(value?.year)return String(value.year)+' 年'
 if(Array.isArray(value?.value)&&Array.isArray(value?.lines))return value.value.join(' ')+' · '+value.lines[0]
 return schema.rowLabel?value?.[schema.rowLabel]||rowName(value,index):rowName(value,index)
}
export function itemThumbnail(value,schema={},metadata={}){
 const image=typeof value==='string'&&schema.item?.format==='media'?value:schema.rowImage?value?.[schema.rowImage]:firstImage(value)
 return firstImage(image)||metadata.image||''
}
export function thumbnailPlaceholder(label=''){
 const map=/門市|縣市|區域|地區|據點/.test(label),file=/PDF|型錄|檔案|下載/.test(label)
 const form=/申請表單|聯繫|預約/.test(label),faq=/問答|常見問題|評論/.test(label),nav=/選單|頁尾|版權|導覽/.test(label),table=/比較|條款/.test(label)
 const drawing=form?'<rect x="20" y="8" width="104" height="80" rx="4" fill="white" stroke="#c1b69f"/><path d="M32 21h52M32 33h80v13H32Zm0 24h80v13H32Z" fill="none" stroke="#b28b4f" stroke-width="2"/><rect x="78" y="76" width="34" height="6" rx="3" fill="#b28b4f"/>':faq?'<rect x="14" y="12" width="116" height="74" rx="4" fill="white" stroke="#c1b69f"/><path d="M24 28h72m17-5v10m-5-5h10M24 49h92M24 65h72m17-5v10m-5-5h10" stroke="#b28b4f" stroke-width="3"/><path d="M24 37h61" stroke="#ddd1bc" stroke-width="3"/>':nav?'<rect x="10" y="10" width="124" height="76" rx="4" fill="white" stroke="#c1b69f"/><path d="M10 28h124M10 68h124M24 20h19m12 0h19m13 0h19m-82 56h27m12 0h27" stroke="#b28b4f" stroke-width="3"/><path d="M24 43h35M24 53h72" stroke="#e1d7c5" stroke-width="4"/>':table?'<rect x="16" y="14" width="112" height="68" rx="3" fill="white" stroke="#c1b69f"/><path d="M16 32h112M16 48h112M16 65h112M52 14v68M90 14v68" stroke="#b28b4f" stroke-width="2"/>':map?'<path d="M8 20 48 8l48 18 40-14v68l-40 12-48-18-40 14Z" fill="#e8e3d7" stroke="#a99a81"/><path d="M48 8v66m48-48v66M8 49l40-12 48 18 40-14" fill="none" stroke="#fff" stroke-width="4"/><path d="M72 20c-12 0-20 9-20 20 0 15 20 32 20 32s20-17 20-32c0-11-8-20-20-20Z" fill="#b28b4f"/><circle cx="72" cy="40" r="7" fill="white"/>':file?'<path d="M44 8h40l20 20v60H44Z" fill="#fff" stroke="#b28b4f" stroke-width="2"/><path d="M84 8v20h20M55 43h36M55 54h29M55 65h23" fill="none" stroke="#b28b4f" stroke-width="3"/>':'<rect x="10" y="10" width="124" height="76" rx="5" fill="white" stroke="#c1b69f"/><path d="M10 26h124" stroke="#c1b69f"/><rect x="20" y="36" width="42" height="38" rx="3" fill="#e9dfcd"/><path d="m24 69 10-12 9 8 8-14 8 18" fill="none" stroke="#b28b4f" stroke-width="3"/><path d="M73 40h47M73 52h39M73 64h29" stroke="#b28b4f" stroke-width="4"/>'
 return 'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="144" height="96" viewBox="0 0 144 96"><rect width="144" height="96" fill="#f4f0e7"/>${drawing}</svg>`)
}
export function positionContent(block,bodies,selected){
 const values=block?.fields.map(f=>({f,value:pageFieldValue(bodies,f)}))||[]
 const text=values.filter(({f,value})=>typeof value==='string'&&f.schema.type==='string'&&!f.schema.format)
 return{title:selected?.caption||text.find(({f})=>/標題/.test(f.label))?.value||block?.name||'',image:selected?.image||blockThumbnail(block||{fields:[]},bodies),description:selected?.value?.description||selected?.value?.summary?.excerpt||text.find(({f})=>/介紹/.test(f.label))?.value||'',value:selected?.value,kind:block?.kind||'content'}
}
export function inspirationPosition(bodies,presentation={},selected){
 const copy=bodies['view-pages-design-inspiration-index']?.copy||{},detail=bodies['view-pages-design-inspiration-id-']?.copy||{}
 const slug=selected?.value?.id||selected?.value?.slug
 const cases=(presentation.cases||[]).filter(c=>!slug||c.slug!==slug).slice(0,selected?2:3)
 if(selected)cases.unshift({slug,title:selected.caption,image:selected.image,description:selected.value?.description,source:selected.source||'自建案例',selected:true,enabled:selected.value?.enabled!==false})
 return{copy,detail,breadcrumb:inspirationBreadcrumb(copy),cases,detailCase:presentation.detailCase||cases[0],heroImage:presentation.heroImage}
}
export function homeHeroPosition(bodies,selected){
 const hero=bodies['view-components-home-HomeHero']||{},isSlide=selected?.documentId==='view-components-home-HomeHero'&&selected.path==='slides'
 const index=isSlide?selected.index||0:0,slide=isSlide?selected.value:hero.slides?.[0]
 const styles=bodies['view-components-home-HomeStyleMarquee']
 return{slide,copy:hero.copy||{},styles:styles?.cmsSettings?.visible===false?[]:styles?.styles||[],index,pan:index%2===0?'-4%':'4%'}
}
export function newsHeroPosition(block,presentation={},focusedDocument=''){
 const category=block?.id==='news-activities:主視覺標題'?'activities':block?.id==='news-latest:主視覺標題'?'latest':block?.id==='news-video:主視覺標題'?'video':''
 if(!category)return
 const article=focusedDocument==='view-pages-news-'+category+'-slug-'
 const documentId='view-pages-news-'+category+(article?'-slug-':'-index')
 const list='/news/'+category+'#'+(category==='activities'?'activity':category)+'-page-title'
 return {...block,fields:block.fields.filter(f=>f.documentId===documentId),previewPage:article&&presentation.detailPath?presentation.detailPath+'#article-breadcrumb':list}
}
export function newsBreadcrumbPosition(block,bodies,presentation={}){
 const latest=block?.id?.startsWith('news-latest:')
 const category=block?.id?.split(':')[0]?.replace('news-','')
 const copy=bodies['view-pages-news-'+category+'-slug-']?.copy||{}
 const shared=newsCategoryEntries(bodies['view-pages-news-index']||{newsCategories:presentation.newsCategories})
 const active=shared.find(entry=>entry.id===category)
 const overview=newsOverviewEntry(bodies['view-pages-news-index']||{newsOverviewEntry:presentation.newsOverviewEntry})
 return{
  title:copy.text1||'',
  trail:latest?latestNewsBreadcrumb(bodies['view-pages-news-latest-index']?.copy):null,
  categories:[{value:overview.label,path:'newsOverviewEntry.label',destination:'newsOverviewEntry.to'},{value:active?.label??copy.text5,path:'newsCategories.'+active?.index+'.label',destination:'newsCategories.'+active?.index+'.to'}],

  image:presentation.detailHeroImage,
  article:presentation.detailSample,
 }
}

export function pagePositionContent(block,bodies,presentation={},selected,focusedPath=''){
 const page=block?.id?.split(':')[0],definition=pagePositions[page],base=positionContent(block,bodies,selected)
 const fields=(block?.fields||[]).filter(f=>block?.id!=='menu:左側主導覽'||!desktopCatalogueFields.includes(f.path)||usesDesktopCatalogue(selected?.value)).map(f=>{
  const spec=f.documentId===productDoc&&copyInfo(f.documentId,f.path)
  const value=spec ? copyValue(bodies[productDoc],spec,bodies[productDoc]?.PRODUCT_BRANDS?.[spec.row]) : pageFieldValue(bodies,f)
  return {...f,value:block?.kind==='franchise-support'&&f.path==='copy.supportDestination'?value||bodies['data-franchise']?.FRANCHISE_FORM_URL:value}
 })
 const texts=fields.filter(f=>typeof f.value==='string'&&!f.schema.format&&!f.schema.enum&&!f.schema.advanced).map(f=>({path:f.path,label:f.label,value:f.value,...(f.schema.sharedSetting||f.schema.linkCaption?{role:previewFieldRole(f)}:{})}))
 const knowledgeFocusedArray=page==='knowledge'?fields.find(f=>f.documentId!=='knowledge-articles'&&f.schema.type==='array'&&focusedPath?.startsWith(f.path+'.')):undefined
 const knowledgeArray=knowledgeFocusedArray||(page==='knowledge'?fields.find(f=>f.documentId==='data-kitchenSystemCabinet'&&f.schema.type==='array'):undefined)
 const categoryList=({'news-activities:優惠活動列表':'activities','news-latest:最新消息列表':'latest','news-video:媒體影音列表':'video'})[block?.id]
 const categoryItems=categoryList?publicContent('data-news',bodies['news-articles']||{items:[]}).newsArticles.filter(article=>article.category===categoryList).slice(0,3).map(article=>({title:article.title,image:article.cover,value:article})):null
 const arrays=(knowledgeArray?[knowledgeArray]:fields).filter(f=>f.schema.type==='array'&&!f.schema.newsOverview).flatMap(f=>(f.value||[]).map((v,i)=>({v,i})).filter(({v})=>!f.schema.rowFilter||valueAt(v,f.schema.rowFilter.path)===f.schema.rowFilter.value).filter(({i},index)=>knowledgeFocusedArray?i===Number(focusedPath.slice(f.path.length+1).split('.')[0]):index<3).map(({v,i},index)=>({title:itemCaption(v,knowledgeArray?i:index,f.schema),image:itemThumbnail(v,f.schema,presentation.rows?.[f.documentId]?.[v?.id]),value:v})))
 const recentField=fields.find(f=>f.schema.recentArticleIds)
 const recentItems=recentField?recentArticleIndexes(recentField.value,recentField.schema.recentArticleIds).map(index=>{
  const {id,summary,enabled}=recentField.value[index]
  return {id,title:summary.title,image:summary.cover,date:summary.displayDate||summary.publishedAt,enabled}
 }):presentation.recentArticles||[]
 const franchiseField=fields.find(f=>f.schema.rowIds)
 const franchiseItems=franchiseField?recentArticleIndexes(franchiseField.value,franchiseField.schema.rowIds).flatMap(index=>{
  const article=franchiseField.value[index]
  return article.enabled?[{id:article.id,title:article.summary.title,image:article.summary.cover}]:[]
 }):[]
 const sample=block?.anchor==='news-list-title'?presentation.samples||[]:[]
 const catalogue=block?.kind==='catalogue'&&page?.startsWith('products-')?resolvedCopy(productFields,bodies[productDoc],bodies[productDoc]?.PRODUCT_BRANDS?.[page.slice(9)]):null
 const fixedAction=catalogue?.catalogueButton||block?.fixedAction
 const referenceItems=catalogue?presentation.catalogueCovers:fixedAction==='更多廚房知識'?presentation.relatedArticles:sample
 const items=categoryItems|| (block?.kind==='franchise-news'?franchiseItems:block?.kind==='news-recent'?recentItems:knowledgeArray?arrays:selected?[{title:selected.caption,image:selected.image||'',value:selected.value}]:arrays.length?arrays:referenceItems||[])
 const video=fields.find(f=>f.schema.format==='youtube')?.value
 const videoImage=typeof video==='string'&&/^[\w-]{11}$/.test(video)?'https://i.ytimg.com/vi/'+video+'/hqdefault.jpg':''
 const focusedImage=firstImage(fields.find(f=>f.path===focusedPath&&f.schema.format==='media')?.value)
 const blockImage=firstImage(positionImage(block?.image,bodies))||presentation.blockImages?.[block?.id]||''
 const serviceVideo=block?.anchor==='service-brand-video'||block?.id==='visuals:服務介紹影片'
 const serviceCover=serviceVideo?bodies['site-visuals']?.serviceVideoCover||presentation.serviceVideoCover:''
 const mappedImage=block?.kind==='builders-home-one'?builderHomeOneImage(bodies[builderHomeOneDocument]?.copy,builderHomeOneImages[0]).src
  :block?.kind==='franchise-support'?franchiseSupportImage(bodies):blockImage||serviceCover
 const image=block?.kind==='franchise-news'?franchiseItems[0]?.image||mappedImage:block?.kind==='news-recent'?recentItems[0]?.image||mappedImage:selected?selected.image||mappedImage:focusedImage||arrays.find(i=>i.image)?.image||base.image||mappedImage||videoImage||''
 const media=fields.filter(f=>f.schema.format==='media').map(f=>({path:f.path,label:f.label,image:firstImage(f.value)})).filter(f=>f.image)
 const heading=texts.filter(f=>f.role?['heading','eyebrow'].includes(f.role):/標題|小標|品牌名稱|區塊(?:英|中)文標籤/.test(f.label)),buttons=texts.filter(f=>f.role?f.role==='button':/按鈕|連結文字/.test(f.label)&&!/介紹|說明/.test(f.label))
 const detail=fields.some(f=>/-slug-$/.test(f.documentId))||/系統櫃/.test(block?.name)
 const contextImage=(detail?presentation.detailHeroImage:'')||firstImage(positionImage(definition?.hero,bodies))||presentation.heroImage||''
 const auxiliary=fields.filter(f=>typeof f.value==='string'&&f.schema.readingGroup).map(f=>({path:f.path,label:f.label,value:f.value}))
 const displaySettings=fields.filter(f=>['cmsSettings','seo'].includes(f.path)).map(f=>({documentId:f.documentId,path:f.path,label:f.label,value:f.value||{}}))
 const destinations=fields.filter(f=>typeof f.value==='string'&&f.schema.format==='url'&&(f.schema.destination||f.schema.sharedCopy))
 const destination=destinations.find(f=>f.path===focusedPath)||destinations[0]
 const item=selected?.value,paragraphs=item?.intro?.paragraphs||item?.paragraphs||item?.description||item?.summary?.excerpt||item?.detail||item?.quote||item?.summary||''
 const paragraphsList=Array.isArray(paragraphs)?paragraphs.filter(p=>typeof p==='string'):typeof paragraphs==='string'?[paragraphs]:[]
 const questions=items.flatMap(i=>i.value?.items||i.value?.questions||i.value?.question&&[i.value]||[]).slice(0,3)
 const details=fields.filter(f=>f.schema.fields&&!['cmsSettings','seo'].includes(f.path)).flatMap(f=>Object.entries(f.schema.fields).filter(([,s])=>!s.hidden&&!s.format&&!s.imageReading&&s.type==='string').map(([key,s])=>({label:s.label||f.label,value:f.value?.[key]}))).filter(f=>typeof f.value==='string'&&f.value)
 return{...base,image,mappedImage,fixedAction,catalogue,catalogueTitle:catalogue?.catalogueTitle,destination,auxiliary,displaySettings,texts,items,media,heading,paragraphs:paragraphsList,questions,details,contextImage,thumbnail:image||contextImage,heroImage:contextImage,sections:definition?.sections||[],buttons,text:texts.filter(f=>!buttons.includes(f)),bodyText:knowledgeArray&&(!focusedPath||knowledgeFocusedArray)?[]:texts.filter(f=>!heading.includes(f)&&!buttons.includes(f)),description:base.description||paragraphsList.join(' '),kind:block?.kind||'text'}
}
