// One scalar per language keeps both new and restored headings independently
// selectable in the existing CMS draft / publication diff.
export const headingKey = (id, lang) => 'c'+id+'_'+lang
export const headingKeyPattern = /^c([1-9]\d{0,8})_(en|zh)$/
export const headingParent = brand => 'PRODUCT_BRANDS.'+brand+'.categoryHeadings'
export const headingPath = (brand, id, lang) => headingParent(brand)+'.'+headingKey(id,lang)
export const categoryPath = (brand, id) => '/products/'+brand+'/category/'+id
export const headingLabel = lang => lang==='en'?'區塊英文主標題':'區塊中文主標題'
export const headingLimit = lang => lang==='en'?90:60

export function headingIssue(lang,value) {
  if(!lang)return '分類或系列識別碼無效，請重新載入商品分類。'
  if(typeof value!=='string'||!value.trim())return headingLabel(lang)+'不可空白，若要恢復預設值請選擇「沿用」。'
  if(/[\r\n]/.test(value)||value.length>headingLimit(lang))return headingLabel(lang)+'須為單行，最多 '+headingLimit(lang)+' 字。'
}

export function defaultCategoryTitle(brand,id,title) {
  return brand==='sakura'&&id===6&&title&&!title.endsWith('系列')?title+'系列':title
}

export function categoryHeading(row,brand,id,lang,english,title) {
  if(!id)return lang==='en'?english:title
  const value=row?.categoryHeadings?.[headingKey(id,lang)]
  return value?.trim() || (lang==='en'?english:defaultCategoryTitle(brand,id,title))
}

export function productTrail(pages,path) {
  const names=[]
  const seen=new Set()
  let page=pages?.find(p=>p.path===path)
  while(page&&!seen.has(page.path)){
    seen.add(page.path)
    names.unshift(page.title)
    page=page.parent&&pages.find(p=>p.path===page.parent)
  }
  return names.join(' › ')
}
