import {generate,defaults,solve} from './world.ts'
import {masks} from './art.ts'
import assert from 'node:assert/strict'
assert.equal(masks.length,47)
for(let mode=0;mode<5;mode++){
 let bad=0
 for(let j=0;j<100;j++){
 let p={...defaults,mode,seed:String(j),gap:j%4+1,jump:j%5+1,double:j%2==1,vertical:j%4,clearance:2+j%4,oneway:j%3==0}
 let L=generate(p);assert.deepEqual(L,generate(p));if(!solve(p,L))bad++
 }
 assert.equal(bad,0);console.log(mode,"100 passed")
}
assert(solve(defaults,generate(defaults)))

import {anchored,fit} from './camera.ts'
import {tile} from './render.ts'
const focus=[231,155],origin=[-81,65]
assert.deepEqual(anchored(anchored(origin,focus,16,32),focus,32,16),origin)
assert.deepEqual(fit(1088,808,48,30),{pitch:16,origin:[-160,-164]})
for(const mono of [true,false]){
 const p={...defaults,mono,bindings:{Ground:7,Platform:4,Ladder:3,Hazard:2,Decor:1}}
 const L=generate(p),T={base:mono?400:8}
 for(const j of [1,2,3]) L[j].forEach((v,i)=>{
 if(!v)return
 const id=tile(p,L,i,j,T)
 if(!mono&&j===1){assert.equal(id,-1);return}
 assert(id>=0&&id<T.base)
 if(!mono&&v===-1)assert.equal(id,7)
 })
}
import {detect,resolve} from './mapping.ts'
const rgba=new Uint8ClampedArray(48*48*4).fill(255)
const b=detect(rgba,48,16)
assert.deepEqual(Array.from({length:9},(_,i)=>resolve(b,Array(9).fill(-1),i,3,-1,2)),[0,1,2,3,4,5,6,7,8])
assert.equal(resolve({...b,'Inner NW':12},[0,...Array(8).fill(-1)],4,3,-1,2),12)
assert.throws(()=>detect(new Uint8ClampedArray(1024),16,16))
import {repeatFactor} from './exact.ts'
assert.equal(repeatFactor(Uint32Array.from([1,1,2,2,1,1,2,2,2,2,1,1,2,2,1,1]),4,4),2)
assert.equal(repeatFactor(Uint32Array.from([1,2,2,1]),2,2),1)

import {rng} from './art.ts'
import {baseTile,mutate,options,fromPixels,Role} from './variation.ts'
for(const size of [16,32,64,128])for(let pattern=0;pattern<7;pattern++){
 const p={...defaults,pattern,size}
 const base=baseTile(p,255,rng('base'))
 assert.deepEqual(base,baseTile(p,255,rng('base')))
 const original=base.paletteIndex.slice()
 for(let mutation=0;mutation<4;mutation++){
 const o=options({...p,mutation})
 const t=mutate(base,o,rng('variation'))
 assert.deepEqual(t,mutate(base,o,rng('variation')))
 assert.deepEqual(base.paletteIndex,original)
 assert.deepEqual(t.roleMask,base.roleMask)
 for(let i=0;i<size*size;i++){
 if(t.roleMask[i]!==Role.Interior)assert.equal(t.paletteIndex[i],original[i])
 assert(t.paletteIndex[i]<=5)
 }
 }
}
for(const m of masks){
 const base=baseTile({...defaults,pattern:0},m,rng('base'))
 for(let pass=0;pass<=5;pass++){
 const out=mutate(base,options({...defaults,pass}),rng('variation'))
 for(let i=0;i<1024;i++)if(!pass||base.roleMask[i]!==3)assert.equal(out.paletteIndex[i],base.paletteIndex[i])
 }
}
const pixels=new Uint8ClampedArray(16*16*4).fill(255)
pixels.fill(0,0,4);pixels.set([255,190,30,255],400)
const src=fromPixels(pixels,16)
assert.equal(src.roleMask[0],0);assert.equal(src.roleMask[1],1);assert.equal(src.roleMask[100],4)
console.log('Variation invariants passed')

import {sheetTones} from './variation.ts'
const weave=new Uint8ClampedArray([130,160,32,255,138,158,44,255,130,160,32,255,138,158,44,255])
const tones=sheetTones(weave,2)
assert.equal(new Set(tones.values()).size,2)
assert.deepEqual(tones,sheetTones(weave,2))
