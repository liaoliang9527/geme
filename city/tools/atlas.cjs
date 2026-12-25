// Offline texture baker for the canvas renderer. Only uses Node's standard library.
// Flame advection loops through two phase-offset noise fields; blast front lighting integrates a noisy
// volume from the viewer towards its hotter core.
const {sin,cos,abs,hypot,min,max,exp,sqrt,floor}=Math
const fs=require('fs'),zlib=require('zlib')
function png(file,w,h,pixels){
 let part=(name,data)=>{
  let b=Buffer.alloc(data.length+12)
  b.writeUInt32BE(data.length);b.write(name,4);data.copy(b,8)
  let crc=-1
  for(let i=4;i<b.length-4;i++){
   crc^=b[i];for(let j=0;j<8;j++)crc=crc&1?(crc>>>1)^0xedb88320:crc>>>1
  }
  b.writeUInt32BE((~crc)>>>0,b.length-4)
  return b
 }
 let hdr=Buffer.alloc(13);hdr.writeUInt32BE(w);hdr.writeUInt32BE(h,4);hdr[8]=8;hdr[9]=6
 fs.writeFileSync('assets/'+file+'.png',Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),part('IHDR',hdr),part('IDAT',zlib.deflateSync(pixels,{level:9})),part('IEND',Buffer.alloc(0))]))
}
let seed=1977
const lut=Float32Array.from({length:65536},()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2147483648-1))
const sat=x=>min(1,max(0,x)),ease=x=>x*x*(3-2*x),mix=(a,b,k)=>a+(b-a)*k
function noise(x,y,z){
 const i=floor(x),j=floor(y),k=floor(z),u=ease(x-i),v=ease(y-j),w=ease(z-k)
 let p=i+131*j+7133*k
 function plane(s){
  return mix(mix(lut[s&65535],lut[s+1&65535],u),mix(lut[s+131&65535],lut[s+132&65535],u),v)
 }
 return mix(plane(p),plane(p+7133),w)
}
function fbm(x,y,z){
 return noise(x,y,z)+.49*noise(x*2.08+41,y*2.08,z*2.08)+.245*noise(x*4.15,y*4.15+29,z*4.15)+.115*noise(x*8.44,y*8.44,z*8.44)
}
function fire(x,y,t){
 let h=(.89-y)*.565
 if(h<=0||h>=1)return [0,0,0,0]
 // Blend two rising streams with alternating phase to avoid a visible reset.
 function flow(x,y,z){
  const phase=(t+.5)%1
  return mix(fbm(x,y+t*4,z+.42*t),fbm(x,y+phase*4,z+.42*phase),.5+.5*cos(6.283185*t))
 }
 let u=x+.32*h*sin(h*7+t*6.283185)
 let a=flow(u*2,y*1.6,7),b=flow(x*3.3+.45*a,y*1.4,19)
 let width=(1-h)*.7+.05
 let d=abs(u+(.09+.2*h)*a)/width
 let n=flow(u*5+a*.77,y*2.6+b*.53,12)
 let fuel=1.07-h*1.17-d*.72+.29*b+.25*n
 fuel+=.13*flow(x*9+n,y*6+a,31)
 let q=sat(fuel*1.28)*sat(h*10)
 let alpha=sat((fuel+.12)*5)*sat((1-abs(x))*6)*sat((h-.093*x*x-.039*n)*10)*sat((1-h)*6)
 return [255*sat(q*2.8+.46),255*sat(q*1.26),245*sat((q-.5)*2.1),255*alpha]
}
function blast(x,y,t){
 const r2=x*x+y*y
 if(r2>1)return [0,0,0,0]
 let r=Math.sqrt(r2),scale=.38+.6*(1-(1-t)**4)
 if(r>scale*1.2)return [0,0,0,0]
 let a=0,R=0,G=0,B=0
 let u=x/scale, v=y/scale
 for(let k=0;k<=20&&a<.992;k++){
  let z=1-k*.086,d=sqrt(u*u+v*v+z*z)
  if(d>1.24)continue
  let freq=3.1+.45*sin(3*t),x1=u*freq,y1=v*freq+t*1.1,z1=z*freq-t*.83
  let n=fbm(x1,y1,z1)
  let whorl=fbm(x1*2.1+n*.6,y1*2.1-n*.6,z1*2.1+n*.46)
  let density=(.77-d+.21*n+.11*whorl)*8
  if(density<=0)continue
  let heat=sat(1.75-1.75*t-.78*d-.41*n+.34*whorl)
  let lum=22+max(z,0)*36+whorl*13
  let amount=sat(density*.58)*(1-a)
  R+=amount*mix(lum,255,sat(heat*2.5))
  G+=amount*mix(lum*.91,244,sat(heat*heat*1.33))
  B+=amount*mix(lum*.98,179,sat((heat-.67)*3))
  a+=amount
 }
 return a?[R/a,G/a,B/a,255*a*sat((1-r)*10)*sat((1-t)*2.1)]:[0,0,0,0]
}
function bake(name,fn,size,columns,rows){
 const w=size*columns,h=size*rows,stride=w*4+1,buf=Buffer.alloc(h*stride)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let frame=floor(y/size)*columns+floor(x/size)
  let values=fn(((x%size)+.5)*2/size-1,((y%size)+.5)*2/size-1,frame/(columns*rows))
  let j=y*stride+1+x*4
  if(values[3]>=2)for(let i=0;i<4;i++)buf[j+i]=min(255,max(0,Math.round(values[i])))
 }
 png(name,w,h,buf)
}
bake('flame',fire,72,8,4)
bake('blast',blast,128,6,4)
// A fractured basalt plate for the evolved fire field. Bake the rock surface
// once. The game animates the heat, rising embers and eruptions separately.
function magma(x,y){
 const r=hypot(x,y)
 if(r>1)return [0,0,0,0]
 const u=5*x+.33*fbm(x*5,y*5,20)+.083*fbm(x*19,y*19,33)
 const v=5*y+.33*fbm(x*5,y*5,51)+.083*fbm(x*19,y*19,64)
 let first=3,second=3
 for(let i=floor(u)-1;i<=floor(u)+1;i++)for(let j=floor(v)-1;j<=floor(v)+1;j++){
  const du=u-i-.5-.43*noise(i,j,18),dv=v-j-.5-.43*noise(i,j,37)
  const d=sqrt(du*du+dv*dv)
  if(d<first){second=first;first=d}else second=min(second,d)
 }
 const grain=fbm(u*4.7,v*4.7,11),gap=max(0,second-first-.016*grain)
 const rim=exp(-abs(r-.925)*66),core=sat(1-r*3.8+.23*grain)
 const heat=sat((.85+.26*fbm(x*3,y*3,13))*exp(-gap*10)+core+.79*rim)
 const rock=22+10*grain+8*noise(u*2,v*2,34)
 return [rock+250*sat(heat*2.7),rock*.65+196*heat**1.5,rock*.92+80*heat**3,255*sat((1-r)*18)]
}
bake('caldera',magma,352,1,1)
// Rows: diffraction star, turbulent rim, tapered plasma trail, feather.
// Four palettes share one texture upload. Transparent margins avoid bleeding.
const palettes=[
 [[33,68,255],[0,199,255],[164,255,255]],
 [[238,15,50],[255,118,10],[255,238,94]],
 [[102,22,255],[242,63,247],[255,194,255]],
 [[0,103,180],[0,239,192],[176,255,212]]
]
function optics(x,y,t){
 let f=Math.round(t*16),row=f>>2,p=palettes[f%4],r=hypot(x,y),a=Math.atan2(y,x)
 if(abs(x)>.986||abs(y)>.986)return [0,0,0,0]
 let alpha=0,lum=0
 if(row===0){
  if(r>1)return [0,0,0,0]
  let spokes=0
  for(let i=0;i<4;i++){
   let u=i*Math.PI/4,d=abs(x*sin(u)-y*cos(u)),k=i===0?1:i===2?.8:.56
   spokes+=exp(-d*(56+120*r))*sat(1-r/k)**1.25
  }
  const core=exp(-r*r*137),aura=exp(-r*4.1),rim=exp(-abs(r-.39)*110)
  alpha=sat(1.16*core+.83*aura+2.2*spokes+rim*.13)
  lum=sat(.48*aura+1.1*spokes+core+.25*rim)
 }else if(row===1){
  if(r>.999||r<.49)return [0,0,0,0]
  let n=fbm(x*7,y*7,3),phase=a*6+n*.6
  let ribbon=.038*sin(phase)+.019*cos(3*a)+.019*n
  const arc=exp(-abs(r-.815-ribbon)*115)+.77*exp(-abs(r-.8+.54*ribbon)*175)
  let haze=exp(-abs(r-.8)*15)*sat(.8+.37*n),beam=exp(-abs(r-.822)*190)
  alpha=sat(.75*arc+.87*haze+.6*beam)*sat((1-r)*15)
  lum=sat(.53*arc+.39*haze+.68*beam)
 }else{
  const v=x*.5+.5
  const winds=fbm(4*x,y*6,8)*.14+.17*sin(x*5)
  let w=sat(1-v)**.62
  if(row===2){
   const dy=(y-winds*w)/(w+.08)
   const filament=exp(-abs(dy-.21*sin(v*10))*48)+exp(-abs(dy+.25*cos(v*12))*50)
   alpha=sat((exp(-5*abs(dy))*1.45+filament)*sat(v*2.3))*sat((1-v)*12)
   lum=sat((.77*exp(-abs(dy)*6)+.69*filament)*v*1.7)
  }else{
   const z=sin(Math.PI*v),center=.4-.72*z
   let dist=(y-center)/(z*.48+.014),edge=abs(dist)
   const vein=exp(-abs(dist+.16)*30)
   const glints=sat(sin((v+.055*dist)*170)*.65+.5)*exp(-edge*2.7)
   alpha=sat((1.85-edge)*.67+.42*vein)*sat(z*4)
   lum=sat(.13+.51*sat(1-edge)+vein+.18*glints+.4*v)
  }
 }
 alpha*=sat((.98-max(abs(x),abs(y)))*18)
 const k=min(2,Math.floor(3*lum)),next=k===2?[255,255,255]:p[k+1]
 return [...p[k].map((v,i)=>mix(v,next[i],lum*3-k)),255*alpha]
}
bake('radiance',optics,192,4,4)
