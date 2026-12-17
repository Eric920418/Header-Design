import {createHash} from 'node:crypto'
import {createFile,MP4BoxBuffer} from 'mp4box'
import {fail} from './database.mjs'
import {videoLimit} from '../../shared/cms/upload-check.mjs'

export async function inspectVideo(stream,size){
 if(!Number.isSafeInteger(size)||size<=0||size>videoLimit)fail(413,'MP4 單檔最多 100 MB。')
 const hash=createHash('sha256'),mp4=createFile(false)
 let offset=0,invalid=false
 mp4.onError=()=>{invalid=true}
 try{
  for await(const chunk of stream){
   if(offset+chunk.length>size)fail(400,'影片實際大小與宣告不符。')
   hash.update(chunk)
   mp4.appendBuffer(MP4BoxBuffer.fromArrayBuffer(new Uint8Array(chunk).buffer,offset))
   offset+=chunk.length
   if(invalid)break
  }
  mp4.flush()
  const info=mp4.getInfo()
  if(invalid||offset!==size||!mp4.ftyp||!mp4.mdats.length||!info.videoTracks.length||!info.duration||
   !info.videoTracks.every(t=>/^avc[13]\./i.test(t.codec)&&t.nb_samples>0)||
   !info.audioTracks.every(t=>/^mp4a\.40\.(2|5|29)$/i.test(t.codec)))throw Error()
  for(const track of info.tracks){
   if(mp4.getTrackSamplesInfo(track.id).some(s=>s.offset+s.size>size))throw Error()
  }
 }catch(e){
  if(e.statusCode)throw e
  fail(400,'影片格式不符或內容不完整。請重新匯出 H.264 MP4，音訊使用 AAC 或無音訊。')
 }
 return hash.digest('hex')
}

export function videoRange(value,size){
 if(!value)return null
 const match=/^bytes=(\d*)-(\d*)$/.exec(value)
 if(!match||(!match[1]&&!match[2]))return false
 const start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]))
 const end=match[1]&&match[2]?Math.min(size-1,Number(match[2])):size-1
 if(start>end||start>=size)return false
 return {start,end,length:end-start+1}
}
