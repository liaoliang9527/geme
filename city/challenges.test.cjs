const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const noop=()=>{},grad=()=>({addColorStop:noop})
const ctx=new Proxy({createRadialGradient:grad,createLinearGradient:grad},{get:(o,k)=>o[k]||noop})
const canvas=()=>({getContext:()=>ctx,style:{},getBoundingClientRect:()=>({left:0}),setPointerCapture:noop})
const oldSave={coin:321,open:1,rank:[2,0,0],loot:[1,2,3],gear:[3,0,0],tal:[2,0,0],sound:false,best:111,clear:[1,0,0]}
const world=vm.createContext({
 Date:class extends Date{static now(){return 1771}},
 document:{createElement:canvas,querySelector:canvas,addEventListener:noop}, window:{},
 localStorage:{blockZero:JSON.stringify(oldSave)}, innerWidth:390,innerHeight:820,devicePixelRatio:2,
 requestAnimationFrame:noop,console,assert
})
const execute=(source,filename)=>vm.runInContext(source,world,{filename})
execute('let seed=42;Math.random=()=>((seed=seed*16807%2147483647)/2147483647)','rng')
// Use actual order and separate global scripts, like the Android host.
const html=fs.readFileSync('assets/index.html','utf8')
for(let m of html.matchAll(/script src="([^"]+)"/g))execute(fs.readFileSync('assets/'+m[1],'utf8'),m[1])
execute(`
db.arm.seed=1771;let ms=0
function draw(){frame(ms+=17)}
function tap(x,y){cv.onpointerdown({clientX:x,clientY:y,pointerId:1});draw()}
function advance(dt){for(let f=0;f<Math.round(dt*60)&&mode==='play';f++)update(1/60)}
assert.equal(db.coin,321);assert.equal(db.open,1);assert.equal(db.gear[0],3)
draw();tap(295,660);assert.equal(mode,'operations')
tap(75,606);tap(195,746);assert.equal(op.id,0);assert.equal(op.kit,0)
tap(325,742);assert(p.bomb>0);assert(p.inv>0)
tap(348,45);assert.equal(mode,'pause')
let frozen=t;draw();assert.equal(frozen,t)
tap(195,620);assert.equal(mode,'operations');assert.equal(db.coin,321)
tap(120,250);tap(195,606);tap(195,746)
assert.equal(op.id,1);assert.equal(op.kit,1)
spawn(2,0,120,true);tap(325,742);assert(mobs.some(e=>e.ice>t))
back();draw();tap(195,620)
tap(200,447);tap(315,606);tap(195,746)
assert.equal(op.id,3);assert.equal(op.kit,2)
tap(325,742);assert(op.sentry);advance(.4)
assert(report[4]>0)
t=14;tap(348,45);tap(195,620);assert.equal(mode,'end')
assert.equal(db.records[3],14)
let bank=db.coin;Ops.finishRun(true);assert.equal(db.coin,bank)
tap(195,543);assert.equal(op.id,3);assert.equal(op.kit,2)
assert(!op.sentry);assert.equal(op.mods.length,0)
back();draw();tap(195,620);tap(195,620);assert.equal(mode,'operations')
back();assert.equal(mode,'home');assert.equal(stage,1)
start();assert.equal(op,null);assert.equal(p.max,158);assert.equal(Arm.find(db.arm.wear[0]).q,2);assert.equal(db.arm.lv[0],3);assert.equal(JSON.parse(localStorage.blockZeroBefore2).coin,321)
// Force objective edge cases, including single settlement and failure.
Ops.launch(0,2)
op.core=50;op.cells.push({x:p.x,y:p.y});update(1/60);assert.equal(op.core,74)
op.core=7;spawn(0,0,0);let raider=mobs[mobs.length-1]
Object.assign(raider,{raider:true,x:0,y:0});advance(.1)
assert.equal(mode,'end');assert(!win);assert.equal(op.core,0)
Ops.launch(0,0);t=74.999;op.core=82;advance(.1);assert(win);assert.equal(db.records[0],82)
Ops.launch(0,0);t=74.999;op.core=53;advance(.1);assert.equal(db.records[0],82)
Ops.launch(1,2);t=69.999;advance(.1);assert(!win);assert.equal(op.rescued,0)
Ops.launch(1,0);p.inv=90;p.need=10000
for(let n of op.people){
 p.x=n.x;p.y=n.y;advance(2.1)
 assert.equal(n.state,1)
}
assert.equal(op.rescued,0)
p.x=p.y=0;update(1/60);assert.equal(op.rescued,4);assert(win)
assert.equal(db.open,1);assert.equal(db.clear[0],1);assert.equal(db.clear[1],0)
Ops.launch(2,1);p.need=5000;p.inv=50
for(let i=0;i<3;i++){
 advance(i?2.8:1.1);assert(boss);assert.equal(Ops.area(),i)
 hit(boss,200000);advance(.1);assert.equal(op.cleared,i+1)
 draw()
 if(i<2){assert.equal(mode,'module');tap(190,295);assert.equal(op.mods.length,i+1)}
}
assert(win);assert.equal(mode,'end');assert.equal(db.open,1);assert.equal(db.clear[0],1)
assert.equal(JSON.parse(localStorage.blockZero).records[2],db.records[2])
Ops.launch(3,2);p.inv=300;p.need=100000
for(let i=0;i<6;i++){
 op.crate={x:p.x,y:p.y,end:t+1}
 update(1/60);assert.equal(mode,'module');draw()
 assert(op.options.every(id=>!op.mods.includes(id)))
 buttons[0].fn()
}
assert.equal(new Set(op.mods).size,6)
p.inv=0;let hp=p.hp;hurt(12);assert.equal(hp,p.hp);assert(op.shield>0)
p.lv=30;p.need=60;p.xp=60;advance(.1);assert(Ops.boosted());assert.equal(mode,'play')
let unique=new Set()
for(let i=0;i<5;i++){
 t=op.nextEvent;update(1/60);unique.add(op.event)
}
assert.equal(unique.size,5)
console.log('Challenge navigation, records, objectives, abilities, modifiers, and event deck passed')
db.coin=0;for(let key of ['rank','gear','tal','loot','clear'])db[key].fill(0)
db.arm.wear.fill(0);db.open=0;db.records=[0,0,0,0]
function padTo(pt){
 let x=pt.x-p.x,y=pt.y-p.y
 joy={x:0,y:0,u:x,v:y}
}
function drive(id,k){
 let nearest=Infinity
 for(let e of mobs)if(e.hp>0)nearest=Math.min(nearest,dist(p,e))
 if(mode==='module'){buttons=[];overlay();buttons[0].fn();return}
 if(mode==='level'){pick([0,4,2,6,1,5,3,7,8,10,9].find(k=>choices.includes(k)));return}
 if(mode!=='play')return
 if(id===0){
  let angle=t*1.05
  padTo(op.cells.length&&op.core<85?op.cells[0]:op.crate||{x:75*cos(angle),y:75*sin(angle)})
 }else if(id===1){
  let survivors=op.people.filter(n=>!n.state).sort((a,b)=>dist(a,p)-dist(b,p))
  let team=op.people.filter(n=>n.state===1).length
  let to=team>=2||!survivors.length?{x:0,y:0}:survivors[0]
  padTo(to)
 }else if(id===2){
  let a=t*1.16
  padTo({x:128*cos(a),y:128*sin(a)})
 }else if(id===3){
  let a=t*1.18
  padTo(op.crate||{x:op.zone.x+108*cos(a),y:op.zone.y+108*sin(a)})
 }
 if(p.bomb<=0&&(k===2||k===1&&nearest<155||k===0&&nearest<47))bomb()
}
function simulate(id,k,which=1){
 seed=1955+id*37+k*101+which*9911
 Ops.launch(id,k)
 let seenEvent=[],list=[],rNew=false
 for(let frame=0;frame<60*160;frame++){
  drive(id,k)
  if(mode==='play')update(1/60)
  if(id===3&&mode==='play'&&t>136) {Ops.finishRun(true)}
  if(op.event>=0&&!seenEvent.includes(op.event))seenEvent.push(op.event)
  if(mode==='end')break
 }
 console.log(id,k,t.toFixed(1),op.endReason,kills,'lv',p.lv,'hp',p.hp,'core',op.core,'救',op.rescued,'boss',op.cleared,'event',seenEvent.join('|'),'mod',op.mods.join('|'))
 if(mode!=='end')throw Error(mode)
 return win
}
for(let id=0;id<4;id++){
 let wins=0
 for(let k=0;k<3;k++)if(simulate(id,k))wins++
 assert(wins>0,'At least one stock build should beat mode '+id)
}
assert.equal(db.open,0);assert.equal(db.clear.join(','),'0,0,0')
console.log('All challenge modes reachable without campaign upgrades')
`,'challenges')
