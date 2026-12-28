import {checkUpload,uploadFile} from '~/shared/cms/upload-check.mjs'

export function useCmsUpload(){
 const {api,message}=useCmsAdmin(),uploading=ref(false),progress=ref(0),uploadError=ref('')
 async function upload(file:File,kind?:'image'|'pdf'|'video',reload=true){
  uploading.value=true
  progress.value=0
  uploadError.value=''
  let stage='檔案檢查'
  try{
   file=uploadFile(file)
   await checkUpload(file,kind)
   if(file.type==='video/mp4'){
    stage='取得影片上傳授權'
    const info={name:file.name,size:file.size,mime:file.type}
    const {put}=await import('@vercel/blob/client')
    const {id,pathname,token}=await api('video-upload',{method:'POST',body:info})
    stage='傳送影片'
    await put(pathname,file,{access:'private',token,contentType:file.type,multipart:true,onUploadProgress:e=>{progress.value=Math.round(e.percentage)}})
    stage='驗證影片格式與儲存'
    progress.value=100
    const result=await api('video-upload',{method:'PATCH',body:{...info,id}})
    if(reload)await refreshNuxtData('cms-media')
    return result
   }
   stage='建立上傳'
   const {id}=await api('media-upload',{method:'POST',body:{name:file.name,mime:file.type,size:file.size}})
   const chunkSize=2*1024*1024
   for(let offset=0;offset<file.size;offset+=chunkSize){
    stage=`傳送檔案（${progress.value}%）`
    await api(`media-upload?id=${id}&offset=${offset}`,{method:'PUT',headers:{'Content-Type':'application/octet-stream'},body:file.slice(offset,offset+chunkSize)})
    progress.value=Math.round(Math.min(file.size,offset+chunkSize)/file.size*100)
   }
   stage='驗證及儲存檔案'
   const result=await api(`media-upload?id=${id}`,{method:'PATCH'})
   stage='檔案已儲存，重新載入素材清單'
   if(reload)await refreshNuxtData('cms-media')
   return result
  }catch(e){
   uploadError.value=`${file.name}｜${stage}失敗\n${message(e)}`
   return null
  }finally{uploading.value=false}
 }
 return{upload,uploading,progress,uploadError}
}
