import { query,transaction,fail,audit } from '../../cms/database.mjs'
import { cmsHandler,cmsUser,cmsWrite } from '../../utils/cms'
import { normalizeMedia,saveMedia } from '../../cms/media.mjs'
import {mediaLibrary} from '../../../shared/cms/media-library.mjs'
export default defineEventHandler(event=>cmsHandler(event,async()=>{
 if(event.method==='GET'){
  await cmsUser(event)
  const rows=(await query(`
   SELECT m.*, (
    SELECT d.id AS documentId,d.title,
     CASE MAX(CASE WHEN r.versionId=d.publishedId THEN 2 WHEN r.versionId=d.draftId THEN 1 ELSE 0 END)
      WHEN 2 THEN 'published' WHEN 1 THEN 'draft' ELSE 'history' END AS state
    FROM cms.MediaRefs r JOIN cms.Versions v ON v.id=r.versionId
    JOIN cms.Documents d ON d.id=v.documentId WHERE r.mediaId=m.id
    GROUP BY d.id,d.title FOR JSON PATH
   ) AS uses FROM cms.Media m ORDER BY createdAt DESC`)).recordset
  const versions=(await query(`SELECT d.id,d.title,d.route,d.schemaJson,d.publishedId,d.draftId,v.id AS versionId,v.body
   FROM cms.Documents d JOIN cms.Versions v ON v.id=d.publishedId OR v.id=d.draftId`)).recordset
  return mediaLibrary(rows,versions)
 }
 const user=await cmsWrite(event)
 if(event.method==='PATCH'){
  const b=await readBody(event);if(!b||typeof b.name!=='string'||!b.name.trim()||b.name.length>255||typeof b.alt!=='string'||b.alt.length>500||typeof b.category!=='string'||b.category.length>80||typeof b.archived!=='boolean')fail(400,'素材欄位格式錯誤')
  return transaction(async(tx:any)=>{
   if(b.archived&&(await query('SELECT TOP(1) mediaId FROM cms.MediaRefs WHERE mediaId=@id',{id:b.id},tx)).recordset.length)fail(409,'此素材仍被內容或歷史版本引用，無法封存')
   const r=await query('UPDATE cms.Media SET originalName=COALESCE(originalName,name),name=@name,alt=@alt,category=@category,archived=@archived,revision=revision+1 WHERE id=@id AND revision=@revision',{id:b.id,name:b.name,alt:b.alt,category:b.category,archived:b.archived,revision:b.revision},tx);if(!r.rowsAffected[0])fail(409,'素材已變更，請重新載入');await audit(user.id,'media-update',b.id,tx);return{ok:true}
  })
 }
 if(event.method!=='POST')fail(405,'不支援的操作')
 const length=Number(getHeader(event,'content-length'));if(!length||length>31*1024*1024)fail(413,'上傳總大小不可超過 31MB')
 const parts=await readMultipartFormData(event);const files=parts?.filter(p=>p.name==='file'&&p.filename)||[];if(files.length!==1)fail(400,'請一次上傳一個檔案')
 const file=files[0]!
 const normalized=await normalizeMedia(file.data,file.type)
 return transaction((tx:any)=>saveMedia(normalized,(file.filename||'素材').slice(0,255),user.id,tx))
}))
