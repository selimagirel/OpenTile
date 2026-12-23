// A shared divisor of every transition is a lossless integer upscale candidate.
export function repeatFactor(pixels:Uint32Array,w:number,h:number){
 function gcd(a:number,b:number){while(b)[a,b]=[b,a%b];return a}
 let x=w,y=h
 for(let i=0;i<pixels.length;i++){
 if(i%w&&pixels[i]!==pixels[i-1])x=gcd(x,i%w)
 if(i>=w&&pixels[i]!==pixels[i-w])y=gcd(y,Math.floor(i/w))
 if(x===1||y===1)return 1
 }
 return x===w||y===h?1:gcd(x,y)
}
