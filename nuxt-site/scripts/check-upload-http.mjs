import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {randomBytes,randomUUID} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {setTimeout as sleep} from 'node:timers/promises'
import sharp from 'sharp'
import {PDFDocument} from 'pdf-lib'
import {database,query,passwordHash,digest} from '../server/cms/database.mjs'
import {normalizeMedia} from '../server/cms/media.mjs'
import {checkUpload} from '../shared/cms/upload-check.mjs'

assert.equal(process.env.NUXT_DESIGN_DB_SERVER,'127.0.0.1')
assert.equal(process.env.CMS_DB_DATABASE||process.env.NUXT_DESIGN_DB_DATABASE,'SakuraWebsiteDev')
const base='http://127.0.0.1:38437',path='/api/admin/media-upload',chunk=2*1024*1024
const id=randomUUID(),email=id+'@example.test',password=randomBytes(24).toString('hex')
const gate=randomUUID(),cookies=new Map()
let csrf='',server,created=false
async function request(url,method='GET',body,status=200){
 const binary=Buffer.isBuffer(body),headers={Origin:base,Cookie:[...cookies].map(([k,v])=>k+'='+v).join('; '),'X-CSRF-Token':csrf}
 if(body)headers['Content-Type']=binary?'application/octet-stream':'application/json'
 const r=await fetch(base+url,{method,headers,redirect:'manual',body:binary?body:JSON.stringify(body),signal:AbortSignal.timeout(30000)})
 for(const c of r.headers.getSetCookie()){const [k,v]=c.split(';')[0].split('=');cookies.set(k,v)}
 if(r.status!==status)throw Error(method+' '+url+' returned '+r.status+' '+(await r.text()).slice(0,300))
 return url.startsWith('/media/')?Buffer.from(await r.arrayBuffer()):r.json()
}
async function verify(bytes,mime,name){
 await checkUpload(new File([bytes],name,{type:mime}))
 const upload=await request(path,'POST',{name,size:bytes.length,mime})
 const url=path+'?id='+upload.id
 await request(url+'&offset=1','PUT',bytes.subarray(0,5),409)
 await request(url,'PATCH',undefined,409)
 for(let offset=0;offset<bytes.length;offset+=chunk){
  const part=bytes.subarray(offset,offset+chunk)
  await request(url+'&offset='+offset,'PUT',part)
  if(!offset){
   await request(url+'&offset=0','PUT',part)
   await request(url+'&offset=0','PUT',Buffer.from([part[0]^1]),409)
  }
 }
 const media=await request(url,'PATCH')
 assert.equal((await request(url,'PATCH')).id,media.id)
 const out=await request(media.src)
 if(mime==='application/pdf'){
  await request('/api/admin/media','PATCH',{id:media.id,revision:1,name:'重新命名',alt:'',category:'測試',archived:false})
  const headers={Cookie:[...cookies].map(([k,v])=>k+'='+v).join('; ')}
  for(const [suffix,action] of [['','attachment'],['?preview=1','inline']]){
   for(const method of ['HEAD','GET']){
    const response=await fetch(base+media.src+suffix,{method,headers})
    assert.equal(response.status,200)
    const disposition=response.headers.get('content-disposition')
    assert(disposition?.startsWith(action+'; filename="'))
    assert.equal(decodeURIComponent(disposition.split("filename*=UTF-8''")[1]),name)
    await response.body?.cancel()
   }
  }
  console.log('PASS original PDF name after rename, HEAD/GET preview and download')
 }
 const expected=await normalizeMedia(bytes,mime)
 assert.equal(digest(out),digest(expected.bytes))
 assert.equal(media.mime,expected.mime)
 console.log('PASS',mime,bytes.length,'=>',out.length,'bytes, SHA-256 and replay')
}
try{
 const start=(await query('SELECT DB_NAME() AS db,COUNT(*) AS n FROM cms.MediaUploads')).recordset[0]
 assert.equal(start.db,'SakuraWebsiteDev')
 assert.equal(start.n,0,'Use an isolated local DB with no pending uploads')
 server=spawn(process.execPath,['.output/server/index.mjs'],{env:{...process.env,NUXT_PREVIEW_PASSWORD:gate,CMS_MEDIA_STORAGE:'sql',NITRO_HOST:'127.0.0.1',NITRO_PORT:'38437'},stdio:['ignore','pipe','inherit']})
 await new Promise((resolve,reject)=>{
  server.once('exit',()=>reject(Error('Server startup failed')))
  server.stdout.once('data',resolve)
 })
 await request('/api/preview-access','POST',{password:gate})
 await query("INSERT cms.Users(id,email,name,password,role,mustChange) VALUES(@id,@email,N'測試',@password,'editor',0)",{id,email,password:passwordHash(password)})
 created=true
 await request('/api/admin/login','POST',{email,password})
 csrf=(await request('/api/admin/session')).csrf
 const active=Buffer.from('active')
 for(let n=0;n<11;n++){
  const bytes=n===0?active:n===1?Buffer.alloc(3*chunk+1,65):Buffer.from('expired')
  await query(`INSERT cms.MediaUploads(id,userId,name,mime,size,bytes,expiresAt)
   VALUES(NEWID(),@id,'fixture','application/pdf',@size,@bytes,DATEADD(hour,@hours,SYSUTCDATETIME()))`,
   {id,bytes,size:bytes.length+1,hours:n===0?1:-1})
 }
 const image=sharp(randomBytes(1800*1800*3),{raw:{width:1800,height:1800,channels:3}})
 await verify(await image.png().toBuffer(),'image/jpeg','large.jpg')
 await verify(await image.resize(128).jpeg().toBuffer(),'image/png','small.png')
 await verify(await image.webp().toBuffer(),'image/webp','small.webp')
 if(process.argv[2])await verify(await readFile(process.argv[2]),'application/pdf','reference.pdf')
 const pdf=await PDFDocument.create();pdf.addPage()
 const content=Buffer.from(await pdf.save()),end=Buffer.from('\n%%EOF')
 await verify(Buffer.concat([content,Buffer.alloc(30*1024*1024-content.length-end.length,32),end]),'application/pdf','配備型錄 (下載).pdf')
 let rows
 for(let n=0;n<100;n++){
  rows=(await query('SELECT SUBSTRING(bytes,1,6) AS head,DATALENGTH(bytes) AS size,mediaId FROM cms.MediaUploads WHERE userId=@id',{id})).recordset
  if(rows.length===(process.argv[2]?6:5)&&rows.every(r=>r.mediaId?Number(r.size)===0:Number(r.size)===active.length&&r.head.equals(active)))break
  await sleep(100)
 }
 assert.equal(rows.length,process.argv[2]?6:5)
 assert.equal(rows.filter(r=>!r.mediaId).length,1)
 assert(rows.every(r=>r.mediaId?Number(r.size)===0:Number(r.size)===active.length&&r.head.equals(active)))
 console.log('PASS expired jobs removed, active bytes preserved, completed bytes released')
}finally{
 server?.kill()
 if(created)await query(`DELETE cms.MediaUploads WHERE userId=@id;
 DELETE cms.Media WHERE CONVERT(nvarchar(36),id) IN (SELECT subject FROM cms.Audit WHERE actor=@id AND action='media-upload');
 DELETE cms.Audit WHERE actor=@id; DELETE cms.Sessions WHERE userId=@id;
 DELETE cms.RateLimits WHERE id IN (@login,@upload);
 DELETE cms.Users WHERE id=@id AND email=@email`,{id,email,login:digest('login-account:'+email),upload:digest('media-upload:'+id)})
 await(await database()).close()
}
