'use strict'
const cv=document.querySelector('canvas'),c=cv.getContext('2d'),W=390,pi=Math.PI,T=2*pi,{sin,cos,hypot,atan2,random}=Math
let H,scale
function resize(){
 scale=Math.min(innerWidth/W,innerHeight/680);H=innerHeight/scale
 let d=Math.min(3,devicePixelRatio*scale)
 cv.width=W*d;cv.height=H*d;cv.style.width=W*scale+'px';cv.style.height=innerHeight+'px';c.setTransform(d,0,0,d,0,0)
 c.lineJoin=c.lineCap='round'
}
window.onresize=resize;resize()
const ink='#082039',mint='#69ffe4',gold='#ffcf52',white='#f5ffff',pink='#ff6582'
function at(x,y,s,a,f){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);f();c.restore()}
function paint(col,b,w){if(col){c.fillStyle=col;c.fill()}if(b){c.strokeStyle=b;c.lineWidth=w||2;c.stroke()}}
function oval(x,y,r,h,col,b,w){c.beginPath();c.ellipse(x,y,r,h,0,0,T);paint(col,b,w)}
function dot(x,y,r,col,b,w){oval(x,y,r,r,col,b,w)}
function poly(col,...p){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();paint(col)}
function bar(x,y,w,h,r,col,b,l){r=Math.min(w/2,r,h/2);c.beginPath();c.moveTo(x+r,y);for(let [u,v,i,j] of [[x+w,y,x+w,y+h],[x+w,y+h,x,y+h],[x,y+h,x,y],[x,y,x+w,y]])c.arcTo(u,v,i,j,r);c.closePath();paint(col,b,l)}
function txt(t,x,y,n=16,col=white,stroke=0){c.font='900 '+n+'px sans-serif';c.textAlign='center';c.textBaseline='middle';if(stroke){c.lineWidth=stroke;c.strokeStyle=ink;c.strokeText(t,x,y)}c.fillStyle=col;c.fillText(t,x,y)}
function grad(y,h,...a){let g=c.createLinearGradient(0,y,0,h);a.forEach((v,i)=>g.addColorStop(i/(a.length-1),v));return g}
function shell(x,y,s){at(x,y,s,0,()=>{dot(0,0,10,'#ff9030',ink);dot(0,-1,8,gold);poly('#fff7bc',0,-8,5,-1,0,6,-5,-1)})}
function cat(){
 for(let i of [-1,1]){
  bar(i*40-8,-11,16,32,5,'#e08022',ink,3)
  bar(i*40-7,-8,14,14,4,gold)
 }
 dot(0,2,43,'#ed8023',ink,4);dot(0,-2,40,gold)
 oval(-13,-33,10,3,'#fff5ad')
 dot(0,0,33,'#752f28');dot(0,0,30,grad(-30,30,'#126389','#082343'),ink,3)
 for(let i of [-1,1]){
  poly('#fff1ce',i*24,0,i*21,-23,i*5,-11)
  poly('#ff9c81',i*20,-5,i*19,-17,i*12,-10)
 }
 oval(0,5,24,18,'#fff1ce')
 for(let i of [-1,1]){
  oval(i*11,3,2.8,4.5,ink);oval(i*16,9,4,2,'#ffa789')
  oval(i*28,21,5,5,'#ffbd38',ink)
 }
 for(let i=-1;i<=1;i++)poly('#ffa32d',i*6-3,-12,i*6+3,-12,i*6,-5)
 poly(ink,-3,7,3,7,0,10);for(let i of [-1,1]){c.beginPath();c.arc(i*3,10,3,0,pi);paint(null,ink,1.4)}
 oval(-13,-19,7,3,'#ffffff90')
 bar(-14,32,28,10,4,ink);for(let i=-1;i<=1;i++)bar(i*7-2,34,4,5,2,mint)
}
function beast(k){
 let col=[pink,'#a48aff','#ff933d','#e74f83'][k]
 if(k===2||k===3)for(let i=0;i<12;i++)at(0,0,1,i*T/12,()=>poly(col,-4,-9,0,-19,4,-9))
 for(let i=-1;i<=1;i++)oval(i*8,9,3,6+sin(7*clock+i)*2,col,ink,1.6)
 oval(0,-1,14,13,col,ink,2);oval(-4,-9,5,2,'#fff6');bar(-11,-5,22,11,5,ink)
 for(let i of [-1,1])oval(i*5,0,2,3,k===3?gold:white)
 if(k===3)poly(gold,-9,-13,-11,-23,-5,-19,0,-26,5,-19,11,-23,9,-13)
}
let clock=0,mode='home',buttons=[],save={coins:0,hull:0,power:0,best:0,wins:0,sound:true}
try{Object.assign(save,JSON.parse(localStorage.reef||'{}'))}catch(e){}
function persist(){try{localStorage.reef=JSON.stringify(save)}catch(e){}}
let audio
function beep(f,d=.08){if(!audio||!save.sound)return;let o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*.52,audio.currentTime+d);g.gain.value=.045;g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+d)}
function sea(menu){
 c.fillStyle=grad(0,H,menu?'#30d3d0':'#116282','#07537b','#041937');c.fillRect(0,0,W,H)
 for(let i=-1;i<6;i++){let x=i*93+sin(clock*.3)*24;poly('#9affef10',x,0,x+35,0,x-175,H*.8,x-300,H*.8)}
 for(let i=0;i<70;i++){
  let x=((i*277-(menu?0:p.x*.25))%410+410)%410-10,y=((i*i*73-clock*12-(menu?0:p.y*.25))%H+H)%H
  dot(x,y,1+i%5,null,'#a6fffa38',1);dot(x-1,y-1,1,'#afffff66')
 }
 if(!menu)return
 for(let i=0;i<12;i++)at((i*59+clock*10)%470-40,H*.32+i%4*23,.45+i%3*.25,0,()=>{oval(0,0,15,6,'#07446877');poly('#07446877',-11,0,-22,-7,-22,7)})
 for(let i=0;i<22;i++){
  let x=i*19,h=(1+cos(i*1.2))*29+Math.pow(Math.abs(x-195)/195,3)*180+45
  oval(x,H,42,h,'#03203d')
  if(x<65||x>330)at(x,H-h*.6,1,sin(i)*.4,()=>{for(let j=-1;j<=1;j++)at(0,0,1,j*.45,()=>{bar(-5,-85,10,90,5,i%2?'#147f83':'#af4568');bar(-12,-58,24,8,4,i%2?'#147f83':'#af4568')})})
 }
}
function button(label,x,y,w,h,act,col=gold){
 const dark=col===ink
 bar(x-w/2,y-h/2+4,w,h,15,dark?'#021326':col===gold?'#c56b25':'#138782',ink,3)
 bar(x-w/2,y-h/2,w,h,15,col,dark?'#4689a4':ink,2.5)
 if(!dark)bar(x-w/2+9,y-h/2+3,w-18,4,2,'#ffffff60')
 txt(label,x,y+1,h>52?23:16,dark?white:ink)
 buttons.push({x,y,w,h,act})
}
function wallet(){bar(18,26,108,36,18,ink);shell(39,44,1.15);txt(save.coins,85,45,17,gold)}
function home(){
 sea(true);wallet();button(save.sound?'音效 开':'音效 关',325,44,94,36,()=>{save.sound=!save.sound;persist()},ink)
 const y=H*.202
 at(195,y,1,-.055,()=>{
 txt('潜海突围',0,6,66,'#047f92',13);txt('潜海突围',0,0,66,white,9)
 txt('R E E F   •   D I V E',0,53,15,gold,4)
 })
 let cy=H*.467
 oval(195,cy+86,72,9,'#00254155')
 at(195,cy+sin(clock*2)*6,1.78,sin(clock)*.07,cat)
 at(52,cy+76,1.55,-.3,()=>beast(0));at(333,cy-52,1.3,.25,()=>beast(1))
 txt('珊瑚海沟   ·   90 秒后首领现身',195,H*.651,16,white,4)
 button('开始下潜  ▶',195,H*.735,250,61,start)
 button('潜艇改装',195,H*.837,197,45,()=>mode='dock',ink)
 txt('最高击破  '+save.best+'    /    通关  '+save.wins,195,H*.93,14,'#99dfef')
}
function dock(){
 sea(true);wallet();txt('潜艇改装',195,H*.18,33,white,6)
 ;['hull','power'].forEach((key,i)=>{
 let y=H*.34+i*146,n=save[key],cost=20+n*15
 bar(22,y-50,346,116,18,ink,'#328294')
 txt(['强化装甲','增压鱼雷'][i]+'  Lv.'+n,112,y-18,19,mint)
 txt(['初始生命 +20','主炮伤害 +3'][i],109,y+16,15)
 if(n<8)button('用 '+cost+' 币',292,y,120,46,()=>{if(save.coins>=cost){save.coins-=cost;save[key]++;persist();beep(980)}},save.coins>=cost?gold:ink)
 else txt('已满级',292,y,18,gold)
 })
 txt('每击破 3 只海怪获得 1 枚金币',195,H*.72,15)
 button('返回港湾',195,H*.85,220,52,()=>mode='home')
}
let p,t,kills,enemies,shots,gems,fx,joy,boss,spawnIn,cd,pulse,choices,reward,win,burst
const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y)
function start(){
 mode='play';t=kills=spawnIn=cd=pulse=burst=0;boss=joy=null
 enemies=[];shots=[];gems=[];fx=[]
 let hp=100+20*save.hull
 p={x:0,y:0,hp,max:hp,inv:0,lv:1,xp:0,need:5,u:[0,0,0,0,0,0,0,0]}
 for(let i=0;i<7;i++)spawn(0,175+i*17,i*T/7)
}
function spawn(k,r=300,a=random()*T){
 let hp=k===3?4600:[19,14,63][k]+Math.floor(t/20)*5
 let e={k,x:p.x+r*cos(a),y:p.y+r*sin(a),hp,max:hp,r:[14,11,20,36][k],speed:[38,83,29,47][k]+random()*9+t*.21,flash:0,hit:0,fire:1}
 enemies.push(e);if(k===3)boss=e
}
const upgrades=[
 ['密集火力','主炮每轮多发射 1 枚鱼雷',4],
 ['快速装填','主炮装填时间缩短 18%',5],
 ['环绕水刃','增加 1 枚绕艇旋转的水刃',5],
 ['震荡声波','周期震伤周围海怪，逐级增强',5],
 ['高爆弹头','主炮伤害增加 12 点',6],
 ['磁力回收','经验吸取半径增加 55',4],
 ['涡轮推进','移动速度提升 15%',4],
 ['应急修复','生命上限 +15，恢复 45 点',Infinity]]
function level(){
 p.xp-=p.need;p.lv++;p.need+=2;mode='level';joy=null;beep(1200,.25)
 let pool=upgrades.map((_,i)=>i).filter(i=>p.u[i]<upgrades[i][2]);choices=[]
 while(pool.length&&choices.length<3)choices.push(pool.splice(Math.floor(random()*pool.length),1)[0])
}
function pick(i){p.u[i]++;if(i===7){p.max+=15;p.hp=Math.min(p.hp+45,p.max)}mode='play'}
function end(ok){
 if(mode!=='play')return
 win=ok;mode='end';joy=null;reward=Math.floor(kills/3)+(ok?50:0)
 save.coins+=reward;save.best=Math.max(save.best,kills);if(ok)save.wins++;persist();beep(ok?1350:120,.5)
}
function hurt(n){
 if(p.inv>0)return
 p.inv=.65;p.hp=Math.max(0,p.hp-n);beep(105,.19)
 if(!p.hp)end(false)
}
function damage(e,n){
 if(e.hp<=0)return
 e.hp-=n;e.flash=.075
 if(e.hp<=0){
  kills++;gems.push({x:e.x,y:e.y,v:e.k===2?3:1})
  fx.push({x:e.x,y:e.y,r:e.r*1.8,life:.25,col:gold})
  if(e===boss)end(true)
 }
}
function blades(fn){for(let i=0;i<p.u[2];i++){let a=t*4+T*i/p.u[2];fn(p.x+70*cos(a),p.y+70*sin(a),a)}}
function shoot(o,a,s,bad){shots.push({x:o.x,y:o.y,vx:cos(a)*s,vy:sin(a)*s,bad,life:bad?4:1.5})}
function dash(){
 if(burst>0||mode!=='play')return
 burst=9;p.inv=1.2;beep(320,.4)
 fx.push({...p,r:205,life:.25,col:gold})
 for(let e of enemies)if(dist(e,p)<205)damage(e,90)
 shots=shots.filter(b=>!b.bad||dist(b,p)>205)
}
function update(dt){
 t+=dt;p.inv-=dt;spawnIn-=dt;cd-=dt;pulse-=dt;burst-=dt
 if(joy){let x=joy.u-joy.x,y=joy.v-joy.y,m=dt*155*(1+.15*p.u[6])/Math.max(34,hypot(x,y));p.x+=x*m;p.y+=y*m}
 if(t>=90&&!boss)spawn(3,240,-pi/2)
 if(spawnIn<=0&&enemies.length<140){
  spawnIn=boss ? .48:Math.max(.18,.61-t*.0055)
  for(let i=0;i<1+Math.floor(Math.min(t,75)/30);i++){
   let r=random();spawn(t>25&&r<.15?2:t>12&&r<.42?1:0)
  }
 }
 let target=null,min=460
 for(let e of enemies){
  let d=dist(e,p)||.01
  if(d>720){let a=random()*T;e.x=p.x+300*cos(a);e.y=p.y+300*sin(a);d=300}
  if(d<min){min=d;target=e}
  e.flash-=dt;e.hit-=dt
  if(e===boss&&(e.fire-=dt)<=0){
   e.fire=1.85
   for(let j=0;j<12;j++)shoot(e,t+j*T/12,115,true)
  }
  let m=e.speed*dt/d;e.x+=(p.x-e.x)*m;e.y+=(p.y-e.y)*m
  if(d<e.r+14){hurt(e===boss?25:12);if(mode!=='play')return}
  if(e.hit<=0&&Math.abs(d-70)<e.r+11)blades((x,y)=>{if(hypot(x-e.x,y-e.y)<e.r+11){damage(e,26);e.hit=.2}})
 }
 if(mode!=='play')return
 if(target&&cd<=0){
  cd=.32*Math.pow(.82,p.u[1]);beep(530,.05)
  for(let i=0;i<=p.u[0];i++)shoot(p,atan2(target.y-p.y,target.x-p.x)+(i-p.u[0]/2)*.115,465,false)
 }
 if(p.u[3]&&pulse<=0){
  pulse=2.4-.2*p.u[3];let r=105+16*p.u[3];fx.push({...p,r,life:.25,col:mint})
  for(let e of enemies)if(dist(e,p)<r)damage(e,16*p.u[3])
 }
 for(let b of shots){
  b.life-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt
  if(b.bad){if(dist(b,p)<20){hurt(15);b.life=0}}
  else for(let e of enemies)if(e.hp>0&&dist(b,e)<e.r+6){damage(e,21+save.power*3+12*p.u[4]);b.life=0;break}
  if(mode!=='play')return
 }
 shots=shots.filter(b=>b.life>0);enemies=enemies.filter(e=>e.hp>0)
 fx=fx.filter(f=>(f.life-=dt)>0)
 gems=gems.filter(g=>{
  let d=dist(g,p)
  if(d<22){p.xp+=g.v;return false}
  if(d<108+p.u[5]*55){g.x+=(p.x-g.x)*420*dt/d;g.y+=(p.y-g.y)*420*dt/d}
  return true
 })
 if(mode==='play'&&p.xp>=p.need)level()
}
function meter(x,y,w,h,v,col){
 bar(x,y,w,h,h/2,ink);if(v>0)bar(x+2,y+2,(w-4)*Math.min(v,1),h-4,h/2,col)
}
function arena(){
 sea(false)
 c.save();c.translate(195-p.x,H/2-p.y)
 for(let g of gems)at(g.x,g.y,g.v===3?1.6:1,.785,()=>{bar(-5,-5,10,10,2,mint,ink,1);bar(-4,-4,5,5,1,white)})
 for(let e of enemies){
  if(Math.abs(e.x-p.x)>250||Math.abs(e.y-p.y)>H/2+65)continue
  at(e.x,e.y,e.r/14,.13*sin(t*6+e.x*.01),()=>{beast(e.k);if(e.flash>0)dot(0,0,14,'#ffffffbd')})
 }
 for(let b of shots)at(b.x,b.y,1,atan2(b.vy,b.vx),()=>{if(b.bad)dot(0,0,6,pink,white);else{poly('#ffb34799',0,-4,-22,0,0,4);oval(0,0,8,4,white,gold)}})
 for(let f of fx){c.globalAlpha=f.life*4;dot(f.x,f.y,f.r*(1-f.life*4),null,f.col,4)}c.globalAlpha=1
 blades((x,y,a)=>at(x,y,1,a,()=>{oval(0,0,7,16,mint,white);dot(0,0,4,ink)}))
 if(p.inv>0)dot(p.x,p.y,30,'#ffffff30',mint)
 at(p.x,p.y,.48,0,cat);meter(p.x-24,p.y+26,48,8,p.hp/p.max,'#81ff82')
 c.restore()
 bar(12,23,366,77,19,'#041a36dd')
 txt('Lv.'+p.lv,50,49,19,gold);txt('击破 '+kills,129,49,15)
 txt(String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0'),241,49,23)
 button('Ⅱ',346,49,42,34,pauseGame,ink)
 meter(25,76,340,12,p.xp/p.need,mint)
 if(boss){txt('海沟女王',195,123,16,pink,4);meter(66,138,258,13,boss.hp/boss.max,pink)}
 else if(t>85)txt('警告  ·  首领接近',195,132,21,gold,5)
 if(t<6&&!joy)txt('拖动屏幕移动，靠近绿晶升级',195,H*.71,17,white,5)
 if(joy){
  let x=joy.u-joy.x,y=joy.v-joy.y,m=34/Math.max(34,hypot(x,y))
  dot(joy.x,joy.y,43,'#ffffff18','#ffffff70');dot(joy.x+x*m,joy.y+y*m,19,'#ffffff88')
 }
 button(burst>0?Math.ceil(burst)+' 秒':'震爆',327,H-74,88,54,dash,burst>0?ink:gold)
}
function overlay(){
 c.fillStyle='#02132cce';c.fillRect(0,0,W,H)
 let y=H/2
 if(mode==='level'){
  txt('选择强化',195,y-206,34,white,6);txt('潜艇等级  '+p.lv,195,y-158,17,gold)
  choices.forEach((k,i)=>{
   let a=y-75+116*i
   button('',195,a,342,97,()=>pick(k),ink)
   dot(67,a,24,['#fbae43',mint,'#88bcff'][i]);txt(['弹','速','刃','波','爆','磁','推','修'][k],67,a,22,ink)
   txt(upgrades[k][0]+'  Lv.'+(1+p.u[k]),221,a-16,19,gold)
   txt(upgrades[k][1],222,a+16,14)
  })
 }else{
  let paused=mode==='pause'
  txt(paused?'已暂停':win?'海沟已肃清':'潜艇失联',195,y-170,36,win&&!paused?gold:white,6)
  txt('生存 '+Math.floor(t)+' 秒     击破 '+kills+'     等级 '+p.lv,195,y-107,17)
  if(paused){
   txt('拖动走位，点击震爆清除附近弹幕',195,y-51,15,mint)
   txt('击败 90 秒出现的海沟女王即可通关',195,y-19,15)
  }else txt('获得 '+reward+' 枚金币',195,y-39,23,gold)
  button(paused?'继续战斗':'再潜一次',195,y+57,234,58,paused?()=>mode='play':start)
  button(paused?'放弃本局':'返回港湾',195,y+139,200,45,()=>mode='home',ink)
 }
}
function pauseGame(){joy=null;if(mode==='play')mode='pause'}
function back(){if(mode==='play')pauseGame();else if(mode==='pause')mode='play';else if(mode==='dock'||mode==='end')mode='home'}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame()})
function coords(e){return [(e.clientX-cv.getBoundingClientRect().left)/scale,e.clientY/scale]}
cv.onpointerdown=e=>{
 if(!audio&&window.AudioContext)audio=new AudioContext()
 if(audio&&audio.state==='suspended')audio.resume()
 let [x,y]=coords(e)
 for(let b of buttons)if(Math.abs(x-b.x)<=b.w/2&&Math.abs(y-b.y)<=b.h/2){
  buttons=[];b.act();beep(710);return
 }
 if(mode==='play'&&!joy){cv.setPointerCapture(e.pointerId);joy={x,y,u:x,v:y,id:e.pointerId}}
}
cv.onpointermove=e=>{if(joy&&joy.id===e.pointerId)[joy.u,joy.v]=coords(e)}
cv.onpointercancel=cv.onpointerup=e=>{if(joy&&joy.id===e.pointerId)joy=null}
let prev=0
function frame(ms){
 let dt=Math.min((ms-prev)/1000,.05);prev=ms;clock+=dt;buttons=[]
 if(mode==='home')home()
 else if(mode==='dock')dock()
 else{
  if(mode==='play')update(dt)
  arena()
  if(mode!=='play'){buttons=[];overlay()}
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
