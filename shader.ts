export const presets=['Clean pixel','Arcade CRT','VHS horror','Industrial flicker']
export const fx={scan:0,thickness:2,curve:0,rgb:0,split:0,bloom:0,vignette:0,jitter:0,ambient:0,radius:80,flicker:0,fog:0,bands:8,cone:false,tint:'#ff9844',rim:0}
export function shader(c:HTMLCanvasElement){
 let gl=c.getContext('webgl2',{preserveDrawingBuffer:true,antialias:false})
 if(!gl)return null
 const G=gl,P=G.createProgram()!
 function add(type,s){let a=G.createShader(type)!;G.shaderSource(a,'#version 300 es\n'+s);G.compileShader(a);if(!G.getShaderParameter(a,G.COMPILE_STATUS))throw Error(G.getShaderInfoLog(a));G.attachShader(P,a)}
 add(G.VERTEX_SHADER,'void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0,1);}')
 add(G.FRAGMENT_SHADER,`precision highp float;
 uniform sampler2D tex;uniform vec2 res,lights[32];uniform int count;uniform vec3 tint;
 uniform float scan,thickness,curve,rgb,split,bloom,vignette,jitter,ambient,radius,flicker,fog,bands,cone,rim,t;
 out vec4 color;
 vec3 pix(vec2 p){return texture(tex,p/res).rgb;}
 void main(){
 vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y),u=p/res-.5;
 float d=dot(u,u),rand=fract(sin(floor(p.y)+floor(t*14.))*4456.);
 p+=floor(u*res*d*curve*.002)+vec2(floor(jitter*.1*(rand-.5)+.5),0);
 vec3 a=pix(p);a.r=pix(p+vec2(split,0)).r;a.b=pix(p-vec2(split,0)).b;
 float v=0.;
 for(int i=0;i<count;i++){vec2 h=p-lights[i];float f=max(0.,1.-length(h)/radius);if(cone>.5&&abs(h.x)>h.y)f=0.;
 v+=f*f*(1.+.14*sin(t*flicker+float(i))*step(.1,flicker));}
 v=floor(v*bands)/bands;
 vec3 b=a*(1.-ambient*.01)+tint*v*.7+max(vec3(0),a-pix(p-vec2(1)))*rim*.008;
 for(int j=-3;j<=3;j++){vec3 h=pix(p+vec2(j*2,0));if(h.r>.86&&h.g>.52)b+=h*bloom*.0007;}
 if(mod(p.y,thickness*2.)<thickness)b*=1.-scan*.007;
 b*=1.-rgb*.002*step(vec3(.7),abs(vec3(0,1,2)-mod(floor(p.x),3.)));
 b=b*(1.-vignette*d*.016)+fog*.001*floor(p.y/res.y*3.)+jitter*.001*(rand-.5);
 color=vec4(floor(b*31.+.5)/31.,1);}`)
 G.linkProgram(P);if(!G.getProgramParameter(P,G.LINK_STATUS))throw Error(G.getProgramInfoLog(P));G.useProgram(P)
 G.bindTexture(G.TEXTURE_2D,G.createTexture());for(let k of [G.TEXTURE_MIN_FILTER,G.TEXTURE_MAG_FILTER])G.texParameteri(G.TEXTURE_2D,k,G.NEAREST)
 for(let k of [G.TEXTURE_WRAP_S,G.TEXTURE_WRAP_T])G.texParameteri(G.TEXTURE_2D,k,G.CLAMP_TO_EDGE)
 let loc=k=>G.getUniformLocation(P,k)
 return (canvas,f,lights,t)=>{
 if(c.width!=canvas.width||c.height!=canvas.height){c.width=canvas.width;c.height=canvas.height}
 G.viewport(0,0,c.width,c.height);G.texImage2D(G.TEXTURE_2D,0,G.RGBA,G.RGBA,G.UNSIGNED_BYTE,canvas)
 for(let k in f)if(k!='tint')G.uniform1f(loc(k),+f[k])
 G.uniform3fv(loc('tint'),[1,3,5].map(i=>parseInt(f.tint.slice(i,i+2),16)/255))
 G.uniform1f(loc('t'),t);G.uniform2f(loc('res'),c.width,c.height);G.uniform1i(loc('count'),Math.min(32,lights.length));if(lights.length)G.uniform2fv(loc('lights[0]'),lights.slice(0,32).flat());G.drawArrays(G.TRIANGLES,0,3)
 }}
