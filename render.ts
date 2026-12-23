import {resolve} from './mapping.ts'
import {colors,masks} from './art.ts'
import {mask,entities} from './world.ts'
export function tile(p,L,i,j,T){
 let v=L[j][i];if(!v)return -1
 if(T.base){
   if(j==2&&v>=100)return v-100
   if(p.mono){
     if(j!=2)return [247,3,8,9,10,247,18,3,185,86,2,11][v-1]??2
     const same=d=>L[2][i+d]===v
     const col=!((i%p.w)&&same(-1))?0:((i+1)%p.w&&same(1))?1:2
     if(v===-1)return 115+col+(!same(-p.w)?0:same(p.w)?20:40)
     return v===1?123+[0,1,3][col]:v===5?81:183
   }
   return resolve(p.bindings||{Ground:0},L[2],i,p.w,v,j)
 }
 if(j==2)return v==-1?T.base+masks.indexOf(mask(L[2],i,p.w)&(p.layout==16?15:255)):v>=100?v-100:T.base+T.b+v-1
 return T.base+T.A+v-1
}
export function scene(g,p,L,T,U,bgs,x,y,player=null,frame=0){
 let n=p.size,W=g.canvas.width,H=g.canvas.height,c=colors(p)
 g.fillStyle="#000";g.fillRect(0,0,W,H)
 g.globalAlpha=p.alpha[0]/100
 if(p.alpha[0]&&bgs[0]){
 g.imageSmoothingEnabled=false
 g.drawImage(bgs[0],-x,-y,p.w*n,p.h*n)
 }
 g.globalAlpha=1
 let lights=[]
 for(let j of [1,2,3,4,5,6,7]){
 if(!p.alpha[j]||player&&[5,7].includes(j))continue
 g.globalAlpha=p.alpha[j]/100
 for(let r=Math.max(0,Math.floor(y/n));r<Math.min(p.h,Math.ceil((y+H)/n));r++)for(let q=Math.max(0,Math.floor(x/n));q<Math.min(p.w,Math.ceil((x+W)/n));q++){
 let i=q+r*p.w,v=L[j][i],X=q*n-x,Y=r*n-y
 if(!v){if(j==2&&p.mode){g.fillStyle=c[2];g.fillRect(X,Y,n,n);if(L[5][i-p.w]){g.fillStyle=c[1];g.fillRect(X,Y,n,p.shadow*2)}}continue}
 if(j<=3){
 let t=(p.compare?q>=p.w/2:p.zone&&q>=p.w/2+(r%3))?U:T,id=tile(p,L,i,j,t)
 if(id<0)continue
 if(!T.base&&j==3&&v==12)id+=frame%4
 g.drawImage(t.g.canvas,id%t.cols*(t.cell||n),Math.floor(id/t.cols)*(t.cell||n),t.cell||n,t.cell||n,X,Y,n,n)
 if(j==1){g.fillStyle='#05081399';g.fillRect(X,Y,n,n)}
 }else if(j==4){lights.push([X+n/2,Y+n/2]);g.fillStyle=c[7];g.fillRect(X+n/2-2,Y+n/2-2,4,4)}
 else if(j==6){
 g.fillStyle=['', '#51fac4','#ffb351','#66aaff','#ffd453','#ff5668','#df92ff','#dd9966'][v]
 g.fillRect(X+3,Y+2,2,n-2);g.fillRect(X+4,Y+2,n-8,n/3|0)
 }else{g.fillStyle=j==7?'#d696ff55':v==2?'#ff415c88':'#19f3b646';g.fillRect(X,Y,n,n)}
 }}
 g.globalAlpha=1
 if(player){let X=Math.floor(player.x*n)-x,Y=Math.floor(player.y*n)-y
 g.fillStyle='#05071b';g.fillRect(X,Y,n*.5,n*.75);g.fillStyle='#62f8c4';g.fillRect(X+1,Y+1,n/2-2,n/2);g.fillStyle='#091623';g.fillRect(X+n/4,Y+n/8,n/4,n/8);g.fillStyle='#ff8946';g.fillRect(X-4,Y+n/2,n/2+4,2)}
 return lights
}
export function step(p,L,b,keys,dt){
 let C=L[5],dx=+!!(keys.d||keys.arrowright)-+!!(keys.a||keys.arrowleft),dy=+!!(keys.s||keys.arrowdown)-+!!(keys.w||keys.arrowup)
 let cell=(x,y)=>x<0||x>=p.w||y<0?1:C[Math.floor(y)*p.w+Math.floor(x)]
 let ladder=L[2][Math.floor(b.y+.4)*p.w+Math.floor(b.x+.25)]==5
 if(p.mode)b.v=dx&&!p.diagonal?0:dy*5
 else{
 b.v=ladder&&dy?dy*4:b.v+26*dt
 b.c-=dt
 let jump=keys[' ']||dy<0&&!ladder
 if(jump&&!b.held&&(b.c>0||p.double&&b.extra)){if(b.c<=0)b.extra=false;b.v=-Math.sqrt(52*(p.jump+.3));b.c=0}
 b.held=jump
 }
 for(let axis of ['x','y']){
 let old=b[axis];b[axis]+=(axis=='x'?dx*(p.mode?5:7):b.v)*dt
 for(let X of [b.x,b.x+.49])for(let Y of [b.y,b.y+.749]){
 let v=cell(X,Y)
 if(v==2||b.y>p.h){b.x=b.sx;b.y=b.sy;b.v=0;return}
 if(v==1||v==3&&axis=='y'&&old+.75<=Math.floor(Y)&&b.v>0&&dy<=0){
 b[axis]=old
 if(axis=='y'){if(b.v>0){b.c=.1;b.extra=true}b.v=0}
 }}
 }
 let marker=L[6][Math.floor(b.y+.5)*p.w+Math.floor(b.x+.25)]
 if(marker==3){b.sx=b.x;b.sy=b.y}b.win=marker==2
}
