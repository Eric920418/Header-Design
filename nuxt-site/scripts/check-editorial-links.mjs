import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {randomUUID} from 'node:crypto'
import {articleUrlIssue,articleUrlSchema,articleUrlLocked,articleUrlPrefix} from '../shared/cms/article-urls.mjs'
import {documentSchema} from '../shared/cms/document-schema.mjs'
import {editingSchema} from '../shared/cms/presentation.mjs'
import {workspaceNames,destinationGroups,seriesPageLinks} from '../shared/cms/navigation.mjs'
import {workspaces,workspaceFor} from '../shared/cms/workflow.mjs'
import {itemKey,itemWebsitePath} from '../shared/cms/workbench.mjs'
import {pageEditor} from '../shared/cms/page-editors.mjs'
import {checkPageBody,changePageEditor} from '../server/cms/page-editors.mjs'
import {changeWorkspace} from '../server/cms/workspaces.mjs'
import {publicContent} from '../shared/cms/public-content.mjs'
import {query,transaction,database,digest,passwordHash} from '../server/cms/database.mjs'
import {getDocument,changeDocument,validatePublicationMedia} from '../server/cms/content.mjs'
const seed=JSON.parse(await readFile(new URL('../shared/cms/seed.json',import.meta.url),'utf8'))
for(const id of ['news-articles','knowledge-articles']){
 const document=seed.find(d=>d.id===id),before=structuredClone(document.data),article={...structuredClone(before.items.find(row=>row.slug!=='systemcabinet')),id:randomUUID(),slug:'custom-article_2026'}
 const next={...structuredClone(before),items:[...structuredClone(before.items),article]},index=next.items.length-1
 const issue=(value,published=before)=>articleUrlIssue(id,before,{...next,items:next.items.map((row,i)=>i===index?{...row,slug:value}:row)},published)
 assert.equal(issue(article.slug),undefined)
 assert(!articleUrlLocked(before,article))
 assert(articleUrlLocked(next,article))
 for(const value of ['', 'https://example.com/slug','../slug','a/b','a?b','a#b','a%2fb','with space','中文','a'.repeat(161)])assert.equal(issue(value)?.path,`items.${index}.slug`,value)
 assert.match(issue(before.items.find(row=>id==='knowledge-articles'||row.summary.category===article.summary.category).slug.toUpperCase()).message,/已被使用|保留/)
 assert.match(issue('changed',{...next}).message,/已發布/)
 const renamed=structuredClone(next);renamed.items[index].slug='before-publish-renamed'
 assert.equal(articleUrlIssue(id,next,renamed,before),undefined)
 assert.equal(itemKey(article,index),itemKey(renamed.items[index],index),'The internal article key stays stable while typing a slug')
 assert.equal(itemWebsitePath(id,renamed.items[index]),articleUrlPrefix(id,article)+'before-publish-renamed')
 const schema=documentSchema(id,document.schema),shown=editingSchema(schema,id).fields.items.item.fields.slug
 assert.equal(shown.label,'自訂文章網址');assert.equal(shown.hidden,false);assert(shown.articleSlug&&shown.identity)
 assert.deepEqual(articleUrlSchema(id,schema),schema)
 checkPageBody(pageEditor(id==='news-articles'?'news-latest':'knowledge'),id,next,renamed,schema)
 if(id==='news-articles'){
  const moved=structuredClone(next);moved.items[index].summary.category='activities'
  assert.match(articleUrlIssue(id,next,moved,next).message,/分類/)
 }
}
const news=seed.find(d=>d.id==='news-articles'),newsSchema=documentSchema(news.id,news.schema)
const oldNews=news.data.items.find(row=>row.slug==='2026-franchise-seminar')
const alternateCover='/section-4/news/latest-franchise-expo-2025.jpg'
const newNews={...structuredClone(oldNews),slug:'qa-static-asset',summary:{...oldNews.summary,title:'新增消息素材驗收',cover:alternateCover+'?check=1#image'}}
const withOldNews={items:[newNews,structuredClone(oldNews)]}
await validatePublicationMedia(news.id,withOldNews,newsSchema)
const missingCover='/section-4/news/nonexistent-publication-check.jpg'
withOldNews.items[1].summary.cover=missingCover
await assert.rejects(()=>validatePublicationMedia(news.id,withOldNews,newsSchema),error=>{
 assert.equal(error.statusCode,400)
 assert.deepEqual(error.fieldErrors,[{documentId:news.id,path:'items.1.summary.cover',message:error.message}])
 for(const part of [oldNews.summary.title,'列表卡片圖片',missingCover])assert(error.message.includes(part),error.message)
 return true
})
withOldNews.items[1].summary.cover=oldNews.summary.cover
newNews.detail.cover.src=missingCover
await assert.rejects(()=>validatePublicationMedia(news.id,withOldNews,newsSchema),error=>{
 assert.equal(error.fieldErrors?.[0]?.path,'items.0.detail.cover.src')
 for(const part of [newNews.summary.title,'文章頂部圖片',missingCover])assert(error.message.includes(part),error.message)
 return true
})
console.log('PASS static asset validation, query and fragment, existing/new article names and exact media fields')

const published=Object.fromEntries(seed.map(d=>[d.id,structuredClone(d.data)])),newSeries={...structuredClone(published['data-kitchenSeries'].KITCHEN_SERIES_PAGES[0]),slug:'new-without-card',name:'已發布但沒有卡片的系列'}
assert(!published['data-kitchenStyles'].KITCHEN_STYLES.some(row=>row.route==='/home-style/'+newSeries.slug))
assert(!seriesPageLinks(published['data-kitchenSeries']).some(row=>row.href==='/home-style/'+newSeries.slug))
published['data-kitchenSeries'].KITCHEN_SERIES_PAGES.push(newSeries)
const groups=destinationGroups([],workspaceNames(workspaces,published),'series')
assert.deepEqual(groups.map(group=>group.key),['series'])
assert(groups[0].links.some(row=>row.href==='/home-style/'+newSeries.slug&&row.title===newSeries.name))
assert.equal(destinationGroups([{id:'series',section:'design',href:'/home-style/unpublished',title:'未發布'}],workspaceNames(workspaces,{}),'series').length,0)
assert.equal(editingSchema(seed.find(d=>d.id==='data-kitchenStyles').schema,'data-kitchenStyles').fields.KITCHEN_STYLES.item.fields.route.destinationScope,'series')
console.log('PASS article URL formats, duplicates, draft renaming, stable IDs, publication locks, scoped fields and published series independent of cards')

if(process.argv.includes('--database')){
 assert.equal(process.env.NUXT_DESIGN_DB_SERVER,'127.0.0.1');assert.equal(process.env.CMS_DB_DATABASE||process.env.NUXT_DESIGN_DB_DATABASE,'SakuraWebsiteDev')
 const fingerprint=async()=>digest(JSON.stringify((await query('SELECT id,revision,draftId,publishedId,schemaJson FROM cms.Documents ORDER BY id')).recordset)+JSON.stringify((await query("SELECT id,documentId,CONVERT(varchar(64),HASHBYTES('SHA2_256',body),2) bodyHash FROM cms.Versions ORDER BY id")).recordset))
 const before=await fingerprint(),rollback=Error('Rollback all editorial URL verification writes'),user={id:randomUUID(),role:'admin'}
 const payload=async(p,tx)=>{const documents=[];for(const id of p.ids){const d=await getDocument(id,tx);documents.push({id,revision:d.revision,body:JSON.parse((await query('SELECT body FROM cms.Versions WHERE id=@id',{id:d.draftId},tx)).recordset[0].body)})}return{action:'preview',documents}}
 const invalid=(id,path,pattern)=>error=>{assert.equal(error.statusCode,400);assert.equal(error.fieldErrors?.[0]?.documentId,id);assert.equal(error.fieldErrors?.[0]?.path,path);assert.match(error.message,pattern);return true}
 try{
  await transaction(async tx=>{
   console.log('CHECK transaction opened')
   await query('INSERT cms.Users(id,email,name,password,role,mustChange) VALUES(@id,@email,@name,@password,@role,0)',{...user,email:`url-check-${user.id}@example.invalid`,name:'交易回滾驗收',password:passwordHash(randomUUID())},tx)
   for(const [id,pageId]of [['news-articles','news-latest'],['knowledge-articles','knowledge']]){
    console.log('CHECK '+pageId+' draft workflow')
    const page=pageEditor(pageId),input=await payload(page,tx),document=input.documents.find(d=>d.id===id),article={...structuredClone(document.body.items.find(row=>row.slug!=='systemcabinet')),id:randomUUID(),slug:'qa-before-'+randomUUID().slice(0,8)},index=document.body.items.length
    const originalArticles=structuredClone(document.body.items)
    if(id===news.id){
     article.enabled=true
     article.summary.title='新增消息素材交易驗收'
     article.summary.cover=alternateCover
    }
    document.body.items.push(article)
    await changePageEditor(pageId,input,user,tx)
    console.log('CHECK '+pageId+' initial preview accepted')
    const bad=structuredClone(input);bad.documents.find(d=>d.id===id).body.items[index].slug='https://example.com/not-a-segment'
    await assert.rejects(()=>changePageEditor(pageId,bad,user,tx),invalid(id,`items.${index}.slug`,/最後一段|不要填/))
    const duplicate=structuredClone(input);duplicate.documents.find(d=>d.id===id).body.items[index].slug=document.body.items.find(row=>row.id!==article.id&&(id==='knowledge-articles'||row.summary.category===article.summary.category)).slug
    await assert.rejects(()=>changePageEditor(pageId,duplicate,user,tx),invalid(id,`items.${index}.slug`,/已被使用|保留/))
    await changePageEditor(pageId,{...input,action:'save'},user,tx)
    const saved=await payload(page,tx),row=saved.documents.find(d=>d.id===id).body.items[index];row.slug='qa-renamed-'+randomUUID().slice(0,8)
    await changeWorkspace(workspaceFor(id).id,{action:'preview',documents:[saved.documents.find(d=>d.id===id)]},user,tx)
    await changePageEditor(pageId,{...saved,action:'save'},user,tx)
    let toPublish=await payload(page,tx)
    if(id===news.id){
     const publishedId=(await getDocument(id,tx)).publishedId
     toPublish.documents.find(d=>d.id===id).body.items[index].summary.cover=missingCover
     await changePageEditor(pageId,{...toPublish,action:'save'},user,tx)
     const invalidDraft=await payload(page,tx)
     await assert.rejects(()=>changePageEditor(pageId,{...invalidDraft,action:'publish'},user,tx),error=>{
      assert(invalid(id,`items.${index}.summary.cover`,/列表卡片圖片/)(error))
      assert(error.message.includes(article.summary.title))
      assert(error.message.includes(missingCover))
      return true
     })
     assert.equal((await getDocument(id,tx)).publishedId,publishedId)
     toPublish=await payload(page,tx)
     toPublish.documents.find(d=>d.id===id).body.items[index].summary.cover=alternateCover
    }
    await changePageEditor(pageId,{...toPublish,action:'publish'},user,tx)
    console.log('CHECK '+pageId+' renamed draft published')
    const live=await payload(page,tx),body=live.documents.find(d=>d.id===id).body
    if(id===news.id){
     const document=await getDocument(id,tx)
     const publicBody=JSON.parse((await query('SELECT body FROM cms.Versions WHERE id=@id',{id:document.publishedId},tx)).recordset[0].body)
     assert.deepEqual(publicBody.items.slice(0,index),originalArticles,'Existing articles and their image references remain identical')
     assert.equal(publicContent('data-news',publicBody).newsArticles.find(i=>i.id===article.id)?.cover,alternateCover)
     assert(publicContent('data-latestArticles',publicBody).latestArticleDetails.some(i=>i.id===article.id&&i.slug===row.slug))
    }
    const links=id==='news-articles'?publicContent('data-news',body).newsArticles.map(row=>row.legacyPath):publicContent('data-kitchenGuides',body).KITCHEN_GUIDE_ARTICLES.map(row=>row.detailRoute)
    assert(links.includes(articleUrlPrefix(id,row)+row.slug),'The public projection must use the final custom slug')
    const changed=structuredClone(body);changed.items[index].slug='qa-cannot-rename'
    await assert.rejects(()=>changeDocument(id,{action:'save',revision:live.documents.find(d=>d.id===id).revision,body:changed},user,tx),invalid(id,`items.${index}.slug`,/已發布/))
    const tampered=structuredClone(live);tampered.documents.find(d=>d.id===id).body=changed
    await assert.rejects(()=>changePageEditor(pageId,tampered,user,tx),invalid(id,`items.${index}.slug`,/已發布/))
   }
   const seriesPage=pageEditor('series'),seriesInput=await payload(seriesPage,tx),series=seriesInput.documents.find(d=>d.id==='data-kitchenSeries'),created={...structuredClone(series.body.KITCHEN_SERIES_PAGES[0]),slug:'qa-series-'+randomUUID().slice(0,8),name:'未建立卡片的新系列'}
   console.log('CHECK unpublished series excluded from card links')
   series.body.KITCHEN_SERIES_PAGES.push(created)
   await changePageEditor('series',{...seriesInput,action:'save'},user,tx)
   const homePage=pageEditor('home'),home=await payload(homePage,tx),cards=home.documents.find(d=>d.id==='data-kitchenStyles');cards.body.KITCHEN_STYLES[0].route='/home-style/'+created.slug
   await assert.rejects(()=>changePageEditor('home',home,user,tx),invalid(cards.id,'KITCHEN_STYLES.0.route',/已發布/))
   await changePageEditor('series',{...await payload(seriesPage,tx),action:'publish'},user,tx)
   await changePageEditor('home',home,user,tx)
   await changePageEditor('home',{...home,action:'save'},user,tx)
   await changePageEditor('home',{...await payload(homePage,tx),action:'publish'},user,tx)
   console.log('CHECK newly published series selected and card published')
   const invalidHome=await payload(homePage,tx);invalidHome.documents.find(d=>d.id===cards.id).body.KITCHEN_STYLES[0].route='https://example.com/other'
   await assert.rejects(()=>changePageEditor('home',invalidHome,user,tx),invalid(cards.id,'KITCHEN_STYLES.0.route',/已發布/))
   throw rollback
  })
 }catch(error){if(error!==rollback)throw error}
 finally{try{assert.equal(await fingerprint(),before,'All content, versions and schema must remain unchanged')}finally{await(await database()).close()}}
 console.log('PASS real draft save → rename → publish → locked URL; new series draft rejection → publication → selectable card → publish; all database writes rolled back')
}
