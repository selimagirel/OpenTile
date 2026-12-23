import {rng,ramps,masks,valid} from './art.ts'
export const layers=['Background','Far wall','Terrain','Props','Lights','Collision','Entities','Locks'],entities=['Start','Exit','Checkpoint','Chest','Enemy','NPC','Door'],modes=['Platformer','BSP dungeon','Cellular caves','Random walk','Town grid']
export const defaults={seed:'Foundry 07',size:32,layout:47,theme:0,pattern:0,hex:ramps[0],skin:0,hue:0,temp:0,contrast:100,dither:false,texture:32,bevel:1,outline:'Dark',w:44,h:19,mode:0,rooms:8,jump:3,gap:2,clearance:4,double:false,vertical:2,pits:50,danger:38,scatter:18,branches:45,ladder:true,oneway:true,min:4,max:9,width:2,loops:20,prune:true,zone:0,shadow:2,diagonal:true,roll:0}
export function mask(a,i,w){
 let m=0;[-w,1,w,-1,1-w,w+1,w-1,-w-1].forEach((d,j)=>{if(a[i+d]==-1&&Math.abs(i%w-(i+d)%w)<=1)m|=1<<j});return valid(m)
}
export function solve(p,L){
 let {w,h}=p,C=L[5],s=L[6].indexOf(1),end=L[6].indexOf(2),seen=new Set([s])
 if(s<0||end<0||C[s]||C[end])return false
 for(let i of seen){
 if(i===end)return true
 if(p.mode){for(let d of [1,-1,w,-w])if(C[i+d]===0&&Math.abs((i+d)%w-i%w)<=1)seen.add(i+d);continue}
 for(let dx=-p.gap-1;dx<=p.gap+1;dx++)for(let dy=-p.jump*(p.double?2:1);dy<=p.jump*(p.double?2:1);dy++){
 let j=i+dx+dy*w
 if(i%w+dx<0||i%w+dx>=w||C[j]!==0||!C[j+w]||C[j+w]==2||seen.has(j))continue
 let ok=true
 for(let x=Math.min(0,dx);x<=Math.max(0,dx);x++)for(let y=Math.min(0,dy)-p.clearance+1;y<=Math.min(0,dy);y++)if(C[i+x+y*w]!==0&&C[i+x+y*w]!==3)ok=false
 if(ok)seen.add(j)
 }}
 return false
}
export function generate(p,old?){
 let {w,h}=p,R=rng(p.seed),rnd=n=>Math.floor(R()*n),L=layers.map(()=>Array(w*h).fill(0)),[,bg,a,b,l,c,e]=L
 const put=(i,t=-1,v=1)=>{a[i]=t;c[i]=v}
 if(!p.mode){
 let x=0,y=Math.floor(h*.68),first=y,last=y
 while(x<w){
 let width=Math.min(w-x,Math.max(4,Math.floor(w/p.rooms)+rnd(4)-1))
 if(w-x-width<=p.gap+2)width=w-x
 for(let j=x;j<x+width;j++)for(let z=y;z<h;z++)put(j+z*w)
 if(x&&x+width<w&&R()<p.branches/100){
 let z=y-Math.max(p.clearance,p.jump*(p.double?2:1))-2-Math.min(p.vertical,p.jump*(p.double?2:1))
 if(z>=2){for(let j=x;j<x+3;j++)put(j+z*w,p.oneway?1:-1,p.oneway?3:1)
 if(p.ladder)for(let v=z+1;v<y;v++)a[x+v*w]=5}}
 if(x&&x+width<w&&x<=w/2&&x+width+p.gap>w/2)e[x+1+(y-1)*w]=3
 x+=width;last=y
 if(x>=w)break
 let gap=R()*100<p.pits?1+rnd(p.gap):0
 for(let j=x;j<x+gap;j++)if(R()*100<p.danger)put(j+(h-1)*w,R()<.5?8:9,2)
 x+=gap
 let v=Math.min(p.vertical,p.jump*(p.double?2:1))
 y=Math.max(p.clearance+1,Math.min(h-3,y+rnd(v*2+1)-v))
 }
 e[1+(first-1)*w]=1;e[w-2+(last-1)*w]=2
 }else{
 a.fill(-1);c.fill(1)
 const carve=(x,y)=>{if(x>0&&x<w-1&&y>0&&y<h-1)put(y*w+x,0,0)}
 let points:number[][]=[]
 const rect=(x,y,W,H)=>{for(let u=x;u<x+W;u++)for(let v=y;v<y+H;v++)carve(u,v)}
 function link([x,y]:number[],[u,v]:number[]){while(x!=u){rect(x,y,p.width,p.width);x+=Math.sign(u-x)}while(y!=v){rect(x,y,p.width,p.width);y+=Math.sign(v-y)}carve(x,y)}
 if(p.mode==1){
 function split(x,y,W,H,n){
 let m=p.min+2
 if(n>1&&Math.max(W,H)>=2*m){let side=W>H,len=side?W:H,f=m+rnd(len-2*m+1)
 split(x,y,side?f:W,side?H:f,Math.floor(n/2));split(x+(side?f:0),y+(side?0:f),side?W-f:W,side?H:H-f,Math.ceil(n/2));return}
 let rw=Math.min(W-2,p.min+rnd(Math.max(1,p.max-p.min+1))),rh=Math.min(H-2,p.min+rnd(Math.max(1,p.max-p.min+1)))
 rect(x+1,y+1,rw,rh);points.push([x+1+(rw>>1),y+1+(rh>>1)])}
 split(0,0,w,h,p.rooms)
 }else if(p.mode==2){
 for(let i=0;i<w*h;i++)if(R()<.54)carve(i%w,Math.floor(i/w))
 for(let n=0;n<4;n++){let prev=c.slice();for(let i=w+1;i<w*(h-1);i++)if(i%w&&i%w<w-1){
 let walls=[1,-1,w,-w,w+1,w-1,1-w,-1-w].filter(d=>prev[i+d]).length
 if(walls>=5)put(i);else put(i,0,0)}}
 }else if(p.mode==3){
 let x=w>>1,y=h>>1;for(let i=0;i<w*h;i++){rect(x,y,p.width,p.width);x=Math.max(1,Math.min(w-2,x+rnd(3)-1));y=Math.max(1,Math.min(h-2,y+rnd(3)-1))}
 }else for(let x=2;x<w-2;x+=p.min+3)for(let y=2;y<h-2;y+=p.min+3){rect(x,y,p.min,p.min);points.push([x,y])}
 points.forEach((pt,i)=>{if(i)link(points[i-1],pt);if(i>1&&rnd(100)<p.loops)link(points[rnd(i)],pt)})
 if(p.prune)for(let i=0;i<c.length;i++)if(!c[i]&&[1,-1,w,-w].filter(d=>!c[i+d]).length==1)put(i)
 carve(2,2);carve(w-3,h-3)
 let seen=new Set<number>(),last=[2,2]
 for(let i=0;i<c.length;i++)if(!c[i]&&!seen.has(i)){
 let pt=[i%w,Math.floor(i/w)];link(last,pt);last=pt
 let q=new Set([i]);for(let j of q){seen.add(j);for(let d of [1,-1,w,-w])if(!c[j+d]&&!seen.has(j+d))q.add(j+d)}
 }
 let free=c.flatMap((v,i)=>v?[]:[i]);for(let j=0;j<p.rooms;j++)e[free[rnd(free.length)]]=4+j%4
 e[2*w+2]=1;e[w*(h-2)-3]=2
 }
 if(!p.mode&&!solve(p,L)&&p.branches>0)return generate({...p,branches:0},old)
 if(old&&old[0].length===w*h)for(let i=0;i<w*h;i++)if(old[7][i])L.forEach((v,j)=>v[i]=old[j][i])
 scatter(p,L);return L
}
export function scatter(p,L){
 let R=rng(p.seed+'props'+p.roll),[,bg,a,b,l,c,e,lock]=L
 for(let i=0;i<c.length;i++)if(!lock[i]){
 b[i]=bg[i]=l[i]=0
 if(!c[i]&&!e[i]&&!a[i]){
 if(p.mode||c[i+p.w]==1){
 if(R()*100<p.scatter)b[i]=[4,5,9,10,11][Math.floor(R()*5)]
 if(i%9==2||b[i]==11)l[i]=1
 }else if(c[i-p.w]&&R()<.4)b[i]=R()<.5?7:8
 if(!p.mode&&(i%p.w)%11==3)bg[i]=1
 }}
}
