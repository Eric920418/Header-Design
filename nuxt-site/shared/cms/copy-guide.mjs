import {systemCabinetDocument,systemCabinetSections} from './system-cabinet-sections.mjs'
import {materialTableGrid} from './article-tables.mjs'

// The system-cabinet feature stores its sections in two other CMS documents.
// Materialize those sections as ordinary editable content, never as shared references.
export function copyGuideDetail(summary,bodies){
 const layout=bodies[systemCabinetDocument], data=bodies['data-kitchenSystemCabinet']
 const {copy,designStyleLinks,kitchenSeriesLinks}=layout
 const links=[],sections=[]
 for(const entry of systemCabinetSections(layout)){
  switch(entry.kind){
   case 'content':sections.push(entry.content);break
   case 'system-cabinet-importance':
    sections.push({heading:copy.text3,paragraphs:[summary.excerpt],points:data.systemCabinetImportance})
    break
   case 'system-cabinet-materials':{
    const table=materialTableGrid(data.systemCabinetMaterials)
    table.headers[0]=copy.text6
    sections.push({heading:copy.text4,paragraphs:[],table:{...table,caption:copy.text5}})
    break
   }
   case 'system-cabinet-steps':{
    const points=data.systemCabinetSelectionSteps.map(step=>{
     if(!step.title.startsWith('STEP6'))return {title:step.title,paragraphs:step.bullets}
     for(const {label,to} of designStyleLinks)links.push({label,url:to})
     links.push({label:kitchenSeriesLinks.join('、'),url:copy.field14})
     return {title:step.title,paragraphs:[copy.text10+designStyleLinks.map(s=>s.label).join('、')+copy.text11,copy.text12,copy.text13+kitchenSeriesLinks.join('、')]}
    })
    sections.push({heading:copy.text8,paragraphs:[copy.text9],points})
    break
   }
   case 'system-cabinet-cases':
    sections.push({heading:copy.text15,paragraphs:[],points:data.systemCabinetCaseStudies.map(row=>({
     title:row.title,url:row.url,image:{src:row.image,alt:row.imageAlt},
     paragraphs:[row.introduction,...row.highlights,row.conclusion]
    }))})
    break
   case 'system-cabinet-closing':
    sections.push({paragraphs:[copy.text16+copy.text17+copy.text19+copy.text20]})
    links.push({label:copy.text19,url:copy.field18})
    break
  }
 }
 return JSON.parse(JSON.stringify({cover:{src:summary.cover,alt:summary.title},sections,links}))
}
