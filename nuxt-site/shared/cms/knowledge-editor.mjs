export const knowledgeArticlePath = '/knowledge/design/systemcabinet'
export const knowledgeArticleSections = {
  '系統櫃文章返回按鈕': { title: '文章上方的返回連結', kind: 'article', anchor: 'system-cabinet-return' },
  '系統櫃材質重點': { title: '材質重點', kind: 'article', anchor: 'system-cabinet-importance' },
  '系統櫃板材比較': { title: '板材比較表', kind: 'table', anchor: 'system-cabinet-materials' },
  '系統櫃挑選步驟': { title: '挑選步驟與推薦連結', kind: 'steps', anchor: 'system-cabinet-steps' },
  '系統櫃推薦案例': { title: '推薦案例', kind: 'cards', anchor: 'system-cabinet-cases' },
  '系統櫃文章結語': { title: '文章結語與型錄連結', kind: 'article', anchor: 'system-cabinet-closing' },
}

export function isSystemCabinetDocument(id) {
  return id === 'view-pages-knowledge-design-systemcabinet' || id === 'data-kitchenSystemCabinet'
}

export const knowledgeSharedSections = {
  '文章底部返回按鈕': { title: '文章上方標籤', kind: 'knowledge-article-label', anchor: 'knowledge-return-link' },
  '延伸文章按鈕': { title: '更多廚房知識按鈕', kind: 'article', anchor: 'knowledge-related-heading', fixedAction: '更多廚房知識' },
}

// Use the same enabled article and original metadata as the public article header.
export function knowledgeLabelSample(articles=[],previewPage='') {
 const available=articles.filter(article=>article.enabled&&article.slug!=='systemcabinet')
 const path=previewPage.split(/[?#]/)[0]
 const article=available.find(article=>'/knowledge/design/'+encodeURIComponent(article.slug)===path)||available[0]
 if(!article)return
 return {title:article.summary.title,date:article.summary.displayDate,image:article.detail?.cover?.src||article.summary.cover,alt:article.detail?.cover?.alt||article.summary.title}
}

export function legacyKnowledgeSection(block) {
  if (typeof block !== 'string' || !block.startsWith('knowledge:')) return ''
  const name = block.slice('knowledge:'.length)
  if (name === '系統櫃介紹') return '系統櫃材質重點'
  if (name === '系統櫃材質') return '系統櫃板材比較'
  if (name === '文章結語') return '系統櫃文章結語'
  return Object.hasOwn(knowledgeArticleSections, name) ? name : ''
}

// Mirror the existing system-cabinet article; preview only, never rewrite old rows.
export function knowledgeItemContent(value,bodies={}) {
 const item=value&&typeof value==='object'?value:{}
 const copy=bodies['view-pages-knowledge-design-systemcabinet']?.copy||{}
 const stepSix=typeof item.title==='string'&&item.title.startsWith('STEP6')&&Array.isArray(item.bullets)
 const bullets=stepSix?[
  (copy.text10||'')+(bodies['view-pages-knowledge-design-systemcabinet']?.designStyleLinks||[]).map(s=>s.label).join('、')+(copy.text11||''),
  copy.text12||'',
  (copy.text13||'')+(bodies['view-pages-knowledge-design-systemcabinet']?.kitchenSeriesLinks||[]).join('、')+'。',
 ]:item.bullets||item.highlights||[]
 return {paragraphs:item.paragraphs||(typeof item.introduction==='string'?[item.introduction]:[]),bullets,conclusion:item.conclusion||''}
}

export function knowledgeArticleFocus(selected,path='') {
 if(selected?.documentId!=='knowledge-articles'||!selected.value?.slug||selected.value.slug==='systemcabinet')return
 const prefix='items.'+selected.index+'.'
 if(!path.startsWith(prefix+'detail'))return
 const relative=path.slice(prefix.length)
 const match=/^detail\.sections\.(\d+)(?:\.|$)/.exec(relative)
 const anchor=match?'cms-article-section-'+(Number(match[1])+1):relative.startsWith('detail.video')?'knowledge-detail-video-title':/^detail\.(?:closing|links)/.test(relative)?'knowledge-closing-links':'knowledge-detail-title-'+selected.value.id
 return {relative,sectionIndex:match?Number(match[1]):undefined,href:'/knowledge/design/'+encodeURIComponent(selected.value.slug)+'#'+anchor}
}
