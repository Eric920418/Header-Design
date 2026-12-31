import assert from 'node:assert/strict'
import sharp from 'sharp'
import {checkUpload} from '../shared/cms/upload-check.mjs'
import { PDFDocument } from 'pdf-lib'
import { validateChunk as validateRange } from '../server/cms/upload-storage.mjs'
const validateChunk=(stored,part,offset,total)=>validateRange(stored.length,stored.subarray(offset,offset+part.length),part,offset,total)
import { normalizeMedia } from '../server/cms/media.mjs'
const b=Buffer.from('abcd')
assert.equal(validateChunk(Buffer.alloc(0),b,0,8),true)
assert.equal(validateChunk(b,b,0,8),false)
for(const args of [[b,b,2,8],[b,b,5,10],[b,b,-1,8],[b,b,4,7],[b,Buffer.alloc(0),4,8]])assert.throws(()=>validateChunk(...args))
assert.throws(()=>validateChunk(Buffer.alloc(0),Buffer.alloc(2*1024*1024+1),0,3*1024*1024))
const png=await sharp({create:{width:5,height:5,channels:3,background:'white'}}).png().toBuffer()
assert.equal((await normalizeMedia(png,'image/png')).mime,'image/webp')
assert.equal((await normalizeMedia(png,'image/jpeg')).mime,'image/webp')
await assert.rejects(()=>normalizeMedia(png,'application/pdf'))
await assert.rejects(()=>normalizeMedia(png.subarray(0,24),'image/jpeg'))
await assert.rejects(()=>normalizeMedia(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"/>'),'image/png'))
await assert.rejects(()=>normalizeMedia(Buffer.from('fake'),'image/png'))
const pdf=await PDFDocument.create();pdf.addPage()
assert.equal((await normalizeMedia(Buffer.from(await pdf.save()),'application/pdf')).mime,'application/pdf')
await assert.rejects(()=>normalizeMedia(Buffer.from('%PDF-1.7 broken %%EOF'),'application/pdf'))
const file=(bytes,type)=>new File([bytes],'測試檔案',{type})
for(const [bytes,type] of [[png,'image/png'],[await sharp(png).jpeg().toBuffer(),'image/jpeg'],[await sharp(png).webp().toBuffer(),'image/webp']]){
 await checkUpload(file(bytes,type),'image')
 await assert.rejects(checkUpload(file(bytes,type),'pdf'),/PDF/)
}
await checkUpload(file(await pdf.save(),'application/pdf'),'pdf')
await checkUpload(file(png,'image/jpeg'),'image')
await assert.rejects(checkUpload(file(await pdf.save(),'image/png'),'image'),/PDF/)
await assert.rejects(checkUpload(file(png,'application/pdf'),'pdf'),/PNG/)
await assert.rejects(checkUpload(file(await pdf.save(),'application/pdf'),'image'),/圖片/)
await assert.rejects(checkUpload(file('','image/png')),/檔案內容為空/)
await assert.rejects(checkUpload(file('invalid','image/png')),/無法辨識/)
for(const [type,limit] of [['image/png',10],['application/pdf',30]])await assert.rejects(checkUpload({type,size:limit*1024*1024+1}),new RegExp(limit+' MB'))
console.log('media validation / chunk bounds / duplicate / gaps: passed')
