'use strict'
// Challenge runs share the main combat simulation, but never write campaign progress.
let op=null
const Ops=(()=>{
 const scenarios=[
  {name:'信标保卫战',color:'#64f4e2',time:75,hint:'守住信标 75 秒，拾取电池修复',short:'挡住 5 波进攻，保护中央信标'},
  {name:'街巷营救',color:'#ffbf51',time:70,hint:'在黄圈停留 2 秒，再领人回车旁',short:'70 秒内将 4 人带到救援车'},
  {name:'首领连战',color:'#ff807e',time:100,hint:'100 秒击败三名首领，战间可改装',short:'连续击败三名首领'},
  {name:'无尽狂潮',color:'#c5a2ff',time:0,hint:'留在安全区，每分钟迎战新首领',short:'躲开毒雾，暂停可带奖励撤离'}
 ]
 const kits=[
  {name:'疾风',skill:'突进',color:'#ffd05b',cd:4.8,hint:'旋轮开局 · 沿移动方向冲刺，沿途免伤'},
  {name:'霜电',skill:'冰环',color:'#80e2ff',cd:8,hint:'雷击开局 · 冰冻周围敌人，清除弹幕'},
  {name:'工程',skill:'炮台',color:'#81f5b0',cd:12,hint:'燃烧罐开局 · 就地架设自动炮台，持续 9 秒'}
 ]
 const modules=[
  ['穿甲弹','子弹穿透一个目标，继续飞行',0],
  ['双向火力','每次开枪时，向背后追加一轮齐射',4],
  ['战地包扎','每击破 12 个敌人，恢复 10 点生命',8],
  ['急速充能','主动技能立即就绪，冷却缩短 35%',6],
  ['脉冲护盾','抵挡一次伤害，每 12 秒重新充能',10],
  ['静电场','每 5 秒放电，击退身边的敌人',2]
 ]
 const events=[
  ['陨石雨','躲开红圈，落石也能击伤敌人','#ff9874'],
  ['极限连射','装填时间减半，拾取范围扩大','#ffda70'],
  ['分裂感染','紫色敌人倒下时会分裂成小怪','#deb3ff'],
  ['寒潮','敌人移动减慢，消灭它们的好机会','#83eaff'],
  ['疾行尸潮','快跑！高速敌人从两侧涌入','#ff9181']
 ]
 const center={x:0,y:0}
 let selected=0,kit=0
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
 const clockText=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0')
 const dist0=q=>hypot(q.x,q.y)
 const best=id=>db.records&&db.records[id]||0
 function bestText(id,v=best(id)){
  if(!v)return '暂无记录'
  if(id===0)return '耐久 '+v+'%'
  return (id===3?'坚持 ':'最快 ')+clockText(v)
 }
 function area(){return op?op.id===2?Math.min(2,op.cleared):op.id===0?0:op.id===1?1:(2+op.cleared)%3:Routes.area()}
 function difficulty(){
  if(op){
   if(op.id===3)return t/48+Math.pow(Math.max(0,t-120)/90,1.35)
   return op.id===2 ? .45 : t/95
  }
  return stage<=2?stage:2+(stage-2)*(.08+.2*Math.min(1.5,t/55))
 }
 function event(id){return !!op&&op.event===id&&t<op.eventEnd}
 function active(slot){return !!op&&op.mods.includes(slot)}
 function cooldown(){return kits[op.kit].cd*(active(3) ? .65 : 1)*(1-p.v[6]/100)}
 function setMode(value){buttons=[];joy=null;mode=value;until=0}
 function open(){op=null;setMode('operations')}
 function homePage(){op=null;setMode('home')}
 function initialize(id,loadout){
  start();mobs=[];spawnIn=0;until=0
  op={id,kit:loadout,step:0,core:100,coreFlash:0,cells:[],rescued:0,people:[],path:[],cleared:0,
   overdrive:0,fogTime:0,nextBoss:id===2?1:60,elites:18,phase:0,safe:244,zone:{x:0,y:0},outside:0,
   event:-1,eventEnd:0,nextEvent:11,deck:[],rainAt:0,rocks:[],waveAt:0,crate:null,
   nextCrate:7,mods:[],options:[],pulse:5,shield:0,healCounter:0,shieldFlash:0,
   dash:null,ghosts:[],acid:[],rush:null,spin:0,sentry:null,beams:[],endReason:'',newBest:false,bonus:0}
 }
 // A fixed firing range uses real boss time, patterns and projectiles. It
 // never replaces the player's chosen challenge, kit or saved progress.
 function enemyDemo(zone){
  const elite=zone===3
  initialize(elite?0:2,0)
  demo=5+zone;evolvedDemo=false;spawnIn=99;p.inv=99;p.u.fill(0)
  op.nextBoss=99
  if(elite){
   p.y=64
   spawn(2,-pi/2,202,true)
   Object.assign(mobs[0],{x:84,y:-92,speed:0,raider:true,siege:2.2,fire:.92})
  }else{
   op.cleared=zone
   spawn(3,-pi/2,147)
   boss.x=zone===1?0:zone===2?-76:-86
   boss.y=zone===1?-144:zone===2?-133:-80
   boss.speed=0;boss.fire=zone===0 ? .48 : 1.94
   burstClock=.48
  }
 }
 function launch(id=selected,loadout=kit){
  selected=id;kit=loadout
  initialize(id,kit)
  p.u[kit+1]=1
  if(id===0){
   p.y=78
  }else if(id===1){
   p.y=92;const angle=random()*T
   for(let i=0;i<4;i++){
    let a=angle+i*pi/2+(random()-.5)*.47,r=365+random()*180
    op.people.push({x:r*cos(a),y:r*sin(a),state:0,progress:0,n:i+1})
   }
  }else if(id===2){
   p.u[0]=3;p.u[kit+1]=3;p.u[4]=2;p.u[6]=1
   p.u[kit+5]=Math.max(1,p.u[kit+5]);p.lv=9
  }
  if(id!==2)for(let i=0;i<8;i++)addMob(0,i*T/8,179+i*14)
  beep(1030,.2)
 }
 function finishRun(ok,reason=''){
  const withdrawing=op&&op.id===3&&mode==='pause'&&ok
  if(!op||demo>=0||(mode!=='play'&&!withdrawing))return
  let id=op.id,score=id===0?Math.ceil(op.core):id===3?Math.floor(t):Math.ceil(t-1e-6)
  op.endReason=reason||(ok?['信标守住了','全员撤离','首领全灭','安全撤离'][id]:'行动失败')
  let prev=best(id)
  if(!db.records)db.records=[0,0,0,0]
  if((ok||id===3)&&score>0&&(!prev||((id===1||id===2)?score<prev:score>prev))){
   db.records[id]=score;op.newBest=true
  }
  win=ok
  reward=Math.round((Math.floor(kills/3)+op.bonus+(ok&&id!==3?[65,85,120][id]:0)+(p.lootCoins||0))*(1+(db.tal[8]||0)*.06))

  db.coin+=reward
  Loadout.settle(ok)
  setMode('end');save();beep(ok?1120:130,.38)
 }
 function supply(){
  const ids=modules.map((_,i)=>i).filter(i=>!active(i))
  if(!ids.length){p.hp=Math.min(p.max,p.hp+25);op.bonus+=15;toast('补给 · 生命 +25，金币 +15');return}
  op.options=[]
  while(ids.length&&op.options.length<3)op.options.push(ids.splice(Math.floor(random()*ids.length),1)[0])
  beep(1270,.29);setMode('module')
 }
 function install(id){
  if(mode!=='module'||!op.options.includes(id))return
  op.mods.push(id);op.options=[]
  if(id===3)p.bomb=0
  if(id===4)op.shield=0
  if(id===5)op.pulse=.4
  setMode('play');toast('已安装 · '+modules[id][0])
 }
 function addMob(type,a,r,elite=false){
  spawn(type,a,r,elite)
  let e=mobs[mobs.length-1]
  if(op.id===0){
   e.x=r*cos(a);e.y=r*sin(a);if(elite)e.siege=3
   e.raider=elite||random()<.68
  }
  if(op.id===3){
   // Keep large builds under pressure without increasing the entity cap.
   e.hp=e.max=Math.round(e.hp*(1+Math.max(0,t-70)/48))
  }
  if(!elite&&type===0&&event(2)&&random()<.65)e.split=true
  return e
 }
 function addBoss(){
  let id=op.id
  spawn(3,-pi/2+random()*.7-.35,Math.min(202,H/2-188))
  burstClock=1.35
  const amount=id===2?[4100,7800,14400][op.cleared]:Math.round(6300*(1+op.cleared*2.1)**1.22)
  boss.hp=boss.max=amount
  boss.speed=id===2?58+11*op.cleared:74+Math.min(45,op.cleared*5)
  op.phase=0;op.spin=0;op.rush=null;op.acid=[]
  toast(bosses[area()]+' · 来袭')
 }
 function defeated(e){
  if(active(2)&&!op.fogTime&&++op.healCounter>=12){
   op.healCounter=0;p.hp=Math.min(p.max,p.hp+10);popup(p,'+10',mint)
  }
  if(e.split&&mobs.length<126){
   for(let side of [-1,1]){
    spawn(1,0,0)
    let baby=mobs[mobs.length-1]
    baby.x=e.x+side*16;baby.y=e.y;baby.raider=e.raider
    baby.hp=baby.max=10;baby.r=8;baby.small=true;baby.speed=92
   }
  }
  if(op.id===0&&e.elite)op.cells.push({x:e.x,y:e.y})
  if(e!==boss)return
  boss=null;alerts=[];op.acid=[];op.spin=0;op.rush=null;shots=shots.filter(b=>!b.bad)
  op.cleared++;magnet=2.5
  p.hp=Math.min(p.max,p.hp+35)
  if(op.id===2){
   if(op.cleared===3){finishRun(true);return}
   op.nextBoss=t+2.7
   p.bomb=0
   // Award an intermission even if the defeat came from the active ability.
   op.intermission=true
  }else{
   op.bonus+=45
   op.nextBoss=Math.max(t+15,60*(op.cleared+1))
   toast('首领击破 · 生命 +35，金币 +45')
  }
 }
 function damaged(){
  if(!active(4)||op.shield>0)return false
  op.shield=12;op.shieldFlash=.28;p.inv=.68
  ring(p,62,ice);beep(760,.15);return true
 }
 function fireBoss(e){
  VFX.hostile.volley(e)
  const zone=area(),fury=e.hp<e.max*.45
  const a=atan2(p.y-e.y,p.x-e.x)
  let pattern=op.phase++
  e.fire=(fury?1.32:1.81)-.09*zone
  if(zone===0){
   for(let j=-3;j<=3;j++)shoot(e,a+j*.19,146,true)
   if(fury)for(let i=0;i<9;i++)shoot(e,a+i*T/9,92,true)
  }else if(zone===1){
   for(let i=0;i<13;i++)shoot(e,pattern*.37+i*T/13,i%2?124:86,true)
   if(fury)shoot(e,a,223,true)
  }else{
   for(let i=0;i<14;i++)shoot(e,t+i*T/14,132,true)
   for(let j=-1;j<=1;j++)shoot(e,a+j*.16,fury?213:173,true)
  }
 }
 function telegraphHit(z){
  if(!boss)return
  if(area()===0){
   op.rush={vx:cos(z.a)*690,vy:sin(z.a)*690,left:.27}
  }else if(area()===1){
   op.acid.push({x:z.x,y:z.y,end:t+3.2,r:38})
  }else{
   op.spin=8;op.spinAt=t
  }
 }
 function bossTick(dt){
  if(!boss||boss.ice>t)return
  if(op.rush){
   let r=op.rush
   boss.x+=r.vx*dt;boss.y+=r.vy*dt;r.left-=dt
   if(r.left<=0)op.rush=null
  }
  if(op.spin>0&&t>=op.spinAt){
   let a=t*1.9
   for(let i=0;i<4;i++)shoot(boss,a+i*pi/2,119,true)
   op.spin--;op.spinAt=t+.138
  }
 }
 function attack(){
  if(p.bomb>0||mode!=='play')return
  p.bomb=cooldown()
  if(op.kit===0){
   let a=joy&&hypot(joy.u-joy.x,joy.v-joy.y)>4?atan2(joy.v-joy.y,joy.u-joy.x):aim
   op.dash={vx:cos(a)*660,vy:sin(a)*660,left:.24,hits:new Set()}
   p.inv=Math.max(p.inv,.51);beep(430,.19)
  }else if(op.kit===1){
   ring(p,215,ice);op.frost={x:p.x,y:p.y,left:.48}
   shots=shots.filter(b=>!b.bad||dist(b,p)>215)
   p.inv=Math.max(p.inv,.55);beep(1380,.3)
   for(let e of mobs)if(e.hp>0&&dist(e,p)<215){
    e.ice=t+(e===boss?1.3:3.2);hit(e,52,4)
   }
  }else{
   op.sentry={x:p.x,y:p.y,expires:t+9,next:t,aim:-pi/2}
   ring(p,70,mint);p.inv=Math.max(p.inv,.4);beep(640,.17)
  }
 }
 const ice='#83eaff'
 function abilityTick(dt){
  op.ghosts=op.ghosts.filter(g=>(g.left-=dt)>0)
  op.beams=op.beams.filter(g=>(g.left-=dt)>0)
  op.shield-=dt;op.shieldFlash-=dt
  if(op.frost)op.frost.left-=dt
  if(op.dash){
   let d=op.dash,step=Math.min(dt,d.left)
   op.ghosts.push({x:p.x,y:p.y,left:.18})
   p.x+=step*d.vx;p.y+=step*d.vy;d.left-=dt
   for(let e of mobs)if(e.hp>0&&dist(e,p)<e.r+30&&!d.hits.has(e)){
    d.hits.add(e);hit(e,162,4)
   }
   shots=shots.filter(b=>!b.bad||dist(b,p)>38)
   if(d.left<=0)op.dash=null
  }
  let bot=op.sentry
  if(bot&&bot.expires<=t)op.sentry=null
  else if(bot&&bot.next<=t){
   let target,nearest=262
   for(let e of mobs)if(e.hp>0&&dist(e,bot)<nearest){target=e;nearest=dist(e,bot)}
   if(target){
    bot.aim=atan2(target.y-bot.y,target.x-bot.x)
    op.beams.push({x:bot.x,y:bot.y,tx:target.x,ty:target.y,left:.105})
    bot.next=t+.215;hit(target,32,4)
   }
  }
  if(active(5)&&(op.pulse-=dt)<=0){
   op.pulse=5;ring(p,126,ice)
   for(let e of mobs)if(e.hp>0&&dist(e,p)<126)hit(e,58,4)
  }
 }
 // Combat clock and damage sources are shared with campaign; each objective
 // controls its own targets, waves, drops and termination.
 function eventTick(){
  if(t>=op.nextEvent){
   if(!op.deck.length)op.deck=events.map((_,i)=>i)
   const pool=op.deck.filter(x=>x!==op.event)
   const next=pool[Math.floor(random()*pool.length)]
   op.deck.splice(op.deck.indexOf(next),1)
   op.event=next;op.eventEnd=t+9;op.nextEvent=t+21;op.rainAt=op.waveAt=t
   toast(events[next][1]);beep(515,.23)
  }
  if(event(0)&&t>=op.rainAt){
   op.rainAt=t+1.45
   for(let i=0;i<3;i++){
    let a=random()*T,d=i?95+random()*79:0
    op.rocks.push({x:p.x+d*cos(a),y:p.y+d*sin(a),at:t+1.21,r:49})
   }
  }
  if(event(4)&&t>=op.waveAt&&mobs.length<115){
   op.waveAt=t+1.7
   for(let i=0;i<4;i++){
    let e=addMob(1,(i%2)*pi+(random()-.5)*.74,251)
    e.speed*=1.25
   }
  }
  for(let r of op.rocks)if(t>=r.at){
   VFX.detonate(r.x,r.y,r.r,false)
   if(dist(p,r)<r.r)hurt(14)
   for(let e of mobs)if(e.hp>0&&dist(e,r)<r.r+e.r)hit(e,115,5)
  }
  op.rocks=op.rocks.filter(r=>t<r.at)
 }
 function crateTick(){
  if(!op.crate&&t>=op.nextCrate){
   let anchor=op.id===0?center:p,a=random()*T
   op.crate={x:anchor.x+129*cos(a),y:anchor.y+129*sin(a),end:t+15}
   op.nextCrate=t+26
   toast('空投抵达 · 靠近紫色补给箱')
  }
  if(op.crate){
   if(t>=op.crate.end)op.crate=null
   else if(dist(p,op.crate)<36){op.crate=null;supply()}
  }
 }
 function limit(radius){
  const d=dist0(p)
  if(d>radius){p.x*=radius/d;p.y*=radius/d}
 }
 function defend(dt){
  limit(277)
  op.coreFlash-=dt
  let step=Math.floor(t/15)+1
  if(step>op.step){
   op.step=step
   if(step>1){
    toast('第 '+step+' 波 · 击败精英拾取电池')
    addMob(2,random()*T,318,true)
   }
  }
  for(let b of op.cells)if(dist(b,p)<39){
   op.core=Math.min(100,op.core+24);b.used=true;ring(center,78,mint);beep(980,.18)
   toast('已修复信标 · 耐久 '+op.core+'%')
  }
  op.cells=op.cells.filter(b=>!b.used)
  if(spawnIn<=0&&mobs.length<105){
   spawnIn=.7-step*.074
   let a=random()*T
   for(let i=0;i<(step<2?1:step<4?2:3);i++){
    let r=random()
    addMob(step>2&&r<.14?2:step>1&&r<.34?1:0,a+i*1.8,318)
   }
  }
 }
 function followers(){return op.people.filter(n=>n.state===1).sort((a,b)=>a.saved-b.saved)}
 function rescue(dt){
  limit(742)
  let last=op.path[op.path.length-1]
  if(!last||dist(last,p)>=3)op.path.push({x:p.x,y:p.y})
  if(op.path.length>74)op.path.shift()
  for(let n of op.people)if(n.state===0&&dist(n,p)<=57){
   n.progress=Math.min(2,n.progress+dt)
   if(n.progress>=2){
    // The rescue signal attracts pursuers. Larger groups earn a convoy bonus.
    let angle=random()*T
    for(let j=0;j<8;j++)addMob(j%4===0?1:0,angle+j*T/8,170+35*random())
    n.state=1;n.saved=t;beep(1200,.16);ring(n,56,gold)
    p.xp+=6;toast('已接应！可继续搜救或回到救援车')
   }
  }
  let party=followers()
  for(let i=0;i<party.length;i++){
   let n=party[i],dest=op.path[Math.max(0,op.path.length-1-12*(i+1))]
   n.x+=(dest.x-n.x)*.27;n.y+=(dest.y-n.y)*.27
  }
  if(party.length&&dist0(p)<=69){
   op.rescued+=party.length;op.bonus+=party.length*16+(party.length-1)*12
   for(let n of party)n.state=2
   p.hp=Math.min(p.max,p.hp+30);p.xp+=party.length*8
   if(op.rescued===4){finishRun(true);return}
   ring(center,70,mint);toast('安全送达 '+party.length+' 人 · 生命 +30')
  }
 }
 function storm(dt){
  const wave=Math.floor(t/20)
  op.safe=255-Math.min(94,wave*10)
  op.zone.x=sin(t*.095)*Math.min(230,t*4)
  op.zone.y=sin(t*.071)*Math.min(185,t*3)
  if(dist(p,op.zone)>op.safe){
   op.fogTime+=dt
   if(t>=op.outside){
    const n=Math.ceil(p.max*Math.min(.43,.065+.046*op.fogTime))
    hurt(n);op.outside=t+1.1
   }
  }else{op.fogTime=0;op.outside=t+.65}
 }
 function tick(dt){
  bossTick(dt)
  op.acid=op.acid.filter(q=>q.end>t)
  for(let q of op.acid)if(dist(q,p)<q.r)hurt(11)
  if(mode!=='play')return
  let deadline=scenarios[op.id].time
  if(deadline&&t>=deadline){
   finishRun(op.id===0,op.id===0?'信标守住了':'时间耗尽');return
  }
  abilityTick(dt)
  if(mode!=='play')return
  if(op.id===0)defend(dt)
  if(op.id===1)rescue(dt)
  if(op.id===3)storm(dt)
  if(mode!=='play')return
  if(op.id!==2){
   eventTick()
   if(mode!=='play')return
   crateTick()
   if(mode!=='play')return
  }
  if(op.id===0)return
  if(op.id>=2&&!boss&&!op.intermission&&t>=op.nextBoss)addBoss()
  if(op.id===2){
   if(boss&&spawnIn<=0&&mobs.length<20){
    spawnIn=2.5
    for(let i=0;i<2;i++)addMob(op.cleared>0?1:0,random()*T,245)
   }
   return
  }
  const infinite=op.id===3
  if(t>=op.elites){op.elites+=infinite?27:26;addMob(2,random()*T,258,true)}
  if(spawnIn<=0&&mobs.length<120){
   spawnIn=infinite?Math.max(.19,.49-t*.004):.51-t*.0032
   let count=infinite?1+Math.min(4,Math.floor(t/22)):t>32?2:1
   for(let i=0;i<count;i++){
    let r=random()
    let e=addMob(t>14&&r<.14?2:t>7&&r<.41?1:0,random()*T,269)
    if(infinite)e.speed+=Math.min(56,t*.22)
   }
  }
 }
 function steer(e,d,dt){
  const target=e.raider?center:p
  const reach=e.raider?dist0(e):d
  if(e===boss&&(op.rush||(area()===0&&alerts.some(z=>!z.fired))))return false
  if(e.siege&&reach<=170){
   e.siege-=dt
   if(e.siege<=0){
    VFX.hostile.castleHit()
    op.core=Math.max(0,op.core-16);op.coreFlash=.3;ring(center,59,pink);e.siege=4
    if(!op.core){finishRun(false,'信标被摧毁');return true}
   }
   return false
  }
  let pace=(event(3) ? .49 : 1)*e.speed
  const m=Math.min(1,pace*dt/Math.max(.001,reach))
  e.x+=(target.x-e.x)*m;e.y+=(target.y-e.y)*m
  if(e.raider&&dist0(e)<=e.r+24){
   op.coreFlash=.3;op.core=Math.max(0,op.core-(e.elite?24:e.k===2?14:7))
   ring(e,34,pink);beep(95,.14);e.hp=0
   if(!op.core)finishRun(false,'信标被摧毁')
   return true
  }
  return false
 }
 // At high levels keep the action running, turning XP into a temporary
 // fire-rate boost instead of issuing repetitive upgrade screens.
 function boosted(){return event(1)||!!op&&op.overdrive>t}
 function afterTick(){
  if(op.id===3&&p.lv>=30&&p.xp>=p.need){
   p.xp%=p.need;p.need=165;op.overdrive=t+4;ring(p,165,gold)
   beep(1080,.17)
  }
  if(!op.intermission||mode!=='play')return
  op.intermission=false;mobs=[];shots=[];pools=[];cans=[];op.dash=null
  supply()
 }
 function modPick(y){
  UI.ribbon('战术改装',y-240)
  UI.type(op.id===2?'已击破 '+op.cleared+'/3  ·  恢复 35 生命':'空投补给  ·  选择一项',195,y-189,16,gold)
  const span=115
  op.options.forEach((k,i)=>{
   const a=y+span*(i-(op.options.length-1)*.5),col=['#c6abff','#79f0e1',gold][i]
   UI.panel(18,a-48,354,96,col)
   tile(modules[k][2],64,a,col)
   UI.left(modules[k][0],111,a-16,20,col)
   UI.left(modules[k][1],111,a+15,14,white,243,600)
   buttons.push({x:195,y:a,w:354,h:96,fn:()=>install(k)})
  })
  txt('效果持续至本局结束',195,y+203,15,'#bdc5d8')
 }
 // Each objective has a matching map marker, selection icon and field prop.
 function crystal(x,y,s,col){
  at(x,y,s,0,()=>{
   poly('#0f2031',0,-31,20,-6,12,15,0,23,-12,15,-20,-6)
   poly(col,0,-28,17,-6,10,13,0,20,-10,13,-17,-6)
   poly('#ffffff9a',0,-28,5,-5,-7,9,-17,-6)
   poly('#07516c80',5,-5,17,-6,10,13,0,20)
   poly(white,-3,-19,-9,-6,-14,-6)
  })
 }
 function beacon(){
  let col=op&&op.id===0&&op.coreFlash>0?'#ff735b':mint
  oval(0,21,36,12,'#12162880')
  bar(-30,5,60,19,6,'#455575',ink,3)
  bar(-24,9,48,8,3,ink)
  for(let i=-2;i<=2;i++)rect(i*9-3,11,6,4,col)
  poly(ink,-20,5,-30,-24,-20,-19,-5,4,5,4,20,-19,30,-24,20,5)
  for(let i of [-1,1])poly('#99bed1',i*24,-17,i*16,4,i*11,4)
  crystal(0,-15+sin(clock*4)*2,.87,col)
 }
 function van(){
  oval(0,16,47,14,'#12162880')
  bar(-41,-19,82,37,8,'#f0e9ce',ink,3)
  bar(-36,-24,47,9,3,'#ffb73b',ink,2)
  bar(14,-11,21,14,3,'#4d83a6',ink,2)
  poly('#a2eafa',16,0,16,-9,26,-9)
  rect(-39,5,78,6,'#ef5b37')
  rect(-22,-14,6,16,'#ef4e3f');rect(-27,-9,16,6,'#ef4e3f')
  for(let i of [-1,1]){dot(24*i,16,10,ink);dot(24*i,16,5,'#8e9cb6')}
  for(let i of [0,1])bar(13+i*9,-26,9,6,1,cos(clock*10)*(i?1:-1)>0?white:i?'#2d9cff':pink,ink,1)
 }
 function missionIcon(id,x,y,s){
  at(x,y,s,0,()=>{
   if(id===0)at(0,6,.96,0,beacon)
   else if(id===1)at(0,0,.84,-.09,van)
   else if(id===2)at(0,3,1.54,-.1,()=>{
    zombie(3,1)
    poly(gold,-11,-19,-14,-26,-6,-22,0,-29,6,-22,14,-26,11,-19)
    line(ink,1,-11,-19,11,-19)
   })
   else{
    for(let i=0;i<3;i++)arc(0,0,31,i*T/3+clock,i*T/3+clock+1.58,'#c399ff',4)
    dot(0,0,23,'#592c87',ink)
    for(let j of [-1,1])arc(j*9,0,9,0,T,white,4)
    line('#996eff',3,-3,6,3,-6)
   }
  })
 }
 function symbol(id,x,y,s=1){
  at(x,y,s,0,()=>{
   oval(0,16,14,4,'#00000044')
   if(id===0){
    // 2.5D Extruded Twin Dash Chevrons
    at(0,0,1,-.44,()=>{
     for(let i of [-1,1]){
      poly('#a6480d',-3+i*9,-13,11+i*9,2,-3+i*9,17,-11+i*9,17,2+i*9,2,-11+i*9,-13)
      poly(i<0?'#ff9d28':gold,-5+i*9,-15,9+i*9,0,-5+i*9,15,-13+i*9,15,0+i*9,0,-13+i*9,-15)
     }
     line('#fff9ce',2,5,-13,16,0,7,10)
    })
   }else if(id===1){
    // 2.5D Beveled Frost Crystal
    for(let i=0;i<6;i++)at(1.5,2.5,1,i*pi/3,()=>line('#1f6e8f',3.4,0,0,0,-20))
    for(let i=0;i<6;i++)at(0,0,1,i*pi/3,()=>{
     line(ice,3,0,0,0,-20)
     line(white,2,-6,-15,0,-10,6,-15)
    })
    dot(0,0,5.5,white,ice,1.6)
   }else{
    // 2.5D Armored Auto-Turret
    bar(-17,8,34,10,4,'#4f6678',ink,1.8);bar(-17,5,34,9,4,'#a8c2d4',ink,1.8)
    bar(-13,7,26,4,2,ink)
    for(let i of [-1,0,1])dot(i*8,9,2,mint)
    at(0,-4,1,-.55,()=>{
     bar(3,-2,21,8,2,'#5e8f80',ink,1.6);bar(3,-4,21,6,2,'#c2ffe2',ink,1.6)
     bar(-13,-8,22,21,6,'#1b694e',ink,1.8);bar(-14,-10,22,19,6,'#38b88a',ink,1.8)
     dot(-4,-1,6,ink);dot(-4,-1,3.2,mint)
    })
   }
  })
 }
 function lobby(){
  const h=Math.min(H,920),top=(H-h)*.5
  UI.backdrop()
  UI.slash(21,top+h*.077-11,3,gold,7,24)
  UI.left('特别行动',55,top+.078*h,26,white,121)
  btn('随机搭配',250,top+.077*h,91,36,()=>{
   let code=(selected*3+kit+1+Math.floor(random()*11))%12
   selected=Math.floor(code/3);kit=code%3
  },ink,14)
  btn('返回',340,top+.077*h,68,36,homePage,ink,14)
  const step=.12*h
  scenarios.forEach((sc,i)=>{
   const chosen=i===selected,accent=sc.color,y=top+h*.185+step*i,bh=step-9
   UI.panel(17,y-bh*.5,356,bh,accent,chosen)
   UI.plate(31,y-bh*.37,65,bh*.74,accent+'19',accent+'53',1)
   missionIcon(i,64,y,Math.min(1,bh/85))
   leftText(sc.name,111,y-13,20,chosen?accent:white)
   leftText(sc.short,111,y+15,13,'#c1d0e1')
   let v=bestText(i)
   txt(v,292,y-12,12,best(i)?gold:'#94a5bc')
   dot(351,y-13,9,chosen?accent:ink,chosen?accent:'#7e8eac',1.5)
   if(chosen)line(ink,2,347,y-13,350,y-10,355,y-16)
   buttons.push({x:195,y,w:356,h:bh,fn:()=>selected=i})
  })
  const y=top+h*.655
  txt(scenarios[selected].hint,195,y-7,15,scenarios[selected].color)
  kits.forEach((v,i)=>{
   const x=75+i*120,py=top+.739*h,chosen=kit===i
   UI.panel(x-54,py-24,108,48,chosen?v.color:null,chosen)
   symbol(i,x-26,py,.74);txt(v.name,x+18,py+1,16,chosen?v.color:white)
   buttons.push({x,y:py,w:108,h:48,fn:()=>kit=i})
  })
  txt(kits[kit].hint,195,top+h*.815,14,'#cfdbef')
  btn('开始挑战',195,top+h*.91,277,55,()=>launch(),gold,22)
 }
 function leftText(s,x,y,size,col){
  c.font='900 '+size+'px "PingFang SC","Noto Sans CJK SC",sans-serif'
  c.fillStyle=col;c.textAlign='left';c.textBaseline='middle';c.fillText(s,x,y)
 }
 function person(n){
  const coat=['#ff9870','#b19aff','#5dddc2','#ffe283'][n.n-1]
  at(n.x,n.y,.95,.08*sin(4*t+n.n),()=>{
   oval(0,15,12,4,'#19182b66')
   bar(-8,-2,16,16,4,coat,ink)
   for(let i of [-1,1]){
    bar(5*i-3,11,6,6,2,ink)
    dot(i*9,5,3,'#ffc7a1',ink,1)
   }
   bar(-12,-17,24,19,7,'#ffd4b0',ink)
   bar(-14,-20,28,10,4,coat,ink)
   rect(-8,-17,6,3,white)
   for(let i of [-1,1])oval(i*5,-5,1.5,2,ink)
  })
 }
 function pad(q,r,col){
  dot(q.x,q.y,r,col+'14',col+'99',2)
  for(let i=0;i<4;i++)arc(q.x,q.y,r-5,t*.83+i*pi/2,t*.83+i*pi/2+.64,col,3)
 }
 function ground(){
  const {id}=op
  if(id===0){
   pad(center,62,mint)
   dot(0,0,277,null,'#94edff68',4)
   for(let i=0;i<8;i++)arc(0,0,273,i*T/8,i*T/8+.21,'#ffd45485',4)
  }else if(id===1){
   pad(center,69,mint)
   for(let n of op.people)if(!n.state){
    pad(n,57,gold)
    if(n.progress)arc(n.x,n.y,45,-pi/2,-pi/2+pi*n.progress,white,5)
   }
  }else if(id===3){
   const {x,y}=op.zone
   c.beginPath();c.rect(p.x-220,p.y-H/2-10,440,H+20)
   c.moveTo(x+op.safe,y);c.arc(x,y,op.safe,0,T)
   c.fillStyle='#51125792';c.fill('evenodd')
   dot(x,y,op.safe,null,'#ddafff',3)
   for(let i=0;i<68;i++)arc(x,y,op.safe-8,i*T/68+t*.04,i*T/68+t*.04+.045,'#f3beffa0',2)
   for(let i=0;i<36;i++){
    let d=op.safe+22+26*sin(i+t*2)
    dot(x+d*cos(i*2.4+t*.05),y+d*sin(i*2.4+t*.05),3+sin(i+t),'#efb1ff99')
   }
  }
  for(let q of op.acid)VFX.hostile.acidPool(q,false)
  if(op.sentry)dot(op.sentry.x,op.sentry.y,262,'#55ffbd08','#6dffc566',1.5)
  for(let g of op.ghosts){
   c.globalAlpha=g.left*2.1
   dot(g.x,g.y,18,gold)
  }
  c.globalAlpha=1
  VFX.radiant.dash(op.ghosts)
  if(op.frost&&op.frost.left>0){
   VFX.radiant.frost(op.frost)
   let g=op.frost,v=g.left/.48
   const d=(1-v*v)*215
   c.globalAlpha=v*.67;dot(g.x,g.y,d,'#69dff756',ice,5)
   for(let j=0;j<20;j++)at(g.x,g.y,1,j*pi/10,()=>poly(white,d,-4,d+20,0,d,4,d-12,0))
   c.globalAlpha=1
  }
 }
 function objects(){
  if(op.id===0){
   at(0,0,1,0,beacon)
   meter(-34,32,68,8,op.core/100,op.core<=30?pink:mint)
   for(let b of op.cells){dot(b.x,b.y,22,'#0a313cbb',mint,2);icon(6,b.x,b.y,.88)}
  }
  if(op.id===1){
   at(0,0,1,0,van)
   for(let n of op.people)if(n.state!==2){
    person(n)
    if(!n.state){
     const waiting=dist(n,p)<57
     txt(waiting?'接应 '+(2-n.progress).toFixed(1)+' 秒':'SOS',n.x,n.y-35+sin(t*4)*2,14,gold,4)
    }
   }
  }
  if(op.crate){
   const b=op.crate
   at(b.x,b.y+3*sin(t*4),1,0,()=>{
    dot(0,0,30,'#af70ff42','#d394ffad',1.6)
    drawChest25D(0,0,.84,3,.45)
    txt('补给 '+Math.ceil(b.end-t),0,-36,13,'#edd8ff',4)
   })
  }
  if(op.sentry){
   let b=op.sentry
   symbol(2,b.x,b.y-8)
   meter(b.x-19,b.y+11,38,6,(b.expires-t)/9,mint)
  }
 }
 function mark(e){
  if(e.ice>t){
   dot(e.x,e.y,e.r+1,'#47c7ff80',ice,1)
   symbol(1,e.x,e.y,.52)
  }else if(e.split)dot(e.x,e.y,e.r+2,null,'#d69cff',2)

  if(e.raider)poly('#ff9074',e.x-5,e.y+e.r+2,e.x+5,e.y+e.r+2,e.x,e.y+e.r+8)
 }
 function top(){
  for(let z of op.beams){
   VFX.radiant.beam(z)
   line('#3fffbe77',6,z.x,z.y-7,z.tx,z.ty)
   line(white,1.6,z.x,z.y-7,z.tx,z.ty)
  }
  for(let q of op.rocks)VFX.hostile.meteor(q)
  if(active(4)&&op.shield<=0)dot(p.x,p.y,31,'#56b8ff18','#9ae6ffcc',2.5)
  if(op.shieldFlash>0)dot(p.x,p.y,31,null,'#ffffff99',4)
 }
 function pointer(q,label,col,force=false){
  let dx=q.x-p.x,dy=q.y-p.y
  const radius=Math.min(166,(H-354)/2)
  if(!force&&Math.abs(dx)<167&&Math.abs(dy)<H/2-156)return
  const a=atan2(dy,dx),d=Math.min(radius,hypot(dx,dy))
  if(d<58)return
  const x=195+d*cos(a),y=H/2+d*sin(a)
  at(x,y,1,a,()=>{poly(ink,-8,-13,18,0,-8,13,-2,0);poly(col,-5,-9,14,0,-5,9,0,0)})
  const side=x>195?-1:1
  txt(label,x+side*13,y+21,13,col,4)
 }
 function tracker(){
  const group=followers(),free=op.people.filter(n=>!n.state).sort((a,b)=>dist(a,p)-dist(b,p))
  if(group.length)pointer(center,'救援车',mint)
  if(free.length)pointer(free[0],'求救',gold)
  // Radar is north-up and matches the world camera.
  const x=331,y=197,r=39
  dot(x,y,r,'#0b1327ca','#627898')
  line('#748bad66',1,x-r,y,x+r,y);line('#748bad66',1,x,y-r,x,y+r)
  dot(x,y,4,mint)
  for(let n of free)dot(x+n.x/20,y+n.y/20,3.8,gold,ink,1)
  dot(x+p.x/20,y+p.y/20,4.1,white,ink,1.7)
 }
 function timeText(){
  let dur=scenarios[op.id].time
  return clockText(dur?Math.ceil(Math.max(0,dur-t)):Math.floor(t))
 }
 function status(){
  const scene=scenarios[op.id],accent=scene.color
  let label='',barValue=0
  if(op.id===0){
   label='第 '+op.step+' / 5 波     信标耐久 '+op.core+'%'
   barValue=op.core/100
   pointer(center,'信标',mint)
   if(op.cells.length)pointer(op.cells[0],'修复',mint)
  }else if(op.id===1){
   let n=followers().length
   label='送达 '+op.rescued+' / 4    '+(n?'跟随 '+n+' 人':'寻找求救信号')
   barValue=op.rescued/4
   tracker()
  }else if(op.id===2||boss){
   label=boss?'首领 '+(op.cleared+1)+'   '+bosses[area()]+'   '+Math.max(1,Math.ceil(100*boss.hp/boss.max))+'%':op.cleared>=3?'首领已全灭 · 请拾取宝箱':'第 '+Math.min(3,op.cleared+1)+' 位首领即将出现'
   barValue=boss?boss.hp/boss.max:0
   if(boss){
    pointer(boss,'首领',pink)
    if(op.id===2)txt(['留意直线冲撞','避开黄绿色毒液','穿过旋转弹幕'][area()],195,130,13,'#ffd5bf',3)
   }
  }else{
   label='第 '+(Math.floor(t/20)+1)+' 波    距首领 '+Math.ceil(op.nextBoss-t)+' 秒'
   barValue=(t%20)/20
  }
  UI.objective(boss?'danger':['shield','help','danger','star'][op.id],'',label,'',barValue,boss?'#ff7860':accent,boss?10:op.id===1?4:0)
  if(op.crate)pointer(op.crate,'补给','#e1adff')
  if(op.id===3&&dist(p,op.zone)>op.safe){
   pointer(op.zone,'安全区',mint,true)
   txt('毒雾伤害递增 · 回到圈内',195,H*.68,15,pink,4)
  }
  if(op.overdrive>t)txt('超载 '+Math.ceil(op.overdrive-t)+'s',195,159,14,gold,4)
  if(op.event>=0&&event(op.event)){
   let e=events[op.event]
   bar(131,117,128,25,9,'#171c2eda')
   txt(e[0]+'  '+Math.ceil(op.eventEnd-t)+'s',195,130,13,e[2])
  }
  if(t<5){
   const hints=['红标敌人会撞击信标，别让它们靠近','黄点是求救者，绿点是救援车','躲开红色预警，击破首领后可改装','跟随安全区移动，暂停可提前撤离']
   txt(hints[op.id],195,H*.72,14,white,4)
  }
  if(op.mods.length){
   for(let i=0;i<op.mods.length;i++)icon(modules[op.mods[i]][2],31+i*30,H-87,.55)
  }
 }
 function action(y){
  const k=kits[op.kit]
  UI.action(y,k.color,cooldown(),k.skill,()=>symbol(op.kit,326,y,1.15))
 }
 function panel(y){
  const paused=mode==='pause',sc=scenarios[op.id],k=kits[op.kit]
  if(mode==='module'){modPick(y);return}
  const leave=paused&&op.id===3
  UI.summary(y,paused?'战斗暂停':op.endReason,sc.name,paused,clockText(op.id===3?Math.floor(t):Math.ceil(t-1e-6)))
  if(paused){
   UI.panel(22,y-97,346,124,sc.color)
   UI.type(sc.hint,195,y-76,15,sc.color,'center',800,311)
   UI.type(k.name+' · '+k.skill+'    冷却 '+Number(cooldown().toFixed(2))+' 秒',195,y-49,15,gold)
   UI.type(k.hint,195,y-24,13,white,'center',600,314)
   const lines=op.mods.map(i=>modules[i][0])
   if(!lines.length)UI.type('本局还没有改装',195,y+3,14,'#a6b9d5')
   else UI.type(lines.join('   '),195,y+3,13,mint,'center',800,308)
   btn('技能特效   '+(db.lightFx?'精简':'炫彩'),195,y+60,188,36,()=>{db.lightFx=!db.lightFx;save()})
  }else{
   const task=['信标耐久 '+op.core+'%','安全送达 '+op.rescued+' / 4 人','首领击破 '+op.cleared+' / 3','击破 '+op.cleared+' 位首领'][op.id]
   UI.left(task,28,y-84,16,sc.color,160)
   UI.right((op.newBest?'新纪录  ':'最佳  ')+bestText(op.id),362,y-84,14,op.newBest?gold:white,160)
   UI.rewards(y+13,k.skill)
  }
  btn(paused?'继续行动':'再次挑战',195,y+133,242,55,paused?()=>mode='play':()=>launch(),gold,20)
  btn(paused?leave?'带奖励撤离':'放弃本局（无奖励）':'选择其他玩法',195,y+210,218,44,leave?()=>finishRun(true):open)
 }
 return {open,lobby,launch,enemyDemo,telegraphHit,boosted,area,difficulty,event,active,attack,steer,tick,fireBoss,
  defeated,damaged,afterTick,finishRun,ground,objects,mark,top,status,action,panel,timeText}
})()
