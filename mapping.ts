export const terrain=['Top left','Top','Top right','Left','Ground','Right','Bottom left','Bottom','Bottom right']
export const roles=[...terrain,'Platform left','Platform','Platform right','Ladder','Hazard','Decor','Inner NW','Inner NE','Inner SE','Inner SW','Far wall']
export function resolve(b,a,i,w,v,layer){
 if(layer===1)return b['Far wall']??-1
 if(layer!==2)return b.Decor??-1
 if(v>=100)return v-100
 if(v===5)return b.Ladder??b.Ground
 if(v!==1&&v!==-1)return b.Hazard??b.Ground
 const x=i%w,left=x>0&&a[i-1]===v,right=x<w-1&&a[i+1]===v
 const col=left?(right?1:2):right?0:1
 if(v===1)return b[roles[9+col]]??b.Platform??b.Top??b.Ground
 const top=a[i-w]===v,bottom=a[i+w]===v
 if(top&&bottom&&left&&right){
 const k=[-w-1,1-w,w+1,w-1].findIndex(d=>a[i+d]!==v)
 if(k>=0&&b[roles[15+k]]!=null)return b[roles[15+k]]
 }
 const row=!top?0:bottom?1:2
 return b[terrain[row*3+col]]??b[terrain[row*3+1]]??b.Ground
}

// Score neighboring edges in the source image, independently of preview scale.
export function detect(data:Uint8ClampedArray,width:number,size:number){
 const cols=width/size, count=data.length/4/size/size
 const cells=Array.from({length:count},(_,id)=>{
 const start=(Math.floor(id/cols)*width+id%cols)*size
 let area=0,detail=0,min=size,max=-1,peak=0,rails=0
 const edges=[[],[],[],[]] as number[][]
 for(let y=0;y<size;y++){
 let row=0
 for(let x=0;x<size;x++){
 const k=(start+y*width+x)*4
 if(!y)edges[0].push(k)
 if(x===size-1)edges[1].push(k)
 if(y===size-1)edges[2].push(k)
 if(!x)edges[3].push(k)
 if(data[k+3]<100)continue
 area++;row++;min=Math.min(min,y);max=Math.max(max,y)
 if(x&&[0,1,2].some(j=>Math.abs(data[k+j]-data[k+j-4])>14))detail++
 }
 if(row>size*.75)rails++
 peak=Math.max(peak,row)
 }
 return {id,edges,area:area/size**2,detail:detail/size**2,height:(max-min+1)/size,peak:peak/size,rails:rails/size,min:min/size}
 })
 const live=cells.filter(c=>c.area>0)
 if(!live.length)throw Error('Empty sheet')
 const best=(list,score)=>list.reduce((a,c)=>!a||score(c)>score(a)?c:a,null)
 const seam=(a,b,d)=>{
 let s=0
 a.edges[d].forEach((k,j)=>{
 const l=b.edges[(d+2)%4][j]
 if(data[k+3]<100||data[l+3]<100)return
 s+=1-(Math.abs(data[k]-data[l])+Math.abs(data[k+1]-data[l+1])+Math.abs(data[k+2]-data[l+2]))/765
 })
 return s/size
 }
 const b:Record<string,number>={Ground:best(live,c=>c.area+Math.min(.2,c.detail)).id}
 let score=0,strip=0,used=new Set<number>()
 for(const c of live){
 const i=c.id
 if(i%cols+2>=cols||i+2*cols+2>=count)continue
 const group=terrain.map((_,k)=>cells[i+k%3+Math.floor(k/3)*cols])
 if(group[4].area<.65||group.some(t=>t.area<.12))continue
 let join=0,contrast=0
 group.forEach((t,k)=>{
 if(k%3!==2)join+=seam(t,group[k+1],1)
 if(k<6)join+=seam(t,group[k+3],2)
 if(k!==4)contrast+=1-t.area
 })
 const rank=join/12+contrast/24+Math.min(.12,group[4].detail)
 if(join>6&&rank>score){score=rank;used=new Set(group.map(t=>t.id));terrain.forEach((r,k)=>b[r]=group[k].id)}
 }
 used.add(b.Ground)
 const spare=live.filter(c=>!used.has(c.id))
 for(const c of spare){
 const i=c.id
 if(i%cols+2>=cols)continue
 const g=cells.slice(i,i+3)
 if(g.some(t=>used.has(t.id)||!t.area||t.height>.8||t.peak<.65))continue
 const rank=seam(c,g[1],1)+seam(g[1],g[2],1)+1-c.min
 if(rank>strip){strip=rank;g.forEach((t,k)=>b[roles[9+k]]=t.id)}
 }
 if(!strip)b.Platform=b.Top??b.Ground
 for(const id of Object.values(b))used.add(id)
 const take=(role,filter,rate)=>{
 const c=best(spare.filter(t=>!used.has(t.id)&&filter(t)),rate)
 if(c){used.add(c.id);b[role]=c.id}
 }
 take('Ladder',t=>t.height>.85&&t.area<.85,t=>seam(t,t,0)+t.rails)
 take('Hazard',t=>t.min>.12&&t.height>.18,t=>t.peak+t.min+t.height)
 take('Decor',t=>t.area<.9,t=>t.detail+1-Math.abs(t.area-.4)-seam(t,t,1)-seam(t,t,0))
 return b
}
