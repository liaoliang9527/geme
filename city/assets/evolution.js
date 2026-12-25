'use strict'
// The ultimate renderer owns no combat state. Its clock is the fixed-step
// simulation clock. Geometry from an impact is copied before enemies move.
function createEvolutionFX({texture,stamp,sat,soft,glow,branch,flameTex,radiant}){
 const caldera=texture('caldera.png')
 const colors=['#58daff','#55ffce','#c49bff','#ff9e38']
 const ivory='#fff9d0',sun='#ffca48',cyan='#6decff',plasma='#9043ff'
 let change=null
 function reset(){change=null}
 function star(x,y,r,h,col){
  const d=Math.min(r,h)*.23
  poly(col,x-r,y,x-d,y-d,x,y-h,x+d,y-d,x+r,y,x+d,y+d,x,y+h,x-d,y+d)
 }
 function gem(x,y,w,h,col){
  poly(col,x-w,y,x,y-h,x+w,y,x,y+h)
  poly('#ffffffa1',x-w,y,x,y-h,x,y+1)
  poly('#170e4c64',x-w,y,x,y+1,x,y+h)
 }
 // Recessed capacitor and two gilded prongs replace the standard gun barrel.
 function cannon(){
  bar(-23,-12,64,25,5,'#203966',ink,4)
  bar(5,-6,56,12,4,'#347ffc',ink,3)
  line(white,4,14,0,63,0)
  for(let s of [-1,1]){
   poly(ink,-5,6*s,9,21*s,43,15*s,63,4*s,16,2*s)
   poly(sun,1,7*s,10,18*s,41,13*s,55,6*s,16,5*s)
   line(ivory,2,12,16*s,40,11*s)
   line(cyan,3,21,6*s,35,6*s)
  }
  dot(-14,6,10,sun,ink,3)
  dot(4,0,11,'#123068',ivory,2)
  gem(4,0,7,10,cyan);star(4,0,6,6,white)
 }
 function muzzle(q){
  soft(29,0,35,19,'#2e9fff',q)
  poly('#23bbff',22,-3,37,-5*q,33,-2,34+24*q,0,33,2,37,5*q,22,3)
  star(27,0,6+18*q,4+10*q,ivory)
  star(27,0,23*q,9*q,white)
 }
 function bolt(b,run){
  let u=sat((run-21)/42),l=Math.min(53,run-21)
  at(b.x+2.5*Math.sign(b.vx)*(1-u),b.y+7*(1-u),.72+.28*u,atan2(b.vy,b.vx),()=>{
   const k=db.lightFx?0:radiant.laneTint(b)
   const tint=[cyan,'#ffe659','#ef86ff','#4effcf'][k]
   poly(tint+'94',-l,0,-4,-5,9,0,-4,5)
   if(!db.lightFx)soft(-6,0,29,14,['#2287ff','#ff8c1d','#a51aff','#04ecaf'][k],.98)
   poly(tint,-l,0,-4,-2.7,7,0,-4,2.7)
   for(let s of [-1,1])poly(db.lightFx?sun:tint,11,0,-3,5*s,-l*.69,3*s,-5,2.6*s)
   poly(white,-l*.75,0,-3,-1.8,10,0,-3,1.8)
   if(!db.lightFx)star(-2,0,6,4+3*sin(37*b.age),ivory)
  })
 }
 function impact(f,q){
  const r=q*(f.crit?29:20)
  at(f.x,f.y,1,f.a,()=>{
   c.globalAlpha=q
   if(f.source===1){
    arc(0,-17,19,.12,pi-.12,ivory,2.8)
    arc(0,18,21,pi,2*pi,colors[1],1.7)
   }else{
    star(0,0,r*1.3,r,sun)
    star(0,0,r*.98,r*.82,white)
   }
   if(!db.lightFx)for(let i of [-1,1])gem(6+18*(1-q),i*(5+11*(1-q)),2.6*q,5*q,ivory)
  })
 }
 // One crescent, facing its travel tangent. The curved edge is polished on
 // the outside and bevelled into the colored inset on the inside.
 function crescent(edge,base,core){
  c.beginPath()
  c.moveTo(-22,-11);c.bezierCurveTo(-13,17,13,17,22,-11)
  c.quadraticCurveTo(0,5,-22,-11);c.closePath()
  paint(edge,'#101833',1.4)
  c.beginPath();c.moveTo(-19,-7);c.quadraticCurveTo(0,24,19,-7)
  c.quadraticCurveTo(0,8,-19,-7);paint(base)
  line(white,1.4,-14,3,-8,8,0,10,8,8,14,3)
  poly('#142447',-8,3,0,-10,8,3,0,12)
  gem(0,1,6,9,sun);gem(0,1,4.4,6.6,core);star(0,0,3.7,5,white)
 }
 function saw(x,y,a,outer,history){
  const dir=outer?-1:1,d=hypot(x-p.x,y-p.y)
  let edge=outer?'#f7c6ff':'#a5fff9',base=outer?'#a368ff':'#04eac1'
  const n=Math.min(history.length,db.lightFx?6:15)
  if(n){
   // Sample both sides of a tapered ribbon at the blade's past positions.
   const left=[],right=[]
   for(let i=0;i<=n;i++){
    let pos=i?history[i-1]:p,v=1-i/n,u=i?a-dir*4*(t-pos.t):a
    let h=v*(10+5*sin(v*pi)),rad=d-3*(1-v)
    left.push(pos.x+cos(u)*(rad+h),pos.y+sin(u)*(rad+h))
    right.push(pos.x+cos(u)*(rad-h),pos.y+sin(u)*(rad-h))
   }
   const g=c.createLinearGradient(x,y,left[n*2],left[n*2+1])
   g.addColorStop(0,base+'e4');g.addColorStop(.57,base+'66');g.addColorStop(1,base+'00')
   c.beginPath();c.moveTo(left[0],left[1])
   for(let j=2;j<left.length;j+=2)c.lineTo(left[j],left[j+1])
   for(let j=n*2;j>=0;j-=2)c.lineTo(right[j],right[j+1])
   c.closePath();paint(g)
   line(edge+'ba',1.4,...left)
   if(!db.lightFx)line(base+'aa',1,...right)
  }
  oval(x,y+7,15,6,'#0713284a')
  glow(x,y,26,base,.8)
  at(x,y,outer?1.06:.96,a+(outer?pi:0),()=>{
   crescent(edge,base,outer?'#be67ff':'#0da3fb')
   if(!db.lightFx)star(13,4,3,4+sin(t*14)*2,white)
  })
 }
 // Connect nearby victims into a spanning tree rooted at the airborne seal.
 // A long jump starts a fresh spoke instead of crossing the whole screen.
 function network(targets){
  const x=p.x,y=p.y-78,paths=[],pending=targets.map(e=>({x:e.x,y:e.y}))
  const linked=[{x,y}]
  while(pending.length){
   let best=Infinity,src=null,index=0
   for(let a of linked)for(let i=0;i<pending.length;i++){
    let b=pending[i],d=hypot(a.x-b.x,a.y-b.y)
    if(d<best){best=d;index=i;src=a}
   }
   let b=pending.splice(index,1)[0]
   if(best>170)src=linked[0]
   const root=src===linked[0],pts=branch(src.x,src.y,b.x,b.y,root?34:21)
   const i=2*Math.floor(pts.length/4)
   const fork=branch(pts[i],pts[i+1],b.x+22*sin(index+1),b.y-19,17)
   paths.push({...b,pts,fork,root})
   linked.push(b)
  }
  return {evolved:true,age:0,span:.5,paths,x,y,sky:branch(x-11,p.y-H*.5-25,x,y,30)}
 }
 function seal(x,y,angle,s){
  at(x,y,s,0,()=>{
   c.scale(1,.42)
   dot(0,0,42,'#34127498',sun,2.5)
   dot(0,0,34,null,'#f4c2ff',1.7)
   for(let j=0;j<6;j++){
    const v=angle+j*pi/3
    arc(0,0,48,v,v+.77,'#e1abff',3.5)
    let k=44
    gem(k*cos(v),k*sin(v),4,10,ivory)
    if(j<3)line('#ffd689',1.1,32*cos(v),32*sin(v),-32*cos(v),-32*sin(v))
   }
  })
  glow(x,y,40,plasma,.95)
  at(x,y,s,0,()=>{
   gem(0,0,13,26,sun);gem(0,0,11,22,'#6e13c7')
   poly(white,5,-15,-7,2,0,2,-4,15,8,-3,1,-3)
  })
 }
 function discharge(f){
  const {age,x,y}=f,u=age/f.span,fade=1-u*u
  const pulse=fade*(age<.09?1:age<.14?.52:age<.23?.96:.5)
  c.save()
  c.globalAlpha=pulse
  line('#8844ff66',23,...f.sky);line(plasma,10,...f.sky)
  line('#ffda83',6,...f.sky);line(white,3.6,...f.sky)
  for(let b of f.paths){
   const w=b.root?1.2:.82
   c.globalAlpha=pulse
   line('#8e42ff80',11*w,...b.pts)
   line(plasma,5.9*w,...b.pts);line('#ebbaff',3.8*w,...b.pts)
   line(white,1.8*w,...b.pts)
   if(!db.lightFx&&u<.66)line('#ffdca6',1,...b.fork)
   c.globalAlpha=fade
   glow(b.x,b.y,29,plasma,.96)
   let z=9+15*u
   at(b.x,b.y,1,0,()=>{
    line('#ffd885',1.6,-z,0,0,-z*.6,z,0,0,z*.6,-z,0)
    if(!db.lightFx){
     c.scale(1,.56)
     arc(0,0,z+4,7*u,7*u+4.5,'#f7ceff',1.7)
    }
   })
   if(u<.5)star(b.x,b.y,11+6*pulse,13+13*pulse,ivory)
   else gem(b.x,b.y-12*u,4,9,sun)
  }
  c.globalAlpha=fade
  seal(x,y,age*4,.7+.3*sat(age*13)-.2*u*u)
  c.restore()
 }
 function rock(){
  poly('#ffad23',-16,-6,-10,-15,5,-16,15,-9,17,5,5,16,-9,14,-16,6)
  poly('#4a1427',-13,-6,-8,-13,6,-14,12,-9,14,5,5,14,-8,12,-14,4)
  poly('#ff471a',-13,-6,-4,-3,5,-14,1,-3,13,4,0,1,-5,11,-4,2)
  line('#ffdd69',1.8,-14,-5,-2,0,6,-12)
  line('#ffba34',1.4,-4,11,-1,-1,10,3)
  poly('#932d28',-4,-8,-2,-6,3,-12)
  arc(0,0,16.5,.24,2.25,ivory,2.4)
 }
 function meteor(f){
  const q=sat(f.elapsed/f.flight),drop=1-q*q
  const side=f.x>f.sx?-1:1,x=f.x+side*drop*92,y=f.y-drop*258
  const h=sat(q*3)
  c.save();c.globalAlpha=h
  glow(f.x,f.y,23+24*q,'#ff8117',.8)
  oval(f.x,f.y,31-q*13,16-q*6,null,'#ffcf54',2)
  star(f.x,f.y,20,11,ivory)
  radiant.bombTrail(f,x,y,pi/2+side*.345)
  at(x,y,.74+q*.45,side*.345,()=>{
   soft(0,-19,35,65,'#ff5717',.9)
   if(!db.lightFx&&flameTex&&flameTex.width){
    // Wrap a turbulent flame around the hot rock and stretch it along the dive.
    for(let j=0;j<3;j++){
     let phase=Math.floor(70*f.elapsed+7*j+f.seed*3)%32
     stamp(flameTex,phase,8,72,(j-1)*6,-29-13*j,59-3*j,104+9*j)
    }
   }
   const length=70+q*31+5*cos(f.elapsed*48)
   poly('#ff3a1899',-15,4,-21,-43,-12,-32,-5,-length,3,-66,16,-83,11,-31,20,-45,15,6)
   poly('#ffac24',-15,1,-12,-49,-7,-37,1,-90,6,-40,12,-53,16,0)
   poly('#fffcc1',-13,1,-3,-49,0,-36,6,-55,14,-2)
   if(!db.lightFx)for(let i=0;i<7;i++){
    let v=(q*3+i*.371)%1
    gem((i%2?1:-1)*(17+v*9),-12-v*72,2-v,10-5*v,sun)
   }
   at(0,0,1,q*5,rock)
  })
  c.restore()
 }
 function pool(f){
  const {x,y,r,age,life,seed}=f,k=sat(age/.18)
  // Let older casts recede when the screen fills with overlapping craters.
  const heat=sat(life/.46)*(pools.length>2&&age>1.2?.66+.34*sat(2.2-age):1)
  if(k<=0||heat<=0)return
  const wave=1-(1-k)**3,activity=.45+.55*sat(life/1.7)
  c.save();c.globalAlpha=heat
  glow(x,y,r*1.28,'#ff4c16',.59*activity)
  at(x,y,wave,seed*2,()=>{
   if(caldera&&caldera.width){
    c.globalAlpha=heat*(.6+.3*activity)
    stamp(caldera,0,1,352,0,0,2*r,2*r)
   }else{
    dot(0,0,r,'#461222dc')
    for(let i=0;i<13;i++){
     let u=i*T/13
     line('#ff7422',1.9,0,0,cos(u+.2)*r*.47,sin(u+.2)*r*.47,cos(u)*r,sin(u)*r)
    }
   }
  })
  dot(x,y,r,null,'#ff621b',3)
  dot(x,y,r-2,null,'#ffe186',1.2)
  if(!db.lightFx){
   const phase=(age*.86)%1
   c.globalAlpha=heat*(1-phase)*.64
   dot(x,y,r*phase,null,'#ffb52b',8*(1-phase)+.8)
   c.globalAlpha=heat
  }
  glow(x,y,r*(.42+.08*cos(age*8)),'#ff511e',activity)
  glow(x,y,r*.25,'#ffcf59',activity)
  const n=db.lightFx?5:pools.length>2?7:10
  for(let i=0;i<n;i++){
   const a=seed+i*T/n+age*.65,xx=x+cos(a)*r*.955,yy=y+sin(a)*r*.955
   const flicker=age*15+i*13
   let h=activity*heat*(25+7*sin(flicker)+3*cos(flicker*1.6))
   arc(x,y,r-5,a-.34,a,'#ffb421',3)
   arc(x,y,r-1,a-.25,a,ivory,2)
   glow(xx,yy,h,'#ff4a11',.98)
   if(flameTex&&flameTex.width)stamp(flameTex,Math.floor(age*34+i*7)%32,8,72,xx,yy-h*.35,h*1.25,h*1.46)
   else star(xx,yy-6,6,h*.6,sun)
   if(!db.lightFx){
    const v=(age*1.21+i*.382)%1
    const bx=x+cos(a)*r*(.25+i%4*.15),by=y+sin(a)*r*(.25+i%4*.15)
    gem(bx+sin(flicker*.2)*6,by-v*48,2.5-1.9*v,5-3*v,ivory)
   }
  }
  c.restore()
 }
 function badge(i,x,y,s=1){
  at(x,y,s,0,()=>{
   glow(0,0,30,colors[i],.65)
   switch(i){
    case 0:
     at(-8,6,.53,-.64,cannon)
     star(17,-13,8,10,ivory)
     break
    case 1:
     at(-3,-6,.83,-.74,()=>crescent('#d5bcff','#b074ff','#9e58ff'))
     at(3,6,.83,pi-.74,()=>crescent('#aaffff','#00d2a2','#24afff'))
     break
    case 2:seal(0,0,.24,.49)
     poly(ivory,6,-21,-10,2,-1,2,-5,20,11,-4,2,-4)
     break
    case 3:
     poly('#ff7326',-16,3,-12,-19,-9,-9,1,-25,5,-9,15,-16,14,3)
     at(0,5,.95,-.7,rock);break
   }
  })
 }
 function evolve(i){change={i,start:t}}
 function reveal(){
  if(!change)return
  const u=(t-change.start)/.8
  if(u>=1)return
  radiant.ascend(change.i,u)
  const col=colors[change.i],r=28+88*(1-(1-u)**3)
  c.save()
  c.globalAlpha=(1-u)**1.6
  glow(p.x,p.y,r,col,.56)
  dot(p.x,p.y,r,null,col,2+4*(1-u))
  for(let i=0;i<8;i++){
   let a=i*pi/4+u*.93
   arc(p.x,p.y,r*.82,a,a+.38,ivory,2)
   if(!db.lightFx)at(p.x+cos(a)*r,p.y+sin(a)*r,1,a,()=>{
    gem(0,0,14*(1-u)+4,4,col);star(0,0,5,4,ivory)
   })
  }
  c.restore()
 }
 function banner(){
  if(!change||mode!=='play'||demo>=0)return
  const {i,start}=change,u=t-start
  if(u>1.55)return
  const col=colors[i],alpha=sat((1.55-u)*4)
  at(195,H-139-12*(1-alpha),.94+.06*sat(u*8),0,()=>{
   c.globalAlpha=alpha
   poly('#11162bf2',-127,0,-106,-23,106,-23,127,0,106,23,-106,23)
   for(let d of [-1,1]){
    line(col,2,90,d*22,-106,d*22,-126,0)
    line(sun,2,96,d*22,106,d*22,126,0)
    star(d*127,0,11,7,ivory)
   }
   badge(i,-78,0,.81)
   txt('MAX',-31,1,16,sun)
   txt(evo[i],44,0,21,white)
  })
 }
 return {reset,evolve,reveal,banner,badge,cannon,muzzle,bolt,saw,network,discharge,impact,meteor,pool,colors}
}
