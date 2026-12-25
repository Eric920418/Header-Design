export const productCatalogueDocument = 'view-pages-catalogues-catalog'
export const seriesCatalogueDocument = 'view-pages-catalogues-kitchenware-catalog'

// Resolve only the retired supplier link. Never replace a PDF selected in the CMS.
export function productCataloguePdfUrl({ id, pdfUrl }) {
  return id === 'kitchenware-2026' && pdfUrl === 'https://www.sakura-kitchenlife.com.tw/uploads/files/shares/Catalogue/2026_kitchenware_DM_0730.pdf'
    ? '/section-2/catalogues/catalog/files/kitchenware-2026-20260930.pdf'
    : pdfUrl
}

export function cataloguePreviewHref(url) {
  return /^\/media\/[a-f0-9-]{36}$/i.test(url) ? url + '?preview=1' : url
}

// These labels are shared across questions, but only appear when the selected answer uses them.
export const careAnswerSettings = {
  'copy.text9': {
    label: '步驟編號前綴',
    location: '清潔與保養問答 → 展開答案的步驟清單',
    help: '展開有填寫步驟的題目即可預覽。這段文字會放在每個步驟的數字前，例如「Step 1」。',
  },
  'copy.text10': {
    label: '答案內的小提醒標題',
    location: '清潔與保養問答 → 展開答案的小提醒',
    help: '展開有填寫小提醒的題目即可預覽。這個標題會顯示在提醒內容前。',
  },
  'copy.careFallback': {
    label: '問答圖文卡的備用說明',
    location: '清潔與保養問答 → 圖文卡的題目下方',
    help: '圖文卡依序取用該題的介紹、第一則詳細說明、第一個步驟或小提醒。四者皆空時才顯示此處文字。留空時沿用預設說明。',
  },
}

export const productCareFields = {
  careEyebrow: { label: '選購指南英文標籤', fallback: 'Popular Queries' },
  careChineseTitle: { label: '選購指南中文標題', fallback: '廚房選購指南' },
  careEnglishStart: { label: '英文標題第一段', fallback: 'Clear' },
  careEnglishAccent: { label: '英文標題第二段（金色）', fallback: 'Answers' },
  careEnglishMiddle: { label: '英文標題第三段', fallback: 'To Your' },
  careEnglishEnd: { label: '英文標題第四段（金色）', fallback: 'Questions' },
}
// Group only the controls. Each line still edits and previews its original copy path.
const careEnglishLabels = {
  'copy.careEnglishStart': '第一行文字',
  'copy.careEnglishAccent': '第二行文字',
  'copy.careEnglishMiddle': '第三行文字',
  'copy.careEnglishEnd': '第四行文字',
}

export function productCareTitleLabel(path) {
  const line = careEnglishLabels[path]
  return line ? '區塊英文主標題（' + line + '）' : undefined
}

export function groupProductCareTitle(fields) {
  const lines = Object.keys(careEnglishLabels).map(path => fields.find(f => f.documentId === productCatalogueDocument && f.path === path))
  if (lines.some(line => !line)) return fields
  const title = {
    ...lines[0],
    titleLines: lines.map(f => ({ ...f, schema: { ...f.schema, label: careEnglishLabels[f.path], help: '' } })),
  }
  return fields.flatMap(f => f === lines[0] ? [title] : lines.includes(f) ? [] : [f])
}

export const productCatalogueFields = {
  ...productCareFields,
  careFallback: { label: '圖文區預設說明', fallback: '查看本題的產品保養重點與使用注意事項。', help: '問答沒有介紹、說明、步驟或小提醒時，顯示在右側圖片下方。' },
  kitchenwareTitle: { label: '廚房配備型錄的顯示名稱', fallback: '櫻花整廚廚房配備型錄', help: '顯示在廚房商品型錄頁的廚房配備卡片封面下方。' },
}

export function productCatalogueText(copy, key) {
  return copy?.[key]?.trim() || productCatalogueFields[key].fallback
}

export function productCareDescription(question, copy) {
  return question?.intro || question?.details?.[0]?.body || question?.steps?.[0] || question?.tip || productCatalogueText(copy, 'careFallback')
}

export function productCatalogueTitle(item, copy) {
  return item.id === 'kitchenware-2026' ? productCatalogueText(copy, 'kitchenwareTitle') : item.title
}

export function productCatalogueSchema(id, schema) {
  if (id !== productCatalogueDocument) return schema
  const copy = schema.fields.copy
  const fields = Object.fromEntries(Object.entries(productCatalogueFields).map(([key, { label, help }]) => [
    key, { type: 'string', label, singleLine: key !== 'careFallback', help: help ? help + '留空時沿用原文。' : '留空時沿用原文。' },
  ]))
  return { ...schema, fields: { ...schema.fields, copy: { ...copy, fields: { ...copy.fields, ...fields } } } }
}
