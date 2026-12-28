import {brandRoots,productClassIds,productRootCategories} from './product-levels.mjs'

// Each product counts once, even when the source lists more than one branch.
export function syncBreakdown(brand,classes,products){
 const names=new Map(classes.map(c=>[c.id,c.name.trim().replace(/^---\s*/, '')]))
 const roots=productRootCategories(brand,classes).map(c=>c.id)
 const rows={}
 for(const p of products){
  const path=[...new Set(productClassIds(p.classPath))].filter(id=>!brandRoots[brand].includes(id))
  const home=roots.find(id=>path.includes(id))
  const group=home??path.find(id=>names.get(id))
  rows[p.id]={
   category:names.get(group)||'未對應分類',
   home:home!==undefined,
   path:path.map(id=>names.get(id)).filter(Boolean).join(' › '),
   price:p.price??null
  }
 }
 return {rows,order:roots.map(id=>names.get(id))}
}

export function syncGroups(items,order){
 const groups=new Map()
 for(const item of items){
  const key=(item.home?'home:':'other:')+item.category
  if(!groups.has(key))groups.set(key,{key,home:item.home,title:item.category,items:[]})
  groups.get(key).items.push(item)
 }
 return [...groups.values()].sort((a,b)=>Number(b.home)-Number(a.home)||
  (a.home?order.indexOf(a.title)-order.indexOf(b.title):b.items.length-a.items.length))
}
