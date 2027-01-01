import {audit,query,fail,transaction,randomUUID} from './database.mjs'
import {BUILDER_SERIES_ID,builderBookingDefault} from '../../shared/cms/builder-series.mjs'
import {withdrawalColumn} from './publication.mjs'
import {documentSchema} from '../../shared/cms/document-schema.mjs'

export const isKitchenBrand=id=>typeof id==='string'&&/^builder-brand-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id)
export function brandSlug(value){
 if(typeof value!=='string'||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)||value.length>80||['catalogues','sakura-kitchen','index'].includes(value))
  fail(400,'品牌網址請填寫 1 至 80 個小寫英文字母或數字，可用單一連字號分隔，並避開保留網址。')
 return value
}
export async function kitchenBrands(admin=false){
 const rows=(await query(`SELECT d.id,d.title,d.route,d.revision,d.publishedId,d.draftId,${withdrawalColumn},
 JSON_VALUE(v.body,'$.cmsSettings.visible') AS visible
 FROM cms.Documents d LEFT JOIN cms.Versions v ON d.publishedId=v.id
 WHERE d.id=@original OR d.id LIKE 'builder-brand-%' ORDER BY CASE WHEN d.id=@original THEN 0 ELSE 1 END,d.title`,{original:BUILDER_SERIES_ID})).recordset
 return rows.flatMap(d=>{
  const original=d.id===BUILDER_SERIES_ID
  const published=!!d.publishedId&&d.visible!=='false'
  const href=original?'/builders/sakura-kitchen':d.route
  if(!admin)return published?[{href}]:[]
  return [{id:d.id,name:original?'SAKURA KITCHEN':d.title,href,revision:d.revision,published,locked:original||!!d.publishedId||d.withdrawn,
   status:d.withdrawn||d.publishedId&&!published?'目前已下架':published?(d.draftId===d.publishedId?'官網已刊登':'有未發布修改'):'草稿'}]
 })
}
export async function saveKitchenBrand(input,user,create){
 const id=create?'builder-brand-'+randomUUID():input?.id
 if(!isKitchenBrand(id))fail(400,'品牌識別碼無效。')
 const name=typeof input?.name==='string'?input.name.trim():''
 if(!name||name.length>100)fail(400,'請填寫 1 至 100 字的品牌名稱。')
 const route='/builders/'+brandSlug(create&&!input.slug?'brand-'+id.slice(-12):input.slug)
 return transaction(async tx=>{
  const collision=await query('SELECT id FROM cms.Documents WITH(UPDLOCK,HOLDLOCK) WHERE route=@route AND id<>@id',{id,route},tx)
  if(collision.recordset.length)fail(409,'這個網址已被使用，請換一個品牌代稱。')
  if(create){
   const source=(await query('SELECT schemaJson,category FROM cms.Documents WHERE id=@original',{original:BUILDER_SERIES_ID},tx)).recordset[0]
   if(!source)fail(409,'找不到廚房品牌版型。')
   const schema=documentSchema(BUILDER_SERIES_ID,JSON.parse(source.schemaJson))
   schema.fields.series.template={name:'',image:''}
   const copy=Object.fromEntries(schema.fields.copy.required.map(key=>[key,'']))
   Object.assign(copy,{text3:name,field5:name,field9:'/builders#appointment',text10:'立即',text11:'預約',field12:'/about/advantage',text15:'Brand Commitment',text17:'Our Advantages',field24:builderBookingDefault,text25:'立即預約',text26:'EXPLORE OUR COLLECTIONS',field30:builderBookingDefault,text31:'立即預約'})
   const body={copy,series:[{name:'',image:''}],cmsSettings:{visible:true,seoTitle:'',seoDescription:''}}
   await query(`INSERT cms.Documents(id,title,category,route,schemaJson,draftId) VALUES(@id,@name,@category,@route,@schema,@version);
    INSERT cms.Versions(id,documentId,body,actor) VALUES(@version,@id,@body,@actor)`,
    {id,name,route,category:source.category,schema:JSON.stringify(schema),version:randomUUID(),body:JSON.stringify(body),actor:user.id},tx)
  }else{
   const d=(await query(`SELECT d.revision,d.publishedId,${withdrawalColumn} FROM cms.Documents d WITH(UPDLOCK,HOLDLOCK) WHERE d.id=@id`,{id},tx)).recordset[0]
   if(!d||d.revision!==input.revision)fail(409,'品牌已變更，請重新載入。')
   if(d.publishedId||d.withdrawn)fail(409,'首次發布後品牌網址固定，下架也無法變更。')
   await query('UPDATE cms.Documents SET title=@name,route=@route,revision=revision+1,updatedAt=SYSUTCDATETIME() WHERE id=@id',{id,name,route},tx)
  }
  await audit(user.id,create?'brand-create':'brand-settings',id,tx)
  return {id,route}
 })
}
