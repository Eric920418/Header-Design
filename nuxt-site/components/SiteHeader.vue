<script setup lang="ts">
import {seriesMenuLabel} from '~/shared/cms/header-submenus.mjs'
const cmsCopy = await useCmsResource('view-components-SiteHeader', {"leftNav":[{"label":"設計案例","seriesMega":true,"children":[{"label":"品牌系列"},{"label":"設計靈感","to":"/design-inspiration"},{"label":"廚房裝修指南","to":"/knowledge"},{"label":"品牌系列型錄","to":"/catalogues/kitchenware-catalog","external":true}]},{"label":"廚房產品","mega":[{"label":"SAKURA 廚電","image":"/products/sakura.jpg","logo":"/home-2026/logos/sakura.svg","to":"/products/sakura"},{"label":"SVAGO","image":"/products/svago.jpg","logo":"/home-2026/logos/svago.svg","to":"/products/svago"},{"label":"TEKA","image":"/products/teka.jpg","logo":"/home-2026/logos/teka.svg","to":"/products/teka"}]},{"label":"門市與服務","children":[{"label":"服務流程","to":"/service-process"},{"label":"案例門市","to":"/gallery"},{"label":"免費丈量","to":"https://icare.sakura.com.tw/auth/login?toph=/member/measuring&FS=kitchen","external":true},{"label":"客服中心","to":"https://icare.sakura.com.tw","external":true}]},{"label":"優惠消息","to":"/news","children":[{"label":"優惠活動","to":"/news/activities"},{"label":"最新消息","to":"/news/latest"},{"label":"媒體影音","to":"/news/video"}]}],"rightNav":[{"label":"品牌承諾","children":[{"label":"品牌優勢","to":"/about/advantage"},{"label":"櫻花集團品牌館","to":"/about/exhibition"},{"label":"關於我們","to":"/about/introduce"}]},{"label":"我要加盟","to":"/franchising/intro","children":[{"label":"加盟介紹","to":"/franchising/intro#introduction"},{"label":"加盟優勢","to":"/franchising/intro#advantages"},{"label":"加盟金與流程","to":"/franchising/intro#franchise-process"},{"label":"加盟Q&A","to":"/franchising/intro#franchise-faq"},{"label":"加盟申請表單","to":"/franchising/form"},{"label":"加盟資料下載","to":"/franchising/download"}]},{"label":"建商專區","to":"/builders","children":[{"label":"建商專區首頁","to":"/builders"},{"label":"SAKURA KITCHEN","to":"/builders/sakura-kitchen"},{"label":"建商專區型錄","to":"/builders/catalogues"}]},{"label":"櫻花集團","to":"https://www.sakura.com.tw/"}],"copy":{"field1":"/catalogues/catalog","text2":" 廚房商品型錄 ","text3":"Design Inspiration","text4":"品牌系列","text5":"Kitchen Series","text6":"品牌系列","text7":"目前開放 AI Kitchen","text8":"尚未開放","field9":"/","field10":"/home-2026/logos/sakura-kitchen-horizontal.svg","field11":"SAKURA Kitchen","field12":"/","field13":"/home-2026/logos/sakura-kitchen-horizontal.svg","field14":"SAKURA Kitchen","text15":"總覽","text16":"品牌系列","text17":"尚未開放","text18":"・尚未開放","field19":"/catalogues/catalog","text20":"廚房商品型錄","text21":"站內搜尋"},"cmsSettings":{"visible":true,"seoTitle":"","seoDescription":""}})

import { ArrowRight, ChevronDown, Menu, Search, X } from 'lucide-vue-next'
import { KITCHEN_STYLES as cmsSeed_KITCHEN_STYLES } from '~/data/kitchenStyles'
const { KITCHEN_STYLES } = await useCmsResource('data-kitchenStyles', { KITCHEN_STYLES: cmsSeed_KITCHEN_STYLES })


type NavChild = { displayLabel?: string; label: string; to?: string; external?: boolean; disabled?: boolean }
type MegaCard = { label: string; image: string; logo: string; to?: string }
type NavItem = { label: string; to?: string; children?: NavChild[]; mega?: MegaCard[]; seriesMega?: boolean }

const leftNav: NavItem[] = cmsCopy.leftNav

const rightNav: NavItem[] = cmsCopy.rightNav

const mobileOpen = ref(false)
const searchOpen = ref(false)
const expanded = ref<number | null>(null)
const mobileSeriesOpen = ref(false)
watch([expanded, mobileOpen], () => mobileSeriesOpen.value = false)
const keyboardNavigation = ref(false)
const activeDesktopMenu = ref<string | null>(null)
const headerElement = ref<HTMLElement | null>(null)
let headerPointerType = 'mouse'
const franchiseExtrasOpen = ref(false)
watch([activeDesktopMenu, expanded, mobileOpen], () => franchiseExtrasOpen.value = false)

function navChildren(item: NavItem, extra = false) {
  return (item.children || []).filter(child => {
    const isExtra = item.to === '/franchising/intro' && ['/franchising/form', '/franchising/download'].includes(child.to || '')
    return extra ? isExtra : !isExtra
  })
}

let desktopMenuCloseTimer: ReturnType<typeof setTimeout> | null = null
const allNav = computed(() => [...leftNav, ...rightNav])
const route = useRoute()
watch(() => route.fullPath, () => {
  closeAllMenus()
})

function clearDesktopMenuCloseTimer() {
  if (desktopMenuCloseTimer === null) return
  clearTimeout(desktopMenuCloseTimer)
  desktopMenuCloseTimer = null
}

function openDesktopMenu(label: string, event?: PointerEvent) {
  if (event && event.pointerType !== 'mouse') return
  if (event) headerPointerType = event.pointerType
  clearDesktopMenuCloseTimer()
  activeDesktopMenu.value = label
}

function activateDesktopMenu(label: string) {
  if (headerPointerType !== 'mouse' && !keyboardNavigation.value && activeDesktopMenu.value === label) {
    closeDesktopMenu()
    return
  }
  openDesktopMenu(label)
}

function scheduleDesktopMenuClose(event?: PointerEvent) {
  if (event && event.pointerType !== 'mouse') return
  clearDesktopMenuCloseTimer()
  desktopMenuCloseTimer = setTimeout(() => {
    activeDesktopMenu.value = null
    desktopMenuCloseTimer = null
  }, 160)
}

function closeDesktopMenu() {
  clearDesktopMenuCloseTimer()
  activeDesktopMenu.value = null
}

function closeDesktopMenuOnScroll() {
  if (headerPointerType !== 'mouse' && !keyboardNavigation.value) return
  closeDesktopMenu()
}

function handleOutsidePointerDown(event: PointerEvent) {
  if (event.target instanceof Node && !headerElement.value?.contains(event.target)) closeDesktopMenu()
}

const menuFocus = useCmsFocus('menu')
onMounted(() => {
  if (menuFocus.value === 'mobile-menu' && window.innerWidth < 1024) {
    mobileOpen.value = true
    expanded.value = allNav.value.findIndex(item => item.seriesMega)
  }
  window.addEventListener('scroll', closeDesktopMenuOnScroll, { passive: true })
  document.addEventListener('pointerdown', handleOutsidePointerDown)
  document.addEventListener('keydown', handleHeaderKeydown)
})

function closeAllMenus() {
  clearDesktopMenuCloseTimer()
  activeDesktopMenu.value = null
  mobileOpen.value = false
  expanded.value = null
  mobileSeriesOpen.value = false
  searchOpen.value = false
  keyboardNavigation.value = false
}

function handleDesktopItemFocusOut(event: FocusEvent) {
  if (!keyboardNavigation.value) return
  const currentTarget = event.currentTarget
  const nextTarget = event.relatedTarget
  if (currentTarget instanceof HTMLElement && nextTarget instanceof Node && currentTarget.contains(nextTarget)) return
  scheduleDesktopMenuClose()
}

onBeforeUnmount(() => {
  clearDesktopMenuCloseTimer()
  window.removeEventListener('scroll', closeDesktopMenuOnScroll)
  document.removeEventListener('pointerdown', handleOutsidePointerDown)
  document.removeEventListener('keydown', handleHeaderKeydown)
})

function handleHeaderKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    closeAllMenus()
    return
  }
  if (event.key === 'Tab' || event.key.startsWith('Arrow')) keyboardNavigation.value = true
}

function handleHeaderPointerDown(event: PointerEvent) {
  headerPointerType = event.pointerType
  keyboardNavigation.value = false
}

function handleHeaderClick(event: MouseEvent) {
  const target = event.target
  if (target instanceof HTMLElement && target.closest('a')) closeAllMenus()
}
useHead(() => ({ ...(cmsCopy.cmsSettings.seoTitle ? {title:cmsCopy.cmsSettings.seoTitle}:{}), meta: cmsCopy.cmsSettings.seoDescription ? [{name:'description',content:cmsCopy.cmsSettings.seoDescription}] : [] }))
</script>

<template>
  <template v-if="cmsCopy.cmsSettings.visible">
  <header
    id="site-header"
    ref="headerElement"
    data-breadcrumb-root
    class="fixed inset-x-0 top-0 z-[100] h-[var(--site-header-height)] font-cjk-sans"
    :class="{ 'header-keyboard-navigation': keyboardNavigation }"
    @pointerdown.capture="handleHeaderPointerDown"
    @click.capture="handleHeaderClick"
  >
    <div class="h-full bg-[linear-gradient(90deg,#b79258_20%,#d2b587)]">
      <div class="flex h-[var(--site-header-height)] items-center px-5 min-[1440px]:px-12">
        <nav aria-label="主要導覽" class="site-header__desktop-nav hidden w-full items-center lg:grid">
          <div class="site-header__nav-side site-header__nav-side--left">
            <div
              v-for="item in leftNav"
              :key="item.label"
              class="desktop-nav-item relative flex h-[var(--site-header-height)] items-center"
              @pointerenter="openDesktopMenu(item.label, $event)"
              @pointerleave="scheduleDesktopMenuClose"
              @focusin="keyboardNavigation && openDesktopMenu(item.label)"
              @focusout="handleDesktopItemFocusOut"
            >
              <div v-if="item.children && item.to" class="flex h-[var(--site-header-height)] items-center whitespace-nowrap text-[15px] leading-[15px] text-white">
                <NuxtLink :to="item.to" class="flex h-full items-center">{{ item.label }}</NuxtLink>
                <button type="button" :aria-label="`展開${item.label}選單`" :aria-expanded="activeDesktopMenu === item.label" class="flex h-full items-center pl-1" @click="activateDesktopMenu(item.label)">
                  <ChevronDown class="h-3.5 w-3.5 transition-transform" :class="activeDesktopMenu === item.label ? 'rotate-180' : ''" />
                </button>
              </div>
              <button v-else-if="item.children || item.mega" type="button" :aria-expanded="activeDesktopMenu === item.label" class="flex h-[var(--site-header-height)] items-center gap-1 whitespace-nowrap text-[15px] leading-[15px] text-white" @click="activateDesktopMenu(item.label)">
                {{ item.label }}
                <ChevronDown class="h-3.5 w-3.5 transition-transform" :class="activeDesktopMenu === item.label ? 'rotate-180' : ''" />
              </button>
              <NuxtLink v-else :to="item.to || '#'" class="py-2 text-[15px] text-white">{{ item.label }}</NuxtLink>

              <div
                v-if="item.mega"
                data-lenis-prevent
                class="desktop-nav-dropdown desktop-nav-mega fixed inset-x-0 top-[var(--site-header-height)] z-50 pt-7 transition-all duration-300"
                :class="activeDesktopMenu === item.label ? 'pointer-events-auto visible opacity-100' : 'pointer-events-none invisible opacity-0'"
                @pointerenter="clearDesktopMenuCloseTimer"
                @pointerleave="scheduleDesktopMenuClose"
              >
                <div class="border-t border-black/5 bg-white shadow-2xl">
                  <div class="mx-auto max-w-[1200px] px-[30px] pb-8 pt-6 xl:px-0">
                    <div class="grid grid-cols-3 gap-[30px]">
                      <template v-for="card in item.mega" :key="card.label">
                        <NuxtLink v-if="card.to" :to="card.to" class="group/card block">
                          <div class="mb-4 flex h-[50px] items-center">
                            <img :src="card.logo" :alt="card.label" class="h-[50px] w-[170px] object-contain object-left brightness-0" />
                          </div>
                          <div class="relative aspect-[16/9] overflow-hidden rounded-2xl bg-[#1C1C1D]">
                            <img :src="card.image" :alt="card.label" class="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover/card:scale-105" />
                          </div>
                        </NuxtLink>
                        <div v-else aria-disabled="true" class="group/card block cursor-not-allowed opacity-55">
                          <div class="mb-4 flex h-[50px] items-center">
                            <img :src="card.logo" :alt="card.label" class="h-[50px] w-[170px] object-contain object-left brightness-0" />
                          </div>
                          <div class="relative aspect-[16/9] overflow-hidden rounded-2xl bg-[#1C1C1D]">
                            <img :src="card.image" :alt="card.label" class="absolute inset-0 h-full w-full object-cover" />
                          </div>
                        </div>
                      </template>
                    </div>
                    <NuxtLink :to="cmsCopy.copy.field1" class="site-header__catalogue-cta group/catalogue mt-8 inline-flex h-[52px] min-w-[200px] items-center justify-center gap-2 rounded-full border border-[#C1C1C4] px-7 text-sm text-[#1C1C1D] transition-colors duration-300 motion-reduce:transition-none hover:border-[#CAA05C] hover:bg-[#CAA05C] hover:text-white focus-visible:border-[#CAA05C] focus-visible:bg-[#CAA05C] focus-visible:text-white">{{ cmsCopy.copy.text2 }}<ArrowRight aria-hidden="true" class="h-4 w-4 -rotate-45 transition-transform duration-300 motion-reduce:transition-none group-hover/catalogue:rotate-0 group-focus-visible/catalogue:rotate-0" />
                    </NuxtLink>
                  </div>
                </div>
              </div>

              <div v-else-if="item.children && !item.seriesMega" class="desktop-nav-dropdown absolute left-0 top-full z-[70] pt-2 transition-all" :class="activeDesktopMenu === item.label ? 'pointer-events-auto visible opacity-100' : 'pointer-events-none invisible opacity-0'">
                <ul data-lenis-prevent class="series-dropdown-list relative z-[70] min-w-[190px] rounded-xl border border-[#E3E3E8] bg-white py-2 shadow-xl" :class="{ 'w-[190px]': item.label === '門市與服務' }">
                  <li
                    v-for="child in item.children"
                    :key="child.label"
                    class="group/series relative z-[70]"
                  >
                    <span v-if="child.disabled" aria-disabled="true" class="flex cursor-not-allowed items-center justify-between px-5 py-2.5 text-sm text-[#9F9FA4]">{{ child.label }}</span>
                    <a v-else-if="child.external" :href="child.to" target="_blank" rel="noopener noreferrer" class="flex items-center justify-between gap-1 px-5 py-2.5 text-sm text-[#59585D] hover:bg-[#F6F6F6] hover:text-[#CAA05C]">
                      <span class="whitespace-nowrap">{{ child.label }}</span>
                      <img v-if="item.label === '門市與服務' && ['https://www.sakura-kitchenlife.com.tw/measuring', 'https://icare.sakura.com.tw/auth/login?toph=/member/measuring&FS=kitchen', 'https://icare.sakura.com.tw'].includes(child.to || '')" src="/home-2026/logos/sakura-icare.svg" alt="" aria-hidden="true" class="h-auto w-20 shrink-0" />
                    </a>
                    <NuxtLink v-else :to="child.to || '/'" class="flex items-center justify-between gap-4 whitespace-nowrap px-5 py-2.5 text-sm text-[#59585D] hover:bg-[#F6F6F6] hover:text-[#CAA05C]">
                      {{ child.label }}
                    </NuxtLink>
                  </li>
                </ul>
              </div>

              <div
                v-if="item.seriesMega"
                data-lenis-prevent
                class="desktop-nav-mega fixed inset-x-0 top-[var(--site-header-height)] z-[60] pt-7 transition-all duration-300"
                :class="activeDesktopMenu === item.label ? 'pointer-events-auto visible opacity-100' : 'pointer-events-none invisible opacity-0'"
                @pointerenter="clearDesktopMenuCloseTimer"
                @pointerleave="scheduleDesktopMenuClose"
              >
                <div class="border-t border-black/5 bg-white shadow-2xl">
                  <div class="mx-auto max-w-[1512px] px-5 py-7 xl:px-12">
                    <div class="grid grid-cols-[210px_minmax(0,1fr)] gap-7 xl:grid-cols-[230px_minmax(0,1fr)] xl:gap-10">
                      <div class="border-r border-[#E3E3E8] pr-7 xl:pr-10">
                        <p class="text-[11px] uppercase tracking-[0.18em] text-[#9F9FA4]">{{ cmsCopy.copy.text3 }}</p>
                        <h2 class="mt-1 flex items-center gap-3 font-display text-[24px] font-semibold leading-[30px] text-[#1C1C1D]">
                          <span>{{ seriesMenuLabel(item,cmsCopy.copy.text4) }}</span>
                          <ArrowRight aria-hidden="true" class="h-5 w-5 text-[#CAA05C]" />
                        </h2>
                        <nav aria-label="設計案例分類" class="mt-5 border-t border-[#E3E3E8] pt-2">
                          <NuxtLink
                            v-for="child in (item.children || []).slice(1)"
                            :key="child.label"
                            :to="child.to || '/'"
                            :target="child.external ? '_blank' : undefined"
                            :rel="child.external ? 'noopener noreferrer' : undefined"
                            class="flex items-center border-b border-[#E3E3E8] py-3 text-[14px] text-[#59585D] transition-colors hover:text-[#CAA05C]"
                          >
                            {{ child.label }}
                          </NuxtLink>
                        </nav>
                      </div>

                      <div class="min-w-0">
                        <div class="mb-3 flex items-end justify-between">
                          <div><p class="text-[11px] uppercase tracking-[0.18em] text-[#9F9FA4]">{{ cmsCopy.copy.text5 }}</p><h2 class="mt-1 font-display text-[24px] font-semibold leading-[30px] text-[#1C1C1D]">{{ seriesMenuLabel(item,cmsCopy.copy.text6) }}</h2></div>
                        </div>
                        <div class="grid grid-cols-5 gap-3 xl:gap-4">
                          <template v-for="style in KITCHEN_STYLES" :key="style.slug">
                            <NuxtLink v-if="style.available && style.route" :to="style.route" class="group/card relative aspect-[16/10] overflow-hidden rounded-xl bg-[#1C1C1D]" @click="closeAllMenus">
                              <img :src="style.image" :alt="style.zh" class="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover/card:scale-105" />
                              <span class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                              <span class="absolute inset-x-0 bottom-0 p-3 text-white"><span class="block text-[15px]">{{ style.zh }}</span><span class="block truncate text-[11px] text-white/70">{{ style.en }}</span></span>
                            </NuxtLink>
                            <div v-else aria-disabled="true" class="relative aspect-[16/10] cursor-not-allowed overflow-hidden rounded-xl bg-[#1C1C1D] opacity-55">
                              <img :src="style.image" :alt="style.zh" class="absolute inset-0 h-full w-full object-cover grayscale" />
                              <span class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/10" />
                              <span class="absolute right-2 top-2 rounded-full border border-white/30 px-2 py-0.5 text-[9px] text-white/70">{{ cmsCopy.copy.text8 }}</span>
                              <span class="absolute inset-x-0 bottom-0 p-3 text-white"><span class="block text-[15px]">{{ style.zh }}</span><span class="block truncate text-[11px] text-white/70">{{ style.en }}</span></span>
                            </div>
                          </template>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <NuxtLink :to="cmsCopy.copy.field9" aria-label="SAKURA Kitchen 首頁" class="site-header__desktop-logo flex w-[160px] shrink-0 items-center justify-center min-[1200px]:w-[266px]">
            <img :src="cmsCopy.copy.field10" :alt="cmsCopy.copy.field11" width="266" height="21" class="h-auto w-full object-contain" />
          </NuxtLink>

          <div class="site-header__nav-side site-header__nav-side--right">
            <div
              v-for="item in rightNav"
              :key="item.label"
              class="desktop-nav-item relative flex h-[var(--site-header-height)] items-center"
              @pointerenter="openDesktopMenu(item.label, $event)"
              @pointerleave="scheduleDesktopMenuClose"
              @focusin="keyboardNavigation && openDesktopMenu(item.label)"
              @focusout="handleDesktopItemFocusOut"
            >
              <div v-if="item.children && item.to" class="flex h-[var(--site-header-height)] items-center whitespace-nowrap text-[15px] leading-[15px] text-white">
                <NuxtLink :to="item.to" :data-footer-align-anchor="item.label === '建商專區' ? 'builders' : undefined" class="flex h-full items-center">{{ item.label }}</NuxtLink>
                <button type="button" :aria-label="`展開${item.label}選單`" :aria-expanded="activeDesktopMenu === item.label" class="flex h-full items-center pl-1" @click="activateDesktopMenu(item.label)">
                  <ChevronDown class="h-3.5 w-3.5 transition-transform" :class="activeDesktopMenu === item.label ? 'rotate-180' : ''" />
                </button>
              </div>
              <button v-else-if="item.children" type="button" :aria-expanded="activeDesktopMenu === item.label" class="flex h-[var(--site-header-height)] items-center gap-1 whitespace-nowrap text-[15px] text-white" @click="activateDesktopMenu(item.label)">{{ item.label }} <ChevronDown class="h-3.5 w-3.5 transition-transform" :class="activeDesktopMenu === item.label ? 'rotate-180' : ''" /></button>
              <a
                v-else-if="item.to?.startsWith('http')"
                :href="item.to"
                target="_blank"
                rel="noopener noreferrer"
                :data-footer-align-anchor="item.label === '櫻花集團' ? 'sakura-group' : undefined"
                class="whitespace-nowrap py-2 text-[15px] text-white"
              >{{ item.label }}</a>
              <NuxtLink v-else :to="item.to || '#'" class="whitespace-nowrap py-2 text-[15px] text-white">{{ item.label }}</NuxtLink>
              <div v-if="item.children" class="desktop-nav-dropdown absolute right-0 top-full z-50 pt-2 transition-all" :class="activeDesktopMenu === item.label ? 'pointer-events-auto visible opacity-100' : 'pointer-events-none invisible opacity-0'">
                <ul data-lenis-prevent class="min-w-[190px] rounded-xl border border-[#E3E3E8] bg-white py-2 shadow-xl">
                  <li v-for="child in navChildren(item)" :key="child.label">
                    <span v-if="child.disabled" aria-disabled="true" class="block cursor-not-allowed whitespace-nowrap px-5 py-2.5 text-sm text-[#9F9FA4]">{{ child.label }}</span>
                    <NuxtLink v-else :to="child.to || '/'" class="block whitespace-nowrap px-5 py-2.5 text-sm text-[#59585D] hover:bg-[#F6F6F6] hover:text-[#CAA05C]">{{ child.label }}</NuxtLink>
                  </li>
                  <li v-if="navChildren(item, true).length">
                    <button type="button" :aria-label="franchiseExtrasOpen ? '收合加盟申請與下載選項' : '展開加盟申請與下載選項'" :aria-expanded="franchiseExtrasOpen" aria-controls="franchise-extra-desktop" class="mx-auto flex h-11 w-11 items-center justify-center rounded-full text-[#59585D] hover:bg-[#F6F6F6] hover:text-[#CAA05C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#CAA05C]" @click="franchiseExtrasOpen = !franchiseExtrasOpen">
                      <ChevronDown aria-hidden="true" class="h-4 w-4 transition-transform motion-reduce:transition-none" :class="{ 'rotate-180': franchiseExtrasOpen }" />
                    </button>
                    <ul id="franchise-extra-desktop" v-show="franchiseExtrasOpen">
                      <li v-for="child in navChildren(item, true)" :key="child.label">
                        <span v-if="child.disabled" aria-disabled="true" class="block cursor-not-allowed whitespace-nowrap px-5 py-2.5 text-sm text-[#9F9FA4]">{{ child.label }}</span>
                        <NuxtLink v-else :to="child.to || '/'" class="block whitespace-nowrap px-5 py-2.5 text-sm text-[#59585D] hover:bg-[#F6F6F6] hover:text-[#CAA05C]">{{ child.label }}</NuxtLink>
                      </li>
                    </ul>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div class="site-header__desktop-search">
            <button type="button" aria-label="搜尋" class="flex h-10 w-10 items-center justify-center text-white" @click="closeAllMenus(); searchOpen = true"><Search class="h-[15px] w-[15px]" /></button>
          </div>
        </nav>

        <div class="flex w-full items-center justify-between lg:hidden">
          <NuxtLink :to="cmsCopy.copy.field12" aria-label="SAKURA Kitchen 首頁" class="w-[184px]"><img :src="cmsCopy.copy.field13" :alt="cmsCopy.copy.field14" width="266" height="21" class="h-auto w-full" /></NuxtLink>
          <div class="flex items-center gap-5 text-white"><button type="button" aria-label="搜尋" class="flex h-10 w-10 items-center justify-center" @click="searchOpen = true"><Search class="h-[15px] w-[15px]" /></button><button :aria-label="mobileOpen ? '關閉選單' : '開啟選單'" @click="mobileOpen = !mobileOpen"><X v-if="mobileOpen" class="h-7 w-7" /><Menu v-else class="h-7 w-7" /></button></div>
        </div>
      </div>
    </div>

    <div v-if="mobileOpen" class="absolute inset-x-0 top-[60px] max-h-[calc(100vh-60px)] overflow-y-auto border-t border-white/20 bg-[#1C1C1D] text-white lg:hidden">
      <div v-for="(item, index) in allNav" :key="item.label" class="border-b border-white/10">
        <button v-if="item.children || item.mega" class="flex w-full items-center justify-between px-6 py-4 text-left" @click="expanded = expanded === index ? null : index">{{ item.label }} <ChevronDown class="h-4 w-4 transition-transform" :class="expanded === index ? 'rotate-180' : ''" /></button>
        <NuxtLink v-else :to="item.to || '#'" class="block px-6 py-4">{{ item.label }}</NuxtLink>
        <div v-if="expanded === index" class="bg-white/5 px-8 py-2">
          <template v-if="item.children">
            <NuxtLink v-if="item.to && !['/franchising/intro', '/builders'].includes(item.to)" :to="item.to" class="block py-3 text-sm text-[#CAA05C]">{{ item.label }}{{ cmsCopy.copy.text15 }}</NuxtLink>
            <template v-if="item.seriesMega">
              <button type="button" :aria-expanded="mobileSeriesOpen" aria-controls="mobile-brand-series" class="flex w-full items-center justify-between py-3 text-sm text-[#CAA05C]" @click="mobileSeriesOpen = !mobileSeriesOpen">
                {{ seriesMenuLabel(item,cmsCopy.copy.text16) }}<ChevronDown aria-hidden="true" class="h-4 w-4 transition-transform motion-reduce:transition-none" :class="{ 'rotate-180': mobileSeriesOpen }" />
              </button>
              <div id="mobile-brand-series" v-show="mobileSeriesOpen">
                <template v-for="style in KITCHEN_STYLES" :key="style.slug">
                  <NuxtLink v-if="style.available && style.route" :to="style.route" class="flex items-center justify-between py-3 text-sm text-white">
                    <span>{{ style.zh }}</span><span class="text-xs text-white/55">{{ style.en }}</span>
                  </NuxtLink>
                  <span v-else aria-disabled="true" class="flex cursor-not-allowed items-center justify-between py-3 text-sm text-white/35">
                    <span>{{ style.zh }}</span><span class="text-xs">{{ cmsCopy.copy.text17 }}</span>
                  </span>
                </template>
              </div>
            </template>
            <template v-for="child in item.seriesMega ? item.children.slice(1) : navChildren(item)" :key="child.label">
              <span v-if="child.disabled" aria-disabled="true" class="block py-3 text-sm text-white/40">{{ child.label }}</span>
              <a v-else-if="child.external" :href="child.to" target="_blank" rel="noopener noreferrer" class="block py-3 text-sm text-white/80">{{ child.label }}</a>
              <NuxtLink v-else :to="child.to || '/'" class="block py-3 text-sm text-white/80">{{ child.label }}</NuxtLink>
            </template>
            <template v-if="navChildren(item, true).length">
              <button type="button" :aria-label="franchiseExtrasOpen ? '收合加盟申請與下載選項' : '展開加盟申請與下載選項'" :aria-expanded="franchiseExtrasOpen" aria-controls="franchise-extra-mobile" class="mx-auto flex h-11 w-11 items-center justify-center rounded-full text-white/80 hover:bg-white/10 hover:text-[#CAA05C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#CAA05C]" @click="franchiseExtrasOpen = !franchiseExtrasOpen">
                <ChevronDown aria-hidden="true" class="h-4 w-4 transition-transform motion-reduce:transition-none" :class="{ 'rotate-180': franchiseExtrasOpen }" />
              </button>
              <div id="franchise-extra-mobile" v-show="franchiseExtrasOpen">
                <template v-for="child in navChildren(item, true)" :key="child.label">
                  <span v-if="child.disabled" aria-disabled="true" class="block py-3 text-sm text-white/40">{{ child.label }}</span>
                  <a v-else-if="child.external" :href="child.to" target="_blank" rel="noopener noreferrer" class="block py-3 text-sm text-white/80">{{ child.label }}</a>
                  <NuxtLink v-else :to="child.to || '/'" class="block py-3 text-sm text-white/80">{{ child.label }}</NuxtLink>
                </template>
              </div>
            </template>
          </template>
          <template v-else>
            <template v-for="card in item.mega" :key="card.label">
              <NuxtLink v-if="card.to" :to="card.to" class="block py-3 text-sm text-white/80">{{ card.label }}</NuxtLink>
              <span v-else aria-disabled="true" class="block cursor-not-allowed py-3 text-sm text-white/35">{{ card.label }}{{ cmsCopy.copy.text18 }}</span>
            </template>
            <NuxtLink :to="cmsCopy.copy.field19" class="block py-3 text-sm text-[#CAA05C]">{{ cmsCopy.copy.text20 }}</NuxtLink>
          </template>
        </div>
      </div>
    </div>

    <div v-if="searchOpen" class="fixed inset-0 z-[120] flex items-start justify-center bg-black/70 px-5 pt-[18vh] backdrop-blur-md" @click.self="searchOpen = false">
      <form class="flex w-full max-w-3xl items-center gap-3 rounded-full bg-white p-3 pl-7" @submit.prevent="searchOpen = false">
        <label for="site-search" class="sr-only">{{ cmsCopy.copy.text21 }}</label><input id="site-search" autofocus type="search" placeholder="搜尋 SAKURA Kitchen" class="min-w-0 flex-1 bg-transparent text-lg text-[#1C1C1D] outline-none" /><button class="flex h-12 w-12 items-center justify-center rounded-full bg-[#CAA05C] text-white" aria-label="送出搜尋"><Search /></button>
      </form>
      <button aria-label="關閉搜尋" class="absolute right-6 top-6 text-white" @click="searchOpen = false"><X class="h-8 w-8" /></button>
    </div>
  </header>
</template>
</template>

<style scoped>
.site-header__desktop-nav {
  --header-logo-width: 160px;
  grid-template-columns: 40px minmax(0, 1fr) var(--header-logo-width) minmax(0, 1fr) 40px;
}

.site-header__nav-side {
  display: grid;
  grid-template-columns: repeat(4, max-content);
  column-gap: clamp(4px, .3vw, 6px);
  min-width: 0;
  align-items: center;
}

.site-header__nav-side--left {
  grid-column: 2;
  justify-content: end;
  padding-right: clamp(18px, 1.8vw, 30px);
}

.site-header__desktop-logo {
  grid-column: 3;
}

.site-header__nav-side--right {
  grid-column: 4;
  justify-content: start;
  padding-left: clamp(18px, 1.8vw, 30px);
}

.site-header__nav-side > .desktop-nav-item {
  min-width: 0;
  justify-self: center;
}

.site-header__desktop-search {
  position: relative;
  left: 8px;
  grid-column: 5;
  display: flex;
  width: 40px;
  height: var(--site-header-height);
  align-items: center;
  justify-content: center;
}

.site-header__desktop-search::before {
  position: absolute;
  top: 50%;
  left: 0;
  width: 1px;
  height: 28px;
  content: '';
  background: rgb(255 255 255 / 40%);
  transform: translate(4px, -50%);
}

@media (min-width: 1200px) {
  .site-header__desktop-nav {
    --header-logo-width: 266px;
    --header-logo-gutter-shift: clamp(42px, calc((100vw - 1024px) * .37), 160px);
  }

  .site-header__nav-side--left {
    position: relative;
    left: calc(-1 * var(--header-logo-gutter-shift));
  }

  .site-header__nav-side--right {
    position: relative;
    left: var(--header-logo-gutter-shift);
  }
}

@media (min-width: 1440px) {
  .site-header__desktop-search {
    left: 40px;
  }

  .site-header__nav-side {
    column-gap: clamp(14px, 1.25vw, 22px);
  }
}

.desktop-nav-dropdown {
  transition-duration: 220ms;
  transition-property: opacity, visibility;
}

.desktop-nav-dropdown:not(.desktop-nav-mega) > ul {
  max-height: calc(100dvh - var(--site-header-height) - 8px);
  overflow-y: auto;
  overscroll-behavior: contain;
}

.desktop-nav-mega {
  max-height: calc(100dvh - var(--site-header-height));
  overflow-y: auto;
  overscroll-behavior: contain;
}
</style>
