// Frontend category entry points are shared with the editor. A brand may
// reach an item list directly, or through several nested series.
export const brandRoots = { sakura: [83301,83300], svago: [81002], teka: [83312] }
const sakuraDisplayCategories = [6, 7, 162, 8, 48, 83307, 5, 83227, 9]
// The catalogue editor has no brand selector. Link its cross-page example to
// the first storefront category, never the legacy all-products search page.
export const cataloguePreviewPath = '/products/sakura/category/'+sakuraDisplayCategories[0]+'#product-catalogue-heading'
export const productClassIds = path => String(path ?? '').split(',').filter(id => /^\d+$/.test(id.trim())).map(Number)

/** @template {{id:number, parentId:number}} T
 * @param {keyof typeof brandRoots} brand
 * @param {T[]} categories
 * @returns {T[]}
 */
export function productRootCategories(brand, categories) {
  return brand === 'sakura'
    ? sakuraDisplayCategories.flatMap(id => categories.filter(category => category.id === id))
    : categories.filter(category => brandRoots[brand].includes(category.parentId))
}

export function productLevels(brand, classes, products) {
  const counts = new Map()
  const items = products.filter(p => p.enabled !== false).map(p => {
    const ids = productClassIds(p.classPath)
    for (const id of new Set(ids)) counts.set(id, (counts.get(id) || 0) + 1)
    return { id:p.id, leaf:ids.at(-1) }
  })
  const categories = classes.filter(c => counts.has(c.id))
  const seen = new Set(), pages = []
  function visit(category, parent = '') {
    if (seen.has(category.id)) return
    seen.add(category.id)
    const title = category.name.trim().replace(/^---\s*/, '')
    const children = categories.filter(c => c.parentId === category.id)
    const kind = !children.length ? '商品列表' : parent ? '系列' : '分類'
    const path = '/products/'+brand+'/category/'+category.id
    pages.push({label:kind+' · '+title, path, parent, id:category.id, title, hasChildren:!!children.length})
    for (const child of children) visit(child, path)
  }
  for (const category of productRootCategories(brand, categories)) visit(category)
  // Match ProductDetailPage's related row, which requires another item in the leaf.
  const example = items.find(p => counts.get(p.leaf) > 1 && categories.some(c => c.id === p.leaf))
  const detail = example || items[0]
  return {pages, detail:detail ? '/products/'+brand+'/item/'+encodeURIComponent(detail.id) : '', related:!!example}
}

export function productPreviewOptions(brand, area, levels) {
  if (!['hero','breadcrumb','list','catalogue'].includes(area)) return []
  const root = '/products/'+brand
  const options = []
  if (area === 'hero' || area === 'breadcrumb') options.push({label:'品牌首頁', path:root})
  options.push(...(levels?.pages || []))
  if (levels?.detail && ['breadcrumb','catalogue'].includes(area)) options.push({label:'商品內頁', path:levels.detail})
  return options
}

export function productPreviewSteps(pages, selected) {
  const steps = []
  if (!pages.length) return steps
  const trail = []
  let current = pages.find(page => page.path === selected)
  while (current && !trail.includes(current.path)) {
    trail.unshift(current.path)
    current = current.parent && pages.find(page => page.path === current.parent)
  }
  let parent = ''
  for (const path of [...trail, '']) {
    const options = pages.filter(page => (page.parent || '') === parent)
    if (!options.length) break
    steps.push({options, parent, value:path || parent})
    parent = path
  }
  return steps
}
