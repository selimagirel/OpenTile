import React,{useEffect,useRef,useState} from 'react'
export function SnapPanel({source,size,apply,close}){
 const ref=useRef<HTMLDialogElement>(null),worker=useRef<Worker>(null)
 const [step,setStep]=useState(''),[colors,setColors]=useState(32)
 const [result,setResult]=useState<HTMLImageElement>(null),[status,setStatus]=useState('')
 const [cell,setCell]=useState(size)
 useEffect(()=>{ref.current.showModal();return ()=>worker.current?.terminate()},[])
 function preview(){
 worker.current?.terminate()
 const w=worker.current=new Worker(new URL('./snap-worker.ts',import.meta.url),{type:'module'})
 setResult(null);setStatus('Analyzing pixel grid…')
 w.onerror=()=>setStatus('Could not load Pixel Snapper.')
 w.onmessage=({data})=>{
 w.terminate()
 if(data.error)return setStatus(data.error)
 const reader=new FileReader()
 reader.onload=()=>{
 const im=new Image()
 im.onload=()=>{setResult(im);setStatus(data.factor?'Exact '+data.factor+'× blocks detected. Original colors preserved.':'Processed with Pixel Snapper.')}
 im.src=String(reader.result)
 }
 reader.readAsDataURL(new Blob([data.png],{type:'image/png'}))
 }
 w.postMessage({src:source.src,step:Number(step),colors})
 }
 const valid=result&&!(result.width%cell||result.height%cell)&&result.width*result.height<=8000000
 const same=valid&&source.current&&source.width/size===result.width/cell&&source.height/size===result.height/cell
 return <dialog ref={ref} className="snap" onCancel={close}>
 <h3>Pixel Snapper</h3>
 <p>Restore an enlarged or uneven grid. Leave pixel spacing blank for automatic detection.</p>
 <form onSubmit={e=>{e.preventDefault();preview()}}>
 <label>Pixel spacing<input type="number" min="1" max="128" step="0.1" placeholder="Auto" value={step} onChange={e=>setStep(e.target.value)}/></label>
 <label>Colors<input type="number" required min="2" max="128" value={colors} onChange={e=>setColors(+e.target.value)}/></label>
 <button>Preview</button></form>
 <div className="pair">{[source,result].map((im,i)=>im&&<div key={i}>{i?'Snapped':'Original'} · {im.width} × {im.height}<img src={im.src}/></div>)}</div>
 <p>{status}</p>
 {result&&<><label>Output tile size<select value={cell} onChange={e=>setCell(+e.target.value)}>{[16,32,64,128].map(n=><option key={n} value={n}>{n} px</option>)}</select></label>
 <p>{!valid?'Output must contain complete tiles. Adjust spacing or tile size.':same?'Same grid. Keeps your map and rules.':source.current?'Grid changed. Choose a matching size to keep your map.':'Imports a new sheet and generates a map.'}</p>
 <button className="primary" disabled={!valid||source.current&&!same} onClick={()=>apply(result,cell,same)}>Apply</button></>}
 <button onClick={close}>Cancel</button></dialog>
}
