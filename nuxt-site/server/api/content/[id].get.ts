import {projectReferences} from '../../cms/series-sources.mjs'
import {forProduct} from '../../../shared/cms/product-details.mjs'
import { readContent,contentAliases } from '../../cms/content.mjs'
import { cmsHandler,cmsUser } from '../../utils/cms'
import {readDraftPreview} from '../../cms/previews.mjs'
export default defineEventHandler(event=>cmsHandler(event,async()=>{
 const id=getRouterParam(event,'id')||'',preview=getQuery(event).preview,draft=getQuery(event).cmsDraft
 const scoped=(body:any)=>id==='data-productBrands'?forProduct(body,getQuery(event).product):projectReferences(id,body)
 if(draft){const user=await cmsUser(event);const body=await readDraftPreview(draft,user.id,id);if(body)return scoped(body)}
 if(preview)await cmsUser(event)
 return scoped(await readContent(id,Boolean(preview)&&(preview===id||(contentAliases as Record<string,string>)[id]===preview)))
}))
