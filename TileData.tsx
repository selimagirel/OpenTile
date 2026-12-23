import React,{useState} from 'react'
import {roles} from './mapping.ts'
export function TileData({p,change,id,thumb,spot,auto,reset}){
 const [kind,setKind]=useState('string')
 const [cell,setCell]=useState(false)
 const scope=cell?'instances':'attributes',target=cell?spot:id
 const entries=p[scope]?.[target]||{}
 const update=values=>change({[scope]:{...p[scope],[target]:values}})
 return <div className="mapping">
 {reset&&<><p>Pick a source tile, then click a slot to assign it. Right-click a slot to clear.</p>
 <div className="slots">{roles.map(r=>{
 const slot=p.bindings?.[r]
 return <button key={r} title={r} onContextMenu={e=>{e.preventDefault();let b={...p.bindings};delete b[r];change({bindings:b})}} onClick={()=>{if(id>=0)change({bindings:{...p.bindings,[r]:id}})}}>{slot!=null?thumb(slot):'—'}{r}</button>
 })}</div><button onClick={reset}>Re-detect</button> <button onClick={auto}>Paint connected terrain</button></>}
 <h4>Attributes</h4><div className="tabs"><button className={!cell?'on':''} onClick={()=>setCell(false)}>Tile</button><button className={cell?'on':''} onClick={()=>setCell(true)}>Placement</button></div>
 <p>{cell?'Alt-click a painted cell on the map.':id>=0?'Source tile '+(id+1):'Pick a tile in the sheet.'}</p>
 {target!=null&&target!==-1&&<>{cell&&<p>Layer / cell · {spot}</p>}
 {Object.entries(entries).map(([k,v])=><button key={k} onClick={()=>{const a={...entries};delete a[k];update(a)}}>{k} = {String(v)} ×</button>)}
 <form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget),key=String(f.get('key')).trim(),v=String(f.get('value'))
 if(key)update({...entries,[key]:kind==='boolean'?v==='true':kind==='number'?Number(v):v})}}>
 <input name="key" placeholder="Key" required/><select value={kind} onChange={e=>setKind(e.target.value)}>{['string','number','boolean'].map(k=><option key={k}>{k}</option>)}</select>
 {kind==='boolean'?<select name="value"><option>true</option><option>false</option></select>:<input name="value" type={kind==='number'?'number':'text'} step="any" placeholder="Value" required/>}
 <button>Set</button></form></>}
 </div>
}
