export const imageDescriptionTitle='圖片說明（替代文字）'
export const imageDescriptionHelp='簡短描述圖片，讓視障使用者透過輔助工具理解內容；圖片無法載入時也會使用。這裡不會修改圖片上的文字。'
export function auxiliaryFieldLabel(label=''){
 return label.replace(/（僅供朗讀）/g,'（畫面不顯示）').replace(/朗讀名稱/g,'辨識名稱').replace(/朗讀文字/g,/圖片|合圖|橫幅|圖示|標誌/.test(label)?'說明（替代文字）':'輔助說明').replace(/（輔助閱讀）/g,'（無障礙使用）')
}
export function auxiliarySettingsTitle(group,image=false){
 if(image)return imageDescriptionTitle
 const name=group==='案例篩選列'?'案例篩選區':group==='搜尋結果'?'搜尋結果筆數':group
 return name+'無障礙設定（進階）'
}
export function auxiliarySettingsHelp(group){
 return group==='搜尋結果'?'供使用者裝置上的螢幕閱讀器宣告篩選後的案例筆數。一般畫面不顯示，通常保留原文即可。':'供使用者裝置上的螢幕閱讀器辨識「'+group+'」的隱藏標題或欄位名稱。一般畫面不顯示，通常保留原文即可。'
}
