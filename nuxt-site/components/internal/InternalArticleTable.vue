<script setup lang="ts">
import type {ArticleTable} from '~/types/content'
defineProps<{table:ArticleTable}>()
</script>
<template>
 <div class="article-table-block"><div class="article-table-scroll" role="region" :aria-label="table.caption||'文章表格'" tabindex="0"><table :style="{minWidth:table.headers.length*96+'px'}"><caption v-if="table.caption">{{ table.caption }}</caption><thead><tr><th v-for="(header,index) in table.headers" :key="index" scope="col">{{ header }}</th></tr></thead><tbody><tr v-for="(row,index) in table.rows" :key="index"><td v-for="(cell,column) in row" :key="column">{{ cell }}</td></tr></tbody></table></div><small>窄螢幕可左右滑動查看完整表格。</small></div>
</template>
<style scoped>
.article-table-block{max-width:100%;min-width:0;margin:24px 0}.article-table-scroll{max-width:100%;overflow:auto;overscroll-behavior-x:contain}.article-table-block table{width:100%;border-collapse:collapse;table-layout:auto}.article-table-block caption{text-align:left;padding:0 0 12px;font-weight:600}.article-table-block th,.article-table-block td{border:1px solid #ccc;min-width:5em;padding:12px;text-align:left;vertical-align:top;white-space:pre-wrap;overflow-wrap:anywhere;font-size:14px;line-height:1.7}.article-table-block th{background:#f6ebd7;color:#342919;font-weight:600}.article-table-block small{display:block;color:#777;margin-top:8px;font-size:12px}
</style>
