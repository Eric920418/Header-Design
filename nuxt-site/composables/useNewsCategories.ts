import {newsCategoryDocument,newsCategoryEntries} from '~/shared/cms/news-categories.mjs'

export async function useNewsCategories(){
 const body=await useCmsResource(newsCategoryDocument,{newsCategories:[] as {label:string;to:string}[]})
 return computed(()=>newsCategoryEntries(body) as {id:string;label:string;to:string;index:number}[])
}
