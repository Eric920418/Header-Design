// A shortcut points to the existing owner and never creates another editable copy.
export const sharedShortcuts = [
 ['首頁與選單的系列卡片','home','品牌系列'],
 ['案例預約網址','store-cases','頁面共用設定'],
 ['品牌館地址與時間','pavilions','品牌館地址與時間'],
 ['商品頁推薦型錄封面','product-catalogue','型錄管理'],
 ['消息分類與總覽入口','news','頁面共用設定'],
]
const sources = {
 'home:品牌系列':['卡片名稱與圖片也用於網站選單。內頁文案、套系照片和連結由各系列管理。','series','品牌系列內頁','前往品牌系列'],
 'home:品牌承諾':['這裡的影片與封面與「共用」使用同一份設定，服務流程有自己的影片。','visuals','首頁品牌影片'],
 'service:品牌影片':['只變更服務流程的影片與封面，首頁品牌影片維持原設定。','visuals','服務介紹影片'],
 'pavilions:品牌館影片':['播放連結及封面由共用影片設定管理。','visuals','品牌館影片'],
 'product-catalogue:型錄管理':['整體廚房及廚房配備的封面也會顯示在三品牌的推薦卡片。商品頁另有配備型錄名稱和連結，更換 PDF 不會改變卡片連結。','products-shared','商品型錄','前往商品頁型錄設定'],
 'product-catalogue:清潔與保養問答':['問答只顯示在廚房商品型錄頁。請在右側切換分類並展開問題，查看對應圖文。'],
 'store-cases:頁面共用設定':['上方預約網址也供設計靈感使用。按鈕文字只影響門市案例，設計靈感維持「立即預約」。'],
 'inspiration:頁面共用設定':['案例內頁的「立即預約」沿用門市案例上方的預約網址。案例照片和規格各自管理。','store-cases','頁面共用設定','前往門市案例預約設定'],
 'knowledge:文章管理':['文章的標題、網址、表格和內文各自維護。文章上方的返回文字及連結統一設定。','knowledge','頁面共用設定'],
 'builders:品牌館資訊與預約':['館別資料預設沿用品牌館。只需自訂建商專區不同的欄位，新增館別及排序請到品牌館設定。','pavilions','品牌館地址與時間','前往品牌館資料'],
 'pavilions:品牌館地址與時間':['館別資料也供建商專區使用。標題、欄位名稱及預約連結各頁獨立。','builders','品牌館資訊與預約','查看建商專區設定'],
 'franchise:總部支援':['申請按鈕可另設網址。恢復沿用後，會跟著主視覺及加盟邀請的申請連結更新。','franchise','主視覺標題','前往共用申請連結'],
 'builder-series:品牌系列':['共用版型，各品牌的文案、圖片與上架狀態各自儲存。'],
}
export function sourceGuide(id,kind) {
 if(kind==='news-shared')return ['分類標籤及總覽入口由優惠消息統一設定。文章內容及排序各分類獨立。','news','頁面共用設定']
 if(id?.startsWith('products-')){
  if(kind==='catalogue')return ['全部商品、分類、系列與內頁共用型錄。兩張卡片沿用型錄封面，配備型錄在商品頁使用專屬名稱。','product-catalogue','型錄管理','前往型錄封面及 PDF']
  if(id.endsWith(':麵包屑編輯設定'))return ['分類及系列名稱由商品系統帶入，層級會隨瀏覽路徑變化。修改文字不會改變連結。']
  if(id.endsWith(':品牌介紹'))return ['顯示在品牌首頁的分類卡片上方。下方分類卡片的名稱、圖片和商品數由系統帶入。']
  if(id.endsWith(':商品列表'))return ['分類、系列、商品列表和全部商品共用英文標題。中文分類名稱與商品數由系統帶入。']
  if(id.endsWith(':全部商品搜尋'))return ['搜尋欄只在全部商品頁顯示。點選「沒有搜尋結果時的提示」可預覽查無商品的畫面。']
  if(id.endsWith(':相關商品'))return ['顯示在商品介紹與型錄之間。推薦商品由系統依同系列自動帶入。']
  if(id.endsWith(':商品內頁'))return ['商品沒有附件時會顯示提示。修改按鈕文字不會改變型號、售價或規格。']
  if(kind==='products')return ['商品資料由外部系統帶入，請回原系統修改。這裡只能查詢與預覽商品。','products-shared','商品列表','前往廚房產品共用設定']
 }
 return sources[id]
}
