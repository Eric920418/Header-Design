import {newsCategoryDocument,newsCategoryEntries,newsOverviewEntry} from '~/shared/cms/news-categories.mjs'

export async function useNewsNavigation(){
 const body=await useCmsResource(newsCategoryDocument,{newsCategories:[] as {label:string;to:string}[],newsOverviewEntry:undefined as {label:string;to:string}|undefined})
 return {
  categories:computed(()=>newsCategoryEntries(body) as {id:string;label:string;to:string;index:number}[]),
  overviewEntry:computed(()=>newsOverviewEntry(body) as {label:string;to:string}),
 }
}

export async function useNewsCategories(){
 return (await useNewsNavigation()).categories
}
