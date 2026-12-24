<script setup lang="ts">
import {submenuLabel} from '~/shared/cms/header-submenus.mjs'
import {builderBrandCards,builderBrandHeadings,builderBrandTitleParts} from '~/shared/cms/builder-brands.mjs'
import {newsOverviewEntry} from '~/shared/cms/news-categories.mjs'
import {franchiseNewsHeading} from '~/shared/cms/franchise-news-headings.mjs'
import {franchiseFaqHeading} from '~/shared/cms/franchise-faq.mjs'
import {franchiseSupportParts} from '~/shared/cms/franchise-support.mjs'
import {franchiseMarketingHeading} from '~/shared/cms/franchise-marketing.mjs'
import {franchiseInvitationHeading} from '~/shared/cms/franchise-invitation.mjs'
import {franchiseAdvantagesHeading} from '~/shared/cms/franchise-advantages.mjs'
import {franchisePartnersHeading,franchisePartnerVideoTitle} from '~/shared/cms/franchise-partners.mjs'
import {ArrowRight,ArrowUpRight,Play,Plus,Search,MessageSquare,Download,MapPin,ExternalLink,Check,Clock3} from 'lucide-vue-next'
import type {BrandPavilion} from '~/types/content'
import type {ProductCatalogue} from '~/data/productCatalogues'
import {destinationGroups,destinationName} from '~/shared/cms/navigation.mjs'
import {aboutPageCopy} from '~/shared/cms/brand-pages.mjs'
import {aboutBreadcrumb,activityBreadcrumb,builderCatalogueBreadcrumb,franchiseDownloadBreadcrumb,knowledgeBreadcrumb,latestNewsBreadcrumb,newsBreadcrumb,productCatalogueBreadcrumb,privacyBreadcrumb,seriesCatalogueBreadcrumb,serviceBreadcrumb,storeBreadcrumb,storeCaseBreadcrumb,videoBreadcrumb} from '~/shared/cms/page-breadcrumbs.mjs'
import {fixedDestinationName} from '~/shared/cms/link-settings.mjs'
import {builderSeriesHeading} from '~/shared/cms/builder-common.mjs'
import {builderCatalogueDocument,builderCatalogueNoticeFields,builderCatalogueNotice,builderCataloguePreviewText} from '~/shared/cms/builder-catalogue.mjs'
import {cataloguePreviewHref,productCatalogueDocument,productCataloguePdfUrl,productCatalogueText,productCatalogueTitle,seriesCatalogueDocument} from '~/shared/cms/product-catalogue.mjs'
import {pagePositionContent,newsBreadcrumbPosition} from '~/shared/cms/workbench.mjs'
import {linkSetting} from '~/shared/cms/link-settings.mjs'
import {valueAt} from '~/shared/cms/page-editors.mjs'
import {franchiseDownloadDocument,franchiseMarqueeDocument,franchiseMarqueeRows,franchiseSupportImagePath} from '~/shared/cms/positions.mjs'
import {builderStrengthsDocument,builderStrengthsCopy,builderStrengthImageAlt} from '~/shared/cms/builder-strengths.mjs'
import {builderHomeOneDocument,builderHomeOneImage,builderHomeOneImages} from '~/shared/cms/builder-home-one.mjs'
import {builderAppointmentHeading} from '~/shared/cms/builder-appointment.mjs'
import {FRANCHISE_FAQ_DISPLAY_LIMIT} from '~/data/franchise'
import {serviceHeading,serviceHeadingDocument} from '~/shared/cms/service-headings.mjs'
import {knowledgeArticleFocus,knowledgeItemContent,knowledgeLabelSample} from '~/shared/cms/knowledge-editor.mjs'
import {knowledgeSearchExample} from '~/shared/cms/search-settings.mjs'
import {HOME_PROMISE_ID,homeChineseTitle} from '~/shared/cms/home-headings.mjs'
const props=defineProps<{block:any;bodies:Record<string,any>;selected?:any;pageTitle:string;presentation?:any;focusedField?:string}>()
const {data:sitePages}=useNuxtData<any[]>('cms-pages')
const {data:workspaces}=useNuxtData<any[]>('cms-workspaces')
const destinations=computed(()=>destinationGroups(sitePages.value||[],workspaces.value||[]))
const destinationTitle=computed(()=>fixedDestinationName(props.block?.fields.find((field:any)=>field.path===scene.value.destination?.path)?.schema,scene.value.destination?.value)||destinationName(scene.value.destination?.value,destinations.value)||'沿用既有連結')
const newsHeading=computed(()=>franchiseNewsHeading(props.bodies['view-pages-franchising-intro']?.copy))
const faqHeading=computed(()=>franchiseFaqHeading(props.bodies['view-pages-franchising-intro']?.copy))
const faqFocus=(index:number,key:string)=>props.focusedField==='franchiseFaqItems.'+index+'.'+key
const marketingHeading=computed(()=>franchiseMarketingHeading(props.bodies['view-pages-franchising-intro']?.copy))
const marketingExample=computed(()=>props.selected?.value||props.bodies['data-franchise']?.franchiseMarketingStories?.[0])
const marketingIndex=computed(()=>props.selected?.index??0)
const marketingFocus=(key:string)=>props.focusedField==='franchiseMarketingStories.'+marketingIndex.value+'.'+key
const invitationHeading=computed(()=>franchiseInvitationHeading(props.bodies['view-pages-franchising-intro']?.copy))
const advantageHeading=computed(()=>franchiseAdvantagesHeading(props.bodies['view-pages-franchising-intro']?.copy))
const advantageExample=computed(()=>props.selected?.value||props.bodies['data-franchise']?.franchiseAdvantages?.[0])
const advantageIndex=computed(()=>props.selected?.index??0)
const advantageFocus=(part:string)=>highlighted('franchiseAdvantages.'+advantageIndex.value+'.'+part)
const partnerHeading=computed(()=>franchisePartnersHeading(props.bodies['view-pages-franchising-intro']?.copy))
const partnerVideoTitle=computed(()=>franchisePartnerVideoTitle(props.bodies['view-pages-franchising-intro']?.copy))
const partnerVideoId=computed(()=>{const raw=props.bodies['site-visuals']?.franchiseVideoId||'';if(/^[\w-]{11}$/.test(raw))return raw;try{const u=new URL(raw);const id=['youtu.be','www.youtu.be'].includes(u.hostname)?u.pathname.slice(1):['youtube.com','www.youtube.com','m.youtube.com','www.youtube-nocookie.com'].includes(u.hostname)?u.searchParams.get('v')||u.pathname.split('/')[2]:'';return u.protocol==='https:'&&/^[\w-]{11}$/.test(id||'')?id:''}catch{return''}})
const scene=computed(()=>pagePositionContent(props.block,props.bodies,props.presentation,props.selected,props.focusedField))
const breadcrumb=computed(()=>newsBreadcrumbPosition(props.block,props.bodies,props.presentation))
const isCatalogueTrail=computed(()=>props.block?.id.startsWith('series-catalogue:'))
const isBuilderCatalogue=computed(()=>props.block?.id.startsWith('builder-catalogues:'))
const isProductCatalogue=computed(()=>props.block?.id.startsWith('product-catalogue:'))
const trailCopy=computed(()=>props.bodies[props.block?.fields[0]?.documentId]?.copy)
const pageTrail=computed(()=>props.block?.id==='about:麵包屑編輯設定'?aboutBreadcrumb(trailCopy.value):props.block?.id==='privacy:麵包屑編輯設定'?privacyBreadcrumb(trailCopy.value):props.block?.id==='service:麵包屑編輯設定'?serviceBreadcrumb(trailCopy.value):props.block?.id==='news:麵包屑編輯設定'?newsBreadcrumb(trailCopy.value):props.block?.id==='news-activities:麵包屑編輯設定'?activityBreadcrumb(trailCopy.value):props.block?.id==='news-video:麵包屑編輯設定'?videoBreadcrumb(trailCopy.value):props.block?.id==='news-latest:麵包屑編輯設定'?latestNewsBreadcrumb(trailCopy.value):props.block?.id==='stores:麵包屑編輯設定'?storeBreadcrumb(trailCopy.value):isCatalogueTrail.value?seriesCatalogueBreadcrumb(trailCopy.value):knowledgeBreadcrumb(trailCopy.value))
const newsCategoryTitleActive=computed(()=>!props.focusedField||props.focusedField==='copy.text3')
const newsOverviewEntryActive=computed(()=>props.block?.id==='news:頁面共用設定'&&props.focusedField?.startsWith('newsOverviewEntry'))
const overviewEntry=computed(()=>newsOverviewEntry(props.bodies['view-pages-news-index']))
const newsCategoryEditing=computed(()=>newsCategoryTitleActive.value?'正在編輯：總覽側欄標題':props.selected?.value?.label?'正在編輯：消息分類標籤「'+props.selected.value.label+'」'+(props.focusedField?.endsWith('.to')?'的連結':props.focusedField?.endsWith('.label')?'的名稱':''):'正在編輯：消息分類標籤')
const focusedDestination=computed(()=>{const field=props.block?.fields.find((f:any)=>f.path===props.focusedField);return field?linkSetting(field.documentId,field.path):undefined})
const effectiveFocus=computed(()=>props.focusedField||(props.block?.kind==='news-shared'?props.block.fields[0]?.path:''))
const highlighted=(path:string)=>effectiveFocus.value===path||focusedDestination.value?.caption===path
const isLabel=(label:string)=>/標籤|小標|前置英文/.test(label)
const headings=computed(()=>scene.value.heading.filter((f:any)=>(f.role?f.role==='heading':!isLabel(f.label))&&!/語音/.test(f.label)))
const eyebrows=computed(()=>scene.value.heading.filter((f:any)=>isLabel(f.label)))
const seriesHeading=computed(()=>['home:品牌系列','home:廚房產品'].includes(props.block?.id)?scene.value.heading.filter((f:any)=>['copy.englishLabel','copy.englishLead','copy.chineseTitle','copy.englishTitleFirst','copy.englishTitleSecond'].includes(f.path)):null)
const serviceIntro=computed(()=>props.block?.id==='service:服務流程'?serviceHeading(props.bodies[serviceHeadingDocument]?.copy):null)
const promiseCopy=computed(()=>props.bodies[HOME_PROMISE_ID]?.copy)
const promiseVisuals=computed(()=>props.bodies['site-visuals'])
const regions=computed(()=>Object.entries(props.bodies['data-storeCases']?.regionCities||{}) as [string,string[]][])
const filterCities=computed(()=>props.block?.storeRegion?regions.value.find(([region])=>region===props.block.storeRegion)?.[1]||[]:regions.value[0]?.[1]?.slice(0,3)||[])
const filterImage=computed(()=>props.block?.storeRegion
 ? props.bodies['data-storeCases']?.storeCases?.find((store:any)=>store.region===props.block.storeRegion&&store.cover)?.cover
 : props.presentation?.specialImage)
const storeExampleKind=computed(()=>scene.value.kind.startsWith('store-'))
const storeContactFocus=computed(()=>scene.value.kind==='store-info'&&['copy.text4','copy.text5','copy.text6'].includes(props.focusedField||''))
const storeSpecFocusKey=computed(()=>scene.value.kind==='store-info'?/^metaLabels\.([^.]+)$/.exec(props.focusedField||'')?.[1]||'':'')
const caseHeader=computed(()=>['case-header','case-breadcrumb'].includes(scene.value.kind))
const caseHeaderTrail=computed(()=>storeCaseBreadcrumb(storeDetails.value?.copy))
const storeDetails=computed(()=>props.bodies['view-pages-gallery-slug-'])
const storeCases=computed<any[]>(()=>props.bodies['data-storeCases']?.storeCases||[])
const storeExample=computed(()=>storeCases.value.find(store=>store.slug===(props.block?.previewCaseSlug||props.presentation?.storeCaseExamples?.[scene.value.kind]?.slug)))
const storeNeighbors=computed(()=>{
 const rows=storeCases.value,index=rows.indexOf(storeExample.value)
 return index<0?[]:[rows[(index-1+rows.length)%rows.length],rows[(index+1)%rows.length]]
})
const storeSpecs=computed(()=>Object.entries(storeDetails.value?.metaLabels||{}).flatMap(([key,label])=>storeExample.value?.meta?.[key]?[{key,label,value:storeExample.value.meta[key]}]:[]))
const displayedStoreSpecs=computed(()=>storeSpecFocusKey.value&&storeSpecs.value.some(spec=>spec.key===storeSpecFocusKey.value)?storeSpecs.value.filter(spec=>spec.key===storeSpecFocusKey.value):storeSpecs.value)
const captions=computed(()=>scene.value.bodyText.filter((f:any)=>(!serviceIntro.value||f.path!=='copy.text6')&&(scene.value.kind!=='table'||f.path!=='copy.text6')&&!/供語音|載入|失敗|格式欄位|頁數欄位|大小欄位/.test(f.label)))
const media=computed(()=>scene.value.media.filter((f:any,index:number)=>index<3||highlighted(f.path)))
const knowledgeItem=(item:any)=>props.block?.id==='knowledge:文章管理'?knowledgeItemContent(item.value,props.bodies):undefined
const knowledgeDetail=computed(()=>props.block?.id==='knowledge:文章管理'?knowledgeArticleFocus(props.selected,props.focusedField):undefined)
const knowledgeArticle=computed(()=>props.selected?.value)
const articleLabelSample=computed(()=>knowledgeLabelSample(props.bodies['knowledge-articles']?.items||[],props.block?.previewPage||''))
const newsTable=computed(()=>{const match=/^items\.(\d+)\.detail\.sections\.(\d+)(?:\.|$)/.exec(props.focusedField||'');return match&&props.selected?.documentId==='news-articles'?props.selected.value?.detail?.sections?.[Number(match[2])]?.table:undefined})
const knowledgeSection=computed(()=>knowledgeDetail.value?.sectionIndex===undefined?undefined:knowledgeArticle.value?.detail?.sections?.[knowledgeDetail.value.sectionIndex])
const knowledgeFocus=(path:string)=>knowledgeDetail.value?.relative===path||knowledgeDetail.value?.relative.startsWith(path+'.')
const itemText=(item:any)=>{const knowledge=knowledgeItem(item);if(knowledge?.paragraphs.length)return knowledge.paragraphs.join('\n');const text=item.value?.summary?.excerpt||item.value?.intro?.paragraphs||item.value?.description||item.value?.paragraphs||item.value?.detail||item.value?.copy||item.value?.quote||item.value?.excerpt||item.value?.summary||'';return Array.isArray(text)?text.join('\n'):typeof text==='string'?text:''}
const marqueeRows=computed(()=>{
 const body=props.bodies[franchiseMarqueeDocument]
 return franchiseMarqueeRows.map(row=>({...row,src:valueAt(body,row.image),loopSrc:valueAt(body,row.loop),description:valueAt(body,row.alt)}))
})
const supportItems=computed(()=>props.bodies['data-franchise']?.franchiseSupportHighlights?.map(franchiseSupportParts)||[])
const supportButtonFocused=computed(()=>['copy.text46','copy.supportDestination'].includes(props.focusedField||''))
const supportFocus=(index:number,key:string)=>props.focusedField==='franchiseSupportHighlights.'+index+'.'+key
const franchiseQuestions=computed<{question:string;answer:string}[]>(()=>props.bodies['data-franchise']?.franchiseFaqItems?.slice(0,FRANCHISE_FAQ_DISPLAY_LIMIT)||[])
const franchiseDownloadCard=computed(()=>props.bodies[franchiseMarqueeDocument]?.copy)
const franchiseDownloadCopy=computed(()=>props.bodies[franchiseDownloadDocument]?.copy)
const downloadTrail=computed(()=>franchiseDownloadBreadcrumb(franchiseDownloadCopy.value))
const downloadAnchor=computed(()=>props.block?.previewPage?.split('#')[1]||props.block?.anchor)
const downloadSheets=computed(()=>{
 const pages=props.bodies[franchiseDownloadDocument]?.brochurePages||[]
 const index=props.selected?.path==='brochurePages'?props.selected.index:0
 const start=index<2?0:index
 return pages.slice(start,start+2).map((page:any,offset:number)=>({...page,index:start+offset}))
})
const brochureFile=computed(()=>props.bodies['data-franchise']?.FRANCHISE_BROCHURE_URL?.split(/[?#]/)[0].split('/').pop())
const franchiseApplication=computed(()=>props.bodies['view-pages-franchising-form']?.copy)
const buildersCopy=computed(()=>props.bodies['view-pages-builders-index']?.copy)
const builderSeriesCopy=computed(()=>props.bodies['view-pages-builders-sakura-kitchen']?.copy)
const builderCollectionHeading=computed(()=>builderSeriesHeading(builderSeriesCopy.value))
const builderCollectionFirst=computed(()=>builderBrandTitleParts(builderCollectionHeading.value.seriesEnglishTitleFirst))
const builderCollectionSecond=computed(()=>builderBrandTitleParts(builderCollectionHeading.value.seriesEnglishTitleSecond,true))
const builderCatalogueCopy=computed(()=>props.bodies[builderCatalogueDocument]?.copy)
const productCatalogueCopy=computed(()=>props.bodies[productCatalogueDocument]?.copy)
const cataloguePageCopy=computed(()=>isBuilderCatalogue.value?builderCatalogueCopy.value:isProductCatalogue.value?productCatalogueCopy.value:isCatalogueTrail.value?props.bodies[seriesCatalogueDocument]?.copy:undefined)
const catalogueTrail=computed(()=>isBuilderCatalogue.value?builderCatalogueBreadcrumb(cataloguePageCopy.value):isProductCatalogue.value?productCatalogueBreadcrumb(cataloguePageCopy.value):seriesCatalogueBreadcrumb(cataloguePageCopy.value))
const catalogueListPath=computed(()=>isProductCatalogue.value?'PRODUCT_CATALOGUES':'KITCHEN_CATALOGUES')
type CatalogueRow = ProductCatalogue & {downloadFilename?:string}
const catalogueRows=computed<CatalogueRow[]>(()=>props.bodies[isProductCatalogue.value?'data-productCatalogues':'data-catalogues']?.[catalogueListPath.value]||[])
const catalogueCards=computed(()=>{
 const items=scene.value.items as {image:string;title:string;value:CatalogueRow}[]
 const hardware=isProductCatalogue.value&&highlighted('copy.kitchenwareTitle')&&catalogueRows.value.find(row=>row.id==='kitchenware-2026')
 if(hardware)return [{image:hardware.cover,title:productCatalogueTitle(hardware,productCatalogueCopy.value),value:hardware}]
 return items.map(item=>({...item,title:isProductCatalogue.value?productCatalogueTitle(item.value,productCatalogueCopy.value):item.title}))
})
const catalogueItemPath=(id:string)=>catalogueListPath.value+'.'+catalogueRows.value.findIndex(row=>row.id===id)
const builderCatalogueItemPath=(id:string)=>'catalogues.'+(props.bodies[builderCatalogueDocument]?.catalogues||[]).findIndex((row:any)=>row.id===id)
const builderBrands=computed(()=>builderBrandCards(props.bodies['data-builders']))
const brandHeadings=computed(()=>builderBrandHeadings(props.bodies['view-pages-builders-index']?.copy))
const brandFirst=computed(()=>builderBrandTitleParts(brandHeadings.value.brandEnglishTitleFirst))
const brandSecond=computed(()=>builderBrandTitleParts(brandHeadings.value.brandEnglishTitleSecond,true))
const brandFocus=(card:any,index:number)=>props.focusedField?.startsWith('builderBrandCards.'+index+'.')||!props.focusedField?.startsWith('copy.')&&props.selected?.path==='builderBrandCards'&&props.selected.value.id===card.id
const strengthsHeading=computed(()=>builderStrengthsCopy(props.bodies[builderStrengthsDocument]?.copy))
const strengthIndex=computed(()=>props.selected?.path==='strengths'?props.selected.index:0)
const strengthItem=computed<{value:string[];lines:string[];background:string}|undefined>(()=>props.bodies[builderStrengthsDocument]?.strengths?.[strengthIndex.value])
const homeOneAssets=computed(()=>builderHomeOneImages.map(asset=>({...asset,...builderHomeOneImage(props.bodies[builderHomeOneDocument]?.copy,asset)})))
const homeOneServices=computed<{title:string;copy:string[]}[]>(()=>props.bodies[builderHomeOneDocument]?.services||[])
const appointmentHeading=computed(()=>builderAppointmentHeading(buildersCopy.value))
const appointmentPavilions=computed<BrandPavilion[]>(()=>props.bodies['data-brandPavilions']?.brandPavilions||[])
const appointmentPavilion=computed(()=>appointmentPavilions.value.find(p=>p.id===(props.selected?.path==='brandPavilions'?props.selected.value?.id:'taipei'))||appointmentPavilions.value[0])
const links=computed(()=>scene.value.items.flatMap((i:any)=>i.value?.mega||i.value?.children||i.value?.links||[i.value]).map((i:any)=>Array.isArray(i)?{label:i[0]}:props.block?.id==='menu:左側主導覽'?{...i,label:submenuLabel(i)}:i).filter((i:any)=>i?.label||i?.title).slice(0,8))
const previewStores=computed(()=>scene.value.items.map((i:any)=>({name:i.value?.storeName||i.value?.name||i.title,address:i.value?.address,hours:i.value?.hours,phone:i.value?.contact?.phone||i.value?.phone,image:i.image})).filter((i:any)=>i.address||i.image))
const table=computed(()=>{const f=props.block?.fields.find((f:any)=>f.path==='systemCabinetMaterials');return f?props.bodies[f.documentId]?.[f.path]:null})
const tableRowFocus=computed(()=>/^systemCabinetMaterials\.rows\.(\d+)(?:\.|$)/.exec(props.focusedField||''))
const tableRows=computed(()=>table.value?.rows.map((row:any,index:number)=>({...row,index})).filter((row:any)=>tableRowFocus.value?row.index===Number(tableRowFocus.value[1]):row.index<3)||[])
const tableValueFocus=(row:number,index:number)=>highlighted('systemCabinetMaterials.rows.'+row+'.values.'+index)
</script>
<template>
 <div class="cms-page-position-scene cms-website-scene" :data-position-kind="scene.kind">
  <div v-if="!scene.displaySettings.length" class="cms-position-sitebar"><span>設計案例 · 廚房產品 · 門市與服務</span><img src="/home-2026/logos/sakura-kitchen-horizontal.svg" alt="SAKURA KITCHEN" /><span>品牌承諾 · 我要加盟</span></div>
  <div v-if="scene.contextImage&&!scene.displaySettings.length&&!['franchise-marketing','franchise-invitation','franchise-advantages','franchise-partners','home-promise','hero','builder-series-hero','breadcrumb','page-breadcrumb','case-header','case-breadcrumb','inactive','news-shared','franchise-application','franchise-download-breadcrumb','knowledge-list','knowledge-related','knowledge-article-label'].includes(scene.kind)&&!scene.fixedAction" class="cms-scene-context-image" :class="{'cms-franchise-download-context':franchiseDownloadCopy}">
   <AdminThumbnail :src="scene.contextImage" :alt="pageTitle+'頁面位置參照'" /><span>{{ franchiseDownloadCopy?.text4 || cataloguePageCopy?.text1 || pageTitle }}</span>
  </div>
  <section class="cms-scene-target" :aria-label="block?.name+'的位置示意'">
   <span class="cms-scene-tag">{{ scene.displaySettings.length?'頁面顯示與搜尋引擎設定':block?.name }}<template v-if="selected"> · {{ isProductCatalogue&&scene.kind==='download-catalogue'?productCatalogueTitle(selected.value,productCatalogueCopy):selected.caption }}</template></span>
   <template v-if="scene.displaySettings.length">
    <p class="cms-field-help">搜尋引擎結果示意；這些文字不會替換官網內文。顯示開關控制對應頁面或區塊。</p>
    <div v-for="setting in scene.displaySettings" :key="setting.label" class="cms-scene-search-result">
     <small>{{ setting.label }}</small>
     <span v-if="'visible' in setting.value" :class="{'is-focused':highlighted(setting.path+'.visible')}" data-search-visibility>{{ setting.value.visible?'允許顯示於官網':'本區塊已設定隱藏' }}</span>
     <template v-if="'seoTitle' in setting.value||'seoDescription' in setting.value||'title' in setting.value||'description' in setting.value">
      <small>Google 等搜尋引擎的結果示意</small><b :class="{'is-focused':highlighted(setting.path+'.seoTitle')||highlighted(setting.path+'.title')}" data-search-title>{{ knowledgeSearchExample(setting.documentId,bodies,setting.value)?.title||setting.value.seoTitle||setting.value.title||'沿用官網原本的標題' }}</b>
      <p v-if="knowledgeSearchExample(setting.documentId,bodies,setting.value)?.description||setting.value.seoDescription||setting.value.description" :class="{'is-focused':highlighted(setting.path+'.seoDescription')||highlighted(setting.path+'.description')}" data-search-description>{{ knowledgeSearchExample(setting.documentId,bodies,setting.value)?.description||setting.value.seoDescription||setting.value.description }}</p>
      <small v-else>沿用官網原本的摘要</small><small v-if="knowledgeSearchExample(setting.documentId,bodies,setting.value)?.note">{{ knowledgeSearchExample(setting.documentId,bodies,setting.value)?.note }}</small>
     </template>
    </div>
   </template>
   <div v-else-if="newsTable"><InternalArticleTable :table="newsTable" /></div>
   <div v-else-if="knowledgeDetail" class="cms-knowledge-detail-preview">
    <small>{{ knowledgeArticle.summary?.title }}</small>
    <template v-if="knowledgeSection">
     <h3 v-if="knowledgeSection.heading" :class="{'is-focused':knowledgeFocus('detail.sections.'+knowledgeDetail.sectionIndex+'.heading')}">{{ knowledgeSection.heading }}</h3>
     <p v-for="(paragraph,index) in knowledgeSection.paragraphs" :key="index" :class="{'is-focused':knowledgeFocus('detail.sections.'+knowledgeDetail.sectionIndex+'.paragraphs.'+index)}">{{ paragraph }}</p>
     <InternalArticleTable v-if="knowledgeSection.table" :table="knowledgeSection.table" />
     <AdminThumbnail v-if="knowledgeSection.image?.src?.trim()" :src="knowledgeSection.image.src" :alt="knowledgeSection.image.alt" class="cms-scene-wide-image" />
     <section v-for="(point,index) in knowledgeSection.points" :key="index" :class="{'is-focused':knowledgeFocus('detail.sections.'+knowledgeDetail.sectionIndex+'.points.'+index)}">
      <h4>{{ point.title }}</h4><small v-if="point.url">{{ point.url }}</small>
      <AdminThumbnail v-if="point.image?.src?.trim()" :src="point.image.src" :alt="point.image.alt" class="cms-scene-wide-image" />
      <p v-for="(paragraph,paragraphIndex) in point.paragraphs" :key="paragraphIndex">{{ paragraph }}</p>
     </section>
    </template>
    <template v-else-if="knowledgeDetail.relative.startsWith('detail.video')">
     <h3>{{ knowledgeArticle.detail.video?.title }}</h3><AdminThumbnail v-if="knowledgeArticle.detail.video?.cover" :src="knowledgeArticle.detail.video.cover" :alt="knowledgeArticle.detail.video.title" class="cms-scene-wide-image" />
     <p>影片位置：文章內文之後、結語之前</p>
    </template>
    <template v-else-if="/^detail\.(?:closing|links)/.test(knowledgeDetail.relative)">
     <p :class="{'is-focused':knowledgeFocus('detail.closing')}">{{ knowledgeArticle.detail.closing }}</p>
     <p v-for="(link,index) in knowledgeArticle.detail.links" :key="index" :class="{'is-focused':knowledgeFocus('detail.links.'+index)}"><strong>{{ link.label }}</strong><small> {{ link.url }}</small></p>
    </template>
    <template v-else><h3>{{ knowledgeArticle.summary?.title }}</h3><AdminThumbnail v-if="knowledgeArticle.detail.cover?.src?.trim()" :src="knowledgeArticle.detail.cover.src" :alt="knowledgeArticle.detail.cover?.alt||knowledgeArticle.summary?.title" class="cms-scene-wide-image" /></template>
   </div>
   <div v-else-if="block.systemSection" class="cms-system-cabinet-section-preview">
    <h3 v-if="block.systemSection.heading">{{ block.systemSection.heading }}</h3>
    <p v-for="(paragraph,index) in block.systemSection.paragraphs" :key="index">{{ paragraph }}</p>
    <InternalArticleTable v-if="block.systemSection.table" :table="block.systemSection.table" />
    <AdminThumbnail v-if="block.systemSection.image?.src" :src="block.systemSection.image.src" :alt="block.systemSection.image.alt" class="cms-scene-wide-image" />
    <section v-for="(point,index) in block.systemSection.points" :key="index"><h4>{{ point.title }}</h4><small v-if="point.url">{{ point.url }}</small><AdminThumbnail v-if="point.image?.src" :src="point.image.src" :alt="point.image.alt" class="cms-scene-wide-image" /><p v-for="(paragraph,paragraphIndex) in point.paragraphs" :key="paragraphIndex">{{ paragraph }}</p></section>
   </div>
   <p v-else-if="scene.kind==='inactive'" class="cms-scene-a11y">官網目前沒有顯示區塊，這些設定不會出現在頁面上。</p>

   <div v-else-if="scene.kind==='knowledge-article-label'" class="cms-knowledge-article-label-preview">
    <div class="cms-knowledge-article-meta">
     <span data-knowledge-article-label :class="{'is-focused':highlighted('copy.text2')||highlighted('copy.field1')}">{{ bodies['view-pages-knowledge-design-slug-']?.copy?.text2 }}</span>
     <time v-if="articleLabelSample?.date">{{ articleLabelSample.date }}</time>
    </div>
    <h3 v-if="articleLabelSample?.title">{{ articleLabelSample.title }}</h3>
    <AdminThumbnail v-if="articleLabelSample?.image" :src="articleLabelSample.image" :alt="articleLabelSample.alt" class="cms-scene-wide-image" />
   </div>
   <AdminKnowledgeListPreview v-else-if="scene.kind==='knowledge-list'" :copy="bodies['view-pages-knowledge-index']?.copy" :articles="presentation?.knowledgeListArticles||[]" :article-ids="bodies['view-pages-knowledge-index']?.listArticleIds" :focused-field="focusedField" />
   <AdminKnowledgeRelatedPreview v-else-if="scene.kind==='knowledge-related'" :copy="bodies['view-pages-knowledge-design-slug-']?.copy" :articles="presentation?.knowledgeListArticles||[]" :focused-field="focusedField" />
   <div v-else-if="scene.kind==='franchise-invitation'" class="cms-invitation-preview" :style="{backgroundImage:'linear-gradient(180deg,rgba(15,14,13,.35),rgba(15,14,13,.88)),url('+JSON.stringify(scene.mappedImage||bodies['site-visuals']?.images?.asset_b3dcb152||'/section-6/builders/builder-hero.jpg')+')'}">
    <p data-invitation-label :class="{'is-focused':highlighted('copy.text32')}">{{ bodies['view-pages-franchising-intro']?.copy?.text32 }}</p>
    <h3 data-invitation-title :class="{'is-focused':highlighted('copy.invitationEnglishTitle')}">{{ invitationHeading.lead }}<span>{{ invitationHeading.accent }}</span></h3>
    <p data-invitation-description :class="{'is-focused':highlighted('copy.text35')}">{{ bodies['view-pages-franchising-intro']?.copy?.text35 }}</p>
    <span data-invitation-action :class="{'is-focused':highlighted('copy.text36')||focusedField==='FRANCHISE_FORM_URL'}">{{ bodies['view-pages-franchising-intro']?.copy?.text36 }}<ArrowRight :size="14" /></span>
   </div>
   <div v-else-if="scene.kind==='home-promise'&&promiseCopy" class="cms-home-promise">
    <div class="cms-home-promise-copy">
     <small class="cms-home-promise-label" :class="{'is-focused':highlighted('copy.text3')}">{{ promiseCopy.text3 }}</small>
     <h3 :class="{'is-focused':highlighted('copy.chineseTitle')}">{{ homeChineseTitle(HOME_PROMISE_ID,promiseCopy) }}</h3>
     <div class="cms-home-promise-english"><span :class="{'is-focused':highlighted('copy.text4')}">{{ promiseCopy.text4 }}</span><span :class="{'is-focused':highlighted('copy.text5')}">{{ promiseCopy.text5 }}</span></div>
     <h4 :class="{'is-focused':highlighted('copy.text6')}">{{ promiseCopy.text6 }}</h4>
     <p :class="{'is-focused':highlighted('copy.text7')}">{{ promiseCopy.text7 }}</p>
     <span class="cms-button" :class="{'is-focused':highlighted('copy.text9')||highlighted('copy.field8')}">{{ promiseCopy.text9 }}<ArrowRight :size="13" aria-hidden="true" /></span>
    </div>
    <div class="cms-home-promise-video" :class="{'is-focused':highlighted('images.asset_10b5a86c')||highlighted('copy.field10')||highlighted('brandVideoSrc')}">
     <InternalBrandVideo :cover="promiseVisuals?.images?.asset_10b5a86c" :alt="promiseCopy.field10" :src="promiseVisuals?.brandVideoSrc||'/section-3/service-process/video/service-guide-2027-20261027.mp4'" title="SAKURA 整體廚房品牌承諾影片" flat />
    </div>
   </div>
   <div v-else-if="scene.kind==='franchise-marquee'" class="cms-franchise-marquee-preview">
    <figure v-for="row in marqueeRows" :key="row.image">
     <figcaption>{{ row.label }}</figcaption>
     <AdminThumbnail :src="row.src" :alt="row.description||row.label" :class="{'is-focused':highlighted(row.image)||highlighted(row.alt)}" />
     <template v-if="row.loopSrc&&row.loopSrc!==row.src">
      <small>接續圖片（桌機）</small>
      <AdminThumbnail :src="row.loopSrc" :alt="row.label+'的接續畫面'" :class="{'is-focused':highlighted(row.loop)}" />
     </template>
    </figure>
   </div>
   <article v-else-if="scene.kind==='franchise-support'" class="cms-scene-franchise-support" :class="{'is-focused':highlighted(franchiseSupportImagePath)}">
    <AdminThumbnail :src="scene.mappedImage" alt="官網總部支援區的背景圖片" />
    <div v-for="(item,index) in supportButtonFocused?[]:supportItems" :key="index" :data-support-item="index" :class="{'is-focused':selected?.index===index&&!/\.(heading|emphasis|description)$/.test(focusedField||'')}">
     <h3><span :data-support-heading="index" :class="{'is-focused':supportFocus(index,'heading')}">{{ item.heading }}</span><template v-if="item.emphasis">{{ ' ' }}<span :data-support-emphasis="index" class="cms-support-gold" :class="{'is-focused':supportFocus(index,'emphasis')}">{{ item.emphasis }}</span></template><small v-else-if="supportFocus(index,'emphasis')" class="is-focused" :data-support-emphasis="index">金色文字目前留空，官網不顯示。</small></h3>
     <p :data-support-description="index" :class="{'is-focused':supportFocus(index,'description')}">{{ item.description }}</p>
    </div>
    <div class="cms-scene-franchise-support-button">
     <span v-for="field in scene.buttons" :data-builder-common="field.path" :key="field.path" :class="{'is-focused':highlighted(field.path)||highlighted(scene.destination?.path)}">{{ field.value }} <ArrowRight :size="14" aria-hidden="true" /></span>
     <small v-if="scene.destination">前往 {{ destinationTitle }}</small>
    </div>
   </article>
   <div v-else-if="scene.kind==='franchise-faq'||block?.id==='franchise:加盟資料下載入口'&&focusedField!=='FRANCHISE_BROCHURE_URL'" class="cms-franchise-faq-preview">
    <header class="cms-franchise-faq-heading" data-faq-heading-area>
     <small data-faq-heading="faqEnglishLabel" :class="{'is-focused':highlighted('copy.faqEnglishLabel')}">{{ faqHeading.faqEnglishLabel }}</small>
     <h3 data-faq-heading="faqChineseTitle" :class="{'is-focused':highlighted('copy.faqChineseTitle')}">{{ faqHeading.faqChineseTitle }}</h3>
     <strong v-for="key in ['faqEnglishTitleFirst','faqEnglishTitleSecond']" :key="key" :data-faq-heading="key" :class="{'is-focused':highlighted('copy.'+key)}">{{ faqHeading[key] }}</strong>
    </header>
    <div class="cms-franchise-faq-questions">
     <p v-if="selected?.index>=FRANCHISE_FAQ_DISPLAY_LIMIT" class="cms-field-help">這題目前超出官網顯示範圍。</p>
     <div v-for="(item,index) in franchiseQuestions" :key="index" class="cms-scene-question" :class="{'is-focused':index===selected?.index&&!/\.(question|answer)$/.test(focusedField||'')}">
      <strong :data-faq-question="index" :class="{'is-focused':faqFocus(index,'question')}">{{ item.question }}</strong><Plus v-if="index!==(selected?.index??0)" :size="15" aria-hidden="true" /><span v-else aria-hidden="true">−</span>
      <p v-if="index===(selected?.index??0)" :data-faq-answer="index" :class="{'is-focused':faqFocus(index,'answer')}">{{ item.answer }}</p>
     </div>
    </div>
    <aside v-if="franchiseDownloadCard" class="cms-franchise-faq-card" data-faq-download-card>
     <div data-faq-download-cover :class="{'is-focused':['copy.field52','copy.field53','copy.field54'].includes(focusedField||'')}"><AdminThumbnail :src="franchiseDownloadCard.field53" :alt="franchiseDownloadCard.field54||'加盟資料封面'" contain /></div>
     <strong data-faq-download-title :class="{'is-focused':['copy.field55','copy.text56'].includes(focusedField||'')}">{{ franchiseDownloadCard.text56 }}</strong>
     <p data-faq-download-description :class="{'is-focused':focusedField==='copy.text57'}">{{ franchiseDownloadCard.text57 }}</p>
     <small v-if="scene.kind==='franchise-faq'">卡片內容請到「加盟資料下載入口」編輯。</small>
     <small>封面前往 {{ destinationName(franchiseDownloadCard.field52,destinations) }}</small>
     <small v-if="franchiseDownloadCard.field55!==franchiseDownloadCard.field52">標題前往 {{ destinationName(franchiseDownloadCard.field55,destinations) }}</small>
    </aside>
   </div>
   <div v-else-if="['hero','franchise-download-breadcrumb'].includes(scene.kind)&&franchiseDownloadCopy" class="cms-scene-hero cms-franchise-download-hero">
    <AdminThumbnail :src="franchiseDownloadCopy.field1" :alt="franchiseDownloadCopy.field2" :class="{'is-focused':highlighted('copy.field1')||highlighted('copy.field2')}" />
    <div class="cms-scene-hero-copy">
     <InternalSectionPill tone="dark" :class="{'is-focused':highlighted('copy.text3')}">{{ franchiseDownloadCopy.text3 }}</InternalSectionPill>
     <h3 :class="{'is-focused':highlighted('copy.text4')}">{{ franchiseDownloadCopy.text4 }}</h3>
     <small aria-label="麵包屑" class="cms-franchise-download-trail">
      <template v-for="(label,key,index) in downloadTrail" :key="key"><span v-if="index" aria-hidden="true"> / </span><span :class="{'is-focused':highlighted('copy.'+key)}">{{ label }}</span></template>
     </small>
    </div>
   </div>
   <template v-else-if="['franchise-download-document','franchise-download-catalogue'].includes(scene.kind)&&franchiseDownloadCopy">
    <div v-if="downloadAnchor==='franchise-download-back'" class="cms-scene-buttons">
     <span :class="{'is-focused':highlighted('copy.text23')||highlighted('copy.field22')}">{{ franchiseDownloadCopy.text23 }}<ArrowRight :size="14" aria-hidden="true" /></span>
     <small v-if="highlighted('copy.field22')" class="cms-field-help">前往 {{ destinationTitle }}</small>
    </div>
    <div v-else-if="scene.kind==='franchise-download-catalogue'||downloadAnchor!=='franchise-catalogue-preview'" class="cms-franchise-download-preview">
     <header>
      <h3><span :class="{'is-focused':highlighted('copy.text5')}"><InternalHeadingText :text="franchiseDownloadCopy.text5" /></span><br /><span :class="{'is-focused':highlighted('copy.text6')}"><InternalHeadingText :text="franchiseDownloadCopy.text6" /></span></h3>
      <AdminThumbnail v-if="franchiseDownloadCopy.field7" :src="franchiseDownloadCopy.field7" :alt="franchiseDownloadCopy.field8" :class="{'is-focused':highlighted('copy.field7')||highlighted('copy.field8')}" contain />
     </header>
     <div>
      <p :class="{'is-focused':highlighted('copy.text9')}">{{ franchiseDownloadCopy.text9 }}</p>
      <dl class="cms-franchise-download-meta">
       <div v-for="label in [10,12,14]" :key="label">
        <dt :class="{'is-focused':highlighted('copy.text'+label)}">{{ franchiseDownloadCopy['text'+label] }}</dt>
        <dd :class="{'is-focused':highlighted('copy.text'+(label+1))}">{{ franchiseDownloadCopy['text'+(label+1)] }}</dd>
       </div>
      </dl>
      <div class="cms-scene-buttons" :class="{'is-focused':highlighted('FRANCHISE_BROCHURE_URL')}">
       <span v-for="key in ['text16','text17']" :key="key" :class="{'cms-preview-primary':key==='text16','is-focused':highlighted('copy.'+key)}">{{ franchiseDownloadCopy[key] }}<Download v-if="key==='text17'" :size="14" aria-hidden="true" /><ExternalLink v-else :size="14" aria-hidden="true" /></span>
      </div>
      <small v-if="highlighted('FRANCHISE_BROCHURE_URL')" class="cms-field-help">{{ brochureFile || '尚未選擇 PDF' }}</small>
      <div v-if="scene.kind==='franchise-download-document'&&downloadAnchor==='franchise-pdf-actions'" class="cms-scene-copy">
       <template v-for="key in ['text18','text19','text20']" :key="key">
        <p :class="{'is-focused':highlighted('copy.'+key)}">{{ franchiseDownloadCopy[key] }}</p>
       </template>
      </div>
     </div>
    </div>
    <div v-if="scene.kind==='franchise-download-catalogue'||downloadAnchor==='franchise-catalogue-preview'" class="cms-franchise-download-sheets">
     <figure v-for="sheet in downloadSheets" :key="sheet.index" :class="{'is-focused':sheet.index===selected?.index&&selected?.path==='brochurePages'}">
      <AdminThumbnail :src="sheet.image" :alt="sheet.alt" contain />
      <figcaption :class="{'is-focused':sheet.index===downloadSheets[0]?.index&&highlighted('copy.text21')}">{{ franchiseDownloadCopy.text21 }}{{ sheet.number }}</figcaption>
     </figure>
    </div>
   </template>
   <template v-else-if="storeExampleKind">
    <template v-if="storeExample&&storeDetails">
     <AdminThumbnail v-if="!storeContactFocus&&!storeSpecFocusKey" :src="storeExample.images?.[0]||storeExample.cover" :alt="storeExample.storeName+'案例照片'" class="cms-scene-wide-image" />
     <h3 v-if="!storeContactFocus&&!storeSpecFocusKey">{{ storeExample.title }}</h3>
     <div v-if="scene.kind==='store-booking'" class="cms-scene-buttons">
      <span :class="{'is-focused':highlighted('copy.text2')||highlighted('copy.field1')}">{{ storeDetails.copy.text2 }}<ArrowRight :size="13" /></span>
     </div>
     <code v-if="scene.kind==='store-booking'" class="cms-store-booking-url">{{ storeDetails.copy.field1 }}</code>
     <section v-else-if="scene.kind==='store-contact-booking'&&storeExample.contact" class="cms-store-booking-context">
      <header><h3>{{ storeDetails.copy.text4 }}</h3><div class="cms-scene-buttons"><span :class="{'is-focused':highlighted('copy.storeBookingDestination')}">{{ storeDetails.copy.text2 }}<ArrowUpRight :size="13" /></span></div></header>
      <strong>{{ storeExample.contact.name }}</strong><p>{{ storeExample.contact.address }}</p><p>{{ storeExample.contact.phone }}</p>
      <code class="cms-store-booking-url">{{ storeDetails.copy.storeBookingDestination||'https://www.sakura-kitchenlife.com.tw/measuring' }}</code>
      <small>此按鈕位於門市資訊標題旁。</small>
     </section>
     <template v-else-if="scene.kind==='store-info'">
      <h3 v-if="!storeContactFocus&&storeSpecs.length" :class="{'is-focused':highlighted('copy.text3')}">{{ storeDetails.copy.text3 }}</h3>
      <dl v-if="!storeContactFocus&&storeSpecs.length" class="cms-scene-details">
       <template v-for="spec in displayedStoreSpecs" :key="spec.key"><dt :class="{'is-focused':highlighted('metaLabels.'+spec.key)}">{{ spec.label }}</dt><dd>{{ spec.value }}</dd></template>
      </dl>
      <template v-if="storeExample.contact&&!storeSpecFocusKey">
       <h3 :class="{'is-focused':highlighted('copy.text4')}">{{ storeDetails.copy.text4 }}</h3>
       <p>{{ storeExample.contact.address }}</p>
       <div class="cms-scene-buttons">
        <span :class="{'is-focused':highlighted('copy.storeBookingDestination')}">{{ storeDetails.copy.text2 }}<ArrowRight :size="13" /></span>
        <span v-if="storeExample.contact.lineUrl" :class="{'is-focused':highlighted('copy.text5')}">{{ storeDetails.copy.text5 }}</span>
        <span v-if="storeExample.contact.mapUrl" :class="{'is-focused':highlighted('copy.text6')}">{{ storeDetails.copy.text6 }}</span>
       </div>
      </template>
     </template>
     <dl v-else-if="scene.kind==='store-navigation'" class="cms-scene-details">
      <template v-for="(neighbor,index) in storeNeighbors" :key="index">
       <dt :class="{'is-focused':highlighted(index?'copy.text8':'copy.text7')}">{{ index?storeDetails.copy.text8:storeDetails.copy.text7 }}</dt><dd>{{ neighbor.title }}</dd>
      </template>
     </dl>
     <template v-else>
      <h3 :class="{'is-focused':highlighted('copy.text9')}">{{ storeDetails.copy.text9 }}</h3>
      <blockquote v-if="storeExample.reviews?.[0]">{{ storeExample.reviews[0] }}</blockquote>
     </template>
    </template>
    <p v-else class="cms-field-help">目前沒有刊登的門市案例顯示此區。</p>
   </template>
   <section v-else-if="scene.kind==='franchise-application'&&franchiseApplication" class="cms-scene-franchise-application" :style="scene.contextImage?{'background-image':`url(${JSON.stringify(scene.contextImage)})`}:undefined">
    <header>
     <InternalSectionPill :class="{'is-focused':highlighted('copy.text1')}">{{ franchiseApplication.text1 }}</InternalSectionPill>
     <h3 :class="{'is-focused':highlighted('copy.text2')}"><InternalHeadingText :text="franchiseApplication.text2" /></h3>
     <p :class="{'is-focused':highlighted('copy.text3')}">{{ franchiseApplication.text3 }}</p>
     <div class="cms-scene-buttons"><span :class="{'is-focused':highlighted('copy.text5')||highlighted('copy.field4')}">{{ franchiseApplication.text5 }}<Download :size="14" aria-hidden="true" /></span></div>
     <small v-if="highlighted('copy.field4')" class="cms-field-help">前往 {{ destinationTitle }}</small>
    </header>
    <div class="cms-scene-application-fields">
     <small>Application Form</small>
     <h4>加盟申請資料</h4>
     <div class="cms-scene-form-fields" aria-label="官網表單開頭">
      <span v-for="name in ['聯絡姓名','電子郵件','聯絡電話']" :key="name"><span>{{ name }} <span aria-label="必填">*</span></span><i aria-hidden="true" /></span>
     </div>
    </div>
   </section>
   <div v-else-if="scene.kind==='builders-brand-intro'&&buildersCopy" class="cms-scene-builders-brand">
    <header>
     <InternalSectionPill data-brand-heading="brandEnglishLabel" :class="{'is-focused':highlighted('copy.brandEnglishLabel')}">{{ brandHeadings.brandEnglishLabel }}</InternalSectionPill>
     <h3>
      <b data-brand-heading="text9" :class="{'is-focused':highlighted('copy.text9')}"><InternalHeadingText :text="brandHeadings.text9" /></b>
      <span data-brand-heading="brandEnglishTitleFirst" style="color:inherit" :class="{'is-focused':highlighted('copy.brandEnglishTitleFirst')}"><InternalHeadingText :text="brandFirst[0]" /><span><InternalHeadingText :text="brandFirst[1]" /></span></span><br />
      <span data-brand-heading="brandEnglishTitleSecond" style="color:inherit" :class="{'is-focused':highlighted('copy.brandEnglishTitleSecond')}"><span><InternalHeadingText :text="brandSecond[0]" /></span><InternalHeadingText :text="brandSecond[1]" /></span>
     </h3>
     <p data-brand-heading="text11" :class="{'is-focused':highlighted('copy.text11')}">{{ brandHeadings.text11 }}</p>
    </header>
    <div class="cms-builders-brand-cards">
     <div v-for="(card,index) in builderBrands" :key="card.id" :data-builder-brand="card.id" class="cms-builders-brand-card" :class="[card.type==='project'?'cms-builders-project-card':'cms-builders-coming-soon',{'is-focused':brandFocus(card,index)||card.type==='project'&&(highlighted('copy.field12')||highlighted('copy.field13'))||card.type!=='project'&&highlighted('copy.field14')}]">
      <AdminThumbnail :src="card.image" :alt="card.type==='project'?buildersCopy.field12:buildersCopy.field14" />
      <template v-if="card.type==='project'"><AdminThumbnail v-if="card.logo" :src="card.logo" :alt="buildersCopy.field13" class="cms-builders-card-logo" contain /><span class="cms-builders-card-caption"><span><strong>{{ card.title }}</strong><br />{{ card.subtitle }}</span><ArrowRight :size="14" aria-hidden="true" /></span></template>
      <strong v-else><span :class="{'is-focused':highlighted('copy.text15')}">{{ buildersCopy.text15 }}</span><br /><span :class="{'is-focused':highlighted('copy.text16')}">{{ buildersCopy.text16 }}</span></strong>
     </div>
    </div>
   </div>
   <div v-else-if="scene.kind==='builders-strengths'" class="cms-scene-builders-strengths">
    <header>
     <InternalSectionPill tone="dark" data-builder-common="copy.strengthsLabel" :class="{'is-focused':highlighted('copy.strengthsLabel')}">{{ strengthsHeading.strengthsLabel }}</InternalSectionPill>
     <h3>
      <b data-builder-common="copy.strengthsChineseTitle" :class="{'is-focused':highlighted('copy.strengthsChineseTitle')}">{{ strengthsHeading.strengthsChineseTitle }}</b>
      <span data-builder-common="copy.strengthsEnglishTitleFirst" :class="{'is-focused':highlighted('copy.strengthsEnglishTitleFirst')}">{{ strengthsHeading.strengthsEnglishTitleFirst }}</span><br />
      <span data-builder-common="copy.strengthsEnglishTitleSecond" :class="{'is-focused':highlighted('copy.strengthsEnglishTitleSecond')}">{{ strengthsHeading.strengthsEnglishTitleSecond }}</span>
     </h3>
     <p data-builder-common="copy.strengthsIntro" :class="{'is-focused':highlighted('copy.strengthsIntro')}">{{ strengthsHeading.strengthsIntro }}</p>
    </header>
    <AdminThumbnail v-if="strengthItem?.background" class="cms-builders-strength-image" :src="strengthItem.background" :alt="builderStrengthImageAlt(strengthIndex)" />
    <div v-if="strengthItem" class="cms-builders-strength-stat" :data-builder-strength="strengthIndex" :class="{'is-focused':selected?.path==='strengths'&&!focusedField?.startsWith('copy.')}">
     <p>{{ strengthItem.lines[1]?.replaceAll('\n','') }}</p>
     <strong>{{ strengthItem.value.join(strengthIndex===0?'+':'') }}</strong>
     <p>{{ strengthItem.lines[0] }}<br />{{ strengthItem.lines[2] }}</p>
    </div>
   </div>
   <div v-else-if="scene.kind==='builders-home-one'" class="cms-scene-home-one">
    <figure v-for="(asset,index) in homeOneAssets" :data-builder-common="'copy.'+asset.imageKey" :key="asset.imageKey" :class="{'is-focused':highlighted('copy.'+asset.imageKey)||highlighted('copy.'+asset.altKey)}">
     <figcaption>{{ asset.label }}</figcaption>
     <AdminThumbnail :src="asset.src" :alt="asset.alt" class="cms-home-one-image" :class="{'cms-home-one-montage':index===1}" :contain="index===1" />
    </figure>
    <div class="cms-home-one-service-grid">
     <article v-for="(service,index) in homeOneServices" :data-builder-service="index" :key="index" :class="{'is-focused':selected?.path==='services'&&selected.index===index&&(!focusedField||focusedField==='services'||focusedField.startsWith('services.'))}">
      <h3><Check :size="15" aria-hidden="true" /><InternalHeadingText :text="service.title" /></h3>
      <p v-for="(line,lineIndex) in service.copy" :key="lineIndex">{{ line }}</p>
     </article>
    </div>
   </div>
   <div v-else-if="scene.kind==='builders-icare'&&buildersCopy?.field28" class="cms-scene-builders-icare" data-builder-common="copy.field28" role="region" :aria-label="buildersCopy.text24" :class="{'is-focused':['copy.text24','copy.field28','copy.field29'].includes(focusedField||'')}">
    <AdminThumbnail :src="buildersCopy.field28" :alt="buildersCopy.field29" contain />
   </div>
   <div v-else-if="scene.kind==='builders-appointment'&&buildersCopy" class="cms-builder-appointment-preview">
    <header class="cms-builder-appointment-heading">
     <InternalSectionPill data-builder-common="copy.text33" :class="{'is-focused':highlighted('copy.text33')}">{{ buildersCopy.text33 }}</InternalSectionPill>
     <h3>
      <span class="cms-appointment-eyebrow" data-builder-common="copy.appointmentEyebrow" :class="{'is-focused':highlighted('copy.appointmentEyebrow')}">{{ appointmentHeading.eyebrow }}</span>
      <b data-builder-common="copy.appointmentChineseTitle" :class="{'is-focused':highlighted('copy.appointmentChineseTitle')}"><InternalHeadingText :text="appointmentHeading.chinese" /></b>
      <span data-builder-common="copy.appointmentEnglishTitleFirst" :class="{'is-focused':highlighted('copy.appointmentEnglishTitleFirst')}"><InternalHeadingText :text="appointmentHeading.firstText" /><strong><InternalHeadingText :text="appointmentHeading.firstAccent" /></strong></span><br />
      <span data-builder-common="copy.appointmentEnglishTitleSecond" :class="{'is-focused':highlighted('copy.appointmentEnglishTitleSecond')}"><strong><InternalHeadingText :text="appointmentHeading.secondAccent" /></strong><InternalHeadingText :text="appointmentHeading.secondText" /></span>
     </h3>
    </header>
    <div class="cms-builder-appointment-grid">
     <div class="cms-appointment-pavilion">
      <h4>
       <span data-builder-common="copy.text38" :class="{'is-focused':highlighted('copy.text38')}">{{ buildersCopy.text38 }}</span><br />
       <span data-builder-common="copy.text39" :class="{'is-focused':highlighted('copy.text39')}">{{ buildersCopy.text39 }}</span>
      </h4>
      <p data-builder-common="copy.text40" :class="{'is-focused':highlighted('copy.text40')}">{{ buildersCopy.text40 }}</p>
      <dl v-if="appointmentPavilion" class="cms-scene-details">
       <dt data-builder-common="copy.text41" :class="{'is-focused':highlighted('copy.text41')}"><MapPin :size="13" aria-hidden="true" />{{ buildersCopy.text41 }}</dt><dd>{{ appointmentPavilion.address }}</dd>
       <dt data-builder-common="copy.text42" :class="{'is-focused':highlighted('copy.text42')}"><Clock3 :size="13" aria-hidden="true" />{{ buildersCopy.text42 }}</dt><dd>{{ appointmentPavilion.hours }}</dd>
      </dl>
      <div v-if="appointmentPavilion" class="cms-appointment-tabs">
       <span v-for="pavilion in appointmentPavilions" :key="pavilion.id" :class="{'is-active':pavilion.id===appointmentPavilion.id}">{{ pavilion.name.replace('館','') }}</span>
      </div>
      <AdminThumbnail v-if="appointmentPavilion?.image" :src="appointmentPavilion.image" :alt="appointmentPavilion.alt" />
     </div>
     <InternalBuilderAppointmentForm preview />
    </div>
   </div>
   <div v-else-if="block?.id==='builder-series:品牌承諾導覽卡片'&&builderSeriesCopy" class="cms-builder-series-hero">
    <AdminThumbnail :src="builderSeriesCopy.field1" alt="品牌主視覺位置參照" class="cms-builder-series-background" />
    <div class="cms-builder-commitment-target" :class="{'is-focused':focusedField==='copy.field12'}">
     <AdminThumbnail :src="builderSeriesCopy.field13" :alt="builderSeriesCopy.field14" data-builder-common="copy.field13" :class="{'is-focused':['copy.field13','copy.field14'].includes(focusedField||'')}" />
     <div><strong data-builder-common="copy.text15" :class="{'is-focused':highlighted('copy.text15')}">{{ builderSeriesCopy.text15 }}</strong><p data-builder-common="copy.text16" :class="{'is-focused':highlighted('copy.text16')}">{{ builderSeriesCopy.text16 }}</p><small data-builder-common="copy.text17" :class="{'is-focused':highlighted('copy.text17')}">{{ builderSeriesCopy.text17 }}</small></div>
    </div>
   </div>
   <div v-else-if="block?.id==='builder-series:品牌優勢'&&builderSeriesCopy" class="cms-builder-common-section">
    <h3><span data-builder-common="copy.text18" :class="{'is-focused':highlighted('copy.text18')}">{{ builderSeriesCopy.text18 }}</span><br /><em data-builder-common="copy.text19" :class="{'is-focused':highlighted('copy.text19')}">{{ builderSeriesCopy.text19 }}</em></h3>
    <p data-builder-common="copy.text20" :class="{'is-focused':highlighted('copy.text20')}">{{ builderSeriesCopy.text20 }}</p><p data-builder-common="copy.text21" :class="{'is-focused':highlighted('copy.text21')}">{{ builderSeriesCopy.text21 }}</p>
    <div class="cms-builder-advantage-photo"><AdminThumbnail :src="builderSeriesCopy.field22" :alt="builderSeriesCopy.field23" data-builder-common="copy.field22" :class="{'is-focused':['copy.field22','copy.field23'].includes(focusedField||'')}" />
    <div class="cms-scene-buttons"><span data-builder-common="copy.text25" :class="{'is-focused':['copy.text25','copy.field24'].includes(focusedField||'')}">{{ builderSeriesCopy.text25 }}<ArrowRight :size="13" /></span></div></div>
   </div>
   <div v-else-if="block?.id==='builder-series:品牌系列'&&builderSeriesCopy" class="cms-builder-common-section">
    <InternalSectionPill data-builder-common="copy.text26" :class="{'is-focused':highlighted('copy.text26')}">{{ builderSeriesCopy.text26 }}</InternalSectionPill>
    <h3><b data-builder-common="copy.seriesChineseTitle" :class="{'is-focused':highlighted('copy.seriesChineseTitle')}">{{ builderCollectionHeading.seriesChineseTitle }}</b><br /><span data-builder-common="copy.seriesEnglishTitleFirst" :class="{'is-focused':highlighted('copy.seriesEnglishTitleFirst')}"><InternalHeadingText :text="builderCollectionFirst[0]" /><em><InternalHeadingText :text="builderCollectionFirst[1]" /></em></span><br /><span data-builder-common="copy.seriesEnglishTitleSecond" :class="{'is-focused':highlighted('copy.seriesEnglishTitleSecond')}"><em><InternalHeadingText :text="builderCollectionSecond[0]" /></em><InternalHeadingText :text="builderCollectionSecond[1]" /></span></h3>
    <p data-builder-common="copy.text29" :class="{'is-focused':highlighted('copy.text29')}">{{ builderSeriesCopy.text29 }}</p>
    <div class="cms-builder-series-cards"><article v-for="(item,index) in bodies['view-pages-builders-sakura-kitchen']?.series||[]" :key="index" :data-builder-series="index" :class="{'is-focused':selected?.path==='series'&&selected.index===index&&!focusedField?.startsWith('copy.')}"><AdminThumbnail :src="item.image" :alt="item.name" /><strong>{{ item.name }}</strong><small v-if="item.subtitle">{{ item.subtitle }}</small></article></div>
    <div class="cms-scene-buttons"><span data-builder-common="copy.text31" :class="{'is-focused':['copy.text31','copy.field30'].includes(focusedField||'')}">{{ builderSeriesCopy.text31 }}<ArrowRight :size="13" /></span></div>
   </div>
   <div v-else-if="scene.kind==='builder-series-hero'&&builderSeriesCopy" class="cms-builder-series-hero" role="region" :aria-label="builderSeriesCopy.text3" :class="{'is-focused':['copy.field1','copy.field2','copy.text3'].includes(focusedField||'')}">
    <AdminThumbnail :src="builderSeriesCopy.field1" :alt="builderSeriesCopy.field2" class="cms-builder-series-background" />
    <div class="cms-builder-series-brand">
     <AdminThumbnail :src="builderSeriesCopy.field4" :alt="builderSeriesCopy.field5" :class="{'is-focused':highlighted('copy.field4')||highlighted('copy.field5')}" contain />
     <AdminThumbnail :src="builderSeriesCopy.field6" :alt="builderSeriesCopy.field7" :class="{'is-focused':highlighted('copy.field6')||highlighted('copy.field7')}" contain />
     <p data-builder-common="copy.text8" :class="{'is-focused':highlighted('copy.text8')}">{{ builderSeriesCopy.text8 }}</p>
     <span class="cms-builder-series-booking" :class="{'is-focused':['copy.field9','copy.text10','copy.text11'].includes(focusedField||'')}">{{ builderSeriesCopy.text10 }}<br />{{ builderSeriesCopy.text11 }}</span>
    </div>
   </div>
   <div v-else-if="scene.kind==='download-catalogue'&&cataloguePageCopy" class="cms-builder-catalogue-cards cms-download-catalogue-cards">
    <article v-for="(item,index) in catalogueCards" :key="item.value.id">
     <div class="cms-builder-catalogue-cover">
      <AdminThumbnail :src="item.image" :alt="item.title+'封面'" :class="{'is-focused':highlighted(catalogueItemPath(item.value.id)+'.cover')}" />
      <a v-if="item.value.pdfUrl" :href="cataloguePreviewHref(productCataloguePdfUrl(item.value))" target="_blank" rel="noopener noreferrer" class="cms-button" :class="{'is-focused':index===0&&highlighted('copy.text3')||highlighted(catalogueItemPath(item.value.id)+'.pdfUrl')}">{{ cataloguePageCopy.text3 }} <ArrowUpRight :size="14" aria-hidden="true" /></a>
     </div>
     <div class="cms-builder-catalogue-title">
      <h3 :class="{'is-focused':highlighted(catalogueItemPath(item.value.id)+'.title')&&(!isProductCatalogue||item.value.id!=='kitchenware-2026')||item.value.id==='kitchenware-2026'&&highlighted('copy.kitchenwareTitle')}">{{ item.title }}</h3>
      <a v-if="item.value.pdfUrl" :href="'/api/catalogues/'+item.value.id" :download="item.value.downloadFilename||item.value.id+'.pdf'" class="cms-button" :class="{'is-focused':index===0&&highlighted('copy.text4')||highlighted(catalogueItemPath(item.value.id)+'.pdfUrl')}"><Download :size="14" aria-hidden="true" />{{ cataloguePageCopy.text4 }}</a>
     </div>
     <p :class="{'is-focused':highlighted(catalogueItemPath(item.value.id)+'.description')}">{{ item.value.description }}</p>
    </article>
   </div>
   <AdminProductCarePreview v-else-if="scene.kind==='product-care'&&productCatalogueCopy" :copy="productCatalogueCopy" :categories="bodies['data-productCatalogues']?.PRODUCT_CARE_CATEGORIES||[]" :selected="selected" :focused-field="focusedField" />
   <div v-else-if="scene.kind==='builder-catalogue-cards'&&builderCatalogueCopy" class="cms-builder-catalogue-cards">
    <article v-for="item in scene.items" :key="item.value.id">
     <div class="cms-builder-catalogue-cover">
      <AdminThumbnail :src="item.image" :alt="item.value.description+'封面'" />
      <a v-if="item.value.pdfUrl" :href="item.value.pdfUrl" target="_blank" rel="noopener noreferrer" class="cms-button" data-builder-common="copy.previewButtonText" :class="{'is-focused':highlighted('copy.previewButtonText')||highlighted(builderCatalogueItemPath(item.value.id)+'.pdfUrl')}">{{ builderCataloguePreviewText(builderCatalogueCopy,item.value) }} <ArrowUpRight :size="14" aria-hidden="true" /></a>
     </div>
     <div class="cms-builder-catalogue-title">
      <h3>{{ item.title }}</h3>
      <a v-if="item.value.pdfUrl" :href="item.value.pdfUrl" download class="cms-button" data-builder-common="copy.text3" :class="{'is-focused':highlighted('copy.text3')}"><Download :size="14" aria-hidden="true" />{{ builderCatalogueCopy.text3 }}</a>
     </div>
     <p>{{ item.value.description }}</p>
    </article>
    <p class="cms-builder-catalogue-notice">
     <span :data-builder-common="'copy.'+key" v-for="(_,key) in builderCatalogueNoticeFields" :key="key" :class="{'is-focused':highlighted('copy.'+key)}">{{ builderCatalogueNotice(builderCatalogueCopy,key) }}</span>
    </p>
   </div>
   <div v-else-if="scene.kind==='franchise-news'" class="cms-scene-franchise-news">
    <span class="cms-franchise-news-eyebrow" data-news-heading="text58" :class="{'is-focused':highlighted('copy.text58')}">{{ newsHeading.text58 }}</span>
    <small data-news-heading="newsEnglishLead" :class="{'is-focused':highlighted('copy.newsEnglishLead')}">{{ newsHeading.newsEnglishLead }}</small>
    <h3 data-news-heading="newsChineseTitle" :class="{'is-focused':highlighted('copy.newsChineseTitle')}">{{ newsHeading.newsChineseTitle }}</h3>
    <p class="cms-franchise-news-heading"><span data-news-heading="newsEnglishTitleFirst" :class="{'is-focused':highlighted('copy.newsEnglishTitleFirst')}">{{ newsHeading.newsEnglishTitleFirst }}</span><br /><span data-news-heading="newsEnglishTitleSecond" :class="{'is-focused':highlighted('copy.newsEnglishTitleSecond')}">{{ newsHeading.newsEnglishTitleSecond }}</span></p>
    <ol v-if="scene.items.length">
     <li v-for="item in scene.items" :key="item.id" :data-news-article="item.id" :class="{'is-focused':item.id===selected?.value?.id}">
      <span>{{ item.title }}</span><ArrowRight :size="16" aria-hidden="true" />
     </li>
    </ol>
    <p v-else class="cms-field-help">目前沒有顯示中的加盟文章。</p>
    <div class="cms-scene-buttons"><span data-news-more :class="{'is-focused':highlighted('copy.text63')||highlighted('copy.field62')}">{{ franchiseDownloadCard?.text63 }}<ArrowRight :size="13" /></span></div>
   </div>
   <div v-else-if="scene.kind==='news-overview'" class="cms-scene-news-overview">
    <article v-for="item in scene.items" :key="item.title">
     <AdminThumbnail v-if="item.image" :src="item.image" :alt="item.title+'封面'" />
     <div>
      <small v-if="item.value?.summary">{{ item.value.summary.categoryLabel }} · {{ item.value.summary.displayDate || item.value.summary.publishedAt }}</small>
      <h3>{{ item.title }}</h3>
      <p v-if="itemText(item)">{{ itemText(item) }}</p>
     </div>
    </article>
   </div>
   <div v-else-if="newsOverviewEntryActive" class="cms-news-category-preview cms-news-overview-entry-preview">
    <p class="cms-field-help" role="status">正在編輯：總覽入口</p>
    <div class="cms-scene-news-meta"><span data-news-overview-entry class="is-focused">{{ overviewEntry.label }}</span><span>{{ presentation?.overviewEntryCategory }}</span></div>
    <h3 v-if="presentation?.samples?.[0]" class="cms-scene-news-title">{{ presentation.samples[0].title }}</h3>
    <AdminThumbnail v-if="presentation?.samples?.[0]?.image" :src="presentation.samples[0].image" :alt="presentation.samples[0].title+'封面'" class="cms-scene-wide-image" />
   </div>
   <div v-else-if="block?.id==='news:頁面共用設定'" class="cms-news-category-preview">
    <p class="cms-field-help" role="status">{{ newsCategoryEditing }}</p>
    <div class="cms-scene-news-recent">
    <figure v-if="presentation?.samples?.[0]" class="cms-scene-news-recent-main">
     <AdminThumbnail :src="presentation.samples[0].image" :alt="presentation.samples[0].title+'封面'" />
     <figcaption>{{ presentation.samples[0].title }}</figcaption>
    </figure>
    <div class="cms-scene-news-recent-sidebar">
     <h3 data-news-category-title :class="{'is-focused':newsCategoryTitleActive}">{{ bodies['view-pages-news-index']?.copy?.text3 }}</h3>
     <div class="cms-scene-buttons" aria-label="消息分類標籤的位置示意">
      <span v-for="(category,index) in bodies['view-pages-news-index']?.newsCategories||[]" :key="index" :class="{'is-focused':!newsCategoryTitleActive&&(focusedField?.startsWith('newsCategories.'+index+'.')||selected?.path==='newsCategories'&&selected.index===index)}">{{ category.label }}</span>
     </div>
    </div>
    </div>
   </div>
   <div v-else-if="scene.kind==='news-recent'" class="cms-scene-news-recent">
    <figure v-if="presentation?.samples?.[0]" class="cms-scene-news-recent-main">
     <AdminThumbnail :src="presentation.samples[0].image" :alt="presentation.samples[0].title+'封面'" />
     <figcaption>{{ presentation.samples[0].title }}</figcaption>
    </figure>
    <div class="cms-scene-news-recent-sidebar">
     <h3 :class="{'is-focused':highlighted('copy.text4')}">{{ bodies['view-pages-news-index']?.copy?.text4 || block.name }}</h3>
     <ol v-if="scene.items.length">
      <li v-for="item in scene.items" :key="item.id" :class="{'is-selected':item.id===selected?.value?.id}" :aria-current="item.id===selected?.value?.id?'true':undefined">
       <AdminThumbnail :src="item.image" :alt="item.title+'封面'" />
       <div><small v-if="item.date">{{ item.date }}</small><strong>{{ item.title }}</strong><small v-if="item.enabled===false">更新官網後隱藏</small></div>
      </li>
     </ol>
     <p v-else class="cms-field-help">官網側欄目前沒有文章。</p>
    </div>
   </div>
   <header v-else-if="cataloguePageCopy&&['hero','page-breadcrumb'].includes(scene.kind)" class="cms-scene-news-hero cms-builder-catalogue-hero">
    <AdminThumbnail v-if="scene.contextImage" :src="scene.contextImage" :alt="pageTitle+'頁首照片'" />
    <div>
     <strong :class="{'is-focused':highlighted('copy.text1')}">{{ cataloguePageCopy.text1 }}</strong>
     <p aria-label="麵包屑">
      <template v-for="(label,key,index) in catalogueTrail" :key="key">
       <span v-if="index" aria-hidden="true"> / </span>
       <span :class="{'is-focused':highlighted('copy.'+key)}">{{ label }}</span>
      </template>
     </p>
    </div>
   </header>
   <template v-else-if="caseHeader">
    <header class="cms-scene-news-hero cms-store-case-header">
     <AdminThumbnail v-if="scene.contextImage" :src="scene.contextImage" alt="門市案例頁首背景" />
     <div><strong v-if="storeDetails?.copy?.heroTitle" :class="{'is-focused':highlighted('copy.heroTitle')}">{{ storeDetails.copy.heroTitle }}</strong><p><template v-for="(label,key,index) in caseHeaderTrail" :key="key"><span v-if="index" aria-hidden="true"> / </span><span :class="{'is-focused':highlighted('copy.'+key)}">{{ label }}</span></template></p></div>
    </header>
    <p v-if="!storeDetails?.copy?.heroTitle&&scene.kind==='case-header'" class="cms-field-help">目前頁首只顯示位置導覽。填寫標題後，會顯示在導覽上方。</p>
    <p v-if="scene.kind==='case-breadcrumb'" class="cms-field-help">從設計靈感進入時，中間的連結會保留設計靈感及原本的篩選條件。</p>
   </template>
   <template v-else-if="scene.kind==='page-breadcrumb'">
    <header class="cms-scene-news-hero">
     <AdminThumbnail v-if="scene.contextImage" :src="scene.contextImage" :alt="pageTitle+'頁首照片'" />
     <div>
      <strong>{{ block?.id==='about:麵包屑編輯設定'?aboutPageCopy(trailCopy).heroTitle:block?.id==='privacy:麵包屑編輯設定'?trailCopy?.field1:trailCopy?.text1 }}</strong>
      <p><span :class="{'is-focused':highlighted('copy.breadcrumbHome')}">{{ pageTrail.breadcrumbHome }}</span> / <template v-if="['news-activities:麵包屑編輯設定','news-latest:麵包屑編輯設定','news-video:麵包屑編輯設定'].includes(block?.id)"><span :class="{'is-focused':highlighted('copy.breadcrumbParent')}">{{ block?.id==='news-latest:麵包屑編輯設定'?pageTrail.breadcrumbParent:'優惠消息' }}</span> / </template><span :class="{'is-focused':highlighted('copy.breadcrumbList')}">{{ pageTrail.breadcrumbList }}</span></p>
     </div>
    </header>
    <p class="cms-field-help">{{ block?.id==='about:麵包屑編輯設定'?'可調整關於我們頁首的導覽文字，首頁連結仍返回首頁。':block?.id==='privacy:麵包屑編輯設定'?'編輯隱私權政策頁首的導覽文字；首頁連結仍返回首頁。':block?.id==='service:麵包屑編輯設定'?'編輯服務流程主視覺標題下方的導覽文字；首頁連結仍返回首頁，服務流程為目前頁面。':block?.id==='news:麵包屑編輯設定'?'編輯優惠消息總覽主視覺下方的導覽文字；首頁連結仍返回首頁，文章內頁維持原設定。':block?.id==='news-activities:麵包屑編輯設定'?'編輯優惠活動列表的導覽文字；首頁連結仍返回首頁，中間的優惠消息連結及文章內頁維持原設定。':block?.id==='news-latest:麵包屑編輯設定'?'編輯最新消息列表與文章內頁共用的導覽文字；首頁、優惠消息及分類返回連結維持原路徑。':block?.id==='news-video:麵包屑編輯設定'?'編輯媒體影音列表的導覽文字；首頁連結仍返回首頁，中間的優惠消息連結及文章內頁維持原設定。':block?.id==='stores:麵包屑編輯設定'?'編輯案例門市列表上方的導覽文字；首頁連結仍返回首頁。':isCatalogueTrail?'從系列內頁進入型錄時，中間會顯示該系列的返回連結。':'列表與文章會使用同一組導覽文字。' }}</p>
   </template>
   <template v-else-if="scene.kind==='breadcrumb'||scene.kind==='news-shared'">
    <header v-if="scene.kind==='breadcrumb'" class="cms-scene-news-hero">
     <AdminThumbnail v-if="breadcrumb.image" :src="breadcrumb.image" alt="文章頁首背景" />
     <div>
      <strong :class="{'is-focused':highlighted('copy.text1')}">{{ breadcrumb.title }}</strong>
      <p v-if="breadcrumb.trail"><span :class="{'is-focused':highlighted('copy.breadcrumbHome')}">{{ breadcrumb.trail.breadcrumbHome }}</span> / <span :class="{'is-focused':highlighted('copy.breadcrumbParent')}">{{ breadcrumb.trail.breadcrumbParent }}</span> / <span :class="{'is-focused':highlighted('copy.breadcrumbList')}">{{ breadcrumb.trail.breadcrumbList }}</span></p>
      <p v-else>首頁 / 優惠消息 / {{ pageTitle }}</p>
     </div>
    </header>
    <div v-if="(!breadcrumb.trail||scene.kind==='news-shared')&&block?.sharedGroup!=='文章底部的分類選單'" class="cms-scene-news-meta">
     <span v-for="category in breadcrumb.categories" :key="category.path" :class="{'is-focused':highlighted(category.path)||highlighted(category.destination)}">{{ category.value }}</span>
     <time v-if="breadcrumb.article?.date">{{ breadcrumb.article.date }}</time>
    </div>
    <h3 v-if="breadcrumb.article?.title" class="cms-scene-news-title">{{ breadcrumb.article.title }}</h3>
    <AdminThumbnail v-if="breadcrumb.article?.image" :src="breadcrumb.article.image" :alt="breadcrumb.article.alt" class="cms-scene-wide-image" />

   </template>
   <template v-else-if="scene.kind==='hero'">
    <div class="cms-scene-hero"><AdminThumbnail v-if="scene.image||scene.contextImage" :src="scene.image||scene.contextImage" :alt="block?.name+'主圖片位置'" :class="{'is-focused':highlighted('images.asset_7692def0')||scene.media.some((f:any)=>highlighted(f.path)&&f.image===scene.image)}" /><div class="cms-scene-hero-copy"><span v-for="f in eyebrows" :data-builder-common="f.path" :key="f.path" :class="{'is-focused':highlighted(f.path)}">{{ f.value }}</span><h3 v-for="f in headings" :data-builder-common="f.path" :key="f.path" :class="{'is-focused':highlighted(f.path)}">{{ f.value }}</h3><h3 v-if="!headings.length">{{ scene.title }}</h3><p v-for="f in captions.slice(0,2)" :data-builder-common="f.path" :key="f.path" :class="{'is-focused':highlighted(f.path)}">{{ f.value }}</p></div></div>
   </template>
   <template v-else>
    <header v-if="scene.fixedAction" class="cms-scene-heading">
     <small v-if="scene.catalogue">{{ scene.catalogue.catalogueLabel }}</small>
     <h3>{{ scene.catalogueTitle||'延伸閱讀' }}</h3>
     <strong v-if="scene.catalogue">{{ scene.catalogue.catalogueFirst }}<br>{{ scene.catalogue.catalogueLast }}</strong>
     <div class="cms-scene-buttons"><span :class="{'is-focused':scene.destination&&highlighted(scene.destination.path)||highlighted('copy.moreDestination')}">{{ scene.fixedAction }}<ArrowRight :size="13" /></span></div>
    </header>
    <header v-else-if="seriesHeading" class="cms-scene-series-heading" :class="{'cms-scene-services-heading':block?.id==='home:廚房產品'}">
     <template v-for="f in seriesHeading" :key="f.path">
      <small v-if="f.path==='copy.englishLabel'" class="cms-series-heading-label" :class="{'is-focused':highlighted(f.path)}">{{ f.value }}</small>
      <small v-else-if="f.path==='copy.englishLead'" :class="{'is-focused':highlighted(f.path)}">{{ f.value }}</small>
      <h3 v-else-if="f.path==='copy.chineseTitle'" :class="{'is-focused':highlighted(f.path)}">{{ f.value }}</h3>
      <strong v-else :class="{'is-focused':highlighted(f.path)}">{{ f.value }}</strong>
     </template>
    </header>
    <header v-else-if="serviceIntro" class="cms-service-intro-heading">
     <small :class="{'is-focused':highlighted('copy.englishLabel')}">{{ serviceIntro.englishLabel }}</small>
     <div><h3 :class="{'is-focused':highlighted('copy.text2')}">{{ bodies[serviceHeadingDocument]?.copy?.text2 }}</h3><strong :class="{'is-focused':highlighted('copy.englishTitle')}">{{ serviceIntro.englishTitle }}</strong><p :class="{'is-focused':highlighted('copy.text6')}">{{ bodies[serviceHeadingDocument]?.copy?.text6 }}</p></div>
    </header>
    <header v-else-if="!['franchise-marketing','franchise-invitation','franchise-advantages','franchise-partners'].includes(scene.kind)&&(headings.length||eyebrows.length)" class="cms-scene-heading"><small v-for="f in eyebrows" :key="f.path" :class="{'is-focused':highlighted(f.path)}">{{ f.value }}</small><h3 v-for="f in headings" :key="f.path" :class="{'is-focused':highlighted(f.path)}">{{ f.value }}</h3></header>
    <template v-if="scene.kind==='filter'">
     <div class="cms-scene-filter">
      <strong :class="{'is-focused':highlighted('copy.text3')}">{{ bodies['view-pages-gallery-index']?.copy?.text3 }}</strong>
      <span :class="{'is-focused':highlighted('copy.text4')}">{{ bodies['view-pages-gallery-index']?.copy?.text4 }}</span>
      <span v-for="[region] in regions" :key="region" :class="{'is-focused':block?.storeRegion===region}">{{ region }}</span>
     </div>
     <div class="cms-scene-filter">
      <strong :class="{'is-focused':highlighted('copy.text5')}">{{ bodies['view-pages-gallery-index']?.copy?.text5 }}</strong>
      <span v-for="(city,index) in filterCities" :key="index" :class="{'is-focused':block?.storeRegion&&selected?.index===index}">{{ city }}</span>
     </div>
     <AdminThumbnail v-if="filterImage" :src="filterImage" :alt="block?.name+'下方的門市清單位置'" class="cms-scene-wide-image" />
    </template>
    <template v-else-if="scene.kind==='results'"><p v-for="f in scene.text" :key="f.path" class="cms-scene-result" :class="{'is-focused':highlighted(f.path)}"><Search :size="18" aria-hidden="true" />{{ (bodies['data-storeCases']?.storeCases?.length||0)+f.value }}</p><AdminThumbnail v-if="presentation?.specialImage" :src="presentation.specialImage" :alt="pageTitle+'搜尋結果第一張案例照片'" class="cms-scene-wide-image" /></template>
    <template v-else-if="scene.kind==='empty'"><div class="cms-scene-empty"><Search :size="25" /><p v-for="f in captions" :key="f.path" :class="{'is-focused':highlighted(f.path)}">{{ f.value }}</p></div></template>
    <template v-else-if="scene.kind==='navigation'||scene.kind==='footer'"><div class="cms-scene-navigation" :class="{'is-footer':scene.kind==='footer'}"><h3 v-if="selected">{{ selected.caption }}</h3><div v-if="links.length" class="cms-scene-link-grid"><span v-for="(link,index) in links" :key="index">{{ link.label||link.title }}<ArrowRight :size="12" /></span></div><p v-for="f in captions" :key="f.path" :class="{'is-focused':highlighted(f.path)}">{{ f.value }}</p><div v-if="media.length" class="cms-scene-nav-media"><AdminThumbnail v-for="f in media" :key="f.path" :src="f.image" :alt="f.label" :class="{'is-focused':highlighted(f.path)}" contain /></div><AdminThumbnail v-else-if="scene.image" :src="scene.image" :alt="block?.name+'導覽位置圖'" contain /></div></template>
    <template v-else-if="scene.kind==='faq'"><AdminThumbnail v-if="scene.image" :src="scene.image" :alt="block?.name+'問答位置圖'" class="cms-scene-small-image" /><h3 v-if="selected" class="cms-scene-item-title">{{ selected.caption }}</h3><div v-for="(item,index) in scene.questions" :key="index" class="cms-scene-question"><strong>{{ item.question||item.title||item.label }}</strong><Plus :size="15" /><p v-if="index===0">{{ item.answer||item.intro }}</p></div></template>
    <template v-else-if="scene.kind==='form'"><AdminThumbnail v-if="scene.image||scene.contextImage" :src="scene.image||scene.contextImage" :alt="block?.name+'表單與聯絡資訊位置圖'" class="cms-scene-wide-image" /><p v-for="f in captions" :key="f.path" :class="{'is-focused':highlighted(f.path)}">{{ f.value }}</p><div class="cms-scene-form-fields" aria-label="官網表單填寫位置示意"><span v-for="name in ['聯絡人','聯絡電話','建設公司','電子信箱']" :key="name">{{ name }}<i /></span></div></template>
    <template v-else-if="scene.kind==='map'||scene.kind==='stores'">
     <p v-if="block?.id==='home:全台門市據點'" class="cms-scene-map-label"><MapPin :size="17" aria-hidden="true" /> 官網地圖旁的門市資料</p>
     <article v-for="(store,index) in previewStores" :key="store.name" class="cms-scene-store-card">
      <AdminThumbnail v-if="store.image" :src="store.image" :alt="store.name+(block?.id==='store-cases:案例管理'?'案例照片':'照片')" class="cms-scene-wide-image" :class="{'cms-scene-case-photo':block?.id==='store-cases:案例管理'}" />
      <h3 class="cms-scene-item-title">{{ store.name }}</h3>
      <p v-if="store.address">{{ store.address }}</p><p v-if="store.hours">{{ store.hours }}</p><p v-if="store.phone">{{ store.phone }}</p>
      <div v-if="block?.id==='pavilions:品牌館地址與時間'" class="cms-scene-buttons"><span :class="{'is-focused':index===0&&highlighted('copy.bookingDestination')}">立即預約<ArrowRight :size="13" /></span></div>
     </article>
     <dl v-if="scene.kind==='map'&&regions.length" class="cms-scene-details"><template v-for="[region,cities] in regions" :key="region"><dt>{{ region }}</dt><dd>{{ cities.join('、') }}</dd></template></dl>
     <dl v-if="scene.details.length" class="cms-scene-details"><template v-for="f in scene.details" :key="f.label"><dt>{{ f.label }}</dt><dd>{{ f.value }}</dd></template></dl>
    </template>
    <template v-else-if="scene.kind==='franchise-marketing'">
     <div class="cms-marketing-heading" data-marketing-heading-area>
      <small data-marketing-heading="marketingEnglishLabel" :class="{'is-focused':highlighted('copy.marketingEnglishLabel')}">{{ marketingHeading.marketingEnglishLabel }}</small>
      <div><span data-marketing-heading="marketingEnglishLead" :class="{'is-focused':highlighted('copy.marketingEnglishLead')}">{{ marketingHeading.marketingEnglishLead }}</span> <strong data-marketing-heading="marketingChineseTitle" :class="{'is-focused':highlighted('copy.marketingChineseTitle')}">{{ marketingHeading.marketingChineseTitle }}</strong> <b data-marketing-heading="marketingEnglishTitleFirst" :class="{'is-focused':highlighted('copy.marketingEnglishTitleFirst')}">{{ marketingHeading.marketingEnglishTitleFirst }}</b><br /><b data-marketing-heading="marketingEnglishTitleSecond" :class="{'is-focused':highlighted('copy.marketingEnglishTitleSecond')}">{{ marketingHeading.marketingEnglishTitleSecond }}</b>
      <p data-marketing-intro :class="{'is-focused':highlighted('copy.text42')}">{{ bodies['view-pages-franchising-intro']?.copy?.text42 }}</p></div>
     </div>
     <article v-if="marketingExample" data-marketing-card>
      <AdminThumbnail :src="marketingExample.image" :alt="marketingExample.title" class="cms-scene-wide-image" :class="{'is-focused':marketingFocus('image')}" />
      <small data-marketing-short-title :class="{'is-focused':marketingFocus('shortTitle')}">{{ marketingExample.shortTitle }}</small>
      <h3 data-marketing-title :class="{'is-focused':marketingFocus('title')}">{{ marketingExample.title }}</h3>
     </article>
     <p v-if="marketingFocus('excerpt')" class="cms-scene-a11y">文章摘要不顯示在官網品牌信賴輪播；原內容保留。</p>
    </template>
    <template v-else-if="scene.kind==='franchise-advantages'">
     <p data-advantage-heading="text26" :class="{'is-focused':highlighted('copy.text26')}">{{ advantageHeading.text26 }}</p>
     <h3 v-for="key in ['advantagesChineseTitle','advantagesEnglishTitleFirst','advantagesEnglishTitleSecond']" :key="key" :data-advantage-heading="key" :class="{'is-focused':highlighted('copy.'+key)}">{{ advantageHeading[key] }}</h3>
     <p data-advantage-intro :class="{'is-focused':highlighted('copy.text30')}">{{ bodies['view-pages-franchising-intro']?.copy?.text30 }}</p>
     <article v-if="advantageExample" data-advantage-card>
      <div data-advantage-image style="position:relative" :class="{'is-focused':advantageFocus('image')||advantageFocus('imageAlt')||advantageFocus('badge')}"><AdminThumbnail :src="advantageExample.image" :alt="advantageExample.imageAlt" class="cms-scene-wide-image" style="height:auto;aspect-ratio:1.68/1;object-fit:cover" /><small v-if="advantageExample.badge" style="position:absolute;left:12px;top:12px;border-radius:999px;background:#caa05c;color:#fff;padding:6px 10px">{{ advantageExample.badge }}</small></div>
      <small data-advantage-meta :class="{'is-focused':highlighted('copy.text31')||advantageFocus('number')}">{{ advantageExample.number }}{{ bodies['view-pages-franchising-intro']?.copy?.text31 }}</small>
      <h3 data-advantage-title :class="{'is-focused':advantageFocus('title')}">{{ advantageExample.title }}</h3>
      <p :class="{'is-focused':advantageFocus('summary')}">{{ advantageExample.summary }}</p>
      <ul style="display:grid;grid-template-columns:repeat(auto-fit,minmax(64px,1fr));gap:8px;list-style:none;padding:12px 0 0;border-top:1px solid #e3e3e8"><li v-for="(feature,index) in advantageExample.features" style="display:flex;flex-direction:column;align-items:center;gap:5px;text-align:center" :key="index" :class="{'is-focused':advantageFocus('features.'+index+'.icon')||advantageFocus('features.'+index+'.label')}"><AdminThumbnail :src="feature.icon" :alt="feature.label+'圖示'" style="width:34px;height:34px;object-fit:contain" />{{ feature.label }}</li></ul>
     </article>
    </template>
    <template v-else-if="scene.kind==='franchise-partners'">
    <p :class="{'is-focused':highlighted('copy.partnersEnglishLabel')}" data-partner-heading="partnersEnglishLabel">{{ partnerHeading.partnersEnglishLabel }}</p>
    <h3 v-for="key in ['partnersChineseTitle','partnersEnglishTitleFirst','partnersEnglishTitleSecond']" :key="key" :data-partner-heading="key" :class="{'is-focused':highlighted('copy.'+key)}">{{ partnerHeading[key] }}</h3>
    <div :class="{'is-focused':['franchiseVideoId','copy.partnersChineseTitle'].includes(focusedField||'')}" data-partner-video>
     <InternalFranchiseVideo v-if="partnerVideoId" :key="partnerVideoId" :video-id="partnerVideoId" :title="partnerVideoTitle" />
     <p v-else class="cms-error" role="alert">無法辨識 YouTube 影片，請輸入有效網址或 11 碼影片 ID。目前輸入：{{ bodies['site-visuals']?.franchiseVideoId }}</p>
    </div>
    <article v-if="selected" data-partner-person>
     <blockquote :class="{'is-focused':highlighted('franchiseTestimonials.'+selected.index+'.quote')}">{{ selected.value?.quote }}</blockquote>
     <div style="display:flex;align-items:center;gap:12px"><AdminThumbnail :src="selected.value?.portrait" :alt="selected.value?.name" style="width:64px;height:64px;object-fit:cover" :class="{'is-focused':highlighted('franchiseTestimonials.'+selected.index+'.portrait')}" /><div><strong>{{ selected.value?.name }} {{ selected.value?.role }}</strong><p>{{ selected.value?.tenure }} · {{ selected.value?.store }}</p></div></div>
    </article>
   </template>
   <template v-else-if="scene.kind==='video'"><div v-if="scene.image" class="cms-scene-video" :class="{'is-focused':highlighted('franchiseVideoId')}"><AdminThumbnail :src="scene.image" :alt="block?.name+'影片封面位置'" /><Play :size="32" aria-hidden="true" /></div><h3 v-if="selected" class="cms-scene-item-title">{{ selected.caption }}</h3><p v-if="scene.description">{{ scene.description }}</p></template>
    <template v-else-if="scene.kind==='table'"><div v-if="table" class="cms-scene-table-wrap"><table><thead><tr><th :class="{'is-focused':highlighted('copy.text6')}">{{ bodies['view-pages-knowledge-design-systemcabinet']?.copy?.text6||'材質' }}</th><th v-for="(column,index) in table.columns" :key="index" :class="{'is-focused':highlighted('systemCabinetMaterials.columns.'+index)}">{{ typeof column==='string'?column:column.label }}</th></tr></thead><tbody><tr v-for="row in tableRows" :key="row.index" :data-material-row="row.index"><th scope="row" :class="{'is-focused':highlighted('systemCabinetMaterials.rows.'+row.index+'.label')}">{{ row.label }}</th><td v-for="(cell,i) in row.values" :key="i" :class="{'is-focused':tableValueFocus(row.index,i)}">{{ cell }}</td></tr></tbody></table></div><p v-for="f in captions" :key="f.path" :class="{'is-focused':highlighted(f.path)}">{{ f.value }}</p></template>
    <template v-else-if="scene.kind==='comments'"><p v-for="f in captions" :key="f.path" :class="{'is-focused':highlighted(f.path)}"><MessageSquare :size="18" aria-hidden="true" />{{ f.value }}</p><div class="cms-scene-form-fields"><span>留言內容<i class="is-long" /></span></div></template>
    <template v-else-if="scene.kind==='download'"><div class="cms-scene-download"><Download :size="28" /><p v-for="f in scene.text" :key="f.path" :class="{'is-focused':highlighted(f.path)}">{{ f.value }}</p></div></template>
    <template v-else-if="scene.items.length">
     <AdminThumbnail v-if="scene.mappedImage&&!scene.items.some((item:any)=>item.image)" :src="scene.mappedImage" :alt="block?.name+'官網圖片'" class="cms-scene-wide-image" />
     <div class="cms-scene-cards" :class="{'is-single':scene.items.length===1,'is-logo':scene.kind==='logos','is-catalogue':scene.kind==='catalogue','is-timeline':scene.kind==='timeline','is-step':scene.kind==='steps'}"><article v-for="(item,index) in scene.items" :key="index"><AdminThumbnail v-if="item.image" :src="item.image" :alt="item.title+'對應圖片'" :contain="['logos','products','steps'].includes(scene.kind)" /><small v-if="item.value?.number||item.value?.englishTitle||item.value?.eyebrow">{{ item.value.number||item.value.englishTitle||item.value.eyebrow }}</small><h3>{{ item.title }}</h3><p v-if="itemText(item)">{{ itemText(item) }}</p><ul v-if="knowledgeItem(item)?.bullets.length" class="cms-knowledge-item-bullets" style="list-style:disc;padding-left:20px"><li v-for="(bullet,bulletIndex) in knowledgeItem(item)?.bullets" :key="bulletIndex">{{ bullet }}</li></ul><p v-if="knowledgeItem(item)?.conclusion">{{ knowledgeItem(item)?.conclusion }}</p><p v-if="item.value?.enabled===false" class="cms-scene-paused">此內容目前暫停顯示</p></article></div></template>
    <template v-else><div v-if="media.length>1" class="cms-scene-media-grid"><figure v-for="f in media" :key="f.path" :class="{'is-focused':highlighted(f.path)}"><AdminThumbnail :src="f.image" :alt="f.label+'對應圖片'" /><figcaption>{{ f.label }}</figcaption></figure></div><AdminThumbnail v-else-if="scene.image" :src="scene.image" :alt="block?.name+(scene.image?'對應圖片':'位置示意圖')" class="cms-scene-wide-image" :contain="!scene.image||scene.kind==='logos'" /><dl v-if="scene.details.length" class="cms-scene-details"><template v-for="f in scene.details" :key="f.label"><dt>{{ f.label }}</dt><dd>{{ f.value }}</dd></template></dl></template>
    <div v-if="focusedDestination?.button&&block?.id?.startsWith('knowledge:')&&!scene.fixedAction" class="cms-scene-buttons"><span class="is-focused">{{ focusedDestination.button }}<ArrowRight :size="13" /></span></div>
    <div v-if="!['franchise-marketing','franchise-invitation','franchise-advantages','franchise-partners','filter','results','empty','navigation','footer','form','table','comments','download'].includes(scene.kind)" class="cms-scene-reading"><p v-for="f in captions" :key="f.path" :class="{'is-focused':highlighted(f.path)}">{{ f.value }}</p></div>
   </template>
   <div v-if="block?.id!=='news:頁面共用設定'&&!['builder-series:品牌系列','builder-series:品牌優勢','builder-series:品牌承諾導覽卡片'].includes(block?.id)&&!storeExampleKind&&!['franchise-marketing','franchise-invitation','franchise-news','home-promise','builder-series-hero','builder-catalogue-cards','download-catalogue','product-care','breadcrumb','page-breadcrumb','case-header','case-breadcrumb','news-shared','franchise-support','franchise-download-document','franchise-download-catalogue','franchise-download-breadcrumb','franchise-application','knowledge-related','knowledge-article-label','filter'].includes(scene.kind)&&scene.buttons.length" class="cms-scene-buttons">
    <span v-for="field in scene.buttons" :data-builder-common="field.path" :key="field.path" :class="{'is-focused':highlighted(field.path)}">{{ field.value }}<ArrowRight :size="13" /></span>
   </div>
   <p v-if="!['franchise-marketing','franchise-invitation','franchise-support','franchise-application','franchise-download-document'].includes(scene.kind)&&scene.destination&&(scene.fixedAction||highlighted(scene.destination.path))" class="cms-scene-a11y">前往頁面 <span>{{ destinationTitle }}</span></p>
   <dl v-if="scene.auxiliary.some((f:any)=>highlighted(f.path))" class="cms-scene-details"><template v-for="field in scene.auxiliary.filter((f:any)=>highlighted(f.path))" :key="field.path"><dt>輔助工具使用的說明（官網畫面不顯示）</dt><dd>{{ field.value }}</dd></template></dl>
   <p v-if="!['breadcrumb','page-breadcrumb','case-header','case-breadcrumb','news-shared','inactive','filter'].includes(scene.kind)&&!scene.fixedAction&&!scene.displaySettings.length&&!scene.image&&!scene.items.length&&!scene.texts.length&&!scene.details.length" class="cms-scene-a11y">{{ scene.auxiliary.length?'這是供使用者裝置上的螢幕閱讀器讀取的無障礙標籤，一般畫面不顯示。':'此位置目前沒有可顯示的內容。' }}</p>
  </section>
 </div>
</template>

<style scoped>
.cms-knowledge-article-meta{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:12px 0;}
.cms-knowledge-article-meta>span{max-width:100%;padding:7px 12px;border-radius:24px;background:#caa05c;color:#fff;font-size:12px;line-height:1.5;overflow-wrap:anywhere;}
.cms-knowledge-article-meta>span.is-focused{color:#1c1c1d;}
.cms-knowledge-article-meta time{color:var(--cms-muted);font-size:11px;}
.cms-knowledge-article-label-preview h3{margin:14px 0 24px;font-size:23px;line-height:1.5;overflow-wrap:anywhere;}
</style>
