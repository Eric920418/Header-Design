<script setup lang="ts">
import { Camera, Images, PlaySquare } from 'lucide-vue-next'
import {newsCategoryDestination} from '~/shared/cms/news-categories.mjs'

defineProps<{ active: 'activities' | 'latest' | 'video' }>()

const route = useRoute()
const categories = await useNewsCategories()
const icons = { activities: Camera, latest: Images, video: PlaySquare }
const categoryQuery = computed(() => {
  const { page: _page, ...query } = route.query
  return query
})
</script>

<template>
  <nav id="news-category-nav" class="news-category-nav" aria-label="優惠消息分類">
    <NuxtLink
      v-for="category in categories"
      :key="category.id"
      :to="newsCategoryDestination(category.to,categoryQuery)"
      :aria-current="active === category.id ? 'page' : undefined"
    >
      <component :is="icons[category.id as keyof typeof icons]" aria-hidden="true" />
      {{ category.label }}
    </NuxtLink>
  </nav>
</template>

<style scoped>
.news-category-nav {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 30px;
}

.news-category-nav a {
  display: inline-flex;
  min-height: 34px;
  align-items: center;
  gap: 7px;
  padding: 5px 14px;
  border: 1px solid #e3e3e8;
  border-radius: 24px;
  color: #59585d;
  background: transparent;
  font-family: var(--font-cjk-sans);
  font-size: 14px;
  font-weight: 500;
  line-height: 24px;
  cursor: pointer;
  transition: color .3s ease, border-color .3s ease;
}

.news-category-nav :deep(svg) { width: 15px; height: 15px; flex-shrink: 0; }

.news-category-nav a[aria-current="page"] {
  border-color: #caa05c;
  color: #fff;
  background: #caa05c;
}

.news-category-nav a:not([aria-current="page"]):hover {
  border-color: #caa05c;
  color: #caa05c;
}

.news-category-nav a:focus-visible {
  outline: 2px solid #caa05c;
  outline-offset: 3px;
}

@media (max-width: 767px) {
  .news-category-nav { margin-bottom: 24px; }
  .news-category-nav a { min-height: 44px; }
}

@media (prefers-reduced-motion: reduce) {
  .news-category-nav a { transition: none; }
}
</style>
