// These states belong to the preview frame only. Never add them to public links.
export const highlightedYears = ['1978','1992','2016','2020']
export const mobileMenuBlock = 'menu:手機選單文字'
export function previewFocus(query, page) {
 return query.cmsPreview==='page:'+page && typeof query.cmsDraft==='string' && query.cmsDraft &&
   typeof query.cmsFocus==='string' ? query.cmsFocus : ''
}
export function previewLocation(href, block, field='', selected, group='', nested='') {
 const focus=(state,anchor)=>{
  const url=new URL(href,'https://preview.invalid')
  url.searchParams.set('cmsFocus',state)
  if(anchor)url.hash=anchor
  return url.pathname+url.search+url.hash
 }
 if(block==='visuals:首頁品牌影片')return '/#brand-promise'
 if(block==='visuals:服務介紹影片')return '/service-process#service-brand-video'
 if(block==='visuals:加盟夥伴影片')return '/franchising/intro#franchise-story-title'
 if(block==='stores:無符合門市提示'||block==='inspiration:頁面共用設定'&&
    (group==='無符合案例提示'||/^copy\.text(9|10|11)$/.test(field)))return focus('empty')
 if(block===mobileMenuBlock)return focus('mobile-menu')
 if(block==='footer:網站地圖與隱私權入口'&&field.startsWith('sitemapGroups'))return '/#footer-sitemap'
 if(!selected||!Number.isSafeInteger(selected.index)||selected.index<0)return href
 const {path,index,value}=selected
 if(block==='pavilions:品牌館地址與時間'&&path==='brandPavilions'&&value?.id)
  return '/about/exhibition#pavilion-tab-'+encodeURIComponent(value.id)
 if(block==='home:設計案例'&&path==='cases')return focus(String(index),'gallery-heading')
 if(block==='about:品牌歷程'&&path==='brandHistory'){
  return focus(String(index),highlightedYears.includes(value?.year)?'about-services-title':'about-history-carousel')
 }
 if(path==='PRODUCT_CARE_CATEGORIES'||path==='brandAdvantageFaqGroups'){
  const care=path==='PRODUCT_CARE_CATEGORIES'
  const prefix=path+'.'+index+'.'+(care?'questions':'items')+'.'
  const q=[nested,field].find(key=>key.startsWith(prefix))
  const number=q?Number(q.slice(prefix.length).split('.')[0]):0
  const question=Number.isSafeInteger(number)&&number>=0?number:0
  return focus(index+'-'+question,care?'product-care-title':'brand-advantage-faq-title')
 }
 return href
}
