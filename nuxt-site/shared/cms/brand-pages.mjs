const aboutDocument = 'view-pages-about-introduce'
const advantageDocument = 'view-pages-about-advantage'
const pavilionDocument = 'view-pages-about-exhibition'
export const defaultPavilionVideoId = 'ovXezqQdFYo'

export const heroFields = {
  heroLabel: { label: '區塊英文標籤', fallback: 'OUR COMMITMENT' },
  heroFirst: { label: '區塊英文主標題（第一段）', fallback: 'Why Choose' },
  heroSecond: { label: '區塊英文主標題（第二段）', fallback: 'SAKURA KITCHEN', help: '第二行以金色顯示。' },
  heroThird: { label: '區塊英文主標題（第三段）', fallback: 'For Your Home' },
  heroIntro: { label: '介紹文字', help: '顯示在主視覺小圖下方。', fallback: '源自全台家庭生活研究與觀察，從真正的使用需求出發，打造符合每個家庭的理想廚房。' },
  heroImage: { label: '主視覺圖片', format: 'media', fallback: '/section-5/brand-advantage/banner.jpg', help: '右側小圖與下方大圖共用這張圖片。桌機左側背景可在「共用」的主視覺背景設定更換。' },
  heroAsideAlt: { label: '小圖替代文字', fallback: 'SAKURA 品牌優勢廚房局部空間' },
  heroStageAlt: { label: '大圖替代文字', fallback: 'SAKURA 品牌優勢廚房空間' },
}

export const benefitFields = {
  benefitTitle: { label: '區塊中文主標題', fallback: '櫻花品牌優勢' },
  benefitFirst: { label: '區塊英文主標題（第一段）', fallback: 'Discover What Makes SAKURA' },
  benefitSecond: { label: '區塊英文主標題（第二段）', fallback: 'KITCHEN Different' },
  benefitIntro: { label: '介紹文字', fallback: '櫻花整體廚房擁有近百家門市，第一線接觸消費者的設計師皆受過專業的產品力及設計力之培訓、及廚藝大學之認證，提供給消費者最符合其需求的廚房規劃。' },
}

export const storeFields = {
  storeLabel: { label: '區塊英文標籤', fallback: 'Popular Queries' },
  storeLead: { label: '主標題前置英文', fallback: 'Explore Our' },
  storeChineseFirst: { label: '區塊中文主標題（第一段）', fallback: '全台廚具通路' },
  storeEnglishFirst: { label: '區塊英文主標題（第一段）', fallback: 'Shaping Kitchens' },
  storeChineseSecond: { label: '區塊中文主標題（第二段）', fallback: '專業服務' },
  storeEnglishSecond: { label: '區塊英文主標題（第二段）', fallback: 'Across Taiwan' },
  storeSubtitle: { label: '副標題', fallback: '全國最大廚具連鎖通路' },
  storeIntro: { label: '介紹文字', fallback: '櫻花自 1997 年開始推展「櫻花廚藝生活館」的連鎖廚具加盟體系；並以社區廚房專家自許，以讓櫻花對消費者的服務能像便利商店一般的無所不在，時時照顧著每一個家庭的廚房生活品質，給所有消費者一個高質感的廚房空間。專營進口廚具、系統廚具、廚具設計，為口碑第一且品質優良的廚具品牌。' },
  storeFirstImage: { label: '第一張門市圖片', help: '桌機顯示在左側，手機顯示在上方。', format: 'media', fallback: '/section-5/brand-advantage/store-sanmin.jpg' },
  storeFirstAlt: { label: '第一張門市圖片替代文字', fallback: '櫻花整體廚房三民店' },
  storeFirstCaption: { label: '第一張圖片下方文字', fallback: '櫻花廚藝生活館_三民店' },
  storeSecondImage: { label: '第二張門市圖片', help: '桌機顯示在右側，手機顯示在下方。', format: 'media', fallback: '/section-5/brand-advantage/store-henan.jpg' },
  storeSecondAlt: { label: '第二張門市圖片替代文字', fallback: '櫻花整體廚房河南店' },
  storeSecondCaption: { label: '第二張圖片下方文字', fallback: '櫻花廚藝生活館_河南店' },
}

export const faqFields = {
  faqLabel: { label: '區塊英文標籤', fallback: 'Popular Queries' },
  faqLead: { label: '主標題前置英文', fallback: 'Explore Our' },
  faqChineseFirst: { label: '區塊中文主標題（第一段）', fallback: '一站式專業服務' },
  faqEnglishFirst: { label: '區塊英文主標題（第一段）', fallback: 'Clear Answers To' },
  faqChineseSecond: { label: '區塊中文主標題（第二段）', fallback: '實現理想廚房' },
  faqEnglishSecond: { label: '區塊英文主標題（第二段）', fallback: 'Your Main Questions' },
}

export const pavilionHeroFields = {
  heroEyebrow: { label: '主視覺中文小標題', fallback: '櫻花集團品牌館', help: '顯示在英文主標題上方。' },
  heroFirst: { label: '區塊英文主標題（第一段）', fallback: 'SAKURA', help: '主標題前半段以白色顯示。' },
  heroSecond: { label: '區塊英文主標題（第二段）', fallback: 'BRAND PAVILION', help: '接在第一段後方，以金色顯示。' },
  heroImage: { label: '主視覺圖片', format: 'media', fallback: '/section-5/brand-pavilion/banner.jpg', help: '只更換頁首大圖。影片封面請至「共用」的「品牌館影片」更換。' },
  heroImageAlt: { label: '主視覺圖片替代文字', fallback: 'SAKURA 集團品牌館外觀' },
}

export const galleryFields = {
  galleryLabel: { label: '區塊英文標籤', fallback: 'Our Gallery' },
  galleryLead: { label: '主標題前置英文', fallback: 'Explore Our' },
  galleryChinese: { label: '區塊中文主標題', fallback: '櫻花集團品牌館' },
  galleryEnglishFirst: { label: '區塊英文主標題（第一段）', fallback: 'Inspiring Kitchen' },
  galleryEnglishSecond: { label: '區塊英文主標題（第二段）', fallback: 'Designs In Our Gallery' },
}

export const aboutHeroFields = {
  heroTitle: { label: '主視覺標題', fallback: 'About Us' },
}

export const historyFields = {
  historyLabel: { label: '區塊英文標籤', fallback: 'About Us' },
  historyLead: { label: '主標題前置英文', fallback: 'Explore Our' },
  historyChineseFirst: { label: '區塊中文主標題（第一段）', fallback: '櫻花整體廚房' },
  historyEnglishFirst: { label: '區塊英文主標題（第一段）', fallback: 'SAKURA KITCHEN' },
  historyChineseSecond: { label: '區塊中文主標題（第二段）', fallback: '品牌歷程' },
  historyEnglishSecond: { label: '區塊英文主標題（第二段）', fallback: 'Story Of Growth' },
}

export const identityFields = {
  identityLabel: { label: '區塊英文標籤', fallback: 'DISTINCTIVE BRAND IDENTITY' },
  identityLead: { label: '主標題前置英文', fallback: 'Explore Our' },
  identityChinese: { label: '區塊中文主標題', fallback: '專屬品牌識別' },
  identityEnglishFirst: { label: '區塊英文主標題（第一段）', fallback: 'Signature Details' },
  identityEnglishSecond: { label: '區塊英文主標題（第二段）', fallback: 'That Reflect Our Identity' },
}

export const brandPageFields = {
  [aboutDocument]: { ...aboutHeroFields, ...historyFields, ...identityFields },
  [advantageDocument]: { ...heroFields, ...benefitFields, ...storeFields, ...faqFields },
  [pavilionDocument]: { ...pavilionHeroFields, ...galleryFields },
}

export function brandPageSchema(id, schema) {
  const definitions = brandPageFields[id]
  if (!definitions) return schema
  const copy = schema.fields.copy
  const fields = {}
  for (const [key, { fallback, ...field }] of Object.entries(definitions)) {
    fields[key] = { type: 'string', ...field }
    if (key.endsWith('Alt')) fields[key].help = '簡短描述圖片內容，供螢幕閱讀器使用。'
  }
  return { ...schema, fields: { ...schema.fields, copy: { ...copy, fields: { ...fields, ...copy.fields } } } }
}

function pageCopy(fields, copy = {}) {
  return Object.fromEntries(Object.entries(fields).map(([key, field]) => [key, copy[key] ?? field.fallback]))
}

export const aboutPageCopy = copy => pageCopy(brandPageFields[aboutDocument], copy)
export const galleryCopy = copy => pageCopy(galleryFields, copy)
export const brandAdvantageCopy = copy => pageCopy(brandPageFields[advantageDocument], copy)
export const pavilionHeroCopy = copy => pageCopy(pavilionHeroFields, copy)

export function withBrandDefaults(bodies) {
  const result = { ...bodies }
  const visuals = bodies['site-visuals']
  if (visuals && visuals.pavilionVideoId == null) {
    result['site-visuals'] = { ...visuals, pavilionVideoId: defaultPavilionVideoId }
  }
  for (const [id, fields] of Object.entries(brandPageFields)) {
    const page = bodies[id]
    if (page?.copy) result[id] = { ...page, copy: { ...page.copy, ...pageCopy(fields, page.copy) } }
  }
  return result
}
