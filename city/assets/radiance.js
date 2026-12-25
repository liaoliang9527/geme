'use strict'
// Render-only accents. Every phase is tied to simulation time and every
// sprite is cached in one atlas. Never generate random numbers while drawing.
function createRadiance({texture,stamp,sat,soft,glow}){
 const tex=texture('radiance.png')
 const primary=['#28acff','#ff841b','#dc57ff','#10ffc8']
 const bright=['#9fffff','#ffe591','#ffbdff','#adffdc']
 const bone='#fffee5'
 let volley=null
 const traces=[]
 const full=()=>!db.lightFx
 const crowd=()=>demo<0&&(p.u[1]===5||pools.length>1)&&(p.u[2]===5||p.u[0]===5)
 function sprite(id,x,y,w,h,alpha=1){
  if(alpha<.015||w<.2||h<.2)return
  const old=c.globalAlpha
  c.globalAlpha=sat(alpha)*old
  if(tex&&tex.width)stamp(tex,id,4,192,x,y,w,h)
  else if(id<4)glow(x,y,w*.43,primary[id],.83)
  else if(id<8)oval(x,y,w*.405,h*.405,null,bright[id%4],1.3)
  else soft(x,y,w*.54,h*.51,primary[id%4],.72)
  c.globalAlpha=old
 }
 function star(i,x,y,d,a=1){
  sprite(i,x,y,d,d,a)
 }
 function cross(x,y,r,tint){
  const h=r*.19
  poly(tint,x-r,y,x-h,y-h,x,y-r*1.27,x+h,y-h,x+r,y,x+h,y+h,x,y+r*1.27,x-h,y+h)
 }
 function rim(i,x,y,r,rot,alpha,aspect=1){
  if(r<2||alpha<=0)return
  at(x,y,1,0,()=>{
   c.scale(1,aspect)
   c.rotate(rot)
   sprite(i+4,0,0,r*2.45,r*2.45,alpha)
  })
 }
 // Polar streaks have different drag and lifetimes. Each gets a fine
 // secondary core and progressively shrinks towards the end of its flight.
 function shower(x,y,i,u,r,n,rot,spread=T,fall=0){
  if(u<=0||u>=1)return
  c.save()
  const alpha=c.globalAlpha
  for(let j=0;j<n;j++){
   const k=(j*.61803399)%1,age=sat(u*1.24-.23*k)
   if(age<=0||age>=1)continue
   const a=rot+(j+.4*sin(j*27)-n*.5)*spread/n
   const reach=(.56+.44*k)*r,travel=(1-(1-age)**2.4)*reach
   const dx=cos(a),dy=sin(a),px=x+dx*travel,py=y+dy*travel+age*age*fall
   const tail=(1-age)*Math.min(r*.28,38)
   c.globalAlpha=alpha*(1-age**1.6)
   line(primary[i],1+3*(1-age),px,py,px-dx*tail,py-dy*tail)
   line(bone,1.3,px,py,px-dx*tail*.76,py-dy*tail*.76)
   if(j%3===0)star(i,px,py,28*(1-age)+6,.98)
   else cross(px,py,3.5*(1-age),bright[i])
  }
  c.restore()
 }
 function reset(){volley=null;traces.length=0}
 function laneTint(b){return b.hot?[2,0,1,3,2][b.lane+2]||0:1}
 function trailEnd(b){
  if(!full())return
  const d=Math.min(108,b.age*475-18)
  if(d<=0)return
  // Preserve only the last lit segment, not a projectile or a hitbox.
  traces.push({x:b.x,y:b.y,d,k:laneTint(b),rot:atan2(b.vy,b.vx),start:t})
  if(traces.length>16)traces.shift()
 }
 function afterglow(){
  for(const q of traces){
   const v=(t-q.start)/.205
   if(v<0||v>=1)continue
   at(q.x,q.y,1,q.rot,()=>{
    const l=q.d*(1-v*.59),intensity=(1-v)*(crowd()?.57:.93)
    sprite(8+q.k,-l/2,0,l,14+v*11,intensity)
    c.globalAlpha=intensity
    line(bright[q.k],1.3,-l*.83,0,0,0)
    for(let j=0;j<3;j++){
     const x=-l*(j+.5)/3,y=(j%2?1:-1)*(4+j+v*11)
     cross(x,y,3.4-2*v,bright[q.k])
    }
    star(q.k,0,0,55*(1-v)+25)
   })
  }
 }
 function fire(){
  volley={age:t,hot:p.u[0]===5,angle:aim,dual:!!Ops.active(1)}
 }
 function gun(){
  if(!full()||!volley)return
  afterglow()
  const {age,hot,angle,dual}=volley
  const u=(t-age)/(hot?.195:.15)
  if(u<0||u>=1)return
  for(let j=0;j<(dual?2:1);j++){
   const a=angle+j*pi
   at(p.x+(cos(a)<0?-2.5:2.5),p.y+7,1,a,()=>{
    const glowPower=1-u*u
    if(hot){
     if(!crowd()&&j===0){
      // Floating fins snap open as the five prismatic rounds diverge.
      for(let side of [-1,1])at(2,side*(25+6*u),1,side*.1,()=>{
       c.globalAlpha=sat(glowPower*1.55)
       const k=side>0?3:2
       sprite(8+k,-11,0,55,28)
       poly('#162d56',-19,-6,17,-3,24,0,9,5,-12,5)
       poly(bright[k],-14,-5,8,-3,21,0,0,2,-13,5,0,0)
       poly('#ffdb5e',-11,3,14,1,5,5,-16,7)
       line(white,1.4,-6,-3,10,-1,18,0)
       star(k,13,0,43)
       cross(13,0,5,bone)
      })
     }
     // A rotating, foreshortened ignition ring and a pair of light vanes.
     rim(0,30,0,12+14*u,t*5,glowPower,.99)
     for(let s of [-1,1]){
      at(27,s*9,1,s*(.52+.42*u),()=>{
       c.scale(1,s)
       sprite(12,7,1,48-12*u,20,.98*glowPower)
       c.globalAlpha=glowPower;line('#fff4b9',1.15,-5,1,7,-3,21,5)
      })
     }
     star(0,29,0,80-40*u,glowPower)
     sprite(1,30,0,34+22*u,28,glowPower)
    }else{
     rim(1,27,0,9+9*u,u*2,glowPower*.8,.86)
     star(1,27,0,65-27*u,glowPower)
    }
   })
  }
 }
 function tracer(b,run){
  if(!full())return
  const hot=b.hot,l=Math.min(hot?84:54,run-15)
  const q=sat(1-(run-22)/45),power=crowd()?.78:1
  if(l<4)return
  at(b.x+Math.sign(b.vx)*q*2.5,b.y+q*7,1,atan2(b.vy,b.vx),()=>{
   const i=laneTint(b)
   sprite(8+i,-l*.49,0,l,hot?34:23,power)
   if(hot&&!crowd()){
    const shift=sin(b.age*31)*4
    sprite(8+i,-l*.55,shift,l*.88,21,.88)
    for(let j=0;j<3;j++){
     let k=(b.age*4.3+j/3)%1
     cross(-k*l,(j%2?1:-1)*(4+3*k),1.4+2*(1-k),j%2?bone:'#adffff')
    }
   }
   star(i,0,0,hot?55:40,power)
  })
 }
 function contact(f){
  if(!full()||f.source>1)return
  const u=f.age/f.span,q=1-u,k=f.source?3:f.evolved?0:1
  const r=(f.crit?52:35)*(f.evolved?1.23:1)
  if(f.source===0){
   star(k,f.x,f.y,r*(1.2+q),q)
   if(f.evolved||f.crit)shower(f.x,f.y,k,u,r,crowd()?3:7,f.a,3.8,7)
  }else{
   at(f.x,f.y,1,f.a,()=>{
    sprite(8+k,0,0,21+58*u,19,1-u)
    c.rotate(pi*.45);sprite(10,0,0,21+47*u,16,1-u)
   })
   star(k,f.x,f.y,r*1.8,q)
  }
 }
 function world(){
  if(!full())return
  // A limited patch of ambient shadow increases local contrast on bright asphalt.
  if(p.u[1]||p.u[2]||p.u[3]||volley)soft(p.x,p.y,315,335,'#090629',.47)
  if(!p.u[1])return
  const r=64+9*p.u[7],max=p.u[1]===5,level=crowd()?.58:1
  if(max){
   rim(2,p.x,p.y,r+47,-t*1.85,.87*level)
   rim(3,p.x,p.y,r,t*2.45,.98*level)
   for(let j=0;j<8;j++){
    let a=j*pi/4-t*2.1,d=r+47+12*sin(t*4+j*2)
    cross(p.x+cos(a)*d,p.y+sin(a)*d,3+1.3*cos(j+t*6),bone)
   }
  }else{
   rim(0,p.x,p.y,r,t*1.45,.43)
  }
 }
 function blade(x,y,a,outer){
  if(!full())return
  const isMax=p.u[1]===5,k=isMax?(outer?2:3):0,dir=outer?-1:1
  const d=hypot(x-p.x,y-p.y)
  // Tiny stars ride the bend of each sweep, with opposing color and phase.
  const pulse=.5+.5*cos(a*3+t*2)
  const n=crowd()?2:isMax?6:3
  for(let j=0;j<n;j++){
   let v=((j+.25)/n+t*.93)%1,w=a-dir*v*.93
   const r=d+sin(j*11+w*5+t*1.8)*16
   const px=p.x+r*cos(w),py=p.y+r*sin(w)
   cross(px,py,(1-v)*3.5+1,j%2?bright[k]:bone)
  }
  at(x,y,1,a+(outer?pi:0),()=>{
   if(isMax){
    c.rotate(pi*.5)
    sprite(8+k,-20,1,55,22,.88)
    sprite(12+k,-12,1,43,25,.71)
    star(k,2,1,52+pulse*17,.96)
   }else{
    star(k,0,0,47,.9)
    rim(k,0,0,16,t*5,.96)
   }
  })
 }
 // Folded paired feathers fan out on impact. Anchors always stay at the
 // original target, so moving the camera never moves the cast with the hero.
 function wings(x,y,u,fire){
  const k=fire?1:2,open=sat(u*5.4),blink=sin(pi*sat(u))
  const wide=.48+open*.52
  const size=(fire?1.16:1)*(crowd()?.71:1)*wide
  const opacity=sat((1-u)*2.25)
  for(let side of [-1,1])at(x,y,size,0,()=>{
   c.scale(side,1)
   c.rotate(-.23-.52*blink+(fire?-.12:.03))
   const n=fire?6:5
   for(let j=n-1;j>=0;j--){
    const d=(fire?101:88)-j*8,h=22-j
    at(10,1+j*.68,1,.148*j*open+.22*(1-open),()=>{
     const shade=fire?(j===1||j===4?2:1):j%2===0?2:0
     sprite(12+shade,d*.5,-1,d+5,h,opacity)
     c.globalAlpha=opacity
     const dy=2.6*sin(10*u+j)+4
     poly(j%2?bright[k]:bone,1,1,d*.6,-5,d+9,dy,d*.61,-2)
     if(j===0||j===n-1)star(k,d,dy,27*opacity+8)
    })
   }
   c.globalAlpha=opacity
   line(bright[k],2.4,5,1,23,-14,51,-21,85,-12)
   line(bone,1.2,7,0,24,-13,51,-20,85,-11)
   cross(51,-20,6,bone)
  })
 }
 function thunder(f){
  if(!full())return
  const {age,evolved}=f,u=age/f.span,i=evolved?2:0
  const power=1-u**1.5
  for(let j=0;j<f.paths.length;j++){
   const {x,y,pts}=f.paths[j]
   const m=2*Math.floor(sat(u*1.8-j*.055)*(pts.length/2-1))
   if(m>0&&m<pts.length-2)star(i,pts[m],pts[m+1],37,power)
   star(i,x,y,(evolved?70:50)*(.65+.35*power),power*.94)
   if(!crowd()&&j%2===0)rim(i,x,y+5,11+22*u,u*3,power,.53)
   if(!evolved||crowd()||j%3!==0)continue
   at(x,y,1,0,()=>{
    const h=(42+30*cos(j*2))*(1-u*u)
    c.rotate(pi/2)
    sprite(10,-h*.42,0,h*1.12,22,power*.93)
    sprite(1,-h*.58,0,h*1.48,2,power)
   })
  }
  if(!evolved){
   for(const b of f.paths)if(b.root){
    rim(0,b.x,b.y,19+22*u,-u*2,power,.51)
    shower(b.x,b.y,0,u,58,7,-pi/2,4)
   }
   return
  }
  const {x,y}=f
  const h=Math.max(76,y-p.y+H*.5)
  // A pillar, two helices and a pair of silver-violet wings surround the seal.
  soft(x,y-h*.42,48,h*.85,'#903cff',power*.84)
  at(x,y,1,pi/2,()=>sprite(10,-h*.5,0,h,51,.92*power))
  c.save()
  c.globalAlpha=power*.82
  for(let side of [-1,1]){
   let points=[]
   for(let k=0;k<=26;k++){
    const v=k/26
    points.push(x+side*(14+7*sin(v*14+u*5))*sin(18*v-u*8)*sat(v*8),y-h*v)
   }
   line(side>0?'#ff8dff':'#47d4ff',2,...points)
   line('#effaff',.86,...points)
  }
  c.restore()
  wings(x,y,u,false)
  rim(2,x,y,51+13*sin(pi*u),-u*4,power,.45)
  star(2,x,y,117,power*.91)
  if(!crowd())shower(x,y,2,u,99,10,0)
 }
 function bombTrail(f,x,y,rotation){
  if(!full())return
  const hot=f.evolved,u=f.elapsed/f.flight
  const w=hot?126:44
  at(x,y,1,rotation,()=>{
   sprite(9,-w*.45,0,w,hot?78:29,.96)
   if(hot){
    sprite(10,-67,-7,105,45,.69)
    for(let j=0;j<2;j++){
     const dy=j?1:-1
     sprite(13,-50,dy*17,105,29,.91)
    }
   }
   star(1,0,0,hot?79:41)
  })
  if(hot)rim(1,f.x,f.y,36+13*(1-u),u*4,.9,.58)
 }
 function firePool(f){
  if(!full())return
  const {x,y,age,r,evolved,seed}=f
  const q=sat(f.life/.72)*sat(age*4),strength=q*(pools.length>1?.71:1)
  rim(1,x,y,r,seed+age*1.32,strength*(evolved?1:.67))
  if(!evolved){
   star(1,x,y,r*.93,q*.7)
   return
  }
  const old=age>1.2&&pools.length>1
  const n=old?2:4
  // The luminous curls drift around a stationary damage boundary.
  for(let i=0;i<n;i++){
   const v=i*T/n+seed+age*1.63
   let px=x+cos(v)*r*.78,py=y+sin(v)*r*.78
   at(px,py,1,v+pi/2,()=>{
    sprite(13,0,-1,r*.88,r*.37,strength*.93)
    sprite(9,0,1,r*.91,r*.34,strength)
    star(1,r*.39,3,r*.49,strength)
   })
  }
  if(old)return
  rim(1,x,y,r*.58,-age*2,strength*.8)
  star(1,x,y,r*(.95+.2*sin(9*age)),strength)
  for(let j=0;j<12;j++){
   const a=seed+j*2.414+age*.58,v=(j*.37+age*.83)%1
   const xx=x+cos(a)*r*.87+v*11,yy=y+sin(a)*r*.87-v*63
   line('#ff8e26',1.6,xx,yy,xx-2,yy+6)
   cross(xx,yy,(1-v)*4.5,bone)
  }
 }
 function eruption(f){
  if(!full())return
  const {x,y,r,big,evolved,age}=f,u=age/f.span
  const wave=sat(u*2.5),alpha=1-u*u
  const radius=r*(1-(1-wave)**3)
  rim(1,x,y,radius,u*2.3,alpha)
  if(big){
   const r2=r*(1-(1-u)**4)
   rim(2,x,y,r2*.86,-u*2.2,alpha*.82)
   const d=sat((u-.12)*1.47)
   rim(1,x,y,r*(1-(1-d)**3)*.78,-u,alpha)
   shower(x,y,1,u,245,32,.71,T,58)
   shower(x,y,2,sat(u*1.16-.07),193,19,2.5,T,73)
   for(let j=0;j<10;j++){
    let a=j*T/10+.2+u*.35
    star(j%2?1:2,x+cos(a)*r2*.86,y+sin(a)*r2*.86,74,alpha)
   }
   sprite(1,x,y,368,64,alpha)
  }else if(evolved){
   const h=14+76*(1-(1-u)**2),lift=y-h
   wings(x,lift,u,true)
   at(x,lift,1,pi/2,()=>sprite(9,h*.5,0,h*1.32,46,alpha))
   at(x,lift,.75+.25*sin(u*pi),0,()=>{
    c.globalAlpha=alpha
    poly('#ff6318',0,-28,12,-8,6,9,0,29,-6,9,-12,-8)
    poly('#fff089',0,-20,8,-7,0,18,-8,-7)
    star(1,0,-1,80)
    cross(0,-4,12,bone)
   })
   shower(x,y,1,u,r*1.14,18,-pi/2,3.6,24)
  }else shower(x,y,1,u,r*1.15,11,-pi*.5,4.7,14)
  star(1,x,y,Math.min(r*1.97,230),alpha*.85)
 }
 function dash(ghosts){
  if(!full()||!ghosts.length)return
  const start=ghosts[0],a=atan2(p.y-start.y,p.x-start.x)
  const d=hypot(p.x-start.x,p.y-start.y),fade=sat(d/45)
  at(p.x,p.y,1,a,()=>{
   sprite(9,-d*.54,0,d*1.39,54,.98*fade)
   for(let side of [-1,1]){
    sprite(13,-d*.47,side*16,d*1.23,20,fade)
    sprite(10,-d*.49,side*25,d*1.16,16,fade*.78)
   }
   star(1,6,0,73,fade)
  })
 }
 function frost(g){
  if(!full())return
  const u=sat(1-g.left/.48),d=(1-(1-u)**2)*215
  rim(0,g.x,g.y,d,t*1.3,1-u**3)
  rim(3,g.x,g.y,d*.72,-t*1.7,1-u*u)
  for(let i=0;i<12;i++)at(g.x,g.y,1,i*T/12,()=>{
   sprite(8,d*.6,0,d*.87,19,1-u)
   star(0,d,0,51,1-u*u)
  })
 }
 function beam(z){
  if(!full())return
  const dy=z.ty-z.y+7,dx=z.tx-z.x,l=hypot(dx,dy),q=sat(z.left/.105)
  at(z.x,z.y-7,1,atan2(dy,dx),()=>{
   sprite(11,l/2,0,l,34,q)
   if(l>24)for(let s of [-1,1]){
    const waves=[]
    for(let i=0;i<=14;i++){
     let v=i/14
     waves.push(l*v,s*sin(v*12-t*36)*sin(v*pi)*6)
    }
    line('#6bfff6',.9,...waves)
   }
   star(3,l,0,72,q)
   rim(3,0,0,21,t*6,q)
   star(3,l*(1-q),0,29,.9)
  })
 }
 function ascend(k,u){
  if(!full())return
  const i=[0,3,2,1][k]
  const r=112*(1-(1-u)**3)
  rim(i,p.x,p.y,r,u*1.8,1-u*u)
  for(let j=0;j<8;j++){
   const a=T*j/8+u*.8
   let z=p.y+sin(a)*r-55*u,x=p.x+cos(a)*r
   at(x,z,1,-pi/2,()=>sprite(8+i,0,0,63,21,1-u))
   star(i,x,z-27,49,1-u)
  }
 }
 return {reset,fire,gun,world,trailEnd,laneTint,tracer,contact,blade,thunder,bombTrail,firePool,eruption,dash,frost,beam,ascend}
}
