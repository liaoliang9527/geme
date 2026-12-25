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
const ink='#151a28',mint='#69ffe4',gold='#ffca38',white='#f5ffff',pink='#ff6042'
function at(x,y,s,a,f){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);f();c.restore()}
function paint(col,b,w){if(col){c.fillStyle=col;c.fill()}if(b){c.strokeStyle=b;c.lineWidth=w||2;c.stroke()}}
function oval(x,y,r,h,col,b,w){c.beginPath();c.ellipse(x,y,r,h,0,0,T);paint(col,b,w)}
function dot(x,y,r,col,b,w){oval(x,y,r,r,col,b,w)}
function poly(col,...p){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();paint(col)}
function bar(x,y,w,h,r,col,b,l){r=Math.min(w/2,r,h/2);c.beginPath();c.moveTo(x+r,y);for(let [u,v,i,j] of [[x+w,y,x+w,y+h],[x+w,y+h,x,y+h],[x,y+h,x,y],[x,y,x+w,y]])c.arcTo(u,v,i,j,r);c.closePath();paint(col,b,l)}
function txt(t,x,y,n=16,col=white,stroke=0){c.font='900 '+n+'px "PingFang SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif';c.textAlign='center';c.textBaseline='middle';if(stroke){c.lineWidth=stroke;c.strokeStyle=ink;c.strokeText(t,x,y)}c.fillStyle=col;c.fillText(t,x,y)}
function grad(y,h,...a){let g=c.createLinearGradient(0,y,0,h);a.forEach((v,i)=>g.addColorStop(i/(a.length-1),v));return g}
function shell(x,y,s){
 at(x,y,s,0,()=>{
  dot(0,2,10,'#a6480d',ink,1.8)
  dot(0,-1,9.5,gold,ink,1.6)
  dot(0,-1,6.8,'#e58815','#fff3a1',1.1)
  poly('#fff9c4',0,-7,4.5,-1,0,5,-4.5,-1)
  poly('#ffbd1b',0,-7,4.5,-1,0,5)
 })
}
const stages=['日落高架','霓虹港口','极夜电站',...Routes.maps.map(m=>m[0])],bosses=['铁颚工头','深港毒王','熔核巨像'],sky=[['#e34c36','#ffb548','#ffed96'],['#392760','#b45491','#fa927a'],['#142b55','#2688a3','#8bffec']]
let mode='home',clock=0,buttons=[],audio,joy=null,msg='',until=0
let db={coin:0,open:0,rank:[0,0,0],loot:[0,0,0],gear:[0,0,0],tal:Array(9).fill(0),sound:true,best:0,clear:[0,0,0]}
try{Object.assign(db,JSON.parse(localStorage.blockZero||'{}'))}catch(e){}
if(!Array.isArray(db.tal))db.tal=Array(9).fill(0)
while(db.tal.length<9)db.tal.push(0)
let stage=db.open
const Arm=createArmory(),Loadout=createLoadout(Arm),Forge=createForge(Arm,Loadout)
Arm.init()
function save(){try{localStorage.blockZero=JSON.stringify(db)}catch(e){toast('无法写入本机存档')}}
function toast(s){msg=s;until=clock+1.7}
function beep(f,d=.08){
 if(!audio||!db.sound)return
 let o=audio.createOscillator(),g=audio.createGain()
 o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*.27,audio.currentTime+d)
 g.gain.value=.055;g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d)
 o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+d)
}
function chime(){
 if(!audio||!db.sound)return
 const now=audio.currentTime
 ;[[520,780,0,.11],[780,1180,.07,.16]].forEach(([a,b,off,d])=>{
  let o=audio.createOscillator(),g=audio.createGain()
  o.type='triangle';o.frequency.setValueAtTime(a,now+off);o.frequency.exponentialRampToValueAtTime(b,now+off+d)
  g.gain.setValueAtTime(.045,now+off);g.gain.exponentialRampToValueAtTime(.001,now+off+d)
  o.connect(g);g.connect(audio.destination);o.start(now+off);o.stop(now+off+d)
 })
}
function siren(){
 if(!audio||!db.sound)return
 const now=audio.currentTime
 ;[[180,310,0,.24],[190,340,.28,.28]].forEach(([a,b,off,d])=>{
  let o=audio.createOscillator(),g=audio.createGain()
  o.type='sawtooth';o.frequency.setValueAtTime(a,now+off);o.frequency.exponentialRampToValueAtTime(b,now+off+d)
  g.gain.setValueAtTime(.038,now+off);g.gain.exponentialRampToValueAtTime(.001,now+off+d)
  o.connect(g);g.connect(audio.destination);o.start(now+off);o.stop(now+off+d)
 })
}
function chestFanfare(){
 if(!audio||!db.sound)return
 const now=audio.currentTime
 ;[[440,554,0,.12],[554,659,.1,.14],[659,880,.22,.28]].forEach(([a,b,off,d])=>{
  let o=audio.createOscillator(),g=audio.createGain()
  o.type='triangle';o.frequency.setValueAtTime(a,now+off);o.frequency.exponentialRampToValueAtTime(b,now+off+d)
  g.gain.setValueAtTime(.05,now+off);g.gain.exponentialRampToValueAtTime(.001,now+off+d)
  o.connect(g);g.connect(audio.destination);o.start(now+off);o.stop(now+off+d)
 })
}
function line(col,w,...p){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);paint(null,col,w)}
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function btn(label,x,y,w,h,fn,color=ink,n=16){
 UI.button(label,x,y,w,h,fn,color,n)
}
function hero(move=0,aim=.22,maxGun=false){
 let step=sin(clock*18)*move
 oval(0,45,39,7,'#09132560')
 for(let i of [-1,1])bar(i*14-10,26+step*i,21,18,6,'#394254',ink,4)
 bar(-26,-5,54,40,12,'#e98220',ink,4)
 bar(-40,-7,20,34,5,'#475265',ink,4)
 poly('#df392a',-13,8,-53,7,-79,-7+sin(clock*4)*6,-70,9,-81,18,-44,22,-17,17)
 bar(-31,0,62,15,6,pink,ink,3)
 bar(-42,-63,84,69,29,grad(-60,6,'#ffe663','#ffad20','#f78416'),ink,4)
 line('#fff7b0',4,-32,-47,-24,-55,-14,-57)
 bar(-29,-43,68,44,16,'#374158',ink,4)
 bar(-24,-38,60,32,12,ink)
 poly(mint,-14,-29,1,-24,1,-15,-14,-20)
 poly(mint,27,-29,12,-24,12,-15,27,-20)
 bar(-45,-32,14,24,5,'#5d6676',ink,3)
 rect(-41,-25,6,9,gold)
 at(11-(mode==='play'&&flash>0?5:0),18,1,aim,()=>{
  if(maxGun)return VFX.ultimate.cannon()
  bar(6,0,14,19,2,'#475265',ink,3)
  bar(28,-6,28,10,2,'#495567',ink,3)
  bar(49,-8,9,14,2,'#9da5a6',ink,3)
  bar(-24,-11,60,20,4,'#536277',ink,4)
  rect(0,-7,30,7,gold)
  bar(-2,-18,18,7,2,'#839297',ink,3)
  dot(-16,3,10,gold,ink,3);dot(23,7,7,'#333d53',ink)
 })
}
function zombie(k,a){
 let skin=['#91c678','#bf87d8','#61c9bc','#ef9581'][k],coat=['#61607c','#e54256','#297490','#853d44'][k]
 oval(0,13,14,4,'#12182770')
 for(let i of [-1,1]){
  bar(i*6-3,6,7,7+sin(clock*10+a)*i*2,2,ink)
  dot(i*12,4,4,skin,ink)
 }
 bar(-9,-1,18,12,3,coat,ink)
 bar(-13,-17,26,21,6,skin,ink)
 rect(-10,-16,12,3,'#32414e')
 if(k>=2){bar(-14,-20,28,9,4,gold,ink);rect(-3,-20,5,8,'#dd752b')}
 for(let i of [-1,1]){dot(6*i,-6,4,ink);dot(6*i,-6,2,k===3?pink:gold)}
 rect(-3,0,7,2,ink)
 if(k===3)for(let i of [-1,1])poly(white,10*i,-16,16*i,-26,15*i,-14)
}
function skyline(){
 let h=H*.69
 rect(0,0,W,H,ink);rect(0,0,W,h,grad(0,h,...sky[stage%3]))
 dot(215,h*.62,113,'#ffed9b44');dot(215,h*.62,97,'#fff3af')
 for(let j=0;j<3;j++)for(let i=0;i<14;i++){
  let x=i*34-j*7,y=h*(.51+j*.145)+sin(i*13.8+j*8)*42-Math.abs(195-x)*.39
  let col=['#3e29483a','#392a49a8','#222338'][j]
  rect(x,y,34,h-y,col);rect(x+3,y-8,14,8,col);rect(x+7,y-30,2,24,col)
  for(let l=0;l<4;l++)for(let m=0;m<3;m++)if((i*l+m+j)%3===1)rect(x+5+m*9,y+7+l*13,4,7,'#ffc66888')
 }
 for(let x of [35,354]){
  rect(x,h*.36,6,h*.64,ink);rect(x-20,h*.4,46,5,ink)
  for(let a of [-14,0,13]){c.beginPath();c.moveTo(x+a,h*.4);c.quadraticCurveTo(x-56,h*.62+a,x-156,h*.45);paint(null,ink,2)}
 }
 for(let i=0;i<9;i++)at(i*48-4,h-28+sin(i*4)*13,1.7+sin(i)*.4,sin(i)*.2,()=>zombie(i%3,i))
 for(let i=0;i<35;i++)rect((i*174+clock*12)%405,(i*41+h-clock*23%h)%h,3,5,'#fff895bb')
 at(190,H*.471+sin(clock*3)*3,Math.min(2,H/395),-.08,hero)
 rect(0,h-95,W,100,grad(h-95,h,'#151a2800',ink))
}
function home(){UI.homeScreen()}
const names=['脉冲枪','旋轮','雷击','燃烧罐','连发器','磁芯','电容','催化剂','急救包','轻靴','合金板','脉冲力场','浮游无人机']
const desc=['射速和伤害提高','增加环绕锯片','电击多个目标','向敌群投掷燃烧罐','射速提高 15%','拾取距离 +50','所有伤害 +20%','范围扩大 20%','恢复 40，生命上限 +10','移速提高 12%','减伤 10%','脚下生成减速电击力场','自动发射追踪微型飞弹']
const evo=['星爆机炮','风暴双环','天罚电网','熔岩禁区']
const evoName=k=>k<4?evo[k]:k===11?'超导力场':k===12?'毁灭蜂群':''
const pairOf=k=>k<4?k+4:k<8?k-4:k===11?10:k===10?11:k===12?9:k===9?12:-1
const isWeapon=k=>k<4||k===11||k===12
const stats=()=>Arm.build()
function shop(){UI.garage()}
const TALENTS=[
 {name:'体魄',icon:8,desc:'生命 +15 / 级'},
 {name:'精准',icon:4,desc:'攻击 +8% / 级'},
 {name:'再生',icon:6,desc:'每 5 秒恢复 1 点 / 级'},
 {name:'致命一击',icon:0,desc:'暴击 +2.5% · 暴伤 +6%'},
 {name:'迅捷装填',icon:2,desc:'攻速 +5% · 冷却 -3%'},
 {name:'斩杀本能',icon:3,desc:'精英/首领 +7% · 斩精英回血'},
 {name:'疾步轻装',icon:9,desc:'移速 +4% · 闪避 +2%'},
 {name:'磁能扩容',icon:5,desc:'拾取 +18 · 经验 +6%'},
 {name:'战术补给',icon:10,desc:'重抽 +1(1/3/5级) · 金币 +6%'}
]
function train(i,cost){
 if(db.tal[i]>=5)return
 if(db.coin<cost)return toast('金币不足，出击赚取金币')
 db.coin-=cost;db.tal[i]++;toast(TALENTS[i].name+'提升至 '+db.tal[i]+' 级');save();beep(960)
}
function resetTalents(){
 let refund=0
 for(let i=0;i<db.tal.length;i++){
  const n=db.tal[i]||0
  refund+=24*n+7*n*(n-1)
  db.tal[i]=0
 }
 if(!refund)return toast('暂无已学习的天赋')
 db.coin+=refund;save();toast('已重置天赋，返还 '+refund+' 金币');beep(840)
}
let enemySlow=false,demo=-1,cans=[],evolvedDemo=false,peekLevel=false,bossIntro=null,bossFall=null,hordeAlert=null,confetti=[]
let p,t,kills,mobs,shots,drops,fx,pools,props,boss,spawnIn,nextElite,nextCrate,nextHorde,choices,win,reward,reroll,maxReroll=2,aim,heading=0
const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y)
function start(){
 op=null;until=0;Routes.reset()
 demo=-1;cans=[];VFX.reset()
 let s=stats();newEffects();accumulator=0
 t=kills=spawnIn=aim=heading=0;nextElite=40;nextCrate=14;nextHorde=36;boss=joy=bossIntro=bossFall=hordeAlert=null;confetti=[];maxReroll=2+Math.ceil((db.tal[8]||0)/2);reroll=maxReroll
 mobs=[];shots=[];drops=[];fx=[];pools=[];props=[]
 p={...s,x:0,y:0,max:s.hp,lv:1,xp:0,need:6,lootCoins:0,u:[1,0,0,0,0,0,0,0,0,0,0,0,0],shot:0,zap:0,fire:0,field:0,drone:0,inv:0,bomb:0,heal:5}
 Loadout.begin()
 mode='play'
 for(let i=0;i<7;i++)spawn(0,i*T/7,158+i*19)
}
function threat(){return Math.max(0,t-25)/60}
function spawn(k,a=random()*T,r=300,elite=false){
 const diff=Ops.difficulty(),w=threat()
 const timeScale=k===3?(1+w*.16):(1+w*.52+w*w*.16)
 let hp=([20,14,62,19400][k]+Math.floor(t/20)*7)*(1+.31*diff)*timeScale*(elite?6:1)
 const spd=[43,86,32,87][k]+random()*9+diff*6+t*.2+Math.min(28,w*9)
 let e={x:p.x+r*cos(a),y:p.y+r*sin(a),hp,max:hp,k,elite,tier:w+diff*.35,r:elite?27:[13,11,18,36][k],speed:spd,flash:0,hit:0,fire:1,angle:a}
 mobs.push(e)
 if(k===3){
  boss=e
  if(demo<0){bossIntro={area:Ops.area(),start:clock,dur:2.8};red=.38;kick=6;siren()}
 }
}
function roll(){
 let old=choices||[]
 let pool=names.map((_,i)=>i).filter(i=>isWeapon(i)?p.u[i]<4||(p.u[i]===4&&p.u[pairOf(i)]):i===8?p.u[i]<6:p.u[i]<4)
 choices=[]
 let first=pool.findIndex(i=>isWeapon(i)&&p.u[i]===4)
 if(first>=0)choices.push(pool.splice(first,1)[0])
 while(pool.length&&choices.length<3){
  let fresh=pool.filter(k=>!old.includes(k)),opts=reroll<2&&fresh.length?fresh:pool
  let k=opts[Math.floor(random()*opts.length)]
  choices.push(k);pool.splice(pool.indexOf(k),1)
 }
}
function spawnConfetti(){
 const cols=[gold,'#00f5ff','#ff2ea6','#6bff9e','#fff3a8']
 confetti=Array.from({length:28},(_,i)=>({x:18+random()*354,y:-20-random()*140,vx:(random()-.5)*46,vy:65+random()*95,a:random()*T,va:(random()-.5)*8,w:6+random()*5,h:4+random()*3,col:cols[i%cols.length]}))
}
function breakProp(c){
 ring(c,58,gold);scatter(c,gold,10);beep(980,.1)
 const r=random()
 if(r<.25)drops.push({x:c.x,y:c.y,v:0,crateItem:'magnet'})
 else if(r<.5)drops.push({x:c.x,y:c.y,v:0,crateItem:'nuke'})
 else if(r<.8)drops.push({x:c.x,y:c.y,v:0,coin:25})
 else drops.push({x:c.x,y:c.y,v:-1})
}
function pick(i){
 p.upAt=t;p.upSlot=i;peekLevel=false;confetti=[]
 p.u[i]++;if(i===8){p.max+=10;p.hp=Math.min(p.max,p.hp+40)}
 if(isWeapon(i)&&p.u[i]===5){until=0;if(i<4)VFX.ultimate.evolve(i);else toast('进化解锁 · '+evoName(i));beep(1500,.45)}
 if(demo<0){
  p.inv=Math.max(p.inv,1.1);p.resumeAt=t+.65;ring(p,112,gold)
  for(let e of mobs){
   if(e.hp<=0||e.elite||e===boss)continue
   let d=dist(e,p)
   if(d>0&&d<112){let push=(112-d)*.42;e.x+=(e.x-p.x)/d*push;e.y+=(e.y-p.y)/d*push}
  }
 }
 mode='play'
}
function finish(ok){
 if(mode!=='play'||demo>=0)return
 if(op){Ops.finishRun(ok);return}
 mode='end';win=ok;joy=null;reward=Math.round((Math.floor(kills/3)+Math.min(stage,2)*Math.floor(kills/8)+(ok?60:0)+(p.lootCoins||0))*(1+(db.tal[8]||0)*.06))
 if(ok&&!p.daily&&Routes.active())Routes.victory()
 else if(ok&&!p.daily){db.open=Math.max(db.open,Math.min(2,stage+1));db.clear[stage]++}
 db.coin+=reward;db.best=Math.max(db.best,kills)
 Loadout.settle(ok);save();beep(ok?1200:130,.45)
}
function hurt(n,source){
 if(p.inv>0||op&&Ops.damaged()||Loadout.protect())return
 n*=1-p.armor/100
 if(source)VFX.hostile.contact(source)
 p.hitAt=t;p.beforeHit=p.hp
 red=.31;kick=4;popup(p,'−'+Math.ceil(n*(1-.1*p.u[10])),pink,20);p.inv=.68;p.hp=Math.max(0,p.hp-Math.ceil(n*(1-.1*p.u[10])));beep(90,.19)
 if(!p.hp&&!Loadout.revive())finish(false)
}
function ring(o,r,col){fx.push({x:o.x,y:o.y,r,col,life:.28})}
function hit(e,n,source=0,evolved=source<4&&p.u[source]===5){
 if(e.hp<=0||mode!=='play')return
 const v=p.v,crit=random()<.12+v[2]/100
 let damage=n*p.atk*(1+.2*p.u[6])*(crit?1.65+v[3]/100:1)
 if(e===boss)damage*=1+v[9]/100
 else if(e.elite&&db.tal[5])damage*=1+db.tal[5]*.07
 if(source!==0)damage*=1+v[10]/100
 if(source===3&&p.set[0]>=2)damage*=1.5
 if(p.fury>t||p.set[3]===6&&p.hp<p.max*.5)damage*=1.85
 report[source]+=Math.min(e.hp,damage);e.hp-=damage
 if(e.flash<=0||crit){
  popup(e,Math.round(damage)+(crit?'!':''),crit?gold:white,crit?19:13)
  VFX.impact(e,source===5?2:source,crit,evolved)
 }
 if(!e.elite&&e!==boss){
  let d=dist(e,p)||1,force=source===4?32:source===3?7:source===2?11:10
  e.x+=(e.x-p.x)*force/d;e.y+=(e.y-p.y)*force/d
 }else if(e.elite){
  let d=dist(e,p)||1,force=source===4?12:2.2
  e.x+=(e.x-p.x)*force/d;e.y+=(e.y-p.y)*force/d
 }
 e.flash=.065
 if(e.hp<=0){
  kills++;chain++;chainTime=1.75;record=Math.max(record,chain)
  scatter(e,['#a8fb8e','#dc94ff',mint,gold][e.k],6)
  if(e.elite){
   magnet=2.5;beep(1120,.35)
   if(db.tal[5]){const heal=db.tal[5]*4;p.hp=Math.min(p.max,p.hp+heal);popup(p,'+'+heal,mint,17)}
  }
  ring(e,e.r*1.65,gold)
  drops.push({x:e.x,y:e.y,v:e.elite?10:e.k===2?3:1})
  if(demo<0){
   if(e===boss){for(let j=0;j<6;j++){let a=j*T/6;drops.push({x:e.x+32*cos(a),y:e.y+32*sin(a),v:0,coin:10})}}
   else if(e.elite){for(let j=0;j<3;j++){let a=j*T/3+e.angle;drops.push({x:e.x+20*cos(a),y:e.y+20*sin(a),v:0,coin:5})}}
   else if(random()<.12){drops.push({x:e.x+12,y:e.y-8,v:0,coin:e.k===2?3:1})}
  }
  Loadout.drop(e)
  if(e.elite||random()<.014)drops.push({x:e.x+24,y:e.y,v:-1})
  if(e===boss&&demo<0){
   bossFall={x:e.x,y:e.y,area:Ops.area(),angle:e.angle,start:clock,opened:false,openAt:0}
   alerts=[];kick=7;ring(e,140,gold);scatter(e,gold,18);chestFanfare()
  }
  if(op)Ops.defeated(e)
  else if(Routes.active())Routes.slain(e)
  else if(e===boss){boss=null;finish(true)}
 }
 if(mode==='play')Loadout.onHit(e,crit,Math.min(damage,e.max),source)
}
function blades(fn){
 let n=p.u[1],r=64+9*p.u[7]
 for(let i=0;i<(n===5?9:n);i++){let outer=i>=5,a=(outer?-1:1)*t*4+i*T/(outer?4:n),d=outer?r+47:r;fn(p.x+d*cos(a),p.y+d*sin(a),a,outer)}
}
function bladeStrike(e){blades((x,y)=>{if(e.hit<=0&&hypot(x-e.x,y-e.y)<e.r+11){hit(e,27,1);e.hit=.2}})}
function shoot(o,a,s,bad,lane=0){shots.push({lane,style:bad?VFX.hostile.style(o):null,x:o.x,y:o.y,vx:cos(a)*s,vy:sin(a)*s,bad,age:0,hot:!bad&&p.u[0]===5,life:bad?4:1.1});if(!bad)Loadout.shot(shots[shots.length-1])}
function bomb(){
 if(p.bomb>0||mode!=='play')return
 if(op){Ops.attack();return}
 kick=db.lightFx?2:5;p.bomb=9*(1-p.v[6]/100);p.inv=Math.max(p.inv,1);VFX.detonate(p.x,p.y,216,true)
 for(let e of mobs)if(dist(e,p)<216)hit(e,110,4)
 shots=shots.filter(b=>!b.bad||dist(b,p)>216)
}
// Prevent new challenges from firing continuously at enemies outside the view.
// Once fired, bullets can still travel through the edge of the camera.
function inSight(e){
 return !op||e===boss||Math.abs(e.x-p.x)<182&&Math.abs(e.y-p.y)<H/2-86
}
function update(dt){
 t+=dt;VFX.tick(dt);effects(dt);if(mode!=='play')return;for(let k of ['inv','shot','zap','fire','field','drone','bomb','heal'])p[k]-=dt
 Loadout.tick(dt);if(mode!=='play')return
 if(p.heal<=0){p.heal+=5;p.hp=Math.min(p.max,p.hp+p.regen)}
 if(joy&&!(op&&op.dash)){let x=joy.u-joy.x,y=joy.v-joy.y,m=dt*p.speed*(1+.12*p.u[9])/Math.max(36,hypot(x,y));p.x+=x*m;p.y+=y*m;if(hypot(x,y)>4)heading=atan2(y,x)}
 // Spawn destructible 2.5D supply crates periodically on the map
 if(demo<0&&t>=nextCrate){
  nextCrate+=18
  if(props.length<3){
   let a=random()*T,r=170+random()*80
   props.push({x:p.x+r*cos(a),y:p.y+r*sin(a),hp:36,max:36,flash:0})
  }
 }
 // Periodic 360-degree horde encirclement waves in main stages & Endless
 if(demo<0&&!boss&&(!op||op.id===3)&&!Routes.active()&&t>=nextHorde){
  nextHorde+=45
  hordeAlert={start:clock,dur:2.4};siren();kick=4
  const count=18,kindMob=t>70?1:0
  for(let j=0;j<count;j++){
   spawn(j%4===0?1:kindMob,j*T/count,258)
   const m=mobs[mobs.length-1];m.hp=m.max=Math.round(m.max*.78)
  }
 }
 if(demo<0&&p.kit[5]&&joy&&!db.lightFx&&t>=p.trailAt){
  p.trailAt=t+.069;p.trail.push({x:p.x,y:p.y,t});if(p.trail.length>8)p.trail.shift()
 }
 if(op){
  spawnIn-=dt
  Ops.tick(dt)
  if(mode!=='play')return
 }else if(Routes.active()){
  spawnIn-=dt;Routes.tick(dt);if(mode!=='play')return
 }else{
  if(t>=(p.daily?45:120)&&!boss){spawn(3,-pi/2,223);if(p.daily)boss.hp=boss.max=3600;burstClock=1.1}
  else if(t>=nextElite&&!boss){spawn(2,-pi/2,205,true);nextElite+=p.daily?16:40;toast('精英突袭')}
  spawnIn-=dt
  if(spawnIn<=0&&mobs.length<125){
   spawnIn=boss ? .52 : Math.max(.2,.57-t*.0034-stage*.035)
   const brute=t>85?.34:t>50?.25:t>20?.18:0,runner=t>70?.62:t>40?.5:t>12?.39:0
   for(let i=0;i<1+Math.floor(Math.min(t,120)/36);i++){
    let r=random();spawn(r<brute?2:r<runner?1:0)
   }
  }
 }
 spaceCrowd()
 let target=null,min=395
 for(let e of mobs){
  if(e.hp<=0)continue
  let d=dist(e,p)||.01
  if(d>560&&!e.raider){let a=random()*T;e.x=p.x+295*cos(a);e.y=p.y+295*sin(a);d=295}
  if(d<min&&inSight(e)){min=d;target=e}
  e.flash-=dt;e.hit-=dt
  if(e.ice>t){
   if(e.hit<=0&&d<185)bladeStrike(e)
   continue
  }
  if(op&&e===boss){
   if((e.fire-=dt)<=0)Ops.fireBoss(e)
  }else if((e===boss||e.elite)&&(e.fire-=dt)<=0){
   VFX.hostile.volley(e)
   const zone=op?stage%3:Routes.area(),w=threat()
   e.fire=e.elite?Math.max(1.75,2.6-w*.35):Math.max(1.05,1.6-zone*.22-w*.12)
   let n=e.elite?6+Math.min(4,Math.floor(w*1.5)):12+zone*3+Math.min(4,Math.floor(w*1.5))
   for(let j=0;j<n;j++)shoot(e,t+j*T/n,112+zone*14+Math.min(42,w*16),true)
   if(e===boss&&zone)shoot(e,atan2(p.y-e.y,p.x-e.x),210+Math.min(40,w*15),true)
  }
  if(op){
   if(Ops.steer(e,d,dt)){if(mode!=='play')return;continue}
  }else{
   const calm=demo<0&&p.resumeAt>t?(.35+.65*(1-(p.resumeAt-t)/.65)):1
   const fieldR=p.u[11]?(58+p.u[11]*13)*(1+.15*p.u[7]):0
   const slow=fieldR&&d<fieldR?(p.u[11]===5?.5:.65):1
   let m=e.speed*calm*slow*dt/d;e.x+=(p.x-e.x)*m;e.y+=(p.y-e.y)*m
  }
  if(d<e.r+13){
   const scale=Ops.difficulty()+threat()*.8
   hurt(e===boss?26+Math.floor(scale*2.2):e.elite?16+Math.floor(scale*2.2):12+Math.floor(scale*1.9),e)
   if(mode!=='play')return
  }
  if(e.hit<=0&&d<185)bladeStrike(e)
 }
 if(mode!=='play')return
 let u=p.u
 if(target&&target.hp<=0){
  target=null;min=395
  for(let e of mobs)if(e.hp>0&&inSight(e)&&dist(e,p)<min){target=e;min=dist(e,p)}
 }
 if(target&&u[0]&&p.shot<=0){
  flash=.063;aim=atan2(target.y-p.y,target.x-p.x)
  p.shot=(.34-u[0]*.034)*Math.pow(.85,u[4])*(Ops.boosted() ? .5 : 1)/(1+p.v[4]/100);VFX.muzzle()
  let n=u[0]===5?5:u[0]>=3?3:1
  if(!Loadout.fire(target,n))for(let i=0;i<n;i++){
   let a=aim+(i-(n-1)/2)*.136
   shoot(p,a,475,false,i-(n-1)/2)
   if(Ops.active(1))shoot(p,a+pi,475,false,i-(n-1)/2)
  }
 }
 if(u[2]&&p.zap<=0){
  let targets=mobs.filter(e=>e.hp>0&&inSight(e)&&dist(e,p)<338).sort((a,b)=>dist(a,p)-dist(b,p)).slice(0,u[2]*2)
  if(targets.length){
   p.zap=(u[2]===5?.61:1.6)*(1-p.v[6]/100)
   VFX.strike(targets,u[2]===5)
   for(let e of targets)hit(e,32+u[2]*6,2)
  }
 }
 if(target&&target.hp>0&&u[3]&&p.fire<=0){
  p.fire=(2.6-.28*u[3])*(1-p.v[6]/100)
  // Keep a world-space landing point. Lead a closing enemy during the throw.
  let flight=.22+Math.min(.22,min/1200),lead=Math.min(.78,target.speed*flight/Math.max(min,1))
  cans.push({sx:p.x,sy:p.y,x:target.x+(p.x-target.x)*lead,y:target.y+(p.y-target.y)*lead,
    elapsed:0,flight,h:36+.12*min,r:(42+u[3]*10)*(1+.2*u[7]),evolved:u[3]===5,seed:t})
 }
 for(let b of cans){
  b.elapsed+=dt
  if(b.elapsed>=b.flight){
   pools.push({...b,life:b.evolved?5:2.6,tick:0,age:0})
   VFX.detonate(b.x,b.y,b.r,false,b.evolved)
  }
 }
 cans=cans.filter(b=>b.elapsed<b.flight)
 for(let f of pools){
  f.age+=dt
  f.life-=dt;f.tick-=dt
  if(f.tick<=0){f.tick=.28;for(let e of mobs)if(dist(e,f)<f.r)hit(e,11+u[3]*3,3,f.evolved)}
 }
 pools=pools.filter(f=>f.life>0)
 if(mode!=='play')return
 // New weapon 11: Pulse Force Field (slows & zaps nearby enemies)
 if(u[11]&&p.field<=0){
  const evolved=u[11]===5,fr=(evolved?148:58+u[11]*13)*(1+.15*u[7])
  p.field=(evolved?.22:.34)*(1-p.v[6]/100)
  for(let e of mobs)if(e.hp>0&&dist(e,p)<fr){hit(e,evolved?36:10+u[11]*5,2,evolved);if(mode!=='play')return}
 }
 // New weapon 12: Hover Cyber Drone (fires homing micro-missiles)
 if(u[12]&&p.drone<=0){
  const evolved=u[12]===5
  const dtgt=mobs.filter(e=>e.hp>0&&inSight(e)&&dist(e,p)<360).sort((a,b)=>dist(a,p)-dist(b,p))[0]
  if(dtgt){
   p.drone=(evolved?.2:.72-u[12]*.1)*(1-p.v[6]/100)
   const count=evolved?2:1
   for(let dIdx=0;dIdx<count;dIdx++){
    const ang=t*2.4+dIdx*pi,ox=p.x+cos(ang)*36,oy=p.y+sin(ang)*36-10
    const a=atan2(dtgt.y-oy,dtgt.x-ox)
    shots.push({lane:0,style:null,x:ox,y:oy,vx:cos(a)*420,vy:sin(a)*420,bad:false,age:0,hot:evolved,drone:true,dmg:evolved?42:15+u[12]*6,life:1.35})
   }
  }
 }
 // Damage destructible supply crates with saw blades
 for(let c of props){
  c.flash=Math.max(0,c.flash-dt)
  blades((bx,by)=>{if(c.hp>0&&hypot(bx-c.x,by-c.y)<26){c.hp-=20;c.flash=.08;if(c.hp<=0)breakProp(c)}})
 }
 for(let b of shots){
  if(b.drone){
   let best=220,bt=null
   for(let e of mobs)if(e.hp>0&&dist(e,b)<best){best=dist(e,b);bt=e}
   if(bt&&best>1){b.vx=(bt.x-b.x)*420/best;b.vy=(bt.y-b.y)*420/best}
  }else Loadout.homeShot(b)
  b.age+=dt;b.life-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt
  if(b.bad){if(dist(b,p)<19){VFX.hostile.shatter(b);hurt(15+Math.floor((Ops.difficulty()+threat()*.8)*1.7));b.life=0}}
  else{
   let hitCrate=false
   for(let c of props)if(c.hp>0&&dist(b,c)<22){
    c.hp-=b.dmg||18;c.flash=.08;b.life=0;hitCrate=true
    if(c.hp<=0)breakProp(c)
    break
   }
   if(!hitCrate)for(let e of mobs)if(e.hp>0&&b.passed!==e&&!(b.pierce&&b.pierce.has(e))&&dist(b,e)<e.r+5){
    hit(e,b.dmg||(16+6*u[0]),0,b.hot)
    if(mode!=='play')return
    Loadout.impact(b,e)
    if(mode!=='play')return
    if(b.pierce){b.pierce.add(e);continue}
    if(!b.passed&&Ops.active(0))b.passed=e
    else{b.life=0;VFX.radiant.trailEnd(b)}
    break
   }
  }
  if(mode!=='play')return
 }
 props=props.filter(c=>c.hp>0&&dist(c,p)<950)
 shots=shots.filter(b=>b.life>0);mobs=mobs.filter(e=>e.hp>0);fx=fx.filter(f=>(f.life-=dt)>0)
 drops=drops.filter(g=>{
  let d=dist(g,p)
  if(d<22){
   if(g.crateItem==='magnet'){
    magnet=5;ring(p,180,'#00f5ff');beep(1250,.22);popup(p,'全图吸铁石!',mint,18);return false
   }
   if(g.crateItem==='nuke'){
    kick=8;ring(p,340,gold);VFX.detonate(p.x,p.y,260,true);beep(160,.35);popup(p,'电磁清屏!',gold,19)
    shots=shots.filter(b=>!b.bad)
    for(let e of mobs)if(e.hp>0&&dist(e,p)<380)hit(e,e===boss?320:e.elite?450:9999,4)
    return false
   }
   if(g.coin){
    p.lootCoins=(p.lootCoins||0)+g.coin;scatter(p,gold,3);beep(1320,.06)
    popup(p,'+'+g.coin+' 金币',gold,14);return false
   }
   if(g.v<0&&(p.hp>=p.max||op&&op.fogTime>0))return true
   if(g.v<0){popup(p,'+'+Math.min(25,p.max-p.hp),mint,19);p.hp=Math.min(p.max,p.hp+25)}
   else{p.xpAt=t;p.xp+=g.v*(1+p.v[11]/100);scatter(p,mint,2)}
   return false
  }
  if(magnet>0&&(g.v>0||g.coin))g.pull=true
  if(g.v<0&&(p.hp>=p.max||op&&op.fogTime>0))return d<1100
  if(!g.crateItem&&(g.pull||d<112+p.reach+u[5]*50+(Ops.event(1)?90:0))){let m=Math.min(1,(g.pull?740:450)*dt/d);g.x+=(p.x-g.x)*m;g.y+=(p.y-g.y)*m}
  return d<1100
 })
 if(op){Ops.afterTick();if(mode!=='play')return}
 if(demo<0&&p.xp>=p.need){
  p.xp-=p.need;p.lv++;p.need+=op&&op.id===3&&p.lv>20?10:3;choices=[];roll()
  if(choices.length){mode='level';peekLevel=false;p.lvlAt=clock;joy=null;spawnConfetti();ring(p,118,gold);popup(p,'LEVEL UP!',gold,17);chime()}
  else{p.hp=Math.min(p.max,p.hp+30);ring(p,96,mint);popup(p,'全满级 · 生命+30',gold,15);chime()}
 }
}
function meter(x,y,w,h,v,col){
 bar(x,y,w,h,h/2,ink);if(v>0)bar(x+2,y+2,(w-4)*Math.min(v,1),h-4,h/2,col)
}
function street(){
 if(Routes.active())return Routes.floor()
 const stage=Ops.area()
 rect(p.x-220,p.y-H/2,440,H,['#565767','#393851','#31485a'][stage])
 for(let x=Math.floor((p.x-220)/360)*360;x<p.x+220;x+=360){
  rect(x+112,p.y-H/2,136,H,'#151a283b')
  for(let y=Math.floor((p.y-H/2)/360)*360;y<p.y+H/2;y+=360){
   for(let i=0;i<6;i++){
    line('#151a2828',1,x+i*60,y,x+i*60,y+360)
    line('#151a2828',1,x,y+i*60,x+360,y+i*60)
    rect(x+178,y+i*60,4,27,'#efeac444')
   }
   for(let i=0;i<2;i++){
    rect(x+106+i*144,y,3,360,'#ffcc503c')
    for(let j=0;j<6;j++)rect(x+117+j*22,y+24+i*8,13,8,'#ffffff32')
   }
   for(let i=0;i<2;i++){
    let xx=x+25+i*270,yy=y+85+i*147
    for(let j=0;j<7;j++){
     let xx2=xx+26+32*sin(x+y+j*17),yy2=yy+90+j*4
     rect(xx2,yy2,2+j%5,2,'#0e142c55')
    }
    if(stage===0){bar(xx,yy,41,81,9,'#24283887');bar(xx+4,yy+16,33,39,4,'#171e315e');rect(xx+5,yy+5,10,4,'#eed4a764');rect(xx+26,yy+5,10,4,'#eed4a764')}
    if(stage===0){
     for(let i of [0,1]){rect(xx+5+i*21,yy+72,9,4,'#db5b4566');rect(xx-2+i*40,yy+19,6,12,'#1a203650')}
     line('#8e99aa4d',2,xx+8,yy+22,xx+15,yy+29,xx+11,yy+36)
    }
    if(stage===1){rect(xx-12,yy,67,98,'#a0546944');for(let j=0;j<6;j++)rect(xx-9+j*11,yy,4,98,'#17182a55')}
    if(stage===2){dot(xx+21,yy+30,33,'#19273488','#66edea51',4);poly('#91ffde55',xx+26,yy+5,xx+6,yy+33,xx+22,yy+33,xx+16,yy+55,xx+37,yy+25,xx+20,yy+25)}
    line('#191d2b66',2,xx,yy+127,xx+24,yy+136,xx+14,yy+153,xx+32,yy+161)
   }
  }
 }
}
function drawEnemy(e,stage){
  if(e.hp<=0)return
  const margin=e===boss?82:e.elite?65:42
  if(Math.abs(e.x-p.x)>195+margin||Math.abs(e.y-p.y)>H/2+margin)return
  if(!e.elite&&e!==boss&&!(e.ice>t))VFX.hostile.approach(e)
  if(!e.elite&&e!==boss&&e.tier>=1.25)oval(e.x,e.y,e.r+4,e.r+4,null,e.tier>=2.2?'#ff5252aa':'#ffad3b88',1.6)
  at(e.x,e.y,e.r/14,.09*sin(t*6+e.angle),()=>{zombie(e.k,e.angle);if(e.elite||e===boss){poly(gold,-11,-19,-13,-27,-5,-23,0,-29,6,-23,12,-27,10,-19);line(ink,1,-11,-19,10,-19)}if(e===boss){
   let color=[gold,'#8effa2','#d197ff'][stage]
   for(let side of [-1,1]){
    bar(14*side-4,-4,8,11,2,'#465575',ink,1.5)
    rect(side*14-3,-1,6,2,color)
    if(stage===1){dot(side*14,-10,4,'#135345',ink,1);dot(side*14,-10,2,mint)}
    if(stage===2)line(color,2,side*17,-4,side*20,-11,side*16,-16)
   }
   poly(ink,-9,1,9,1,6,10,-6,10)
   for(let j=-1;j<=1;j++)rect(4*j-1,3,2,5,color)
   if(stage===0)line(gold,2,-10,-12,10,-12)
   VFX.hostile.rig(stage)
  }
  if(e.flash>0)dot(0,0,14,'#ffffffbc')})
  if(op)Ops.mark(e)
  if(e.hp<e.max&&!e.elite&&e!==boss)meter(e.x-12,e.y-e.r-9,24,5,e.hp/e.max,pink)
  if(e.elite)meter(e.x-25,e.y-50,50,7,e.hp/e.max,gold)
}
function drawChest25D(x,y,s=1,tier=5,glow=0){
 const pal=[
  {top:'#e1ecf7',mid:'#96adc4',side:'#556980',trim:'#ffffff',gem:'#b8f0ff',seam:'#e6f4ff'},
  {top:'#7ef5a8',mid:'#35b568',side:'#1c6b3d',trim:'#e5ffe8',gem:'#a8ffda',seam:'#9effc1'},
  {top:'#68cbff',mid:'#3583c9',side:'#1b4978',trim:'#d5ecff',gem:'#69ffe4',seam:'#8ef5ff'},
  {top:'#d8a2ff',mid:'#8d4ed6',side:'#4d2282',trim:'#ffe27a',gem:'#ff8cf2',seam:'#f4b8ff'},
  {top:'#ff7a80',mid:'#d93640',side:'#7d1720',trim:'#ffe27a',gem:'#fff39c',seam:'#ff9e9e'},
  {top:'#fff096',mid:'#ffa61c',side:'#9e5107',trim:'#fffbe0',gem:'#ffffff',seam:'#fff9cc'}
 ][Math.max(0,Math.min(5,tier))]||{}
 at(x,y,s,0,()=>{
  // Isometric ground shadow
  oval(0,22,30,10,'#00000066')
  // Left-front body face
  poly(pal.mid,-25,-2,2,10,2,23,-25,11)
  line(ink,2.2,-25,-2,2,10,2,23,-25,11,-25,-2)
  // Right-side shaded face (3D depth)
  poly(pal.side,2,10,25,-2,25,11,2,23)
  line(ink,2.2,2,10,25,-2,25,11,2,23,2,10)
  // Front & side metallic vertical straps
  poly(pal.trim,-19,1,-14,3,-14,16,-19,14)
  poly(pal.trim,-4,7,1,9,1,22,-4,20)
  poly('#d4b66a',15,3,20,1,20,14,15,16)
  // Side ring handle
  dot(14,11,3.4,null,pal.trim,1.6)
  // Glowing seam when radiating / boss chest
  if(glow>0){
   line(pal.seam,3.5+glow*2,-26,-3,2,9,26,-3)
   line(white,1.5,-24,-3,2,9,24,-3)
  }
  const lift=glow>0?2.5*glow:0
  // 2.5D beveled lid: top bright face
  poly(pal.top,-27,-13-lift,-1,-25-lift,27,-13-lift,2,-1-lift)
  line(ink,2.2,-27,-13-lift,-1,-25-lift,27,-13-lift,2,-1-lift,-27,-13-lift)
  // Top specular bevel highlight
  poly('#ffffff48',-20,-14-lift,-1,-23-lift,18,-14-lift,1,-6-lift)
  // Front lid lip
  poly(pal.mid,-27,-13-lift,2,-1-lift,2,5-lift,-27,-7-lift)
  line(ink,2,-27,-13-lift,2,-1-lift,2,5-lift,-27,-7-lift,-27,-13-lift)
  // Right lid side (shaded)
  poly(pal.side,2,-1-lift,27,-13-lift,27,-7-lift,2,5-lift)
  line(ink,2,2,-1-lift,27,-13-lift,27,-7-lift,2,5-lift,2,-1-lift)
  // 3D lid straps wrapping over the top
  poly(pal.trim,-20,-16-lift,-14,-19-lift,12,-7-lift,7,-4-lift)
  poly(pal.trim,-8,-22-lift,-2,-25-lift,22,-13-lift,17,-10-lift)
  // Front 3D clasp & glowing gem lock
  poly(pal.trim,-17,-2-lift,-7,3-lift,-7,13-lift,-17,8-lift)
  line(ink,1.8,-17,-2-lift,-7,3-lift,-7,13-lift,-17,8-lift,-17,-2-lift)
  dot(-12,5-lift,2.8,pal.gem,ink,1)
 })
}
function drawGoldenChest(x,y,ce,label='首领宝箱'){
 const hop=Math.min(1,ce/.38),bounce=Math.sin(hop*pi)*52
 const cy=y+8-bounce,beam=Math.max(0,Math.min(1,(ce-.22)/.35))
 if(beam>0){
  const pulse=1+.12*sin(clock*12),bw=42*beam*pulse,cw=18*beam*pulse
  const topY=p.y-H-120,bh=cy-topY
  const gOuter=c.createLinearGradient(x-bw,0,x+bw,0)
  gOuter.addColorStop(0,'#ffca3800');gOuter.addColorStop(.5,'#ffca3890');gOuter.addColorStop(1,'#ffca3800')
  c.fillStyle=gOuter;c.fillRect(x-bw,topY,bw*2,bh)
  const gCore=c.createLinearGradient(x-cw,0,x+cw,0)
  gCore.addColorStop(0,'#fff8c400');gCore.addColorStop(.5,'#fffdf0eb');gCore.addColorStop(1,'#fff8c400')
  c.fillStyle=gCore;c.fillRect(x-cw,topY,cw*2,bh)
  oval(x,y+14,54*beam*pulse,18*beam*pulse,'#ffca3844',gold,2)
  oval(x,y+14,28*beam,9*beam,'#fff6b888',white,1.5)
  for(let j=0;j<10;j++){
   const py=cy-((ce*260+j*73)%Math.max(220,H*.9))
   const px=x+sin(clock*4+j*1.7)*(8+j%3*9)
   dot(px,py,2.2+(j%3)*.8,j%2?'#fff6b8':gold)
  }
  for(let j=0;j<6;j++){
   const a=clock*1.8+j*pi/3
   at(x,cy-4,beam,a,()=>poly('#ffe98a55',0,0,72,-6,72,6))
  }
 }
 drawChest25D(x,cy-2,.95+.14*Math.sin(Math.min(1,ce/.38)*pi),5,beam)
 if(beam>.4)txt(label,x,cy-38,14,gold,4)
}
function drawBossDefeat(){
 if(!bossFall)return
 const el=clock-bossFall.start
 if(mode==='play'&&el>=.95){bossFall=null;return}
 const {x,y,angle}=bossFall
 c.save()
 if(el<.95){
  const f=Math.min(1,el/.55),ease=f*f*(3-2*f),fade=el>.58?Math.max(0,1-(el-.58)/.37):1
  const shake=el<.45?sin(el*85)*4*(1-el/.45):0
  c.save();c.globalAlpha=fade
  at(x+shake,y+ease*14,2.57,ease*1.38,()=>{
   c.scale(1,1-.28*ease)
   zombie(3,angle)
   poly(gold,-11,-19,-13,-27,-5,-23,0,-29,6,-23,12,-27,10,-19);line(ink,1,-11,-19,10,-19)
   if(el<.38||Math.floor(el*24)%2===0)dot(0,0,14,'#fff4b899')
  })
  c.restore()
  if(el>.35&&el<.9){
   const u=(el-.35)/.55
   oval(x,y+12,24+74*u,10+28*u,null,'#ffd866'+Math.round((1-u)*190).toString(16).padStart(2,'0'),2.5)
  }
 }
 if(mode==='end'&&win&&el>=.68&&!bossFall.opened){
  drawGoldenChest(x,y,el-.68,'走近拾取宝箱')
 }
 c.restore()
}
function drawChestPointers(){
 const targets=[]
 if(mode==='end'&&win&&bossFall&&!bossFall.opened&&clock-bossFall.start>=.68)targets.push(bossFall)
 else if(mode==='play'&&p&&p.pillars)for(let b of p.pillars)if(b.chest&&t-b.start>=.68)targets.push(b)
 for(let g of targets){
  const dx=g.x-p.x,dy=g.y-p.y
  if(Math.abs(dx)<175&&Math.abs(dy)<H/2-70)continue
  const a=atan2(dy,dx),r=Math.min(156,H/2-95)
  const sx=195+cos(a)*r,sy=H/2+sin(a)*r
  at(sx,sy,1,a,()=>{poly(gold,14,0,-8,-9,-4,0,-8,9);line(ink,1.5,14,0,-8,-9,-4,0,-8,9)})
  UI.type('宝箱',sx,sy+17,11,gold,'center',900,40,3)
 }
}
function arena(){
 const stage=Ops.area()
 c.save();c.translate(195-p.x+kick*sin(150*t),H/2-p.y+kick*cos(110*t));street()
 VFX.floor()
 VFX.hostile.ground()
 Loadout.draw()
 // Draw Pulse Force Field (weapon 11) on floor around hero
 if(p.u[11]){
  const ev=p.u[11]===5,fr=(ev?148:58+p.u[11]*13)*(1+.15*p.u[7])
  const col=ev?'#ff4cc4':'#00f5ff',pulse=.7+.3*sin(t*7)
  dot(p.x,p.y,fr,ev?'#ff4cc416':'#00f5ff14',col+Math.round(135*pulse).toString(16).padStart(2,'0'),ev?2.6:1.8)
  arc(p.x,p.y,fr*.78,t*2,t*2+2.4,ev?'#00f5ffaa':'#8ef8ff88',1.6)
  arc(p.x,p.y,fr*.78,t*2+pi,t*2+pi+2.4,col+'aa',1.6)
 }
 // Draw destructible 2.5D supply crates
 for(let c of props){
  if(Math.abs(c.x-p.x)>220||Math.abs(c.y-p.y)>H/2+40)continue
  at(c.x,c.y,1,0,()=>{
   oval(0,14,18,6,'#00000055')
   poly('#b87633',-15,-4,1,4,1,15,-15,7);line(ink,1.8,-15,-4,1,4,1,15,-15,7,-15,-4)
   poly('#7d491c',1,4,15,-4,15,7,1,15);line(ink,1.8,1,4,15,-4,15,7,1,15,1,4)
   poly('#e3a252',-16,-5,0,-13,16,-5,1,3);line(ink,1.8,-16,-5,0,-13,16,-5,1,3,-16,-5)
   line('#ffd966',2.2,-10,-1,-1,3);line('#ffd966',2.2,6,1,12,-2)
   if(c.flash>0)dot(0,0,16,'#ffffff99')
  })
  if(c.hp<c.max)meter(c.x-14,c.y-20,28,4,c.hp/c.max,gold)
 }
 if(op)Ops.ground()
 for(let g of drops){
  if(Math.abs(g.x-p.x)>215||Math.abs(g.y-p.y)>H/2+20)continue
  if(g.crateItem==='magnet'){
   dot(g.x,g.y,16+sin(clock*6)*2,'#00f5ff28','#00f5ff99',1.4)
   icon(5,g.x,g.y+sin(clock*5)*2,.65)
  }else if(g.crateItem==='nuke'){
   dot(g.x,g.y,17+sin(clock*7)*2,'#ffca382a','#ffca38aa',1.5)
   at(g.x,g.y+sin(clock*5)*2,.62,0,()=>grenadeIcon(0,0))
  }else if(g.coin){
   dot(g.x,g.y,9+sin(clock*6+g.y),'#ffca3832')
   shell(g.x,g.y+sin(clock*6+g.x)*1.8,g.coin>=5?.95:.72)
  }else if(g.v<0){
   at(g.x,g.y+sin(clock*5+g.x)*1.6,.88,0,()=>{
    dot(0,0,14,'#69ffe422');oval(0,11,14,5,'#00000055')
    // 2.5D tactical medical supply kit
    poly('#d8e6f5',-13,-3,1,4,1,12,-13,5);line(ink,1.6,-13,-3,1,4,1,12,-13,5,-13,-3)
    poly('#8aa4c2',1,4,13,-3,13,5,1,12);line(ink,1.6,1,4,13,-3,13,5,1,12,1,4)
    poly(white,-14,-4,0,-11,14,-4,1,3);line(ink,1.6,-14,-4,0,-11,14,-4,1,3,-14,-4)
    line('#7c98b6',2,-4,-10,-4,-14,4,-14,4,-10)
    poly(pink,-8,0,-4,2,-4,8,-8,6);poly(pink,-10,2,-2,6,-2,4,-10,0)
   })
  }
  else at(g.x,g.y,g.v===1?1:1.32,0,()=>{
   let col=g.v>=10?gold:g.v>1?'#65bfff':mint
   dot(0,0,9+sin(clock*5+g.y),'#7cfff321');poly(ink,0,-9,7,-2,0,9,-7,-2)
   poly(col,0,-7,5,-2,0,7,-5,-2);poly(white,0,-6,0,0,-4,-2)
  })
 }
 if(op)Ops.objects()
 // During a cast keep the shooter in front of its own beam, except
 // when it would cover the warning at the player's position.
 const casting=boss&&alerts.length&&dist(boss,p)>65?boss:null
 for(let e of mobs)if(e!==casting)drawEnemy(e,stage)
 for(let b of shots)if(!b.bad)VFX.shot(b)
 for(let f of fx){
  c.globalAlpha=f.life/.28
  dot(f.x,f.y,f.r*(1-f.life/.28),null,f.col,1.7)
 }
 c.globalAlpha=1
 blades(VFX.saw)
 VFX.above()
 VFX.hostile.top()
 VFX.hostile.lanes()
 if(casting)drawEnemy(casting,stage)
 if(op)Ops.top()
 else if(Routes.active())Routes.top()
 VFX.hostile.telegraphs()
 drawBossDefeat()
 particles()
 for(let b of shots)if(b.bad)VFX.shot(b)
 if(p.inv>0&&demo<0)dot(p.x,p.y,28,'#ffffff20',mint)
 if(demo<0&&p.resumeAt>t){let u=(p.resumeAt-t)/.65;arc(p.x,p.y,36+18*(1-u),0,T*u,gold,2.5)}
 if(mode==='level'&&peekLevel)dot(p.x,p.y,34+4*sin(clock*6),'#ffd94a22',gold,2.5)
 at(p.x,p.y,.414,0,()=>{c.scale(cos(aim)<0?-1:1,1);hero(joy?4:0,cos(aim)<0?pi-aim:aim,p.u[0]===5);if(demo<0||demo>=10)Forge.outfit(p.kit,0,0,1,t)})
 // Crisp neon-cyan directional heading triangle around hero's feet
 if(demo<0){
  const ha=joy?heading:aim
  at(p.x+cos(ha)*26,p.y+sin(ha)*26,1,ha,()=>{poly('#00f5ff',6,0,-4,-4.5,-2,0,-4,4.5);line(ink,1.2,6,0,-4,-4.5,-2,0,-4,4.5,6,0)})
 }
 // Draw Hover Cyber Drones (weapon 12) orbiting hero
 if(p.u[12]){
  const cnt=p.u[12]===5?2:1
  for(let dIdx=0;dIdx<cnt;dIdx++){
   const ang=t*2.4+dIdx*pi,dx=p.x+cos(ang)*36,dy=p.y+sin(ang)*36-12+sin(t*6+dIdx)*2.5
   const dc=dIdx?'#ff4cc4':'#00f5ff'
   at(dx,dy,.55,0,()=>{
    oval(0,14,12,4,'#00000044')
    line('#8ef8ff',2,-14,-4,14,-4);dot(-14,-4,5,'#00f5ff44',dc,1.5);dot(14,-4,5,'#00f5ff44',dc,1.5)
    poly(dc,-10,-2,0,-9,10,-2,0,6);line(ink,1.8,-10,-2,0,-9,10,-2,0,6,-10,-2)
    dot(0,-1,3.2,white)
   })
  }
 }
 VFX.flashGun()
 meter(p.x-24,p.y+24,48,7,p.hp/p.max,p.hp<p.max*.3?pink:'#95ef62')
 if(demo>=0)txt(Math.ceil(p.hp)+' / '+p.max,p.x,p.y+41,11,white,3)
 c.restore();if(demo>=0)demoHud();else{hud();drawChestPointers();if(hordeAlert)UI.hordeBanner(hordeAlert);if(bossIntro)UI.bossBanner(bossIntro);if(clock>=until)VFX.ultimate.banner()}
}
function overlay(){
 if(mode==='level'){
  if(peekLevel){
   UI.type('已暂停 · 观察周边敌人站位',195,52,15,gold,'center',900,320,4)
   btn('继续选择强化',195,H-64,200,44,()=>{peekLevel=false},gold,16)
   return
  }
  const u=p.lvlAt?Math.min(1,(clock-p.lvlAt)/.2):1
  UI.shade(true,.45+.55*(1-(1-u)*(1-u)))
  // Falling celebration confetti on level-up
  if(!db.lightFx&&confetti.length){
   for(const f of confetti){
    f.x+=f.vx*(1/60);f.y+=f.vy*(1/60);f.a+=f.va*(1/60)
    if(f.y>H+20)f.y=-16
    at(f.x,f.y,1,f.a,()=>rect(-f.w/2,-f.h/2,f.w,f.h,f.col))
   }
  }
  if(u<1){
   const q=u-1,sc=.82+.18*(1+2.2*q*q*q+1.2*q*q)
   c.save();c.translate(195,H/2);c.scale(sc,sc);c.translate(-195,-H/2)
   cards(H/2)
   c.restore()
  }else cards(H/2)
  return
 }
 UI.shade()
 let y=H/2
 const ou=modeAt>0?Math.min(1,(clock-modeAt)/.16):1
 if(ou<1){
  const q=ou-1,sc=.88+.12*(1+2.2*q*q*q+1.2*q*q)
  c.save();c.translate(195,y);c.scale(sc,sc);c.translate(-195,-y)
  if(op)Ops.panel(y)
  else UI.missionPanel(y)
  c.restore()
 }else{
  if(op)Ops.panel(y)
  else UI.missionPanel(y)
 }
}
function pauseGame(){joy=null;buttons=[];if(demo>=0){leaveDemo();return}if(mode==='play')mode='pause'}
function back(){
 if(demo>=0){leaveDemo();return false}
 if(mode==='gear'){Forge.back();buttons=[];return false}
 if(mode==='home')return true
 if(mode==='play')pauseGame()
 else if(mode==='pause')mode='play'
 else if(op&&mode==='end')Ops.open()
 else if(mode!=='level'&&mode!=='module'){mode='home';op=null}
 return false
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame()})
function coords(e){return [(e.clientX-cv.getBoundingClientRect().left)/scale,e.clientY/scale]}
let bagDrag=null
cv.onpointerdown=e=>{
 if(!audio&&window.AudioContext)audio=new AudioContext()
 if(audio&&audio.state==='suspended')audio.resume()
 let [x,y]=coords(e)
 if(Forge.inBag(x,y)){
  let hit=buttons.find(b=>Math.abs(x-b.x)<=b.w/2&&Math.abs(y-b.y)<=b.h/2)
  bagDrag={id:e.pointerId,x,y,lastY:y,moved:false,hit}
  Forge.setVel(0)
  try{cv.setPointerCapture(e.pointerId)}catch{}
  return
 }
 for(let b of buttons)if(Math.abs(x-b.x)<=b.w/2&&Math.abs(y-b.y)<=b.h/2){
  UI.touch(x,y);buttons=[];b.fn();beep(710);return
 }
 if(demo>=0)return
 const walkLoot=mode==='end'&&win&&bossFall&&!bossFall.opened
 if((mode==='play'||walkLoot)&&!joy){cv.setPointerCapture(e.pointerId);joy={x,y,u:x,v:y,id:e.pointerId}}
}
cv.onpointermove=e=>{
 if(bagDrag&&bagDrag.id===e.pointerId){
  let [,y]=coords(e),dy=y-bagDrag.lastY
  if(Math.abs(y-bagDrag.y)>6)bagDrag.moved=true
  if(bagDrag.moved){Forge.scrollBy(-dy);Forge.setVel(-dy*32)}
  bagDrag.lastY=y
  return
 }
 if(joy&&joy.id===e.pointerId)[joy.u,joy.v]=coords(e)
}
cv.onpointercancel=cv.onpointerup=e=>{
 if(bagDrag&&bagDrag.id===e.pointerId){
  const d=bagDrag;bagDrag=null
  if(!d.moved&&d.hit){UI.touch(d.x,d.y);buttons=[];d.hit.fn();beep(710)}
  return
 }
 if(joy&&joy.id===e.pointerId)joy=null
}
if(cv.addEventListener)cv.addEventListener('wheel',e=>{
 let [x,y]=coords(e)
 if(Forge.inBag(x,y)){e.preventDefault();Forge.scrollBy(e.deltaY*.6)}
},{passive:false})
let prev=0,accumulator=0,lastMode='home',modeAt=0,modeDir=1
function frame(ms){
 let dt=Math.min((ms-prev)/1000,.08);prev=ms;clock+=dt;buttons=[]
 if(mode!==lastMode){modeDir=mode==='home'?-1:1;modeAt=clock;lastMode=mode}
 const isMenu=mode==='map'||mode==='home'||mode==='operations'||mode==='gear'||mode==='tal'||mode==='guide'
 if(isMenu){
  const mu=modeAt>0?Math.min(1,(clock-modeAt)/.18):1
  if(mu<1){
   UI.backdrop()
   const k=1-(1-mu)*(1-mu)*(1-mu),dx=modeDir*(1-k)*36,sc=.965+.035*k
   c.save();c.translate(195+dx,H/2);c.scale(sc,sc);c.translate(-195,-H/2)
  }
  if(mode==='map')UI.mapPage()
  else if(mode==='home')home()
  else if(mode==='operations')Ops.lobby()
  else if(mode==='gear')Forge.draw()
  else shop()
  if(mu<1)c.restore()
 }else{
  if(mode==='play'){
   if(demo>=5&&demo<10){if(t>=5)Ops.enemyDemo(demo-5)}
   else if(demo>=10&&t>=5)rehearseEpic(demo-10,evolvedDemo)
   else if(demo>=0&&demo<5&&t>=3.6)rehearse(demo,evolvedDemo)
   accumulator+=dt*(demo>=5&&demo<10&&enemySlow ? .5 : 1)
   while(accumulator>=1/60&&mode==='play'){
    if(demo===4&&t>=.56&&p.bomb<=0)bomb()
    update(1/60);accumulator-=1/60
   }
  }else accumulator=0
  const waitingChest=mode==='end'&&win&&bossFall&&(!bossFall.opened||clock-bossFall.openAt<.45)
  if(waitingChest){
   if(mobs.length)mobs=mobs.filter(e=>e.hp>0)
   if(boss&&boss.hp<=0)boss=null
   if(alerts.length)alerts=[]
   if(shots.length)shots=[]
   if(cans.length)cans=[]
   if(pools.length)pools=[]
   VFX.tick(dt);effects(dt);fx=fx.filter(f=>(f.life-=dt)>0)
   if(!bossFall.opened&&joy){
    let dx=joy.u-joy.x,dy=joy.v-joy.y,m=dt*p.speed*(1+.12*p.u[9])/Math.max(36,hypot(dx,dy))
    p.x+=dx*m;p.y+=dy*m;if(hypot(dx,dy)>4){aim=atan2(dy,dx);heading=aim}
   }
   if(!bossFall.opened&&clock-bossFall.start>=.75&&hypot(p.x-bossFall.x,p.y-(bossFall.y+6))<56){
    bossFall.opened=true;bossFall.openAt=clock;joy=null
    ring(bossFall,150,gold);scatter(bossFall,gold,22);chestFanfare();popup(p,'开启首领宝箱!',gold,18)
   }
  }
  arena()
  if(mode!=='play'&&!waitingChest){buttons=[];overlay()}
  else if(waitingChest&&!bossFall.opened){
   buttons=[]
   UI.chamfer(66,H-150,258,32,8,'#091426ee',gold,1.4)
   UI.type('拖动角色走过去拾取首领宝箱',195,H-134,13.5,'#ffeaa2','center',900,244,3)
   btn('直接结算',326,112,96,32,()=>{bossFall.opened=true;bossFall.openAt=clock-1;joy=null},ink,13)
  }
 }
 if(demo<0&&clock<until&&!['level','end','pause','module'].includes(mode)){
  let y=mode==='gear'?H/2+66:op?H-139:H*.245
  UI.note(msg,y)
 }
 UI.feedback()
 requestAnimationFrame(frame)
}

// Separate nearby bodies without scanning the entire crowd for each zombie.
function spaceCrowd(){
 const grid=new Map()
 for(const e of mobs){
  if(e.hp<=0)continue
  const a=Math.floor(e.x/62),b=Math.floor(e.y/62)
  for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){
   let group=grid.get(i*65536+j)
   if(!group)continue
   for(let q of group){
    let x=e.x-q.x,y=e.y-q.y,r=(e.r+q.r)*.9,d=x*x+y*y
    if(d>=r*r)continue
    if(!d){x=1;d=1}
    d=Math.sqrt(d)
    let force=(r-d)*.52/d,share=q.r*q.r/(q.r*q.r+e.r*e.r)
    e.x+=x*force*share;e.y+=y*force*share;q.x-=x*force*(1-share);q.y-=y*force*(1-share)
   }
  }
  let k=a*65536+b
  if(!grid.has(k))grid.set(k,[])
  grid.get(k).push(e)
 }
}
let sparks,pops,alerts,kick,red,flash,chain,chainTime,record,magnet,burstClock,report
function newEffects(){
 sparks=[];pops=[];alerts=[];kick=red=flash=chain=chainTime=record=magnet=burstClock=0
 report=[0,0,0,0,0,0];aim=0
}
function scatter(o,col,count){
 for(let i=0;i<count&&sparks.length<88;i++){
  let a=T*i/count+t*10,v=60+80*(1+sin(i*5+t))
  sparks.push({x:o.x,y:o.y,vx:v*cos(a),vy:v*sin(a),life:.25,col})
 }
}
function popup(o,label,col,size=15){
 if(pops.length>=24)pops.shift()
 pops.push({x:o.x+10*sin(t*71),y:o.y-22,label,col,size,life:.53})
}
function effects(dt){
 for(let f of sparks){f.x+=dt*f.vx;f.y+=dt*f.vy;f.vy+=dt*310}
 for(let f of pops)f.y-=dt*49
 sparks=sparks.filter(f=>(f.life-=dt)>0);pops=pops.filter(f=>(f.life-=dt)>0)
 kick=Math.max(0,kick-dt*30);red-=dt;flash-=dt;chainTime-=dt;magnet-=dt
 if(chainTime<=0)chain=0
 if(!boss||boss.hp<=0||mode!=='play'||boss.ice>t)return
 const stage=Ops.area()
 burstClock-=dt
 if(burstClock<=0){
  burstClock=demo>=5&&demo<10?99:stage===1?3:2.55
  let a=atan2(p.y-boss.y,p.x-boss.x)
  if(stage===1){
   for(let i=-1;i<=1;i++)alerts.push({x:p.x+i*92,y:p.y+sin(i)*51,r:54,reach:54+8,style:stage,sx:boss.x+i*36,sy:boss.y+(i?-21:12),left:1.18,span:1.18})
  }else{
   for(let i=0;i<=stage/2;i++)alerts.push({x:boss.x,y:boss.y,a:a+i*pi/2,style:stage,reach:24,left:1.06,span:1.06})
  }
  beep(810,.2)
 }
 for(let z of alerts){
  z.left-=dt
  if(z.left<=0&&!z.fired){
   z.fired=true;VFX.hostile.cast(z);kick=3;beep(145,.27)
   if(op)Ops.telegraphHit(z)
   let x=p.x-z.x,y=p.y-z.y
   const offset=z.r?dist(z,p):Math.abs(x*sin(z.a)-y*cos(z.a))
   if(offset<z.reach)hurt(22)
  }
 }
 alerts=alerts.filter(z=>z.left>-.24)
}

function particles(){
 for(let f of sparks)line(f.col,2+4*f.life,f.x,f.y,f.x-f.vx*.036,f.y-f.vy*.036)
 for(let f of pops){
  c.globalAlpha=Math.min(1,f.life*5)
  txt(f.label,f.x,f.y,f.size*(1+Math.max(0,f.life-.4)*2),f.col,3)
 }
 c.globalAlpha=1
}
function leaveDemo(){
 if(demo>=5&&demo<10){op=null;boss=null;VFX.reset();enemySlow=false}
 demo=-1;mode='guide';buttons=[];joy=null;until=0
}
// A non-rewarding firing range. Use the same simulation and drawing as a run.
function rehearse(skill,advanced){
 start();demo=skill;evolvedDemo=advanced&&skill!==4
 mobs=[];spawnIn=99;p.inv=99;p.u.fill(0);p.shot=.2;p.zap=.4;p.fire=.22
 if(skill<4)p.u[skill]=evolvedDemo?5:3
 if(skill===1)p.u[7]=2
 for(let i=0;i<16;i++){
  let a=i*2.39996,r=88+(i*31)%99
  spawn(i%3,a,r)
  let e=mobs[i];e.speed=11+(i%4)*4;e.hp=e.max=skill===4?70:145
 }
}
function rehearseEpic(fam,epicTier=true){
 start();demo=10+fam;evolvedDemo=!!epicTier
 mobs=[];spawnIn=99;p.inv=99;p.u.fill(0);p.u[0]=3;p.shot=.18
 const q=evolvedDemo?5:4
 p.kit=[0,1,2,3,4,5].map(s=>({id:s*6+fam,q,u:-(s+1),mods:[]}))
 p.set=Array(6).fill(0);p.set[fam]=6
 p.proc=Array(6).fill(0);p.proc[fam]=evolvedDemo?12:6
 p.procAt=Arm.family.map(()=>99);p.procAt[fam]=.55;p.ultAt=1.55
 if(fam===3)p.v[2]=55
 if(fam===4){p.ward=true;p.shield=2.2}
 for(let i=0;i<18;i++){
  let a=i*2.39996,r=84+(i*37)%108
  spawn(i%3,a,r)
  let e=mobs[i];e.speed=12+(i%4)*4;e.hp=e.max=260
 }
}
function demoHud(){if(demo>=5&&demo<10)UI.enemyHeader();else UI.demoHeader()}
function grenadeIcon(x,y){
 at(x,y,1,.32,()=>{
  oval(0,20,13,4,'#00000048')
  // 2.5D Ribbed Tactical Grenade
  dot(7,-18,6.5,null,'#9ab1c9',3);dot(7,-18,6.5,null,white,1.5)
  bar(-8,-20,16,9,2,'#5e7187',ink,1.8);bar(-8,-21,15,5,2,'#c8ddf2')
  bar(-13,-10,27,30,10,'#9e520c',ink,2.2)
  bar(-14,-12,26,28,10,gold,ink,2)
  poly('#ffffff44',-11,-10,-2,-10,-2,13,-11,13)
  poly('#9e520c66',4,-10,11,-10,11,13,4,13)
  for(let i of [-4,4])line(ink,2,i,-12,i,16)
  for(let j of [-3,5])line(ink,2,-13,j,12,j)
  dot(-5,-6,2.2,'#fff9cc')
 })
}
function arc(x,y,r,start,end,col,w){
 c.beginPath();c.arc(x,y,r,start,end);paint(null,col,w)
}
function hud(){
 if(red>0){
  let a=Math.min(1,red*3)
  c.globalAlpha=a
  rect(0,0,W,145,grad(0,145,'#ff3030c0','#ff303000'))
  rect(0,H-145,W,145,grad(H-145,H,'#ff303000','#ff3030c0'))
  c.globalAlpha=1
 }
 UI.combatBar()
 if(op)Ops.status()
 else if(Routes.active())Routes.hud()
 else UI.timeline()
 UI.streak()
 if(!op&&!Routes.active()&&t<5&&!joy)txt('拖动走位，拾取绿晶升级',195,H*.71,16,white,5)
 if(joy){
  let x=joy.u-joy.x,y=joy.v-joy.y,m=34/Math.max(34,hypot(x,y))
  UI.joystick(joy.x,joy.y,x*m,y*m)
 }
 let y=H-78
 if(op)Ops.action(y)
 else UI.action(y,gold,9*(1-p.v[6]/100),'手雷',()=>grenadeIcon(326,y))
 UI.rack()
}

function icon(k,x,y,s=1){
 at(x,y,s,0,()=>{
  oval(0,17,15,4.5,'#00000048')
  if(k===0){
   // 2.5D Pulse Rifle
   at(0,1,1,-.38,()=>{
    poly('#3c4c63',-17,-3,14,-3,16,7,-15,7)
    bar(-11,2,8,13,2,'#5d718c',ink,1.8);rect(-9,3,3,10,'#9bb2cc')
    poly('#c77a14',-18,-9,14,-9,14,4,-18,4);line(ink,2,-18,-9,14,-9,14,4,-18,4,-18,-9)
    poly(gold,-18,-11,14,-11,16,-7,-16,-7);line(ink,1.6,-18,-11,14,-11,16,-7,-16,-7,-18,-11)
    bar(13,-8,9,8,2,'#c8daf0',ink,1.8);rect(15,-6,5,3,white)
    bar(-12,-5,18,4,1.5,mint,ink,1.2);rect(-10,-4,12,1.5,white)
    bar(-8,-15,11,4,1.5,'#253752',ink,1.5);rect(-5,-14,6,2,mint)
   })
  }else if(k===1){
   // 2.5D Tilted Saw Disc
   at(0,2,1,0,()=>{
    c.scale(1,.78)
    for(let i=0;i<8;i++)at(0,4,1,i*T/8,()=>poly('#5a6d85',-6,-11,1,-22,6,-8))
    dot(0,4,14,'#536780',ink,2)
    for(let i=0;i<8;i++)at(0,0,1,i*T/8,()=>{poly('#e6f2ff',-6,-11,1,-22,6,-8);line(ink,1.4,-6,-11,1,-22,6,-8)})
    dot(0,0,14,'#b8cce0',ink,2);dot(0,-1,9,'#3a5273',ink,1.8);dot(0,-1,4.8,mint,white,1.2)
   })
  }else if(k===2){
   // 2.5D Extruded Lightning Bolt
   poly('#c94d14',7,-17,-12,6,-1,7,-6,21,20,-3,7,-3,15,-17)
   line(ink,2,7,-17,-12,6,-1,7,-6,21,20,-3,7,-3,15,-17,7,-17)
   poly('#ffbd2e',4,-19,-15,4,-4,5,-9,19,17,-5,4,-5,12,-19)
   line(ink,1.8,4,-19,-15,4,-4,5,-9,19,17,-5,4,-5,12,-19,4,-19)
   poly('#fff7a8',3,-16,-10,2,-1,3,-5,12,11,-4,1,-4,8,-16)
   dot(-11,-9,2.2,'#fff7a8');dot(12,10,2,gold)
  }else if(k===3){
   // 2.5D Incendiary Canister
   oval(0,14,12,4.5,'#7d1533',ink,1.8)
   bar(-12,-8,24,22,4,'#d93058',ink,2)
   rect(2,-7,9,20,'#9e1c3f');rect(-9,-6,5,18,'#ff7aa0')
   oval(0,-8,12,4.5,'#ff668c',ink,1.8)
   bar(-6,-15,12,7,2,'#d8e6f5',ink,1.6);oval(0,-15,6,2.2,white,ink,1.2)
   line('#ff8e2b',3.5,0,-16,5,-22,12,-18);dot(12,-18,3,'#fff082')
   poly(gold,-5,9,-6,1,-1,4,3,-4,6,8,0,12);poly('#fff5a8',-2,8,-2,4,2,0,3,7,0,10)
  }else if(k===4){
   // 2.5D Triple Tactical Shells
   for(let i=-1;i<=1;i++)at(i*10.5,i===0?-2:3,1,.2,()=>{
    bar(-4.5,-13,9,26,4,'#b86e14',ink,1.8)
    bar(-4.5,-13,5.5,26,3,gold);rect(-3,-11,2,20,'#fff2a6')
    poly(pink,-4.5,-8,4.5,-8,3,-15,-3,-15);line(ink,1.4,-4.5,-8,4.5,-8)
    rect(-4.5,7,9,4,'#d4e3f2');line(ink,1.2,-4.5,7,4.5,7)
   })
  }else if(k===5){
   // 2.5D Extruded Horseshoe Magnet
   at(2,3,1,0,()=>{arc(0,2,12,0,pi,'#871b3c',9.5);for(let i of [-1,1])rect(i*12-4.5,-12,9,15,'#871b3c')})
   arc(0,2,12,0,pi,pink,9.5)
   for(let i of [-1,1]){
    bar(i*12-5,-13,10,16,2,pink,ink,1.8)
    bar(i*12-5,-16,10,8,2,'#dcebfa',ink,1.8);rect(i*12-3,-15,4,6,white)
   }
   arc(0,-12,6,pi,T,mint,1.8);arc(0,-12,10,pi+.3,T-.3,'#69ffe488',1.4)
  }else if(k===6){
   // 2.5D Isometric Capacitor Cell
   poly('#0e8573',-13,-8,2,-2,2,16,-13,10);line(ink,1.8,-13,-8,2,-2,2,16,-13,10,-13,-8)
   poly('#085247',2,-2,14,-8,14,10,2,16);line(ink,1.8,2,-2,14,-8,14,10,2,16,2,-2)
   poly('#47ebd0',-13,-8,0,-15,14,-8,2,-2);line(ink,1.8,-13,-8,0,-15,14,-8,2,-2,-13,-8)
   bar(-5,-18,4,6,1,white,ink,1.4);bar(2,-16,4,6,1,gold,ink,1.4)
   for(let i=0;i<3;i++)line(mint,2.6,-10,-2+i*5,-1,2+i*5)
  }else if(k===7){
   // 2.5D Faceted Catalyst Vial
   poly('#5e329e',-13,4,0,16,13,4,7,-7,-7,-7);line(ink,2,-13,4,0,16,13,4,7,-7,-7,-7,-13,4)
   poly('#b882ff',-13,4,0,16,1,4,-7,-7)
   poly('#e2c7ff',-11,3,-1,12,-1,4,-6,-5)
   bar(-6,-15,12,9,2,'#b882ff',ink,1.8);bar(-8,-17,16,4,1.5,'#e6f2ff',ink,1.5)
   dot(-4,2,2.6,white);dot(4,6,2,'#fff3a8');dot(0,-3,1.8,'#ffe3ff')
  }else if(k===8){
   // 2.5D Tactical Medkit Case
   poly('#d93259',-15,-4,2,3,2,15,-15,8);line(ink,1.8,-15,-4,2,3,2,15,-15,8,-15,-4)
   poly('#8c1734',2,3,15,-4,15,8,2,15);line(ink,1.8,2,3,15,-4,15,8,2,15,2,3)
   poly('#ff7897',-16,-5,0,-12,16,-5,2,2);line(ink,1.8,-16,-5,0,-12,16,-5,2,2,-16,-5)
   line('#e3effa',2.8,-5,-11,-5,-16,4,-16,4,-11)
   poly(white,-10,0,-5,2,-5,10,-10,8);poly(white,-12,2,-3,6,-3,4,-12,0)
  }else if(k===9){
   // 2.5D Cyber Speed Boot
   poly('#2b6ba8',-11,-15,6,-15,8,-2,18,6,18,14,-15,14,-15,6);line(ink,2,-11,-15,6,-15,8,-2,18,6,18,14,-15,14,-15,6,-11,-15)
   poly('#68c4ff',-12,-16,3,-16,5,-3,14,5,14,11,-15,11,-15,5)
   bar(-15,10,33,5,2,'#e3f2ff',ink,1.6);rect(-12,12,27,2,mint)
   bar(-12,-16,17,6,2,gold,ink,1.6);rect(-9,-15,10,2,'#fff5b8')
   poly(white,-16,-6,-21,-10,-15,-9,-19,-14,-11,-11)
  }else if(k===10){
   // 2.5D Beveled Armor Shield
   poly('#2b4269',-15,-11,-5,-16,0,-9,5,-16,15,-11,13,7,0,20,-13,7);line(ink,2,-15,-11,-5,-16,0,-9,5,-16,15,-11,13,7,0,20,-13,7,-15,-11)
   poly('#a6c9f2',-14,-11,-5,-15,0,-9,0,18,-12,6)
   poly('#537ab8',0,-9,5,-15,14,-11,12,6,0,18)
   line('#e3f2ff',1.8,-12,-10,-5,-13,-1,-8)
   poly(gold,-8,-3,0,3,8,-3,8,1,0,7,-8,1);line(ink,1.2,-8,-3,0,3,8,-3)
  }else if(k===11){
   // 2.5D Pulse Force Field Emitter
   oval(0,6,16,8,'#00f5ff26','#00f5ff',1.8);oval(0,6,10,5,'#ff2ea628','#ff4cc4',1.2)
   poly('#1a4f6e',-10,2,0,8,10,2,10,8,0,14,-10,8);line(ink,1.6,-10,2,0,8,10,2,10,8,0,14,-10,8,-10,2)
   poly('#5ceeff',-10,2,0,-4,10,2,0,8);line(ink,1.6,-10,2,0,-4,10,2,0,8,-10,2)
   dot(0,-6,6,'#00f5ff',white,1.6);dot(0,-6,2.5,white)
  }else{
   // 2.5D Hover Cyber Drone
   line('#8ef8ff',2.4,-16,-5,16,-5)
   oval(-15,-6,6,2.6,'#00f5ff66','#00f5ff',1.4);oval(15,-6,6,2.6,'#ff4cc466','#ff4cc4',1.4)
   poly('#1d3a5c',-11,-1,0,-9,11,-1,9,9,0,13,-9,9);line(ink,1.8,-11,-1,0,-9,11,-1,9,9,0,13,-9,9,-11,-1)
   poly('#55d8ff',-10,-2,0,-9,10,-2,0,5);poly('#e6fbff',-6,-3,0,-7,6,-3,0,1)
   dot(0,4,3,'#ff4cc4',white,1.2)
  }
 })
}
function tile(k,x,y,color,maxed=false){UI.tile(k,x,y,color,maxed)}
function cards(y){
 UI.ribbon('战术升级',y-243)
 // Top equipped build bar showing owned weapons & accessories at a glance
 UI.chamfer(18,y-208,354,32,7,'#0a1529eb','#3c7fa6',1.2)
 UI.left('Lv.'+p.lv,28,y-192,13,gold,44)
 const ownedW=[0,1,2,3,11,12].filter(k=>p.u[k]>0)
 ownedW.forEach((k,idx)=>{
  const ix=84+idx*28
  icon(k,ix,y-194,.46);UI.type(p.u[k]===5?'M':p.u[k],ix+8,y-184,9,p.u[k]===5?gold:'#00f5ff')
 })
 rect(256,y-201,1,18,'#3a5b7a')
 const ownedA=[4,5,6,7,9,10].filter(k=>p.u[k]>0)
 ownedA.slice(0,4).forEach((k,idx)=>{
  const ix=274+idx*26
  icon(k,ix,y-194,.44);UI.type(p.u[k],ix+8,y-184,9,'#ff7fd8')
 })
 choices.forEach((k,i)=>{
  let a=y-111+118*i,v=p.u[k],e=isWeapon(k)&&v===4
  let detail=desc[k]
  if(k===0)detail=['','伤害 22 → 28，射速提高','三路齐射，伤害 28 → 34','伤害 34 → 40，射速提高'][v]
  if(k===1)detail='环绕锯片  '+v+' → '+(v+1)+' 枚'
  if(k===2)detail='雷击目标  '+2*v+' → '+2*(v+1)+' 个'
  if(k===3)detail='火场半径  '+(v?42+10*v:0)+' → '+(52+10*v)
  if(k===3&&p.u[7])detail='火场半径  '+(v?Math.round((42+10*v)*(1+.2*p.u[7])):0)+' → '+Math.round((52+10*v)*(1+.2*p.u[7]))
  if(k===4)detail='装填时间缩短 15%'
  if(k===7)detail='火场和锯片范围扩大'
  if(k===11)detail='电击力场半径  '+(v?58+v*13:0)+' → '+(71+v*13)+'，减速 35%'
  if(k===12)detail='浮游追踪飞弹  伤害 '+(15+(v+1)*6)+'，射速提升'
  const pair=pairOf(k)
  let hint=isWeapon(k)?'进化搭配 · '+names[pair]+(p.u[pair]?' ✓':''):pair>=0?'适配武器 · '+names[pair]+(p.u[pair]?' ✓':''):'生存强化'
  UI.upgrade(k,a,v,e,detail,hint,pair)
 })
 btn(reroll?'重新抽取 '+reroll+'/'+maxReroll:'重抽已用完',126,y+225,150,44,()=>{if(reroll){reroll--;roll()}},reroll?gold:ink,15)
 btn('查看战场',279,y+225,126,44,()=>{peekLevel=true},'#19324e',15)
}

requestAnimationFrame(frame)
