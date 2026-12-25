// Run with Node. Optionally pass an earlier game's assets directory as argv[2]
// to compare the exact combat trace frame by frame against the previous build.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict')
function loadGame(dir,images=false){
 const noop=()=>{},gradient=()=>({addColorStop:noop})
 let depth=0,paints=0,sprites=0
 const ctx=new Proxy({
  createLinearGradient:gradient,createRadialGradient:gradient,
  drawImage(img,...args){
   if(img.src==='radiance.png'){
    assert.equal(args.length,8)
    assert(args[0]>=0&&args[1]>=0&&args[0]+args[2]<=768&&args[1]+args[3]<=768)
    assert(args.every(Number.isFinite));assert(args[6]>0&&args[7]>0)
    sprites++
   }
   paints++
  },
  save(){depth++},restore(){assert(depth>0);depth--},
  globalAlpha:1
 },{get(o,k){
  if(k in o)return o[k]
  return (...args)=>{
   for(const v of args)if(typeof v==='number')assert(Number.isFinite(v),'invalid draw coordinate in '+k)
   paints++
  }
 }})
 const canvas=()=>({getContext:()=>ctx,style:{},getBoundingClientRect:()=>({left:0}),setPointerCapture:noop})
 const world=vm.createContext({window:{},document:{querySelector:canvas,createElement:canvas,addEventListener:noop},
  innerHeight:680,innerWidth:390,devicePixelRatio:1,localStorage:{},assert,requestAnimationFrame:noop,
  verify:()=>{assert.equal(depth,0);assert(paints>0);paints=0}})
 if(images)world.Image=class{constructor(){this.width=768}}
 world.countSprites=()=>sprites
 const invoke=code=>vm.runInContext(code,world)
 invoke('let seed=412;Math.random=()=>((seed=seed*16807%2147483647)/2147483647)')
 const read=file=>fs.readFileSync(path.join(dir,file),'utf8')
 for(let match of read('index.html').matchAll(/script src="([^"]+)"/g))invoke(read(match[1]))
 return invoke
}
loadGame('assets')(`
const rx=VFX.ultimate,counts={},log=[]
for(const key of ['evolve','badge','bolt','cannon','saw','network','discharge','meteor','pool']){
 const run=rx[key]
 rx[key]=(...args)=>{counts[key]=(counts[key]||0)+1;return run(...args)}
}
function render(){
 const before=seed
 buttons=[];arena();verify()
 assert.equal(seed,before,'rendering changed the gameplay RNG')
}
for(const light of [false,true])for(let k=0;k<4;k++){
 db.lightFx=light
 const drawKey=['bolt','saw','discharge','pool'][k]
 rehearse(k,false);p.u[k]=4
 roll();assert(!choices.includes(k))
 p.u[k+4]=1;roll();assert.equal(choices[0],k)
 const oldCount=counts[drawKey]||0
 for(let i=0;i<49;i++){update(1/60);render()}
 assert.equal(counts[drawKey]||0,oldCount)
 const n=counts.evolve||0
 demo=-1;mode='level';pick(k);assert.equal(counts.evolve,n+1)
 assert.equal(p.u[k],5);assert.equal(mode,'play')
 render()
 start();assert.equal(p.u[k],k?0:1)
 // Starting a fresh round must not draw the earlier MAX badge.
 const badges=counts.badge
 render();assert.equal(counts.badge,badges)
 rehearse(k,true)
 for(let i=0;i<110;i++){update(1/60);render()}
 assert(counts[drawKey]>oldCount)
 assert(report[k]>0)
 if(k===1){
  let inner=0,outer=0
  blades((x,y,a,b)=>{if(b)outer++;else inner++})
  assert.equal(inner,5);assert.equal(outer,4)
 }
 if(k===3)assert(pools[0].evolved&&pools[0].life>3)
}
assert(counts.cannon&&counts.meteor&&counts.network)
const pts=[{x:100,y:0},{x:-20,y:17},{x:0,y:20}]
const net=rx.network(pts)
assert.equal(net.paths.length,3)
for(const a of net.paths){
 assert(pts.some(b=>b.x===a.x&&b.y===a.y))
 assert.equal(a.pts.at(-2),a.x);assert.equal(a.pts.at(-1),a.y)
}
pts[0].x=999;assert(net.paths.some(a=>a.x===100))
rehearse(3,false);p.u[3]=4;p.u[7]=1
while(!cans.length&&t<.5)update(1/60)
assert.equal(cans.length,1);pick(3)
while(cans.length&&t<1)update(1/60)
assert(!pools[0].evolved)
while(pools.length<2&&t<2.5)update(1/60)
assert(pools[1].evolved)
rehearse(0,false);p.u[0]=4;shoot(p,0,475,false);pick(0);shoot(p,0,475,false)
assert(!shots[0].hot&&shots[1].hot)
assert.equal(localStorage.blockZero,undefined)
`)
console.log('Lv.4 / MAX, light and full detail, badge reset, in-flight transitions and network endpoints passed')
// Check the real switch, the atlas path and combat layering with images ready.
loadGame('assets',true)(`
function draw(){buttons=[];arena();verify()}
function switchFx(){
 draw()
 const restore=t,slot=buttons.find(b=>b.x===326&&b.y===86)
 assert(slot);slot.fn();assert.equal(t,restore)
 assert.equal(JSON.parse(localStorage.blockZero).lightFx,db.lightFx)
}
for(let k=0;k<5;k++){
 rehearse(k,true)
 let initial=countSprites()
 for(let i=0;i<65;i++){
  if(k===4&&i===2)bomb()
  update(1/60);draw()
 }
 assert(countSprites()>initial)
 switchFx();assert(db.lightFx)
 initial=countSprites()
 for(let i=0;i<10;i++){update(1/60);draw()}
 assert.equal(countSprites(),initial)
 switchFx();assert(!db.lightFx)
}
const checks=[]
for(let method of ['dash','frost','beam']){
 const fn=VFX.radiant[method]
 VFX.radiant[method]=(...args)=>{
  const n=countSprites()
  fn(...args)
  if(countSprites()>n)checks.push(method)
 }
}
for(let k=0;k<3;k++){
 Ops.launch(3,k)
 op.mods.push(1);p.u[0]=5;p.u[k+1]=5
 p.bomb=0;bomb()
 for(let i=0;i<45;i++){update(1/60);draw()}
 pauseGame();const prev=t;draw();assert.equal(t,prev)
}
assert(checks.includes('dash')&&checks.includes('frost')&&checks.includes('beam'))
start();p.u[0]=5;update(1/60)
assert.equal(shots.length,5)
assert.equal(shots.map(b=>VFX.radiant.laneTint(b)).join(','),'2,0,1,3,2')
assert.equal(db.coin,0)
`)
console.log('Skill display switch, atlas frames, grenade, dash, frost, beam and prism lanes passed')
function trace(dir,light){
 return loadGame(dir)(`
 db.lightFx=${!!light}
 const result=[]
 for(let k=0;k<5;k++){
  rehearse(k%4,true)
  if(k===4){
   demo=-1;p.need=9999;p.u=[5,5,5,5,3,3,3,3,0,0,0]
   spawnIn=0;for(let e of mobs)e.hp=e.max=1050
  }
  for(let i=0;i<(k===4?480:180);i++){
   if(k===4)joy={x:0,y:0,u:26*cos(t*.82),v:31*sin(t*.82)}
   update(1/60)
   if(i%5===0){buttons=[];arena();verify()}
   result.push(JSON.stringify([seed,kills,p.hp,p.xp,report,shots.length,pools.length,mobs.map(e=>e.hp)]))
  }
 }
 for(let k=0;k<4;k++){
  if(k===3)start()
  else{Ops.launch(3,k);op.mods.push(0,1)}
  p.u=[5,5,5,5,2,2,2,1,0,0,0];p.inv=99;p.need=9999
  p.bomb=0;bomb()
  for(let j=0;j<180;j++){
   joy={x:0,y:0,u:22*cos(t),v:21*sin(t)}
   update(1/60)
   if(j%6===0){buttons=[];arena();verify()}
   result.push(JSON.stringify([seed,kills,p.x,p.y,p.hp,p.xp,report,shots.length,pools.length,mobs.map(e=>e.hp)]))
  }
 }
 result
 `)
}
const trace1=trace('assets',false)
function compare(a,b){
 assert.equal(a.length,b.length)
 for(let i=0;i<a.length;i++)assert.equal(a[i],b[i],'combat diverged at tick '+i)
}
compare(trace1,trace('assets',true))
if(process.argv[2])compare(trace1,trace(process.argv[2],false))
console.log(trace1.length+' identical ticks in both detail modes'+(process.argv[2]?' and previous build':''))

// Check both sides of each hit boundary using the real combat scheduler.
// Remaining windup must not elapse while a boss is frozen.
loadGame('assets',true)(`
for(const zone of [0,1,2]){
 for(const inside of [true,false]){
  stage=zone;start();mobs=[];spawn(3,-pi/2,170)
  effects(.1)
  const z=alerts[zone===1?1:0],remaining=z.left
  assert.equal(z.reach,zone===1?62:24)
  assert.equal(alerts.length,[1,3,2][zone])
  boss.ice=t+1;effects(.6);assert.equal(z.left,remaining)
  buttons=[];arena();verify()
  boss.ice=0
  const offset=z.reach+(inside?-.01:.01)
  if(zone===1)p.y+=offset
  else p.x+=offset
  const hp=p.hp
  effects(remaining-.001);assert.equal(p.hp,hp);assert(!z.fired)
  effects(.002);assert(z.fired);assert.equal(p.hp,hp-(inside?22:0))
  buttons=[];arena();verify()
 }
}
const before=JSON.stringify(db),stored=localStorage.blockZero
for(const zone of [0,1,2,3]){
 Ops.enemyDemo(zone)
 const hp=p.hp
 let special=false,launched=false
 for(let i=0;i<300;i++){
  update(1/60)
  if(i%5===0){buttons=[];arena();verify()}
  assert.equal(mode,'play')
  assert.equal(p.hp,hp)
  if(shots.some(b=>b.bad&&b.style===zone))launched=true
  if([op.rush,op.acid.length===3,op.spin>0,op.core===84][zone])special=true
 }
 assert(special&&launched)
 assert.equal(op.acid.length,0)
 assert.equal(op.spin,0);assert(!op.rush)
 assert.equal(JSON.stringify(db),before);assert.equal(localStorage.blockZero,stored)
 leaveDemo();assert.equal(mode,'guide')
}
`)
console.log('Telegraph boundaries, freeze, release, volleys, timed hazards and four no-save previews passed')

// Reproduce enemy fire in the campaign and special missions. All snapshots
// exclude cosmetic state so they can also be checked against v1.6.
function enemyTrace(dir,reduced){
 return loadGame(dir,true)(`
 const snapshots=[]
 db.lightFx=${!!reduced}
 for(let scenario=0;scenario<7;scenario++){
  const zone=scenario%3
  stage=zone
  if(scenario<3)start()
  else Ops.launch(scenario===6?0:2,0)
  mobs=[];spawnIn=99;p.u.fill(0);p.hp=p.max=9999;p.inv=0
  if(scenario===6){
   spawn(2,0,100,true)
   Object.assign(mobs[0],{x:80,y:-93,raider:true,siege:1.82,fire:.42})
   op.rocks.push({x:p.x,y:p.y,r:49,at:1.21})
  }else{
   if(op){op.cleared=zone;op.nextBoss=99}
   spawn(3,-1.9,154);burstClock=.15;boss.fire=.55
   spawn(2,1.35,178,true)
  }
  for(let i=0;i<360;i++){
   if(boss&&i===40)boss.ice=t+.28
   if(i>60)joy={x:0,y:0,u:20*cos(2*t),v:18*sin(t*1.3)}
   update(1/60)
   if(i%7===0){buttons=[];arena();verify()}
   snapshots.push(JSON.stringify([seed,mode,t,p.x,p.y,p.hp,p.inv,kills,
    mobs.map(e=>[e.x,e.y,e.hp,e.fire,e.siege]),shots.map(b=>[b.x,b.y,b.life]),
    alerts.map(z=>[z.x,z.y,z.a,z.fired,z.left]),op&&[op.core,op.rush,op.spin,op.acid]]))
  }
 }
 snapshots
 `)
}
const enemies=enemyTrace('assets',false)
compare(enemies,enemyTrace('assets',true))
if(process.argv[2])compare(enemies,enemyTrace(process.argv[2],false))
console.log(enemies.length+' identical hostile combat ticks in both detail modes'+(process.argv[2]?' and previous build':''))
loadGame('assets',true)(`
const a=Arm.bag()
a.seed=402
const savedArm=JSON.stringify(a)
for(let id=0;id<36;id++)for(let q=0;q<6;q++){
 const e=Arm.grant(id,q)
 assert.equal(new Set(e.mods.map(f=>f.k)).size,q)
 assert.equal(Arm.slot(e),Math.floor(id/6))
 assert(Arm.build(e).power>0)
}
assert.equal(Object.keys(a.book).length,36);assert(a.size>=a.list.length)
const amberItem=Arm.grant(5,5);amberItem.mods[0].hold=true
const kept=JSON.stringify(amberItem.mods[0]);const washPrev=Arm.wash(amberItem)
assert(Array.isArray(washPrev)&&washPrev.length===amberItem.mods.length)
assert.equal(JSON.stringify(amberItem.mods[0]),kept)
assert(!Arm.safe(amberItem))
const weapon=Arm.grant(4,4),food1=Arm.grant(2,4),food2=Arm.grant(3,4)
a.core=0;assert.equal(Arm.plan(weapon).length,0)
a.core=1;food1.lock=true;a.wear[0]=food2.u
const jobs=Arm.plan(weapon);assert.equal(jobs.length,1)
assert(!jobs.flat().includes(food1)&&!jobs.flat().includes(food2))
Arm.fuse(jobs);assert.equal(weapon.q,5);assert.equal(weapon.mods.length,5);assert.equal(a.core,0)
Arm.dissolve([food1,food2,amberItem]);assert(Arm.find(food1.u)&&Arm.find(food2.u)&&Arm.find(amberItem.u))
db.coin=1000000;a.stone=2000
Arm.enhanced(weapon,true);assert.equal(Arm.level(weapon),100);assert.equal(Arm.level(food2),0)
Arm.reset(weapon);assert.equal(a.stone,2000);assert.equal(db.coin,1000000);assert.equal(Arm.level(weapon),0)
a.keys=200
for(let i=0;i<3;i++){a.pity[i]=9;assert(Arm.chest(i).q>=i+2);assert.equal(a.pity[i],0)}
assert.equal(a.keys,190)
// 2.1: 10-pull chest + presets + missing-piece handling + epic practice range
const batch=Arm.chestMulti(0,10);assert.equal(batch.length,10);assert.equal(a.keys,180)
assert(batch.some(e=>e.q>=2));assert(batch[0].q>=batch[9].q)
assert.equal(Arm.chestMulti(2,10).length,10);assert.equal(a.keys,120)
// 2.11: bag chests (gear slot chest, coin chest, stone chest, wash chest)
const cGear=Arm.addChest('gear',4,2),cCoin=Arm.addChest('coin',3),cStone=Arm.addChest('stone',2),cWash=Arm.addChest('wash',5)
assert.equal(Arm.bagChests().length,4)
const rGear=Arm.openChest(cGear.u);assert.equal(rGear.kind,'gear');assert.equal(rGear.item.q,4);assert.equal(Arm.slot(rGear.item),2)
const coin0=db.coin,stone0=a.stone,wash0=a.wash
assert(Arm.openChest(cCoin.u).amt>0&&db.coin>coin0)
assert(Arm.openChest(cStone.u).amt>0&&a.stone>stone0)
assert(Arm.openChest(cWash.u).amt>0&&a.wash>wash0)
assert.equal(Arm.bagChests().length,0)
// 2.17: global-best equipBest (escapes lower-tier set trap) + organizeBag grouping identical items by quality desc
const lowSet=[0,1,2,3,4,5].map(s=>Arm.grant(s*6+4,2).u)
const highSet=[0,1,2,3,4,5].map(s=>Arm.grant(s*6+0,5).u)
a.wear=lowSet.slice();const pLow=Arm.build().power
Arm.equipBest();assert(Arm.build().power>pLow);assert(a.wear.every(u=>Arm.find(u).q===5))
const g1=Arm.grant(0,1),g2=Arm.grant(0,5),g3=Arm.grant(0,3)
Arm.organizeBag()
const idx2=a.list.indexOf(g2),idx3=a.list.indexOf(g3),idx1=a.list.indexOf(g1)
assert(idx2>=0&&idx2<idx3&&idx3<idx1)
assert.equal(a.list[idx2].id,a.list[idx3].id)
const setA=[0,1,2,3,4,5].map(s=>Arm.grant(s*6+0,3).u)
const setB=[0,1,2,3,4,5].map(s=>Arm.grant(s*6+1,3).u)
a.wear=setA.slice();assert(Arm.savePreset(0))
a.wear=setB.slice();assert(Arm.savePreset(1))
assert(Arm.loadPreset(0));assert.deepEqual(a.wear,setA)
assert(Arm.loadPreset(1));assert.deepEqual(a.wear,setB)
// Dissolve one piece from preset 0 and confirm graceful fallback
const victim=Arm.find(setA[2]);Arm.dissolve([victim]);assert(!Arm.find(setA[2]))
assert.equal(Arm.presetInfo(0).missing,1)
assert(Arm.loadPreset(0));assert.equal(a.wear[2],0);assert.equal(a.wear[0],setA[0])
// Epic 2.0 practice range across all 6 families without mutating save
const snap=JSON.stringify(db),rawSnap=localStorage.blockZero
for(let fam=0;fam<6;fam++){
 rehearseEpic(fam,true);assert.equal(demo,10+fam);assert.equal(p.set[fam],6)
 for(let step=0;step<120;step++){update(1/60);if(step%40===0){buttons=[];arena();verify()}}
 rehearseEpic(fam,false);assert.equal(p.kit[0].q,4);update(1/60)
}
leaveDemo();assert.equal(demo,-1);assert.equal(JSON.stringify(db),snap);assert.equal(localStorage.blockZero,rawSnap)
for(let i=0;i<6;i++){
 for(let s=0;s<6;s++)a.wear[s]=Arm.grant(s*6+i,5).u
 start();assert.equal(p.set[i],6);p.need=100000;p.inv=999;p.u[0]=5
 for(let j=0;j<540;j++){
  if(j%40===0)spawn(2,0,84)
  update(1/60)
  if(j%30===0){buttons=[];arena();verify()}
 }
 assert(kills>0);assert(p.proc[i]===12)
 if(i===4){p.inv=0;p.ward=false;p.v[8]=0;hurt(100000);assert(p.revived&&p.hp>0);p.inv=0;hurt(100000);assert.equal(mode,'end')}
}
const oldOpen=db.open
Loadout.daily();assert(p.daily)
t=45;update(1/60);assert(boss);hit(boss,999999)
assert(win);assert.equal(a.day,Arm.today());assert.equal(db.open,oldOpen)
let amount=a.list.length;Loadout.daily();assert.equal(mode,'end');assert.equal(a.list.length,amount)
start();spawn(2,0,80,true);hit(mobs.at(-1),99999);assert.equal(p.stash.length,1)
pauseGame();mode='home';start();assert.equal(a.list.length,amount);assert.equal(p.stash.length,0)
assert.deepEqual(JSON.parse(localStorage.blockZero).arm.list.length,amount)
`)
console.log('216 variants, fusion protection, slots, capacity, pity, all six full sets, revival, daily reward and abandoned run passed')
