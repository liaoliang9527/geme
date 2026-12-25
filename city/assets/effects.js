'use strict'
// All positions are world coordinates. Advance only on simulation ticks; rendering
// never consumes the combat RNG. Grain, glow and soft shadows share small sprites.
const VFX=(()=>{
 const ice='#67eaff',amber='#ffad32',heat='#ff601f'
 const sprites=new Map()
 function texture(url){
  if(typeof Image==='undefined')return null
  const img=new Image()
  img.src=url
  return img
 }
 const flameTex=texture('flame.png'),burstTex=texture('blast.png')
 function stamp(img,i,cols,size,x,y,w,h){
  c.drawImage(img,(i%cols)*size+1,Math.floor(i/cols)*size+1,size-2,size-2,x-w*.5,y-h*.5,w,h)
 }
 let seed,chips,bursts,arcs,slugs,history,scars,casings,noise,lastSaw,noiseSeed=887
 function rand(){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  return seed/4294967296
 }
 function reset(){
  hostile.reset();radiant.reset();ultimate.reset();seed=72075;chips=[];bursts=[];arcs=[];slugs=[];history=[];scars=[];casings=[];lastSaw=-1
 }
 const sat=x=>Math.max(0,Math.min(1,x))
 const hostile=createHostileFX({sat,soft,glow,visible,stamp,flameTex})
 const radiant=createRadiance({texture,stamp,sat,soft,glow})
 const ultimate=createEvolutionFX({glow,soft,texture,stamp,sat,branch,flameTex,radiant})
 function visible(x,y,r){return Math.abs(x-p.x)<200+r&&Math.abs(y-p.y)<H*.5+r}
 function soft(x,y,rx,ry,color,opacity){
  if(opacity<.01||rx<.2||ry<.2)return
  let img=sprites.get(color)
  if(!img){
   img=document.createElement('canvas');img.width=img.height=128
   let b=img.getContext('2d'),g=b.createRadialGradient(64,64,0,64,64,64)
   for(let [u,a] of [[0,'ff'],[.2,'c0'],[.49,'60'],[.8,'14'],[1,'00']])g.addColorStop(u,color+a)
   b.fillStyle=g;b.fillRect(0,0,128,128);sprites.set(color,img)
  }
  let alpha=c.globalAlpha
  c.globalAlpha=alpha*sat(opacity)
  c.drawImage(img,x-rx,y-ry,rx*2,ry*2)
  c.globalAlpha=alpha
 }
 function glow(x,y,r,col,q){soft(x,y,r,r,col,q)}
 function cap(a,max){if(a.length>max)a.splice(0,a.length-max)}
 // Short transients with independent pitch sweeps and filtered noise tails.
 function sound(id,evolved=false){
  if(!audio||!db.sound||!audio.createBuffer)return
  if(id===1){if(t-lastSaw<.16)return;lastSaw=t}
  const [f,low,decay,cut,amp,vol]=(evolved?[
   [760,93,.145,4700,.054,.072],[2180,780,.15,8300,.026,.065],
   [1150,41,.36,9900,.035,.19],[128,31,.53,2600,.10,.19]
  ]:[
   [195,54,.092,3300,.086,.11],[1420,510,.09,6800,.018,.085],
   [690,65,.24,9400,.035,.18],[165,44,.34,1800,.06,.16],[122,31,.64,2800,.16,.28]
  ])[id]
  if(!noise){
   noise=audio.createBuffer(1,audio.sampleRate,audio.sampleRate)
   let data=noise.getChannelData(0)
   for(let i=0;i<data.length;i++){noiseSeed=(Math.imul(1664525,noiseSeed)+1013904223)>>>0;data[i]=noiseSeed/2147483648-1}
  }
  const now=audio.currentTime
  function env(node,level,d){
   const a=audio.createGain()
   a.gain.setValueAtTime(.0001,now);a.gain.linearRampToValueAtTime(level,now+.003)
   a.gain.exponentialRampToValueAtTime(.0001,now+d)
   node.connect(a);a.connect(audio.destination)
  }
  const o=audio.createOscillator(),n=audio.createBufferSource(),filter=audio.createBiquadFilter()
  o.type=id===2?'sawtooth':'triangle'
  o.frequency.setValueAtTime(f,now);o.frequency.exponentialRampToValueAtTime(low,now+decay*.65)
  env(o,amp,decay);o.start(now);o.stop(now+decay)
  filter.type=id===1?'bandpass':'lowpass';filter.frequency.setValueAtTime(cut,now)
  filter.frequency.exponentialRampToValueAtTime(id===1?2600:330,now+decay*.74)
  n.buffer=noise;n.connect(filter);env(filter,vol,decay);n.start(now,(t*.17)%.31);n.stop(now+decay)
 }
 function emit(x,y,a,color,n,v,spread=T,gravity=360){
  if(db.lightFx)n=Math.ceil(n/3)
  for(let i=0;i<n;i++){
   let dir=a+(rand()-.5)*spread,speed=v*(.33+.77*rand()),span=.12+rand()*.32
   chips.push({x,y,vx:cos(dir)*speed,vy:sin(dir)*speed,gravity,color,age:0,span})
  }
  cap(chips,db.lightFx?42:134)
 }
 function muzzle(){
  radiant.fire();sound(0,p.u[0]===5)
  if(db.lightFx||p.u[0]===5)return
  const sign=cos(aim)<0?-1:1
  casings.push({x:p.x+sign*5,y:p.y+6,z:7,vx:-sign*(42+rand()*45),vy:rand()*36-18,vz:88+rand()*23,age:0,span:1.15,bounces:0})
  cap(casings,16)
 }
 function flashGun(){
  if(flash<=0)return
  let q=flash/.063,hot=p.u[0]===5,side=cos(aim)<0?-1:1
  at(p.x+side*2.5,p.y+7,.414*58/24,aim,()=>{
   if(hot)return ultimate.muzzle(q)
   const x=24,r=8+18*q
   glow(x,0,29,amber,q*.8)
   poly('#ff9335',x-2,-3,x+10,-10*q,x+8,-3,x+r,0,x+9,3,x+9,10*q,x-2,3)
   poly('#fffbc8',x-1,0,x+4,-4,x+r*.89,0,x+4,4)
   line('#ffffff',1.7,x,0,x+r*.68,0)
  })
 }
 function shot(b){
  if(!visible(b.x,b.y,60))return
  if(b.bad)return hostile.shot(b)
  let run=b.age*475
  if(run<22)return
  if(b.w!=null)at(b.x,b.y,1,atan2(b.vy,b.vx),()=>{
   const col=Arm.hue[b.w]
   line(col,b.epic?7:4,-17,0,0,0)
   if(b.w===1)poly(white,-7,-4,9,0,-7,4)
   if(b.w===4)dot(0,0,7,col,ink,2)
  })
  radiant.tracer(b,run)
  if(b.hot)return ultimate.bolt(b,run)
  let sz=Math.min(run-21,33)
  let q=sat(1-(run-22)/45)
  at(b.x+Math.sign(b.vx)*q*2.5,b.y+q*7,1,atan2(b.vy,b.vx),()=>{
   poly('#ffac3077',-sz,0,0,-4,5,0,0,4)
   glow(0,0,15,amber,.74)
   line('#ffc84f',4,-sz*.6,0,2,0)
   line('#fffbe2',2.1,-sz*.48,0,3,0)
  })
 }
 function impact(e,source,crit,evolved){
  let color=[amber,ice,'#a8c9ff',heat,amber][source],a=atan2(e.y-p.y,e.x-p.x)
  if(evolved)color=ultimate.colors[source]
  if(source===1){a+=pi/2;sound(1,evolved)}
  emit(e.x,e.y,a,color,source===1?8:crit?6:3,source===1?280:190,source===3?T:2.3)
  if(source===3||source===4)return
  slugs.push({x:e.x,y:e.y,a,color,age:0,span:evolved?.17:.135,blade:source===1,crit,evolved,source})
  cap(slugs,18)
 }
 function saw(x,y,a,outer){
  radiant.blade(x,y,a,outer)
  if(p.u[1]===5)return ultimate.saw(x,y,a,outer,history)
  const direction=1,d=hypot(x-p.x,y-p.y),col=ice
  const steps=Math.min(db.lightFx?4:10,history.length)
  // A trace in world space bends as the player moves; it never rotates with the camera.
  if(steps){
   c.beginPath()
   for(let side of [1,-1]){
    for(let j=0;j<=steps;j++){
     const i=side===1?j:steps-j
     const pt=i===0?p:history[i-1],q=1-i/steps,past=i?a-direction*(t-pt.t)*4:a
     c.lineTo(pt.x+cos(past)*(d+side*5*q),pt.y+sin(past)*(d+side*5*q))
    }
   }
   c.closePath()
   const old=history[steps-1],angle=a-direction*(t-old.t)*4
   let trail=c.createLinearGradient(x,y,old.x+d*cos(angle),old.y+d*sin(angle))
   trail.addColorStop(0,col+'bb');trail.addColorStop(1,col+'00')
   paint(trail)
  }
  oval(x+1,y+6,13,8,'#090f246f')
  glow(x,y,21,col,.55)
  at(x,y,1,direction*t*24,()=>{
   c.beginPath()
   for(let i=0;i<9;i++){
    let u=T*i/9
    c.lineTo(8.8*cos(u),8.8*sin(u));c.lineTo(13.6*cos(u+.17),13.6*sin(u+.17))
    c.lineTo(11.8*cos(u+.5),11.8*sin(u+.5))
   }
   c.closePath();paint('#d7f4ff',ink,1.1)
   dot(0,0,9,'#668da7',white,1)
   dot(0,0,6.4,'#163045',col,1.4)
   for(let i=0;i<3;i++){let u=i*T/3;dot(4.4*cos(u),4.4*sin(u),.95,white)}
   dot(0,0,2.6,col)
   arc(0,0,14,.1,1.8,'#aaffff',1.3);arc(0,0,13,3.2,4.1,white,1)
  })
 }
 function tick(dt){
  hostile.tick()
  history.unshift({x:p.x,y:p.y,t:t-dt});if(history.length>15)history.pop()
  for(let b of chips){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=.95;b.vy=b.vy*.95+dt*b.gravity}
  for(let b of casings){
   b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.vz-=490*dt
   if(b.z<0){b.z=0;b.vz=b.bounces++<2?-b.vz*.4:0;b.vx*=.51;b.vy*=.51}
  }
  for(let list of [chips,bursts,arcs,slugs,scars,casings]){
   let count=0
   for(let obj of list){obj.age+=dt;if(obj.age<obj.span)list[count++]=obj}
   list.length=count
  }
 }
 // Short forks share the exact impact endpoints used by damage. Preserve their
 // geometry between frames so the return stroke follows the leader channel.
 function branch(ax,ay,bx,by,seedWidth){
  let x=bx-ax,y=by-ay,d=hypot(x,y)||1,n=Math.max(4,Math.ceil(d/11))
  const points=[ax,ay]
  for(let i=1;i<n;i++){
   let q=i/n,k=(rand()-.5)*seedWidth*Math.min(1,d/75)*sin(pi*q)
   points.push(ax+q*x+k*y/d,ay+q*y-k*x/d)
  }
  points.push(bx,by)
  return points
 }
 function strike(targets,evolved){
  if(!targets.length)return
  sound(2,evolved)
  if(evolved){arcs.push(ultimate.network(targets));return}
  const paths=[]
  for(let i=0;i<targets.length;i++){
   const b=targets[i]
   let from,near=210
   for(let j=0;j<i;j++){
    let d=dist(b,targets[j])
    if(d<near){from=targets[j];near=d}
   }
   let root=!from
   if(root)from={x:b.x+rand()*104-52,y:Math.min(p.y-H*.5-18,b.y-208)}
   let pts=branch(from.x,from.y,b.x,b.y,root?38:24),forks=[]
   for(let j=0;j<(root?3:1);j++){
    let m=2+2*Math.floor(rand()*(pts.length/2-3)),x=pts[m],y=pts[m+1]
    forks.push(branch(x,y,x+(j%2?1:-1)*(17+rand()*37),y+rand()*48,18))
   }
   paths.push({pts,forks,root,x:b.x,y:b.y})
  }
  arcs.push({paths,evolved,age:0,span:.335})
 }
 function discharge(f){
  radiant.thunder(f)
  if(f.evolved)return ultimate.discharge(f)
  let tint='#388cff',fade=sat(1-f.age/f.span)
  let pulse=fade*(f.age<.07?1:f.age>.094&&f.age<.155?.95:.36)
  for(let path of f.paths){
   const {pts,x,y,root}=path
   c.globalAlpha=pulse*.32
   line(tint,root?16:9,...pts)
   c.globalAlpha=pulse
   line(tint,root?6:4,...pts)
   line('#6aefff',root?3.4:2.7,...pts)
   line(white,root?1.9:1.35,...pts)
   if(!db.lightFx)for(let fork of path.forks)line('#b8f3ff',1.05,...fork)
   c.globalAlpha=fade
   glow(x,y,44,tint,.65);glow(x,y,22,ice,.77)
   oval(x,y+6,5+25*(1-fade),2+11*(1-fade),null,ice,1.6)
   if(f.age<.12){
    line(white,1.8,x-15,y,x+15,y)
    poly(white,x,y-14,x+4,y,x,y+10,x-4,y)
   }
  }
  c.globalAlpha=1
 }
 function detonate(x,y,r,big,evolved=false){
  sound(big?4:3,evolved)
  const debris=[],n=big?22:9
  for(let i=0;i<n;i++){
   const a=i*T/n,v=r*(.15+.47*rand())
   debris.push({x:cos(a)*v,y:sin(a)*v*.87,k:.46+rand()*.66,delay:rand()*.078})
  }
  bursts.push({x,y,r,big,evolved,debris,age:0,span:big?.95:.57})
  scars.push({x,y,r:r*(big?.7:.82),age:0,span:big?3.7:3.3,rot:rand()*pi})
  cap(scars,6);cap(bursts,4)
  emit(x,y,0,amber,big?62:22,big?950:410,T,440)
 }
 function blast(f){
  const {x,y,age,r,big}=f,k=age/f.span
  const wave=sat(age/(big?.245:.16)),rad=r*(1-(1-wave)**3)
  if(wave<1){
   glow(x,y,r*1.2,'#ff8734',.76*(1-wave))
   c.globalAlpha=(1-wave)**.62
   dot(x,y,rad,null,'#ff983b',13*(1-wave)+2)
   dot(x,y,rad+2,null,'#fff9c3',2.7)
   if(big)for(let i=0;i<9;i++)arc(x,y,rad*.83,i*.7,i*.7+.38,'#ffdc8c',3)
   c.globalAlpha=1
  }
  for(let i=0;i<f.debris.length;i++){
   if(db.lightFx&&i%2)continue
   let b=f.debris[i],u=(age-b.delay)/f.span
   if(u<0)continue
   let q=1-(1-sat(u*2))**4
   let xx=x+b.x*q+u*10,yy=y+b.y*q-u*u*42
   let size=(big?46:25)*b.k
   if(u>.12)glow(xx,yy,size*(.7+1.1*u),'#291e23',.51*(1-u))
   if(u<.49){
    let power=(1-u/.49)**1.5
    glow(xx,yy,size,heat,power)
    glow(xx,yy,size*.71,amber,power)
    glow(xx,yy,size*.42,'#fffbc5',power)
   }
  }
  if(burstTex&&burstTex.width&&k<.97){
   const size=(big?268:120)*(.9+.28*k)
   c.globalAlpha=sat(1.18-k)*(big?.94:.84)*(db.lightFx?.7:1)
   stamp(burstTex,Math.floor(k*24),6,128,x,y-28*k,size,size)
   c.globalAlpha=1
  }
  if(k<.35)glow(x,y,(big?88:52)*(.7+k),'#fff5cd',sat(1-k/.35))
 }
 function firebomb(f){
  if(f.evolved)return ultimate.meteor(f)
  let q=sat(f.elapsed/f.flight),x=f.sx+(f.x-f.sx)*q,y=f.sy+(f.y-f.sy)*q,z=4*f.h*q*(1-q)
  radiant.bombTrail(f,x,y-z,atan2(f.y-f.sy-4*f.h*(1-2*q),f.x-f.sx))
  oval(x,y+3,7-q,3,'#15111d7a')
  let a=sat(q*2)
  c.globalAlpha=a*.6;oval(f.x,f.y,15+q*11,6+q*5,null,amber,1.4);c.globalAlpha=1
  for(let i=1;i<=6;i++){
   let b=Math.max(0,q-i*.027)
   glow(f.sx+(f.x-f.sx)*b,f.sy+(f.y-f.sy)*b-4*f.h*b*(1-b),11-i*.96,heat,.8-i*.1)
  }
  at(x,y-z,.61,q*7,()=>icon(3,0,0,1))
 }
 // Flame tongues bend with height; a fixed ground footprint keeps the damage
 // radius readable even while the tops flicker and the final smoke drifts up.
 function tongue(x,y,w,h,bend){
  const tip=x+bend
  c.beginPath();c.moveTo(x-w,y)
  c.bezierCurveTo(x-w*1.6,y-h*.35,tip-w*.3,y-h*.52,tip,y-h)
  c.bezierCurveTo(tip+w*.22,y-h*.59,x+w*1.9,y-h*.26,x+w,y)
  c.quadraticCurveTo(x,y+h*.25,x-w,y);paint('#ff5b16')
  c.beginPath();c.moveTo(x-w*.83,y)
  c.quadraticCurveTo(x-w*.35,y-h*.21,x+bend*.53,y-h*.63)
  c.quadraticCurveTo(x+w*.2,y-h*.33,x+w*.78,y);paint('#ffae23')
  poly('#fff6a5',x-w*.48,y,x+bend*.18,y-h*.34,x+w*.48,y)
 }
 function flames(f){
  if(!visible(f.x,f.y,f.r+54))return
  if(f.evolved)return ultimate.pool(f)
  let r=f.r,x=f.x,y=f.y,age=f.age
  let strength=sat(f.life/.35),q=sat(age*6.5),n=Math.ceil(r/(db.lightFx?7:4.3))+6
  c.globalAlpha=strength
  glow(x,y,r*1.33,'#f34b13',.56)
  dot(x,y,r,'#da410e29','#ffb454b0',1.4)
  // Low coals, then staggered front and rear flame clusters.
  for(let i=0;i<n;i++){
   let a=i*2.39996+f.seed,k=.14+.78*Math.sqrt((i+.17)/n)
   let xx=x+cos(a)*r*k*q,yy=y+sin(a)*r*k*q
   let v=age*10+i*37,h=27*(1+.22*sin(v)+.17*sin(v*1.87)+.13*cos(i*7))*(.54+.46*q)*strength
   soft(xx,yy,29,16,heat,.78)
   if(!db.lightFx)soft(xx,yy-h-4,13,19,'#362329',.25)
   if(flameTex&&flameTex.width){
    let frame=(Math.floor(age*36+f.seed*611+i*13))%32
    stamp(flameTex,frame,8,72,xx+sin(v*.43)*3,yy-h*.37,h*1.42,h*1.34)
   }else tongue(xx,yy,5+h*.13,h,4*sin(v*.74)+2)
   if(i%2===0){
    let b=(age*1.1+i*.31)%1
    dot(xx+sin(v*.5)*7,yy-10-b*44,1.6-b,'#ffe991')
   }
  }
  c.globalAlpha=1
 }
 function floor(){
  radiant.world()
  for(let f of scars){
   const a=.63*sat(1-f.age/f.span)
   soft(f.x,f.y,f.r*1.3,f.r*1.23,'#160f1a',a)
   if(!db.lightFx)for(let i=0;i<9;i++){
    let u=f.rot+i*2.4
    soft(f.x+cos(u)*f.r*.57,f.y+sin(u)*f.r*.57,f.r*.43,f.r*.35,'#27171c',a*.55)
   }
  }
  for(let b of casings){
   c.globalAlpha=sat((b.span-b.age)*4)
   let a=Math.min(.67,b.age)*22
   oval(b.x,b.y,3,1.45,'#18192b80')
   line('#ffbf42',2,b.x,b.y-b.z,b.x+4*cos(a),b.y-b.z+4*sin(a))
  }
  c.globalAlpha=1
  for(let f of pools){
   if(!visible(f.x,f.y,f.r+85))continue
   flames(f);radiant.firePool(f)
  }
  for(let f of bursts){blast(f);radiant.eruption(f)}
  ultimate.reveal()
 }
 function above(){
  radiant.gun()
  for(let f of arcs)discharge(f)
  for(let f of slugs){
   const q=1-f.age/f.span,w=(f.crit?24:17)*q
   radiant.contact(f)
   glow(f.x,f.y,w*1.65,f.color,q*.93)
   if(f.evolved&&(f.source===0||f.source===1)){ultimate.impact(f,q);continue}
   at(f.x,f.y,1,f.a,()=>{
    c.globalAlpha=q
    if(f.blade)arc(0,-16,17,-.06,pi+.12,ice,2.4)
    line(white,2,-w*.52,0,w,0);line(f.color,1.7,0,-w*.49,0,w*.49)
   })
  }
  for(let b of chips){
   let q=1-b.age/b.span
   c.globalAlpha=q
   line(b.color,1+q,b.x,b.y,b.x-b.vx*.035,b.y-b.vy*.035)
   if(q>.68)dot(b.x,b.y,1.2,'#fffdd1')
  }
  c.globalAlpha=1
  for(let b of cans)firebomb(b)
 }
 return {hostile,ultimate,radiant,reset,tick,muzzle,flashGun,shot,impact,saw,strike,detonate,floor,above}
})()
