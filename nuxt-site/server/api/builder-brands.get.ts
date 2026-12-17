import {cmsHandler,cmsUser} from '../utils/cms'
import {query,fail} from '../cms/database.mjs'
import {brandSlug,kitchenBrands} from '../cms/kitchen-brands.mjs'
export default defineEventHandler(event=>cmsHandler(event,async()=>{
 const {slug,preview}=getQuery(event)
 if(slug===undefined)return kitchenBrands()
 if(preview)await cmsUser(event)
 const row=(await query(`SELECT d.id FROM cms.Documents d JOIN cms.Versions v ON v.id=${preview?'d.draftId':'d.publishedId'}
 WHERE d.route=@route AND d.id LIKE 'builder-brand-%' AND ISNULL(JSON_VALUE(v.body,'$.cmsSettings.visible'),'true')='true'`,
 {route:'/builders/'+brandSlug(slug)})).recordset[0]
 if(!row)fail(404,'找不到此品牌或尚未發布。')
 return {id:row.id}
}))
