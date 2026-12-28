// A small inline link syntax, rendered with Vue text nodes. No arbitrary HTML.
export function caseLinkAllowed(url){
 if(!url||url.length>2000||/[\s\\<>\u0000-\u001f]/.test(url))return false
 if(/^\/(?!\/)|^#/.test(url))return true
 try{const parsed=new URL(url);return ['https:','http:','mailto:','tel:'].includes(parsed.protocol)&&!parsed.username&&!parsed.password}
 catch{return false}
}
export const casePlainText=text=>caseParts(text||'').map(part=>part.text).join('')
export function caseParts(text){
 const parts=[]
 let offset=0
 for(const m of text.matchAll(/\[([^\]\[\r\n]+)\]\(([^\s()]+)\)/g)){
  if(!caseLinkAllowed(m[2]))continue
  if(m.index>offset)parts.push({text:text.slice(offset,m.index)})
  offset=m.index+m[0].length
  parts.push({text:m[1],url:m[2],start:m.index,end:offset})
 }
 if(offset<text.length)parts.push({text:text.slice(offset)})
 return parts
}
