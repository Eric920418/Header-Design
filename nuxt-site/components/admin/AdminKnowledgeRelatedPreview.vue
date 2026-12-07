<script setup lang="ts">
import {knowledgeRelatedHeading,knowledgeRelatedArticles} from '~/shared/cms/knowledge-related.mjs'
const props=defineProps<{copy?:Record<string,any>;articles:any[];focusedField?:string}>()
const heading=computed(()=>knowledgeRelatedHeading(props.copy))
const recommendations=computed(()=>knowledgeRelatedArticles(props.articles))
const focused=(path:string)=>props.focusedField===path||!!props.focusedField&&path.startsWith(props.focusedField+'.')
</script>

<template>
 <div class="cms-knowledge-related-preview">
  <header>
   <small :class="{'is-focused':focused('copy.relatedEnglishLabel')}">{{ heading.relatedEnglishLabel }}</small>
   <h3 :class="{'is-focused':focused('copy.relatedChineseTitle')}">{{ heading.relatedChineseTitle }}</h3>
   <p class="cms-knowledge-related-english"><span v-for="part in ['first','second','third']" :key="part" :class="{'is-focused':focused('copy.relatedEnglishTitle.'+part)}">{{ heading.relatedEnglishTitle[part] }}</span></p>
   <span class="cms-knowledge-related-action" :class="{'is-focused':focused('copy.relatedButtonText')||focused('copy.moreDestination')}">{{ heading.relatedButtonText }} <span aria-hidden="true">↗</span></span>
  </header>
  <article v-for="article in recommendations" :key="article.id">
   <div class="cms-knowledge-related-image"><AdminThumbnail :src="article.cover" :alt="article.title+'封面'" /><small>{{ article.categoryLabel }}</small></div>
   <h4>{{ article.title }}</h4><p>{{ article.excerpt }}</p>
  </article>
 </div>
</template>

<style scoped>
.cms-knowledge-related-preview{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;padding:16px 0;align-items:start;}
.cms-knowledge-related-preview header>small{display:inline-block;max-width:100%;padding:4px 7px;border:1px solid var(--cms-line);border-radius:20px;font-size:8px;line-height:1.5;text-transform:uppercase;overflow-wrap:anywhere;}
.cms-knowledge-related-preview h3{margin:20px 0 2px;font-size:18px;line-height:1.5;overflow-wrap:anywhere;}
.cms-knowledge-related-english{margin:0;color:#caa05c;font-size:23px;font-weight:700;line-height:1.2;overflow-wrap:anywhere;}
.cms-knowledge-related-english>span{display:block;white-space:pre-wrap;}
.cms-knowledge-related-action{display:inline-flex;max-width:100%;gap:8px;align-items:center;border:1px solid var(--cms-line);border-radius:30px;padding:8px 10px;margin-top:28px;font-size:10px;overflow-wrap:anywhere;}
.cms-knowledge-related-action>span{display:grid;place-items:center;flex-shrink:0;width:24px;height:24px;border-radius:50%;background:#caa05c;color:white;}
.cms-knowledge-related-image{position:relative;}
.cms-knowledge-related-image img{width:100%;height:auto;aspect-ratio:1;object-fit:cover;border-radius:16px;}
.cms-knowledge-related-image small{position:absolute;top:10px;left:10px;max-width:calc(100% - 20px);padding:4px 7px;background:#caa05c;border-radius:20px;font-size:9px;color:white;}
.cms-knowledge-related-preview h4{margin:10px 0 6px;font-size:13px;line-height:1.6;}
.cms-knowledge-related-preview article>p{margin:0;color:var(--cms-muted);font-size:11px;line-height:1.6;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;}
@media(max-width:767px){.cms-knowledge-related-preview{grid-template-columns:minmax(0,1fr);}.cms-knowledge-related-preview header{padding-bottom:12px;text-align:center;}}
</style>
