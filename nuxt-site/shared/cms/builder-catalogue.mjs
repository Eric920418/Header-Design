export const builderCatalogueDocument = 'view-pages-builders-catalogues'
export const builderCatalogueNoticeAnchor = 'builder-catalogue-notice'

export const builderCatalogueNoticeFields = {
  noticeFirst: { label: '說明第一段', fallback: '本專區型錄僅供建設公司、工程專案及設計師等大宗採購參考。' },
  noticeSecond: { label: '說明第二段', fallback: '若有個人家用需求，歡迎至櫻花整體廚房門市選購。' },
}

export const builderCataloguePreviewText = (copy = {}, catalogue = {}) =>
  copy.previewButtonText || (catalogue.actionLabel ?? '預覽')

export function builderCataloguePreviewPlaceholder(body = {}) {
  const labels = [...new Set((body.catalogues || []).map(row => row.actionLabel))]
  return labels.length === 1 ? labels[0] : '留空沿用各張型錄的原文字'
}

export const isBuilderCatalogueNotice = path =>
  path.startsWith('copy.') && Object.hasOwn(builderCatalogueNoticeFields, path.slice(5))

export function builderCatalogueNotice(copy, key) {
  return copy?.[key]?.trim() || builderCatalogueNoticeFields[key].fallback
}

export function builderCatalogueSchema(id, schema) {
  if (id !== builderCatalogueDocument) return schema
  const copy = schema.fields.copy
  const notices = Object.fromEntries(Object.entries(builderCatalogueNoticeFields).map(([key, { label }]) => [
    key, { type: 'string', label, help: '留空時沿用原有說明。' },
  ]))
  const preview = { type: 'string', label: '預覽按鈕文字', singleLine: true, optional: true, help: '所有型錄共用；填寫後統一套用，留空沿用各張型錄原本的預覽文字。PDF 檔案與連結保持不變。' }
  const fields = {}
  for (const [key, field] of Object.entries(copy.fields)) {
    if (key === 'previewButtonText') continue
    if (key === 'text3') fields.previewButtonText = preview
    fields[key] = field
  }
  fields.previewButtonText ||= preview
  return { ...schema, fields: { ...schema.fields, copy: { ...copy, fields: { ...fields, ...notices } } } }
}
