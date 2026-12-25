const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const noop=()=>{},grad=()=>({addColorStop:noop})
let depth=0
const ctx=new Proxy({
 createRadialGradient:grad,createLinearGradient:grad,save(){depth++},restore(){assert(depth>0);depth--},
 fillText(s,x,y,w){assert.notEqual(s,'undefined');assert(Number.isFinite(x+y));if(w!==undefined)assert(w>0)}
},{get:(o,k)=>o[k]||noop})
const cvs=()=>({style:{},getContext:()=>ctx,setPointerCapture:noop,getBoundingClientRect(){return {left:13}}})
const ready=[]
class Asset{
 set src(path){
  this.path=path
  const bytes=fs.readFileSync('assets/'+path)
  this.width=bytes.readUInt32BE(16);this.height=bytes.readUInt32BE(20)
  this.complete=true;ready.push(path)
 }
}
const html=fs.readFileSync('assets/index.html','utf8')
const scripts=[...html.matchAll(/script src="([^"]+)"/g)].map(m=>fs.readFileSync('assets/'+m[1],'utf8'))
for(const [width,height,dpr] of [[320,550,2],[360,640,3],[390,820,2],[420,940,3],[600,960,1],[432,1090,2.75]]){
 const world=vm.createContext({window:{},document:{querySelector:cvs,createElement:cvs,addEventListener:noop},
  localStorage:{},innerWidth:width,innerHeight:height,devicePixelRatio:dpr,Image:Asset,
  requestAnimationFrame:noop,assert,verify:()=>assert.equal(depth,0)})
 for(const code of scripts)vm.runInContext(code,world)
 vm.runInContext(`
 function draw(){
  frame(0);verify()
  for(let a of buttons){
   assert(a.x-a.w/2>=0&&a.x+a.w/2<=390&&a.y-a.h/2>=0&&a.y+a.h/2<=H,mode+' offscreen button')
   for(let b of buttons){
    if(a===b)continue
    assert(Math.abs(a.x-b.x)>=(a.w+b.w)/2||Math.abs(a.y-b.y)>=(a.h+b.h)/2,mode+' overlapping touch areas')
   }
  }
 }
 function press(x,y,where){
  const hits=buttons.filter(b=>Math.abs(b.x-x)<=b.w/2&&Math.abs(b.y-y)<=b.h/2)
  assert.equal(hits.length,1,mode+' target '+x+','+y)
  cv.onpointerdown({clientX:13+x*scale,clientY:y*scale,pointerId:1})
  draw()
  if(where)assert.equal(mode,where)
 }
 draw();assert.equal(buttons.length,10)
 press(336,39,'home');assert.equal(db.sound,false)
 press(342,H*.68,'home');assert.equal(stage,1)
 press(110,H*.804,'home');assert.equal(db.open,0)
 press(342,H*.68,'home');assert.equal(stage,2)
 press(342,H*.68,'home');assert.equal(stage,3)
 press(195,H*.68,'map')
 const mapHeight=Math.min(H,900)
 press(195,(H-mapHeight)/2+mapHeight*.846,'home');assert.equal(stage,8)
 press(342,H*.68,'home');assert.equal(stage,0)
 db.coin=240
 const off=(H-680)/2
 press(75,H*.925,'gear')
 press(84,324+off,'gear');assert(db.arm.wear.every(Boolean))
 // 2.25: clean Armory layout — preset bar, More popup (save/organize), Filter popup, stats badge
 press(135,282+off,'gear');assert.equal(Arm.presetInfo(0).filled,6)
 press(326,324+off,'gear');press(195,416+off,'gear');assert.equal(Arm.presetInfo(1).filled,6)
 press(110,368+off,'gear');press(322,368+off,'gear');press(270,490+off,'gear')
 press(59,132+off,'gear');press(58,546+off,'gear');assert.equal(db.arm.lv[0],1);assert.equal(db.coin,224)
 press(338,84+off,'gear')
 db.arm.keys=20
 press(236,635+off,'gear');press(313,250+off,'gear');press(195,496+off,'gear');press(333,30+off,'gear')
 // 2.14: Gold shop navigation & purchase
 db.coin=500
 press(146,635+off,'gear');press(104,256+off,'gear');assert.equal(db.coin,320)
 press(333,30+off,'gear')
 for(const [tx,ty] of [[56,635],[236,635],[328,635],[201,30]]){
  press(tx,ty+off,'gear')
  press(333,30+off,'gear')
 }
 press(333,30+off,'home');press(195,H*.925,'tal')
 press(282,H*.342,'tal');assert.equal(db.tal[0],1)
 // 2.2: switch talent branches (offense & tactics), learn, and refund-reset
 press(195,H*.246,'tal');press(282,H*.342,'tal');assert.equal(db.tal[3],1)
 press(314,H*.246,'tal');press(282,H*.342,'tal');assert.equal(db.tal[6],1)
 const beforeReset=db.coin
 press(204,41,'tal');assert.equal(db.tal.reduce((a,v)=>a+v,0),0);assert.equal(db.coin,beforeReset+72)
 press(76,H*.246,'tal');press(282,H*.342,'tal');assert.equal(db.tal[0],1)
 press(195,H*.938,'home');press(315,H*.925,'guide')
 press(195,H*.834,'play');assert.equal(demo,0)
 press(326,47);assert.equal(p.u[0],5)
 press(326,86);assert(db.lightFx);assert.equal(p.u[0],5)
 for(let i=0;i<5;i++){press(51+72*i,H-77);assert.equal(demo,i)}
 // 2.1: toggle into 2.0 epic weapon practice range and back
 press(195,128);assert.equal(demo,10)
 press(326,47);assert.equal(p.kit[0].q,4)
 press(326,47);assert.equal(p.kit[0].q,5)
 for(let i=0;i<6;i++){press(40+62*i,H-77);assert.equal(demo,10+i)}
 press(195,128);assert.equal(demo,0)
 press(58,47,'guide')
 const saved=JSON.stringify(db),rawSave=localStorage.blockZero
 press(296,H*.834,'play');assert.equal(demo,5)
 press(322,47);assert(enemySlow)
 frame(70);verify();assert.equal(t,2/60)
 prev=0
 for(let j=0;j<4;j++){
  press(61+j*89,H-61,'play');assert.equal(demo,5+j);assert.equal(t,0)
  const old=p
  t=5.01;draw();assert.notEqual(p,old);assert.equal(demo,5+j);assert(enemySlow)
  assert.equal(t,0)
 }
 press(322,47);assert(!enemySlow);frame(70);verify();assert.equal(t,4/60);prev=0
 press(322,47);press(58,47,'guide')
 assert.equal(JSON.stringify(db),saved);assert.equal(localStorage.blockZero,rawSave)
 assert.equal(demo,-1);assert(!op&&!boss&&!enemySlow)
 press(195,H*.938,'home')
 press(110,H*.804,'play')
 press(348,43,'pause');press(195,H/2+45,'pause');assert(!db.lightFx)
 press(195,H/2+110,'play');mode='level';p.u[0]=4;p.u[4]=1;choices=[0,1,3];draw()
 press(279,H/2+225,'level');assert(peekLevel)
 press(195,H-64,'level');assert(!peekLevel)
 press(195,H/2-111,'play');assert.equal(p.u[0],5);assert(p.inv>=1.1);assert(p.resumeAt>t)
 finish(true);draw();assert.equal(mode,'end')
 press(195,H/2+155,'home');press(296,H*.804,'operations')
 for(let id=0;id<4;id++){
  const h=Math.min(H,920),top=(H-h)*.5
  press(130,top+h*(.185+id*.12),'operations')
  press(195,top+.739*h,'operations');press(195,top+.91*h,'play')
  assert.equal(op.id,id);assert.equal(op.kit,1)
  press(348,43,'pause')
  press(195,H/2+210,id===3?'end':'operations')
  if(id===3)press(195,H/2+210,'operations')
 }
 assert.equal(JSON.parse(localStorage.blockZero).arm.lv[0],1)
 `,world)
 console.log(width+'x'+height+' touch targets and navigation passed')
}
for(let name of ['cover','harbor','station'])assert(ready.includes(name+'.png'))
