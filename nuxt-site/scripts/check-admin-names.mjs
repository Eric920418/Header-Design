import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {readFile} from 'node:fs/promises'
import {workspaces,workspaceFor,editorLink,cmsDate} from '../shared/cms/workflow.mjs'
import {workspaceSummariesFromRows} from '../server/cms/workspaces.mjs'
import {namedEditorSchema,nameBindings,siteSections,workspaceNames,navigationSections,sectionForQuery,matchesWorkspace,orderDesignWorkspaces,orderNewsPages,destinationGroups,destinationName} from '../shared/cms/navigation.mjs'
import {pageEditors,pageSummary} from '../shared/cms/page-editors.mjs'
const seed=JSON.parse(await readFile(new URL('../shared/cms/seed.json',import.meta.url))),published=Object.fromEntries(seed.map(d=>[d.id,structuredClone(d.data)])),original=JSON.stringify(published)
const names=workspaceNames(workspaces,published),find=(rows,id)=>rows.find(w=>w.id===workspaceFor(id)?.id)
const design=names.filter(w=>w.section==='design'),beforeDesign=design.map(w=>w.id)
const expectedDesign=[
 'data-kitchenSeries',
 'custom-cases','view-pages-design-inspiration-index','view-pages-design-inspiration-id-',
 'view-pages-knowledge-design-systemcabinet','knowledge-articles','view-pages-knowledge-index','view-pages-knowledge-design-slug-',
 'view-pages-catalogues-kitchenware-catalog',
]
assert.deepEqual(orderDesignWorkspaces(design).map(w=>w.id),expectedDesign)
assert.deepEqual(design.map(w=>w.id),beforeDesign,'Display ordering must not mutate the shared workspace list')
const retitled=design.map(w=>({...w,title:'自訂官網名稱',pageTitle:'自訂分類名稱'}))
assert.deepEqual(orderDesignWorkspaces(retitled).map(w=>w.id),expectedDesign,'Published title changes must not scatter related settings')
const unknown={id:'future-design-entry',title:'新增入口'}
assert.deepEqual(orderDesignWorkspaces([unknown,...design]).map(w=>w.id),[...expectedDesign,unknown.id],'Unknown entries remain available after known categories')
assert.deepEqual(orderDesignWorkspaces([]),[])
assert.deepEqual(orderDesignWorkspaces(orderDesignWorkspaces(design)).map(w=>w.id),expectedDesign)
assert.deepEqual(orderDesignWorkspaces(design.filter(w=>matchesWorkspace(w,'設計靈感'))).map(w=>w.id),expectedDesign.slice(1,4))
assert.deepEqual(orderDesignWorkspaces([...design].reverse()).filter(w=>w.id.startsWith('view-pages-knowledge')).map(w=>w.id),['view-pages-knowledge-design-slug-','view-pages-knowledge-index','view-pages-knowledge-design-systemcabinet'],'Order within the same category stays stable, including article subpages')
console.log('PASS: design entries follow website category order, retain related article settings, and survive renamed titles without mutations or omissions')
const newsNames=pages=>pages.filter(p=>p.section==='news').map(p=>p.id)
const defaultNews=['news','news-activities','news-latest','news-video']
assert.deepEqual(newsNames(orderNewsPages(pageEditors,published)),defaultNews)
assert.deepEqual(newsNames(orderNewsPages(pageEditors)),defaultNews)
const newsOrderFixture=structuredClone(published)
const newsMenu=newsOrderFixture['view-components-SiteHeader'].leftNav.find(item=>item.to==='/news')
newsMenu.children=[{label:'改名後的影音',to:'/news/video?ref=menu#list'},newsMenu.children.find(item=>item.to==='/news/latest')]
const reordered=orderNewsPages(pageEditors,newsOrderFixture)
assert.deepEqual(newsNames(reordered),['news','news-video','news-latest','news-activities'])
assert.deepEqual(reordered.filter(p=>p.section!=='news'),pageEditors.filter(p=>p.section!=='news'))
const overview=newsOrderFixture['view-pages-news-index']
overview.newsCategories.reverse()
assert.deepEqual(newsNames(orderNewsPages(pageEditors,{'view-pages-news-index':overview})),['news','news-video','news-latest','news-activities'])
assert.deepEqual(newsNames(pageEditors),defaultNews,'Sorting a published menu must leave editor definitions unchanged')
console.log('PASS: news cards follow published menu routes, preserve the overview, fall back to the published categories and retain other pages')
assert.equal(names.length,47);assert.deepEqual(Object.keys(nameBindings).sort(),workspaces.map(w=>w.id).sort());assert.equal(new Set(names.map(w=>w.title)).size,47)
for(const w of names){assert(w.pageTitle&&w.purpose&&w.sectionTitle);assert.equal(w.title,w.pageTitle+'｜'+w.purpose);assert(w.href.startsWith('/'));assert.equal(w.location.at(-1),w.purpose);assert(matchesWorkspace(w,w.title));assert(matchesWorkspace(w,workspaces.find(i=>i.id===w.id).title));assert(siteSections.some(s=>s.key===w.section)||w.section==='home')}
for(const id of ['news-articles','knowledge-articles','custom-cases','catalog-sakura']){const schema={fields:{items:{label:'原有清單標題',type:'array'}}},title=find(names,id).pageTitle;const result=namedEditorSchema(schema,id,title);assert.equal(result.fields.items.label,title);assert.equal(schema.fields.items.label,'原有清單標題')}
assert.equal(find(names,'knowledge-articles').section,'design');assert.equal(find(names,'data-brandPavilions').section,'brand');assert.equal(find(names,'data-service').section,'service')
const changed=structuredClone(published),header=changed['view-components-SiteHeader'];header.leftNav.reverse();const news=header.leftNav.find(n=>n.to==='/news');news.label='櫻花新消息';news.children.find(n=>n.to==='/news/latest').label='最新品牌動態'
changed['view-components-home-HomeProject'].copy.text1='全新';changed['view-components-home-HomeProject'].copy.text2='廚房系列'
const renamed=workspaceNames(workspaces,changed)
assert.equal(find(renamed,'news-articles').pageTitle,'櫻花新消息');assert.equal(find(renamed,'view-pages-news-latest-slug-').pageTitle,'最新品牌動態');assert.equal(find(renamed,'view-components-home-HomeProject').pageTitle,'全新廚房系列');assert.equal(navigationSections(renamed)[0].key,'news')
const draft=structuredClone(changed);draft['view-components-home-HomeProject'].copy.text1='未發布草稿';const mixedRows=Object.entries(changed).map(([id,body])=>({id,body:JSON.stringify(draft[id]),publishedBody:JSON.stringify(body)}));assert.equal(find(workspaceSummariesFromRows(mixedRows),'view-components-home-HomeProject').pageTitle,'全新廚房系列')
changed['news-articles'].items[0].summary.title='單篇文章的任意名稱';assert.equal(find(workspaceNames(workspaces,changed),'view-pages-news-latest-slug-').pageTitle,'最新品牌動態')
for(const w of workspaceNames(workspaces,{}))assert(w.title&&!w.title.includes('undefined'))
delete changed['view-components-home-HomeProject'].copy.text1;assert.equal(find(workspaceNames(workspaces,changed),'view-components-home-HomeProject').pageTitle,'品牌系列')
const legacy={pages:'all',cases:'design',stores:'service',news:'news',products:'products',settings:'shared'}
for(const [area,section]of Object.entries(legacy))assert.equal(sectionForQuery({area}),section)
assert.equal(sectionForQuery({section:'invalid'}),'all')
const link=editorLink('data-kitchenStyles',{area:'pages',q:'品牌',page:'2',section:'all'});assert.equal(link.path,'/admin/home');assert.equal(link.query.part,'data-kitchenStyles');assert.equal(link.query.returnPath,'/admin/content');assert.equal(link.query.q,'品牌');assert.equal(link.query.page,'2');assert(!('area'in link.query));assert.equal(editorLink('knowledge-articles').query.section,'design')
const latest=find(names,'view-pages-news-latest-slug-');assert(latest.pageLinks.every(p=>p.href==='/news/latest'),'shared text must not masquerade as a single article')
for(const brand of ['sakura','svago','teka'])assert(find(names,'catalog-'+brand).pageLinks.some(p=>p.href==='/products/'+brand))
const pages=pageEditors.map(page=>pageSummary(page,names))
const destinations=destinationGroups(pages,names)
const hrefs=destinations.flatMap(group=>group.links.map(page=>page.href))
const seriesLinks=find(names,'data-kitchenSeries').pageLinks
assert.equal(new Set(hrefs).size,hrefs.length,'A destination can appear only once')
const knownSections=['/#contact','/#kitchen-series','/builders#appointment',...['introduction','advantages','franchise-process','franchise-faq'].map(id=>'/franchising/intro#'+id)]
assert.deepEqual(new Set(hrefs),new Set([...pages.filter(p=>p.href!=='/'&&(p.section!=='shared'||p.id==='privacy')).map(p=>p.href),...seriesLinks.map(p=>p.href),...find(names,'news-articles').pageLinks.map(p=>p.href),...knownSections]))
assert.equal(destinationName('/builders#appointment',destinations),'建商專區的預約表單')
assert(destinations.find(group=>group.key==='builders').links.some(link=>link.href==='/builders#appointment'))
assert.equal(destinationName('/builders?source=catalogue',destinations),'建商專區首頁的指定位置')
assert.equal(destinationName('https://example.org/page?source=site',destinations),'外部網站 · example.org')
assert.equal(destinationName('tel:02-12345678',destinations),'電話 · 02-12345678')
assert.equal(destinationName('mailto:example@example.org?subject=hello',destinations),'電子郵件 · example@example.org')
assert.equal(destinationName('/some/other/page',destinations),'官網頁面 · /some/other/page')
const seminar=published['news-articles'].items.find(article=>article.slug==='2026-franchise-seminar')
assert.equal(destinationName('/news/latest/'+seminar.slug,destinations),'最新消息文章｜'+seminar.summary.title)
const draftNames=workspaceSummariesFromRows(seed.map(d=>{const body=structuredClone(d.data);if(d.id==='news-articles')body.items[0].summary.title='尚未發布的新標題';return{id:d.id,body:JSON.stringify(body),publishedBody:JSON.stringify(d.data)}}))
assert.equal(destinationName('/news/latest/'+seminar.slug,destinationGroups(pages,draftNames)),'最新消息文章｜'+seminar.summary.title,'Unpublished article titles must not replace published destination names')
const filtered=structuredClone(published);filtered['news-articles'].items[0].enabled=false
filtered['news-articles'].items.push({slug:'draft-only',enabled:false,summary:{category:'latest',title:'不可出現在選單的草稿'}})
const filteredNames=workspaceNames(workspaces,filtered),filteredLinks=destinationGroups(pages,filteredNames).flatMap(group=>group.links)
assert(!filteredLinks.some(link=>link.href==='/news/latest/'+seminar.slug||link.href.endsWith('/draft-only')),'Only enabled published article choices are exposed')
const renamedArticle=structuredClone(published);renamedArticle['news-articles'].items[0].summary.title='已發布的新文章名稱'
assert.equal(destinationName('/news/latest/'+seminar.slug,destinationGroups(pages,workspaceNames(workspaces,renamedArticle))),'最新消息文章｜已發布的新文章名稱')
const seriesGroup=destinations.find(group=>group.key==='series')
assert.equal(seriesGroup.label,'品牌系列')
assert.deepEqual(seriesGroup.links,seriesLinks)
assert(seriesGroup.links.some(page=>page.href==='/home-style/basic-plus'),'Basic+ remains under the series category')
assert.equal(hrefs.filter(href=>href==='/home-style/aikitchen').length,1)
assert.equal(destinationGroups(pages,renamed).filter(group=>group.key!=='home')[0].label,'櫻花新消息','Category order and labels follow the published navigation')
assert(!destinationGroups(pages).some(group=>group.key==='series'),'Do not invent a series destination before published links arrive')
assert.deepEqual(destinationGroups(pages,[],'series'),[])
assert.deepEqual(destinationGroups(pages,names,'series'),[seriesGroup])
assert.deepEqual(destinationGroups(),[],'Pages and categories can load independently')
console.log('PASS: grouped destination options retain the same URLs, native categories, published ordering and series labels')
assert.equal(JSON.stringify(published),original,'Name resolution must not mutate published content')
const dateCode="import {cmsDate} from './shared/cms/workflow.mjs';console.log(cmsDate('2026-09-28T14:02:46Z'))"
const formatted=['UTC','Asia/Taipei'].map(TZ=>{const r=spawnSync(process.execPath,['--input-type=module','-e',dateCode],{cwd:new URL('../',import.meta.url),env:{...process.env,TZ},encoding:'utf8'});assert.equal(r.status,0,r.stderr);return r.stdout.trim()})
assert.equal(formatted[0],formatted[1]);assert.equal(formatted[0],'2026/9/28 下午10:02:46');assert.equal(cmsDate('invalid'),'尚無時間');assert.equal(cmsDate(null),'尚無時間');assert.equal(cmsDate('2026-09-28T16:00:00Z'),'2026/9/29 上午12:00:00');assert.equal(cmsDate('2026-09-28T16:00:00Z',true),'2026/9/29')
console.log('PASS: matching server/browser dates across UTC and Taipei; missing dates remain readable')
console.log('PASS: 47 unique entries, official categories, published names/reordering, missing-name defaults, shared pages, legacy search/URLs, return conditions and page choices')
if(process.env.CMS_NAMES_PRODUCTION==='1'){
 assert.equal(process.env.NUXT_DESIGN_DB_SERVER,'sakura-website-test-20260929.database.windows.net');assert.equal(process.env.CMS_DB_DATABASE,'SakuraWebsiteTest')
 const {query,database,digest}=await import('../server/cms/database.mjs'),{workspaceSummaries}=await import('../server/cms/workspaces.mjs')
 try{
  const fingerprint=async()=>digest(JSON.stringify((await query('SELECT id,revision,draftId,publishedId,updatedAt FROM cms.Documents ORDER BY id')).recordset)+JSON.stringify((await query('SELECT id,documentId,body FROM cms.Versions ORDER BY id')).recordset))
  const before=await fingerprint(),rows=await workspaceSummaries();assert.equal(rows.length,47)
  for(const w of rows){assert(w.title&&w.section&&w.purpose&&w.location.length===3);assert(matchesWorkspace(w,w.title))}
  assert.equal(await fingerprint(),before,'Read-only acceptance must leave all documents and versions unchanged')
  console.log('PASS: production SQL read-only summaries, 47 entries, published metadata and unchanged documents/versions')
  console.log(JSON.stringify(rows.map(({id,section,title,href})=>({id,section,title,href}))))
 }finally{await(await database()).close()}
}
