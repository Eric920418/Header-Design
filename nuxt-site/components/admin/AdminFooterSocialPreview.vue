<script setup lang="ts">
import {testLinkUrl} from '~/shared/cms/link-settings.mjs'
const props=defineProps<{copy?:Record<string,string>;focusedField?:string}>()
const links=computed(()=>[{label:'數位展板',url:props.copy?.field4,image:props.copy?.field5,fields:['copy.field4','copy.field5']},{label:'YouTube',url:props.copy?.field7,image:props.copy?.field8,fields:['copy.field7','copy.field8']}])
</script>
<template>
 <section class="cms-footer-social-preview" aria-label="頁尾數位展板與 YouTube 預覽">
  <article v-for="link in links" :key="link.label" :class="{'is-focused':link.fields.includes(focusedField||'')}">
   <AdminThumbnail v-if="link.image" :src="link.image" :alt="link.label+'圖示'" contain />
   <strong>{{ link.label }}</strong>
   <a v-if="testLinkUrl(link.url)" class="cms-button" :href="testLinkUrl(link.url)" target="_blank" rel="noopener noreferrer" :aria-label="'測試'+link.label+'連結（另開視窗）'">測試連結 ↗</a>
   <p v-else class="cms-field-help">{{ link.url?'請輸入完整的 http:// 或 https:// 網址後再測試。':'尚未設定連結。' }}</p>
  </article>
 </section>
</template>
<style scoped>
.cms-footer-social-preview{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;padding:12px;background:#1c1c1d;color:white;border-radius:6px}.cms-footer-social-preview article{display:flex;flex-direction:column;align-items:center;gap:12px;min-width:0;padding:12px 4px;border:1px solid transparent;border-radius:4px;text-align:center}.cms-footer-social-preview .is-focused{border-color:#caa05c}.cms-footer-social-preview .cms-thumbnail{width:72px;height:64px;max-width:100%}.cms-footer-social-preview .cms-button{min-height:44px;white-space:normal;color:#1c1c1d}.cms-footer-social-preview strong{font-size:14px;overflow-wrap:anywhere}.cms-footer-social-preview .cms-field-help{color:#e3e3e8}
</style>
