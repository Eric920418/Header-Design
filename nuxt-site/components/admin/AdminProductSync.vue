<script setup lang="ts">
import {syncGroups} from '~/shared/cms/product-sync.mjs'

type SourceItem={id:string;name:string;enabled:boolean}
type CategoryInfo={category:string;home:boolean;path:string;price:number|null}
type Product=SourceItem & CategoryInfo & {model:string}
type Group={key:string;title:string;home:boolean;items:Product[]}
const props=defineProps<{
 brand:string
 title:string
 guidance?:string
 items?:SourceItem[]
 levels?:{published:boolean;models:Record<string,string>;sync?:{rows:Record<string,CategoryInfo>;order:string[]}}
}>()
const groups=computed<Group[]|null>(()=>{
 const {levels,items}=props
 const sync=levels?.sync
 if(!levels||!items||!sync||items.length!==Object.keys(sync.rows).length)return null
 const rows:Product[]=[]
 for(const item of items){
  const detail=sync.rows[item.id]
  if(!detail)return null
  rows.push({...item,...detail,model:levels.models[item.id]||''})
 }
 return syncGroups(rows,sync.order)
})
const sections=computed(()=>[true,false].map(home=>{
 const list=groups.value?.filter(g=>g.home===home)||[]
 return {home,title:home?'品牌首頁分類':'其他同步商品',list,count:list.reduce((sum,g)=>sum+g.items.length,0)}
}).filter(s=>s.count))
const selected=ref('')
const current=computed(()=>groups.value?.find(g=>g.key===selected.value))
const page=ref(1),size=10
const start=computed(()=>(page.value-1)*size)
const visible=computed(()=>current.value?.items.slice(start.value,start.value+size)||[])
const price=new Intl.NumberFormat('zh-TW')
function toggle(group:Group){
 selected.value=selected.value===group.key?'':group.key
 page.value=1
}
</script>

<template>
 <div class="cms-product-source">
  <strong v-if="items">{{ title }} 已同步 <span class="cms-count">{{ items.length }}</span> 筆商品</strong>
  <p v-else role="alert" class="cms-error">無法取得同步商品筆數，請重新載入頁面。</p>
  <p>{{ guidance }}</p>
 </div>
 <p v-if="items&&!groups" role="alert" class="cms-error">商品清單與分類明細尚未對齊，請重新載入頁面後再核對。</p>
 <template v-else-if="items?.length">
  <p class="cms-muted sync-help">點選分類可查看商品明細。每筆商品只計一次，資料僅供查閱。</p>
  <section v-for="section in sections" :key="section.title" class="sync-group" :aria-label="section.title">
   <h3>{{ section.title }} <span>{{ section.count }} 筆</span></h3>
   <p v-if="!section.home" class="cms-muted">這些商品已同步，但不在品牌首頁列出的分類中。</p>
   <div class="sync-categories">
    <button v-for="group in section.list" :key="group.key" type="button" class="cms-button" :aria-pressed="selected===group.key" @click="toggle(group)">
     {{ group.title }} <span class="cms-count">{{ group.items.length }}</span>
    </button>
   </div>
   <section v-if="current&&current.home===section.home" class="sync-details" aria-label="商品明細">
    <h3>{{ current.title }} <span role="status">顯示 {{ start+1 }}–{{ start+visible.length }}，共 {{ current.items.length }} 筆</span></h3>
    <ul>
     <li v-for="row in visible" :key="row.id">
      <div><strong>{{ row.model||'未提供型號' }}</strong> {{ row.name }}
       <small>{{ row.path||'來源未提供可對應的分類' }}</small>
      </div>
      <span class="sync-price">{{ row.price==null?'未提供參考售價':'參考售價 NT$ '+price.format(row.price)+' 起' }}</span>
      <a v-if="row.enabled&&levels?.published" :href="'/products/'+brand+'/item/'+encodeURIComponent(row.id)" target="_blank" rel="noopener" :aria-label="'查看官網 '+(row.model||row.name)+'（另開視窗）'">查看官網 ↗</a>
      <span v-else>官網未刊登</span>
     </li>
    </ul>
    <div v-if="current.items.length>size" class="sync-pages">
     <button type="button" class="cms-button" :disabled="page===1" @click="page--">上一頁</button>
     <span>第 {{ page }} / {{ Math.ceil(current.items.length/size) }} 頁</span>
     <button type="button" class="cms-button" :disabled="start+size>=current.items.length" @click="page++">下一頁</button>
    </div>
   </section>
  </section>
 </template>
</template>

<style scoped>
.sync-help,.sync-group{margin-top:16px}
.sync-group h3{font-size:15px;font-weight:650;margin:0 0 8px}
.sync-group h3 span,.sync-group small,.sync-group p{font-size:13px;color:#65615b;font-weight:400}
.sync-group h3 span{margin-left:6px}
.sync-categories{display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(min(175px,100%),1fr))}
.cms .sync-categories button{justify-content:space-between;gap:6px;text-align:left;white-space:normal}
.cms .sync-categories button[aria-pressed=true]{border-color:#b98c43;background:#fdf2df}
.sync-details{margin:16px 0 20px;font-size:14px}
.sync-details ul{list-style:none;margin:0;padding:0}
.sync-details li{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:6px 18px;align-items:center;padding:12px 0;border-top:1px solid #ececf0;overflow-wrap:anywhere}
.sync-details small{display:block}
.sync-details strong{margin-right:6px}
.sync-details a{text-decoration:underline;text-underline-offset:3px}
.sync-pages{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:10px;flex-wrap:wrap}
@media(max-width:768px){
 .sync-details li{grid-template-columns:minmax(0,1fr) auto}
 .sync-details li>div{grid-column:1/-1}
 .sync-categories{grid-template-columns:repeat(2,minmax(0,1fr))}
}
</style>
