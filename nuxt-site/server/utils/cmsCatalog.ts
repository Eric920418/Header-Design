import {casePlainText} from '~/shared/cms/case-links.mjs'
import type {H3Event} from 'h3'
import {getQuery,setResponseHeader} from 'h3'
import {cmsUser} from './cms'
import {readContent} from '../cms/content.mjs'
import type {StoreCaseDetail} from '~/types/content'
import type {DesignCase} from '~/types/designCloud'
import {readDraftPreview} from '../cms/previews.mjs'
async function read(id:string,event?:H3Event){const preview=event?getQuery(event).cmsPreview:undefined,draft=event?getQuery(event).cmsDraft:undefined;if((preview||draft)&&event){const user=await cmsUser(event);setResponseHeader(event,'Cache-Control','private, no-store');setResponseHeader(event,'X-Robots-Tag','noindex, nofollow');if(draft){const body=await readDraftPreview(draft,user.id,id);if(body)return body}}return readContent(id,preview===id)}
export async function cmsCatalog(key:string,event?:H3Event){return await read('catalog-'+key,event) as {items:{id:string;enabled:boolean;featured:boolean;sort:number}[]}}
export async function cmsCases(event?:H3Event){return (await read('custom-cases',event)).items as any[]}
export async function cmsStoreCases(event?:H3Event):Promise<DesignCase[]>{
 const {storeCases}=await read('data-storeCases',event) as {storeCases:StoreCaseDetail[]}
 return storeCases.map(item=>({id:item.slug,caseListedAt:item.caseListedAt,title:item.title,description:casePlainText(item.article?.[0]?.paragraphs[0]),cover:item.images[0]||item.cover,form:item.meta?.form?.trim()||null,style:item.meta?.style?.trim()||null,storeSlug:item.slug}))
}
export function applyCatalog<T extends {id:string|number}>(items:T[],policy:{items:{id:string;enabled:boolean;featured:boolean;sort:number}[]}){
 const settings=new Map(policy.items.map(p=>[String(p.id).toLowerCase(),p]))
 return items.filter(i=>settings.get(String(i.id).toLowerCase())?.enabled!==false).sort((a,b)=>{const x=settings.get(String(a.id).toLowerCase()),y=settings.get(String(b.id).toLowerCase());return Number(y?.featured||false)-Number(x?.featured||false)||(x?.sort??1e9)-(y?.sort??1e9)})
}
