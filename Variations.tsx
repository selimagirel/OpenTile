import React,{useState} from 'react'
import {colors,rng,masks} from './art.ts'
import {modes,stages,templates,themes,options,baseTile,renderTile} from './variation.ts'
export function Variations({p,T,change,sid,select,source}){
 const [view,V]=useState(4)
 const o=options(p),n=p.size
 const id=T.base?Math.min(T.base-1,Math.max(0,sid)):T.b-1
 const t=T.buffers[id]
 const labels=['Single tile','3×3 seamless','Role mask','Moved pixels','Side by side']
 const original=T.base&&p.skin===0
 const scale=Math.max(1,Math.floor(144/n))
 const size=p.sourceSize||n
 const start=()=>change({engine:true,pass:5,skin:p.skin||1})
 return <div className="variations">
 <div className="row engine"><span>Five-pass engine</span><small>{p.engine?'Active':'Legacy project'}</small></div>
 {!p.engine?<button className="primary" onClick={start}>Enable five-pass variations</button>:<>
 {!T.base&&select('Template',p.pattern,templates,pattern=>change({pattern,theme:pattern}))}
 {select('Variation theme',p.skin,p.names.map((v,i)=>i===0&&T.base?'Original':themes[i]||v),skin=>change({skin,pass:5}))}
 {original?<button className="primary" onClick={start}>Try Overgrown Mossy</button>:<>
 {select('Mutation mode',o.mode,modes,mutation=>change({mutation,shift:null,warp:null,swaps:null,groups:null,drips:null,pass:5}))}
 </>}
 {select('View',view,labels,V)}
 {t&&<>{view===4?<div className="comparePair">{['Original',original?'Original':themes[p.skin]||p.names[p.skin]].map((label,j)=><figure key={j}>
 <canvas width={n} height={n} style={{width:scale*n}} ref={el=>{
 if(!el)return
 const g=el.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,n,n)
 if(j)g.drawImage(T.g.canvas,id%T.cols*n,Math.floor(id/T.cols)*n,n,n,0,0,n,n)
 else if(source)g.drawImage(source,id%T.cols*size,Math.floor(id/T.cols)*size,size,size,0,0,n,n)
 else renderTile(g,document.createElement('canvas').getContext('2d'),0,0,baseTile(p,masks[id],rng(p.seed+'base')),colors(p,0))
 }}/><figcaption>{label}</figcaption></figure>)}</div>:<canvas className="sample" width={view===1?n*3:n} height={view===1?n*3:n} style={{width:(view===1?3:1)*n*Math.max(1,Math.floor(288/(n*(view===1?3:1))))}} ref={el=>{
 if(!el)return
 const g=el.getContext('2d')
 g.clearRect(0,0,el.width,el.height)
 for(let y=0;y<el.height;y+=n)for(let x=0;x<el.width;x+=n)g.drawImage(T.g.canvas,id%T.cols*n,Math.floor(id/T.cols)*n,n,n,x,y,n,n)
 if(view>=2)for(let i=0;i<n*n;i++){
 g.fillStyle=view===2?['#050508','#f7b259','#957af4','#266477','#fff998'][t.roleMask[i]]:t.movedFlag[i]?'#68f8cb':'#101117'
 g.fillRect(i%n,Math.floor(i/n),1,1)
 }
 }}/>}
 <p>{view===2?'Gold bevel · Violet seam · Blue fill · Yellow light':view===3?'Mint marks changed palette indices':T.base?'Tile '+(id+1)+' · Pick another on the left':'Connected fill · '+n+' px'}</p>
 { !original&&<><div className="row"><button disabled={!o.pass} onClick={()=>change({pass:o.pass-1})}>−</button><b>{o.pass} · {stages[o.pass]}</b><button disabled={o.pass===5} onClick={()=>change({pass:o.pass+1})}>+</button></div>
 <p>{t.pixelsRelocated} pulls · {t.swapsAccepted} swaps · {t.swapsBlocked} blocked</p></>}</>}
 {!original&&<details><summary>Mutation controls</summary>
 {Object.entries({shift:'Band shift',warp:'Warp',groups:'Clusters',drips:'Drips',swaps:'Swap %'}).map(([key,title])=><div key={key}><label>{title}<small>{o[key]}</small></label><input aria-label={title} type="range" min="0" max={({shift:n/4,warp:n/8,groups:5,drips:5,swaps:15})[key]} value={o[key]} onChange={e=>change({[key]:+e.target.value})}/></div>)}
 {!T.base&&<label>Indicator lamps<input type="checkbox" checked={p.lamps!==false} onChange={()=>change({lamps:p.lamps===false})}/></label>}
 </details>}
 {!original&&T.base>0&&<button onClick={()=>change({skin:0,pass:5})}>Restore original</button>}</>}
 </div>
}
