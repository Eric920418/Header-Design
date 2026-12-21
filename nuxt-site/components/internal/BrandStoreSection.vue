<script setup lang="ts">
defineProps<{ copy: Record<string, string> }>()
</script>

<template>
  <section class="brand-store-section" aria-labelledby="brand-store-title">
    <div class="brand-store-rail internal-rail-safe">
      <header class="brand-store-heading">
        <InternalTemplateHeadingRail
          v-reveal="{ anim: 'opalMoveRight' }"
          :label="copy.storeLabel"
          data-ev="opalMoveRight"
          class="brand-store-heading-aside ev"
        />
        <div v-reveal="{ anim: 'opalMoveLeft' }" data-ev="opalMoveLeft" class="brand-store-heading-copy ev">
          <h2 id="brand-store-title"><span class="bilingual-heading-lead"><span class="brand-store-eyebrow">{{ copy.storeLead }}</span><b class="brand-store-chinese"><InternalHeadingText :text="copy.storeChineseFirst" /></b></span><span class="bilingual-heading-english" style="color: inherit"><InternalHeadingText :text="copy.storeEnglishFirst" /></span><br /><b class="brand-store-chinese bilingual-heading-chinese-part"><InternalHeadingText :text="copy.storeChineseSecond" /></b><span class="bilingual-heading-english" style="color: inherit"><InternalHeadingText :text="copy.storeEnglishSecond" /></span></h2>
          <h3><InternalHeadingText :text="copy.storeSubtitle" /></h3>
          <p>{{ copy.storeIntro }}</p>
        </div>
      </header>

      <div v-reveal="{ anim: 'opalScaleUp' }" data-ev="opalScaleUp" class="brand-store-gallery ev">
        <figure id="brand-store-first" class="brand-store-gallery-main">
          <InternalBrandImage :src="copy.storeFirstImage" :alt="copy.storeFirstAlt" class="brand-store-image" />
          <figcaption>{{ copy.storeFirstCaption }}</figcaption>
        </figure>
        <figure id="brand-store-second" class="brand-store-gallery-side">
          <InternalBrandImage :src="copy.storeSecondImage" :alt="copy.storeSecondAlt" class="brand-store-image" />
          <figcaption>{{ copy.storeSecondCaption }}</figcaption>
        </figure>
      </div>
    </div>
  </section>
</template>

<style scoped>
.brand-store-section { overflow: hidden; padding: 100px 30px 80px; background: linear-gradient(180deg, #fafafa 0%, #fff 72.12%); }
.brand-store-rail { width: min(1410px, 100%); margin-inline: auto; }
.brand-store-heading { display: grid; grid-template-columns: 30% 70%; margin-bottom: 55px; }
.brand-store-heading-aside { align-self: stretch; }
.brand-store-heading-copy { padding-top: 64px; }
.brand-store-heading h2 { width: min(850px, 100%); margin: 0; color: #1c1c1d; font-family: var(--font-display); font-size: 50px; font-weight: 400; line-height: 1.2; text-transform: none; }
.brand-store-heading h2 span { color: #caa05c; }
.brand-store-heading h2 .brand-store-eyebrow { display: inline-block; margin-right: 16px; border-bottom: 1px solid #bdbdbd; color: #1c1c1d; font-size: 18px; line-height: 22px; vertical-align: baseline; }
.brand-store-chinese { position: relative; top: -.06em; margin-right: 12px; color: #caa05c; font-family: var(--font-cjk-serif); font-size: 40px; font-weight: 600; line-height: 1.2; vertical-align: baseline; }
.brand-store-heading h3 { margin: 35px 0 12px; color: #1c1c1d; font-family: var(--font-cjk-serif); font-size: 25px; font-weight: 500; line-height: 36px; }
.brand-store-heading p { width: min(850px, 100%); margin: 0; color: #59585d; font-size: 16px; line-height: 26px; }
.brand-store-gallery { display: grid; grid-template-columns: 754fr 386fr; gap: 30px; }
.brand-store-gallery figure { margin: 0; }
.brand-store-image { width: 100%; aspect-ratio: var(--store-ratio); border-radius: 24px; }
.brand-store-gallery-main { --store-ratio: 754 / 440; }
.brand-store-gallery-side { --store-ratio: 386 / 440; }
.brand-store-gallery figcaption { margin-top: 15px; color: #59585d; font-family: var(--font-cjk-sans); font-size: 16px; line-height: 24px; }

@media (max-width: 1024px) {
  .brand-store-section { padding-block: 80px; }
}

@media (max-width: 1023px) {
  .brand-store-heading h2 { font-size: 42px; }
  .brand-store-chinese { font-size: 32px; }
}

@media (max-width: 767px) {
  .brand-store-section { padding: 60px 15px; }
  .brand-store-rail.internal-rail-safe { padding-right: 0; }
  .brand-store-heading { grid-template-columns: 1fr; margin-bottom: 35px; text-align: center; }
  .brand-store-heading-copy { padding-top: 20px; }
  .brand-store-heading h2 { font-size: 30px; line-height: 35px; }
  .brand-store-heading h2 .brand-store-eyebrow { display: block; width: fit-content; margin: 0 auto 8px; }
  .brand-store-chinese { display: block; top: auto; margin: 0 0 8px; font-size: 28px; }
  .brand-store-heading h3 { margin-top: 25px; font-size: 22px; line-height: 32px; }
  .brand-store-heading p { font-size: 15px; line-height: 24px; text-align: left; }
  .brand-store-gallery { grid-template-columns: 1fr; gap: 28px; }
}
</style>
