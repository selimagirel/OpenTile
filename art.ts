import {sheetTones,baseTile,fromPixels,mutate,options,palette,renderTile} from './variation.ts'
export function rng(s:string){let a=123;for(let c of s)a=Math.imul(a^c.charCodeAt(0),16777619);return ()=>{let t=a+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
export const themes=['Industrial ruin','Moss cavern','Stone crypt','Sci-fi bunker','Forest','Volcanic desert','Timber town'],patterns=['Riveted steel','Layered rock','Brick','Concrete','Organic turf','Cobble','Planks'],palettes=['Dark industrial','Earthy fantasy','Purple horror','Nuclear','16-bit','Ember','Timber','Game Boy'],skins=['Original','Moss','Rust','Clean','Nuclear','Frost','Flood','Blood']
export const ramps=['090d19 121a2b 1d3044 304861 516881 8fa6b2 f28546 ffd583 44dcca','0d161e 142933 21413d 36594c 659361 afd276 d08946 ffe597 70e2bf','100d1b 211832 362949 514069 806391 b797c0 b7385e f08089 93d0cf','101718 1c282a 354448 50605a 839779 c9d79c c6ce42 f9ff9a 89fa83','101634 20345a 335274 477467 65a241 b9de52 e68340 fff387 61d4f6','180e19 321726 522430 803935 bb6841 f2ad60 f74420 ffd550 ff7733','1c1221 372034 613735 895238 b47b4d e8b878 c94536 ffee99 68c496','102f26 32633e 91ae51 d7e488'].map(r=>r.split(' ').map(x=>'#'+x))
export function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;let g=c.getContext('2d')!;g.imageSmoothingEnabled=false;return g}
export function valid(m){return (m&15)|([3,6,12,9].reduce((a,b,i)=>a|((m&b)==b?m&(16<<i):0),0))}
export const masks=Array.from({length:256},(_,i)=>i).filter(i=>valid(i)==i)
export const extra=['Platform','Pillar','Slope ↗','Slope ↘','Ladder','Water','Deep water','Spikes','Acid','Wall'],props=['Pipe','Cable','Vent','Crate','Barrel','Column','Vine','Chain','Rubble','Sign','Lantern','Gear']
export function colors(p,k=p.skin){
 let r=p.hex.map(x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)))
 k=p.rules?.[k]??k;let tint=[0,0x74b94b,0xca6034,0xaadbee,0xbeed47,0xbfeaff,0x329ddd,0xd01d35][k]
 return Array.from({length:9},(_,i)=>{
 let rgb=r[r.length==4?[0,0,1,1,2,3,2,3,3][i]:Math.floor(i*(r.length-1)/8)]
 return '#'+rgb.map((x,j)=>{
 let v=p.hue/120+3+j,a=Math.floor(v),f=v-a
 x=rgb[a%3]*(1-f)+rgb[(a+1)%3]*f
 if(tint)x=x*.68+((tint>>(16-8*j))&255)*.32*(i<3?.35:1)
 return Math.max(0,Math.min(255,Math.round((x-110)*p.contrast/100+110+(1-j)*p.temp))).toString(16).padStart(2,'0')
 }).join('')})
}
export function atlas(p,k=p.skin,img?:HTMLImageElement){
 let source=p.sourceSize||(p.mono?16:p.size)
 let n=p.size,c=colors(p,k),m=masks.slice(0,p.layout),b=m.length,A=b+10,P=A+props.length+3,cols=img?img.width/source:8,base=img?cols*img.height/source:0
 let g=canvas(cols*n,(base/cols+Math.ceil(P/cols))*n),e=canvas(g.canvas.width,g.canvas.height)
 if(img)g.drawImage(img,0,0,cols*n,base/cols*n)
 for(let id=0;id<P;id++){
 let t=id-b,X=(base+id)%cols*n,Y=Math.floor((base+id)/cols)*n,R=rng(p.seed+':'+id)
 function box(x,y,w,h,i){let a=X+Math.floor(x*n/16),d=Y+Math.floor(y*n/16),args:[number,number,number,number]=[a,d,Math.ceil(w*n/16),Math.ceil(h*n/16)]
 g.fillStyle=c[i];g.fillRect(...args);if(i>=7){e.fillStyle=c[i];e.fillRect(...args)}}
 if(p.engine&&t<0)continue
 if(t<4||t==9){
 let M=m[id]??255
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
 if(t==0&&y>=n/4||t==1&&(x<n/4||x>=3*n/4)||t==2&&y<n-x-1||t==3&&y<x)continue
 let u=x%16,v=y%16,l=Math.min(M&1?n:y,M&2?n:n-x-1,M&4?n:n-y-1,M&8?n:x)
 if(p.layout==47)for(let [i,d] of [n-x-1+y,2*n-x-y-2,x+n-y-1,x+y].entries())if(!(M&(16<<i)))l=Math.min(l,d+2)
 let a=p.pattern,w=[16,12,16,16,8,8,16][a],h=[16,5,8,16,6,8,4][a],U=(x+Math.floor(y/h)%2*(a?4:0))%w,V=y%h
 let shade=U==0||V==h-1?1:V==0||U==1?4:V>h-3?2:3
 if(!a){if(u>=4&&u<=12&&v>=5&&v<=11)shade=v==11?4:v==5?1:2
 if((u==2||u==13)&&(v==2||v==13))shade=5
 if(id%3==0&&v>6&&v<10&&u>=5&&u<12)shade=u%2?1:3;if(!(M&1)&&y==9&&x>=5&&x<11){shade=7;e.fillStyle=c[7];e.fillRect(X+x,Y+y,1,1)}}
 if(a==3&&u==Math.floor(v/3)+4)shade=1
 if(a==4)shade=y<3+(x*7%4)&&!(M&1)?5:2
 if(!a&&t<0){
 if(M==255){shade=U==0||V==0?0:U==1||V==1?2:1;if((x+y)%19==0&&u<8)shade=2}
 if(!(M&1)&&y<Math.max(6,n/5)){
 shade=y==0?5:y==1?4:y<5?((x+y>>2)%2?6:1):0
 if(y<2&&k==1)shade=8
 }
 if(!(M&2)&&x>=n-3||!(M&8)&&x<3)shade=x==1||x==n-2?4:0
 if(!(M&4)&&y>=n-3)shade=0
 }
 if(p.dither&&[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5][x%4+y%4*4]<5&&shade==3)shade=2
 if(!a&&!(M&1)&&y<6){}else if(l==0&&p.outline!='None')shade=p.outline=='Dark'?0:6
 else if(l<=p.bevel)shade=y<=p.bevel?5:4
 else if(!(M&1)&&y==p.bevel+1)shade=(x>>2)%2?6:1
 g.fillStyle=c[shade];g.fillRect(X+x,Y+y,1,1)}
 if(t<0||t==9)for(let j=0;j<n*n*p.texture/1700;j++)box(Math.floor(R()*14)+1,Math.floor(R()*14)+1,1+Math.floor(R()*2),.5,R()<.5?2:4)
 }else if(t==4){for(let x of [2,12])box(x,0,2,16,4);for(let i=1;i<16;i+=4)box(3,i,10,1,5)}
 else if(t==7){for(let i=0;i<16;i++)box(i,15-(i%4)*3,1,1+i%4*3,i%4==3?7:6)}
 else if(t<9){box(0,0,16,16,t==8?6:2);if(t!=6)box(0,0,16,2,t==8?7:8)}
 else{
 let j=t-10
 if(j==0||j==5){for(let [x,w,i] of [[3,10,0],[4,8,3],[5,2,5],[10,2,2]])box(x,0,w,16,i);box(2,1,12,3,4);box(2,4,12,1,0)}
 if(j==1||j==6||j==7)for(let i=0;i<16;i++){let x=7+Math.round(Math.sin(i*.6)*2);if(j==1)box(i,3+Math.floor(6*Math.sin(i/16*Math.PI)),1,1,1);else box(x,i,j==6&&i%3==0?5:2,1,j==6?4:i%3?3:5)}
 if([2,3,4,9,10].includes(j)){let a=j==10?4:j==4?3:1,b=j==9?8:14;box(7,0,2,16,2);box(a,1,16-a*2,b,0);box(a+1,2,14-a*2,b-2,4);box(a+2,3,12-a*2,b-4,j==10?7:2)
 for(let i=3;i<b-1;i++)if(j==3){box(i,i,1,1,6);box(15-i,i,1,1,5)}else if(j==2&&i%2||j==4&&i%6==0)box(a,i,16-a*2,1,1)
 if(j==9)box(4,4,8,2,7)}
 if(j==8)for(let z=0;z<10;z++)box(R()*12,12+R()*2,3,2,2+z%3)
 if(j>=11)for(let x=0;x<16;x++)for(let y=0;y<16;y++){let r=Math.hypot(x-7.5,y-7.5);if(r<6+1.5*Math.cos(8*Math.atan2(y-7.5,x-7.5)+j*1.57)&&r>2)box(x,y,1,1,r<4?6:y<7?5:3)}
 }}
 const buffers=[]
 if(p.engine){
 const opts=options(p),ramp=palette(opts.pass===5?k:0,colors(p,0))
 const tones=base?sheetTones(g.getImageData(0,0,cols*n,base/cols*n).data,cols*n):null
 for(let i=0;i<base+b;i++){
 const x=i%cols*n,y=Math.floor(i/cols)*n
 const src=i<base?g.getImageData(x,y,n,n).data:null
 const original=src?fromPixels(src,n,tones):baseTile(p,m[i-base],rng(p.seed+'base'))
 if(src&&p.mono)for(let j=0;j<n*n;j++)if(original.roleMask[j]===3)original.roleMask[j]=2
 const tile=mutate(original,src?{...opts,pass:k?opts.pass:0,protect:true}:opts,rng(p.seed+'variation'+(src?i:'terrain')))
 buffers.push(tile)
 renderTile(g,e,x,y,tile,ramp,src,!opts.pass||!k)
 }
 return {g,e,cols,base,b,A,count:base+P,buffers}
 }
 let W=g.canvas.width,H=g.canvas.height,D=g.getImageData(0,0,W,H),d=D.data,em=e.getImageData(0,0,W,H),R=rng(p.seed+'skin'+k)
 for(let i=0;i<d.length;i+=4)if(d[i+3]){
 let x=i/4%W,y=Math.floor(i/4/W),q=x%n,z=y%n
 if(k){let h=((x>>2)*31+(y>>1)*17+Math.floor(x*x/17))%23
 if(k==1&&z<3+(x>>2)%4||k==7&&z<2+(x%11==0?5:0)||h<3||k==2&&q==(z>>1)+4||k==5&&z<3||k==3&&R()<.04||img&&y<base/cols*n){
 let v=c[k==1&&z<6?5:k==7&&z<6?6:h<3?4:Math.min(8,Math.floor((d[i]+d[i+1]+d[i+2])/86))]
 for(let j=0;j<3;j++)d[i+j]=parseInt(v.slice(1+2*j,3+2*j),16)
 }}
 if(img&&y<base/cols*n&&Math.max(d[i],d[i+1],d[i+2])>226)em.data.set(d.subarray(i,i+4),i)
 }
 g.putImageData(D,0,0);e.putImageData(em,0,0)
 return {g,e,cols,base,b,A,count:base+P,buffers}
}
