import {Variations} from './Variations.tsx'
import {recipe,options} from './variation.ts'
import {SnapPanel} from './SnapPanel.tsx'
import {TileData} from './TileData.tsx'
import {detect,resolve} from './mapping.ts'
import {anchored,fit,stops} from './camera.ts'
import {demo} from './demo.ts'
import React,{useState,useRef,useEffect,useMemo} from 'react'
import {createRoot} from 'react-dom/client'
import {Download,Dices,Play,Undo2,Redo2,Grid3X3,Save,Layers,Brush,Stamp,Square,PaintBucket,Slash,Eraser,Pipette,Copy,Clipboard,Lightbulb,Flag,Hand,Lock,Settings2,Box} from 'lucide-react'
import {canvas,atlas,colors,skins,patterns,themes,palettes,ramps,masks,extra,props} from './art.ts'
import {generate,solve,scatter,entities,modes,layers,defaults,mask} from './world.ts'
import {scene,step,tile} from './render.ts'
import {shader,fx,presets} from './shader.ts'
import {pack,save,terrainPNG} from './export.ts'
import './style.css'
const tools=['Brush','Stamp','Rectangle','Bucket','Line','Erase','Pick','Copy','Paste','Light','Marker','Pan','Lock region','Inspect'],icons=[Brush,Stamp,Square,PaintBucket,Slash,Eraser,Pipette,Copy,Clipboard,Lightbulb,Flag,Hand,Lock,Box]
let initial:any={...defaults,engine:true,alpha:[0,65,100,100,100,0,100,40],fx:{...fx,ambient:14,flicker:5,bloom:54},names:skins,rules:skins.map((_,i)=>i),compareSkin:1,compare:false}
let state=JSON.parse(localStorage.OpenTile||'null')||{p:initial,L:generate(initial),source:''}
const history=[],future=[]
let centerNext=true,hover=null,pan=[0,0],keys={},clip=[],drag=null,img=null,player=null,stamp=-1,prop=4,entity=1,collision=1,gl,dirty=true
function App(){
 let [,update]=useState(0),[mode,M]=useState(1),[tab,F]=useState(0),[left,A]=useState(0),[layer,J]=useState(2),[tool,K]=useState(0),[pitch,Z]=useState(16),[grid,G]=useState(true),[debug,D]=useState(false),[modal,H]=useState(false),[pad,P]=useState(false),[bake,Bake]=useState(false),[msg,S]=useState('')
 let screen=useRef<HTMLCanvasElement>(null),output=useRef<HTMLCanvasElement>(null),info=useRef<HTMLSpanElement>(null)
 let {p,L}=state,{size:n,w,h}=p
 function redraw(){dirty=true;update(v=>v+1)}
 function snapshot(){history.push(structuredClone(state));future.length=0}
 function undo(a,b){if(a.length){b.push(state);state=a.pop();loadImage();redraw()}}
 function loadImage(){img=null;if(state.source){let im=new Image;im.onload=()=>{img=im;redraw()};im.src=state.source}}
 let [advanced,Advanced]=useState(false),[scale,Scale]=useState(1),[more,More]=useState(false)
 const inspecting=tool===13&&mode===1
 const [selected,Selected]=useState(null)
 function inspect(){
 if(mode!==1)switchMode(1)
 K(13);Advanced(true);F(5);More(false);dirty=true
 }
 const cell=selected&&selected.map===L&&selected.x<w&&selected.y<h?selected:null
 const index=cell?cell.x+cell.y*w:-1
 let [spot,Spot]=useState(null)
 let [catalog,Catalog]=useState<string[]>([])
 let [snap,Snap]=useState(null)
 function openNative(src,name,example=false,forced=0){
 let im=new Image;im.onload=()=>{
 let size=example?16:forced||[n,64,32,16].find(d=>im.width%d==0&&im.height%d==0)||n
 if(im.width%size||im.height%size)return S('Select a smaller cell size for this sheet')
 let g=canvas(im.width,im.height);g.drawImage(im,0,0);snapshot()
 if(example){state={p:{...initial,backdrop:p.backdrop,engine:true,pass:5,size:16,w:48,h:30,alpha:[p.backdrop?100:0,0,100,100,0,0,0,30],hex:['#000000','#ffffff'],mono:true},L:demo()};Z(16);G(true)}
 else {
 const pixels=g.getImageData(0,0,im.width,im.height).data
 let bindings
 try{bindings=detect(pixels,im.width,size)}catch{return S('No visible tiles in this PNG')}
 state.p={...state.p,engine:true,pass:5,size,bindings,attributes:{},instances:{},mono:false,hex:ramps[state.p.theme],skin:0,compare:false,zone:0};state.L=generate(state.p);state.p.alpha=initial.alpha.slice()}
 centerNext=true;state.p.sourceSize=size;state.source=g.canvas.toDataURL();state.p.sheet=name;img=im;stamp=example?102:100+state.p.bindings.Ground;Scale(1);choose(1);A(0);switchMode(1)}
 im.src=src}
 useEffect(()=>{loadImage();fetch('./local/catalog.json').then(r=>r.json()).then(list=>{Catalog(list.filter(x=>x.endsWith('.png')));if(list.includes('mono.png')&&!state.source&&!localStorage.OpenTile&&!history.length)openNative('./local/mono.png','1-bit platformer',true)}).catch(()=>{})},[])
 function change(data,regen=false){snapshot();if(data.skin!==undefined)data={engine:true,pass:5,...data};Object.assign(p,data);if(regen){state.L=generate(p,L);p.instances={};Spot(null)}redraw()}
 let key=JSON.stringify([p.engine,p.lamps,options(p),p.size,p.sourceSize,p.hex,p.layout,p.skin,p.pattern,p.seed,p.texture,p.outline,p.dither,p.bevel,p.hue,p.contrast,p.temp,p.zone,p.rules,p.compare,p.compareSkin,p.names,!!img,state.source])
 let [T,U]=useMemo(()=>{const primary=atlas(p,p.rules[p.skin],img);return [primary,p.compare||p.zone?atlas(p,p.compare?p.rules[p.compareSkin]:p.zone,img):primary] as const},[key])
 const picked=cell?tile(p,L,index,cell.layer,T):-1
 const [back,Back]=useState(null)
 useEffect(()=>{
 let live=true
 if(p.backdrop){
 const im=new Image()
 im.onload=()=>{if(live){const g=canvas(im.width,im.height);g.drawImage(im,0,0);Back({src:im.src,image:g.canvas});dirty=true}}
 im.onerror=()=>{if(live)S('Unable to open background')}
 im.src=p.backdrop
 }else Back(null)
 return ()=>{live=false}
 },[p.backdrop])
 const bgs=back&&back.src===p.backdrop?[back.image]:[]
 let route=solve(p,L)
 function switchMode(m){if(inspecting&&m!==1){K(stamp===-1?0:1);F(0)}M(m);if(m!=mode)pan=[0,0];keys={};player=null
 if(m==2){let i=Math.max(0,L[6].indexOf(1)),x=i%w+.25,y=Math.floor(i/w)+.24;player={x,y,sx:x,sy:y,v:0,c:.1,extra:true}}
 redraw()}
 function choose(k){if(inspecting&&tab===5)Advanced(false);K(k);if(k==9)J(4);if(k==10)J(6);if(k==12)J(7);if(k==1)J(2);if(k==0)J(2)}
 function pos(e){let r=screen.current.getBoundingClientRect();return [Math.floor(((e.clientX-r.left)+pan[0])/pitch),Math.floor(((e.clientY-r.top)+pan[1])/pitch)]}
 function paint(x,y,v=undefined){
 if(x<0||x>=w||y<0||y>=h)return
 let i=y*w+x,a=L[layer],value=v??(tool==5?0:layer==2?stamp:layer==1||layer==3?prop:layer==6?entity:layer==5?collision:1)
 if(layer==6&&value&&value<=2){let old=a.indexOf(value);if(old>=0)a[old]=0}
 if(p.instances&&a[i]!==value)delete p.instances[layer+":"+i]
 a[i]=value
 if(layer==2)L[5][i]=value==1?3:[8,9].includes(value)?2:value&&![5,6,7,10].includes(value)?1:0
 }
 function touch(e,type){
 if(mode==2)return
 let [x,y]=pos(e),i=y*w+x
 hover=[x,y];dirty=true
 if(type==0){
 e.target.setPointerCapture(e.pointerId)
 if(tool==11||keys[' ']||e.button==1||e.button==2){e.preventDefault();drag={px:e.clientX,py:e.clientY,a:pan};return}
 if(mode==0){if(x<0||x>=T.cols||y<0)return;let id=y*T.cols+x;if(id>=0&&id<T.count){stamp=id>=T.base+T.b&&id<T.base+T.A?id-T.base-T.b+1:id+100;choose(1);switchMode(1)}return}
 if(inspecting||e.altKey){
 if(x<0||x>=w||y<0||y>=h){Selected(null);S('Outside map — click inside the grid or use Fit');return}
 const j=[3,2,1].find(j=>p.alpha[j]&&tile(p,L,i,j,T)>=0)??2
 S('');Selected({x,y,layer:j,map:L});Spot(L[j][i]?j+":"+i:null)
 inspect();return
 }
 if(!layer||x<0||x>=w||y<0||y>=h)return
 if(tool==6){let v=L[layer][i];if(layer==2)stamp=v;else if(layer==6)entity=v;else if(layer==5)collision=v;else if(v)prop=v;K(v?1:5);redraw();return}
 snapshot();drag={x,y}
 if(tool==12)drag.lock=+!L[7][i];if(tool==3){let v=L[layer][i],q=new Set([i]);for(let j of q){for(let d of [-1,1,w,-w])if(L[layer][j+d]===v&&Math.abs(j%w-(j+d)%w)<=1)q.add(j+d);paint(j%w,Math.floor(j/w))}drag=null}
 if(tool==8){clip.forEach((row,b)=>row.forEach((v,a)=>paint(x+a,y+b,v)));drag=null}
 }
 if(info.current)info.current.textContent='X '+x+'   Y '+y+'   ·   '+layers[layer]
 if(!drag){if(type==0)redraw();return}
 if(drag.a){pan=[Math.round(drag.a[0]+(drag.px-e.clientX)),Math.round(drag.a[1]+(drag.py-e.clientY))]}
 else{
 let a=drag.x,b=drag.y
 if([2,7,12].includes(tool)){
 if(type==2){let x0=Math.max(0,Math.min(a,x)),y0=Math.max(0,Math.min(b,y));if(tool==7)clip=[]
 for(let r=y0;r<=Math.min(h-1,Math.max(b,y));r++){if(tool==7)clip.push(L[layer].slice(r*w+x0,r*w+Math.min(w,Math.max(a,x)+1)))
 else for(let u=x0;u<=Math.min(w-1,Math.max(a,x));u++)paint(u,r,tool==12?drag.lock:undefined)}
 if(tool==7)K(8)}}
 else if(tool!=4||type==2){let count=Math.max(1,Math.abs(x-a),Math.abs(y-b));for(let j=0;j<=count;j++)paint(Math.round(a+(x-a)*j/count),Math.round(b+(y-b)*j/count));drag={x,y}}
 }
 dirty=true;if(type==2){drag=null;redraw()}
 }
 useEffect(()=>{
 function down(e){if(snap)return;if(['INPUT','SELECT'].includes(e.target.tagName))return
 let k=e.key.toLowerCase();keys[k]=true;if(k=='escape'){closePanel();More(false);H(false);if(mode!==1)switchMode(1)}
 if((e.metaKey||e.ctrlKey)&&k=='z'){e.preventDefault();e.shiftKey?undo(future,history):undo(history,future)}
 else if(mode!=2&&'berigh'.includes(k)){if(k=='g')G(!grid);else choose(({b:img?1:0,e:5,r:2,i:6,h:11})[k])}
 if(k==' '||k.startsWith('arrow'))e.preventDefault()}
 function up(e){keys[e.key.toLowerCase()]=false}
 window.addEventListener('keydown',down);window.addEventListener('keyup',up)
 let id,last=performance.now(),drawAt=0,buf=canvas(1,1)
 function frame(t){
 const n=pitch
 id=requestAnimationFrame(frame)
 let c=screen.current;if(!c)return
 let W=Math.max(1,Math.ceil(c.parentElement.clientWidth)),H=Math.max(1,Math.ceil(c.parentElement.clientHeight))
 for(let el of [c,output.current]){el.style.width=W+'px';el.style.height=H+'px'}
 if(W!=buf.canvas.width||H!=buf.canvas.height){buf=canvas(W,H);c.width=W;c.height=H;dirty=true}
 if(player){let dt=Math.min(.06,(t-last)/1000);while(dt>0){step(p,L,player,keys,Math.min(dt,1/120));dt-=1/120}
 pan=[Math.round(player.x*n-W/2),Math.round(player.y*n-H/2)]
 if(player.win)info.current.textContent='Exit reached!  ·  Esc to edit'}
 last=t
 if(!dirty&&!player&&t-drawAt<65)return
 dirty=false;drawAt=t
 if(centerNext&&mode==1){
 pan=[Math.round((w*n-W)/2),Math.round((h*n-H)/2)];centerNext=false
 }
 if(mode==1)pan=pan.map((v,j)=>{
 const extent=(j?h:w)*n,view=j?H:W,margin=Math.min(extent/2,view/2,48)
 return Math.round(Math.max(margin-view,Math.min(extent-margin,v)))
 })
 if(mode==2)pan=pan.map((v,j)=>{let a=(j?h:w)*n-(j?H:W);return a<0?Math.floor(a/2):Math.min(a,Math.max(0,v))})
 let lights=[]
 if(mode==0){
 const draw=t=>{const a=t.g.canvas;buf.drawImage(a,-pan[0],-pan[1],a.width*n/p.size,a.height*n/p.size)}
 buf.clearRect(0,0,W,H);draw(T)
 if(p.compare){buf.save();buf.beginPath();buf.rect(Math.floor(W/2),0,W,H);buf.clip();draw(U);buf.restore()}
 }else lights=scene(buf,{...p,size:n},L,{...T,cell:p.size},{...U,cell:p.size},bgs,pan[0],pan[1],player,Math.floor(t/140))
 let run=mode!=0&&p.effects
 if(run&&gl===undefined)gl=shader(output.current)
 output.current.style.display=run&&gl?'block':'none'
 if(run&&gl)gl(buf.canvas,p.fx,lights,t/1000)
 let g=c.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,W,H);if(run&&!gl)info.current.textContent="WebGL2 unavailable";if(!run||!gl)g.drawImage(buf.canvas,0,0)
 if(mode!=2&&(grid||debug||mode==0)){
 g.save();if(mode==1){g.beginPath();g.rect(-pan[0],-pan[1],w*n,h*n);g.clip()}
 g.fillStyle='#ffffff19';for(let x=-pan[0]%n;x<W;x+=n)g.fillRect(x,0,1,H);for(let y=-pan[1]%n;y<H;y+=n)g.fillRect(0,y,W,1);g.restore()
 if(debug){g.fillStyle='white';L[2].forEach((v,i)=>{if(v==-1)g.fillText(''+mask(L[2],i,w),i%w*n-pan[0],Math.floor(i/w)*n-pan[1]+12)})}}
 if(inspecting&&cell){
 const x=cell.x*n-pan[0],y=cell.y*n-pan[1]
 g.fillStyle='#68f8cb';g.fillRect(x,y,n,1);g.fillRect(x,y+n-1,n,1);g.fillRect(x,y,1,n);g.fillRect(x+n-1,y,1,n)
 }
 if(hover&&mode==1&&tool!=11&&!drag?.a){
 let [x,y]=hover
 if(x>=0&&y>=0&&x<w&&y<h){
 let X=x*n-pan[0],Y=y*n-pan[1],a=drag&&[2,7,12].includes(tool)?drag.x:x,b=drag&&[2,7,12].includes(tool)?drag.y:y
 let W=(Math.abs(a-x)+1)*n,H=(Math.abs(b-y)+1)*n
 X=Math.min(X,a*n-pan[0]);Y=Math.min(Y,b*n-pan[1])
 let id=layer==2?(stamp>=100?stamp-100:stamp>0?T.base+T.b+stamp-1:T.base):layer==3||layer==1?T.base+T.A+prop-1:-1
 if(T.base&&!p.mono&&layer<=3&&layer>0)id=resolve(p.bindings||{Ground:0},L[2],x+y*w,w,stamp,layer)
 if(!inspecting&&tool!=5&&id>=0){g.globalAlpha=.72;g.drawImage(T.g.canvas,id%T.cols*p.size,Math.floor(id/T.cols)*p.size,p.size,p.size,X,Y,n,n);g.globalAlpha=1}
 g.fillStyle=tool==5?'#fa455c55':'#19bcff44';g.fillRect(X,Y,W,H);g.fillStyle=tool==5?'#fa455c':'#49cfff'
 g.fillRect(X,Y,W,1);g.fillRect(X,Y+H-1,W,1);g.fillRect(X,Y,1,H);g.fillRect(X+W-1,Y,1,H)
 }}
 }
 frame(last)
 return()=>{cancelAnimationFrame(id);window.removeEventListener('keydown',down);window.removeEventListener('keyup',up)}
 })
 function select(label,value,arr,cb){return <label>{label}<select value={value} onChange={e=>cb(Number(e.target.value))}>{arr.map((v,i)=><option key={i} value={i}>{v}</option>)}</select></label>}
 function slider(k,title,min=0,max=100,regen=false,f=false){let obj=f?p.fx:p
 return <div key={k}><label>{title}<small>{obj[k]}</small></label><input type="range" min={min} max={max} value={obj[k]} onChange={e=>change(f?{fx:{...obj,[k]:+e.target.value},effects:true}:{[k]:+e.target.value},regen)}/></div>}
 function check(k,title,regen=false){return <label>{title}<input type="checkbox" checked={!!p[k]} onChange={()=>change({[k]:!p[k]},regen)}/></label>}
 function thumb(id){return <canvas width={n} height={n} ref={a=>{if(a)a.getContext('2d').clearRect(0,0,n,n);if(a)a.getContext('2d').drawImage(T.g.canvas,id%T.cols*n,Math.floor(id/T.cols)*n,n,n,0,0,n,n)}}/>}
 function importFile(e,kind){
 let file=e.target.files[0];if(!file)return
 let r=new FileReader;r.onload=()=>{let s=String(r.result)
 if(kind==='bg'){
 const im=new Image()
 im.onerror=()=>S('Choose a valid PNG, JPG or WebP')
 im.onload=()=>{if(im.width*im.height>16000000)return S('Choose a background under 16 megapixels')
 change({backdrop:s,alpha:p.alpha.map((v,i)=>i?v:100)})}
 im.src=s
 }else if(kind=='png'||kind=='snap'){let im=new Image;im.onload=()=>{if(kind=='snap'&&im.width*im.height<=8000000)return Snap({src:s,name:file.name,width:im.width,height:im.height});if(im.width%n||im.height%n||im.width*im.height>8000000)return S('Choose a matching tile size first.');openNative(s,file.name)};im.src=s}
 else if(kind=='project'){try{let data=JSON.parse(s);if(data.version!=1||!data.L||!data.p)throw Error();snapshot();state=data;loadImage();switchMode(1)}catch{S('Invalid project')}}
 else{let hex=s.startsWith('GIMP')?s.split('\n').map(l=>l.match(/^\s*(\d+)\s+(\d+)\s+(\d+)/)).filter(Boolean).map(m=>'#'+m.slice(1).map(x=>(+x).toString(16).padStart(2,'0')).join('')):(s.match(/[a-f\d]{6}/ig)||[]).map(v=>'#'+v)
 if(hex.length>=2)change({hex:hex.slice(0,32)})}}
 kind==='bg'||kind=='png'||kind=='snap'?r.readAsDataURL(file):r.readAsText(file);e.target.value=''}
 const upload=(text,k)=><label className="btn">{text}<input hidden type="file" accept={k==='bg'?'.png,.jpg,.jpeg,.webp':k=='png'||k=='snap'?'.png':k=='project'?'.json':'.hex,.gpl'} onChange={e=>importFile(e,k)}/></label>
 const dice=()=>change({seed:crypto.randomUUID().slice(0,8)},true)

 const wheelState=useRef({delta:0,time:0})
 function magnify(delta,e?){
 const el=screen.current.parentElement,r=el.getBoundingClientRect()
 const next=stops[stops.indexOf(pitch)+delta]
 if(!next||drag)return
 pan=anchored(pan,e?[e.clientX-r.left,e.clientY-r.top]:[r.width/2,r.height/2],pitch,next)
 hover=null;Z(next);dirty=true
 }
 function fitView(){
 const el=screen.current.parentElement
 const view=fit(el.clientWidth,el.clientHeight,mode==0?T.cols:w,mode==0?T.g.canvas.height/n:h)
 pan=view.origin;Z(view.pitch);dirty=true;hover=null
 }
 useEffect(()=>{
 const el=screen.current
 function wheel(e){
 e.preventDefault()
 if(drag)return
 if(e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)&&!e.ctrlKey){
 pan=[pan[0]+Math.round(e.deltaX||e.deltaY),pan[1]+Math.round(e.deltaX?e.deltaY:0)]
 dirty=true;hover=null;return
 }
 const v=wheelState.current
 if(e.timeStamp-v.time>180||v.delta*e.deltaY<0)v.delta=0
 v.time=e.timeStamp;v.delta+=e.deltaY*(e.deltaMode?40:e.ctrlKey?5:1)
 if(Math.abs(v.delta)>=55){magnify(-Math.sign(v.delta),e);v.delta=0}
 }
 el.addEventListener('wheel',wheel,{passive:false})
 return ()=>el.removeEventListener('wheel',wheel)
 },[pitch])
 function closePanel(){Advanced(false);if(inspecting)K(stamp===-1?0:1)}
 function panel(i){
 if(inspecting)K(stamp===-1?0:1)
 Advanced(true);F(i);More(false)
 requestAnimationFrame(()=>document.querySelector('.drawer')?.scrollTo(0,0))
 }
 let sid=stamp>=100?stamp-100:stamp>0?T.base+T.b+stamp-1:-1
 let sheetScale=scale*(img?Math.min(1,(p.sourceSize||n)/n):1)
 const boxRef=useRef<HTMLDivElement>(null),[box,BoxSize]=useState([320,320]),[page,Page]=useState(0)
 useEffect(()=>{const ro=new ResizeObserver(([e])=>BoxSize([e.contentRect.width,e.contentRect.height]));ro.observe(boxRef.current);return ()=>ro.disconnect()},[])
 useEffect(()=>Page(0),[scale,n,p.sheet])
 sheetScale=Math.min(sheetScale,Math.max(1,Math.min(...box))/n)
 let sheetH=Math.ceil((T.base||T.A)/T.cols)*n
 const cellPx=n*sheetScale,across=Math.max(1,Math.floor(box[0]/cellPx)),down=Math.max(1,Math.floor(box[1]/cellPx))
 const blocks=Math.ceil(T.cols/across),pages=blocks*Math.ceil(sheetH/n/down),current=Math.min(page,pages-1)
 const ox=current%blocks*across*cellPx,oy=Math.floor(current/blocks)*down*cellPx
 function pick(e){
 const r=e.currentTarget.getBoundingClientRect(),id=Math.floor((e.clientY-r.top)/(n*sheetScale))*T.cols+Math.floor((e.clientX-r.left)/(n*sheetScale))
 if(id>=(T.base||T.A))return
 stamp=id>=T.base+T.b?id-T.base-T.b+1:id+100
 choose(1);if(mode!=1)switchMode(1);redraw()}
 function toolButton(i){let Icon=icons[i];return <button key={i} title={tools[i]} aria-label={tools[i]} className={tool==i?'on':''} onClick={()=>{if(i==0)stamp=-1;choose(i);More(false);redraw()}}><Icon/></button>}
 return <>{snap&&<SnapPanel source={snap} size={snap.current?p.sourceSize||n:n} close={()=>Snap(null)} apply={(im,size,same)=>{
 if(same){snapshot();state.source=im.src;img=im;p.sourceSize=size;p.size=size;redraw()}
 else openNative(im.src,snap.name,false,size)
 Snap(null)
 }}/>}<header><b><Layers/>Open<span>Tile</span></b>
 <div className="toolbar">{[1,5,3,2,6,11].map(toolButton)}<button title="Inspect cell" aria-label="Inspect cell" className={inspecting?"on":""} onClick={()=>inspecting?closePanel():inspect()}><Box/></button>
 <button className={more?'on':''} onClick={()=>More(!more)}>More ▾</button>
 {more&&<div className="popup">{[0,4,7,8,9,10,12].map(i=><div key={i}>{toolButton(i)}{tools[i]}</div>)}</div>}
 <button title="Undo" onClick={()=>undo(history,future)}><Undo2/></button><button title="Redo" onClick={()=>undo(future,history)}><Redo2/></button><button title="Grid" className={grid?'on':''} onClick={()=>G(!grid)}><Grid3X3/></button></div>
 <div className="actions"><button title="Save locally" onClick={()=>{try{localStorage.OpenTile=JSON.stringify(state);S('Saved locally')}catch{S('Storage full — export recipe')}}}><Save/></button>{upload('Open','project')}<button className={advanced?'on':''} onClick={()=>advanced&&tab!==6?closePanel():panel(0)}><Settings2/> Settings</button><button onClick={()=>switchMode(mode==2?1:2)}><Play/>{mode==2?'Edit':'Playtest'}</button><button className="primary" onClick={()=>H(true)}><Download/>Export</button></div></header>
 <main><aside className="library">
 <div className="row"><select aria-label="Tileset" value={p.mono?'mono.png':p.sheet||'gen'} onChange={e=>{
 let v=e.target.value
 if(v=='gen'){snapshot();img=null;const next={...structuredClone(initial),size:n,backdrop:p.backdrop};state={p:next,L:generate(next),source:''};stamp=-1;choose(0);switchMode(1);centerNext=true}
 else openNative('./local/'+v,v=='mono.png'?'1-bit platformer':v,v=='mono.png')
 }}><option value="gen">Procedural · {themes[p.theme]}</option>
 {catalog.includes('mono.png')&&<option value="mono.png">1-bit Platformer</option>}
 {p.sheet&&!p.mono&&!catalog.includes(p.sheet)&&<option>{p.sheet}</option>}
 {Array.from(new Set(catalog.filter(x=>x!='mono.png').map(x=>x.replace(/-\d+\.png$/,'')))).map(group=><optgroup key={group} label={group.replaceAll('-',' ').toUpperCase()}>{catalog.filter(x=>x.startsWith(group+'-')).map(x=><option value={x} key={x}>{x.replace('.png','').replaceAll('-',' ')}</option>)}</optgroup>)}</select>
 <button onClick={()=>Scale(scale==4?1:scale*2)} title="Zoom tilesheet">{scale}×</button></div>
 <div className="sheet" ref={boxRef}><div style={{position:'relative',left:-ox,top:-oy,width:T.cols*n*sheetScale,height:sheetH*sheetScale}}>
 <canvas aria-label="Pick a tile" onPointerDown={pick} width={T.cols*n} height={sheetH} style={{width:T.cols*n*sheetScale,height:sheetH*sheetScale}} ref={a=>{if(a){let g=a.getContext('2d');g.clearRect(0,0,a.width,a.height);g.drawImage(T.g.canvas,0,0)}}}/>
 {sid>=0&&sid<(T.base||T.A)&&<i style={{left:sid%T.cols*n*sheetScale,top:Math.floor(sid/T.cols)*n*sheetScale,width:n*sheetScale,height:n*sheetScale}}/>}</div></div>
 <div className="row caption">{pages>1&&<><button title="Previous page" disabled={!current} onClick={()=>Page(current-1)}>‹</button>{current+1}/{pages}<button title="Next page" disabled={current===pages-1} onClick={()=>Page(current+1)}>›</button></>}<span>{n} × {n} px</span><span>{sid>=0?'Tile '+(sid+1):'Auto terrain'}</span></div>
 <div className="row quick workflows"><button className="on" onClick={()=>panel(6)}>Variations</button><button onClick={()=>panel(4)}>Tile rules</button><button onClick={()=>panel(0)}>Map</button></div>
 <div className="row quick">{catalog.includes('mono.png')&&<button className={p.mono?'on':''} onClick={()=>{if(!p.mono){Scale(1);openNative('./local/mono.png','1-bit platformer',true)}else{Scale(1);Page(0)}}}>1-bit Platformer</button>}{upload('Import PNG','png')}</div>
 <details className="cleanup"><summary>Pixel cleanup</summary><div className="row quick snaprow">{upload('Snap PNG','snap')}{img&&<button onClick={()=>Snap({current:true,width:img.width,height:img.height,src:state.source})}>Snap current</button>}</div></details>
 <div className="row backrow">{upload(p.backdrop?'Replace background':'+ Background','bg')}{p.backdrop&&<button onClick={()=>change({backdrop:null})}>Remove</button>}<a href="./guide/" target="_blank" rel="noreferrer">Guide ↗</a></div>
 <h3><Layers/>Layers</h3><div className="tree">{layers.map((name,i)=><div key={i} className={layer==i?'active':''}><input type="checkbox" title={'Toggle '+name} disabled={!i&&!p.backdrop} checked={!!p.alpha[i]&&!!(i||p.backdrop)} onChange={()=>change({alpha:p.alpha.map((v,j)=>i==j?v?0:100:v)})}/><button onClick={()=>{if(!i)return panel(2);J(i);K(i==7?12:i==6?10:i==4?9:1)}}><Box/>{name}</button></div>)}</div></aside><article><section><canvas ref={output}/><canvas ref={screen} style={{touchAction:'none'}} onPointerLeave={()=>{hover=null;dirty=true}} onPointerCancel={()=>{drag=null;hover=null;redraw()}} onPointerDown={e=>touch(e,0)} onPointerMove={e=>touch(e,1)} onPointerUp={e=>touch(e,2)} onContextMenu={e=>e.preventDefault()}/>
 </section><footer><span>{mode==2?"WASD · Space · Esc":tools[tool]}</span><span ref={info}>{layers[layer]}</span><small className="hint">{mode==1?"Right drag to pan · Scroll to zoom":""}</small><span>{route?'✓ Route':'⚠ Route blocked'}</span><span>{w} × {h}</span><button onClick={()=>magnify(-1)}>−</button>{pitch} px/cell<button onClick={()=>magnify(1)}>+</button><button onClick={fitView}>Fit</button></footer></article>
 {advanced&&<div className={'drawer '+(tab===6?'studio':'')}><div className="row drawerTitle"><b>{tab===6?'Variations':'Editor settings'}</b><button className="close" onClick={closePanel}>Close ×</button></div>{tab!==6&&<div className="tabs">{['Tileset Studio','Level Editor','Playtest'].map((v,i)=><button key={i} className={mode==i?'on':''} onClick={()=>{switchMode(i);if(i===0)F(6)}}>{i==2&&<Play/>}{v}</button>)}</div>}<div className="inputs"><input aria-label="Seed" value={p.seed} onChange={e=>change({seed:e.target.value},tab!==6)}/><button title="Roll seed" onClick={()=>tab===6?change({seed:crypto.randomUUID().slice(0,8)}):dice()}><Dices/> Roll</button>
 <label>Tile size<select aria-label="Tile size" value={n} onChange={e=>{
 const size=+e.target.value,sourceSize=p.sourceSize||n
 if(img&&img.width*img.height*(size/sourceSize)**2>10000000)return S('Sheet too large at this resolution')
 change({size,sourceSize});Scale(1)
 const el=screen.current.parentElement
 const view=fit(el.clientWidth,el.clientHeight,mode===0?T.cols:w,mode===0?T.g.canvas.height/n:h)
 if(pitch>view.pitch){Z(view.pitch);pan=view.origin;hover=null}
 else centerNext=mode===1
 }}>{[16,32,64,128].map(x=><option key={x} value={x}>{x} px</option>)}</select></label>
 {tab!==6&&select('',p.skin,p.names,i=>change({skin:i}))}</div><aside>{tab!==6&&<><button aria-label="Inspector" className={inspecting?'on inspect':'inspect'} onClick={inspect}><Box/>Inspector <span>{inspecting?'Pick a cell':'Select on map'}</span></button><div className="tabs">{['World','Tiles','Layers','FX','Rules'].map((v,i)=><button key={i} className={tab==i?'on':''} onClick={()=>{if(inspecting)K(stamp===-1?0:1);F(i)}}>{v}</button>)}</div>
 <button className={tab===6?'on':''} onClick={()=>panel(6)}>Variations</button></>}
 {tab===6?<Variations source={img} p={p} T={T} change={change} sid={sid} select={select}/>:tab==5?<div className="cellinfo">
 <p>Click a map cell to inspect it without painting. Press Esc to return.</p>
 {cell&&<><h4>Cell {cell.x}, {cell.y} · {n} × {n} px</h4>
 <div className="row">{picked>=0?thumb(picked):'Empty'}<span>{layers[cell.layer]} {picked>=0?'· Tile '+(picked+1):''}</span></div>
 <label>Inspect layer<select value={cell.layer} onChange={e=>{let j=+e.target.value;Selected({...cell,layer:j});Spot(L[j][index]?j+":"+index:null)}}>{[1,2,3].map(j=><option key={j} value={j}>{layers[j]}</option>)}</select></label>
 {select('Cell collision',L[5][index],['None','Solid','Hazard','One-way'],v=>{snapshot();L[5][index]=v;redraw()})}
 {picked>=0&&<TileData key={cell.layer+':'+index} p={p} change={change} id={picked} thumb={thumb} spot={spot} auto={null} reset={null}/>}</>}
 </div>:tab==4?<TileData p={p} change={change} id={sid>=0&&sid<(T.base||T.A)?sid:-1} thumb={thumb} spot={spot} auto={()=>{stamp=-1;choose(0);Advanced(false);switchMode(1)}} reset={img&&!p.mono?()=>{
 const g=canvas(img.width,img.height);g.drawImage(img,0,0)
 change({bindings:detect(g.getImageData(0,0,img.width,img.height).data,img.width,p.sourceSize||n)})
 }:null}/>:tab==0?<>{!img&&select('Template',p.theme,themes,i=>change({theme:i,hex:ramps[i],pattern:i}))}
 {select('Generator',p.mode,modes,i=>change({mode:i},true))}
 <div className="flex gap-2"><button className="on" onClick={dice}><Dices/> New map</button><button onClick={()=>{snapshot();p.roll++;p.instances=Object.fromEntries(Object.entries(p.instances||{}).filter(([key])=>key.startsWith("2:")));scatter(p,L);redraw()}}>Roll props</button></div>
 {img&&!p.mono&&<button onClick={()=>F(4)}>Review detected tiles</button>}
 <h4>Layout</h4>{slider('w','Width',18,100,true)}{slider('h','Height',14,60,true)}{slider('rooms','Rooms',2,18,true)}
 {!p.mode?<>{slider('vertical','Verticality',0,4,true)}{slider('pits','Gap frequency',0,100,true)}{slider('danger','Hazards',0,100,true)}{slider('branches','Branches',0,100,true)}{check('ladder','Ladders',true)}{check('oneway','One-way platforms',true)}<h4>Traversal</h4>{slider('jump','Jump height',1,5,true)}{slider('gap','Max gap',1,4,true)}{slider('clearance','Clearance',2,5,true)}{check('double','Double jump',true)}</>:<>
 {slider('min','Room minimum',3,8,true)}{slider('max','Room maximum',5,16,true)}{slider('width','Corridor width',1,4,true)}{slider('loops','Loops',0,100,true)}{slider('shadow','Wall shadow',0,5)}{check('prune','Prune dead ends',true)}{check('diagonal','8-way movement')}{select('Second biome',p.zone,skins,i=>change({zone:i}))}</>}
 {slider('scatter','Prop density',0,100,true)}</>:tab==1&&img?<><h4>{p.sheet}</h4><p>Source tiles · {p.sourceSize||n} px. Pick a tile on the left to see its attributes.</p>
 {sid>=0&&sid<T.base&&<div className="cellinfo">{thumb(sid)}<TileData p={p} change={change} id={sid} thumb={thumb} spot={spot} auto={null} reset={null}/></div>}
 <button onClick={()=>Snap({current:true,width:img.width,height:img.height,src:state.source})}>Snap current</button>
 {!p.mono&&<button onClick={()=>F(4)}>Edit tile rules</button>}</>:tab==1?<>{select('Pattern',p.pattern,patterns,i=>change({pattern:i}))}{select('Outline',['None','Dark','Colored'].indexOf(p.outline),['None','Dark','Colored'],i=>change({outline:['None','Dark','Colored'][i]}))}
 {slider('bevel','Bevel',0,5)}{slider('texture','Texture')}{check('dither','Dither')}{slider('hue','Hue',-180,180)}{slider('contrast','Contrast',50,180)}{slider('temp','Temperature',-70,70)}</>:tab==2?<>{upload("Upload background","bg")}{layers.map((v,i)=><div key={i}><button className={layer==i?'on':''} onClick={()=>{J(i);K(i==7?12:i==6?10:i==4?9:1);change({alpha:p.alpha.map((x,j)=>j==i?x||80:x)})}}>{v}</button><input type="range" value={p.alpha[i]} onChange={e=>change({alpha:p.alpha.map((x,j)=>i==j?+e.target.value:x)})}/></div>)}
 {select('Collision',collision-1,['Solid','Hazard','One-way'],i=>{collision=i+1;redraw()})}<button onClick={()=>D(!debug)}>Mask debug</button></>:<>
 {check('effects','WebGL2')}{select('Preset',p.preset||0,presets,i=>change({preset:i,effects:i>0,fx:{...fx,...[{}, {scan:36,curve:18,rgb:36,split:1,vignette:45},{jitter:43,split:3,vignette:80,scan:28,fog:22},{flicker:15,ambient:48,bloom:48,rim:28}][i]}}))}
 <button onClick={()=>localStorage.tileFX=JSON.stringify(p.fx)}>Save look</button><button onClick={()=>change({effects:true,fx:JSON.parse(localStorage.tileFX||JSON.stringify(fx))})}>Load look</button>
 {Object.keys(fx).filter(k=>typeof fx[k]=='number').map(k=>slider(k,k,['bands','thickness'].includes(k)?1:0,({radius:300,split:6,bands:16,thickness:5})[k]||100,false,true))}
 <label>Cone lights<input type="checkbox" checked={p.fx.cone} onChange={()=>change({fx:{...p.fx,cone:!p.fx.cone}})}/></label><input type="color" value={p.fx.tint} onChange={e=>change({fx:{...p.fx,tint:e.target.value}})}/></>}
 </aside>{tab!==6&&<details><summary>Assets and palette</summary><div className="dock"><div className="tabs">{['Tiles','Props','Skins'].map((v,i)=><button key={i} className={left==i?'on':''} onClick={()=>A(i)}>{v}</button>)}</div>
 {left==0?<>{select('Layout',p.layout==47?1:0,['16 cardinal','47 blob'],i=>change({layout:i?47:16}))}
 <button className={stamp==-1?'on':''} onClick={()=>{stamp=-1;choose(0);redraw()}}>Auto · Terrain</button>
 {img&&<button onClick={()=>{snapshot();img=null;state={p:structuredClone(initial),L:generate(initial),source:''};stamp=-1;choose(0);switchMode(1)}}>Remove PNG</button>}</>:left==1?<><div className="tiles">{props.map((name,i)=><button title={name} key={i} className={prop==i+1?'on':''} onClick={()=>{prop=i+1;J(3);K(1);redraw()}}>{thumb(T.base+T.A+i)}</button>)}</div>{entities.map((v,i)=><button key={v} onClick={()=>{entity=i+1;choose(10);redraw()}}>{v}</button>)}</>:<>
 {p.names.map((v,i)=><button key={i} className={p.skin==i?'on':''} onClick={()=>change({skin:i})}><Lock/>{v}</button>)}
 <button onClick={()=>{let name=prompt('Variation name');if(name)change({names:[...p.names,name],skin:p.names.length,rules:[...p.rules,p.rules[p.skin]]})}}>+ Duplicate skin</button>{p.skin>=8&&select('Surface',p.rules[p.skin],skins,i=>change({rules:p.rules.map((v,j)=>j==p.skin?i:v)}))}{check('compare','Split preview')}{select('Compare with',p.compareSkin,p.names,i=>change({compareSkin:i}))}</>}
 <h4>Palette</h4>{select('',ramps.findIndex(a=>a.join()==p.hex.join()),palettes,i=>change({hex:ramps[i]}))}
 <div className="flex flex-wrap">{p.hex.map((v,i)=><input key={i} type="color" value={v} onChange={e=>change({hex:p.hex.map((x,j)=>j==i?e.target.value:x)})}/>)}</div>
 {upload('Import HEX / GPL','pal')}{['hex','gpl'].map(v=><button key={v} onClick={()=>save('palette.'+v,v=='hex'?p.hex.join('\n'):'GIMP Palette\n'+p.hex.map(x=>x.slice(1).match(/../g).map(y=>parseInt(y,16)).join(' ')).join('\n'))}>{v}</button>)}</div></details>}</div>}</main>
  {msg&&<button id="msg" onClick={()=>S('')}>{msg} ×</button>}
 {modal&&<dialog open><h3>Export project</h3><p>Tiles, props, emissive and normal maps, optional background, snapshot, recipe, Tiled, Godot, LDtk layer data and CSV.</p>
 <label>1 px extrusion<input type="checkbox" checked={pad} onChange={()=>P(!pad)}/></label><label>Bake lighting<input type="checkbox" checked={bake} onChange={()=>Bake(!bake)}/></label>
 <button onClick={()=>terrainPNG(T,n,+pad,false)}>Terrain PNG</button><button onClick={()=>terrainPNG(T,n,+pad,true)}>Emissive PNG</button>
 <button onClick={()=>save('opentile.recipe.json' ,JSON.stringify(recipe(state)))}>Recipe</button>
 <button onClick={()=>{let g=canvas(T.g.canvas.width,T.base?T.base/T.cols*n:T.g.canvas.height);g.drawImage(T.g.canvas,0,0);g.canvas.toBlob(b=>save('tiles.png',b))}}>PNG</button>
 <button className="primary" disabled={!!p.backdrop&&!bgs.length} onClick={()=>{H(false);pack(p,L,T,U,bgs,state.source,+pad,bake).catch(e=>S(e.message))}}>Export ZIP</button><button onClick={()=>H(false)}>Close</button></dialog>}</>}
createRoot(document.getElementById('root')).render(<App/>)
