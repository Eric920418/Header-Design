export const articleTableLimits={columns:20,rows:100}
const text=label=>({type:'string',label})
export const articleTableSchema={type:'object',label:'內文表格',editor:'article-table',optional:true,fields:{
 caption:text('表格說明'),headers:{type:'array',label:'欄標題',min:1,item:text('欄標題')},
 rows:{type:'array',label:'表格列',min:1,item:{type:'array',min:1,item:text('儲存格')}},
},required:['headers','rows']}
export function newArticleTable(){return{headers:['欄位 1','欄位 2','欄位 3'],rows:[['','',''],['','','']]}}
export function articleTableIssue(table,legacy=false){
 const headers=legacy?table?.columns:table?.headers,rows=table?.rows
 if(!Array.isArray(headers)||headers.length<1||headers.length>articleTableLimits.columns)return`欄數須介於 1–${articleTableLimits.columns}`
 if(!Array.isArray(rows)||rows.length<1||rows.length>articleTableLimits.rows)return`列數須介於 1–${articleTableLimits.rows}`
 for(const [index,row]of rows.entries())if(!Array.isArray(legacy?row?.values:row)||(legacy?row.values:row).length!==headers.length)return`第 ${index+1} 列的儲存格數須與欄數一致（${headers.length} 欄）`
}
// All operations return new arrays; changing columns always changes every row together.
export function editArticleTable(table,action,index=0,value='',column=0,columnLimit=articleTableLimits.columns){
 const next={...table,headers:[...table.headers],rows:table.rows.map(row=>[...row])}
 if(action==='header'&&index>=0&&index<next.headers.length)next.headers[index]=value
 else if(action==='cell'&&next.rows[index]&&column>=0&&column<next.headers.length)next.rows[index][column]=value
 else if(action==='add-column'&&next.headers.length<columnLimit){next.headers.push('');next.rows.forEach(row=>row.push(''))}
 else if(action==='remove-column'&&next.headers.length>1&&index>=0&&index<next.headers.length){next.headers.splice(index,1);next.rows.forEach(row=>row.splice(index,1))}
 else if(action==='add-row'&&next.rows.length<articleTableLimits.rows)next.rows.push(next.headers.map(()=>''))
 else if(action==='remove-row'&&next.rows.length>1&&index>=0&&index<next.rows.length)next.rows.splice(index,1)
 return next
}
export function materialTableGrid(table){return{headers:['項目',...table.columns],rows:table.rows.map(row=>[row.label,...row.values])}}
export function editMaterialTable(table,action,index=0,value='',column=0){
 if(action==='remove-column'&&(index===0||table.columns.length<=1))return table
 const next=editArticleTable(materialTableGrid(table),action,index,value,column,articleTableLimits.columns+1)
 return{...table,columns:next.headers.slice(1),rows:next.rows.map(row=>({label:row[0],values:row.slice(1)}))}
}
export function articleTablesSchema(id,schema){
 if(id==='data-kitchenSystemCabinet'&&schema.fields?.systemCabinetMaterials){const field=schema.fields.systemCabinetMaterials;return{...schema,fields:{...schema.fields,systemCabinetMaterials:{...field,editor:'material-table'}}}}
 if(!['knowledge-articles','news-articles'].includes(id))return schema
 const section=schema.fields?.items?.item?.fields?.detail?.fields?.sections
 if(!section)return schema
 return{...schema,fields:{...schema.fields,items:{...schema.fields.items,item:{...schema.fields.items.item,fields:{...schema.fields.items.item.fields,detail:{...schema.fields.items.item.fields.detail,fields:{...schema.fields.items.item.fields.detail.fields,sections:{...section,editor:'article-sections',insertTemplates:[{label:'新增表格',template:{table:newArticleTable()}}],item:{...section.item,fields:{...section.item.fields,table:articleTableSchema}}}}}}}}}}
}
