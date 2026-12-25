'use strict'
function createArmory(){
 const slots=['武器','头盔','胸甲','手套','腰带','战靴'],tiers=['白装','绿装','蓝装','紫装','红装','史诗'],cap=[10,20,30,50,80,100]
 const tone=['#d6e3ef','#59ec90','#55bfff','#c689ff','#ff535b','#ffb323']
 const family=['烈焰','极寒','雷霆','狂战','不灭','虚空'],hue=['#ff7645','#6deaff','#c29cff','#ff4f77','#ffda59','#868aff']
 const titles=('赤焰双枪 极寒长弓 天罚电磁枪 飓风步枪 雷霆重炮 虚空之刃 战术头盔 极寒头盔 雷霆面罩 猎鹰之眼 神罚战冠 深渊头冠 烈焰战甲 寒霜护甲 重装铠甲 防弹背心 不灭神甲 虚空战甲 破灭之拳 战术手套 雷霆拳套 吸血魔爪 狂暴之握 暗影之手 烈焰腰带 时间腰带 能量腰带 磁力腰带 永恒腰带 虚空腰带 熔岩战靴 冰霜战靴 疾风战靴 钢铁战靴 幻影之靴 空间战靴').split(' ')
 const moves=['双向射击','穿透冰箭','贯穿电磁束','高速连射','爆破重弹','近身弧斩']
 const ultimate=['火焰弹幕','冰封箭雨','毁灭射线','追踪弹幕','连锁核爆','次元切割']
 const sets=[['火伤 +50%','强效灼烧','陨石火雨'],['冰冻 +90%','高率冻结','全屏冰封'],['攻速 +32%','高频引雷','雷暴领域'],['暴击 +22%','暴击回血','半血狂暴'],['生命 +40%','高频护盾','满血复苏'],['冷却 -24%','穿透增伤','吞噬黑洞']]
 const spells=['爆炎','霜环','落雷','嗜血','圣盾','引力']
 const labels=['攻击','生命','暴击','暴伤','攻速','移速','冷却缩减','吸血','闪避','首领伤害','范围伤害','经验']
 const range=[[3,15],[5,20],[2,10],[10,40],[3,20],[3,15],[2,12],[1,5],[2,8],[5,30],[5,25],[5,20]]
 const limits=[120,150,63,180,100,65,45,8,35,100,90,100]
 const passive=[9,2,1,3,11,8],bonus=[0,11,8,7,6,5]
 const slot=e=>Math.floor(e.id/6),kind=e=>e.id%6,bag=()=>db.arm,find=u=>bag().list.find(e=>e.u===u)
 const worn=e=>bag().wear.includes(e.u),level=e=>Math.min(cap[e.q],e.lv||0)
 const today=()=>{let d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)}
 const randomInt=n=>Math.floor(rnd()*n)
 function rnd(){const a=bag();a.seed=(Math.imul(a.seed,1664525)+1013904223)>>>0;return a.seed/4294967296}
 function affix(other){
  const choices=labels.map((_,i)=>i).filter(i=>!other.some(v=>v.k===i))
  const k=choices[randomInt(choices.length)],[lo,hi]=range[k]
  return {k,v:lo+randomInt(1+hi-lo),hold:false}
 }
 function grant(id,q){
  const a=bag(),e={id,q,u:++a.serial,lv:0,paid:0,mods:[],fresh:true}
  while(e.mods.length<q)e.mods.push(affix(e.mods))
  a.list.push(e);a.book[id]=true
  if(a.list.length>a.size)a.size+=50
  return e
 }
 function syncSlotLv(){
  const a=bag()
  for(let s=0;s<6;s++){const e=find(a.wear[s]);a.lv[s]=e?level(e):0}
 }
 function init(){
  if(db.arm){
   const a=bag()
   if(!a.perItem){
    for(const e of a.list){if(e.lv===undefined)e.lv=0;if(e.paid===undefined)e.paid=0}
    for(let s=0;s<6;s++){
     const n=a.lv[s]||0,st=a.paid[s]||0,e=find(a.wear[s])
     if(n>0){
      if(e){e.lv=Math.min(cap[e.q],n);e.paid=st}
      else{db.coin+=16*n+7*n*(n-1);a.stone+=st}
     }
     a.paid[s]=0
    }
    a.perItem=true;syncSlotLv();save()
   }
   return
  }
  let old
  try{old=localStorage.blockZero}catch{}
  if(old&&!localStorage.blockZeroBefore2)try{localStorage.blockZeroBefore2=old}catch{toast('备份空间不足')}
  db.arm={seed:Date.now()>>>0,serial:0,size:200,perItem:true,list:[],chests:[],wear:Array(6).fill(0),lv:Array(6).fill(0),paid:Array(6).fill(0),book:{},presets:[[],[],[]],stone:20,wash:6,core:0,parts:0,keys:5,pity:[0,0,0],first:{},runs:0}
  const a=bag()
  ;[0,2,5].forEach((s,i)=>{
   const id=[3,16,32][i],e=grant(id,db.rank[i])
   e.lv=Math.min(cap[e.q],db.gear[i]||0)
   if(old){a.wear[s]=e.u;e.fresh=false}
   for(let j=0;j<db.loot[i];j++)grant(id,db.rank[i])
  })
  syncSlotLv()
  for(let id of [8,19,24])grant(id,0)
  if(old&&localStorage.blockZeroBefore2)save()
 }
 function strength(e){
  const l=level(e)
  return 2+e.q*5+l+Math.floor(l/10)*3
 }
 function base(e){
  const v=strength(e)
  return ['攻击 +'+v+'%','生命 +'+v*3+' · 暴击 +'+Math.ceil(v/6)+'%','生命 +'+v*6+' · 防御 +'+Math.ceil(v/4)+'%','攻速 +'+Math.ceil(v/2)+'% · 暴伤 +'+v+'%','冷却 -'+Math.ceil(v/5)+'% · 拾取 +'+v,'移速 +'+Math.ceil(v/3)+'% · 闪避 +'+Math.ceil(v/8)+'%'][slot(e)]
 }
 function traits(e){
  const s=slot(e),m=kind(e)
  return [s===0?(e.q===5?ultimate[m]:moves[m]):slots[s],e.q>=2?labels[passive[s]]+' +5%':'',e.q>=3?labels[bonus[s]]+' +'+(s===3?1:4)+'%':'',e.q>=4?spells[m]+(e.q===5?'Ⅱ':'Ⅰ'):''].filter(Boolean).join('  ')
 }
 function build(replace){
  const a=bag(),v=Array(12).fill(0),set=Array(6).fill(0),proc=Array(6).fill(0),kit=a.wear.map(find)
  if(replace)kit[slot(replace)]=replace
  const tl=db.tal||[]
  let life=110+15*(tl[0]||0),armor=0,reach=(tl[7]||0)*18
  v[2]+=(tl[3]||0)*2.5;v[3]+=(tl[3]||0)*6
  v[4]+=(tl[4]||0)*5;v[6]+=(tl[4]||0)*3
  v[9]+=(tl[5]||0)*7
  v[5]+=(tl[6]||0)*4;v[8]+=(tl[6]||0)*2
  v[11]+=(tl[7]||0)*6
  for(const e of kit)if(e){
   const s=slot(e),m=kind(e),n=strength(e)
   set[m]++
   if(s===0)v[0]+=n
   if(s===1){life+=3*n;v[2]+=Math.ceil(n/6)}
   if(s===2){life+=6*n;armor=Math.ceil(n/4)}
   if(s===3){v[4]+=Math.ceil(n/2);v[3]+=n}
   if(s===4){v[6]+=Math.ceil(n/5);reach=n}
   if(s===5){v[5]+=Math.ceil(n/3);v[8]+=Math.ceil(n/8)}
   for(let f of e.mods)v[f.k]+=f.v
   if(e.q>=2)v[passive[s]]+=5
   if(e.q>=3)v[bonus[s]]+=s===3?1:4
   if(e.q>=4)proc[m]+=e.q-3
  }
  if(set[1]>=2)v[0]+=12
  if(set[2]>=2)v[4]+=32
  if(set[3]>=2){v[2]+=22;v[3]+=25}
  if(set[4]>=2)v[1]+=40
  if(set[5]>=2)v[6]+=24
  if(set[5]>=4)v[10]+=20
  for(let m=0;m<6;m++){
   if(set[m]>=6){v[0]+=40;v[1]+=22}
   else if(set[m]>=4){v[0]+=22;v[1]+=10}
   else if(set[m]>=2){v[0]+=10}
  }
  for(let i=0;i<12;i++)v[i]=Math.min(limits[i],v[i])
  const discovered=Object.keys(a.book).length,atk=1+(tl[1]||0)*.08+v[0]/100+discovered*.0025
  const hp=Math.round(life*(1+v[1]/100))+discovered
  const power=Math.round((hp*2+atk*300+v.slice(2).reduce((n,k)=>n+k*3,0)+armor*7+reach)* (1+set.reduce((n,k)=>n+Math.floor(k/2)*.1,0))+proc.reduce((n,k)=>n+k*65,0))
  return {atk,hp,speed:Math.round(151*(1+v[5]/100)),regen:tl[2]||0,v,set,proc,armor,reach,kit,power}
 }
 function enhanced(e,all){
  const a=bag()
  if(e.lv===undefined)e.lv=0
  if(e.paid===undefined)e.paid=0
  let times=0
  while(e.lv<cap[e.q]){
   let cost=16+14*e.lv,stones=1+Math.floor(e.lv/10)
   if(db.coin<cost||a.stone<stones)break
   db.coin-=cost;a.stone-=stones;e.paid+=stones;e.lv++;times++
   if(!all)break
  }
  syncSlotLv();save()
  toast(times?titles[e.id]+' 强化至 +'+e.lv:e.lv>=cap[e.q]?'已达当前品质上限':'金币或强化石不足')
 }
 function reset(target){
  const a=bag(),e=typeof target==='number'?find(a.wear[target]):target
  if(!e)return
  const n=e.lv||0
  db.coin+=16*n+7*n*(n-1);a.stone+=e.paid||0;e.lv=0;e.paid=0
  syncSlotLv();save()
 }
 function wash(e){
  const a=bag(),cost=1+e.mods.filter(f=>f.hold).length
  if(e.lock)return toast('先解锁装备再洗练')
  if(!e.mods.some(f=>!f.hold))return toast('请先解锁词条')
  if(a.wash<cost)return toast('洗练石不足')
  const before=e.mods.map(f=>({...f}))
  a.wash-=cost
  e.mods=e.mods.map((f,i)=>{if(f.hold)return f;const next=affix(e.mods);e.mods[i]=next;return next})
  save();return before
 }
 const safe=e=>!e.lock&&!worn(e)&&!e.mods.some(f=>f.hold)
 function dissolve(list){
  const a=bag(),take=new Set(list.filter(safe))
  for(let e of take){
   const n=e.lv||0
   if(n>0){db.coin+=16*n+7*n*(n-1);a.stone+=e.paid||0}
   a.stone+=1+e.q;a.parts+=2**e.q
  }
  a.list=a.list.filter(e=>!take.has(e));syncSlotLv();save()
 }
 function plan(main){
  const a=bag(),groups=new Map(),jobs=[]
  let cores=a.core
  for(const e of (main?[main,...a.list.filter(b=>b!==main)]:a.list)){
   if(e.q===5||e.lock||e!==main&&!safe(e))continue
   const key=slot(e)*6+e.q
   if(!groups.has(key))groups.set(key,[])
   const g=groups.get(key);g.push(e)
   if(g.length===3&&(!main||g[0]===main)&&(e.q<4||cores>0)){
    if(e.q===4)cores--
    jobs.push(g.splice(0));if(main)break
   }
  }
  return jobs
 }
 function fuse(jobs){
  const a=bag(),used=new Set()
  for(const [e,b,d] of jobs){
   if(e.lock||e.q>=5||!safe(b)||!safe(d)||e.q===4&&!a.core)continue
   if(e.q===4)a.core--
   for(const f of [b,d]){const n=f.lv||0;if(n>0){db.coin+=16*n+7*n*(n-1);a.stone+=f.paid||0}}
   used.add(b);used.add(d);e.q++;e.mods.push(affix(e.mods));e.fresh=true
  }
  a.list=a.list.filter(e=>!used.has(e));syncSlotLv();save()
 }
 function scoreWear(wear){
  const a=bag(),prev=a.wear
  a.wear=wear
  const b=build()
  let qSum=0,lvSum=0
  for(const e of b.kit)if(e){qSum+=e.q;lvSum+=level(e)}
  a.wear=prev
  return b.power*10000+qSum*500+lvSum
 }
 function refineWear(wear,bySlot){
  const w=wear.slice()
  for(let pass=0;pass<2;pass++){
   let changed=false
   for(let s=0;s<6;s++){
    let bestScore=scoreWear(w),bestU=w[s]
    for(const e of bySlot[s]){
     if(e.u===w[s])continue
     w[s]=e.u
     const sc=scoreWear(w)
     if(sc>bestScore){bestScore=sc;bestU=e.u;changed=true}
    }
    w[s]=bestU
   }
   if(!changed)break
  }
  return w
 }
 function equipBest(){
  const a=bag(),bySlot=[[],[],[],[],[],[]]
  for(const e of a.list)bySlot[slot(e)].push(e)
  for(let s=0;s<6;s++)bySlot[s].sort((x,y)=>y.q-x.q||level(y)-level(x)||y.u-x.u)
  const seeds=[a.wear.slice(),[0,1,2,3,4,5].map(s=>bySlot[s][0]?bySlot[s][0].u:0)]
  for(let f=0;f<6;f++){
   seeds.push([0,1,2,3,4,5].map(s=>{
    const hit=bySlot[s].find(e=>kind(e)===f)||bySlot[s][0]
    return hit?hit.u:0
   }))
  }
  let bestWear=a.wear.slice(),bestScore=scoreWear(bestWear)
  for(const seed of seeds){
   const cand=refineWear(seed,bySlot),sc=scoreWear(cand)
   if(sc>bestScore){bestScore=sc;bestWear=cand}
  }
  a.wear=bestWear
  syncSlotLv();save()
  toast('已穿戴最强配装 · 战力 '+build().power)
 }
 function organizeBag(){
  const a=bag(),maxQ=new Map()
  for(const e of a.list){
   const prev=maxQ.get(e.id)
   if(prev===undefined||e.q>prev)maxQ.set(e.id,e.q)
  }
  a.list.sort((x,y)=>(maxQ.get(y.id)-maxQ.get(x.id))||(slot(x)-slot(y))||(x.id-y.id)||(y.q-x.q)||(level(y)-level(x))||(y.u-x.u))
  if(Array.isArray(a.chests)){
   const order={gear:0,coin:1,stone:2,wash:3}
   a.chests.sort((x,y)=>(y.q-x.q)||(order[x.kind]-order[y.kind])||(x.slot-y.slot)||(y.u-x.u))
  }
  a.organized=true;save();toast('背包已整理：同款归类，品质由高到低')
 }
 function presets(){
  const a=bag()
  if(!Array.isArray(a.presets)||a.presets.length!==3)a.presets=[[],[],[]]
  return a.presets
 }
 function presetInfo(idx){
  const list=presets()[idx]||[]
  const filled=list.filter(Boolean).length
  const valid=list.filter(u=>u&&find(u)).length
  return {filled,valid,missing:filled-valid}
 }
 function savePreset(idx){
  const a=bag(),p=presets()
  if(!a.wear.some(Boolean))return toast('请先穿戴装备再保存')
  p[idx]=a.wear.slice();save();toast('已保存至方案 '+(idx+1));return true
 }
 function loadPreset(idx){
  const a=bag(),list=presets()[idx]
  if(!list||!list.some(Boolean))return savePreset(idx)
  let miss=0
  for(let s=0;s<6;s++){
   const u=list[s]
   if(u&&find(u))a.wear[s]=u
   else{if(u)miss++;a.wear[s]=0}
  }
  syncSlotLv();save();toast(miss?'已切换方案 '+(idx+1)+'（'+miss+' 件已分解）':'已切换至方案 '+(idx+1));return true
 }
 function chest(i){
  const a=bag(),cost=[1,3,6][i]
  if(a.keys<cost)return
  a.keys-=cost
  const roll=rnd(),q=roll<.025?i+3:roll<.2?i+2:roll<.6?i+1:i
  const grade=Math.max(q,++a.pity[i]>=10?i+2:0)
  if(grade>=i+2)a.pity[i]=0
  const e=grant(randomInt(36),grade);save();return e
 }
 function chestMulti(i,count=10){
  const a=bag(),cost=[1,3,6][i]*count
  if(a.keys<cost)return
  a.keys-=cost
  const out=[]
  for(let k=0;k<count;k++){
   const roll=rnd(),q=roll<.025?i+3:roll<.2?i+2:roll<.6?i+1:i
   const grade=Math.max(q,++a.pity[i]>=10?i+2:0)
   if(grade>=i+2)a.pity[i]=0
   out.push(grant(randomInt(36),grade))
  }
  save();return out.sort((x,y)=>y.q-x.q||y.u-x.u)
 }
 function bagChests(){
  const a=bag()
  if(!Array.isArray(a.chests))a.chests=[]
  return a.chests
 }
 function addChest(kind,q,slot=-1){
  const a=bag(),list=bagChests()
  const c={u:++a.serial,kind,q:Math.max(0,Math.min(5,q)),slot:kind==='gear'?(slot>=0?slot:randomInt(6)):-1,isChest:true}
  list.push(c)
  return c
 }
 function chestLabel(c,short=false){
  if(c.kind==='gear')return (short?'':tiers[c.q])+slots[c.slot]+'宝箱'
  const map={coin:'金币宝箱',stone:'强化石宝箱',wash:'洗练石宝箱'}
  const smap={coin:'金币箱',stone:'强化石箱',wash:'洗练石箱'}
  return short?smap[c.kind]:tiers[c.q]+map[c.kind]
 }
 function openChest(u){
  const a=bag(),list=bagChests(),idx=list.findIndex(c=>c.u===u)
  if(idx<0)return null
  const c=list.splice(idx,1)[0]
  if(c.kind==='gear'){
   const item=grant(c.slot*6+randomInt(6),c.q);save()
   return {kind:'gear',c,item}
  }
  let amt=0,label=''
  if(c.kind==='coin'){amt=[120,220,360,560,880,1400][c.q]+randomInt(40*(c.q+1));db.coin+=amt;label='金币 +'+amt}
  else if(c.kind==='stone'){amt=[12,22,36,58,92,150][c.q]+randomInt(4*(c.q+1));a.stone+=amt;label='强化石 +'+amt}
  else{amt=[3,5,8,13,20,32][c.q]+randomInt(2*(c.q+1));a.wash+=amt;label='洗练石 +'+amt}
  save();return {kind:c.kind,c,amt,label}
 }
 return {init,slots,tiers,cap,tone,family,hue,titles,moves,ultimate,sets,spells,labels,limits,slot,kind,bag,find,worn,level,today,rnd,randomInt,grant,base,traits,build,enhanced,reset,wash,safe,dissolve,plan,fuse,equipBest,organizeBag,syncSlotLv,presets,presetInfo,savePreset,loadPreset,bagChests,addChest,chestLabel,openChest,chest,chestMulti}
}
