import {repeatFactor} from './exact.ts'
import init,{process_image} from './snap/spritefusion_pixel_snapper.js'
self.onmessage=async({data})=>{
 try{
  await init()
  const bytes=new Uint8Array(await (await fetch(data.src)).arrayBuffer())
  const bitmap=await createImageBitmap(new Blob([bytes]))
  const {width:w,height:h}=bitmap
  const ctx=new OffscreenCanvas(w,h).getContext('2d')
  ctx.drawImage(bitmap,0,0)
  const factor=repeatFactor(new Uint32Array(ctx.getImageData(0,0,w,h).data.buffer),w,h)
  if(factor>1&&(!data.step||data.step===factor)){
   const out=new OffscreenCanvas(w/factor,h/factor)
   const g=out.getContext('2d')
   g.imageSmoothingEnabled=false
   g.drawImage(bitmap,0,0,out.width,out.height)
   self.postMessage({png:new Uint8Array(await (await out.convertToBlob()).arrayBuffer()),factor})
   return
  }
  const png=process_image(bytes,data.colors,data.step||undefined)
  self.postMessage({png})
 }catch(error){self.postMessage({error:String(error)})}
}
