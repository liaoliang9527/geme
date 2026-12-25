'use strict'
const Routes=(()=>{
 const maps=[
  ['霜晶峡谷','循箭头回收 8 枚冰晶','#89edff','#335570',8],
  ['森海遗迹','依次驻守三座祭坛','#91ffc4','#254c49',3],
  ['赤砂矿坑','猎杀 4 名标记精英','#ffcd78','#714938',4],
  ['熔岩裂谷','躲避陨石，生存 95 秒','#ff875a','#4c303e',95],
  ['云上航道','护送飞船累计 60 秒','#96c9ff','#3b4a78',60],
  ['虚空之门','连续击破三位首领','#e899ff','#382954',3]
 ]
 let run
 const active=()=>stage>=3&&!op&&demo<0
 const data=()=>maps[stage-3]
 function reset(){
  run={n:0,hold:0,next:0,rockAt:3,rocks:[],wave:12,goal:null}
  if(stage<3)return
  if(stage===4)run.goal={x:100,y:-159}
  if(stage===5||stage===8)run.next=stage===5?12:25
 }
 function victory(){
  if(!db.routes)db.routes={}
  db.routes[stage]=(db.routes[stage]||0)+1
 }
 function area(){return stage<3?stage:stage===8?Math.min(2,run.n):stage%3}
 function slain(e){
  if(!e.marked)return
  run.n++;run.next=t+(stage===5?15:9)
  if(e===boss){boss=null;alerts=[];shots=shots.filter(b=>!b.bad);magnet=2}
  if(run.n>=data()[4])return finish(true)
  p.hp=Math.min(p.max,p.hp+25);toast('目标击破  ·  回复 25 生命')
 }
 function tick(dt){
  const r=run,n=r.n
  if(stage===3){
   if(!r.goal&&t>=r.next){
    const a=n*2.4-.9
    r.goal={x:p.x+340*cos(a),y:p.y+340*sin(a)}
   }
   if(r.goal&&dist(p,r.goal)<32){
    scatter(r.goal,data()[2],10);r.goal=null;r.next=t+6;r.n++;magnet=1.6
    p.hp=Math.min(p.max,p.hp+9)
   }
  }else if(stage===4){
   if(dist(p,r.goal)<=81){
    r.hold+=dt
    if(r.hold>=8){
     r.n++;r.hold=0;magnet=2
     r.goal={x:r.goal.x+(n?380:-320),y:r.goal.y+(n?210:310)}
     if(r.n<3)toast('祭坛已点亮  ·  前往下一座')
    }
   }
  }else if(stage===5||stage===8){
   if(t>=r.next){
    const big=stage===8
    spawn(big?3:2,-pi/2,205,!big)
    const e=mobs[mobs.length-1]
    e.marked=true;e.hp=e.max=big?[1800,4400,8800][n]:[550,1500,3200,6100][n]
    e.speed=big?55+n*9:46+n*7
    burstClock=1.2;r.next=Infinity
    toast(big?bosses[n]+' 来袭':'悬赏目标出现')
   }
  }else if(stage===6){
   r.n=Math.floor(t)
   if(t>=r.rockAt){
    r.rockAt=t+2.2-.009*t
    for(let i=0;i<3+Math.floor(t/32);i++){
     const a=t+i*2.4,d=i?94+12*i:0
     r.rocks.push({x:p.x+d*cos(a),y:p.y+d*sin(a),r:46,at:t+1.21})
    }
   }
   for(let b of r.rocks)if(t>=b.at){
    VFX.detonate(b.x,b.y,b.r,false)
    if(dist(b,p)<b.r)hurt(14)
    if(mode!=='play')return
    for(let e of mobs)if(dist(b,e)<b.r+e.r)hit(e,100,5)
   }
   r.rocks=r.rocks.filter(b=>b.at>t)
  }else{
   const v=r.n
   r.goal={x:185*sin(v*.31),y:-v*42+45*sin(v*.58)}
   if(dist(p,r.goal)<=104)r.n+=dt
  }
  if(r.n>=data()[4])return finish(true)
  if(t>=r.wave&&mobs.length<96){
   r.wave=t+13
   const a=t*2.4
   for(let j=0;j<8;j++){
    const angle=stage===4?a+j*T/8:stage===7?-pi/2+(j-4)*.16:a+j*.14
    spawn(stage===5?2:stage===6?0:1,angle,263)
   }
  }
  if(spawnIn<=0&&mobs.length<116){
   spawnIn=Math.max(.21,.48-t*.0028)
   const late=Math.min(.18,Math.max(0,t-35)*.0025)
   for(let j=0;j<1+Math.min(3,Math.floor(t/30));j++){
    const v=random()
    spawn(v<(stage===5 ? .24 : .11)+late?2:v<(stage===3 ? .59 : .33)+late*.8?1:0)
   }
  }
  if(stage!==5&&stage!==8&&t>=nextElite){
   spawn(2,-pi/2,192,true);nextElite+=31
  }
 }
 function tile(k,x,y,col){
  c.save();c.translate(x,y)
  const shade='#0b15295c',lit=col+'60'
  if(k===0){
   poly(shade,-44,24,6,-17,44,15,19,31)
   for(let a of [-1,0,1])at(a*16,9,1,a*.39,()=>{
    let h=a?29:52
    poly('#6ed5ff59',-10,5,-8,-h+11,0,-h,10,-h+13,9,7,0,13)
    poly('#c4ffff80',-8,-h+11,0,-h,0,12,-6,2)
   })
   line(lit,1,18,25,57,41,44,57,80,62)
  }else if(k===1){
   bar(-34,-32,68,68,10,shade,lit,2);dot(0,2,18,null,lit,3)
   for(let j=0;j<7;j++)at(-24,22,1,j*.9,()=>oval(0,-17,6,16,j%2?'#477e62':'#385d45',shade,1))
  }else if(k===2){
   for(let i=0;i<3;i++)arc(0,0,39+i*9,.2,2.3,lit,1)
   for(let i=0;i<3;i++)at(17*i-18,12*sin(i*5),1,i,()=>{
    poly(shade,-17,-6,-6,-18,14,-9,16,12,-4,21,-18,10)
    poly('#cf8050',-15,-10,-5,-21,12,-12,13,5,-9,10)
    poly('#ffc27599',-15,-10,-5,-21,12,-12,0,-7)
   })
  }else if(k===3){
   for(let [w,v] of [[13,shade],[5,'#ff572a9a'],[1,'#ffc363']])line(v,w,-83,-57,-45,-22,-13,-25,20,18,58,12,88,46)
   line(lit,3,-8,-19,-25,18,-45,17,-58,33)
  }else if(k===4){
   for(let i=0;i<6;i++)dot(18*i-45,12*cos(i*7),18+12*sin(1+i*.45),'#badfff18')
   for(let i=0;i<2;i++)line(lit,3,-14,34+i*9,0,24+i*9,14,34+i*9)
  }else{
   for(let i=0;i<3;i++)at(0,0,1,i*pi/3,()=>oval(0,0,48,18,null,lit,1))
   dot(0,0,16,shade,lit,2);dot(0,0,5,lit)
  }
  c.restore()
 }
 function floor(){
  const [,,col,bg]=data(),k=stage-3
  rect(p.x-220,p.y-H/2,440,H,bg)
  for(let i=Math.floor((p.x-310)/218);i*218<p.x+300;i++)
   for(let j=Math.floor((p.y-H/2-120)/212);j*212<p.y+H/2+110;j++){
    const x=i*218+44*sin(j*15),y=j*212+28*cos(i*9)
    tile(k,x+89,y+60,col)
    for(let l=0;l<10;l++)dot(x+96*cos(l*27),y+97*sin(l*41),l%3+1,col+'33')
   }
  const g=run.goal
  if(!g)return
  const {x,y}=g,r=stage===3?32:stage===4?81:104
  dot(x,y,r,col+'21',ink,5);dot(x,y,r,null,col,2)
  if(stage===3){
   at(x,y+4*sin(t*5),1,0,()=>{
    poly(ink,-19,0,0,-28,19,0,0,28);poly(col,-15,0,0,-23,15,0,0,23);poly(white,-14,0,0,-22,0,6)
   })
  }else if(stage===4){
   for(let j=0;j<8;j++)dot(x+66*cos(j*pi/4),y+66*sin(j*pi/4),4,j<Math.floor(run.hold)?gold:ink)
   arc(x,y,75,-pi/2,-pi/2+T*run.hold/8,gold,5)
   at(x,y,1,t*.4,()=>bar(-22,-22,44,44,4,ink,col,3))
  }else{
   at(x,y,1,0,()=>{
    poly('#ffbf44',-6,18,0,32+4*sin(t*23),6,18)
    poly(ink,-27,19,-18,-5,0,-32,18,-5,27,19,0,24)
    poly(white,-22,14,0,-26,22,14,0,8)
    bar(-10,-9,20,27,8,col,ink,3);dot(0,-1,6,ink)
   })
  }
 }
 function top(){
  for(let b of run.rocks)VFX.hostile.meteor(b)
  const g=run.goal||mobs.find(e=>e.marked&&e.hp>0)
  if(!g)return
  const dx=g.x-p.x,dy=g.y-p.y,s=Math.max(1,Math.abs(dx)/155,Math.abs(dy)/(H/2-178)),col=data()[2]
  if(g.marked)dot(g.x,g.y,g.r+7,null,col,3)
  if(s>1)at(p.x+dx/s,p.y+dy/s,1,atan2(dy,dx),()=>{
   dot(0,0,17,ink,col,2);poly(col,-6,-9,11,0,-6,9,-2,0)
  })
 }
 function hud(){
  const r=run,[name,hint,col,,max]=data()
  const target=mobs.find(e=>e.marked&&e.hp>0)
  let info=hint
  if(stage===3&&!r.goal)info='下一枚冰晶  '+Math.ceil(r.next-t)+' 秒'
  if(stage===4)info=(dist(p,r.goal)<=81?'驻守中  ':'进入光圈驻守  ')+r.hold.toFixed(1)+' / 8 秒'
  if(stage===7&&r.goal)info=dist(p,r.goal)<=104?'护送中 · 留在光圈内':'飞船停靠 · 回到光圈内'
  if(stage===5||stage===8)info=target?(boss?bosses[r.n]:'悬赏精英')+'  '+Math.ceil(target.hp/target.max*100)+'%':'迎战倒计时  '+Math.max(0,Math.ceil(r.next-t))+' 秒'
  const symbol=target?'danger':['gem','flag','target','star','ship','danger'][stage-3]
  UI.objective(symbol,name,info,Math.min(max,Math.floor(r.n))+'/'+max,
   target?target.hp/target.max:(r.n+r.hold/8)/max,target?'#ff7762':col,target?8:max<=8?max:0)

 }
 return {goal:()=>run.goal,maps,reset,active,data,victory,area,slain,tick,floor,top,hud}
})()
