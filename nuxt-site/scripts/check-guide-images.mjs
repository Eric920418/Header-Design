import { visibleSections } from '../shared/cms/editorial-content.mjs'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createSSRApp} from 'vue'
import {renderToString} from 'vue/server-renderer'
import {updateArticleField} from '../shared/cms/workbench.mjs'
import {knowledgeLabelSample} from '../shared/cms/knowledge-editor.mjs'
import {publicContent} from '../shared/cms/public-content.mjs'
import seed from '../shared/cms/seed.json' with {type:'json'}

const source=await readFile(new URL('../pages/knowledge/design/[slug].vue',import.meta.url),'utf8')
const cabinet=await readFile(new URL('../pages/knowledge/design/systemcabinet.vue',import.meta.url),'utf8')
for(const page of [source,cabinet]){
 assert(page.includes('<style scoped src="~/assets/css/knowledge-article.css">'))
 assert(page.includes('data-hero-photo="songzhu"'))
 assert.match(page,/<InternalKnowledgeRelatedCarousel\b[^>]*\svariant="home07"/)
}
const template=source.match(/<article class="knowledge-detail"[\s\S]*?<\/article>/)[0]
const original=seed.find(d=>d.id==='knowledge-articles').data.items.find(i=>i.slug==='kitchen-outlet-planning')
const article=structuredClone(original)
article.detail.cover.src=''
const updated=updateArticleField(article,'summary.cover','/new.jpg','knowledge-articles')
assert.equal(updated.detail.cover.src,'')
assert.equal(knowledgeLabelSample([updated]).image,'')
const first=updateArticleField({...article,summary:{...article.summary,cover:''}},'summary.cover','/first.jpg','knowledge-articles')
assert.equal(first.detail.cover.src,'/first.jpg')

async function render(image,closing='',links=[]){
 const detail=publicContent('data-kitchenGuideDetails',{items:[article]}).KITCHEN_GUIDE_DETAILS[0]
 detail.cover=image
 detail.closing=closing
 detail.links=links
 detail.sections=[{heading:'廚房插座設計案例介紹',paragraphs:['段落內容'],image,points:[{title:'重點',paragraphs:['文字內容'],image}]}]
 delete detail.video
 const app=createSSRApp({template,data:()=>({article:article.summary,detail,sections:visibleSections(detail.sections),cmsCopy:{copy:{}},isKitchenOutletArticle:true})})
 app.directive('reveal',{})
 app.component('InternalHeadingText',{props:['text'],template:'<span>{{text}}</span>'})
 app.component('NuxtLink',{template:'<a><slot /></a>'})
 app.component('InternalGuideImage',{props:['src','alt'],template:'<img :src="src" :alt="alt">'})
 app.component('InternalArticleTable',{render:()=>null})
 app.component('InternalKnowledgeVideoPlayer',{render:()=>null})
 return renderToString(app)
}
for(const image of [undefined,null,{}, {src:null},{src:''},{src:'   '}]){
 const html=await render(image)
 assert(!html.includes('knowledge-closing-links'))
 assert(!html.includes('<figure')&&!html.includes('<img'))
 assert(html.includes('段落內容')&&html.includes('文字內容'))
}
assert((await render(null,'文章結語')).includes('文章結語'))
assert((await render(null,'',[{label:'文末連結',url:'/knowledge'}])).includes('文末連結'))
const illustrated=await render({src:'/illustration.jpg',alt:'原替代文字'})
assert.equal(illustrated.match(/<img src="\/illustration.jpg" alt="原替代文字"/g)?.length,3)
console.log('PASS guide cover, section and point images, no empty containers, text and alt retained')
