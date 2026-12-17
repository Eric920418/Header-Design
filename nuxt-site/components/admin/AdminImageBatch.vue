<script setup lang="ts">
const props=defineProps<{modelValue:string[];max?:number}>()
const emit=defineEmits<{'update:modelValue':[value:string[]]}>()
const open=ref(false),busy=ref(false),picks=ref<string[]>([])
function toggle(item:any){
 const index=picks.value.indexOf(item.src)
 if(index>=0)picks.value.splice(index,1)
 else picks.value.push(item.src)
}
const next=computed(()=>[...props.modelValue.filter(Boolean),...picks.value])
function close(){if(!busy.value){picks.value=[];open.value=false}}
function append(){emit('update:modelValue',next.value);close()}
</script>
<template>
 <button type="button" class="cms-button" @click="open=true">批次加入圖片</button>
 <AdminDialog :open="open" title="批次加入圖片" wide @close="close">
  <AdminUploadQueue images-only @busy="busy=$event" @uploaded="toggle" />
  <p class="cms-field-help">依點選順序加入清單末端。新上傳的圖片會自動選取。</p>
  <div class="cms-actions">
   <button v-for="(src,i) in picks" :key="src" type="button" class="cms-button" :aria-label="'取消第 '+(i+1)+' 張'" @click="toggle({src})">{{ i+1 }}<AdminThumbnail :src="src" alt="" />×</button>
   <button type="button" class="cms-button" :disabled="busy||!picks.length||!!max&&next.length>max" @click="append">加入 {{ picks.length }} 張圖片</button>
  </div>
  <p v-if="max&&next.length>max" class="cms-error">最多可放 {{ max }} 張圖片。</p>
  <AdminMediaGrid picking multiple kind="image" :picks="picks" @select="toggle" />
 </AdminDialog>
</template>
