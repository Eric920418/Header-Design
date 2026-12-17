import {cmsHandler,cmsUser,cmsWrite} from '../../utils/cms'
import {kitchenBrands,saveKitchenBrand} from '../../cms/kitchen-brands.mjs'
export default defineEventHandler(event=>cmsHandler(event,async()=>{
 if(event.method==='GET'){await cmsUser(event);return kitchenBrands(true)}
 if(!['POST','PATCH'].includes(event.method))throw createError({statusCode:405,message:'不支援的操作'})
 const user=await cmsWrite(event)
 return saveKitchenBrand(await readBody(event),user,event.method==='POST')
}))
