<script setup lang="ts">
const props=defineProps<{modelValue:string;label:string}>()
const emit=defineEmits<{'update:modelValue':[value:string]}>()
const {api,message}=useCmsAdmin()
const {data,error,refresh}=await useAsyncData<any[]>('brand-destinations',()=>api('builder-brands'),{getCachedData:()=>undefined})
const published=computed(()=>data.value?.filter(b=>b.published)||[])
const custom=ref(false)
const manual=computed(()=>custom.value||!!props.modelValue&&!published.value.some(b=>b.href===props.modelValue))
function change(e:Event){
 const value=(e.target as HTMLSelectElement).value
 custom.value=value==='custom'
 if(!custom.value)emit('update:modelValue',value)
}
</script>
<template>
 <div class="cms-field">
  <label>{{ label }}<select :value="manual?'custom':modelValue" @change="change">
   <option value="">選擇已發布品牌</option><option v-for="b in published" :key="b.id" :value="b.href">{{ b.name }}</option><option value="custom">自行輸入連結</option>
  </select></label>
  <label v-if="manual">連結網址<input type="text" :value="modelValue" @input="emit('update:modelValue',($event.target as HTMLInputElement).value.trim())" /></label>
  <small v-else>{{ modelValue }}</small>
  <p v-if="data?.some(b=>b.href===modelValue&&!b.published)" class="cms-error">此品牌尚未上架，官網卡片會顯示「即將推出」。</p>
  <p v-if="error" class="cms-error">{{ message(error) }}<button type="button" class="cms-button" @click="refresh()">重新載入</button></p>
 </div>
</template>
