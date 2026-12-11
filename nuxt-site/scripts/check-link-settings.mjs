import {isRetiredNewsCategoryField,newsCategoryEntries,newsCategoryIds,newsCategoryDestination} from '../shared/cms/news-categories.mjs'
import {newsBreadcrumbPosition} from '../shared/cms/workbench.mjs'
import {editorSchema} from '../server/cms/page-editors.mjs'
import {workbenchBlocks} from '../shared/cms/workbench.mjs'
import assert from 'node:assert/strict'
import {fieldImpacts} from '../shared/cms/impact-targets.mjs'
import{readFile}from'node:fs/promises'
import{pageEditors,pageBlocks}from'../shared/cms/page-editors.mjs'
import{linkSetting,focusedLinkSetting,linkSettingLocation,fixedDestinationName}from'../shared/cms/link-settings.mjs'
const seed=JSON.parse(await readFile(new URL('../shared/cms/seed.json',import.meta.url),'utf8')),original=JSON.stringify(seed),bodies=Object.fromEntries(seed.map(d=>[d.id,d.data])),blocks=pageEditors.flatMap(p=>pageBlocks(p,seed));let count=0
for(const block of blocks)for(const field of block.fields){
 function walk(s,path){if(s.hidden||Object.hasOwn(s,'fixed'))return;if(s.destination){const setting=linkSetting(field.documentId,path);assert(setting,field.documentId+':'+path);assert.equal(s.label,setting.label);assert(!/^(前往頁面|連結|網址|預約)$/.test(s.label));count++;if(setting.unused){assert(s.readOnly);assert(s.advanced)}}for(const[k,v]of Object.entries(s.fields||{}))walk(v,path+'.'+k);if(s.item)walk(s.item,path+'.*')}
 walk(field.schema,field.path)
}
const retiredCount=['latest','activities','video'].flatMap(category=>Object.keys(bodies['view-pages-news-'+category+'-slug-'].copy).filter(key=>key.startsWith('field')&&isRetiredNewsCategoryField('view-pages-news-'+category+'-slug-','copy.'+key))).length
assert.equal(retiredCount,15)
assert(count+retiredCount>=80,'Every destination must remain active or explicitly consolidated')
const block=(id)=>blocks.find(b=>b.id===id)
const support=focusedLinkSetting(block('franchise:總部支援'),bodies,null,'copy.supportDestination')
assert.equal(support.raw,'');assert.equal(support.effective,bodies['data-franchise'].FRANCHISE_FORM_URL)
assert.equal(linkSettingLocation(support,block('franchise:總部支援'),bodies,'/franchising/intro'),'/franchising/intro#franchise-support-action')
assert.equal(focusedLinkSetting(block('franchise:總部支援'),bodies,null,'copy.text46').path,'copy.supportDestination')
for(const [name,field,destination]of [['franchise:主視覺標題','copy.text9','data-franchise'],['franchise:加盟邀請','copy.text36','data-franchise'],['builders:主視覺標題','copy.text5','data-builders']]){
 const paired=focusedLinkSetting(block(name),bodies,null,field)
 assert.equal(paired.documentId,destination);assert.equal(paired.raw,bodies[destination][destination==='data-franchise'?'FRANCHISE_FORM_URL':'BUILDER_APPOINTMENT_HASH'])
 if(destination==='data-builders')assert.equal(paired.caption,'立即預約')
}
const footer=block('footer:網站地圖與隱私權入口'),cell=focusedLinkSetting(footer,bodies,null,'sitemapGroups.0.links.1.1')
assert.equal(cell.raw,bodies['view-components-SiteFooter'].sitemapGroups[0].links[1][1]);assert.equal(cell.caption,bodies['view-components-SiteFooter'].sitemapGroups[0].links[1][0])
assert.equal(focusedLinkSetting(footer,bodies,null,'sitemapGroups.0.links.1.0').path,'sitemapGroups.0.links.1.1')
const series=block('series:品牌系列內頁'),target=focusedLinkSetting(series,bodies,null,'KITCHEN_SERIES_PAGES.0.buttonDestinations.catalogue')
assert.equal(target.raw,'');assert.equal(target.effective,'/catalogues/kitchenware-catalog?series='+bodies['data-kitchenSeries'].KITCHEN_SERIES_PAGES[0].slug)
assert.equal(linkSettingLocation(target,series,bodies,'/home-style/aikitchen'),'/home-style/'+target.item.slug+'#ai-kitchen-hero-title')
const noCards=structuredClone(bodies);noCards['data-kitchenSeries'].KITCHEN_SERIES_PAGES[0].cases=[]
assert.equal(focusedLinkSetting(series,noCards,null,'KITCHEN_SERIES_PAGES.0.buttonDestinations.moreCases').effective,'/design-inspiration')
for(const category of ['activities','video']){
 assert.equal(focusedLinkSetting(block('news-'+category+':頁面共用設定'),bodies,null,'copy.field2'),undefined,'Retired per-category overview link must not remain editable')
}

const news=structuredClone(bodies);news['news-articles']={items:[{slug:'example',summary:{category:'latest'},detail:{sections:[{links:[{label:'文章連結',url:'/knowledge'}]}]}}]}
const article=focusedLinkSetting(block('news-latest:文章管理'),news,null,'items.0.detail.sections.0.links.0.url')
assert.equal(article.caption,'文章連結');assert.equal(article.raw,'/knowledge');assert.equal(linkSettingLocation(article,{},news,'/news/latest'),'/news/latest/example#cms-article-links-1')
const duplicate={fields:[{documentId:'view-pages-gallery-slug-',path:'copy.field1',schema:{destination:true}},{documentId:'view-pages-knowledge-design-slug-',path:'copy.field1',schema:{destination:true}}]}
assert.equal(focusedLinkSetting(duplicate,bodies,null,'copy.field1','view-pages-knowledge-design-slug-').documentId,'view-pages-knowledge-design-slug-')
assert.equal(JSON.stringify(seed),original,'Presentation and fallback resolution must never mutate stored values or schema')
console.log('PASS '+pageEditors.length+' page editors and '+count+' destination definitions: explicit names, unchanged schema/data, exact nested/caption/tuple targets, source-document isolation, original fallbacks, conditional/unused fields and article anchors')

const franchise=block('franchise:主視覺標題')
for(const[path,documentId,anchor]of [['copy.field12','view-pages-franchising-intro','franchise-hero-seminar'],['FRANCHISE_FORM_URL','data-franchise','franchise-hero-apply']]){
 const target=focusedLinkSetting(franchise,bodies,null,path,documentId)
 const original=path.startsWith('copy.')?bodies[documentId].copy[path.slice(5)]:bodies[documentId][path]
 assert.equal(target.raw,original)
 assert.equal(linkSettingLocation(target,franchise,bodies,'/franchising/intro'),'/franchising/intro#'+anchor)
 assert.equal(target.label,'按鈕連結')
 assert.equal(target.caption,bodies['view-pages-franchising-intro'].copy[path==='copy.field12'?'text13':'text9'])
}
const legacy=focusedLinkSetting(franchise,bodies,null,'FRANCHISE_OFFICIAL_FORM_URL','data-franchise')
assert(legacy.unused);assert.equal(legacy.effective,'');assert.equal(legacy.raw,bodies['data-franchise'].FRANCHISE_OFFICIAL_FORM_URL)
console.log('PASS distinct franchise hero button anchors, unchanged destinations and unused legacy URL retained')

const invitationAlias=workbenchBlocks('franchise',pageBlocks(pageEditors.find(p=>p.id==='franchise'),seed)).find(b=>b.id==='franchise:加盟邀請')
assert.equal(invitationAlias.fields.find(f=>f.path==='copy.text36').schema.label,'申請加盟按鈕文字')
assert.equal(invitationAlias.fields.find(f=>f.path==='FRANCHISE_FORM_URL').schema.label,'申請加盟按鈕共用連結')
for(const[path,documentId]of [['FRANCHISE_FORM_URL','data-franchise'],['copy.text36','view-pages-franchising-intro']]){
 const target=focusedLinkSetting(invitationAlias,bodies,null,path,documentId)
 assert.equal(target.label,'申請加盟按鈕共用連結')
 assert.equal(target.documentId,'data-franchise');assert.equal(target.raw,bodies['data-franchise'].FRANCHISE_FORM_URL);assert.equal(target.caption,bodies['view-pages-franchising-intro'].copy.text36)
 assert.equal(linkSettingLocation(target,invitationAlias,bodies,'/franchising/intro'),'/franchising/intro#franchise-invitation-action');assert(target.shared)
}
assert.equal(workbenchBlocks('franchise',workbenchBlocks('franchise',pageBlocks(pageEditors.find(p=>p.id==='franchise'),seed))).find(b=>b.id==='franchise:加盟邀請').fields.filter(f=>f.aliasOf).length,1)
console.log('PASS idempotent invitation alias, shared original value, actual caption and exact banner action location')

const builderHero=block('builders:主視覺標題');assert.equal(builderHero.fields.find(f=>f.path==='BUILDER_APPOINTMENT_HASH').label,'固定連結位置');
for(const [documentId,path]of [['data-builders','BUILDER_APPOINTMENT_HASH'],['view-pages-builders-index','copy.text5']]){const target=focusedLinkSetting(builderHero,bodies,null,path,documentId);assert.equal(linkSettingLocation(target,builderHero,bodies,'/builders'),'/builders#builders-hero-booking');assert.equal(target.destinationTitle,'本頁品牌館資訊與預約');assert.equal(fieldImpacts({documentId,path})[0].href,'/builders#builders-hero-booking')}
const builderCustom=structuredClone(bodies);builderCustom['view-pages-builders-index'].copy.text5='洽詢建商服務';assert.equal(focusedLinkSetting(builderHero,builderCustom,null,'BUILDER_APPOINTMENT_HASH','data-builders').caption,'洽詢建商服務');assert.equal(JSON.stringify(seed),original);
console.log('PASS clear builder hero destination label, exact booking anchor, paired custom caption and unchanged original URLs')

const fixedBuilderDestination=builderHero.fields.find(f=>f.path==='BUILDER_APPOINTMENT_HASH').schema;assert.equal(fixedBuilderDestination.readOnly,true);assert.equal(fixedBuilderDestination.fixedDestination,'本頁品牌館資訊與預約');assert.deepEqual(fixedBuilderDestination.enum,['#appointment','/builders#appointment']);

const seriesHero=block('builder-series:主視覺標題'),fixedSeries=seriesHero.fields.find(f=>f.path==='copy.field9');assert.equal(fixedSeries.label,'固定連結位置');assert.equal(fixedSeries.schema.readOnly,true);assert.equal(fixedSeries.schema.fixedDestination,'建商專區 → 品牌館資訊與預約');
for(const path of ['copy.field9','copy.text10','copy.text11']){const target=focusedLinkSetting(seriesHero,bodies,null,path,'view-pages-builders-sakura-kitchen');assert.equal(target.raw,bodies['view-pages-builders-sakura-kitchen'].copy.field9);assert.equal(target.caption,[bodies['view-pages-builders-sakura-kitchen'].copy.text10,bodies['view-pages-builders-sakura-kitchen'].copy.text11].join('\n'));assert.equal(target.destinationTitle,'建商專區 → 品牌館資訊與預約');assert.equal(linkSettingLocation(target,seriesHero,bodies,'/builders/sakura-kitchen'),'/builders/sakura-kitchen#builder-sakura-booking')}
const customSeries=structuredClone(bodies);customSeries['view-pages-builders-sakura-kitchen'].copy.field9='/contact';assert.equal(focusedLinkSetting(seriesHero,customSeries,null,'copy.field9','view-pages-builders-sakura-kitchen').destinationTitle,'/contact');assert.equal(JSON.stringify(seed),original);console.log('PASS brand hero readonly booking destination, exact source button, both editable captions and preserved custom URL');
assert.equal(fixedDestinationName(fixedSeries.schema,''),'尚未設定連結');assert.equal(fixedDestinationName(fixedSeries.schema,'https://example.com/original'),'https://example.com/original');assert.equal(fixedDestinationName({},'/contact'),undefined);

const commitment=block('builder-series:品牌承諾導覽卡片');for(const path of ['copy.field12','copy.text17']){const target=focusedLinkSetting(commitment,bodies,null,path,'view-pages-builders-sakura-kitchen');assert.equal(target.caption,bodies['view-pages-builders-sakura-kitchen'].copy.text17);assert.equal(target.raw,bodies['view-pages-builders-sakura-kitchen'].copy.field12);assert.equal(linkSettingLocation(target,commitment,bodies,'/builders/sakura-kitchen'),'/builders/sakura-kitchen#builder-sakura-commitment')}for(const path of ['copy.text15','copy.text16'])assert.equal(focusedLinkSetting(commitment,bodies,null,path,'view-pages-builders-sakura-kitchen'),undefined);console.log('PASS commitment card destination pairs with actual bottom navigation text, preserving separate title/description and original URL');

const advantage=block('builder-series:品牌優勢'),fixedAdvantage=advantage.fields.find(f=>f.path==='copy.field24');assert.equal(advantage.fields.find(f=>f.path==='copy.text25').label,'預約按鈕文字');assert.equal(fixedAdvantage.label,'固定連結位置');assert.equal(fixedAdvantage.schema.readOnly,true);assert.equal(fixedDestinationName(fixedAdvantage.schema,'/builders#appointment'),'建商專區 → 品牌館資訊與預約');for(const path of ['copy.field24','copy.text25']){const target=focusedLinkSetting(advantage,bodies,null,path,'view-pages-builders-sakura-kitchen');assert.equal(target.raw,bodies['view-pages-builders-sakura-kitchen'].copy.field24);assert.equal(target.caption,bodies['view-pages-builders-sakura-kitchen'].copy.text25);assert.equal(target.destinationTitle,'建商專區 → 品牌館資訊與預約');assert.equal(linkSettingLocation(target,advantage,bodies,'/builders/sakura-kitchen'),'/builders/sakura-kitchen#builder-advantage-booking')}assert.equal(fixedDestinationName(fixedAdvantage.schema,'https://example.test/original'),'https://example.test/original');assert.equal(JSON.stringify(seed),original);console.log('PASS brand advantage readonly original booking location, editable caption pairing, exact image button anchor and retained custom URL');

const seriesCollection=block('builder-series:品牌系列'),fixedCollection=seriesCollection.fields.find(f=>f.path==='copy.field30');assert.equal(fixedCollection.label,'固定連結位置');assert.equal(fixedCollection.schema.readOnly,true);assert.equal(fixedDestinationName(fixedCollection.schema,'/builders#appointment'),'建商專區 → 品牌館資訊與預約');for(const path of ['copy.field30','copy.text31']){const target=focusedLinkSetting(seriesCollection,bodies,null,path,'view-pages-builders-sakura-kitchen');assert.equal(target.raw,bodies['view-pages-builders-sakura-kitchen'].copy.field30);assert.equal(target.caption,bodies['view-pages-builders-sakura-kitchen'].copy.text31);assert.equal(target.destinationTitle,'建商專區 → 品牌館資訊與預約');assert.equal(linkSettingLocation(target,seriesCollection,bodies,'/builders/sakura-kitchen'),'/builders/sakura-kitchen#builder-series-booking')}assert.equal(fixedDestinationName(fixedCollection.schema,'https://example.test/original'),'https://example.test/original');assert.equal(JSON.stringify(seed),original);console.log('PASS series collection readonly original booking location, editable caption pairing, real footer action anchor and retained custom URL');

for(const path of ['copy.text46','copy.supportDestination'])assert.equal(fieldImpacts({documentId:'view-pages-franchising-intro',path})[0].href,'/franchising/intro#franchise-support-action')

const related=pageBlocks(pageEditors.find(p=>p.id==='knowledge'),seed.map(d=>({...d,schema:editorSchema({...d,schemaJson:JSON.stringify(d.schema)})}))).find(b=>b.id==='knowledge:文章下方延伸閱讀'),relatedId='view-pages-knowledge-design-slug-'
for(const caption of [undefined,'更多指南','']){
 const custom=structuredClone(bodies);custom[relatedId].copy.relatedButtonText=caption;custom[relatedId].copy.moreDestination='https://example.test/guide'
 for(const field of ['copy.moreDestination','copy.relatedButtonText']){
  const action=focusedLinkSetting(related,custom,null,field,relatedId)
  assert.equal(action.caption,caption??'更多廚房知識');assert.equal(action.raw,'https://example.test/guide');assert.equal(linkSettingLocation(action,related,custom,'/knowledge/design/systemcabinet'),'/knowledge/design/systemcabinet#knowledge-related-heading')
 }
}
assert.equal(JSON.stringify(seed),original)
console.log('PASS related footer caption: original fallback, custom/intentional blank text, unchanged URL and precise article-footer button location')

const articleLabel=block('knowledge:頁面共用設定'),labelId='view-pages-knowledge-design-slug-';assert.equal(linkSetting(labelId,'copy.field1').label,'標籤連結');
for(const path of ['copy.field1','copy.text2']){const custom=structuredClone(bodies);custom[labelId].copy.text2='指南分類';custom[labelId].copy.field1='/knowledge';const target=focusedLinkSetting(articleLabel,custom,null,path,labelId);assert.equal(target.caption,'指南分類');assert.equal(target.raw,'/knowledge');assert.equal(linkSettingLocation(target,articleLabel,custom,'/knowledge/design/kitchen-outlet-planning'),'/knowledge/design/kitchen-outlet-planning#knowledge-return-link');}
assert.equal(JSON.stringify(seed),original);console.log('PASS article label caption and link pairing, unchanged source values and exact article-header anchor');

const categorySettings=block('news:頁面共用設定')
assert.equal(categorySettings.fields.find(f=>f.path==='copy.text3').label,'總覽側欄標題')
assert(categorySettings.fields.find(f=>f.path==='newsCategories').schema.fixedItems)
const edited=structuredClone(bodies['view-pages-news-index'])
edited.newsCategories[0]={label:'活動新名稱',to:'/news/video'}
const entries=newsCategoryEntries(edited)
assert.deepEqual(entries.map(c=>c.id),newsCategoryIds,'Category identity must survive edited wording and destinations')
assert.deepEqual(entries[0],{label:'活動新名稱',to:'/news/video',id:'activities',index:0})
assert.equal(newsCategoryDestination('/news/activities?campaign=own#list',{campaign:'old',cmsPreview:'page:news',filter:['a','b']}),'/news/activities?campaign=own&cmsPreview=page%3Anews&filter=a&filter=b#list')
for(const to of ['https://example.com/news?x=1#tags','//example.com/news','mailto:news@example.com'])assert.equal(newsCategoryDestination(to,{cmsPreview:'private',cmsDraft:'private'}),to,'External URLs must remain exact and never receive preview parameters')
for(const [i,category]of newsCategoryIds.entries()){
 const scene=newsBreadcrumbPosition(block('news-'+category+':頁面共用設定'),{...bodies,'view-pages-news-index':edited})
 assert.equal(scene.categories[1].value,entries[i].label,'Position preview must reflect the matching shared category')
}
for(const category of newsCategoryIds){
 const fields=block('news-'+category+':頁面共用設定').fields
 assert.deepEqual(fields.map(f=>f.path),[],'Only the overview link remains local to each article type')
}
for(const path of ['newsCategories','newsCategories.0.label','newsCategories.0.to']){
 const impacts=fieldImpacts({documentId:'view-pages-news-index',path})
 assert.equal(impacts.length,10)
 assert(impacts.some(t=>t.href==='/news#news-tags-title'))
 for(const category of newsCategoryIds){assert(impacts.some(t=>t.href==='/news/'+category+'#news-category-nav'));assert(impacts.some(t=>t.href.startsWith('/news/'+category+'/')&&t.href.endsWith('#article-categories')));assert(impacts.some(t=>t.href.startsWith('/news/'+category+'/')&&t.href.endsWith('#article-header-categories')))}
}
assert.deepEqual(fieldImpacts({documentId:'view-pages-news-index',path:'copy.text3'}),[{label:'優惠消息總覽 → 總覽側欄標題',href:'/news#news-tags-title'}])
assert.equal(JSON.stringify(seed),original)
console.log('PASS shared news categories: one owner, stable category identity, ten affected placements, retired duplicates and immutable stored content')

const overview=focusedLinkSetting(categorySettings,bodies,null,'newsOverviewEntry.to')
assert.equal(overview.effective,'/news');assert.equal(overview.caption,'優惠消息');assert.equal(overview.anchor,'article-header-categories');assert(overview.shared)
for(const path of ['newsOverviewEntry','newsOverviewEntry.label','newsOverviewEntry.to']){const impacts=fieldImpacts({documentId:'view-pages-news-index',path});assert.equal(impacts.length,3);assert(impacts.every(t=>t.href.endsWith('#article-header-categories')))}
