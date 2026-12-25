'use strict'
// Hostile telegraphs use world coordinates. The outer red edge denotes the
// danger threshold for the hero's center. It never shrinks during windup.
function createHostileFX({sat,soft,glow,visible,stamp,flameTex}){
 const dark='#290e24',hot='#ff4050',light='#fff6cf'
 const themes=[
  ['#ff471d','#ff9b27','#fff59d'],
  ['#4db614','#a5f832','#efff8c'],
  ['#ac22fb','#ff5ace','#ffe1fe'],
  ['#ef1e33','#ff7651','#ffe5af']
 ]
 const transient=[]
 function reset(){transient.length=0}
 function record(kind,x,y,k,duration,props){
  transient.push({kind,x,y,k,begin:t,duration,...props})
  if(transient.length>24)transient.shift()
 }
 function tick(){
  let count=0
  for(let f of transient)if(t-f.begin<f.duration)transient[count++]=f
  transient.length=count
 }
 function style(e){return e.elite?3:Ops.area()}
 function volley(e){
  e.discharge=t
  record('salvo',e.x,e.y,style(e),.32,{r:e.r})
 }
 // Only nearby, active melee enemies get extra movement marks. Raiders
 // heading for the beacon use the objective direction instead of the player.
 function approach(e){
  const x=(e.raider?0:p.x)-e.x,y=(e.raider?0:p.y)-e.y
  const d2=x*x+y*y
  if(d2>84*84||d2<4)return
  const a=atan2(y,x),r=e.r,q=sat((84-Math.sqrt(d2))/(84-r-13))
  at(e.x,e.y,1,a,()=>{
   if(e.k===1&&!db.lightFx){
    for(let s of [-1,1]){
     const len=10+9*q+3*sin(t*22+s)
     poly('#f351646e',-r-len,s*r,-4,s*(r-6),1,s*(r+1))
     line('#ffc49aaf',1.4,-r-len+6,s*r,-r+3,s*(r-2))
    }
   }
   if(e.k===2&&!db.lightFx){
    const v=(t*2.9+e.angle/T+1)%1
    c.globalAlpha=(1-v)*q
    arc(-r,0,6+v*13,pi*.62,pi*1.38,'#efcc91',2)
   }
   if(q>.45){
    c.globalAlpha=q
    arc(0,0,r+5,-.68,.68,dark,4)
    arc(0,0,r+5,-.68,.68,hot,2)
    if(q>.8)arc(0,0,r+5,-.3,.3,light,1.8)
   }
  })
 }
 function contact(e){
  const a=atan2(p.y-e.y,p.x-e.x)
  record('hit',p.x-20*cos(a),p.y-20*sin(a),e===boss?style(e):3,.26,{a,heavy:e.k>=2})
 }
 function shatter(b){
  if(visible(b.x,b.y,36))record('pop',b.x,b.y,b.style==null?3:b.style,.21,{a:atan2(b.vy,b.vx)})
 }
 function castleHit(){
  record('siege',0,0,3,.46)
 }
 function cast(z){
  const props={a:z.a,reach:z.reach}
  record(z.r?'venom':'rail',z.x,z.y,z.style,z.r ? .67 : .56,props)
 }
 function spark(x,y,r,col){
  const a=r*.19
  poly(col,x-r,y,x-a,y-a,x,y-1.26*r,x+a,y-a,x+r,y,x+a,y+a,x,y+1.26*r,x-a,y+a)
 }
 function flame(x,y,v,h,w){
  if(flameTex&&flameTex.width)stamp(flameTex,Math.floor(v*35)%32,8,72,x,y-h*.23,w,h)
  else spark(x,y,h*.39,'#ffb025')
 }
 function drops(x,y,k,q,amount,r,offset=0,spread=T){
  if(q>=1||q<0)return
  const [base,rim,core]=themes[k]
  c.save()
  const n=db.lightFx?Math.min(4,amount):amount
  for(let j=0;j<n;j++){
   const a=offset+((j+.34*sin(9*j))/n-.5)*spread
   const v=sat(q*(1+.28*sin(j*13))),power=1-v
   const d=r*(.76+.24*sin(j*67))*(1-power**2)
   const xx=x+d*cos(a),yy=y+d*sin(a)+r*(.33*v*v-.21*v)
   const w=1+power*(2+1.5*cos(j*7)),d2=(1-v)*r*.17
   c.globalAlpha=power**.54
   if(k===1){
    dot(xx,yy,w*1.3,rim,'#204a2c',.95);dot(xx-1,yy-1,w*.53,core)
   }else{
    line(base,w+2,xx,yy,xx-cos(a)*d2,yy-sin(a)*d2)
    line(core,w*.59,xx,yy,xx-cos(a)*d2*.78,yy-sin(a)*d2*.78)
    if(j%3===1&&!db.lightFx)spark(xx,yy,w*1.8,light)
   }
  }
  c.restore()
 }
 // Small, directionally asymmetric rounds have a shared danger outline. An
 // individual projectile keeps the shooter's color even if the stage changes.
 function shot(b){
  const k=b.style==null?3:b.style,[base,rim,core]=themes[k]
  const life=b.age,velocity=hypot(b.vx,b.vy),l=velocity*Math.min(life,.17)
  const fast=velocity>160
  const simple=db.lightFx||shots.length>112
  at(b.x,b.y,1,atan2(b.vy,b.vx),()=>{
   if(l>3){
    poly('#300a2466',-l,0,-2,-6,3,0,-2,6)
    poly(base+'c2',-l,0,0,-4.4,0,4.4)
    if(!simple){
     line(rim,1.4,-l*.76,0,-1,0)
     if(k===1){
      dot(-l*.87,2*sin(15*life),1.9,rim);dot(-l*.69,2.5,1.3,core)
     }else if(k===2){
      line('#ffa9fd',1,-l,0,-l*.7,-3,-l*.53,2,-l*.12,0)
     }else if(fast){
      for(let dir of [-1,1])line(core,.95,-l*.53,dir*5,-l*.23,dir*4)
     }
    }
   }
   if(!simple)glow(0,0,fast?21:17,base,.75)
   if(k===2){
    poly(dark,-10,0,-3,-8,9,0,-3,8)
    poly(hot,-8,0,-3,-6.5,7,0,-3,6.5)
    poly('#c633ef',-5,0,-2,-5,6,0,-2,5)
    poly(light,-5,0,-1,-3.2,6,0,-1,3.2)
   }else{
    dot(0,0,7.9,dark)
    dot(0,0,6.35,k===1?'#477219':base,hot,1.75)
    if(k===1){
     dot(0,0,4.6,rim);dot(.5,.6,2.7,'#97bd1b')
     dot(1.5,-2,1.9,light);dot(-2.4,1.7,1,core)
    }else if(k===3){
     dot(0,0,4.9,'#ff234c',core,1.2);dot(1,0,2.6,light)
    }else{
     poly(rim,-4,-3.5,2,-4,6,0,2,4,-4,3.5)
     line(light,2.9,-2.8,0,3,0)
     dot(2,0,2.5,light)
    }
   }
  })
 }
 function sigil(x,y,k,r,phase,opacity){
  const [base,rim,core]=themes[k]
  c.save();c.globalAlpha=opacity
  glow(x,y,r*1.8,base,k===3 ? .56 : .29)
  dot(x,y,r,null,dark,4)
  dot(x,y,r,null,rim,2.1)
  for(let j=0;j<6;j++){
   const a=j*pi/3+phase
   arc(x,y,r*.78,a,a+.51,core,1.6)
   dot(x+r*cos(a),y+r*sin(a),2.3,core,dark,1.1)
  }
  c.restore()
 }
 // Volley timing is taken directly from e.fire. Frozen attackers do not
 // advertise a running countdown. The six elite sockets match the next fan.
 function charge(e){
  if(e.ice>t)return
  const k=style(e),[base,rim,core]=themes[k],r=e.r
  const q=sat(1-e.fire/.63),u=e.discharge==null?1:sat((t-e.discharge)/.18)
  if(!q&&u>=1)return
  const power=Math.max(q,1-u)
  const count=e.elite?6:4,a=e.elite?t+Math.max(0,e.fire):atan2(p.y-e.y,p.x-e.x)
  c.save()
  c.globalAlpha=.42+.58*power
  if(q>0){
   const d=r+11
   arc(e.x,e.y,d,-pi/2,-pi/2+T*q,dark,5)
   arc(e.x,e.y,d,-pi/2,-pi/2+T*q,hot,2.5)
   for(let j=0;j<count;j++){
    const angle=a+T*j/count,x=e.x+d*cos(angle),y=e.y+d*sin(angle)
    if(!db.lightFx)glow(x,y,15,base,power)
    dot(x,y,2.6+power*1.25,rim,dark,1.2)
    dot(x,y,1.6,light)
   }
  }
  for(let s of [-1,1]){
   const x=e.x+s*r*.98,y=e.y-3
   if(!db.lightFx)glow(x,y,23*power+8,base,.85)
   dot(x,y,4+2*power,rim,dark,1.3)
   spark(x,y,3+8*power,core)
  }
  c.restore()
 }
 // Render in the boss sprite's local coordinates. Windup, release and
 // recovery drive the pistons, pressure chambers and conducting crystals.
 function rig(k){
  const z=alerts[0]
  const v=z?sat(1-z.left/z.span):0
  const pulse=z&&z.fired?sat(1+z.left/.24):0
  const q=z&&z.fired?pulse:v
  const [base,rim,core]=themes[k]
  for(let side of [-1,1]){
   c.save()
   c.scale(side,1)
   if(k===0){
    const y=-5-3*q+8*pulse
    bar(11,y,8,13,1.8,'#632840',ink,1.6)
    for(let j=0;j<3;j++){
     let yy=y+1.6+3*j
     line(j<q*3?rim:'#d76b2f',1.6,12.4,yy,17.6,yy+1)
    }
    bar(10,y+10,10,3.7,.9,'#ec9023',ink,1.2)
    if(q>.48&&!db.lightFx){
     glow(15,y+1,9,base,q)
     flame(15,y-2,v+side*.5+1,8+q*9,8)
    }
   }else if(k===1){
    bar(11,-13,7,13,2.9,'#27583e',ink,1.4)
    bar(12.1,-6-q*5,4.8,4.5+q*5,1.5,rim)
    for(let j=0;j<3;j++){
     const t0=(j*.34+v*2)%1
     dot(14.4+sin(7*j+side)*1.1,-3-(3+5*q)*t0,.72,core)
    }
    line('#d8ffac',.81,12.5,-10,12.5,-6)
    dot(14.4,1.5,2.8,base,ink,1.25)
    dot(14,1,1.36,core)
   }else{
    const dx=17+q*4,dy=-9-5*q
    line(ink,3.5,14,-3,dx,dy)
    line(rim,1.8,14,-3,dx,dy)
    poly(ink,dx,dy-8,dx+4.6,dy,dx,dy+6,dx-4.6,dy)
    poly(base,dx,dy-6,dx+3,dy,dx,dy+4,dx-3,dy)
    poly(core,dx,dy-6,dx,dy+2,dx-2.8,dy)
    if(q>.12&&!db.lightFx){
     glow(dx,dy,11,base,q)
     line(core,.7,dx,dy-3,dx+3*sin(v*37),dy+5,dx-3.1,dy+6,14,1)
     spark(dx,dy,3*q,light)
    }
   }
   c.restore()
  }
  if(q>.01)for(let s of [-1,1]){
   glow(6*s,-6,6,rim,.7*q)
   dot(6*s,-6,1.2+q*.62,core)
  }
 }
 function poisonMark(x,y,f){
  at(x,y,f,0,()=>{
   dot(0,0,12,'#132a21','#e4ff89',1.5)
   for(let i of [-1,1]){
    line('#bbff51',2,6*i,-4,2*i,-2,3*i,0,6*i,-1,6*i,-4)
    line('#d9ff76',1.5,i*4,4,i*4,7)
   }
   rect(-1,3,2,5,'#dbff63')
  })
 }
 function circle(x,y,r,q,acid){
  const fill=acid?'#7cca35':'#ff6727',edge=acid?'#deff77':'#ffde78'
  dot(x,y,r,acid?'#4d1a3b6c':'#b227254c',dark,6)
  dot(x,y,r,null,hot,3)
  dot(x,y,Math.max(1,r*q),fill+'44',null)
  arc(x,y,r-4,-pi/2,-pi/2+q*T,edge,2.6)
  if(q>.8)dot(x,y,r-8,null,'#fff8ad',1.4)
  for(let i=0;i<8;i++){
   const a=i*T/8
   at(x,y,1,a,()=>{
    const f=r-4
    poly(dark,f-7,0,f+4,-5,f+4,5)
    poly(edge,f-5,0,f+3,-3,f+3,3)
    if(!db.lightFx)arc(0,0,r*(1-.79*q),.09,.45,edge+'ae',1.65)
   })
  }
  if(acid)poisonMark(x,y,.87+.19*q)
  else txt('!',x,y,21,light,4)
 }
 function mortar(z,q){
  circle(z.x,z.y,z.reach,q,true)
  // A separate ballistic arc reaches each locked target on the damage tick.
  const u=sat((q-.17)/.83)
  const pt=v=>[z.sx+(z.x-z.sx)*v,z.sy+(z.y-z.sy)*v-4*v*(1-v)*72]
  const [x,y]=pt(u)
  if(!u)return
  if(!db.lightFx){
   for(let j=1;j<9;j++){
    let v=u-.022*j
    if(v<0)break
    const [a,b]=pt(v)
    dot(a,b,8-j*.69,j%2?'#9adf2da6':'#b9ff4eaf')
   }
   glow(x,y,28,'#87fc28',.83)
   oval(z.x,z.y+5,5+7*u,2+2*u,'#07101d72')
  }
  dot(x,y,7+4*u,'#619a24',dark,2.2)
  dot(x,y,6+4*u,'#abed33','#f1ff97',1.2)
  dot(x-2,y-3,3.1,'#fbffd0')
 }
 function acidPool(b,outline){
  const {x,y,r}=b,q=sat((b.end-t)/3.2)
  if(outline){
   dot(x,y,r,null,dark,4.5);dot(x,y,r,null,hot,2.1)
   arc(x,y,r-3,-pi/2,-pi/2+T*q,'#daff65',2.5)
   return
  }
  const phase=3.2*(1-q)
  dot(x,y,r,'#273822da')
  glow(x,y,r*1.34,'#93e613',.84)
  for(let j=0;j<(db.lightFx?4:9);j++){
   const a=j*2.402,d=r*(.23+.46*(j%5)/4)
   const v=(phase*1.46+j*.341)%1
   let xx=x+cos(a)*d,yy=y+sin(a)*d
   oval(xx,yy,6+2*sin(a+phase*7),5,'#bcec375d')
   if(!db.lightFx){
    let sz=1.5+4*v
    dot(xx,yy-v*12,sz,'#4b991acc','#deff83',1)
    dot(xx-1,yy-v*12-1,sz*.36,light)
    if(v>.78)oval(xx,yy,8*v,3*v,null,'#e5ff7677',1)
   }
  }
  poisonMark(x,y,.74)
 }
 // Center the renderer on the visible segment of an infinitely long attack.
 // z.x/y are the original firing point. They must not follow a moving boss.
 function onAxis(z,draw){
  const dx=p.x-z.x,dy=p.y-z.y,ca=cos(z.a),sa=sin(z.a)
  if(Math.abs(dx*sa-dy*ca)>hypot(195,H/2)+98)return
  const origin=dx*ca+dy*sa,extent=hypot(195,H/2)+36
  at(z.x,z.y,1,z.a,()=>draw(origin-extent,origin+extent))
 }
 function wire(lo,hi,y,q,col){
  const path=[lo,y]
  for(let j=1;j<32;j++)path.push(lo+(hi-lo)*j/32,y+sin(j*36.23+q*6)*4.6+sin(j*19.3+q*12)*2)
  path.push(hi,y)
  line(col,3,...path);line('#ffdcff',1.15,...path)
 }
 function lane(z,v){
  const r=z.reach,flux=z.style===2,col=flux?'#ff89ef':'#ffcd57'
  onAxis(z,(lo,hi)=>{
   rect(lo,-r,hi-lo,r*2,'#720c3078')
   const level=1+v*(r-3)
   rect(lo,-level,hi-lo,level*2,flux?'#d03bfd47':'#ff541947')
   for(let s of [-1,1]){
    line(dark,5.8,lo,s*r,hi,s*r);line(hot,2.9,lo,s*r,hi,s*r)
    if(v>.8)line(light,1.35,lo,s*(r-3),hi,s*(r-3))
    if(!db.lightFx){
     const pos=v*50
     for(let u=Math.floor((lo-pos)/23)*23+pos;u<hi;u+=23)
      line(col,2.1,u,s*(r-3),u+5,s*(r-8))
    }
   }
   if(!db.lightFx&&flux)wire(lo,hi,0,v,'#a12bda')
   else line('#ffe386b8',1.3,lo,0,hi,0)
   const step=db.lightFx?100:74
   for(let j=0;j<2;j++){
    const s=j?1:-1,near=j?lo:-hi,far=j?hi:-lo
    const shift=(v*106)%step
    for(let x=Math.max(0,Math.ceil((near-shift)/step))*step+shift;x<far;x+=step)if(x>19){
     let p1=s*(x-6),p2=s*(x+3)
     line(dark,5,p1,-7,p2,0,p1,7)
     line(col,2.6,p1,-7,p2,0,p1,7)
    }
   }
  })
 }
 function railHit(f,u){
  const [base,rim,core]=themes[f.k],flux=f.k===2
  const j=sat(u*2.5),r=Math.max(.5,f.reach*(1-j*j))
  onAxis(f,(lo,hi)=>{
   c.globalAlpha=1-u
   if(j<1){
    line(base+'4f',r*3.3,lo,0,hi,0)
    line(base,2*r,lo,0,hi,0)
    line(rim,1.42*r,lo,0,hi,0)
    line(light,r*.57,lo,0,hi,0)
    for(let s of [-1,1])line(core,1.6,lo,s*r,hi,s*r)
   }
   if(flux&&!db.lightFx){
    wire(lo,hi,17-u*9,u*2,'#bb46ff')
    wire(lo,hi,-17+u*9,u*-2,'#ff4bb2')
   }
   const step=db.lightFx?72:34
   for(let i=Math.floor(lo/step);i<hi/step;i++){
    const x=i*step,sign=i%2?1:-1
    const k=sin(i*47.6),m=cos(i*13.5)
    const y=sign*(14+u*(31+16*m)),dx=k*u*36
    line(base,3,x+dx,y,x+dx*.78,y-sign*11*(1-u))
    line(core,1.3,x+dx,y,x+dx*.74,y-sign*8*(1-u))
    if(db.lightFx)continue
    if(flux)spark(x+dx,y,3+3*(1-u),light)
    else{
     poly(dark,x+dx-3,y,x+dx+2,y-4,x+dx+4,y+3)
     if(i%3===0)flame(x,sign*16,u+i*i*.07,33*(1-u)+7,33)
    }
   }
  })
 }
 function stain(f,u){
  const col=themes[f.k][1]
  onAxis(f,(lo,hi)=>{
   c.globalAlpha=.76*(1-u)
   for(let i=Math.floor(lo/32);i<hi/32;i++){
    const x=i*32,k=sin(i*61)*9
    line(dark,5,x,k,x+12,-k,x+32,sin((i+1)*61)*9)
    line(col,1.4,x,k,x+12,-k,x+32,sin((i+1)*61)*9)
    if(i%2===0)line(dark,1.7,x+12,-k,x+9,-k*2,x+18,-k*3)
   }
  })
 }
 function poisonHit(f,u){
  const {x,y,reach:r}=f,q=sat(u*4)
  c.save()
  c.globalAlpha=1-u
  glow(x,y,r*1.16,'#a9ea17',.74)
  if(u<.36){
   dot(x,y,q*r,null,'#60900d',7)
   dot(x,y,q*r,null,'#edff8d',2.5)
  }
  if(!db.lightFx){
   for(let j=0;j<9;j++){
    const a=T*j/9+.2,h=(1-u)*(21+14*cos(j*43))
    const d=r*(.28+u*.57)
    const xx=x+cos(a)*d,yy=y+sin(a)*d
    oval(xx,yy-h*.56,5+3*(1-u),Math.max(1,h*.6),'#92d829ce','#eaff79',1.4)
    dot(xx+2,yy-h*1.3,2.6,light)
   }
  }
  drops(x,y,1,u,17,r*1.14)
  c.restore()
 }
 function rush(){
  if(!op||!op.rush||!boss||boss.ice>t)return
  const r=op.rush,l=Math.max(0,Math.min(145,(.27-r.left)*690))
  at(boss.x,boss.y,1,atan2(r.vy,r.vx),()=>{
   soft(-l*.47,0,l,44,'#ff5d15',.87)
   for(let s of [-1,1]){
    poly('#e8341896',-l,29*s,15,s*37,22,s*16,-l*.6,17*s)
    line('#ffbd38',3,-l,30*s,18,27*s)
    for(let j=0;j<4;j++){
     let x=-l*(.13+j*.21)
     line('#fff18c',1.8,x,38*s,x+14,36*s)
     if(!db.lightFx)flame(x,24*s,t+.1*j,33,31)
    }
   }
  })
 }
 function siege(e){
  if(e.ice>t)return
  const q=sat(1-e.siege/1.05)
  line(dark,3,e.x,e.y,0,0);line('#ff664f',1.45,e.x,e.y,0,0)
  sigil(0,0,3,36-q*16,-q*pi,.5+.5*q)
  if(q>0){
   const x=e.x*(1-q),y=e.y*(1-q)-4*q*(1-q)*43
   if(!db.lightFx){
    const v=Math.max(0,q-.12)
    line('#ff552988',8,x,y,e.x*(1-v),e.y*(1-v)-4*v*(1-v)*43)
    glow(x,y,24,'#ff4924',.85)
   }
   dot(x,y,7,hot,dark,2);dot(x,y,4,light)
  }
  txt('炮击 '+Math.ceil(e.siege),e.x,e.y-65,13,light,3)
 }
 function meteor(b){
  const q=sat(1-(b.at-t)/1.21)
  circle(b.x,b.y,b.r,q,false)
  if(q<.59)return
  const h=(1-q)*750
  at(b.x+h*.4,b.y-h,1,.38,()=>{
   glow(0,0,28,'#ff5a21',.87)
   poly('#ff541eac',-12,0,-6,-52,0,-85,8,-47,12,1)
   if(!db.lightFx)flame(0,-20,t,68,40)
   poly(dark,-12,-3,-5,-12,7,-10,12,0,5,10,-9,9)
   line('#ffe180',2,-10,-2,1,1,5,9)
   arc(0,0,12,.12,pi,hot,2.5)
  })
 }
 function ground(){
  for(let f of transient){
   let u=sat((t-f.begin)/f.duration)
   if(f.kind==='rail'&&!db.lightFx)stain(f,u)
  }
  rush()
 }
 function top(){
  for(const f of transient){
   const {x,y,k}=f,u=sat((t-f.begin)/f.duration),q=1-u
   const [base,rim,core]=themes[k]
   if(f.kind==='rail'){railHit(f,u);continue}
   if(f.kind==='venom'){poisonHit(f,u);continue}
   if(!visible(x,y,96))continue
   if(f.kind==='salvo'){
    sigil(x,y,k,f.r+5+u*19,2*u,q)
    if(!db.lightFx)drops(x,y,k,u,10,f.r+31)
   }else if(f.kind==='siege'){
    glow(0,0,63,base,.89*q);drops(0,0,3,u,18,68)
    if(u<.5)dot(0,0,14+61*u,null,'#ffedab',2.3)
   }else{
    glow(x,y,26*q,base,.9)
    drops(x,y,k,u,6,32,f.a,2.8)
    if(f.kind==='hit')at(x,y,1,f.a,()=>{
     c.globalAlpha=q
     if(f.heavy){
      arc(0,0,9+26*u,pi*.41,pi*1.59,rim,6*q)
      arc(0,0,9+26*u,pi*.56,pi*1.44,light,2*q)
     }else for(let s of [-1,0,1]){
      const y=s*7
      poly(hot,-14+9*u,y-12,3,y,13+9*u,y+16,-3,y+2)
      line(core,1.7,-10+9*u,y-8,7+9*u,y+10)
     }
    })
   }
  }
 }
 function lanes(){
  for(let z of alerts)if(!z.fired&&!z.r)lane(z,sat(1-z.left/z.span))
 }
 function telegraphs(){
  for(let e of mobs)if(e.hp>0&&(e.elite||e===boss)){
   if(visible(e.x,e.y,88))charge(e)
   if(e.siege&&hypot(e.x,e.y)<=170)siege(e)
  }
  if(op)for(let b of op.acid)acidPool(b,true)
  if(!boss)return
  if(op&&op.spin>0&&!(boss.ice>t)){
   sigil(boss.x,boss.y,2,boss.r+8,t*1.9,.88)
   for(let i=0;i<4;i++){
    const a=t*1.9+i*pi/2
    spark(boss.x+44*cos(a),boss.y+44*sin(a),8,'#ffccfe')
   }
  }
  let active
  for(let z of alerts){
   if(z.fired)continue
   const q=sat(1-z.left/z.span)
   if(z.r)mortar(z,q)
   active=z
  }
  if(!active)return
  let q=sat(1-active.left/active.span),k=active.style
  const core=themes[k][2]
  const stopped=boss.ice>t
  sigil(boss.x,boss.y,k,58-12*q,q*2,.45+.51*q)
  if(!stopped&&!db.lightFx)for(let i=0;i<10;i++){
   const a=i*T/10+q*2.5,d=42+28*((1-q+i*.27)%1)
   spark(boss.x+cos(a)*d,boss.y+sin(a)*d,2+q*2,core)
  }
  if(stopped){
   dot(boss.x,boss.y,boss.r,'#71c9fd55','#abebff',2)
   txt('冻结',boss.x,boss.y,14,'#b7faff',4)
  }
 }
 return {reset,tick,style,cast,volley,approach,contact,shatter,castleHit,ground,top,lanes,rig,telegraphs,shot,acidPool,meteor}
}
