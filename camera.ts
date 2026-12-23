// Screen pixels per cell. Native atlas resolution never moves the camera.
export const stops=[4,8,12,16,24,32,48,64,96,128]
export function anchored(pan:number[],point:number[],old:number,next:number){
 return pan.map((v,i)=>Math.round((v+point[i])*next/old-point[i]))
}
export function fit(width:number,height:number,cols:number,rows:number){
 const pitch=stops.filter(s=>s*cols<=width&&s*rows<=height).pop()||4
 return {pitch,origin:[Math.round((cols*pitch-width)/2),Math.round((rows*pitch-height)/2)]}
}
