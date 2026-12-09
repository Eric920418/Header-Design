import {articleTableSchema,newArticleTable} from './article-tables.mjs'
export const systemCabinetDocument='view-pages-knowledge-design-systemcabinet'
export const systemCabinetSectionsPath='articleSections'
export const systemCabinetSectionDefinitions=[
 {id:'system-cabinet-importance',group:'系統櫃材質重點',titleKey:'text3',label:'材質重點'},
 {id:'system-cabinet-materials',group:'系統櫃板材比較',titleKey:'text4',label:'板材比較表'},
 {id:'system-cabinet-steps',group:'系統櫃挑選步驟',titleKey:'text8',label:'挑選步驟與推薦連結'},
 {id:'system-cabinet-cases',group:'系統櫃推薦案例',titleKey:'text15',label:'推薦案例'},
 {id:'system-cabinet-closing',group:'系統櫃文章結語',label:'文章結語與型錄連結'},
]
export const systemCabinetSectionDefinition=section=>systemCabinetSectionDefinitions.find(d=>d.id===section?.kind)
export function systemCabinetSections(body={}){
 return Array.isArray(body.articleSections)?body.articleSections:systemCabinetSectionDefinitions.map(({id})=>({id,kind:id}))
}
export function systemCabinetSectionTitle(section,body={}){
 const definition=systemCabinetSectionDefinition(section)
 return definition?(body.copy?.[definition.titleKey]||definition.label):(section.content?.heading||section.content?.table?.caption||(section.content?.table?'內文表格':'新增段落'))
}
export function withSystemCabinetSections(body,sections,original=body){
 const next={...body}
 if(JSON.stringify(sections)===JSON.stringify(systemCabinetSections(original))){
  if(Object.hasOwn(original,'articleSections'))next.articleSections=structuredClone(original.articleSections)
  else delete next.articleSections
 }else next.articleSections=sections
 return next
}
export function effectiveSystemCabinetBody(id,body){return id===systemCabinetDocument&&body?{...body,articleSections:systemCabinetSections(body)}:body}
export function systemCabinetSectionIssue(sections){
 for(const [i,section]of sections.entries()){
  const definition=systemCabinetSectionDefinition(section)
  if(definition&&(section.id!==definition.id||Object.hasOwn(section,'content')))return `[${i+1}]：原有段落的識別碼與內容來源不可更換`
  if(!definition&&(section.kind!=='content'||!section.content||!section.id.trim()))return `[${i+1}]：新增段落需要識別碼與內容`
 }
}
const text=label=>({type:'string',label})
const strings=label=>({type:'array',label,item:text('文字'),template:''})
const image={type:'object',label:'圖片',fields:{src:{...text('圖片'),format:'media'},alt:text('圖片說明（替代文字）')},required:['src','alt']}
export const systemCabinetContentSchema={type:'object',label:'段落',fields:{
 heading:text('段落標題'),table:articleTableSchema,paragraphs:strings('段落文字'),image,
 points:{type:'array',label:'內容重點',item:{type:'object',fields:{title:text('標題'),paragraphs:strings('文字'),url:{...text('連結'),format:'url'},image},required:['title','paragraphs']},template:{title:'',paragraphs:[]}},
},required:[]}
export function systemCabinetSectionsSchema(id,schema){
 if(id!==systemCabinetDocument)return schema
 return {...schema,fields:{...schema.fields,articleSections:{type:'array',label:'文章內文',newItemLabel:'段落',editor:'system-cabinet-sections',
  insertTemplates:[{label:'新增表格',template:{id:'',kind:'content',content:{table:newArticleTable()}}}],
  item:{type:'object',fields:{id:text('識別碼'),kind:{...text('段落來源'),enum:[...systemCabinetSectionDefinitions.map(d=>d.id),'content']},content:systemCabinetContentSchema},required:['id','kind']},
  template:{id:'',kind:'content',content:{heading:'',paragraphs:[],points:[]}},
 }}}
}
