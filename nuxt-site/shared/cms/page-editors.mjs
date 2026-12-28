import {pavilionEditor} from './pavilion-sharing.mjs'
import {copyInfo,productDoc,productSharedPaths,productPreview} from './shared-copy.mjs'
import {brandPageFields,defaultPavilionVideoId} from './brand-pages.mjs'
import {auxiliaryFieldLabel} from './auxiliary-labels.mjs'
import {headerDocument,headerSeriesFields} from './header-submenus.mjs'
import {newsCategoryDocument,newsOverviewEntry} from './news-categories.mjs'
import {navigationCardKeys} from './card-fields.mjs'
import {builderSeriesDocument,builderSeriesHeadingFields,builderSeriesHeading,builderCommonField} from './builder-common.mjs'
import {builderBrandCards,builderBrandHeadingDocument,isBuilderBrandHeading,builderBrandHeadings} from './builder-brands.mjs'
import {effectiveFranchiseNewsBody} from './franchise-news-headings.mjs'
import {effectiveFranchiseFaqBody} from './franchise-faq.mjs'
import {effectiveFranchiseMarketingBody} from './franchise-marketing.mjs'
import {effectiveFranchiseInvitationBody} from './franchise-invitation.mjs'
import {effectiveFranchiseAdvantagesBody} from './franchise-advantages.mjs'
import {effectiveFranchisePartnersBody} from './franchise-partners.mjs'
import {clarifySharedBlock} from './shared-settings.mjs'
import {effectiveServiceHeadingBody} from './service-headings.mjs'
import {effectiveBreadcrumbBody} from './page-breadcrumbs.mjs'
import {isSystemCabinetDocument,legacyKnowledgeSection} from './knowledge-editor.mjs'
import {effectiveHomeHeadingBody} from './home-headings.mjs'
import {effectiveKnowledgeListBody} from './knowledge-list-heading.mjs'
import {knowledgeRelatedDocument,isKnowledgeRelatedField,effectiveKnowledgeRelatedBody} from './knowledge-related.mjs'
import {builderStrengthsDocument,builderStrengthsFields,isBuilderStrengthsCopy} from './builder-strengths.mjs'
import {builderHomeOneDocument,builderHomeOneField,builderHomeOneImage} from './builder-home-one.mjs'
import {builderAppointmentDocument,builderAppointmentHeadingFields,isBuilderAppointmentHeading} from './builder-appointment.mjs'
import {builderCatalogueDocument,builderCatalogueNoticeFields,isBuilderCatalogueNotice,builderCataloguePreviewPlaceholder} from './builder-catalogue.mjs'
import {productCatalogueDocument,productCatalogueFields} from './product-catalogue.mjs'
import {workspaceFor,firstImage} from './workflow.mjs'
import {editingSchema,resourceGuide,homeResources,placeDestinations} from './presentation.mjs'
import {positionGroup,positionField,pagePositions,decoratePosition,heroImageGuidance,sharedVisualFields,franchiseInvitationImagePath,franchiseSupportImagePath,storeCaseSharedSections,storeCaseSharedGroup} from './positions.mjs'
import {franchiseNewsIds,publicContent} from './public-content.mjs'

const view=id=>'view-pages-'+id
const page=(id,section,name,ids,extra={})=>({id,section,name,ids:[...new Set(ids.flatMap(id=>workspaceFor(id)?.ids||[id]))],...extra})
export const storeCasesPageId='store-cases'
const storeCasesResource='data-storeCases',storeDetailsResource=view('gallery-slug-')
const storeCasesScope=storeCasesResource+':storeCases'
const storeCasesBlock=storeCasesPageId+':案例管理'
export const pageEditors=[
 page('home','home','首頁',homeResources,{href:'/',extra:['site-visuals'],scopes:{'site-visuals':['brandVideoSrc','images.asset_10b5a86c']}}),
 page('series','design','品牌系列',['data-kitchenSeries'],{href:'/home-style/aikitchen'}),
 page('inspiration','design','設計靈感',['custom-cases',view('design-inspiration-index'),view('design-inspiration-id-')],{href:'/design-inspiration'}),
 page('knowledge','design','廚房裝修指南',['knowledge-articles',view('knowledge-design-systemcabinet'),view('knowledge-index'),view('knowledge-design-slug-')],{href:'/knowledge'}),
 page('series-catalogue','design','品牌系列型錄',[view('catalogues-kitchenware-catalog')],{href:'/catalogues/kitchenware-catalog'}),
 page('products-shared','products','廚房產品共用設定',[productDoc],{href:'/products/sakura',description:'主視覺、麵包屑、品牌介紹、分類與列表、商品內頁及型錄共用欄位',scopes:{[productDoc]:productSharedPaths},unpublishIds:[]}),
 ...['sakura','svago','teka'].map((brand,i)=>page('products-'+brand,'products',['SAKURA 廚電','SVAGO','TEKA'][i],['catalog-'+brand],{href:'/products/'+brand,extra:['data-productBrands'],unpublishIds:['catalog-'+brand],brand})),
 page('product-catalogue','products','廚房商品型錄',[view('catalogues-catalog')],{href:'/catalogues/catalog',unpublishIds:[view('catalogues-catalog')]}),
 page('service','service','服務流程',[view('service-process')],{href:'/service-process',extra:['site-visuals'],scopes:{'site-visuals':['serviceVideoSrc','serviceVideoCover']}}),
 page('stores','service','案例門市',[view('gallery-index')],{href:'/gallery',description:'設定官網列表與地區篩選',extra:[storeCasesResource],scopes:{[storeCasesResource]:['regionCities']},unpublishIds:[view('gallery-index')]}),
 page(storeCasesPageId,'service','門市案例',[storeCasesResource,storeDetailsResource],{href:'/gallery/case10',description:'編輯案例文章、照片與內頁共用設定',scopes:{[storeCasesResource]:['storeCases']},unpublishIds:[storeDetailsResource]}),
 page('news','news','優惠消息',[view('news-index')],{href:'/news',extra:['news-articles'],unpublishIds:[view('news-index')]}),
 ...[['activities','優惠活動'],['latest','最新消息'],['video','媒體影音']].map(([category,name])=>{
  const ids=[view('news-'+category+'-index'),view('news-'+category+'-slug-')]
  return page('news-'+category,'news',name,ids,{href:'/news/'+category,extra:['news-articles'],unpublishIds:ids,category})
 }),
 page('advantage','brand','品牌優勢',[view('about-advantage')],{href:'/about/advantage'}),
 page('pavilions','brand','櫻花集團品牌館',[view('about-exhibition')],{href:'/about/exhibition',unpublishIds:[view('about-exhibition')],extra:['site-visuals'],scopes:{'site-visuals':['pavilionVideoId']}}),
 page('about','brand','關於我們',[view('about-introduce')],{href:'/about/introduce'}),
 page('franchise','franchise','加盟介紹',[view('franchising-intro')],{href:'/franchising/intro',extra:['site-visuals','news-articles'],scopes:{'site-visuals':['franchiseVideoId',franchiseSupportImagePath,franchiseInvitationImagePath],'news-articles':['items']}}),
 page('franchise-form','franchise','加盟申請表單',[view('franchising-form')],{href:'/franchising/form'}),
 page('franchise-download','franchise','加盟資料下載',[view('franchising-download')],{href:'/franchising/download',extra:['data-franchise'],scopes:{'data-franchise':['FRANCHISE_BROCHURE_URL']}}),
 page('builders','builders','建商專區首頁',[view('builders-index')],{href:'/builders',extra:['data-brandPavilions'],scopes:{'data-brandPavilions':['brandPavilions']}}),
 page('builder-series','builders','廚房品牌',[view('builders-sakura-kitchen')],{href:'/builders/sakura-kitchen'}),
 page('builder-catalogues','builders','建商專區型錄',[view('builders-catalogues')],{href:'/builders/catalogues'}),
 page('menu','shared','網站選單',['view-components-SiteHeader'],{href:'/'}),
 page('footer','shared','網站頁尾',['view-components-SiteFooter'],{href:'/#footer-navigation'}),
 page('visuals','shared','共用背景與影片',['site-visuals'],{href:'/',scopes:{'site-visuals':sharedVisualFields}}),
 page('privacy','shared','隱私權政策',[view('privacy')],{href:'/privacy'}),
].map(p=>{
 const ids=[...new Set([...p.ids,...p.extra||[]])]
 // A page pause must leave cross-page sources available to their other consumers.
 const shared=['site-visuals','data-brandPavilions','data-kitchenStyles','data-franchise','news-articles','data-productBrands']
 const own=ids.filter(id=>!shared.includes(id))
 return {...p,ids,...(!p.unpublishIds&&own.length!==ids.length?{unpublishIds:own}:{})}
})

export const pageEditor=id=>pageEditors.find(p=>p.id===id)
export const desktopCatalogueFields=['copy.text2','copy.field1']
export const usesDesktopCatalogue=item=>Array.isArray(item?.mega)
export function legacyPage(id){
 if(id==='catalog-cases')return pageEditor('inspiration')
 const w=workspaceFor(id)
 if(w?.id==='news-articles')return pageEditor('news-latest')
 return pageEditors.find(p=>p.ids.includes(w?.id||id)&&!p.extra?.includes(w?.id||id))||pageEditors.find(p=>p.ids.includes(w?.id||id))
}
export function pageEditorLink(id,query={},block){
 const p=pageEditor(id),{edit,part,area,sitePage,block:oldBlock,field,item,list,create,returnPath,returnToCases,caseSource,caseQuery,casePage,...rest}=query
 if(id!=='builder-series')delete rest.brand
 const originalSection=rest.returnSection||rest.section
 return{path:p?.section==='home'?'/admin/home':'/admin/content',query:{...rest,...(p?.section!=='home'?{section:p?.section||'all',...(originalSection&&originalSection!==p?.section?{returnSection:originalSection}:{})}:rest.section?{returnPath:'/admin/content'}:{}),sitePage:id,...(block?{block}:{})}}
}
export function pageTaskLink(pages,id,scope,create=false,query={}){
 const block=pages?.find(p=>p.id===id)?.blocks.find(b=>b.fields.some(f=>f.documentId+':'+f.path===scope))
 const link=pageEditorLink(id,query,block?.id)
 if(create&&block)link.query.create=scope
 return link
}
export function legacyPageLink(id,query={}){
 if((query.part||id)==='catalog-cases')return pageEditorLink('inspiration',query,'inspiration:案例管理')
 const p=legacyPage(id),link=pageEditorLink(p?.id||id,query)
 return{...link,query:{...link.query,legacy:query.part||id,...(query.returnPath?{returnPath:query.returnPath}:{})}}
}
const seriesCardScope='data-kitchenStyles:KITCHEN_STYLES'
export function seriesCardEditorLink(item,query={}){
 const link=pageEditorLink('home',query,'home:品牌系列')
 if(typeof item==='string')Object.assign(link.query,{list:seriesCardScope,item})
 return link
}
export function seriesCardRedirect(query={}){
 if(query.sitePage!=='series'||!(query.block==='series:首頁與選單系列卡片'||query.legacy==='data-kitchenStyles'||query.list===seriesCardScope))return
 const {legacy,...params}=query
 return seriesCardEditorLink(query.list===seriesCardScope?query.item:undefined,params)
}
export function newsArticleRedirect(query={}){
 const page=query.sitePage,definitions={
  'news-activities':['優惠活動列表','活動管理','消息列表'],
  'news-latest':['最新消息列表','消息文章管理','消息管理','消息列表','文章報名圖片提示'],
  'news-video':['媒體影音列表','消息列表','文章管理'],
 },names=definitions[page]
 if(typeof page!=='string'||!Array.isArray(names))return
 const scope='news-articles:items',block=page+':'+(page==='news-video'?'影音管理':'文章管理')
 if(query.block===block)return
 const old=names.map(name=>page+':'+name)
 const article=query.list===scope||query.create===scope||query.legacy==='news-articles'||typeof query.field==='string'&&(query.field==='items'||query.field.startsWith('items.'))
 if(!old.slice(1).includes(query.block)&&!((query.block===undefined||old.includes(query.block))&&article))return
 const {legacy,...params}=query
 const link=pageEditorLink(page,params,block)
 for(const key of ['list','item','create','field'])if(typeof query[key]==='string')link.query[key]=query[key]
 return link
}
export function activityArticleRedirect(query={}){return query.sitePage==='news-activities'?newsArticleRedirect(query):undefined}
export function privacyEditorRedirect(query={}){
 if(query.sitePage!=='privacy'||query.block!=='privacy:頁面標題與修訂日期')return
 const block=query.field==='copy.field1'?'privacy:主視覺設定':typeof query.field==='string'&&query.field.startsWith('copy.breadcrumb')?'privacy:麵包屑編輯設定':'privacy:隱私權條款'
 return{path:'/admin/content',query:{...query,block}}
}
export function storeCaseRedirect(query={}){
 if(query.sitePage!=='stores')return
 const oldSection=typeof query.block==='string'&&query.block.startsWith('stores:')?query.block.slice('stores:'.length):''
 const detailLegacy=query.legacy===storeDetailsResource||oldSection==='整頁共用文字'
 const detailRequest=detailLegacy||query.list===storeCasesScope||query.legacy===storeCasesResource
 if(!detailRequest&&pagePositions.stores.sections.some(section=>section.name===oldSection))return
 const detailSection=pagePositions[storeCasesPageId].sections.find(s=>s.name===oldSection||s.aliases?.includes(storeCasesPageId+':'+oldSection))
 const detailBlock=detailSection?storeCasesPageId+':'+(storeCaseSharedGroup(oldSection)?oldSection:detailSection.name):undefined
 if(!detailBlock&&!detailLegacy&&query.list!==storeCasesScope&&query.legacy!==storeCasesResource&&oldSection!=='門市與案例')return
 const {legacy,...params}=query
 const block=detailBlock||(detailLegacy?storeCasesPageId+':頁面共用設定':storeCasesBlock)
 const link=pageEditorLink(storeCasesPageId,params,block)
 if(query.list===storeCasesScope&&typeof query.item==='string')Object.assign(link.query,{list:storeCasesScope,item:query.item})
 return link
}
export function retiredBuilderPartnersRedirect(query={}){
 const scope='data-builders:builderPartners'
 if(query.sitePage!=='builders'||!(query.block==='builders:合作夥伴'||query.list===scope||query.create===scope))return
 const {legacy,...params}=query
 return pageEditorLink('builders',params,'builders:主視覺標題')
}
export function builderCatalogueRedirect(query={}){
 if(query.sitePage!=='builder-series'||typeof query.block!=='string')return
 const section=pagePositions['builder-catalogues'].sections.find(section=>section.kind!=='hero'&&[...['builder-series:','builder-catalogues:'].map(prefix=>prefix+section.name),...(section.aliases||[])].includes(query.block))
 if(!section)return
 const link=pageEditorLink('builder-catalogues',query,'builder-catalogues:'+section.name)
 for(const key of ['field','list','item','create'])if(typeof query[key]==='string')link.query[key]=query[key]
 return link
}
export function searchResultLink(result,query={}){
 const term=typeof query.q==='string'?query.q.trim():''
 const articleSection=result.item?.articleSection||(result.page.id==='knowledge'&&result.block?.id==='knowledge:文章管理'&&!result.item&&legacyKnowledgeSection('knowledge:'+term))
 const link=pageEditorLink(result.page.id,query,articleSection?'knowledge:'+articleSection:result.block?.id)
 return {...link,query:{...link.query,...(result.item&&!articleSection?{list:result.item.scope,item:result.item.key}:{})}}
}
export const valueAt=(body,path)=>path.split('.').reduce((v,key)=>v?.[key],body)
export const inRowScope=(schema,row)=>(!schema.rowFilter||valueAt(row,schema.rowFilter.path)===schema.rowFilter.value)&&(!schema.rowIds||schema.rowIds.includes(row?.id))
export function pageFieldValue(bodies, field){
 if(field.documentId===newsCategoryDocument&&field.path==='newsOverviewEntry')return newsOverviewEntry(bodies?.[field.documentId])
 const body=effectiveBreadcrumbBody(field.documentId,effectiveKnowledgeRelatedBody(field.documentId,effectiveKnowledgeListBody(field.documentId,bodies?.[field.documentId])))
 if(field.documentId==='site-visuals'&&field.path==='pavilionVideoId')return body?.pavilionVideoId??defaultPavilionVideoId
 const brandField=field.path.startsWith('copy.')&&brandPageFields[field.documentId]?.[field.path.slice(5)]
 if(brandField)return body?.copy?.[field.path.slice(5)]??brandField.fallback
 if(field.documentId===builderCatalogueDocument&&field.path==='copy.previewButtonText')return body?.copy?.previewButtonText??''
 if(field.documentId===builderSeriesDocument&&Object.hasOwn(builderSeriesHeadingFields,field.path.slice(5)))return builderSeriesHeading(body?.copy)[field.path.slice(5)]
 if(field.documentId===builderBrandHeadingDocument&&isBuilderBrandHeading(field.path))return builderBrandHeadings(body?.copy)[field.path.slice(5)]
 if(field.documentId==='data-builders'&&field.path==='builderBrandCards')return builderBrandCards(body)
 if(field.documentId===productCatalogueDocument&&field.path.startsWith('copy.')){
  const key=field.path.slice(5)
  if(Object.hasOwn(productCatalogueFields,key))return body?.copy?.[key]??productCatalogueFields[key].fallback
 }
 if(field.documentId===builderCatalogueDocument&&isBuilderCatalogueNotice(field.path)){
  return valueAt(body,field.path)??builderCatalogueNoticeFields[field.path.slice(5)].fallback
 }
 if(field.documentId===builderAppointmentDocument&&isBuilderAppointmentHeading(field.path)){
  const key=field.path.slice(5)
  return body?.copy?.[key]??builderAppointmentHeadingFields[key].fallback
 }
 const homeOne=field.documentId===builderHomeOneDocument&&builderHomeOneField(field.path)
 if(homeOne){
  const image=builderHomeOneImage(body?.copy,homeOne.image)
  return homeOne.format==='media'?image.src:image.alt
 }
 if(field.documentId===builderStrengthsDocument&&isBuilderStrengthsCopy(field.path)){
  const key=field.path.slice(5)
  return body?.copy?.[key]??builderStrengthsFields[key].fallback
 }
 return valueAt(effectiveFranchiseNewsBody(field.documentId,effectiveFranchiseFaqBody(field.documentId,effectiveFranchiseMarketingBody(field.documentId,effectiveFranchiseInvitationBody(field.documentId,effectiveFranchiseAdvantagesBody(field.documentId,effectiveFranchisePartnersBody(field.documentId,effectiveHomeHeadingBody(field.documentId,effectiveServiceHeadingBody(field.documentId,body)))))))),field.path)
}
export function withValue(body,path,value){
 const keys=path.split('.');if(keys.some(k=>['__proto__','constructor','prototype'].includes(k)))throw Error('不支援的修改位置')
 const next={...body};let cursor=next,previous=body
 keys.forEach((key,i)=>{if(i===keys.length-1)cursor[key]=value;else{cursor[key]=Array.isArray(previous?.[key])?[...previous[key]]:{...previous?.[key]};cursor=cursor[key];previous=previous?.[key]}})
 return next
}
const groups={
 'data-franchise':{FRANCHISE_FORM_URL:'主視覺',FRANCHISE_OFFICIAL_FORM_URL:'主視覺',FRANCHISE_BROCHURE_URL:'加盟資料下載',franchiseAdvantages:'品牌優勢',franchiseTestimonials:'加盟夥伴分享',franchiseMarketingStories:'品牌行銷',franchiseQualifications:'加盟資格',franchiseSupportHighlights:'總部支援',franchiseFaqItems:'常見問題'},
 'data-builders':{BUILDER_APPOINTMENT_HASH:'聯繫預約'},
 'data-aboutUs':{brandHistory:'品牌沿革',brandValues:'品牌理念',brandIdentities:'品牌識別'},
 'data-brandAdvantage':{brandFamilies:'家庭情境',brandBenefits:'品牌優勢',brandAdvantageFaqGroups:'常見問題'},
 'data-service':{serviceSteps:'服務流程',faqGroups:'常見問題'},
 'data-brandPavilions':{brandPavilions:'品牌館資料',pavilionNotice:'參觀提醒'},
 'data-storeCases':{storeCases:'門市與案例',regionCities:'區域與縣市'},
 'data-kitchenSeries':{KITCHEN_SERIES_PAGES:'系列內容'},
 'data-kitchenStyles':{KITCHEN_STYLES:'系列卡片'},
 'data-catalogues':{KITCHEN_CATALOGUES:'型錄封面與下載'},
 'data-productCatalogues':{PRODUCT_CATALOGUES:'型錄封面與下載',PRODUCT_CARE_CATEGORIES:'保養問答'},
 'data-kitchenSystemCabinet':{systemCabinetImportance:'系統櫃介紹',systemCabinetMaterials:'系統櫃材質',systemCabinetSelectionSteps:'系統櫃挑選步驟',systemCabinetCaseStudies:'系統櫃推薦案例'},
 'custom-cases':{items:'案例內容'},'knowledge-articles':{items:'文章內容'},'news-articles':{items:'文章內容'},
}
const order={
 home:homeResources.map(id=>resourceGuide(id).tabTitle),
 franchise:['主視覺','加盟夥伴分享','品牌介紹','品牌優勢','加盟邀請','品牌行銷','流程說明','加盟資格','總部支援','常見問題','加盟資料下載','最新消息'],
 about:['品牌沿革','品牌理念','品牌識別'],
 inspiration:['主視覺標題','麵包屑編輯設定','案例管理','頁面共用設定'],
 series:['系列內容','系列卡片'],
 'builder-series':['主視覺','品牌優勢','品牌系列'],
}
export const inspirationSharedGroups={
 '案例篩選列':{preview:'inspiration-filters',anchor:'design-projects-filter-title'},
 '搜尋結果提示':{preview:'inspiration-results',anchor:'design-projects-result'},
 '案例卡片按鈕':{preview:'inspiration-card-button',anchor:'design-projects-grid'},
 '無符合案例提示':{preview:'inspiration-empty',anchor:'design-projects-filter-title',help:'沒有符合篩選條件的案例時，才會顯示這些文字。'},
 '案例內頁文字':{preview:'inspiration-detail',anchor:'',help:'這些文字會套用到設計靈感的案例內頁。門市案例的文字請到「案例門市」修改。'},
}
const inspirationSections={
 '主視覺標題':{hint:'頁面最上方的大標題',icon:'hero',preview:'inspiration-hero',aliases:['inspiration:列表標題與按鈕'],href:'/design-inspiration#design-projects-title'},
 '麵包屑編輯設定':{hint:'編輯主視覺下方的位置導覽文字',preview:'inspiration-breadcrumb',href:'/design-inspiration#design-inspiration-breadcrumb',help:'首頁與設計靈感的文字會用在列表和案例內頁，連結維持原本的頁面。'},
 '案例管理':{hint:'全部案例、來源與編輯入口',icon:'list',preview:'inspiration-cases',aliases:['inspiration:案例管理與顯示排序','inspiration:案例內容','inspiration:案例顯示與順序','inspiration:案例列表'],href:'/design-inspiration#design-projects-grid'},
 '頁面共用設定':{hint:'篩選、案例按鈕、搜尋提示及內頁文字',preview:'inspiration-filters',aliases:['inspiration:整頁共用文字'],href:'/design-inspiration#design-projects-filter-title'},
}
function fieldGroup(p,id,path,schema){
 if(path==='cmsSettings'||path==='seo')return '顯示與搜尋設定'
 if(p.id==='inspiration'){
  if(id==='custom-cases')return '案例管理'
  if(id===view('design-inspiration-id-'))return '案例內頁文字'
  if(id===view('design-inspiration-index'))return path.startsWith('copy.breadcrumb')?'麵包屑編輯設定':path==='copy.text1'?'主視覺標題':/^copy\.text[2-5]$/.test(path)?'案例篩選列':/^copy\.text[67]$/.test(path)?'搜尋結果提示':path==='copy.text8'?'案例卡片按鈕':'無符合案例提示'
 }
 if(id==='site-visuals'&&p.id!=='visuals')return p.id==='home'?'品牌承諾':p.id==='franchise'?'加盟夥伴分享':'品牌影片'
 if(id==='data-brandPavilions'&&p.id==='builders')return '聯繫預約'
 if(id===builderAppointmentDocument&&isBuilderAppointmentHeading(path))return '聯繫預約'
 if(id===view('knowledge-design-systemcabinet')){
  if(['designStyleLinks','kitchenSeriesLinks'].includes(path))return '系統櫃挑選步驟'
  const number=Number(path.match(/\d+$/)?.[0]);if(number<=2)return '整頁共用文字';if(number===3)return '系統櫃介紹';if(number<=7)return '系統櫃材質';if(number<=14)return '系統櫃挑選步驟';if(number===15)return '系統櫃推薦案例';if(number>=16)return '文章結語'
 }
 if(p.id==='home')return resourceGuide(workspaceFor(id)?.id)?.tabTitle||'整頁共用文字'
 if(id==='data-productBrands')return path.endsWith('.label')?'麵包屑編輯設定':path.endsWith('.catalogueDestination')?'商品頁型錄按鈕':'品牌介紹'
 if(id.startsWith('catalog-'))return groups[id]?.[path]||'商品顯示與順序'
 if(id===view('design-inspiration-id-')||/-slug-$/.test(id))return '整頁共用文字'
 if(id===view('design-inspiration-index')||id===view('knowledge-index')||id===view('gallery-index')||/^view-pages-news-(latest|activities|video)-index$/.test(id))return '列表標題與按鈕'
 if(groups[id]?.[path])return groups[id][path]
 if(id===builderStrengthsDocument&&(path==='strengths'||isBuilderStrengthsCopy(path)))return '建商實力'
 if(id===builderHomeOneDocument&&(path==='services'||builderHomeOneField(path)))return '三大服務'
 if(path.startsWith('copy.')){
  const context=(schema.positionLegacyLabel||schema.label)?.split('・')
  if(context?.length>1){
   if(context[0]==='案例介紹'&&/catalogue/.test(p.id))return '型錄封面與下載'
   if(context[0]==='流程說明'&&p.id==='about')return '品牌理念'
   return p.id==='franchise'&&context[0]==='案例介紹'?'品牌行銷':context[0]
  }
  if(id===view('builders-index'))return '品牌介紹'
  if(id===view('franchising-intro'))return '主視覺'
  return '標題與說明'
 }
 if(path==='series')return '品牌系列'
 return schema.label||'整頁共用文字'
}
export function pageBlocks(p,documents){
 const blocks=[]
 for(const documentId of p.ids){
  const d=documents.find(d=>d.id===documentId);if(!d)continue
  const schema=editingSchema(d.schema,d.id)
  const add=(path,s)=>{
   if(s.hidden||Object.hasOwn(s,'fixed'))return
   const copy=copyInfo(d.id,path)
   // Retain legacy all-products copy in stored versions, outside the storefront editor.
   if(d.id===productDoc&&(copy?.area==='search'||copy?.page==='all'))return
   if(d.id===productDoc && !(p.id==='products-shared' ? copy?.common||copy?.area==='list' : p.brand && path.startsWith('PRODUCT_BRANDS.'+p.brand+'.')))return
   if(['builders','pavilions'].includes(p.id)&&d.id==='data-brandPavilions'&&path==='brandPavilions'){
    const fields=s.item.fields
    s={...s,item:{...s.item,fields:{
     ...fields,
     address:{...fields.address,label:'品牌館地址'},
     alt:{...fields.alt,label:'品牌館照片辨識名稱',readingGroup:'品牌館照片'},
    }}}
   }
   if(d.id==='data-brandPavilions'&&path==='brandPavilions')s=pavilionEditor(s,p.id==='builders')
   const previous=fieldGroup(p,d.id,path,s),displaySettings=previous==='顯示與搜尋設定',related=p.id==='knowledge'&&d.id===knowledgeRelatedDocument&&isKnowledgeRelatedField(path)
   const positionName=copy ? (p.id==='series'?'品牌系列內頁':!copy.common&&copy.area==='catalogue'?'商品頁型錄按鈕':copy.section) : p.id==='menu'&&d.id===headerDocument&&headerSeriesFields.includes(path)?'左側主導覽':positionGroup(p.id,d.id,path)||previous
   const systemArticle=p.id==='knowledge'&&isSystemCabinetDocument(d.id)
   const formGroup=displaySettings?undefined:systemArticle?positionName
    :p.id===storeCasesPageId&&d.id===storeDetailsResource?Object.keys(storeCaseSharedSections).find(group=>storeCaseSharedSections[group].paths.includes(path))
    :p.id==='inspiration'&&Object.hasOwn(inspirationSharedGroups,previous)?previous
    :['news-latest','news-activities','news-video'].includes(p.id)&&positionName==='頁面共用設定'?(/^copy\.(field2|text3|field4|text5)$/.test(path)?'文章標題上方的分類連結':'文章底部的分類選單')
    :p.id==='knowledge'&&d.id!==view('knowledge-index')&&d.id!=='knowledge-articles'&&!related?positionName:undefined
   const guideBreadcrumb=p.id==='knowledge'&&d.id===view('knowledge-index')&&path.startsWith('copy.breadcrumb')
   const name=displaySettings?'顯示與搜尋設定':systemArticle?'文章管理':guideBreadcrumb?'麵包屑編輯設定':formGroup?'頁面共用設定':positionName
   const id=p.id+':'+name,location=positionField(d.id,path)
   let block=blocks.find(b=>b.id===id)
   if(!block){block={id,name,secondary:name==='顯示與搜尋設定',href:p.id==='home'?resourceGuide(workspaceFor(d.id).id).href:p.href,...(p.id==='inspiration'?inspirationSections[name]:{}),fields:[]};blocks.push(block)}
   if(copy&&d.id===productDoc&&!block.previewPage){
    const href=productPreview(p.brand||'sakura',copy)
    Object.assign(block,{href,previewPage:href,kind:'shared-copy',hint:copy.common?'沿用設定的品牌會同步更新':'可逐欄沿用或自訂'})
   }
   const aliases=copy?[]:[previous,positionName,...(displaySettings&&systemArticle?['文章顯示設定']:[])].filter(alias=>alias!==name&&(!related||alias!=='整頁共用文字')&&(!systemArticle||!['顯示與搜尋設定','整頁共用文字'].includes(alias)))
   if(aliases.length)block.aliases=[...new Set([...(block.aliases||[]),...aliases.map(alias=>p.id+':'+alias)])]
   if(p.id==='visuals'&&path.startsWith('images.'))block.aliases=[...new Set([...(block.aliases||[]),'visuals:圖片集'])]
   if(p.id==='home'&&d.id==='data-kitchenStyles'&&path==='KITCHEN_STYLES')block.aliases=[...(block.aliases||[]),'home:首頁與選單系列卡片']
   const cleanLabel=copy?.label||auxiliaryFieldLabel((s.cardField||s.destination||s.imageReading||s.readingGroup||s.linkCaption||builderCommonField(d.id,path)?s.label:location?.label)||(displaySettings?(resourceGuide(d.id)?.tabTitle||resourceGuide(d.id)?.location[0]||p.name)+'的顯示與搜尋設定':(s.label||'內容').replace(/^.*?・/,'')))
   const labels=s=>[s.label||'',s.positionLegacyLabel||'',s.readingGroup?'朗讀 輔助閱讀 螢幕閱讀器':'',s.imageReading?'圖片說明 圖片替代文字':'',...(s.destination?[s.help]:[]),...Object.values(s.fields||{}).flatMap(labels),...(s.item?labels(s.item):[])]
   const newsList=d.id==='news-articles'&&(p.id==='franchise'?{newsOverview:true,rowIds:franchiseNewsIds}:p.category?{rowFilter:{path:'summary.category',value:p.category},newCategory:p.category,...(p.id==='news-latest'?{newsOverview:true}:{})}:{newsOverview:true,newCategory:'latest'})
   block.fields.push({documentId:d.id,path,label:cleanLabel,...(formGroup?{formGroup}:{}),searchTerms:labels(s).join(' '),schema:{...s,label:cleanLabel,...(d.id===builderCatalogueDocument&&path==='copy.previewButtonText'?{placeholder:builderCataloguePreviewPlaceholder(d.body||d.data)}:{}),...(location?{singleLine:location.singleLine}:{}),...(location?.readingGroup?{advanced:true,readingGroup:location.readingGroup,help:location.help}:{}),...newsList}})
  }
  if(p.scopes?.[d.id]){for(const path of p.scopes[d.id]){const s=path.split('.').reduce((s,key)=>s?.fields?.[key],schema);if(s)add(path,s)}continue}
  for(const[key,s]of Object.entries(schema.fields||{})){
   if(key==='copy')for(const[k,v]of Object.entries(s.fields||{}))add('copy.'+k,v)
   else if(d.id===productDoc&&key==='PRODUCT_BRANDS'){
    const {description,image,name,label,...headings}=s.fields?.[p.brand]?.fields||{}
    for(const[k,v]of Object.entries({...headings,description,image,name,label}))if(v)add(key+'.'+p.brand+'.'+k,v)
   }
   else if(d.id!==productDoc)add(key,s)
  }
 }
 if(p.category&&!blocks.some(b=>b.name==='頁面共用設定'))blocks.push({id:p.id+':頁面共用設定',name:'頁面共用設定',href:p.href,aliases:[p.id+':文章旁的分類選單'],fields:[]})
 if(p.brand){
  const crumbs=blocks.find(b=>b.name==='麵包屑編輯設定')?.fields
  const label=crumbs?.findIndex(f=>f.path.endsWith('.label'))
  if(label>1)crumbs.splice(1,0,...crumbs.splice(label,1))
 }
 if(p.id==='builder-series'){
  const navigation=blocks.find(b=>b.id==='builder-series:品牌承諾導覽卡片')
  const rank=f=>navigationCardKeys.indexOf(f.path.slice(5))
  navigation?.fields.sort((a,b)=>rank(a)-rank(b))
 }
 for(const block of blocks)block.fields=placeDestinations(block.fields,f=>f.documentId+':'+f.path,f=>f.schema.inlineAfter||f.schema.destinationAfter)
 const sorted=pagePositions[p.id]?.sections.length?pagePositions[p.id].sections.map(s=>s.name):order[p.id]||[]
 return blocks.map(b=>{const positioned=decoratePosition(p.id,b),located=positioned.anchor?{...positioned,href:p.href.split('#')[0]+'#'+positioned.anchor}:positioned;const heroEditing=heroImageGuidance(located);return {...clarifySharedBlock(p.id,located),...(heroEditing?{displayName:heroEditing.title,heroEditing}:{})}}).sort((a,b)=>Number(a.secondary)-Number(b.secondary)||(sorted.includes(a.name)?sorted.indexOf(a.name):99)-(sorted.includes(b.name)?sorted.indexOf(b.name):99))
}
export function pageSummary(p,rows,documents=[]){
 const summaries=rows.filter(w=>w.ids.some(id=>p.ids.includes(id)))
 const primary=rows.find(w=>w.id===p.ids[0]),title=p.id==='products-shared'||p.id==='home'||p.id==='builder-series'||p.id===storeCasesPageId?p.name:primary?.pageTitle||p.name
 const blocks=pageBlocks(p,documents)
 if(p.id==='home')for(const b of blocks){if(!b.secondary)b.name=rows.find(w=>w.ids.includes(b.fields[0].documentId))?.pageTitle||b.name}
 const bodies=Object.fromEntries(documents.map(d=>[d.id,d.body||d.data]))
 const caseRows=bodies[storeCasesResource]?.storeCases
 const caseThumbnail=p.id===storeCasesPageId?caseRows?.map(row=>firstImage(row.images)).find(Boolean):p.id==='stores'?firstImage(caseRows?.[0]?.cover):''
 const thumbnail=caseThumbnail||blocks.map(b=>blockThumbnail(b,bodies)).find(Boolean)||(p.id==='inspiration'?firstImage(bodies[storeCasesResource]?.storeCases?.[0]):'')
 return{...p,title,sectionTitle:primary?.sectionTitle||p.name,thumbnail:thumbnail||summaries.map(w=>w.thumbnail).find(Boolean)||'',pending:summaries.some(w=>w.pending),updatedAt:summaries.map(w=>w.updatedAt).filter(Boolean).sort((a,b)=>new Date(b)-new Date(a))[0],blocks,searchTerms:[p.name,title,...summaries.map(w=>w.searchTerms),...blocks.flatMap(b=>[b.name,b.displayName||'',...b.fields.map(f=>f.label)])].join(' ')}
}
export function blockThumbnail(block,bodies){
 const category=({'news-activities:優惠活動列表':'activities','news-latest:最新消息列表':'latest','news-video:媒體影音列表':'video'})[block.id]
 if(category)return publicContent('data-news',bodies['news-articles']||{items:[]}).newsArticles.find(article=>article.category===category)?.cover||''
 const images=block.fields.filter(f=>!/(?:pdf|brochure)Url$|FRANCHISE_BROCHURE_URL$/i.test(f.path)&&!/(?:PDF|型錄|下載)檔案/.test(f.label)).map(f=>{let value=valueAt(bodies[f.documentId],f.path);if(Array.isArray(value)&&f.schema.rowFilter)value=value.filter(v=>valueAt(v,f.schema.rowFilter.path)===f.schema.rowFilter.value);if(Array.isArray(value)&&f.schema.rowImage)value=value.map(row=>valueAt(row,f.schema.rowImage));const image=firstImage(value);return{image,priority:/封面|主視覺/.test(f.label)?0:/裝飾|線稿|標誌|logo|\/decor\//i.test(f.label+' '+image)?2:1}}).filter(i=>i.image)
 return images.sort((a,b)=>a.priority-b.priority)[0]?.image||''
}
export function searchPages(pages,search){
 const term=String(search).trim()
 const words=term.toLocaleLowerCase().split(/\s+/).filter(Boolean)
 const exactCasePage=pages.find(p=>p.id===storeCasesPageId&&p.title===term)
 if(exactCasePage)return [{page:exactCasePage}]
 const results=pages.flatMap(p=>{
  if(!words.length)return[{page:p}]
  const match=text=>words.every(w=>text.toLocaleLowerCase().includes(w))
  const items=p.blocks.flatMap(block=>(block.items||[]).filter(item=>words.some(w=>item.caption.toLocaleLowerCase().includes(w))&&match(p.title+' '+block.name+' '+(block.displayName||'')+' '+item.caption+' '+block.fields.map(f=>f.searchTerms||'').join(' '))).map(item=>({page:p,block,item})))
  const found=p.blocks.filter(b=>match(p.title+' '+b.name+' '+(b.displayName||'')+' '+(b.aliases||[]).map(a=>a.split(':').at(-1)).join(' ')+' '+b.fields.map(f=>f.label+' '+(f.searchTerms||'')).join(' ')))
  return [...items,...(found.length?found.map(block=>({page:p,block})):!items.length&&match(p.searchTerms||p.title)?[{page:p}]:[])]
 }).sort((a,b)=>Number(!!b.item)-Number(!!a.item)||Number(b.item?.caption.toLocaleLowerCase()===String(search).trim().toLocaleLowerCase())-Number(a.item?.caption.toLocaleLowerCase()===String(search).trim().toLocaleLowerCase()))
 const articles=new Set()
 return results.filter(result=>{
  if(result.item?.scope!=='news-articles:items')return true
  if(articles.has(result.item.key))return false
  articles.add(result.item.key)
  return true
 })
}
