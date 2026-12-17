export const HOME_GALLERY_ID = 'view-components-home-HomeGallery'

export function customCasesSchema(id, schema) {
 if(id!=='custom-cases')return schema
 const items=schema.fields.items
 const article={type:'array',min:0,label:'文章段落',template:{title:'',paragraphs:[],images:[]},item:{type:'object',required:['title','paragraphs','images'],fields:{
  title:{type:'string',label:'段落標題'},
  paragraphs:{type:'array',label:'段落文字',editor:'paragraph-text',min:0,item:{type:'string'},template:''},
  images:{...items.item.fields.images,label:'文章段落圖片',min:0}
 }}}
 return{...schema,fields:{...schema.fields,items:{...items,template:{...items.template,enabled:true,article:[]},item:{...items.item,fields:{...items.item.fields,article,enabled:{type:'boolean',label:'在官網顯示',help:'儲存草稿後，更新官網才會生效。'}}}}}}
}

export function homeGallerySchema(id, schema) {
 if (id !== HOME_GALLERY_ID) return schema
 const cases = schema.fields.cases
 return {...schema,fields:{...schema.fields,cases:{...cases,item:{...cases.item,fields:{
  ...cases.item.fields,title:{type:'string'},route:{type:'string',format:'url'},
 }}}}}
}

export function galleryCaseRoute(item) {
 return item.route || (/^[a-f\d]{8}(-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(item.slug) ? '/design-inspiration/' : '/gallery/') + encodeURIComponent(item.slug)
}

export function galleryCaseLabel(item) { return item.store?.trim() || item.title?.trim() || item.slug }

export function galleryCaseEntry(option) {
 return {slug:option.slug,store:option.store,image:option.image,title:option.title,route:option.route}
}

export const caseSpecNames=['設計風格','設計顏色','系列','型式','尺寸','坪數','預算','檯面']
export function caseSpecs(item){
 const values=item.specs||[]
 return caseSpecNames.map(name=>({name,value:values.find(s=>s.name===name)?.value||(name==='設計風格'?item.style:name==='型式'?item.form:'')}))
}
