<script setup lang="ts">
const {api,message}=useCmsAdmin()
const {data:brands,error,refresh}=await useAsyncData<any[]>('kitchen-brands',()=>api('builder-brands'),{getCachedData:()=>undefined})
const selected=ref<any>(),name=ref(''),slug=ref(''),failure=ref(''),busy=ref(false)
function edit(row:any={}){
 selected.value=row
 name.value=row.name||''
 slug.value=row.href?.split('/').pop()||''
 failure.value=''
}
function link(id:string){return {path:'/admin/content',query:{section:'builders',sitePage:'builder-series',brand:id}}}
async function save(){
 if(busy.value)return
 busy.value=true
 try{
  const {id,revision}=selected.value
  const saved=await api('builder-brands',{method:id?'PATCH':'POST',body:{id,revision,name:name.value,slug:slug.value}})
  selected.value=null
  await refresh()
  if(!id)await navigateTo(link(saved.id))
 }catch(e){failure.value=message(e)}
 finally{busy.value=false}
}
</script>
<template>
 <header class="cms-page-editor-heading">
  <div class="cms-title-group"><NuxtLink to="/admin/content?section=builders" class="cms-editor-breadcrumb">← 返回</NuxtLink><h1>廚房品牌<span>｜內容管理</span></h1></div>
 </header>
 <section class="cms-panel">
  <div class="cms-heading"><h2>品牌管理 <span class="cms-count">{{ brands?.length||0 }}</span></h2><button type="button" class="cms-button" @click="edit()">新增品牌</button></div>
  <p v-if="!selected&&failure" role="alert" class="cms-error">{{ failure }}</p>
  <p class="cms-field-help">每個品牌獨立儲存、發布與下架。發布後請到「建商專區首頁 → 廚房品牌介紹」設定卡片連結，原有卡片順序會保留。</p>
  <div v-if="error" class="cms-error" role="alert">{{ message(error) }}<button type="button" class="cms-button" @click="refresh()">重新載入</button></div>
  <div v-for="brand in brands" :key="brand.id" class="brand-row">
   <div><strong>{{ brand.name }}</strong> · {{ brand.status }}<p class="cms-field-help">{{ brand.href }}</p></div>
   <div class="cms-actions"><button v-if="!brand.locked" type="button" class="cms-button" @click="edit(brand)">名稱與網址</button><NuxtLink :to="link(brand.id)" class="cms-button">編輯</NuxtLink></div>
  </div>
  <AdminDialog :open="!!selected" :title="selected?.id?'名稱與網址':'新增品牌'" @close="!busy&&(selected=null)">
   <form class="cms-fields" @submit.prevent="save">
    <label class="cms-field">品牌管理名稱<input v-model.trim="name" required maxlength="100" /></label>
    <label class="cms-field">品牌網址最後一段<input v-model.trim="slug" placeholder="留白由系統產生" maxlength="80" :required="!!selected?.id" /></label>
    <p class="cms-field-help">/builders/{{ slug||'品牌代稱' }} · 可使用小寫英文、數字及連字號。首次發布後網址固定。</p>
    <p v-if="failure" role="alert" class="cms-error">{{ failure }}</p>
    <button class="cms-button" :disabled="busy">{{ selected?.id?'儲存變更':'建立草稿' }}</button>
   </form>
  </AdminDialog>
 </section>
</template>
<style scoped>
.brand-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid #ddd;padding:18px 0;overflow-wrap:anywhere}
</style>
