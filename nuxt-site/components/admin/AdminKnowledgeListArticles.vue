<script setup lang="ts">
import {ArrowUp,ArrowDown} from 'lucide-vue-next'
import {knowledgeListArticleIds,featureKnowledgeListArticle} from '~/shared/cms/knowledge-list-heading.mjs'
const props=defineProps<{modelValue?:string[];articles:any[];defaultArticles?:any[];articleManager?:any;documentId:string;path:string;articleEditor:(id:string)=>any}>()
const emit=defineEmits<{'update:modelValue':[value:string[]]}>()
const search=ref(''),page=ref(1),hintId=useId(),errors=inject<any>('cms-field-errors',ref([]))
const fieldError=computed(()=>errors.value.filter((issue:any)=>issue.documentId===props.documentId&&(issue.path===props.path||issue.path.startsWith(props.path+'.'))).map((issue:any)=>issue.message).join('；'))
const ids=computed<string[]>(()=>knowledgeListArticleIds({listArticleIds:props.modelValue},props.defaultArticles||props.articles))
const featuredId=computed(()=>rows.value.find(row=>row.article&&row.article.enabled!==false)?.id)
const rows=computed(()=>{
 const articles=new Map(props.articles.map(article=>[article.id,article]))
 return [...new Set(ids.value)].map(id=>({id,article:articles.get(id),title:articles.get(id)?.title||'已下架或未發布的文章'}))
})
const filtered=computed(()=>rows.value.filter(row=>row.title.toLowerCase().includes(search.value.trim().toLowerCase())))
const pages=computed(()=>Math.max(1,Math.ceil(filtered.value.length/6)))
watch(search,()=>page.value=1)
watch(pages,value=>page.value=Math.min(page.value,value))
function feature(id:string){if(search.value.trim()||!rows.value.some(row=>row.id===id&&row.article&&row.article.enabled!==false))return;emit('update:modelValue',featureKnowledgeListArticle(ids.value,id))}
function removeUnavailable(id:string){if(rows.value.some(row=>row.id===id&&!row.article))emit('update:modelValue',ids.value.filter(value=>value!==id))}
function move(id:string,step:number){
 const next=[...ids.value],index=next.indexOf(id),target=index+step
 if(search.value.trim()||index<0||target<0||target>=next.length||id===featuredId.value||next[target]===featuredId.value)return
 ;[next[index],next[target]]=[next[target],next[index]]
 emit('update:modelValue',next)
}
</script>

<template>
 <section class="cms-knowledge-list-selection" :data-cms-document="documentId" :data-cms-path="path" role="group" aria-label="列表頁文章清單" tabindex="-1" :aria-invalid="!!fieldError" :aria-describedby="fieldError?hintId:undefined">
  <h3>列表頁文章清單 <span class="cms-count">{{ ids.length }}</span></h3>
  <p class="cms-field-help">先在「文章管理」勾選文章，再於此設定左側主打及右側其餘文章的順序。右側不重複顯示主打文章；草稿須發布後才會在官網顯示。</p>
  <NuxtLink v-if="articleManager" class="cms-button" :to="articleManager">前往文章管理選文</NuxtLink>
  <label class="cms-search"><input v-model="search" type="search" aria-label="搜尋列表頁文章" placeholder="搜尋文章標題" /></label>
  <ol class="cms-knowledge-selection-rows">
   <li v-for="row in filtered.slice((page-1)*6,page*6)" :key="row.id" class="cms-knowledge-selection-row is-selected">
    <AdminThumbnail :src="row.article?.cover||''" :alt="row.title+'封面'" class="cms-knowledge-selection-image" />
    <div class="cms-knowledge-selection-copy"><strong>{{ row.title }}</strong><small v-if="row.article">{{ row.article.displayDate }}<template v-if="featuredId===row.id"> · 主打文章</template><template v-if="row.article.enabled===false"> · 文章已停用，官網不顯示</template><template v-else-if="row.article.published===false"> · 尚未發布，發布後生效</template></small><small v-else>找不到這篇文章，官網不顯示。</small><NuxtLink v-if="row.article" :to="articleEditor(row.id)">編輯文章</NuxtLink></div>
    <div class="cms-knowledge-selection-actions"><button v-if="row.article" type="button" class="cms-button" :disabled="!!search.trim()||featuredId===row.id||row.article.enabled===false" :aria-label="`設為主打：${row.title}`" @click="feature(row.id)">{{ featuredId===row.id?'主打文章':'設為主打' }}</button><button v-else type="button" class="cms-button" :aria-label="`移除失效項目：${row.id}`" @click="removeUnavailable(row.id)">移除失效項目</button><button type="button" class="cms-button" :disabled="!!search.trim()||row.id===featuredId||ids.indexOf(row.id)===0||ids[ids.indexOf(row.id)-1]===featuredId" :aria-label="`上移${row.title}`" @click="move(row.id,-1)"><ArrowUp :size="16" aria-hidden="true" /></button><button type="button" class="cms-button" :disabled="!!search.trim()||row.id===featuredId||ids.indexOf(row.id)===ids.length-1||ids[ids.indexOf(row.id)+1]===featuredId" :aria-label="`下移${row.title}`" @click="move(row.id,1)"><ArrowDown :size="16" aria-hidden="true" /></button></div>
   </li>
  </ol>
  <p v-if="!filtered.length" class="cms-empty">{{ search?'沒有符合的文章。':'尚未選擇文章，請先到「文章管理」勾選。' }}</p>
  <p v-if="search.trim()" class="cms-field-help">清除搜尋後可調整文章順序。</p>
  <p v-if="!ids.length" class="cms-field-help">目前未選擇文章，官網列表將顯示「目前沒有文章」。</p>
  <div class="cms-actions cms-pagination"><span>共 {{ filtered.length }} 篇<template v-if="filtered.length"> · 顯示 {{ (page-1)*6+1 }}–{{ Math.min(page*6,filtered.length) }} 篇</template></span><template v-if="pages>1"><button type="button" class="cms-button" :disabled="page===1" @click="page--">上一頁</button><button type="button" class="cms-button" :disabled="page===pages" @click="page++">下一頁</button></template></div>
  <p v-if="fieldError" :id="hintId" class="cms-inline-error" role="alert">{{ fieldError }}</p>
 </section>
</template>

<style scoped>
.cms-knowledge-list-selection h3{display:flex;align-items:center;gap:8px;margin:0 0 10px;font-size:15px;}
.cms-knowledge-selection-rows{list-style:none;margin:12px 0;padding:0;display:grid;gap:8px;}
.cms-knowledge-selection-row{display:grid;grid-template-columns:64px minmax(0,1fr);align-items:center;gap:10px;padding:10px;border:1px solid var(--cms-line);border-radius:8px;}
.cms-knowledge-selection-row.is-selected{background:#fbf3e3;}
.cms-knowledge-selection-image{width:64px;aspect-ratio:1;object-fit:cover;border-radius:5px;}
.cms-knowledge-selection-copy{display:grid;gap:4px;min-width:0;overflow-wrap:anywhere;}
.cms-knowledge-selection-copy strong{font-size:13px;line-height:1.5;}
.cms-knowledge-selection-copy small,.cms-knowledge-selection-copy a{font-size:12px;}
.cms-knowledge-selection-copy small{color:var(--cms-muted);}
.cms-knowledge-selection-actions{display:flex;gap:6px;flex-wrap:wrap;grid-column:2;}
.cms-knowledge-selection-actions .cms-button{padding:7px;}
@media(max-width:767px){.cms-knowledge-selection-row{grid-template-columns:48px minmax(0,1fr);gap:8px;}.cms-knowledge-selection-image{width:48px;}.cms-knowledge-selection-actions{grid-column:2;}}
</style>
