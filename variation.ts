export const templates=['Industrial steel','Layered stone','Brick masonry','Sci-fi bunker','Forest turf','Volcanic cobble','Timber']
export const modes=['Subtle Wear','Re-blocked','Warped Organic','Overgrown Drip']
export const stages=['Base','Band shift','Periodic warp','Clusters','Drips','Final']
export const themes=['Custom palette','Overgrown Mossy','Damaged Factory','Clean Industrial','Nuclear-Worn Low-Rust','Frost / Snow','Flooded','Blood']
const ramps=[
 '',
 '081014 273534 475b3e 71884b a0be54 e0f7a1 f0aa41 fff2b1',
 '130b12 49232a 7a4032 ab603a e28d4c ffce8d ff5832 ffe397',
 '0b121f 1b2a40 344964 587592 95b1c0 e3edf0 15c8be aaffee',
 '101817 26342e 44534a 69775c 9caa73 d0d79a b7ed2a f5ff9e',
 '111c38 263f61 45698e 74a1bf b5e4eb f6ffff 44caff bffbff',
 '0a1525 132c48 204b62 307c91 56b8bc a1f8e4 43e5fd e2ffff',
 '130f1c 311624 572134 903141 cc4650 ff9482 ff351c fff398'
].map(r=>r.split(' ').map(s=>'#'+s))
export type TileBuffer={size:number,paletteIndex:Uint8Array,roleMask:Uint8Array,movedFlag:Uint8Array}
export const Role={Void:0,EdgeBevel:1,Seam:2,Interior:3,Emissive:4} as const
export const wrap=(v,n)=>((v%n)+n)%n
const tau=2*Math.PI
function blank(size:number):TileBuffer{
 const make=()=>new Uint8Array(size*size)
 return {size,paletteIndex:make(),roleMask:make(),movedFlag:make()}
}
export function options(p){
 const n=p.size,k=Math.log2(n)-4,m=p.mutation??0
 return {mode:m,pass:p.pass??5,bandHeight:n/4,scale:[1,1,2,4][k],
 shift:p.shift??[1,n/4,n/8,n/8][m],
 warp:p.warp??[[0,1,1,2],[0,1,2,3],[1,1,2,4],[1,1,2,3]][m][k],
 swaps:p.swaps??[2,6,9,12][k],groups:p.groups??[2,3,4,5][m],drips:p.drips??[2,2,3,5][m]}
}
export function baseTile(p,M,random):TileBuffer{
 const n=p.size,t=blank(n),h=n/4,a=p.pattern,s=Math.max(1,n/32)
 const phase=random()*tau
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
 const i=y*n+x,row=Math.floor(y/h),u=(x+(row%2)*h)%(2*h),v=y%h
 const hill=Math.round(s*(Math.sin(tau*x/n+phase)+.5*Math.sin(3*tau*x/n)))
 let r=3,z=2+((row+Math.floor((x+(row%2)*h)/(2*h)))%2)
 if(a===1||a===4||a===5){
 const q=wrap(y+hill,h),l=wrap(x+row*h+Math.floor(q/2),2*h)
 z=q===0?1:q===1?4:q>=h-1?2:3
 if(l<s&&q<h/2)z=0
 if(q===0)r=2
 if(a===4&&q===2&&l<h)z=3
 if(a===5&&l<=s&&q>0){z=0;r=2}
 if(a===4&&!(M&1)&&y<3*s+hill+1){z=y<s?5:y<2*s?4:1;r=1}
 }else{
 if(!v||!u){z=0;r=2}
 else if(v===1||u===1)z=a===2?5:4
 else if(v===h-1||u===2*h-1)z=1
 if(a===0){
 // Recessed service panels with louver banks, end bolts and a split sill.
 if(u>=3*s&&u<=2*h-3*s&&v>=2*s&&v<h-s){
 const rim=v===2*s||u===3*s||u===2*h-3*s
 z=rim?0:v===h-s-1?4:row%2&&u%3===0?0:2
 if(rim||v===h-s-1){r=2}
 }
 if(v===2&&(u===2||u===2*h-2))z=5
 if(v===1&&u>=h-1&&u<=h+1)z=1
 }
 if(a===2&&v>1&&v<h-1&&u>2&&u<h&&row%2===0)z=3
 if(a===3){
 if(u+v<=2*s){z=0;r=2}
 if(u>h&&u<h*1.7&&v>=2&&v<h-1&&u%3===0){z=0;r=2}
 }
 if(a===6&&v===h-2&&u<h)z=2
 if((a===3||a===0)&&p.lamps!==false&&row===1&&u>=3&&u<3+(a===3?h:2*s)&&v>=1&&v<=2*s&&x>=h){
 r=4;z=v===1?1:0
 }
 }
 if(r===3&&p.dither&&z===3&&[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5][x%4+y%4*4]<4)z=2
 let d=Math.min(M&1?n:y,M&2?n:n-1-x,M&4?n:n-1-y,M&8?n:x)
 if(p.layout===47){
 const ds=[n-1-x+y,2*n-2-x-y,x+n-1-y,x+y]
 for(let j=0;j<4;j++)if(!(M&(16<<j)))d=Math.min(d,ds[j])
 }
 if(d<=Math.min(h-1,p.bevel+(a===1?1:0))){
 r=1;z=d===0&&p.outline!=='None'?(p.outline==='Dark'?0:2):y<h||x<h?5:4
 }
 t.paletteIndex[i]=z;t.roleMask[i]=r
 }
 for(let j=0;j<Math.floor(n*p.texture/320);j++){
 const x=Math.floor(random()*n),y=Math.floor(random()*n)
 for(let k=0;k<=s;k++){
 const i=y*n+wrap(x+k,n)
 if(t.roleMask[i]===3&&t.paletteIndex[i]===3)t.paletteIndex[i]=2
 }
 }
 return t
}
export function fromPixels(rgba:Uint8ClampedArray,n:number,tones?:Map<number,number>){
 const pixels=new Uint32Array(rgba.buffer,rgba.byteOffset,n*n)
 const t=blank(n),a=t.paletteIndex,r=t.roleMask
 for(let i=0;i<a.length;i++){
 const [red,g,b,alpha]=rgba.subarray(i*4,i*4+4)
 if(!alpha)continue
 a[i]=tones?.get(pixels[i])??Math.round((red*3+g*6+b)/510)
 r[i]=3
 if(Math.max(red,g,b)>230&&Math.min(red,g,b)<135&&red+g+b>300){r[i]=4;a[i]=Number(red+g+b>470)}
 }
 for(let i=0;i<a.length;i++)if(r[i]===3){
 const x=i%n
 if(!x||x===n-1||i<n||i>=a.length-n||!r[i-1]||!r[i+1]||!r[i-n]||!r[i+n])r[i]=1
 else if([i-1,i+1,i-n,i+n].some(j=>{
 const k=i*4,l=j*4
 return Math.abs(3*(rgba[k]-rgba[l])+6*(rgba[k+1]-rgba[l+1])+rgba[k+2]-rgba[l+2])>=490
 }))r[i]=2
 else if(a[i]<=1&&((a[i-1]<=1&&a[i+1]<=1&&a[i+n]>1)||(a[i-n]<=1&&a[i+n]<=1&&a[i+1]>1)))r[i]=2
 }
 return t
}
export function mutate(base:TileBuffer,o,random){
 const {size:n,roleMask:r}=base
 const t={...base,paletteIndex:base.paletteIndex.slice(),movedFlag:new Uint8Array(n*n)}
 const a=t.paletteIndex,s=o.scale,rand=m=>Math.floor(random()*m)
 const at=(x,y)=>wrap(y,n)*n+wrap(x,n)
 let swapsAccepted=0,swapsBlocked=0,pixelsRelocated=0
 function pull(source){
 const src=a.slice()
 for(let i=0;i<a.length;i++)if(r[i]===3){
 const j=source(i%n,Math.floor(i/n))
 if(r[j]===3&&(!o.protect||Math.abs(src[i]-src[j])<=1)){a[i]=src[j];if(i!==j)pixelsRelocated++}
 }
 }
 if(o.pass>=1){
 const bands=Array.from({length:4},()=>rand(o.shift*2+1)-o.shift)
 pull((x,y)=>at(x+bands[Math.floor(y/o.bandHeight)],y))
 }
 if(o.pass>=2){
 const f=1+rand(3),g=1+rand(3),h=2+rand(4),u=random()*tau,v=random()*tau
 pull((x,y)=>{
 const X=tau*x/n,Y=tau*y/n
 return at(x+Math.round(o.warp*(.65*Math.sin(X*f+Y*g+u)+.35*Math.cos(Y*h+v))),
 y+Math.round(o.warp*(.65*Math.cos(X*g-Y*f+v)+.35*Math.sin(X*h+u))))
 })
 }
 const anchors=[],corners=[]
 for(let i=0;i<a.length;i++)if(r[i]===3&&r[wrap(i-n,n*n)]===2){
 anchors.push(i)
 if(r[at(i%n-1,Math.floor(i/n))]===2)corners.push(i)
 }
 function mark(x,y,z){const i=at(x,y);if(r[i]===3)a[i]=o.protect?Math.max(base.paletteIndex[i]-1,Math.min(base.paletteIndex[i]+1,z)):z}
 if(o.pass>=3&&anchors.length)for(let k=0;k<o.groups;k++){
 const kind=(k+[2,0,0,1][o.mode])%3
 const pool=kind===2&&corners.length?corners:anchors
 const i=pool[rand(pool.length)],y=Math.floor(i/n)
 let x=i%n
 if(kind===0){
 const length=n===16?3:(4+rand(4))*s
 for(let j=0;j<length;j++){if(j%2)x+=rand(2);mark(x,y+j,0);mark(x+1,y+j,4)}
 }else if(kind===1){
 const w=(n===16?3:4)*s,h=(n===16?2:3)*s
 for(let j=0;j<h;j++)for(let q=0;q<w;q++)if(j<h-1||q>0&&q<w-1)mark(x+q,y+j,j===0?4:q===1?3:2)
 }else for(const dx of [0,4*s])for(let j=0;j<2*s;j++)for(let q=0;q<2*s;q++)mark(x+dx+q,y+j,j<s?q<s?5:4:q<s?2:0)
 }
 if(o.pass>=4&&anchors.length)for(let k=0;k<o.drips;k++){
 const i=anchors[rand(anchors.length)],length=(4+rand(5))*s
 let x=i%n
 for(let j=0;j<length;j++){
 if(rand(5)===0)x+=rand(2)?1:-1
 const z=at(x,Math.floor(i/n)+j)
 if(!r[z]||r[z]===4)break
 if(r[z]===3)a[z]=Math.max(o.protect?Math.max(0,base.paletteIndex[z]-1):0,a[z]-Math.floor(j/(2*s)))
 }
 }
 if(o.pass>=5)for(let i=0;i<a.length;i++)if(r[i]===3&&random()<o.swaps/100){
 const j=rand(2)?at(i%n+1,Math.floor(i/n)):wrap(i+n,a.length)
 if(r[j]===3&&Math.abs(a[i]-a[j])<=1&&(!o.protect||Math.abs(a[j]-base.paletteIndex[i])<=1&&Math.abs(a[i]-base.paletteIndex[j])<=1)){const v=a[i];a[i]=a[j];a[j]=v;swapsAccepted++}
 else swapsBlocked++
 }
 for(let i=0;i<a.length;i++)t.movedFlag[i]=Number(a[i]!==base.paletteIndex[i])
 return {...t,pixelsRelocated,swapsAccepted,swapsBlocked}
}
export function palette(k,c){return k?ramps[k]:c.slice(0,8)}

export function renderTile(g,e,x,y,t,ramp,src?,keep=false){
 const n=t.size,out=g.createImageData(n,n),light=e.createImageData(n,n)
 const rgb=ramp.map(hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)))
 for(let i=0;i<n*n;i++){
 const role=t.roleMask[i]
 if(!role)continue
 const k=i*4,index=t.paletteIndex[i]+(role===4?6:0)
 if(src&&keep)out.data.set(src.subarray(k,k+4),k)
 else{
 out.data.set(rgb[index],k)
 out.data[k+3]=src?src[k+3]:255
 }
 if(role===4)light.data.set(out.data.subarray(k,k+4),k)
 }
 g.putImageData(out,x,y);e.putImageData(light,x,y)
}
export function recipe(state){
 const p=state.p
 return {...state,version:1,seed:p.seed,size:p.size,template:p.sheet||templates[p.pattern],
 paletteId:themes[p.rules[p.skin]],variationOptions:p.engine?options(p):null}
}

// Split similar-luminance swatches that touch frequently (grass, weave, stone).
// One lookup per sheet avoids different shading on either side of a tile cut.
export function sheetTones(data:Uint8ClampedArray,width:number){
 const pixels=new Uint32Array(data.buffer,data.byteOffset,data.length/4)
 const histogram=new Map<number,number>()
 for(const color of pixels)if(color>>>24){
 histogram.set(color,(histogram.get(color)||0)+1)
 if(histogram.size>512)return null
 }
 const tones=new Map<number,number>(),neighbors=new Map<number,Map<number,number>>()
 for(const c of histogram.keys())neighbors.set(c,new Map())
 for(let i=0;i<pixels.length;i++){
 const a=pixels[i]
 if(!(a>>>24))continue
 for(const j of [i%width?i-1:-1,i-width]){
 const b=pixels[j];if(a===b||!(b>>>24))continue
 const left=neighbors.get(a),right=neighbors.get(b)
 left.set(b,(left.get(b)||0)+1);right.set(a,(right.get(a)||0)+1)
 }}
 const luma=c=>((c&255)*3+((c>>>8)&255)*6+((c>>>16)&255))/510
 const keys=[...histogram.keys()].sort((a,b)=>histogram.get(b)-histogram.get(a))
 for(const c of keys){
 const edges=neighbors.get(c),total=[...edges.values()].reduce((a,b)=>a+b,0)||1
 let best=Infinity
 for(let z=0;z<=5;z++){
 let loss=(z-luma(c))**2
 for(const [d,count] of edges){
 if(!tones.has(d))continue
 const gap=z-tones.get(d),target=luma(c)-luma(d)
 loss+=Math.sqrt(count/total)*(gap===0?3:gap*target<0?1.5:0)
 }
 if(loss<best){tones.set(c,z);best=loss}
 }
 }
 return tones
}
