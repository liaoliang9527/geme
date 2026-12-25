const fs=require('fs'),assert=require('assert')
const nop=()=>{},ctx=new Proxy({createRadialGradient:()=>({addColorStop:nop}),createLinearGradient:()=>({addColorStop:nop})},{get:(o,k)=>o[k]||nop})
const cvMock={getContext:()=>ctx,style:{},getBoundingClientRect:()=>({left:0}),setPointerCapture:nop}
const document={createElement:()=>({getContext:()=>ctx}),querySelector:()=>cvMock,addEventListener:nop},window={},localStorage={},innerWidth=390,innerHeight=820,devicePixelRatio=2,requestAnimationFrame=nop
let seed=42
Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
eval(fs.readFileSync('assets/radiance.js','utf8')+'\n'+fs.readFileSync('assets/evolution.js','utf8')+'\n'+fs.readFileSync('assets/hostiles.js','utf8')+'\n'+fs.readFileSync('assets/effects.js','utf8')+'\n'+fs.readFileSync('assets/operations.js','utf8')+'\n'+fs.readFileSync('assets/interface.js','utf8')+'\n'+fs.readFileSync('assets/routes.js','utf8')+'\n'+fs.readFileSync('assets/armory.js','utf8')+'\n'+fs.readFileSync('assets/loadout.js','utf8')+'\n'+fs.readFileSync('assets/forge.js','utf8')+'\n'+fs.readFileSync('assets/game.js','utf8')+`
db.arm.seed=1771;let ms=0
function draw(){frame(ms+=17)}
function tap(x,y){cv.onpointerdown({clientX:x,clientY:y,pointerId:1});draw()}
draw();assert.equal(mode,'home')
tap(342,558);tap(195,656);assert.equal(mode,'home')
tap(48,558);tap(195,656);assert.equal(mode,'play')
tap(120,500);cv.onpointermove({clientX:220,clientY:500,pointerId:1});draw();assert(p.x>0)
pauseGame();let before=t;draw();assert.equal(t,before);back()
p.xp=p.need;draw();assert.equal(mode,'level');assert.equal(choices.length,3)
tap(195,635);assert.equal(reroll,1);tap(195,307);assert.equal(mode,'play')
bomb();hurt(999);assert.equal(mode,'play');p.inv=0;hurt(999);draw();assert.equal(mode,'end');assert(!win)
for(let i=0;i<4;i++){
 start();p.u[i]=4;p.u[i+4]=1;roll();assert.equal(choices[0],i);pick(i);assert.equal(p.u[i],5);draw()
}
db.coin=0;start();t=120;draw();assert(boss);hit(boss,999999);draw();assert(win);assert.equal(db.open,1);assert.equal(db.coin,60);finish(true);assert.equal(db.coin,60);assert.equal(p.stash.length,2)
let gun=Arm.find(1);Arm.grant(3,0);Arm.grant(3,0);Arm.fuse(Arm.plan(gun));assert.equal(gun.q,1);Arm.enhanced(gun,false);assert.equal(db.coin,44)
mode='tal';draw();tap(281,280);assert.equal(db.coin,20);assert.equal(stats().hp,125+Object.keys(db.arm.book).length);assert.equal(JSON.parse(localStorage.blockZero).tal[0],1)
mode='guide';draw();assert(!back());assert(back())
const snapshot=JSON.stringify(db)
start();mobs=[];spawn(0,0,110);spawn(0,0,110);spaceCrowd();assert(dist(mobs[0],mobs[1])>0)
let elite=mobs[0];elite.elite=true;hit(elite,1000);assert(magnet>0);assert(record===1);assert(pops.length&&sparks.length)
drops=[{x:p.x+500,y:0,v:1},{x:p.x,y:0,v:-1}];update(1/60);assert(drops[0].pull);assert.equal(drops.length,2)
p.hp-=40;update(1/60);assert.equal(p.hp,p.max-15)
for(stage=0;stage<3;stage++){
 start();spawn(3,0,200);effects(.01);assert.equal(alerts.length,[1,3,2][stage]);assert.equal(p.hp,p.max)
 arena();effects(1.2);assert(p.hp<p.max);assert(alerts[0].fired)
}
Object.assign(db,JSON.parse(snapshot))
console.log('combat checks passed')
// Play every skill, check staging and verify that practice cannot change the save.
let saved=JSON.stringify(db),savedText=localStorage.blockZero,rngBefore=seed
stage=0;mode='home';draw();tap(315,757);assert.equal(mode,'guide')
tap(195,685);assert.equal(demo,0);assert.equal(p.u[0],3)
tap(326,51);assert.equal(p.u[0],5)
tap(267,742);assert.equal(demo,3);assert.equal(p.u[3],5)
while(!cans.length&&t<.5)draw()
assert.equal(cans.length,1);assert.equal(pools.length,0)
let land={x:cans[0].x,y:cans[0].y}
assert.equal(report[3],0)
while(cans.length&&t<1)draw()
assert.equal(pools.length,1);assert.equal(dist(land,pools[0]),0);assert(report[3]>0)
for(let id of [0,1,2,3,4]){
 for(let evoMode of [false,true]){
  rehearse(id,evoMode)
  for(let n=0;n<113;n++)draw()
  assert(report[id]>0);assert(report.every((a,i)=>i===id||a===0))
  assert.equal(mode,'play');assert.equal(demo,id)
  if(id===4)assert(p.bomb>0)
 }
}
back();assert.equal(mode,'guide');assert.equal(demo,-1)
assert.equal(JSON.stringify(db),saved);assert.equal(localStorage.blockZero,savedText)
start();pauseGame();draw();tap(195,446);assert(db.lightFx);assert(JSON.parse(localStorage.blockZero).lightFx)
tap(195,511);assert.equal(mode,'play');assert.equal(p.u[0],1)
p.u=[5,5,5,5,2,2,2,2,0,0,0];p.need=999
for(let n=0;n<90;n++)draw()
let time=t,seedBeforeDraw=seed
arena();arena();assert.equal(seed,seedBeforeDraw)
pauseGame();draw();draw();assert.equal(t,time)
back();assert.equal(mode,'play')
db=JSON.parse(saved);save();seed=rngBefore
console.log('practice, damage timing, effects toggle and pause checks passed')
db.rank.fill(0);db.gear.fill(0);db.tal.fill(0)
for(stage=0;stage<3;stage++)for(let j=0;j<3;j++){
 start()
 for(let i=0;i<12000&&mode!=='end';i++){
 if(mode==='level')pick([0,4,12,11,2,6,1,5,3,7,8,10,9].find(k=>choices.includes(k)))
 if(j)joy={x:0,y:0,u:36*cos(t*(.5+j*.43)),v:36*sin(t*(.5+j*.43))}
 if(p.bomb<=0&&mobs.some(e=>dist(e,p)<60))bomb()
 if(mode==='play')update(1/60)
 if(i%120===0)arena()
 }
 console.log(stage,j,mode,win,t.toFixed(1),kills,p.lv,p.hp,boss&&boss.hp)
 assert.equal(mode,'end')
}
stage=3
const oldOpen=db.open,oldClear=db.clear.join(',')
for(;stage<=8;stage++){
 let passed=false
 for(let attempt=0;attempt<3&&!passed;attempt++){
  start()
  for(let i=0;i<60*175&&mode!=='end';i++){
   if(mode==='level')pick([0,4,12,11,2,6,1,5,3,7,8,10,9].find(k=>choices.includes(k)))
   const g=Routes.goal()
   const a=t*(.94+attempt*.33)
   if(g){
    const r=stage===3?0:stage===4?50:45
    joy={x:0,y:0,u:g.x-p.x+r*cos(a*2),v:g.y-p.y+r*sin(a*2)}
   }else joy={x:0,y:0,u:36*cos(a),v:36*sin(a)}
   if(p.bomb<=0&&mobs.some(e=>dist(e,p)<65))bomb()
   if(mode==='play')update(1/60)
   if(i%150===0){buttons=[];arena()}
  }
  console.log(stages[stage],mode,win,t.toFixed(1),kills,p.lv,p.hp)
  passed=mode==='end'&&win
 }
 assert(passed,stages[stage])
 assert.equal(JSON.parse(localStorage.blockZero).routes[stage],1)
 assert.equal(db.open,oldOpen);assert.equal(db.clear.join(','),oldClear)
}
`)
