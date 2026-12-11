export const imageDescriptionTitle='圖片說明（替代文字）'
export const imageDescriptionHelp='簡短描述圖片內容，供螢幕閱讀器使用；圖片無法載入時也會使用。這裡不會修改圖片上的文字。'
export const videoCoverDescriptionHelp='請簡短描述影片播放前顯示的封面畫面，供螢幕閱讀器使用。'
export function auxiliaryFieldLabel(label=''){
 return label.replace(/（僅供朗讀）/g,'（畫面不顯示）').replace(/朗讀名稱/g,'辨識名稱').replace(/朗讀文字/g,/圖片|合圖|橫幅|圖示|標誌/.test(label)?'說明（替代文字）':'輔助說明').replace(/（輔助閱讀）/g,'（無障礙使用）')
}
const groupName=group=>({'案例篩選列':'案例篩選區','門市篩選列':'門市篩選區','搜尋結果':'搜尋結果筆數'})[group]||group
export function auxiliarySettingsFieldLabel(group,label=''){
 let name=auxiliaryFieldLabel(label).replace(/（畫面不顯示）$/,'')
 if(group==='搜尋結果')return name.replace(/筆數(前|後)的文字/,'筆數$1的輔助文字')
 if(group!==groupName(group))name=name.replace(group+'區域辨識名稱',groupName(group)+'辨識名稱')
 return name.endsWith('名稱')&&!name.endsWith('辨識名稱')?name.replace(/名稱$/,'辨識名稱'):name
}
export function auxiliarySettingsTitle(group,image=false){
 if(image)return imageDescriptionTitle
 return groupName(group)+'無障礙設定（進階）'
}
const imageSubjects={
 '加盟介紹輪播圖':'上下排圖片',
 '加盟資料下載入口':'封面圖片',
 '加盟流程與辦法':'流程圖內容',
 '品牌承諾導覽卡片':'圖片',
 '品牌優勢':'圖片',
 '品牌館照片':'內容',
 'HOME IN ONE':'橫幅與三項服務合圖',
}
export function auxiliarySettingsHelp(group){
 if(group==='主視覺')return '供使用者裝置上的螢幕閱讀器辨識「主視覺」的主圖片、品牌標誌與頁首區域。頁首區域辨識名稱不會顯示在畫面上。圖片或標誌無法載入時，會使用各自的辨識文字。通常保留原文即可。'
 if(group==='SAKURA iCare')return '供使用者裝置上的螢幕閱讀器辨識「SAKURA iCare」的區塊與圖片。區塊辨識名稱不會顯示在畫面上。圖片無法載入時會使用圖片辨識文字，通常保留原文即可。'
 if(Object.hasOwn(imageSubjects,group))return '供使用者裝置上的螢幕閱讀器辨識「'+group+'」的'+imageSubjects[group]+'。圖片無法載入時也會使用這段文字，通常保留原文即可。'
 return group==='搜尋結果'?'供使用者裝置上的螢幕閱讀器宣告篩選後的案例筆數。一般畫面不顯示，通常保留原文即可。':'供使用者裝置上的螢幕閱讀器辨識「'+groupName(group)+'」的'+(group==='板材比較表'?'輔助說明':'隱藏標題或欄位名稱')+'。一般畫面不顯示，通常保留原文即可。'
}
