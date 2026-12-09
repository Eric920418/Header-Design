<script setup lang="ts">
import {articleTableLimits,articleTableIssue,newArticleTable,editArticleTable,materialTableGrid,editMaterialTable} from '~/shared/cms/article-tables.mjs'
const props=defineProps<{modelValue?:any;documentId?:string;path?:string;legacy?:boolean}>()
const emit=defineEmits<{'update:modelValue':[value:any]}>()
const errors=inject<any>('cms-field-errors',ref([])),notice=ref('')
const table=computed(()=>!props.modelValue?undefined:props.legacy?materialTableGrid(props.modelValue):props.modelValue)
const issue=computed(()=>props.modelValue?articleTableIssue(props.modelValue,!!props.legacy):'')
const messages=computed(()=>errors.value.filter((e:any)=>e.documentId===props.documentId&&(e.path===props.path||e.path.startsWith(props.path+'.'))).map((e:any)=>e.message))
function remove(){if(confirm('移除整個表格及其內容？可在儲存前取消修改。'))emit('update:modelValue',undefined)}
function pathFor(row:number,column:number){const base=props.path||'';return props.legacy?row<0?`${base}.columns.${column-1}`:column===0?`${base}.rows.${row}.label`:`${base}.rows.${row}.values.${column-1}`:row<0?`${base}.headers.${column}`:`${base}.rows.${row}.${column}`}
function change(action:string,index=0,value='',column=0){
 if(!table.value||issue.value)return
 if(action==='remove-column'&&(props.legacy&&index===0||!confirm(`刪除第 ${index+1} 欄及這一欄的所有內容？可在儲存前取消修改。`)))return
 if(action==='remove-row'&&!confirm(`刪除第 ${index+1} 列及這一列的所有內容？可在儲存前取消修改。`))return
 emit('update:modelValue',props.legacy?editMaterialTable(props.modelValue,action,index,value,column):editArticleTable(table.value,action,index,value,column))
 notice.value=action==='add-column'?'已新增一欄':action==='add-row'?'已新增一列':action==='remove-column'?'已刪除一欄':action==='remove-row'?'已刪除一列':''
}
</script>
<template>
 <section class="cms-article-table" aria-label="內文表格編輯">
  <template v-if="!table"><button type="button" class="cms-button" @click="emit('update:modelValue',newArticleTable())">插入表格</button></template>
  <template v-else>
   <div class="cms-table-tools"><strong>{{ legacy?'材質比較表':'內文表格' }}</strong><button v-if="!legacy" type="button" class="cms-button" @click="remove">移除表格</button></div>
   <label v-if="!legacy" class="cms-field">表格說明（選填）<input :value="modelValue.caption||''" :data-cms-document="documentId" :data-cms-path="path+'.caption'" @input="emit('update:modelValue',{...modelValue,caption:($event.target as HTMLInputElement).value})" /></label>
   <p class="cms-field-help">直接編輯欄標題與儲存格。新增或刪除欄位會同步調整每一列；窄螢幕可左右滑動。</p>
   <p v-if="issue" class="cms-inline-error" role="alert">{{ issue }}</p>
   <div v-else class="cms-table-scroll" role="region" aria-label="表格儲存格" tabindex="0">
    <table><thead><tr><th scope="col">列</th><th v-for="(header,column) in table.headers" :key="column" scope="col">
     <span v-if="legacy&&column===0">{{ header }}（名稱於上方編輯）</span>
     <template v-else><textarea :value="header" :aria-label="`第 ${column+1} 欄標題`" :data-cms-document="documentId" :data-cms-path="pathFor(-1,column)" rows="2" @input="change('header',column,($event.target as HTMLTextAreaElement).value)" /><button type="button" class="cms-button" :disabled="table.headers.length<=(legacy?2:1)" :aria-label="`刪除第 ${column+1} 欄`" @click="change('remove-column',column)">刪除此欄</button></template>
    </th></tr></thead><tbody><tr v-for="(row,index) in table.rows" :key="index"><th scope="row"><span>{{ index+1 }}</span><button type="button" class="cms-button" :disabled="table.rows.length<=1" :aria-label="`刪除第 ${index+1} 列`" @click="change('remove-row',index)">刪除此列</button></th><td v-for="(cell,column) in row" :key="column"><textarea :value="cell" :aria-label="`第 ${index+1} 列，第 ${column+1} 欄`" :data-cms-document="documentId" :data-cms-path="pathFor(index,column)" rows="3" @input="change('cell',index,($event.target as HTMLTextAreaElement).value,column)" /></td></tr></tbody></table>
   </div>
   <div class="cms-table-tools"><button type="button" class="cms-button" :disabled="!!issue||table.headers.length>=articleTableLimits.columns+(legacy?1:0)" @click="change('add-column')">新增欄</button><button type="button" class="cms-button" :disabled="!!issue||table.rows.length>=articleTableLimits.rows" @click="change('add-row')">新增列</button><small>最多 {{ articleTableLimits.columns }} 欄、{{ articleTableLimits.rows }} 列</small></div>
   <p role="status" class="cms-sr-only">{{ notice }}</p>
  </template>
  <p v-for="message in messages" :key="message" class="cms-inline-error" role="alert">{{ message }}</p>
 </section>
</template>
<style scoped>
.cms-article-table{display:grid;gap:12px;min-width:0;max-width:100%}.cms-table-tools{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.cms-table-scroll{overflow:auto;max-width:100%;border:1px solid #ddd}.cms-article-table table{border-collapse:collapse;min-width:100%;width:max-content}.cms-article-table th,.cms-article-table td{padding:8px;border:1px solid #ddd;vertical-align:top;width:180px;min-width:160px}.cms-article-table th{background:#faf2e2}.cms-article-table th:first-child{min-width:90px;width:90px}.cms-article-table textarea{width:100%;min-width:140px;margin-bottom:6px;white-space:pre-wrap}.cms-article-table th:first-child span{display:block;margin-bottom:8px}
</style>
