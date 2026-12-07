<script setup lang="ts">
import {knowledgeListHeading} from '~/shared/cms/knowledge-list-heading.mjs'
const props=defineProps<{copy?:Record<string,any>;articles:any[];focusedField?:string}>()
const heading=computed(()=>knowledgeListHeading(props.copy))
const focused=(path:string)=>props.focusedField===path||!!props.focusedField&&path.startsWith(props.focusedField+'.')
</script>

<template>
 <div class="cms-knowledge-list-preview">
  <header class="cms-knowledge-list-heading">
   <small class="cms-knowledge-list-label" :class="{'is-focused':focused('copy.listEnglishLabel')}">{{ heading.listEnglishLabel }}</small>
   <div>
    <span :class="{'is-focused':focused('copy.listEnglishLead')}">{{ heading.listEnglishLead }}</span>
    <h3 :class="{'is-focused':focused('copy.listChineseTitle')}">{{ heading.listChineseTitle }}</h3>
    <p class="cms-knowledge-list-english"><span :class="{'is-focused':focused('copy.listEnglishTitle.before')}">{{ heading.listEnglishTitle.before }}</span><span class="cms-knowledge-list-accent" :class="{'is-focused':focused('copy.listEnglishTitle.accent')}">{{ heading.listEnglishTitle.accent }}</span><span :class="{'is-focused':focused('copy.listEnglishTitle.after')}">{{ heading.listEnglishTitle.after }}</span></p>
   </div>
  </header>
  <div v-if="articles.length" class="cms-knowledge-list-articles" aria-label="已發布文章的位置示意">
   <article class="cms-knowledge-list-featured">
    <AdminThumbnail :src="articles[0].cover" :alt="articles[0].title+'封面'" />
    <small>{{ articles[0].categoryLabel }} · {{ articles[0].displayDate }}</small>
    <h4>{{ articles[0].title }}</h4><p>{{ articles[0].excerpt }}</p>
   </article>
   <div class="cms-knowledge-list-sidebar">
    <article v-for="article in articles" :key="article.id">
     <AdminThumbnail :src="article.cover" :alt="article.title+'封面'" />
     <div><small>{{ article.categoryLabel }} · {{ article.displayDate }}</small><h4>{{ article.title }}</h4><p>{{ article.excerpt }}</p></div>
    </article>
   </div>
  </div>
 </div>
</template>

<style scoped>
.cms-knowledge-list-heading{display:grid;grid-template-columns:minmax(0,28fr) minmax(0,72fr);gap:16px;margin:10px 0 24px;align-items:start;}
.cms-knowledge-list-label{justify-self:start;max-width:100%;padding:5px 8px;border:1px solid var(--cms-line);border-radius:20px;font-size:10px;line-height:1.5;text-transform:uppercase;overflow-wrap:anywhere;}
.cms-knowledge-list-heading h3{margin:8px 0;font-size:20px;line-height:1.5;color:#caa05c;}
.cms-knowledge-list-heading .cms-knowledge-list-english{margin:0;font-size:20px;line-height:1.5;color:#caa05c;white-space:pre-wrap;overflow-wrap:anywhere;}
.cms-knowledge-list-accent{color:#caa05c;}
.cms-knowledge-list-articles{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;}
.cms-knowledge-list-articles img{width:100%;height:auto;aspect-ratio:1.1;object-fit:cover;border-radius:10px;}
.cms-knowledge-list-articles h4{margin:5px 0;font-size:13px;line-height:1.6;}
.cms-knowledge-list-articles p{margin:0;color:var(--cms-muted);font-size:11px;line-height:1.6;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;}
.cms-knowledge-list-articles small{display:block;margin-top:6px;font-size:10px;line-height:1.5;color:var(--cms-muted);}
.cms-knowledge-list-sidebar{display:grid;gap:14px;align-content:start;}
.cms-knowledge-list-sidebar article{display:grid;grid-template-columns:minmax(0,40fr) minmax(0,60fr);gap:10px;}
@media(max-width:767px){.cms-knowledge-list-heading,.cms-knowledge-list-articles{grid-template-columns:minmax(0,1fr);}.cms-knowledge-list-sidebar article{grid-template-columns:minmax(0,35fr) minmax(0,65fr);}}
</style>
