import {highlightedYears} from './preview-focus.mjs'
import {productDoc,withCatalogueLines} from './shared-copy.mjs'
import {productCataloguePdfUrl} from './product-catalogue.mjs'
export const contentAliases={'data-kitchenGuides':'knowledge-articles','data-kitchenGuideDetails':'knowledge-articles','data-news':'news-articles','data-latestArticles':'news-articles','data-activityArticles':'news-articles','data-mediaVideos':'news-articles'}
export const compareNewsDates=(a,b)=>(b||'').localeCompare(a||'')
export const franchiseNewsIds=['franchise-seminar-2026','kaohsiung-brand-hall','franchise-expo-2025']
// Only these public fields are needed by other pages while the owning page is paused.
export const sharedSources = {
 'shared-news-navigation':'view-pages-news-index',
 'shared-case-booking':'view-pages-gallery-slug-',
}
export function sharedProjection(id,body){
 if(id==='shared-news-navigation')return {newsCategories:body.newsCategories,newsOverviewEntry:body.newsOverviewEntry}
 if(id==='shared-case-booking')return {copy:{field1:body.copy?.field1}}
 return body
}
// Keep saved, published and unsaved previews on the same data projection.
export function publicContent(id,input){
 const body=JSON.parse(JSON.stringify(input))
 if(id===productDoc)return withCatalogueLines(body)
 if(id==='data-productCatalogues'){
  for(const item of body.PRODUCT_CATALOGUES)item.pdfUrl=productCataloguePdfUrl(item)
  return body
 }
 if(Object.hasOwn(sharedSources,id))return sharedProjection(id,body)
 if(id==='custom-cases')body.items=body.items.filter(i=>i.enabled!==false)
 if(contentAliases[id]){
  const all=body.items.filter(i=>i.enabled)
  if(id==='data-kitchenGuides')return{KITCHEN_GUIDE_ARTICLES:all.map(i=>({...i.summary,id:i.id,detailRoute:`/knowledge/design/${i.slug}`,legacyUrl:`https://www.sakura-kitchenlife.com.tw/knowledge/design/${i.slug}`}))}
  if(id==='data-kitchenGuideDetails')return{KITCHEN_GUIDE_DETAILS:all.filter(i=>i.slug!=='systemcabinet').map(i=>({...i.detail,articleId:i.id,slug:i.slug}))}
  const newsArticles=all.map(i=>({...i.summary,id:i.id,legacyPath:`/news/${i.summary.category}/${i.slug}`})).sort((a,b)=>compareNewsDates(a.publishedAt,b.publishedAt))
  if(id==='data-news')return{newsArticles,recentNewsArticles:newsArticles.filter(i=>i.recentRank!==undefined).sort((a,b)=>(a.recentRank??99)-(b.recentRank??99))}
  const types={'data-latestArticles':['latest','latestArticleDetails'],'data-activityArticles':['activities','activityArticleDetails'],'data-mediaVideos':['video','mediaVideoDetails']},[category,key]=types[id]
  return{[key]:all.filter(i=>i.summary.category===category).map(i=>({...i.detail,id:i.id,slug:i.slug,cover:i.detail.cover||{src:i.summary.cover,alt:i.summary.title},sections:i.detail.sections||[],paragraphs:i.detail.paragraphs||[]}))}
 }
 if(id==='data-storeCases')body.storeCases=body.storeCases.map(row=>row.urlSlug?{...row,originalSlug:row.slug,slug:row.urlSlug}:row)
 if(id==='data-storeCases')body.storeCaseSummaries=body.storeCases.map(({images,meta,contact,article,...summary})=>summary)
 if(id==='data-aboutUs')body.brandHistoryHighlights=body.brandHistory.filter(i=>highlightedYears.includes(i.year))
 if(id==='data-kitchenSeries')body.AI_KITCHEN_PAGE=body.KITCHEN_SERIES_PAGES.find(i=>i.slug===body.AI_KITCHEN_PAGE.slug)||body.KITCHEN_SERIES_PAGES[0]
 return body
}
