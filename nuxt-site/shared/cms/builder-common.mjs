import {cardFieldLabel} from './card-fields.mjs'
import {headingLabels} from './heading-labels.mjs'
import {builderStrengthsFields} from './builder-strengths.mjs'
import {builderAppointmentHeadingFields} from './builder-appointment.mjs'
import {builderHomeOneField} from './builder-home-one.mjs'
export const builderIndexDocument='view-pages-builders-index'
export const builderSeriesDocument='view-pages-builders-sakura-kitchen'
export const builderCataloguesDocument='view-pages-builders-catalogues'
export const builderSeriesHeadingFields={
 seriesChineseTitle:{label:headingLabels.chineseTitle,fallback:'探索品牌系列',anchor:'builder-series-chinese-title'},
 seriesEnglishTitleFirst:{label:headingLabels.englishTitleFirst,fallback:'Creating the Ideal Kitchen',anchor:'builder-series-english-first'},
 seriesEnglishTitleSecond:{label:headingLabels.englishTitleSecond,fallback:'For Every Family',anchor:'builder-series-english-second'},
}
export const builderSeriesHeading=(copy={})=>Object.fromEntries(Object.entries(builderSeriesHeadingFields).map(([key,f])=>[key,copy[key]??f.fallback]))
export function builderCommonSchema(id,schema){
 if(id!==builderSeriesDocument)return schema
 const copy=schema.fields.copy,fields={...copy.fields}
 for(const[key,f]of Object.entries(builderSeriesHeadingFields))fields[key]={type:'string',label:f.label,singleLine:true}
 return{...schema,fields:{...schema.fields,copy:{...copy,fields}}}
}
export const effectiveBuilderCommonBody=(id,body)=>id===builderCataloguesDocument&&body?.copy?{...body,copy:{...body.copy,previewButtonText:body.copy.previewButtonText??''}}:id===builderSeriesDocument&&body?.copy?{...body,copy:{...body.copy,...builderSeriesHeading(body.copy)}}:body
export const builderCommonFields={[builderIndexDocument]:{},[builderSeriesDocument]:{},[builderCataloguesDocument]:{}}
function add(documentId,block,rows){for(const[path,label,anchor,place]of rows)builderCommonFields[documentId][path]={label:cardFieldLabel(documentId,path)||label,anchor,block,location:block+' → '+place,scope:'僅'+block+'區塊使用'}}
add(builderIndexDocument,'主視覺設定',[
 ['copy.text1',headingLabels.englishLabel,'builders-hero-label','頁首英文標籤'],['copy.text2','區塊中文主標題（第一段）','builders-hero-chinese-first','頁首中文主標題第一行'],['copy.text3','區塊中文主標題（第二段）','builders-hero-chinese-second','頁首中文主標題第二行'],['copy.text5','預約按鈕文字','builders-hero-booking','頁首預約按鈕'],['copy.field6','主圖片','builders-hero-image','頁首廚房大圖'],['copy.field7','圖片說明','builders-hero-image','頁首廚房大圖的替代文字'],
])
add(builderIndexDocument,'智能整合',Object.entries(builderStrengthsFields).map(([key,f],i)=>['copy.'+key,f.label,['builders-strengths-label','builders-strengths-chinese-title','builders-strengths-english-first','builders-strengths-english-second','builders-strengths-introduction'][i],['英文標籤','中文主標題','英文主標題第一行','英文主標題第二行','標題下方的介紹'][i]]))
add(builderIndexDocument,'HOME IN ONE',[
 ['copy.homeOneBanner','HOME IN ONE 橫幅','builders-home-one','三項服務上方的橫幅'],['copy.homeOneBannerAlt',builderHomeOneField('copy.homeOneBannerAlt').label,'builders-home-one','橫幅的替代文字'],['copy.homeOneServicesImage','三項服務合圖','builder-dedicated-services-image','三項服務上方的合圖'],['copy.homeOneServicesAlt',builderHomeOneField('copy.homeOneServicesAlt').label,'builder-dedicated-services-image','合圖的替代文字'],
])
add(builderIndexDocument,'SAKURA iCare',[
 ['copy.field28','iCare 服務說明圖片','builders-icare-image','完整服務說明圖片'],['copy.field29','iCare 圖片說明','builders-icare-image','服務說明圖片的替代文字'],['copy.text24','iCare 區塊辨識名稱','builders-icare','螢幕閱讀器使用的區塊名稱，不是可見主標題'],
])
add(builderIndexDocument,'品牌館資訊與預約',[
 ['copy.text33',headingLabels.englishLabel,'builders-appointment-label','標題左側的英文標籤'],...Object.entries(builderAppointmentHeadingFields).map(([key,f],i)=>['copy.'+key,f.label,['builders-appointment-lead','builders-appointment-chinese-title','builders-appointment-english-first','builders-appointment-english-second'][i],['中文主標題前的小字','中文主標題','英文主標題第一行','英文主標題第二行'][i]]),
 ['copy.text38','資訊區標題','builders-appointment-venue-title','館別照片上方的品牌館資訊標題'],['copy.text39','預約方式文字','builders-appointment-method','品牌館資訊標題下方的預約方式'],['copy.text40','介紹文字','builders-appointment-introduction','館別照片上方的預約說明'],['copy.text41','地址欄位名稱','builders-appointment-address-label','地址左側的欄位名稱'],['copy.text42','營業時間欄位名稱','builders-appointment-hours-label','營業時間左側的欄位名稱'],
])
add(builderSeriesDocument,'品牌主視覺',[
 ['copy.field1','主圖片','builder-sakura-hero-image','背景圖片'],['copy.field2','主圖片說明','builder-sakura-hero-image','背景圖片的替代文字'],['copy.field4','英文品牌標誌','builder-sakura-logo-en','英文品牌標誌'],['copy.field5','英文標誌說明','builder-sakura-logo-en','英文標誌的替代文字'],['copy.field6','中文品牌標誌','builder-sakura-logo-zh','中文品牌標誌'],['copy.field7','中文標誌說明','builder-sakura-logo-zh','中文標誌的替代文字'],['copy.text8','介紹文字','builder-sakura-introduction','標誌下方的介紹'],['copy.text10','按鈕文字（第一行）','builder-sakura-booking','左下方的預約按鈕'],['copy.text11','按鈕文字（第二行）','builder-sakura-booking','左下方的預約按鈕'],
])
add(builderSeriesDocument,'品牌承諾導覽卡片',[
 ['copy.field13','卡片圖片','builder-sakura-commitment','主視覺右下方卡片的照片'],['copy.field14','卡片圖片說明','builder-sakura-commitment','卡片照片的替代文字'],['copy.text15','卡片標題','builder-sakura-commitment','卡片文字區上方的標題'],['copy.text16','卡片說明文字','builder-sakura-commitment','卡片文字區中間的說明'],['copy.text17','導覽連結文字','builder-sakura-commitment','卡片文字區底部帶箭頭的導覽文字'],
])
add(builderSeriesDocument,'品牌優勢',[
 ['copy.text18','區塊中文主標題（第一段）','builder-advantage-chinese-first','中文主標題第一行'],['copy.text19','區塊中文主標題（第二段）','builder-advantage-chinese-second','中文主標題第二行'],['copy.text20','介紹文字（第一段）','builder-advantage-intro-first','標題下方第一段介紹'],['copy.text21','介紹文字（第二段）','builder-advantage-intro-second','標題下方第二段介紹'],['copy.field22','區塊圖片','builder-advantage-image','介紹下方的廚房全景圖片'],['copy.field23','圖片說明','builder-advantage-image','全景圖片的替代文字'],['copy.text25','預約按鈕文字','builder-advantage-booking','全景圖片上的預約按鈕'],
 ['copy.field24','預約按鈕網址','builder-advantage-booking','全景圖片上的預約按鈕'],
])
add(builderSeriesDocument,'品牌系列',[
 ['copy.text26',headingLabels.englishLabel,'builder-series-label','標題上方的英文標籤'],...Object.entries(builderSeriesHeadingFields).map(([key,f])=>['copy.'+key,f.label,f.anchor,f.label]),['copy.text29','介紹文字','builder-series-introduction','標題下方的介紹'],['copy.text31','預約按鈕文字','builder-series-booking','系列圖片下方的預約按鈕'],
 ['copy.field30','預約按鈕網址','builder-series-booking','系列圖片下方的預約按鈕'],
])
add(builderCataloguesDocument,'型錄管理',[
 ['copy.previewButtonText','預覽按鈕文字','builder-catalogue-list','各張型錄封面上的預覽按鈕'],['copy.text3','下載按鈕文字','builder-catalogue-list','各張型錄卡片的下載按鈕'],['copy.noticeFirst','型錄使用說明（第一段）','builder-catalogue-notice-first','型錄清單下方的第一段說明'],['copy.noticeSecond','型錄使用說明（第二段）','builder-catalogue-notice-second','型錄清單下方的第二段說明'],
])
for(const path of ['copy.field24','copy.field30']){
 const field=builderCommonFields[builderSeriesDocument][path]
 field.help='可貼上完整網址或以 / 開頭的站內路徑。留白會連到建商專區的「品牌館資訊與預約」。'
 field.scope='僅此品牌的「'+field.block+'」使用'
}
builderCommonFields[builderSeriesDocument]['copy.text17'].help='顯示在卡片文字區底部，與卡片標題分開設定；整張卡片共用下方的導覽連結位置。'
for(const key of ['copy.field4','copy.field6'])builderCommonFields[builderSeriesDocument][key].previewTone='dark'
builderCommonFields[builderIndexDocument]['copy.field28'].help='此區可見文字包含在圖片中；更換整張圖片才能修改，替代文字不會改變圖片上的字。'
builderCommonFields[builderIndexDocument]['copy.homeOneBanner'].help='橫幅標題與圖示包含在圖片中，請更換圖片修改。'
builderCommonFields[builderIndexDocument]['copy.homeOneServicesImage'].help='合圖中的文字包含在圖片中；下方三項服務的文字由服務說明清單獨立編輯。'
export const builderCommonField=(id,path)=>builderCommonFields[id]?.[path]
const pageDocuments={builders:builderIndexDocument,'builder-series':builderSeriesDocument,'builder-catalogues':builderCataloguesDocument}
export function builderCommonTarget(block,path='',selected,bodies={},collectionFocused=false){
 const page=block?.id?.split(':')[0],id=pageDocuments[page];if(!id)return
 const row=collectionFocused?selected:undefined
 const field=builderCommonField(id,path)
 if(field&&!row){
  if(id===builderCataloguesDocument&&['copy.text3','copy.previewButtonText'].includes(path)){const catalogue=bodies[id]?.catalogues?.[0];return'/builders/catalogues#'+(catalogue?'builder-catalogue-'+(path==='copy.text3'?'download-':'preview-')+encodeURIComponent(catalogue.id):field.anchor)}
  return block.href.split('#')[0]+'#'+field.anchor
 }
 const match=path.match(/^(strengths|services|series|catalogues|brandPavilions)\.(\d+)(?:\.(.*))?$/),collection=match?.[1]||row?.path,index=match?Number(match[2]):row?.index,part=match?.[3]||''
 if(!Number.isInteger(index))return
 if(page==='builders'&&collection==='strengths')return'/builders#builders-strength-'+(index+1)
 if(page==='builders'&&collection==='services')return'/builders#builders-service-'+(index+1)
 if(page==='builders'&&collection==='brandPavilions'){const pavilion=bodies['data-brandPavilions']?.brandPavilions?.[index];if(pavilion)return'/builders#builder-pavilion-panel-'+pavilion.id}
 if(page==='builder-series'&&collection==='series')return'/builders/sakura-kitchen#builder-series-card-'+(index+1)
 if(page==='builder-catalogues'&&collection==='catalogues'){const catalogue=bodies[id]?.catalogues?.[index];if(catalogue)return'/builders/catalogues#builder-catalogue-'+(part==='pdfUrl'?'preview-':'card-')+encodeURIComponent(catalogue.id)}
}
export function builderPavilionForHash(hash,rows){return rows.find(row=>hash==='#builder-pavilion-panel-'+row.id||hash==='#builder-pavilion-tab-'+row.id)?.id}
export function builderCommonGroups(block,fields){
 const groups=block?.kind==='builders-strengths'?[['區塊標題',Object.keys(builderStrengthsFields).filter(k=>k!=='strengthsIntro').map(k=>'copy.'+k)],['區塊介紹',['copy.strengthsIntro']]]:block?.kind==='builders-appointment'?[['區塊標題',['copy.text33',...Object.keys(builderAppointmentHeadingFields).map(k=>'copy.'+k)]],['品牌館資訊與預約說明',['copy.text38','copy.text39','copy.text40','copy.text41','copy.text42']]]:block?.id==='builder-series:品牌系列'?[['區塊標題',['copy.text26',...Object.keys(builderSeriesHeadingFields).map(k=>'copy.'+k)]],['區塊介紹',['copy.text29']],['預約按鈕',['copy.text31','copy.field30']]]:[]
 return groups.map(group=>({title:String(group[0]),help:'',fields:(Array.isArray(group[1])?group[1]:[]).flatMap(path=>fields.filter(f=>f.path===path))}))
}
