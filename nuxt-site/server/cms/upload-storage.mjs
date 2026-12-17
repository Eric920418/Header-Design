import {query,fail} from './database.mjs'

const chunkSize=2*1024*1024

// Each command stays below the SQL log-rate timeout. The caller owns the
// transaction, so readers can never observe a partially written media file.
export async function writeMediaBytes(id,bytes,tx){
 await query('INSERT cms.MediaBytes(id,bytes) VALUES(@id,@part)',{id,part:bytes.subarray(0,chunkSize)},tx)
 for(let offset=chunkSize;offset<bytes.length;offset+=chunkSize){
  await query('UPDATE cms.MediaBytes SET bytes.WRITE(@part,NULL,0) WHERE id=@id',{id,part:bytes.subarray(offset,offset+chunkSize)},tx)
 }
}

export function validateChunk(storedSize,existing,part,offset,total){
 if(!Buffer.isBuffer(part)||!part.length||part.length>chunkSize||!Number.isSafeInteger(offset)||offset<0||offset+part.length>total)fail(400,'上傳區塊大小或位置不正確')
 if(offset<storedSize){
  if(offset+part.length<=storedSize&&existing?.equals(part))return false
  fail(409,'重複區塊內容不符')
 }
 if(offset!==storedSize)fail(409,'上傳區塊不連續，請重新上傳')
 return true
}

// Independent autocommits. Never clear active uploads, and retain completed
// IDs for PATCH retries until expiry. Interrupted work resumes on later calls.
export async function cleanupUploads(){
 const deadline=Date.now()+45000
 for(let step=0;step<16&&Date.now()<deadline;step++){
  const result=await query(`
   -- A pooled connection can still have the upload transaction’s SERIALIZABLE isolation.
   SET TRANSACTION ISOLATION LEVEL READ COMMITTED;
   DELETE TOP (32) FROM cms.MediaUploads WITH(READPAST,READCOMMITTEDLOCK)
    WHERE expiresAt<=SYSUTCDATETIME() AND DATALENGTH(bytes)=0;
   WITH candidate AS (
    SELECT TOP (1) bytes FROM cms.MediaUploads WITH(UPDLOCK,READPAST,READCOMMITTEDLOCK)
     WHERE (mediaId IS NOT NULL OR expiresAt<=SYSUTCDATETIME()) AND DATALENGTH(bytes)>0
     ORDER BY expiresAt,id
   )
   UPDATE candidate SET bytes.WRITE(NULL,CASE WHEN DATALENGTH(bytes)>@chunk THEN DATALENGTH(bytes)-@chunk ELSE 0 END,NULL);
  `,{chunk:chunkSize})
  if(!result.rowsAffected.some(n=>n>0))break
 }
}
