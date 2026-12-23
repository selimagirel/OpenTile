import {recipe} from './variation.ts'
import {canvas,masks,extra,props} from './art.ts'
import {tile,scene} from './render.ts'
import {entities,layers} from './world.ts'
import {zipSync,strToU8} from 'fflate'
import {shader} from './shader.ts'
export function save(name,data){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data]));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
// Draw disjoint edge strips so extrusion never bleeds into transparent holes.
function blit(g,src,x,y,n,X,Y,pad){
 const runs=pad?[[0,1,0],[0,n,1],[n-1,1,n+1]]:[[0,n,0]]
 for(const [u,w,dx] of runs)for(const [v,h,dy] of runs)
 g.drawImage(src,x+u,y+v,w,h,X+dx,Y+dy,w,h)
}
export async function pack(p,L,T,U,B,source,pad,bake){
 let z:any={},json=(k,v)=>z[k]=strToU8(JSON.stringify(v)),png=async(k,c)=>{let blob=await new Promise<Blob>(r=>c.toBlob(r));if(!blob)throw Error('Image too large');z[k+'.png']=new Uint8Array(await blob.arrayBuffer())}
 let {w,h,size:n}=p,W=w*n,H=h*n
 if(W*H>48000000)throw Error('Reduce dimensions for full snapshot')
 let {cols,count}=T,s=n+2*pad
 function extend(c){
 let g=canvas(cols*s,Math.ceil(count/cols)*s)
 for(let i=0;i<count;i++){
 let x=i%cols,y=Math.floor(i/cols)
 blit(g,c,x*n,y*n,n,x*s,y*s,pad)}
 return g.canvas}
 if(T.base){let src=canvas(cols*n,T.base/cols*n);src.drawImage(T.g.canvas,0,0);await png('source-sheet',src.canvas)}
 await png('tiles',extend(T.g.canvas));if(p.zone||p.compare)await png('secondary',extend(U.g.canvas));await png('emissive',extend(T.e.canvas))
 let normal=canvas(T.g.canvas.width,T.g.canvas.height),D=T.g.getImageData(0,0,normal.canvas.width,normal.canvas.height),d=D.data,o=normal.createImageData(D.width,D.height),lum=i=>d[i+1]||0
 for(let i=0;i<d.length;i+=4)if(d[i+3]){let x=i/4%n,y=Math.floor(i/4/D.width)%n
 o.data.set([128+(lum(i-(x?4:0))-lum(i+(x<n-1?4:0)))*.45,128+(lum(i-(y?4*D.width:0))-lum(i+(y<n-1?4*D.width:0)))*.45,245,d[i+3]].map(Math.round),i)}
 normal.putImageData(o,0,0);await png('normal',extend(normal.canvas))
 let strip=canvas(n*15,n)
 for(let j=0;j<15;j++){let id=T.base+T.A+j;strip.drawImage(T.g.canvas,id%cols*n,Math.floor(id/cols)*n,n,n,j*n,0,n,n)}
 await png('props',strip.canvas)
 if(B[0])await png('background',B[0])
 let g=canvas(W,H),lights=scene(g,p,L,T,U,B,0,0);await png('level',g.canvas)
 if(bake){let c=document.createElement('canvas'),run=shader(c);if(!run)throw Error('WebGL2 unavailable');run(g.canvas,p.fx,lights,0);await png('baked',c)}
 let points=L[6].flatMap((v,i)=>v?[{id:i+1,x:i%w*n,y:Math.floor(i/w)*n,name:entities[v-1],point:true}]:[])
 const maps=[1,2,3].map(j=>({id:j,name:layers[j],type:'tilelayer',width:w,height:h,x:0,y:0,visible:!!p.alpha[j],opacity:p.alpha[j]/100,data:L[j].map((_,i)=>tile(p,L,i,j,T)+1)}))
 const tiles=Object.entries(p.attributes||{}).map(([id,a])=>({id:Number(id),properties:Object.entries(a).map(([name,value])=>({name,value,type:typeof value==='boolean'?'bool':typeof value==='number'?Number.isInteger(value)?'int':'float':'string'}))}))
 const ts={tiles,image:'tiles.png',name:'OpenTile',tilewidth:n,tileheight:n,tilecount:count,columns:cols,margin:pad,spacing:2*pad,imagewidth:s*cols,imageheight:s*Math.ceil(count/cols)}
 json('level.tmj',{type:'map',version:'1.10',orientation:'orthogonal',renderorder:'right-down',width:w,height:h,tilewidth:n,tileheight:n,tilesets:[{firstgid:1,...ts}],layers:[...maps,{id:4,type:'objectgroup',name:'Markers',objects:points,visible:true,opacity:1}]})
 let matrix=a=>Array.from({length:h},(_,y)=>a.slice(y*w,(y+1)*w))
 let data={attributes:p.attributes||{},instances:p.instances||{},bindings:p.bindings,width:w,height:h,tileSize:n,objects:points,collision:matrix(L[5]),layers:maps.map(m=>({name:m.name,data:matrix(m.data)})),lights:matrix(L[4]),masks:masks.slice(0,p.layout),base:T.base,extra,props}
 json('level.json',data);json('godot-terrain.json',data)
 for(let [i,a] of [...maps.map(m=>m.data),L[5]].entries())z[['wall','terrain','props','collision'][i]+'.csv']=strToU8(matrix(a).join('\n'))
 z['tiles.tres']=strToU8(`[gd_resource type="TileSet" load_steps=3 format=3]
[ext_resource type="Texture2D" path="res://tiles.png" id="1"]
[sub_resource type="TileSetAtlasSource" id="Atlas"]
texture = ExtResource("1")
texture_region_size = Vector2i(${n}, ${n})
margins = Vector2i(${pad}, ${pad})
separation = Vector2i(${2*pad}, ${2*pad})
${Array.from({length:count},(_,i)=>i%cols+':'+Math.floor(i/cols)+'/0 = 0').join('\n')}
[resource]
tile_size = Vector2i(${n}, ${n})
sources/0 = SubResource("Atlas")
`)
 json('ldtk-level.json',{identifier:'OpenTile',pxWid:W,pxHei:H,layerInstances:maps.reverse().map(m=>({__identifier:m.name,__type:'Tiles',__gridSize:n,__cWid:w,__cHei:h,__tilesetRelPath:'tiles.png',gridTiles:m.data.flatMap((v,i)=>v?[{px:[i%w*n,Math.floor(i/w)*n],src:[(v-1)%cols*s+pad,Math.floor((v-1)/cols)*s+pad],t:v-1,f:0,a:1,d:[i]}]:[])}))})
 json('opentile.recipe.json',recipe({p,L,source}))
 save('OpenTile.zip',zipSync(z,{level:1}))
}

export function terrainPNG(T,n,pad,light){
 const count=T.base||T.b,cols=T.base?T.cols:Math.min(8,count),s=n+2*pad
 const g=canvas(cols*s,Math.ceil(count/cols)*s),src=(light?T.e:T.g).canvas
 for(let i=0;i<count;i++){
 const x=i%cols*s,y=Math.floor(i/cols)*s
 blit(g,src,i%T.cols*n,Math.floor(i/T.cols)*n,n,x,y,pad)
 }
 g.canvas.toBlob(blob=>save(light?'emissive.png':'terrain.png',blob))
}
