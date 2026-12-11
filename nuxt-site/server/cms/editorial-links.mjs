import {query} from './database.mjs'
import {isArticleDocument,articleUrlIssue} from '../../shared/cms/article-urls.mjs'
import {seriesPageLinks} from '../../shared/cms/navigation.mjs'
function issue(documentId,path,message){throw Object.assign(new Error(message),{statusCode:400,fieldErrors:[{documentId,path,message}]})}
export async function validateEditorialLinks(id,body,connection){
 if(isArticleDocument(id)){
  const row=(await query('SELECT v.body AS draftBody,p.body AS publishedBody FROM cms.Documents d LEFT JOIN cms.Versions v ON v.id=d.draftId LEFT JOIN cms.Versions p ON p.id=d.publishedId WHERE d.id=@id',{id},connection)).recordset[0]
  const error=articleUrlIssue(id,JSON.parse(row?.draftBody||'{}'),body,JSON.parse(row?.publishedBody||'{}'))
  if(error)issue(id,error.path,error.message)
 }
 if(id==='data-kitchenStyles'&&Array.isArray(body?.KITCHEN_STYLES)){
  const row=(await query("SELECT v.body FROM cms.Documents d JOIN cms.Versions v ON v.id=d.publishedId WHERE d.id=N'data-kitchenSeries'",{},connection)).recordset[0]
  const destinations=new Set(seriesPageLinks(JSON.parse(row?.body||'{}')).map(page=>page.href))
  for(const [index,card]of body.KITCHEN_STYLES.entries())if(card&&!(card.available===false&&!card.route)&&!destinations.has(card.route))issue(id,`KITCHEN_STYLES.${index}.route`,'請選擇已發布的品牌系列；此連結目前沒有對應的已發布系列內頁。')
 }
}
