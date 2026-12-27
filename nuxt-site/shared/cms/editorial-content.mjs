const hasText = value => typeof value === 'string' && value.trim().length > 0
const hasImage = value => hasText(typeof value === 'string' ? value : value?.src)

export function visibleLines(lines) {
  return (lines ?? []).filter(hasText)
}

// Keep empty cells inside a real table so columns stay aligned.
export function visibleSection(block) {
  if (!block) return
  const title = hasText(block.title) ? block.title : undefined
  const heading = hasText(block.heading) ? block.heading : undefined
  const paragraphs = visibleLines(block.paragraphs)
  const bullets = visibleLines(block.bullets)
  const images = (block.images ?? []).filter(hasImage)
  const image = hasImage(block.image) ? block.image : undefined
  const links = (block.links ?? []).filter(link => hasText(link?.url) && hasText(link.label))
  const points = (block.points ?? []).map(point => ({
    ...point, paragraphs: visibleLines(point.paragraphs),
  })).filter(point => hasText(point.title) || point.paragraphs.length || hasImage(point.image))
  const table = block.table?.headers?.some(hasText) || block.table?.rows?.some(row => row.some(hasText))
    ? block.table : undefined
  if (title || heading || paragraphs.length || bullets.length || image || images.length || links.length || points.length || table) {
    return { ...block, title, heading, paragraphs, bullets, image, images, links, points, table }
  }
}

// Preview anchors and special layouts use the original CMS index.
export function visibleSections(blocks) {
  return (blocks ?? []).flatMap((block, index) => {
    const section = visibleSection(block)
    return section ? [{ section, index }] : []
  })
}

export function hasListMarker(text) {
  return /^\s*(?:✅|✔|✓|•|●|【|[-*]\s|\d+[.)、]\s)/u.test(text)
}

export function relatedNewsArticles(articles, current) {
  return articles.filter(entry => entry.category === current.category && entry.id !== current.id &&
    entry.legacyPath !== current.legacyPath)
}
