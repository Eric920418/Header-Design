export function inlinePreviewTarget(href) {
 if(typeof href!=='string'||!href.startsWith('/')||href.startsWith('//')||/[\\\u0000-\u001f]/.test(href))throw Error('預覽位置必須是本站官網頁面。')
 const url=new URL(href,'https://preview.invalid')
 const path=decodeURIComponent(url.pathname)
 if(url.origin!=='https://preview.invalid'||path.startsWith('//')||/^\/(?:admin|api|media)(?:\/|$)/.test(path))throw Error('此位置不能作為官網畫面預覽。')
 return url.pathname+url.search+url.hash
}
export function inlinePreviewUrl(href,pageId,token,slide) {
 const url=new URL(inlinePreviewTarget(href),'https://preview.invalid')
 url.searchParams.set('cmsPreview','page:'+pageId)
 url.searchParams.set('cmsDraft',token)
 url.searchParams.set('cmsInspector','1')
 if(Number.isSafeInteger(slide)&&slide>=0)url.searchParams.set('cmsSlide',String(slide))
 else url.searchParams.delete('cmsSlide')
 return url.pathname+url.search+url.hash
}
