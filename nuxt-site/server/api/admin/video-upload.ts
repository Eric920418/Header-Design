import {copy,del,get,head} from '@vercel/blob'
import {generateClientTokenFromReadWriteToken} from '@vercel/blob/client'
import {cmsHandler,cmsWrite} from '../../utils/cms'
import {audit,query,fail,randomUUID,transaction,throttle} from '../../cms/database.mjs'
import {inspectVideo} from '../../cms/video.mjs'
import {videoLimit} from '../../../shared/cms/upload-check.mjs'

export default defineEventHandler(event=>cmsHandler(event,async()=>{
 const user=await cmsWrite(event)
 if(!process.env.BLOB_READ_WRITE_TOKEN)fail(503,'影片儲存服務尚未設定。')
 const b=await readBody(event)
 if(typeof b?.name!=='string'||!b.name.trim()||b.name.length>255||b.mime!=='video/mp4'||!Number.isSafeInteger(b.size)||b.size<=0||b.size>videoLimit)fail(400,'請選擇有效的 MP4，單檔最多 100 MB。')
 const path=(id:string)=>'cms-pending/'+user.id+'/'+id+'.mp4'
 if(event.method==='POST'){
  await throttle('video:'+user.id,10,3600)
  const id=randomUUID(),pathname=path(id)
  const token=await generateClientTokenFromReadWriteToken({pathname,allowedContentTypes:['video/mp4'],maximumSizeInBytes:b.size,validUntil:Date.now()+3600000,addRandomSuffix:false,allowOverwrite:false,ttlDays:1})
  return {id,pathname,token}
 }
 if(event.method!=='PATCH'||typeof b.id!=='string'||!(/^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/.test(b.id)))fail(400,'影片上傳識別碼錯誤。')
 const id=b.id,source=path(id),filename='cms-videos/'+id+'.mp4'
 const result={id,src:'/media/'+id,name:b.name,mime:b.mime}
 if((await query('SELECT id FROM cms.Media WHERE id=@id AND filename=@filename',{id,filename})).recordset.length)return result
 const metadata=await head(source)
 if(metadata.size!==b.size||metadata.contentType!==b.mime||metadata.pathname!==source)fail(400,'影片檔案大小或格式不符。')
 const object=await get(source,{access:'private'})
 if(!object?.stream)throw createError({statusCode:409,message:'未找到已傳送的影片，請重新選擇。'})
 const hash=await inspectVideo(object.stream,b.size)
 // Copy out of the expiring staging prefix only after inspecting the complete MP4.
 const permanent=await copy(source,filename,{access:'private',contentType:b.mime,addRandomSuffix:false,allowOverwrite:false})
 if(permanent.expiresAt)fail(409,'無法永久保存影片，請重試。')
 try{
  await transaction(async(tx:any)=>{
   await query('INSERT cms.Media(id,name,mime,size,filename,hash) VALUES(@id,@name,@mime,@size,@filename,@hash)',{id,name:b.name,mime:b.mime,size:b.size,filename,hash},tx)
   await audit(user.id,'media-upload',id,tx)
  })
 }catch(error){
  if(!(await query('SELECT id FROM cms.Media WHERE id=@id',{id})).recordset.length)await del(filename)
  throw error
 }
 await del(source).catch(()=>{}) // private temporary file also has a one-day TTL
 return result
}))
