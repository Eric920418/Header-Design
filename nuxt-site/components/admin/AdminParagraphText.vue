<script setup lang="ts">
import {seriesIntroText,seriesIntroParagraphs} from '~/shared/cms/series-editor.mjs'
const props=defineProps<{modelValue:string[];label:string;readonly?:boolean;invalid?:boolean;describedby?:string}>()
const emit=defineEmits<{'update:modelValue':[value:string[]]}>()
const input=ref<HTMLTextAreaElement>(),text=computed(()=>seriesIntroText(props.modelValue))
let observer:ResizeObserver|undefined,width=0
function resize(){
 const element=input.value
 if(!element)return
 element.style.height='auto'
 element.style.height=element.scrollHeight+element.offsetHeight-element.clientHeight+'px'
}
function update(event:Event){
 emit('update:modelValue',seriesIntroParagraphs((event.target as HTMLTextAreaElement).value,props.modelValue))
 resize()
}
watch(text,()=>nextTick(resize))
onMounted(()=>{
 resize()
 observer=new ResizeObserver(([entry])=>{if(entry&&entry.contentRect.width!==width){width=entry.contentRect.width;resize()}})
 if(input.value)observer.observe(input.value)
})
onBeforeUnmount(()=>observer?.disconnect())
</script>
<template>
 <div class="cms-field cms-paragraph-text"><label>{{ label }}<textarea ref="input" :value="text" :readonly="props.readonly" :aria-invalid="invalid" :aria-describedby="describedby" rows="6" @input="update" /></label></div>
</template>
<style scoped>
.cms .cms-paragraph-text textarea{field-sizing:fixed;min-height:180px;max-height:none;overflow:hidden;resize:vertical;}
</style>
