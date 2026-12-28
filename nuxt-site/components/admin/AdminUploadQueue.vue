<script setup lang="ts">
import {videoLimitMB} from '~/shared/cms/upload-check.mjs'
const ready=ref(false)
onMounted(()=>{ready.value=true})
const props=defineProps<{imagesOnly?:boolean}>()
const emit=defineEmits<{uploaded:[item:any],busy:[state:boolean]}>()
const {upload,progress,uploadError}=useCmsUpload()
type Job={file?:File,name:string,status:string,error:string}
const jobs=ref<Job[]>([]),running=ref(false)
useCmsUnsaved(computed(()=>running.value))
async function run(list:Job[]){
 if(!list.length||running.value)return
 running.value=true
 emit('busy',true)
 try{
  for(const job of list){
   if(!job.file)continue
   job.status='上傳中'
   job.error=''
   const result=await upload(job.file,props.imagesOnly?'image':undefined,false)
   job.status=result?'已上傳':'失敗'
   if(result){emit('uploaded',result);job.file=undefined}
   else job.error=uploadError.value
  }
  await refreshNuxtData('cms-media')
 }finally{running.value=false;emit('busy',false)}
}
function choose(e:Event){
 const input=e.target as HTMLInputElement
 const rows=Array.from(input.files||[],file=>({file,name:file.name,status:'等待中',error:''}))
 input.value=''
 const start=jobs.value.length
 jobs.value.push(...rows)
 run(jobs.value.slice(start))
}
</script>
<template>
 <label class="cms-field">{{ imagesOnly?'上傳圖片':'上傳檔案' }}（可多選）
  <input type="file" multiple :disabled="!ready||running" :accept="imagesOnly?'.jpg,.jpeg,.png,.webp,image/png,image/jpeg,image/webp':'.jpg,.jpeg,.png,.webp,image/png,image/jpeg,image/webp,application/pdf,video/mp4'" @change="choose" />
 </label>
 <p class="cms-field-help">{{ imagesOnly?'可混選 JPG、PNG、WebP，每張最多 10 MB，限 4,000 萬像素內。':'圖片最多 10 MB，PDF 30 MB，H.264 MP4 '+videoLimitMB+' MB。' }}</p>
 <ul aria-live="polite">
  <li v-for="(job,i) in jobs" :key="i" class="cms-field-help">
   {{ job.name }} · {{ job.status }} <span v-if="job.status==='上傳中'">{{ progress===100?'驗證及儲存中…':progress+'%' }}</span>
   <template v-if="job.error"><p class="cms-error" role="alert">{{ job.error }}</p><button class="cms-button" type="button" :disabled="!ready||running" @click="run([job])">重試</button></template>
  </li>
 </ul>
 <button v-if="jobs.length&&!running" type="button" class="cms-button" @click="jobs=[]">清除上傳清單</button>
</template>
