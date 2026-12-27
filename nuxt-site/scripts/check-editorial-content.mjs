import assert from 'node:assert/strict'
import { hasListMarker, relatedNewsArticles, visibleLines, visibleSections } from '../shared/cms/editorial-content.mjs'
import { knowledgeRelatedArticles } from '../shared/cms/knowledge-related.mjs'

const blank = {
  title: '　', heading: '  ', paragraphs: ['\r\n', ' '], images: ['', { src: ' ' }], image: { src: '' },
  points: [{ title: '', paragraphs: [''] }], bullets: [' '], links: [{ label: '空網址', url: '' }],
  table: { headers: [' '], rows: [['']] },
}
const table = { headers: ['材質', ''], rows: [['', '琺瑯']] }
const blocks = [
  blank, { heading: '小標題' }, { images: [' ', '/photo.webp'] }, { title: '段落' }, blank,
  { links: [{ label: '看案例', url: '/gallery' }] }, { table }, { image: { src: '/guide.jpg' } },
  { images: [{ src: '' }, { src: '/news.jpg' }] }, { points: [{ paragraphs: [' ', '重點'] }] },
  { bullets: ['✅文字', ''] }, { paragraphs: ['一\r\n二', ''] }, blank,
]
const before = structuredClone(blocks)
const visible = visibleSections(blocks)
assert.deepEqual(visible.map(item => item.index), [1,2,3,5,6,7,8,9,10,11])
assert.deepEqual(visible[1].section.images, ['/photo.webp'])
assert.deepEqual(visible[4].section.table, table)
assert.deepEqual(visible[6].section.images, [{ src: '/news.jpg' }])
assert.deepEqual(visible[7].section.points[0].paragraphs, ['重點'])
assert.deepEqual(visible[8].section.bullets, ['✅文字'])
assert.deepEqual(visible[9].section.paragraphs, ['一\r\n二'])
assert.deepEqual(blocks, before)
assert.deepEqual(visibleSections(), [])
assert.deepEqual(visibleLines(['', '一', '一']), ['一', '一'])
assert([' ✅文字', '【標題】', '1. 第一步', '•項目'].every(hasListMarker))
assert(!hasListMarker('10L 熱水器'))

const current = { category: 'video', id: 'a', legacyPath: '/news/video/a' }
const b = { ...current, id: 'b', legacyPath: '/news/video/b' }
const c = { ...current, id: 'c', legacyPath: '/news/video/c' }
assert.deepEqual(relatedNewsArticles([current], current), [])
assert.deepEqual(relatedNewsArticles([b, current, { ...b, category: 'latest' }, { ...current, id: 'alias' }, c], current), [b, c])
assert.deepEqual(knowledgeRelatedArticles([b, current, c, { id: 'd' }], 'a').map(item => item.id), ['b', 'c'])
console.log('PASS editorial content, preview anchors, multiline text, list markers and recommendations')
