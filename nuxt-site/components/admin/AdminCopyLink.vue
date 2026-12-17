<script setup lang="ts">
const props=defineProps<{label:string;path:string}>()
const origin=useRequestURL().origin
const url=computed(()=>new URL(props.path,origin).href)
const field=ref<HTMLInputElement>()
const error=ref(''),notice=ref('')
watch(url,()=>{error.value='';notice.value=''})
async function copy(){
 error.value='';notice.value=''
 try{
  await navigator.clipboard.writeText(url.value)
  notice.value='已複製連結'
 }catch(e){
  field.value?.select()
  error.value='無法自動複製，請手動複製已選取的網址。'+String(e)
 }
}
</script>
<template>
 <div class="cms-form">
  <label class="cms-field">{{ label }}<input ref="field" type="text" readonly :value="url" @focus="field?.select()" /></label>
  <div class="cms-actions"><button type="button" class="cms-button" @click="copy">複製連結</button><span role="status">{{ notice }}</span></div>
  <p v-if="error" role="alert" class="cms-error">{{ error }}</p>
 </div>
</template>
