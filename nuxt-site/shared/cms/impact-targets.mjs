import {pavilionImpact,pavilionDoc} from './pavilion-sharing.mjs'
import {copyScope} from './shared-copy.mjs'
import {knowledgeRelatedDocument,knowledgeRelatedHref,isKnowledgeRelatedField} from './knowledge-related.mjs'
import {knowledgeListDocument,isKnowledgeListHeading,isKnowledgeListSelection} from './knowledge-list-heading.mjs'
import {builderCommonField} from './builder-common.mjs'
import {builderBrandHeadingDocument,isBuilderBrandHeading,builderBrandHeadingAnchor} from './builder-brands.mjs'
import {franchiseNewsDocument,isFranchiseNewsHeading,franchiseNewsAnchor} from './franchise-news-headings.mjs'
import {franchiseFaqDocument,isFranchiseFaqHeading,franchiseFaqAnchor} from './franchise-faq.mjs'
import {franchiseInvitationImagePath} from './positions.mjs'
import {franchiseSupportAnchor} from './franchise-support.mjs'
import {franchiseMarketingDocument,isFranchiseMarketingHeading,franchiseMarketingAnchor} from './franchise-marketing.mjs'
import {franchiseInvitationDocument,franchiseInvitationAnchor} from './franchise-invitation.mjs'
import {franchiseAdvantagesDocument,isFranchiseAdvantageHeading,franchiseAdvantageAnchor} from './franchise-advantages.mjs'
import {franchisePartnersDocument,isFranchisePartnerHeading,franchisePartnerAnchor} from './franchise-partners.mjs'
import { resourceGuide } from './presentation.mjs'
import { HOME_HERO_ID, heroSeriesTitle } from './hero-media.mjs'
import { franchiseNewsIds } from './public-content.mjs'
import { builderStrengthsDocument, isBuilderStrengthsCopy } from './builder-strengths.mjs'
import { builderHomeOneDocument, builderHomeOneField, builderHomeOneImages } from './builder-home-one.mjs'
import { builderAppointmentDocument, isBuilderAppointmentCopy } from './builder-appointment.mjs'
import { builderCatalogueDocument, builderCatalogueNoticeAnchor, isBuilderCatalogueNotice } from './builder-catalogue.mjs'
import { productCatalogueDocument, productCatalogueFields, seriesCatalogueDocument } from './product-catalogue.mjs'

const target = (label, href) => ({ label, href })
const homePromise = target('首頁 → 品牌承諾', '/#brand-promise')
const serviceHeadingPaths=['copy.englishLabel','copy.text2','copy.englishTitle','copy.text6']
const serviceVideo = target('服務流程 → 品牌影片', '/service-process')
const pavilion = target('集團品牌館 → 主視覺', '/about/exhibition')
const franchise = target('加盟介紹', '/franchising/intro')
const builders = target('建商專區首頁', '/builders')
const visuals = {
 brandVideoSrc: [homePromise],
 serviceVideoSrc: [serviceVideo],
 serviceVideoCover: [serviceVideo],
 pavilionVideoId: [pavilion],
 franchiseVideoId: [target('加盟介紹 → 加盟夥伴影片', '/franchising/intro#franchise-story-title')],
 brandVideoId: [],
 'images.asset_10b5a86c': [homePromise],
 'images.asset_7692def0': [
  target('優惠消息 → 總覽背景', '/news'),
  ...['latest','activities','video'].map((category,i)=>target(['最新消息','優惠活動','媒體影音'][i]+' → 列表背景','/news/'+category)),
  ...['activities','video'].map((category,i)=>target(['優惠活動','媒體影音'][i]+' → 文章背景',resourceGuide('view-pages-news-'+category+'-slug-').href)),
  target('設計靈感 → 列表及案例背景','/design-inspiration'),target('案例門市 → 列表及案例背景','/gallery'),
  target('廚房裝修指南 → 列表及系統櫃專題背景','/knowledge'),
  target('品牌系列型錄 → 頁首背景','/catalogues/kitchenware-catalog'),target('廚房商品型錄 → 頁首背景','/catalogues/catalog'),
  target('建商專區 → 型錄背景','/builders/catalogues'),
  ...['sakura','svago','teka'].map(key=>target(key.toUpperCase()+' → 品牌、列表及商品內頁背景','/products/'+key)),
 ],
 'images.asset_7a7fece6': [franchise, builders],
 'images.asset_39582b0b': [franchise, builders],
 'images.asset_18ed1982': [],
 'images.asset_52e702e4': [franchise],
 'images.asset_d0922f9d': [franchise, builders],
 'images.asset_82b9dd3e': [franchise, target('加盟申請', '/franchising/form'), target('加盟資料下載', '/franchising/download')],
 'images.asset_38bb39f2': [franchise],
 [franchiseInvitationImagePath]: [target('加盟介紹 → 加盟邀請橫幅背景', '/franchising/intro#franchise-conversion-title')],
 'images.asset_1795db00': [target('加盟介紹 → 總部支援背景','/franchising/intro#franchise-support')],
 'images.asset_98d304fd': [target('一般廚房知識文章 → 頁首背景', '/knowledge/design/kitchen-outlet-planning')],
 'images.asset_44761f00': [
  target('服務流程 → 頁首背景', '/service-process#service-page-title'),
  target('關於我們 → 頁首背景', '/about/introduce#about-us-page-title'),
  target('最新消息內頁 → 頁首背景', resourceGuide('view-pages-news-latest-slug-').href.split('#')[0]+'#article-breadcrumb'),
 ],
 'images.asset_9b0c0f62': [target('所有官網頁面 → 頁尾背景', '/#footer-navigation')],
 'images.asset_73c853de': [target('首頁 → 廚房產品背景', '/#services-heading')],
 'images.asset_809f4bbe': [target('品牌優勢 → 桌機頁首背景', '/about/advantage#brand-h8-title')],
 'images.asset_daa09d8d': [target('集團品牌館 → 影片播放卡片封面', '/about/exhibition#pavilion-hero-title')],
}

export function fieldImpacts({ documentId, path = '', category, slug, rowId, blockHref }, context = {}, previous, next) {
 const pavilion=documentId===pavilionDoc&&pavilionImpact(path,next)
 if(pavilion)return pavilion.targets
 const copy=copyScope(documentId,path,next||context[documentId],context.productExamples,context.productLevels)
 if(copy)return copy.targets
 if(documentId==='view-pages-knowledge-design-systemcabinet'&&path.startsWith('articleSections'))return[target('系統櫃文章 → 文章內容與順序','/knowledge/design/systemcabinet#system-cabinet-title')]
 if(documentId===knowledgeRelatedDocument&&isKnowledgeRelatedField(path)&&path!=='copy.moreDestination')return[target('知識文章 → 文章下方延伸閱讀',knowledgeRelatedHref)]
 if(documentId===knowledgeListDocument&&(isKnowledgeListHeading(path)||isKnowledgeListSelection(path)))return[target('廚房裝修指南列表 → 文章清單上方','/knowledge#kitchen-guide-heading')]
 if(documentId==='view-pages-service-process'&&serviceHeadingPaths.includes(path))return[target('服務流程 → 介紹標題與英文標籤','/service-process#service-intro-title')]
 const builderField=builderCommonField(documentId,path)
 if(documentId==='view-pages-builders-sakura-kitchen'&&context.brandRoute){
  const anchor=builderField?.anchor||(path.startsWith('series')?'sakura-kitchen-series-title':blockHref?.split('#')[1])
  return [target('廚房品牌 → '+(context.brandTitle||'品牌內頁'),context.brandRoute+(anchor?'#'+anchor:''))]
 }
 if(builderField)return[target('建商專區 → '+builderField.block,(documentId==='view-pages-builders-index'?'/builders':documentId==='view-pages-builders-sakura-kitchen'?'/builders/sakura-kitchen':'/builders/catalogues')+'#'+builderField.anchor)]
 const targets = resourceGuide(documentId)?.impacts || []
 const [key, index, property] = path.split('.')
 if(documentId==='view-pages-news-index'&&key==='newsOverviewEntry')return ['activities','latest','video'].map((category,i)=>target(['優惠活動','最新消息','媒體影音'][i]+'文章 → 總覽入口',resourceGuide('view-pages-news-'+category+'-slug-').href+'#article-header-categories'))
 if(documentId==='view-pages-news-index'&&key==='newsCategories')return[
  target('優惠消息總覽 → 消息分類標籤','/news#news-tags-title'),
  ...['activities','latest','video'].flatMap((category,i)=>{
   const name=['優惠活動','最新消息','媒體影音'][i],detail=resourceGuide('view-pages-news-'+category+'-slug-').href
   return[target(name+'列表 → 消息分類標籤','/news/'+category+'#news-category-nav'),target(name+'文章 → 上方對應分類',detail+'#article-header-categories'),target(name+'文章 → 底部分類導覽',detail+'#article-categories')]
  }),
 ]
 if(documentId==='view-pages-news-index'&&path==='copy.text3')return[target('優惠消息總覽 → 總覽側欄標題','/news#news-tags-title')]
 if(documentId===franchiseNewsDocument&&(isFranchiseNewsHeading(path)||['copy.field62','copy.text63'].includes(path)))return[target('加盟介紹 → 最新加盟資訊','/franchising/intro#'+franchiseNewsAnchor(path))]
 if(documentId===franchiseFaqDocument&&['copy.field52','copy.field53','copy.field54','copy.field55','copy.text56','copy.text57'].includes(path))return[target('加盟介紹 → 加盟資料卡片','/franchising/intro#'+franchiseFaqAnchor(path))]
 if(documentId===franchiseFaqDocument&&isFranchiseFaqHeading(path))return[target('加盟介紹 → 了解加盟資訊','/franchising/intro#'+franchiseFaqAnchor(path))]
 if(documentId===franchiseMarketingDocument&&(isFranchiseMarketingHeading(path)||path==='copy.text42'))return[target('加盟介紹 → 品牌信賴','/franchising/intro#'+franchiseMarketingAnchor(path))]
 if(documentId===franchiseInvitationDocument&&['copy.invitationEnglishTitle','copy.text32','copy.text35','copy.text36'].includes(path))return[target('加盟介紹 → 加盟邀請','/franchising/intro#'+franchiseInvitationAnchor(path))]
 if(documentId===franchiseAdvantagesDocument&&(isFranchiseAdvantageHeading(path)||['copy.text30','copy.text31'].includes(path)))return[target('加盟介紹 → 專業品牌實力','/franchising/intro#'+franchiseAdvantageAnchor(path))]
 if(documentId==='data-franchise'&&key==='franchiseAdvantages')return[target('加盟介紹 → 優勢卡片','/franchising/intro#'+franchiseAdvantageAnchor(path,rowId?{value:{id:rowId}}:undefined))]
 if (documentId === HOME_HERO_ID && (!path || /^slides(?:\.\d+(?:\.(?:title|route))?)?$/.test(path))) {
  const pages = context.heroTitlePages
  if (previous && next && pages) {
   return [...targets, ...pages.filter(page=>
    (heroSeriesTitle(previous.slides,page.href)||page.fallbackTitle)!==(heroSeriesTitle(next.slides,page.href)||page.fallbackTitle),
   ).map(page=>target(page.title+' → 主視覺預設標題',page.href))]
  }
  if (!pages || pages.length) return [...targets,target('對應品牌系列內頁 → 主視覺預設標題（適用於沒有專屬標題的圖片）',pages?.[0]?.href||'/home-style/aikitchen')]
 }
 if (documentId === 'site-visuals') {
  if (!path) return Object.values(visuals).flat()
  return visuals[path] ?? targets
 }
 if (documentId === 'data-kitchenStyles' && path.startsWith('KITCHEN_STYLES.')) {
  if (property === 'desc') return targets.slice(0,1)
  if (property === 'image') return [targets[0],targets[2]]
  if (property === 'en' || property === 'available') return targets.slice(0,3)
 }
 if (documentId === 'data-kitchenSeries' && key === 'KITCHEN_SERIES_PAGES' && slug)
  return [target('品牌系列 → '+slug,'/home-style/'+encodeURIComponent(slug))]
 if (documentId === 'data-brandPavilions' && key === 'pavilionNotice') return targets.slice(0,1)
 if(documentId===builderBrandHeadingDocument&&isBuilderBrandHeading(path))return[target('建商專區首頁 → 廚房品牌介紹','/builders#'+builderBrandHeadingAnchor(path))]
 if(documentId==='view-pages-builders-index'&&path==='copy.text5'||documentId==='data-builders'&&path==='BUILDER_APPOINTMENT_HASH')return[target('建商專區首頁 → 主視覺預約按鈕','/builders#builders-hero-booking')]
 if(documentId==='data-builders'&&path.startsWith('builderBrandCards'))return[target('建商專區首頁 → 品牌清單','/builders#'+(rowId?'builders-brand-'+encodeURIComponent(rowId):'builders-brand-list'))]
 if (documentId === 'data-builders') {
  const projects=target('建商專區首頁 → 廚房品牌介紹圖文','/builders#builders-team-title')
  if (!path) return [projects,...targets]
  if (key === 'builderPartners') return []
  return key === 'BUILDER_APPOINTMENT_HASH' ? targets : [projects]
 }
 if (documentId === builderStrengthsDocument && (key === 'strengths' || isBuilderStrengthsCopy(path)))
  return [target('建商專區首頁 → 智能整合', '/builders#builders-capability-title')]
 if (documentId === builderAppointmentDocument && isBuilderAppointmentCopy(path))
  return [target('建商專區首頁 → 品牌館資訊與預約', '/builders#appointment')]
 if (documentId === builderHomeOneDocument) {
  const image = builderHomeOneField(path)
  if (image) return [target('建商專區首頁 → '+image.image.label, '/builders#'+image.image.anchor)]
  if (key === 'services') return [target('建商專區首頁 → HOME IN ONE 的服務說明', '/builders#'+builderHomeOneImages[1].anchor)]
  if (['copy.text24','copy.field28','copy.field29'].includes(path))
   return [target('建商專區首頁 → SAKURA iCare', '/builders#builders-icare')]
 }
 if (documentId === 'data-franchise' && path) {
  if(key==='FRANCHISE_FORM_URL')return[target('加盟介紹 → 主視覺申請按鈕','/franchising/intro#franchise-hero-apply'),target('加盟介紹 → 加盟邀請按鈕','/franchising/intro#franchise-invitation-action'),...context.supportDestination?[]:[target('加盟介紹 → 總部支援按鈕（未另設連結時）','/franchising/intro#franchise-support')]]
  if (key === 'franchiseSupportHighlights') return [target('加盟介紹 → 總部支援','/franchising/intro#'+franchiseSupportAnchor(path))]
  if (key === 'franchiseFaqItems') return [target('加盟介紹 → 了解加盟資訊','/franchising/intro#'+franchiseFaqAnchor(path))]
  if (key === 'franchiseMarketingStories') return [target('加盟介紹 → 品牌信賴','/franchising/intro#'+franchiseMarketingAnchor(path))]
  if (key === 'franchiseProcessSteps') return []
  if (key === 'FRANCHISE_BROCHURE_URL') return targets.slice(2)
  if (key === 'FRANCHISE_OFFICIAL_FORM_URL') return [target('加盟申請 → 送出失敗時的備用表單', '/franchising/form')]
  return targets.slice(0,1)
 }
 if(documentId===franchisePartnersDocument&&path==='copy.partnersChineseTitle')return[target('加盟介紹 → 加盟夥伴真實分享','/franchising/intro#'+franchisePartnerAnchor(path)),target('加盟介紹 → 影片無障礙名稱','/franchising/intro#franchise-partners-video')]
 if(documentId===franchisePartnersDocument&&isFranchisePartnerHeading(path))return[target('加盟介紹 → 加盟夥伴真實分享','/franchising/intro#'+franchisePartnerAnchor(path))]
 if(documentId==='site-visuals'&&path==='franchiseVideoId')return[target('加盟介紹 → 加盟夥伴共用影片','/franchising/intro#franchise-partners-video')]
 if (documentId === 'view-pages-franchising-intro' && ['copy.text46','copy.supportDestination'].includes(path))
  return [target('加盟介紹 → 總部支援的加盟申請按鈕','/franchising/intro#franchise-support-action')]
 if (documentId === 'view-pages-franchising-intro' && /^copy\.(field5[2-5]|text5[67])$/.test(path))
  return [target('加盟介紹 → 加盟資料下載卡片','/franchising/intro#franchise-faq-title')]
 if (documentId === 'view-pages-franchising-intro' && /^copy\.field(?:18|19|20|21|22|23|24|25)$/.test(path))
  return [target('加盟介紹 → 加盟介紹輪播圖','/franchising/intro#franchise-intro-marquee')]
 if (documentId === 'data-productCatalogues' && path) {
  if (key === 'PRODUCT_CARE_CATEGORIES') return [target('廚房商品型錄 → 清潔與保養問答', '/catalogues/catalog#product-care-title')]
  const catalogue = target('廚房商品型錄 → 型錄卡片', '/catalogues/catalog#product-catalogue-list')
  if (key === 'PRODUCT_CATALOGUES' && rowId && (
   !['sakura-kitchen-2026','kitchenware-2026'].includes(rowId) ||
   !['title','cover',undefined].includes(property) ||
   rowId==='kitchenware-2026'&&property==='title'
  )) return [catalogue]
  return [catalogue,target('三品牌商品列表與內頁 → 推薦型錄卡片', '/products/sakura/all#near-suction-catalogue-title')]
 }
 if (documentId === 'data-productBrands' && path && key === 'PRODUCT_BRANDS' && index) {
  const root='/products/'+index, brand=index.toUpperCase()
  const products=target(brand+' → 商品列表與內頁',root+'/all')
  if(property==='catalogueDestination')return [target(brand+' → 商品列表與內頁的型錄按鈕及卡片',root+'/all#near-suction-catalogue-title')]
  if(property==='image')return [target(brand+' → 品牌首頁',root)]
  return [target(brand+' → 品牌首頁',root),products]
 }
 if (documentId === 'news-articles' && category) {
  const list='/news/'+category, detail=slug&&target('文章內頁',list+'/'+encodeURIComponent(slug))
  if (property==='detail' && detail) return [detail]
  return targets.filter(i=>i.href==='/news'||i.href===list||i.href.startsWith('/franchising/')&&(!rowId||franchiseNewsIds.includes(rowId)))
 }
 if (documentId === 'knowledge-articles' && property === 'detail' && slug)
  return [target('廚房知識文章內頁','/knowledge/design/'+encodeURIComponent(slug))]
 if (documentId === 'data-storeCases') {
  if (key === 'regionCities' || property==='region' || property==='address') return targets.slice(0,1)
  if (/^storeCases\.\d+\.contact\.reservationUrl$/.test(path)) return []
  if (path.endsWith('.contact.lineUrl')) return targets.slice(1,2)
  if (property==='reviews' || property==='contact'||property==='meta'&&!/\.meta(?:\.(?:form|style))?$/.test(path))
   return slug?[target('該門市案例內頁','/gallery/'+encodeURIComponent(slug))]:targets.slice(1,2)
  if (['city','storeName'].includes(property)) return targets.slice(0,2)
  if (['title','article','images','meta'].includes(property)) return targets.slice(1)
  if (['reservationUrl','designer'].includes(property)) return targets.slice(1,2)
 }
 if (documentId === 'view-pages-knowledge-index' && path.startsWith('copy.breadcrumb'))
  return [target('廚房裝修指南列表 → 位置導覽','/knowledge#knowledge-breadcrumb'),target('廚房裝修指南所有文章 → 位置導覽','/knowledge/design/systemcabinet#knowledge-breadcrumb')]
 if(documentId==='view-pages-gallery-slug-'&&(path==='copy.heroTitle'||path.startsWith('copy.breadcrumb')))return[target('所有門市案例內頁 → 頁首標題與位置導覽',(context.caseDetailRoute||'/gallery/case10')+(path==='copy.heroTitle'?'#store-case-hero':'#store-case-breadcrumb'))]
 if(documentId==='view-pages-news-index'&&path.startsWith('copy.breadcrumb'))return[target('優惠消息總覽 → 位置導覽','/news#news-breadcrumb')]
 if(documentId==='view-pages-news-activities-index'&&path.startsWith('copy.breadcrumb'))return[target('優惠活動列表 → 位置導覽','/news/activities#activity-breadcrumb')]
 if(documentId==='view-pages-news-video-index'&&path.startsWith('copy.breadcrumb'))return[target('媒體影音列表 → 位置導覽','/news/video#video-breadcrumb')]
 if(documentId==='view-pages-gallery-index'&&path.startsWith('copy.breadcrumb'))return[target('案例門市列表 → 位置導覽','/gallery#gallery-breadcrumb')]
 if(documentId==='view-pages-about-introduce'){
  if(path.startsWith('copy.breadcrumb'))return[target('關於我們 → 位置導覽','/about/introduce#about-breadcrumb')]
  if(path==='copy.heroTitle')return[target('關於我們 → 主視覺標題','/about/introduce#about-us-page-title')]
  if(path.startsWith('copy.history'))return[target('關於我們 → 品牌歷程標題','/about/introduce#about-services-title')]
  if(path.startsWith('copy.identity')||path==='copy.text9')return[target('關於我們 → 專屬品牌識別','/about/introduce#about-identity-title')]
 }
 if(documentId==='view-pages-about-exhibition'&&path.startsWith('copy.gallery'))return[target('集團品牌館 → 館別清單上方標題','/about/exhibition#pavilion-gallery-title')]
 if(documentId==='view-pages-service-process'&&path.startsWith('copy.breadcrumb'))return[target('服務流程 → 主視覺標題下方的位置導覽','/service-process#service-breadcrumb')]
 if(documentId==='view-pages-privacy'&&(/^(sections|numbers)(?:\.|$)/.test(path)||path==='copy.field1'||/^copy\.text[234]$/.test(path)||path.startsWith('copy.breadcrumb')))return[target(path==='copy.field1'?'隱私權政策 → 主視覺':path.startsWith('copy.breadcrumb')?'隱私權政策 → 麵包屑':'隱私權政策 → 隱私權條款','/privacy'+(path==='copy.field1'?'#privacy-hero':path.startsWith('copy.breadcrumb')?'#privacy-breadcrumb':/^copy\.text[34]$/.test(path)?'#privacy-revision':'#privacy-terms'))]
 if (documentId === seriesCatalogueDocument && path.startsWith('copy.breadcrumb'))
  return [target('品牌系列型錄 → 位置導覽','/catalogues/kitchenware-catalog#series-catalogue-breadcrumb')]
 if (documentId === 'data-catalogues' && key === 'KITCHEN_CATALOGUES' || documentId === seriesCatalogueDocument && /^copy\.text[2-4]$/.test(path))
  return [target('品牌系列型錄 → 型錄卡片','/catalogues/kitchenware-catalog#brand-series-catalogues')]
 if (documentId === productCatalogueDocument && path.startsWith('copy.')){
  if(path.startsWith('copy.breadcrumb'))return [target('廚房商品型錄 → 麵包屑','/catalogues/catalog#product-catalogue-breadcrumb')]
  if(path==='copy.kitchenwareTitle'||/^copy\.text[2-4]$/.test(path))return [target('廚房商品型錄 → 型錄卡片','/catalogues/catalog#product-catalogue-list')]
  if(['copy.text9','copy.text10'].includes(path)||Object.hasOwn(productCatalogueFields,path.slice(5)))return [target('廚房商品型錄 → 清潔與保養問答','/catalogues/catalog#product-care-title')]
 }
 if (documentId === builderCatalogueDocument && path.startsWith('copy.breadcrumb'))
  return [target('建商專區型錄 → 麵包屑','/builders/catalogues#builder-catalogue-breadcrumb')]
 if (documentId === builderCatalogueDocument && isBuilderCatalogueNotice(path))
  return [target('建商專區型錄 → 型錄下方說明','/builders/catalogues#'+builderCatalogueNoticeAnchor)]
 if (documentId === builderCatalogueDocument && (key==='catalogues'||['copy.text2','copy.text3'].includes(path)))
  return [target('建商專區型錄 → 型錄封面、預覽與下載','/builders/catalogues#builder-catalogue-list')]
 if (documentId === 'view-pages-news-latest-index' && path.startsWith('copy.breadcrumb'))
  return [target('最新消息列表 → 麵包屑','/news/latest#latest-breadcrumb'),target('最新消息內頁 → 麵包屑',context.newsDetailRoute?context.newsDetailRoute+'#article-breadcrumb':'/news/latest')]
 if (documentId === 'view-pages-news-latest-slug-' && key==='copy') {
  const [label,anchor]=index==='text1'?['文章頁首','#article-breadcrumb']:/^(field2|text3|field4|text5)$/.test(index)?['文章標題上方的分類連結','#article-header-categories']:index==='text6'?['加盟說明會的報名圖片','#article-registration']:['文章底部的分類選單','#article-categories']
  return [target('最新消息 → '+label,index==='text6'?'/news/latest/2026-franchise-seminar'+anchor:context.newsDetailRoute?context.newsDetailRoute+anchor:'/news/latest')]
 }
 if (/^view-pages-news-(activities|video)-slug-$/.test(documentId) && key==='copy') {
  const category=documentId.includes('activities')?'activities':'video',name=category==='activities'?'優惠活動':'媒體影音'
  const [label,anchor]=index==='text1'?['文章頁首','article-breadcrumb']:/^(field2|text3|field4|text5)$/.test(index)?['文章分類標籤','article-header-categories']:['底部分類導覽','article-categories']
  return [target(name+' → '+label,context.newsDetailRoute?context.newsDetailRoute+'#'+anchor:'/news/'+category)]
 }
 if (documentId === 'view-pages-knowledge-design-slug-' && key === 'copy' && index === 'moreDestination')
  return [target('系統櫃與指定知識文章 → 延伸文章按鈕','/knowledge/design/systemcabinet#knowledge-related-heading')]
 if (documentId === 'view-pages-design-inspiration-index' && ['cmsSettings','seo'].includes(key)) return targets
 if (documentId === 'view-pages-design-inspiration-index' && path.startsWith('copy.breadcrumb')) {
  const list=target('設計靈感列表 → 麵包屑導覽','/design-inspiration#design-inspiration-breadcrumb')
  const detail=target('設計靈感案例內頁 → 麵包屑導覽',(context.caseDetailRoute||resourceGuide('view-pages-design-inspiration-id-').href)+'#design-inspiration-breadcrumb')
  return path==='copy.breadcrumbDetail'?[detail]:[list,detail]
 }
 if (documentId === 'view-pages-design-inspiration-index' && /^copy\.text(?:[5-9]|1[01])$/.test(path)) {
  const anchor=path==='copy.text8'?'design-projects-grid':/text[67]$/.test(path)?'design-projects-result':'design-projects-filter-title'
  return [{...targets[0],href:'/design-inspiration#'+anchor}]
 }
 if (documentId === 'view-pages-gallery-slug-') {
  const detail=blockHref?targets.map(t=>({...t,href:blockHref})):targets
  return !path || path==='copy.field1'
   ? [...detail,target('設計靈感案例內頁 → 立即預約網址',context.inspirationRoute||resourceGuide('view-pages-design-inspiration-id-').href)]
   : detail
 }
 if (blockHref && targets.length===1 && !targets[0].label.startsWith('所有官網頁面') && blockHref.split('#')[0]===targets[0].href.split('#')[0])
  return [{...targets[0],href:blockHref}]
 return targets
}
