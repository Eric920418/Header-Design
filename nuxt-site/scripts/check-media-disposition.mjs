import assert from 'node:assert/strict'
import {mediaDisposition} from '../server/cms/media-disposition.mjs'

const originalName = "春季型錄 (A+B) '25% #1.pdf"
const pdf = { mime:'application/pdf', filename:'fdb3ac94-d177-4463-8b91-ead5da66f52e.pdf', name:'改過的素材名稱', originalName }
function check(file, expected, action, preview=false) {
  const value=mediaDisposition(file,preview)
  assert.match(value,/^[\x20-\x7e]+$/)
  assert(value.startsWith(action+'; filename="'))
  const encoded=value.split("filename*=UTF-8''")[1]
  assert(!/['()*]/.test(encoded))
  assert.equal(decodeURIComponent(encoded),expected)
  assert(!value.includes(pdf.filename))
}
check(pdf,originalName,'attachment')
check(pdf,originalName,'inline',true)
check({...pdf,originalName:null,name:'配備型錄.pdf'},'配備型錄.pdf','attachment')
check({...pdf,originalName:'../path\\bad\r\nname.exe'},'badname.pdf','attachment')
check({name:'photo.JPG',mime:'image/webp'},'photo.webp','inline')
check({name:'品牌影片.mp4',mime:'video/mp4'},'品牌影片.mp4','inline')
assert.match(mediaDisposition({name:'file.PDF',mime:pdf.mime}),/filename="file.PDF"/)
console.log('PASS media filenames: UTF-8, fallback, preview, rename, path, controls, extension')
