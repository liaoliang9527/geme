'use strict'
function createLoadout(A){
 const {bag,kind,tone,family,hue,grant,randomInt,rnd,today}=A
 function begin(){
  Object.assign(p,{trail:[],trailAt:0,stash:[],pillars:[],fxKit:[],procAt:family.map((_,i)=>3+i*.52),ultAt:6,arcAt:0,healAt:0,shield:0,nextGift:60,points:0})
 }
 function grade(){
  const tier=op?op.id===3?Math.min(8,Math.floor(t/30)):2+op.id*2:p.daily?4:stage
  const r=rnd()
  return tier<2?r<.06?2:r<.3?1:0:tier<4?r<.07?3:r<.42?2:1:tier<8?r<(tier>=6?.09:.03)?4:r<.4?3:2:r<.012?5:r<.27?4:3
 }
 function drop(e){
  if(demo>=0)return
  const bossDrop=e===boss
  if(!bossDrop&&!e.elite&&rnd()>.004)return
  const q=grade(),id=randomInt(36)
  if(bossDrop){
   const slot=Math.floor(id/6),resKind=['coin','stone','wash'][randomInt(3)]
   p.stash.push({id,q,chest:true,kind:'gear',slot,resKind})
   p.pillars.push({x:e.x,y:e.y,q,id,start:t,chest:true,slot,resKind})
  }else{
   p.stash.push({id,q,chest:false})
   p.pillars.push({x:e.x,y:e.y,q,id,start:t,chest:false})
   if(q>=4)toast(A.tiers[q]+' · '+A.titles[id])
  }
 }
 function settle(ok){
  const a=bag(),first='s'+stage
  let keys=0,core=0,stone=Math.floor(kills/20),wash=Math.floor(kills/100)
  if(ok&&p.daily&&a.day!==p.daily.day){
   a.day=p.daily.day
   const index=p.daily.day%3
   for(let i=0;i<3;i++)p.stash.push({id:(index===0?0:index===1?1+randomInt(5):randomInt(6))*6+randomInt(6),q:3})
   if(index===2){stone+=85;wash+=15}
   keys+=3;core++
  }else if(ok&&!op&&!p.daily&&!a.first[first]){
   a.first[first]=1;p.stash.push({id:randomInt(36),q:Math.min(4,2+Math.floor(stage/3))});keys+=2
  }
  if(ok&&op&&op.id!==3)p.stash.push({id:randomInt(36),q:grade()})
  if(ok&&(!op||op.id!==3||t>=60)){keys++;wash+=2;a.runs++}
  if((ok&&!op&&stage>=6||op&&op.id===3&&t>=120)&&rnd()<.3)core++
  let best=-1
  for(let d of p.stash){
   if(d.chest){
    keys++
    A.addChest(d.kind||'gear',d.q,d.slot!==undefined?d.slot:Math.floor(d.id/6))
    if(d.resKind)A.addChest(d.resKind,d.q)
   }else grant(d.id,d.q)
   best=Math.max(best,d.q)
  }
  a.stone+=stone;a.wash+=wash;a.keys+=keys;a.core+=core
  p.summary={best,stone,wash,keys,core}
 }
 function daily(){
  const day=today()
  if(bag().day===day)return toast('今日副本已完成')
  stage=day%3;start();p.daily={day};nextElite=16
 }
 function tick(dt){
  if(demo>=0&&demo<10)return
  if(op&&op.id===3&&t>=p.nextGift){p.nextGift+=60;const q=grade();p.stash.push({id:randomInt(36),q,chest:true,kind:'gear',slot:randomInt(6),resKind:['coin','stone','wash'][randomInt(3)]});toast('生存宝箱已存入背包')}
  p.pillars=p.pillars.filter(b=>{
   const age=t-b.start
   if(b.chest){
    if(age>.7&&hypot(p.x-b.x,p.y-(b.y+6))<56){
     ring(b,130,gold);scatter(b,gold,16);chestFanfare()
     popup(p,'宝箱已收入背包!',gold,17)
     toast('获得 '+A.tiers[b.q]+A.slots[b.slot]+'宝箱 与资源宝箱')
     return false
    }
    return true
   }
   return age<12&&!(age>.45&&dist(b,p)<44)
  })
  p.fxKit=p.fxKit.filter(b=>t-b.start<b.life)
  const enemies=mobs.filter(e=>e.hp>0&&dist(e,p)<270)
  for(let e of enemies)if(e.burn>t&&e.nextBurn<=t){e.nextBurn=t+.45;hit(e,19,3,false)}
  for(let i=0;i<6;i++){
   if(p.proc[i]&&t>=p.procAt[i]){
    p.procAt[i]=t+Math.max(3.6,10.2-p.proc[i]);cast(i,1.15+p.proc[i]*.36,enemies)
   }
   if(p.set[i]===6&&i!==4&&i!==3&&t>=p.ultAt){
    p.ultAt=t+7;cast(i,5.2,enemies,true)
   }
  }
  if(p.set[4]>=4&&t>=p.shield){p.shield=t+8.5;p.ward=true}
 }
 function visual(i,x,y,r,life=.48,a=0,style='pulse'){
  p.fxKit.push({i,x,y,r,start:t,life,a,style})
  if(p.fxKit.length>40)p.fxKit.shift()
 }
 function cast(i,n,enemies,full=false){
  const r=full?500:205
  visual(i,p.x,p.y,Math.min(255,r),.7)
  popup(p,full?A.sets[i][2]:A.spells[i],hue[i],15)
  if(i===3){p.hp=Math.min(p.max,p.hp+Math.ceil(5*n));p.fury=t+2}
  else if(i===4){p.ward=true;p.inv=Math.max(p.inv,.24*n)}
  else if(i===2){
   const list=enemies.slice(0,Math.ceil(3*n))
   if(list.length)VFX.strike(list,full)
   for(let e of list)hit(e,36*n,2,false)
  }else{
   for(let e of (full?mobs:enemies))if(e.hp>0&&(full||dist(e,p)<=r)){
    if(i===1)e.ice=t+(full?2.6:.65*n)*(p.set[1]>=2?1.9:1)
    if(i===5&&!e.elite&&e!==boss){e.x=p.x+(e.x-p.x)*.38;e.y=p.y+(e.y-p.y)*.38}
    if(i===0&&full&&dist(e,p)<250&&p.fxKit.length<18){visual(0,e.x,e.y,48,.52,0,'meteor')}
    hit(e,n*32,i===0?3:5,false)
   }
  }
 }
 function onHit(e,crit,damage,source){
  if(demo>=0&&demo<10)return
  if(p.healAt<=t&&(p.v[7]||crit&&p.set[3]>=4)){
   p.healAt=t+.15;p.hp=Math.min(p.max,p.hp+Math.min(7,Math.ceil(damage*p.v[7]/100))+(crit&&p.set[3]>=4?4:0))
  }
  if(source!==0)return
  if(p.set[0]>=4){e.burn=t+3;if(!e.nextBurn)e.nextBurn=t+.42}
  if(p.set[1]>=4&&random()<.26)e.ice=t+1.15
  if(p.set[2]>=4&&t>=p.arcAt){
   p.arcAt=t+.65;const list=mobs.filter(b=>b!==e&&b.hp>0&&dist(b,e)<185).slice(0,5)
   if(list.length)VFX.strike(list,false)
   for(let b of list)hit(b,48,2,false)
  }
 }
 function protect(){
  if(demo>=0&&demo<10)return false
  if(p.ward){p.ward=false;p.inv=.55;visual(4,p.x,p.y,62);return true}
  if(p.v[8]&&random()<p.v[8]/100){p.inv=.3;popup(p,'闪避',mint,13);return true}
  return false
 }
 function revive(){
  if(p.set[4]===6&&!p.revived){p.revived=true;p.hp=Math.ceil(p.max*.75);p.inv=3.5;visual(4,p.x,p.y,210);popup(p,'不灭复苏',gold,18);return true}
 }
 const weapon=()=>(demo<0||demo>=10)&&p.kit[0]?kind(p.kit[0]):-1
 function shot(b){
  const w=weapon()
  if(w<0)return
  b.w=w;b.epic=p.kit[0].q===5
  if(w===1||w===2||p.set[5]>=4)b.pierce=new Set()
  if(w===4){b.vx*=.72;b.vy*=.72}
 }
 function fire(target,n){
  const w=weapon(),epic=w>=0&&p.kit[0].q===5
  if(w===3)p.shot*=.72
  if(w===4)p.shot*=1.38
  if(w===0)shoot(p,aim+pi,475,false)
  if(epic&&(w===0||w===1||w===3))for(let i of [-2,-1,1,2])shoot(p,aim+i*.26,475,false)
  if(w===5||w===2){
   const reach=w===2||epic?410:135
   const angle=Ops.active(1)?[aim,aim+pi]:[aim]
   for(let a of angle){
    visual(w,p.x,p.y,reach,.22,a,w===5?'blade':'beam')
    for(let e of mobs){
     const x=e.x-p.x,y=e.y-p.y,f=x*cos(a)+y*sin(a),d=Math.abs(x*sin(a)-y*cos(a))
     if(w===2?f>0&&f<reach&&d<e.r+(epic?19:7):dist(e,p)<reach&&f>0)hit(e,(epic?2:1)*(18+6*p.u[0])*Math.sqrt(n),0)
    }
   }
   if(w===2||epic||dist(target,p)<=reach)return true
  }
  return false
 }
 function impact(b,e){
  if(b.w===1)e.ice=t+(b.epic?.68:.2)*(p.set[1]>=2?1.9:1)
  if(b.w===4){
   const r=b.epic?102:63
   visual(0,b.x,b.y,r);VFX.detonate(b.x,b.y,r,false)
   for(let other of mobs)if(other!==e&&dist(other,e)<r)hit(other,23,3,false)
   if(b.epic){
    const next=mobs.find(other=>other.hp>0&&dist(other,e)>r&&dist(other,e)<200)
    if(next){visual(0,next.x,next.y,76);for(let other of mobs)if(dist(other,next)<76)hit(other,36,3,false)}
   }
  }
 }
 function homeShot(b){
  if(b.w!==3||!b.epic)return
  let best=165,target
  for(let e of mobs)if(e.hp>0&&dist(e,b)<best){target=e;best=dist(e,b)}
  if(target&&best){b.vx=(target.x-b.x)*475/best;b.vy=(target.y-b.y)*475/best}
 }
 function draw(){
  if(demo>=0&&demo<10)return
  if(!db.lightFx&&p.kit[5])for(let v of p.trail){
   const f=1-(t-v.t)/.47
   if(f>0)for(let d of [-1,1])oval(v.x+d*6,v.y+17,4*f,2*f,hue[kind(p.kit[5])]+'ab')
  }
  for(let b of p.pillars){
   const {x,y,q}=b,col=tone[q],age=t-b.start
   if(b.chest){
    if(mode==='end'&&bossFall&&!bossFall.opened)continue
    if(age>=.68)drawGoldenChest(x,y,age-.68,'走近拾取')
    continue
   }
   if(Math.abs(x-p.x)>235||Math.abs(y-p.y)>H/2+120)continue
   const h=42+q*10
   rect(x-6,y-h,12,h,grad(y-h,y,col+'00',col+'b0'))
   oval(x,y,16,6,col+'44',col,1.5)
   if(q>=4&&age<.7)oval(x,y,age*95,age*45,null,col,2)
   if(q===5)for(let j=0;j<6;j++)dot(x+22*cos(j*pi/3+t),y+10*sin(j*pi/3+t),2,col)
   if(q>=3&&!db.lightFx)for(let j=0;j<6;j++)dot(x+12*cos(j*9+t),y-(j*19+age*38)%h,1.8,col)
   Forge.icon(b.id,x,y-13+sin(age*4)*2,.48)
  }
  if(p.ward)dot(p.x,p.y,31,'#ffcd341c',gold,2)
  for(let b of p.fxKit){
   const u=(t-b.start)/b.life,col=hue[b.i]
   at(b.x,b.y,1,b.a,()=>{
    c.globalAlpha=1-u
    if(b.style==='blade'){arc(0,0,b.r*.77,-1.55,1.55,col,12);arc(0,0,b.r*.77+4,-1.55,1.55,white,3)}
    else if(b.style==='beam'){line(col,p.kit[0]&&p.kit[0].q===5?24:10,0,0,b.r,0);line(white,4,0,0,b.r,0)}
    else{
     if(b.style==='meteor')line(col,8,0,0,45*(1-u),-120*(1-u))
     if(b.i===5)dot(0,0,62*(1-u),'#120d28bd',col,4)
     dot(0,0,b.r*Math.sqrt(u),col+'19',col,3)
     for(let i=0;i<8;i++)arc(0,0,b.r*u*.76,i*pi/4+u,i*pi/4+u+.46,white,2)
    }
   })
  }
 }
 return {begin,drop,settle,daily,tick,onHit,protect,revive,shot,fire,impact,homeShot,draw,weapon}
}
