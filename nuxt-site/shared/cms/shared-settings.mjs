import {careAnswerSettings,productCatalogueDocument,productCareTitleLabel} from './product-catalogue.mjs'
import {sharedHeroImages} from './positions.mjs'
import {sectionHeadingLabel} from './heading-labels.mjs'
import {knowledgeRelatedBlock} from './knowledge-related.mjs'
import {builderCommonField} from './builder-common.mjs'
import {builderBrandHeadingDocument,builderBrandHeadingFields} from './builder-brands.mjs'
import {franchiseNewsDocument,franchiseNewsHeadingFields} from './franchise-news-headings.mjs'
import {franchiseFaqDocument,franchiseFaqHeadingFields} from './franchise-faq.mjs'
import {franchiseMarketingDocument,franchiseMarketingHeadingFields} from './franchise-marketing.mjs'
import {franchiseAdvantagesDocument,franchiseAdvantageHeadingFields,franchiseAdvantageNumberTextLabel,isFranchiseAdvantageHeading} from './franchise-advantages.mjs'
import {franchisePartnersDocument,franchisePartnerHeadingFields,isFranchisePartnerHeading} from './franchise-partners.mjs'
// Presentation only: preserve original values, document paths, defaults and destinations.
const sharedSettingsTitles={'home:主視覺輪播':'共用文字與按鈕','home:品牌系列':'本區塊共用設定','home:廚房產品':'本區塊共用設定','home:設計案例':'本區塊共用設定','home:全台門市據點':'本區塊共用設定','series-catalogue:型錄管理':'型錄卡片共用按鈕'}
export const newsSharedGroups={
 '文章標題上方的分類連結':{title:'文章分類標籤',anchor:'article-header-categories'},
}
export function newsSharedGroup(block,group='',path=''){
 const requested=group||block?.fields.find(f=>f.path===path)?.formGroup
 return Object.keys(newsSharedGroups).find(key=>key===requested&&block?.fields.some(f=>f.formGroup===key))
  ||Object.keys(newsSharedGroups).find(key=>block?.fields.some(f=>f.formGroup===key))
}
const places={
 [knowledgeRelatedBlock]:'文章下方延伸閱讀',
 'home:品牌系列':'首頁品牌系列卡片上方','home:廚房產品':'首頁廚電品牌卡片上方','home:設計案例':'首頁案例輪播旁','home:全台門市據點':'首頁門市地圖上方','home:主視覺輪播':'首頁主視覺輪播','news:最新文章':'文章右側的最新文章清單',
 'inspiration:頁面共用設定':'設計靈感列表與案例內頁','knowledge:頁面共用設定':'廚房知識文章內頁','series-catalogue:型錄管理':'品牌系列型錄卡片','product-catalogue:型錄管理':'廚房商品型錄卡片','product-catalogue:清潔與保養問答':'清潔與保養分類上方','service:服務流程':'服務步驟上方',
 'store-cases:頁面共用設定':'門市案例內頁','news:頁面共用設定':'優惠消息總覽的文章右側','news-latest:頁面共用設定':'最新消息文章內頁','news-activities:頁面共用設定':'優惠活動文章內頁','news-video:頁面共用設定':'媒體影音文章內頁','about:品牌歷程':'品牌歷程年份清單上方','about:專屬品牌識別':'品牌標誌清單上方','advantage:家庭情境':'家庭情境圖片上方','advantage:品牌優勢':'品牌優勢卡片上方','advantage:品牌優勢問答':'品牌優勢問答清單上方','pavilions:品牌館地址與時間':'品牌館照片下方的聯絡資訊','pavilions:參觀注意事項':'品牌館參觀注意事項上方',
 'franchise:加盟夥伴真實分享':'加盟夥伴分享影片','franchise:專業品牌實力':'加盟介紹的品牌實力圖文','franchise:品牌信賴':'加盟介紹的品牌信賴圖文','franchise:加盟資格與條件':'加盟流程下方的資格條件','franchise:總部支援':'加盟流程下方的總部支援','franchise:最新加盟資訊':'最新加盟資訊文章清單','franchise-download:型錄管理':'加盟型錄預覽與下載','franchise-download:區塊共用設定':'加盟下載頁的型錄簡介',
 'builders:智能整合':'建商智能整合圖文上方','builders:HOME IN ONE':'建商三項服務區','builders:品牌館資訊與預約':'建商品牌館資訊與預約區','builder-series:品牌系列':'建商品牌系列圖片上方','builder-catalogues:型錄管理':'建商型錄卡片','menu:左側主導覽':'桌機展開選單','footer:網站地圖與隱私權入口':'官網頁尾','visuals:共用主視覺背景':'消息、案例、知識與型錄頁首',
}
const specific={
 'view-pages-about-introduce:copy.text9':'介紹文字',
 'view-pages-about-advantage:copy.text3':'介紹文字',
 'view-pages-about-advantage:copy.benefitIntro':'介紹文字',
 'view-pages-knowledge-design-systemcabinet:copy.text3':'段落標題',
 'view-components-home-HomeProject:copy.text3':'介紹文字',
 'view-pages-service-process:copy.text6':'介紹文字',
 'view-pages-catalogues-kitchenware-catalog:copy.text3':'預覽按鈕文字',
 'view-pages-catalogues-kitchenware-catalog:copy.text4':'下載按鈕文字',
 ...Object.fromEntries(Object.entries(builderBrandHeadingFields).map(([key,f])=>[builderBrandHeadingDocument+':copy.'+key,f.label])),
 ...Object.fromEntries(Object.entries(franchiseNewsHeadingFields).map(([key,f])=>[franchiseNewsDocument+':copy.'+key,f.label])),
 ...Object.fromEntries(Object.entries(franchiseFaqHeadingFields).map(([key,f])=>[franchiseFaqDocument+':copy.'+key,f.label])),
 ...Object.fromEntries(Object.entries(franchiseMarketingHeadingFields).map(([key,f])=>[franchiseMarketingDocument+':copy.'+key,f.label])),
 [franchiseMarketingDocument+':copy.text42']:'介紹文字',
 ...Object.fromEntries(Object.entries(franchiseAdvantageHeadingFields).map(([key,f])=>[franchiseAdvantagesDocument+':copy.'+key,f.label])),
 [franchiseAdvantagesDocument+':copy.text30']:'介紹文字',
 [franchiseAdvantagesDocument+':copy.text31']:franchiseAdvantageNumberTextLabel,
 ...Object.fromEntries(Object.entries(franchisePartnerHeadingFields).map(([key,field])=>[franchisePartnersDocument+':copy.'+key,field.label])),
 [franchisePartnersDocument+':copy.field17']:'影片名稱',
 ...Object.fromEntries([['latest',[8,10,12]],['activities',[7,9,11]],['video',[7,9,11]]].flatMap(([category,indexes])=>indexes.map((index,i)=>['view-pages-news-'+category+'-slug-:copy.text'+index,['優惠活動','最新消息','媒體影音'][i]+'按鈕文字']))),
 ...Object.fromEntries(['activities','video'].flatMap(category=>[[`view-pages-news-${category}-slug-:copy.text3`,'優惠消息按鈕文字'],[`view-pages-news-${category}-slug-:copy.text5`,(category==='activities'?'優惠活動':'媒體影音')+'按鈕文字']])),
 'view-pages-news-latest-slug-:copy.text3':'優惠消息按鈕文字',
 'view-pages-news-latest-slug-:copy.text5':'最新消息按鈕文字',
 'view-pages-news-index:copy.text4':'側欄標題',
 'view-pages-gallery-slug-:copy.text2':'兩處到店預約按鈕共用的文字','view-pages-gallery-slug-:copy.text3':'案例規格標題','view-pages-gallery-slug-:copy.text4':'門市聯絡資訊標題','view-pages-gallery-slug-:copy.text5':'LINE 按鈕文字','view-pages-gallery-slug-:copy.text6':'Google Map 按鈕文字','view-pages-gallery-slug-:copy.text9':'顧客評論標題',
 'view-pages-franchising-download:copy.text5':'中文主標題（第一行）','view-pages-franchising-download:copy.text6':'中文主標題（第二行）','view-pages-franchising-download:copy.text9':'介紹文字','view-pages-franchising-download:copy.text10':'格式標籤','view-pages-franchising-download:copy.text11':'檔案格式文字','view-pages-franchising-download:copy.text12':'頁數標籤','view-pages-franchising-download:copy.text13':'總頁數文字','view-pages-franchising-download:copy.text14':'檔案大小標籤','view-pages-franchising-download:copy.text15':'檔案大小文字','view-pages-franchising-download:copy.text16':'預覽按鈕文字','view-pages-franchising-download:copy.text17':'下載按鈕文字','view-pages-franchising-download:copy.text18':'PDF 確認中顯示的提示文字','view-pages-franchising-download:copy.text19':'PDF 載入失敗顯示的標題','view-pages-franchising-download:copy.text20':'PDF 載入失敗的重試按鈕文字','view-pages-franchising-download:copy.text21':'型錄預覽圖片下方的頁碼前綴',
 'view-components-SiteFooter:copy.text1':'頁尾網站地圖展開按鈕文字','view-components-SiteFooter:copy.text3':'頁尾隱私權政策連結文字',
 'view-pages-franchising-intro:copy.text47':'加盟流程下方的資格條件標題',
}
const at=(body,path)=>String(path||'').split('.').reduce((v,k)=>v?.[k],body)
const storeCaseFieldLocations={
 'copy.text3':'案例規格',
 'copy.text4':'門市聯絡資訊',
 'copy.text5':'門市聯絡資訊 → LINE 按鈕',
 'copy.text6':'門市聯絡資訊 → Google Map 按鈕',
}
export function sharedFields(block){
 const candidates=(block?.fields||[]).filter(f=>f.schema.type!=='array'&&!(f.schema.type==='object'&&Object.values(f.schema.fields||{}).every(s=>s.type==='array'))&&!f.schema.advanced&&!f.schema.hidden&&!Object.hasOwn(f.schema,'fixed'))
 return (block?.id===knowledgeRelatedBlock||block?.fields?.some(f=>f.schema.type==='array')||/共用/.test(block?.name||''))&&!block?.secondary?candidates:[]
}
export function previewFieldRole(field){
 const label=field.schema?.sharedSetting?.sourceLabel||field.label||''
 if(field.schema?.format)return field.schema.format
 if(field.schema?.linkCaption)return'button'
 if(/英文標籤|英文小標/.test(label))return'eyebrow'
 if(/標題|品牌名稱/.test(label))return'heading'
 if(field.schema?.linkCaption||/按鈕|連結文字|返回文字/.test(label)&&!/介紹|說明|標題/.test(label))return'button'
 return'text'
}
function clarifiedLabel(field,place){
 const old=field.label||''
 if(builderCommonField(field.documentId,field.path))return builderCommonField(field.documentId,field.path).label
 if(specific[field.documentId+':'+field.path])return specific[field.documentId+':'+field.path]
 if(sectionHeadingLabel(old))return sectionHeadingLabel(old)
 if(field.schema.destination||field.schema.linkCaption)return old
 if(/^區塊/.test(old))return place+'的'+old.replace(/^區塊/,'')
 if(/^主標題前置/.test(old))return place+'的'+old
 if(/^介紹文字|^段落標題|^影片名稱|^品牌名稱|^提示標題|^提示說明|^圖文區預設說明/.test(old))return place+'的'+old
 if(/^(?:預覽|下載)按鈕文字$/.test(old))return place+'的'+old
 return old
}
export function clarifySharedBlock(page,block){
 const candidates=sharedFields(block);if(!candidates.length)return block
 const place=places[block.id]||block.name
 const fields=block.fields.map(field=>{
  if(!candidates.includes(field)||field.schema.sharedSetting)return field
  const answerSetting=field.documentId===productCatalogueDocument&&careAnswerSettings[field.path]
  const hero=page==='visuals'?sharedHeroImages[field.path]:undefined
  const common=builderCommonField(field.documentId,field.path)
  const supportButton=block.id==='franchise:總部支援'&&['copy.text46','copy.supportDestination'].includes(field.path)
  const galleryHeading=block.id==='pavilions:品牌館地址與時間'&&field.path.startsWith('copy.gallery')
  const context=galleryHeading?'品牌館切換按鈕上方的標題':answerSetting?.location||hero?.location||(field.documentId==='view-pages-news-index'&&field.path==='newsOverviewEntry'?'消息文章上方 → 總覽入口':supportButton?'總部支援 → 加盟申請按鈕':common?.location|| (field.documentId==='view-pages-gallery-slug-'&&storeCaseFieldLocations[field.path])|| (field.documentId==='view-pages-knowledge-design-slug-'&&['copy.text2','copy.field1'].includes(field.path)?'文章上方標籤':field.documentId==='view-pages-knowledge-design-slug-'&&field.path==='copy.moreDestination'?'更多廚房知識按鈕':block.id==='builders:廚房品牌介紹'?(builderBrandHeadingFields[field.path.slice(5)]?.location||'廚房品牌介紹 → 即將推出卡片上的共用文字'):block.id==='franchise:最新加盟資訊'?(franchiseNewsHeadingFields[field.path.slice(5)]?.location||'最新加盟資訊 → 文章清單下方的查看更多按鈕'):block.id==='franchise:專業品牌實力'?(isFranchiseAdvantageHeading(field.path)?'專業品牌實力 → 區塊標題':field.path==='copy.text30'?'專業品牌實力 → 標題下方介紹':'專業品牌實力 → 優勢卡片編號後綴'):block.id==='franchise:加盟夥伴真實分享'?(isFranchisePartnerHeading(field.path)?'加盟夥伴真實分享 → 區塊標題':field.path==='copy.field17'?'加盟夥伴真實分享 → 影片播放名稱':'加盟夥伴真實分享 → 共用影片'):field.formGroup&&/^(?:inspiration|knowledge|store-cases|news-latest|news-activities|news-video)$/.test(page)?newsSharedGroups[field.formGroup]?.title||field.formGroup:place))
  const system=field.documentId==='view-pages-knowledge-design-systemcabinet'||field.documentId==='data-kitchenSystemCabinet'
  const hardware=page==='product-catalogue'&&field.path==='copy.kitchenwareTitle'
  const scope=answerSetting?'清潔與保養各分類的問答共用':hero?.scope||(field.documentId==='view-pages-news-index'&&field.path==='newsOverviewEntry'?'所有優惠活動、最新消息與媒體影音文章共用':block.id===knowledgeRelatedBlock?'系統櫃專題及使用延伸文章圖文區的知識文章共用':common?.scope|| (field.documentId==='view-pages-knowledge-design-slug-'&&field.path==='copy.moreDestination'?'系統櫃專題及使用延伸文章圖文區的知識文章共用':block.id==='builders:廚房品牌介紹'?(['copy.text15','copy.text16'].includes(field.path)?'所有即將推出卡片共用':'僅廚房品牌介紹區塊使用，品牌卡片內容獨立編輯'):block.id==='franchise:最新加盟資訊'?'僅最新加盟資訊區塊使用，文章內容與原連結獨立保留':block.id==='franchise:專業品牌實力'?(field.path==='copy.text31'?'六張優勢卡片共用此編號後綴':'僅專業品牌實力區塊使用'):block.id==='franchise:加盟夥伴真實分享'?'僅加盟夥伴真實分享區塊使用，人物分享內容獨立編輯':hardware?'僅廚房配備型錄卡片使用':page==='footer'?'全站頁尾共用':page==='menu'?'全站導覽列共用':page==='visuals'?'使用此背景的所有頁面共用':system?'系統櫃專題的這個段落使用':page==='store-cases'?'所有門市案例內頁共用':page==='knowledge'?'一般廚房知識文章共用':page==='news-latest'?'最新消息文章內頁共用':page==='news-activities'?'所有優惠活動文章內頁共用':page==='news-video'?'所有媒體影音文章內頁共用':'此區塊的所有項目共用'))
  const location=page==='knowledge'&&system?'系統櫃文章 → '+context:page==='knowledge'?'廚房知識文章 → '+context:context
  const label=answerSetting?.label||(field.documentId===productCatalogueDocument&&productCareTitleLabel(field.path))||clarifiedLabel(field,context)
  const href=hero?.href||(!common&&field.documentId==='view-pages-builders-index'&&field.path==='copy.homeOneServicesImage'?'/builders#builder-dedicated-services':field.documentId==='view-pages-franchising-intro'&&field.path==='copy.text47'?'/franchising/intro#franchise-qualification-title':undefined)
  const sharedSetting={href,sourceLabel:field.label,location,scope,retainSelection:system||page==='menu'||hardware||block.id==='franchise:專業品牌實力'&&field.path==='copy.text31',role:previewFieldRole(field)}
  const locationHelp=block.id==='about:專屬品牌識別'?'':'官網位置：'+location+'。'+scope+'。'
  const help=[answerSetting?.help||field.schema.help,locationHelp].filter(Boolean).join(' ')
  return {...field,label,searchTerms:(field.searchTerms||'')+' '+field.label,schema:{...field.schema,label,help,sharedSetting}}
 })
 return {...block,fields,sharedSettingsTitle:sharedSettingsTitles[block.id]||'本區塊共用設定'}
}
export function focusedSharedSetting(block,bodies,path='',documentId=''){
 const fields=(block?.fields||[]).filter(f=>f.schema.sharedSetting)
 const field=fields.find(f=>(!documentId||f.documentId===documentId)&&(path===f.path||path.startsWith(f.path+'.')))||(!path&&/共用/.test(block?.id||'')?fields[0]:undefined)
 if(!field)return
 let schema=field.schema
 const suffix=path.slice(field.path.length+1)
 if(path&&path!==field.path)for(const key of suffix.split('.'))schema=schema?.fields?.[key]||schema?.item
 if(!schema||schema.hidden||schema.advanced||schema.imageReading)return
 const label=path&&path!==field.path?field.schema.sharedSetting.location+'的'+schema.label:field.label
 const inactive=field.documentId==='view-pages-gallery-slug-'&&path.startsWith('metaLabels.')&&!(bodies['data-storeCases']?.storeCases||[]).some(row=>row.meta?.[path.slice(11)])
 const note=inactive?'目前刊登的案例都沒有填寫這項規格，因此官網暫不顯示此列。右側顯示規格表所在位置；有案例填寫後，才會使用這個欄位名稱。':''
 return {...field.schema.sharedSetting,inactive,note,label,path:path||field.path,documentId:field.documentId,field,href:field.schema.sharedSetting.href||block.previewPage||block.href,value:at(bodies[field.documentId],path||field.path)}
}
