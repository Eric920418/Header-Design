export const videoLimitMB=500
export const videoLimit=videoLimitMB*1024*1024
// Some file pickers report a legacy MIME type or none. Decode and verify bytes independently.
export function uploadFile(file){
 const alias={'image/x-png':'image/png','image/jpg':'image/jpeg','image/pjpeg':'image/jpeg'}
 const ext=file.name?.split('.').pop()?.toLowerCase()
 const type=alias[file.type]||(!file.type||file.type==='application/octet-stream'?{png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp'}[ext]:null)
 return type?new File([file],file.name,{type,lastModified:file.lastModified}):file
}
export const imageTypes = { jpeg:'image/jpeg', png:'image/png', webp:'image/webp' }
export function compatibleImageTypes(declared, actual) {
 const allowed = Object.values(imageTypes)
 return allowed.includes(declared) && allowed.includes(actual)
}
const formats={'video/mp4':'MP4','image/jpeg':'JPG','image/png':'PNG','image/webp':'WebP','application/pdf':'PDF'}

// Only sniff the signature here. The server still decodes images and validates PDF content.
function signature(bytes){
 const matches=(...prefix)=>prefix.every((n,i)=>bytes[i]===n)
 if(matches(0xff,0xd8,0xff))return 'image/jpeg'
 if(matches(137,80,78,71,13,10,26,10))return 'image/png'
 const header=String.fromCharCode(...bytes)
 if(header.slice(4,8)==='ftyp')return 'video/mp4'
 if(header.startsWith('RIFF')&&header.slice(8,12)==='WEBP')return 'image/webp'
 if(header.startsWith('%PDF-'))return 'application/pdf'
}

export async function checkUpload(file,kind){
 const pdf=file.type==='application/pdf',video=file.type==='video/mp4'
 if(!file.size)throw Error('檔案內容為空，請重新選擇檔案。')
 if(!Object.hasOwn(formats,file.type)||kind==='image'&&(pdf||video)||kind==='pdf'&&!pdf||kind==='video'&&!video){
  throw Error(kind==='video'?'請選擇 MP4 影片。':kind==='pdf'?'請選擇未加密的 PDF 檔案。':kind==='image'?'請選擇 JPG、PNG 或 WebP 圖片。':'請選擇 JPG、PNG、WebP 圖片、PDF 或 MP4 檔案。')
 }
 const limit=video?videoLimitMB:pdf?30:10
 if(file.size>limit*1024*1024)throw Error(`這份檔案太大，最大可上傳 ${limit} MB。`)
 const actual=signature(new Uint8Array(await file.slice(0,12).arrayBuffer()))
 if(!actual)throw Error(`無法辨識檔案內容，請使用原始檔重新匯出為 ${formats[file.type]}。`)
 if(actual!==file.type && !compatibleImageTypes(file.type,actual))throw Error(`檔案內容是 ${formats[actual]}，上傳格式卻是 ${formats[file.type]}。請從原始檔重新匯出，勿直接修改副檔名。`)
}
