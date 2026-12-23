import {layers} from './world.ts'
// Coordinates in the supplied 20-column 1-bit sheet, in unscaled cells.
export function demo(){
 const w=48,h=30,L=layers.map(()=>Array(w*h).fill(0))
 function cell(x,y,u,v,solid=0){let i=x+y*w;L[2][i]=100+u+v*20;L[5][i]=solid}
 function block(x,y,a,b,u=15,v=5,solid=1){
 for(let i=0;i<a;i++)for(let j=0;j<b;j++)cell(x+i,y+j,u+(i==0?0:i==a-1?2:1),v+(j==0?0:j==b-1?2:1),solid)}
 block(1,3,46,3,15,5,0)
 for(let [x,y,w,h] of [[1,6,3,5],[10,6,4,4],[19,6,3,2],[31,6,4,5],[41,6,6,3]])block(x,y,w,h,15,5,0)
 for(let [x,y,a,b] of [[1,17,8,11],[11,19,6,9],[19,17,5,11],[26,16,8,12],[36,18,5,10],[42,16,5,12]])block(x,y,a,b)
 for(let [x,y] of [[5,12],[15,13],[22,10],[33,13],[39,11]])for(let j=0;j<4;j++)cell(x+j,y,3+(j==0?0:j==3?3:1),6,3)
 for(let x of [9,10,17,18,24,25,34,35,41])cell(x,27,3,9,2)
 for(let x of [4,18,27,38]){
 for(let y=6;y<10;y++)cell(x,y,3,0);cell(x,10,3,2)}
 for(let [x,y] of [[4,16],[13,18],[21,16],[32,15],[37,17],[44,15],[16,12],[34,12]])cell(x,y,1,16)
 for(let [x,y] of [[7,11],[12,15],[15,14],[20,13],[24,9],[29,12],[35,10],[40,10],[43,13]])cell(x,y,2,0)
 for(let [x,y] of [[6,16],[14,18],[28,15],[38,17],[45,15]])cell(x,y,5,9)
 for(let x of [5,25,36]){
 let y=x==25?2:4
 for(let i=0;i<y;i++)cell(x,i,7,12)
 cell(x,y,7,13);for(let j=1;j<5;j++)cell(x+j,y,8,11)
 cell(x+5,y,9,13);for(let i=0;i<y;i++)cell(x+5,i,9,12)
 }
 for(let j=0;j<4;j++)cell(7,13+j,1,4)
 L[6][16*w+2]=1;L[6][15*w+46]=2;L[6][15*w+27]=3
 return L
}
