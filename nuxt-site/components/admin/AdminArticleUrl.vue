<script setup lang="ts">
const props=defineProps<{modelValue:string;prefix?:string;readonly?:boolean;invalid?:boolean;describedby?:string}>()
const emit=defineEmits<{'update:modelValue':[value:string]}>()
const hintId=useId(),origin=ref('')
const url=computed(()=>origin.value+(props.prefix||'/')+encodeURIComponent(props.modelValue||''))
onMounted(()=>{origin.value=window.location.origin})
</script>
<template>
 <div class="cms-field cms-article-url">
  <label>自訂文章網址<input type="text" inputmode="url" autocomplete="off" autocapitalize="none" :spellcheck="false" :value="modelValue" :readonly="props.readonly" maxlength="160" :aria-invalid="invalid" :aria-describedby="[hintId,describedby].filter(Boolean).join(' ')" @input="emit('update:modelValue',($event.target as HTMLInputElement).value)" /></label>
  <p :id="hintId" class="cms-field-help">{{ props.readonly?'這篇文章已發布，網址已鎖定。':'只填網址最後一段，可用英文、數字、連字號（-）與底線（_）；首次發布前可修改，發布後鎖定。' }}</p>
  <p class="cms-field-help">網址預覽<code>{{ url }}</code></p>
 </div>
</template>
<style scoped>
.cms-article-url code{display:block;margin-top:4px;overflow-wrap:anywhere;white-space:normal;}
</style>
