export const builderBrandsDocument='data-builders'
export const builderComingSoonImages=['/section-6/builders/team/coming-soon-1.png','/section-6/builders/team/coming-soon-2.png','/section-6/builders/team/coming-soon-3.png']
export const builderProjectCards=[{type:'project',title:'SAKURA KITCHEN',subtitle:'建商整體廚房',image:'/section-6/builders/contact-kitchen.jpg',logo:'/section-6/builders/sakura-kitchen-white.png',href:'/builders/sakura-kitchen'}]
const projectedCards=new WeakMap(),emptyBody={}
export function builderBrandCards(body=emptyBody){
 if(Array.isArray(body.builderBrandCards))return body.builderBrandCards
 const projects=body.builderProjectCards??builderProjectCards,cached=projectedCards.get(body)
 if(cached?.projects===projects)return cached.rows
 const rows=[...projects.map((card,i)=>({...card,id:'project-'+(i+1)})),...builderComingSoonImages.map((image,i)=>({id:'coming-'+(i+1),type:'coming-soon',title:'即將推出品牌 '+(i+1),subtitle:'',image,logo:'',href:''}))]
 projectedCards.set(body,{projects,rows});return rows
}
export const builderBrandAnchor=card=>'builders-brand-'+encodeURIComponent(card.id)
export function effectiveBuilderBrandsBody(id,body){return id===builderBrandsDocument&&body?{...body,builderBrandCards:builderBrandCards(body)}:body}
export function builderBrandsSchema(id,schema){
 if(id!==builderBrandsDocument)return schema
 return{...schema,fields:{...schema.fields,builderProjectCards:{...schema.fields.builderProjectCards,hidden:true},builderBrandCards:{type:'array',min:0,label:'品牌清單',newItemLabel:'品牌',searchLabel:'搜尋品牌名稱',editor:'builder-brands',rowLabel:'title',rowImage:'image',template:{id:'',type:'coming-soon',title:'新增品牌',subtitle:'',image:'',logo:'',href:''},item:{type:'object',fields:{id:{type:'string',identity:true,hidden:true},type:{type:'string',label:'品牌狀態',enum:['project','coming-soon'],optionLabels:['已開放品牌','即將推出']},title:{type:'string',label:'品牌名稱',singleLine:true},subtitle:{type:'string',label:'品牌介紹文字',singleLine:true},image:{type:'string',format:'media',label:'品牌卡片圖片'},logo:{type:'string',format:'media',label:'品牌標誌'},href:{type:'string',format:'url',label:'品牌卡片連結'}},required:['id','type','title','image']}}}}
}

export function updateBuilderBrandCards(body,rows,original=body){
 const next={...body,builderBrandCards:rows}
 if(!Object.hasOwn(original,'builderBrandCards')&&JSON.stringify(rows)===JSON.stringify(builderBrandCards(original)))delete next.builderBrandCards
 return next
}
