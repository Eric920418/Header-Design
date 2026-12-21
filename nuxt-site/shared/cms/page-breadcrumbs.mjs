const inspirationLabels = {
  breadcrumbHome: { fallback: '首頁', label: '首頁連結文字' },
  breadcrumbList: { fallback: '設計靈感', label: '設計靈感連結文字' },
  breadcrumbDetail: { fallback: '設計案例', label: '案例內頁目前位置文字' },
}

const knowledgeLabels = {
  breadcrumbHome: inspirationLabels.breadcrumbHome,
  breadcrumbList: { fallback: '廚房裝修指南', label: '廚房裝修指南連結文字' },
}

const aboutLabels = {
  breadcrumbHome: inspirationLabels.breadcrumbHome,
  breadcrumbList: { fallback: '關於我們', label: '關於我們目前位置文字' },
}

const serviceLabels = {
  breadcrumbHome: inspirationLabels.breadcrumbHome,
  breadcrumbList: { fallback: '服務流程', label: '服務流程目前位置文字' },
}

const seriesCatalogueLabels = {
  breadcrumbHome: inspirationLabels.breadcrumbHome,
  breadcrumbList: { fallback: '品牌系列型錄', label: '型錄頁目前位置文字' },
}
const storeLabels = {
  breadcrumbHome: inspirationLabels.breadcrumbHome,
  breadcrumbList: { fallback: '案例門市', label: '門市列表目前位置文字' },
}
const storeCaseLabels = {
  breadcrumbHome: inspirationLabels.breadcrumbHome,
  breadcrumbParent: { fallback: '案例門市', label: '案例門市連結文字' },
  breadcrumbDetail: { fallback: '門市案例', label: '門市內頁目前位置文字' },
}
const productCatalogueLabels = {
  breadcrumbHome: inspirationLabels.breadcrumbHome,
  breadcrumbParent: { fallback: 'SAKURA 廚電', label: 'SAKURA 廚電連結文字' },
  breadcrumbList: { fallback: '廚房商品型錄', label: '型錄頁目前位置文字' },
}

const newsLabels = {
  breadcrumbHome: inspirationLabels.breadcrumbHome,
  breadcrumbList: { fallback: '優惠消息', label: '優惠消息目前位置文字' },
}
const activityLabels = {
  breadcrumbHome: inspirationLabels.breadcrumbHome,
  breadcrumbList: { fallback: '優惠活動', label: '優惠活動目前位置文字' },
}
const videoLabels = {
  breadcrumbHome: inspirationLabels.breadcrumbHome,
  breadcrumbList: { fallback: '媒體影音', label: '媒體影音目前位置文字' },
}
const privacyLabels={breadcrumbHome:inspirationLabels.breadcrumbHome,breadcrumbList:{fallback:'隱私權政策',label:'隱私權政策目前位置文字'}}

const latestNewsLabels = {
  breadcrumbHome: inspirationLabels.breadcrumbHome,
  breadcrumbParent: { fallback: '優惠消息', label: '上層優惠消息連結文字' },
  breadcrumbList: { fallback: '最新消息', label: '最新消息目前位置文字' },
}
const franchiseDownloadLabels = {
  breadcrumbHome: inspirationLabels.breadcrumbHome,
  breadcrumbParent: { fallback: '我要加盟', label: '我要加盟連結文字' },
  breadcrumbList: { fallback: '加盟資料下載', label: '下載頁目前位置文字' },
}
const builderCatalogueLabels = {
  breadcrumbHome: inspirationLabels.breadcrumbHome,
  breadcrumbParent: { fallback: '建商專區', label: '建商專區連結文字' },
  breadcrumbList: { fallback: '建商專區型錄', label: '型錄頁目前位置文字' },
}

const breadcrumbDefinitions = {
  'view-pages-privacy':privacyLabels,
  'view-pages-design-inspiration-index': inspirationLabels,
  'view-pages-gallery-index': storeLabels,
  'view-pages-gallery-slug-': storeCaseLabels,
  'view-pages-knowledge-index': knowledgeLabels,
  'view-pages-about-introduce': aboutLabels,
  'view-pages-service-process': serviceLabels,
  'view-pages-catalogues-kitchenware-catalog': seriesCatalogueLabels,
  'view-pages-catalogues-catalog': productCatalogueLabels,
  'view-pages-news-index': newsLabels,
  'view-pages-news-activities-index': activityLabels,
  'view-pages-news-video-index': videoLabels,
  'view-pages-news-latest-index': latestNewsLabels,
  'view-pages-franchising-download': franchiseDownloadLabels,
  'view-pages-builders-catalogues': builderCatalogueLabels,
}

// Editor values reflect saved overrides. Public fallback text stays in breadcrumb().
export function effectiveBreadcrumbBody(id, body) {
  const labels = breadcrumbDefinitions[id]
  if (!body || !labels) return body
  const values = Object.fromEntries(Object.keys(labels).map(key => {
    const value = body.copy?.[key]
    return [key, value == null || typeof value === 'string' && !value.trim() ? '' : value]
  }))
  return { ...body, copy: { ...body.copy, ...values } }
}

function breadcrumb(copy, labels) {
  return Object.fromEntries(Object.entries(labels).map(([key, { fallback }]) => [
    key, copy[key]?.trim() || fallback,
  ]))
}

export const inspirationBreadcrumb = (copy = {}) => breadcrumb(copy, inspirationLabels)
export const storeCaseBreadcrumb = (copy = {}) => breadcrumb(copy, storeCaseLabels)
export const storeBreadcrumb = (copy = {}) => breadcrumb(copy, storeLabels)
export const knowledgeBreadcrumb = (copy = {}) => breadcrumb(copy, knowledgeLabels)
export const aboutBreadcrumb = (copy = {}) => breadcrumb(copy, aboutLabels)
export const serviceBreadcrumb = (copy = {}) => breadcrumb(copy, serviceLabels)
export const seriesCatalogueBreadcrumb = (copy = {}) => breadcrumb(copy, seriesCatalogueLabels)
export const productCatalogueBreadcrumb = (copy = {}) => breadcrumb(copy, productCatalogueLabels)
export const newsBreadcrumb = (copy = {}) => breadcrumb(copy, newsLabels)
export const activityBreadcrumb = (copy = {}) => breadcrumb(copy, activityLabels)
export const videoBreadcrumb = (copy = {}) => breadcrumb(copy, videoLabels)
export const latestNewsBreadcrumb = (copy = {}) => breadcrumb(copy, latestNewsLabels)
export const franchiseDownloadBreadcrumb = (copy = {}) => breadcrumb(copy, franchiseDownloadLabels)
export const builderCatalogueBreadcrumb = (copy = {}) => breadcrumb(copy, builderCatalogueLabels)
export const privacyBreadcrumb = (copy = {}) => breadcrumb(copy, privacyLabels)

export function breadcrumbSchema(id, schema) {
  const labels = breadcrumbDefinitions[id]
  if (!labels) return schema
  const copy = schema.fields.copy
  const fields = Object.fromEntries(Object.entries(labels).map(([key, { label, fallback }]) => [
    key, { type: 'string', label, singleLine: true, help: `留空會顯示「${fallback}」。` },
  ]))
  if(id==='view-pages-gallery-slug-')fields.heroTitle={type:'string',label:'主視覺標題',singleLine:true,help:'所有門市案例內頁共用。留空維持目前只有位置導覽的頁首。'}
  return { ...schema, fields: { ...schema.fields, copy: { ...copy, fields: { ...copy.fields, ...fields } } } }
}
