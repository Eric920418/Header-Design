<script setup lang="ts">
import type { Ref } from 'vue'
import type { KitchenStyle } from '~/data/kitchenStyles'
import { seriesCardEditorLink } from '~/shared/cms/page-editors.mjs'

type SeriesCard = Pick<KitchenStyle, 'slug' | 'zh' | 'en' | 'image' | 'route' | 'available'> & { editable: boolean }
const cards = inject<Ref<SeriesCard[] | null | undefined>>('cms-header-series-cards')
const route = useRoute()
const heading = useId()
const editorLink = (slug?: string) => seriesCardEditorLink(slug, { section: route.query.section })
</script>

<template>
  <section class="cms-items" :aria-labelledby="heading">
    <div class="cms-series-card-heading">
      <h3 :id="heading">品牌圖文選單 <span v-if="cards" class="cms-count">{{ cards.length }}</span></h3>
      <NuxtLink class="cms-button" :to="editorLink()">管理系列卡片</NuxtLink>
    </div>
    <p class="cms-field-help">顯示官網目前使用的卡片。點「編輯」會開啟「首頁 → 品牌系列」的同一張卡片。發布卡片修改會同步套用到首頁與網站選單。</p>
    <p v-if="!cards" class="cms-inline-error" role="alert">找不到已上架的品牌系列資料。請到「管理系列卡片」確認發布狀態。</p>
    <p v-else-if="!cards.length" class="cms-field-help">目前沒有已上架的品牌系列卡片。</p>
    <ul v-else class="cms-item-list cms-series-card-list">
      <li v-for="card in cards" :key="card.slug" class="cms-series-card-row">
        <AdminThumbnail :src="card.image" :alt="card.zh + '卡片縮圖'" />
        <div>
          <strong>{{ card.zh }}</strong>
          <small v-if="card.en !== card.zh">{{ card.en }}</small>
          <small>{{ card.available && card.route ? card.route : '尚未開放連結' }}</small>
        </div>
        <NuxtLink v-if="card.editable" class="cms-button" :aria-label="'編輯 ' + card.zh" :to="editorLink(card.slug)">編輯</NuxtLink>
        <small v-else>已從草稿移除</small>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.cms-series-card-heading { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
.cms-series-card-heading h3 { font-size: 15px; font-weight: 600; }
.cms-series-card-list { list-style: none; margin: 0; padding: 0; }
.cms-series-card-row { display: grid; grid-template-columns: 64px minmax(0, 1fr) auto; align-items: center; gap: 8px; border-bottom: 1px solid var(--cms-line); padding: 8px 0; overflow-wrap: anywhere; }
.cms-series-card-row > .cms-thumbnail { width: 64px; height: 44px; object-fit: cover; border-radius: 4px; }
.cms-series-card-row small { display: block; color: var(--cms-muted); }
</style>
