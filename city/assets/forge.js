'use strict'
function createForge(A,L){
 const {slots,tiers,tone,cap,hue,family,kind,slot,bag,build,worn,find,level,titles,sets,labels}=A
 const {plate,type,left,right,button,tap,backdrop}=UI
 const yellow='#ffca38',cyan='#69ffe4',dim='#acbfd6',dark='#102039'
 let cat=0,filter=-1,famFilter=-1,scrollY=0,scrollVel=0,maxScroll=0,screen='bag',lastScreen='bag',screenAt=0,screenDir=1,focus=null,focusAt=0,request,burst,cache,offset=0,multiResult=null,washNote=null,chestAnim=null,popupMenu=null
 const entries=()=>{
  const a=bag()
  const chests=a.organized?A.bagChests().slice():A.bagChests().slice().sort((x,y)=>y.q-x.q||y.u-x.u)
  if(cat===2)return chests
  const filtered=a.list.filter(e=>(filter<0||slot(e)===filter)&&(famFilter<0||kind(e)===famFilter))
  const gears=a.organized?filtered:filtered.sort((x,y)=>y.q-x.q||y.u-x.u)
  return cat===0&&filter<0&&famFilter<0?[...chests,...gears]:gears
 }
 function open(){screen='bag';lastScreen='bag';screenAt=0;mode='gear';cat=0;filter=-1;famFilter=-1;scrollY=0;scrollVel=0;focus=null;burst=null;cache=null;multiResult=null;washNote=null;chestAnim=null;popupMenu=null}
 function back(){
  if(chestAnim){chestAnim=null;return}
  if(popupMenu){popupMenu=null;return}
  if(multiResult){multiResult=null;return}
  if(request){request=null;return}
  if(focus){focus=null;cache=null;return}
  if(screen==='bag'){mode='home';return}
  screen='bag';cache=null
 }
 function select(e){
  focus=e;focusAt=clock;e.fresh=false;cache=null;save()
 }
 function ask(title,lines,yes){request={title,lines,yes,at:clock}}
 function show(e){burst={start:clock,e}}
 function btn(s,x,y,w,fn,col=dark,n=14,h=36){button(s,x,y,w,h,()=>{cache=null;fn()},col,n)}
 function icon(id,x,y,z){
  const s=Math.floor(id/6),m=id%6,col=hue[m],deep='#111626',metal='#9ab1c9',shade='#0b132477'
  at(x,y,z,0,()=>{
   oval(0,18,17,4.8,'#00000048')
   if(s===0){
    at(0,0,1,-.62,()=>{
     if(m===1){
      // 2.5D Extruded Ice Bow
      at(2.5,3,1,0,()=>line('#1a334d',6.5,-7,-21,4,-12,6,0,4,12,-7,21))
      line(deep,6,-7,-21,4,-12,6,0,4,12,-7,21);line(col,3.4,-7,-21,4,-12,6,0,4,12,-7,21)
      line('#e8fbff',1.4,-6,-19,3,-11,4,0,3,10)
      line('#cfe8ff',1.2,-7,-21,-15,0,-7,21);line(white,2.2,-17,0,16,0)
      poly('#1e4f6e',22,2,12,-3,12,7);poly(col,21,0,11,-5,11,5);poly(white,19,-1,12,-3,12,1)
     }else if(m===5){
      // 2.5D Sculpted Void Blade
      poly(deep,-20,6,11,-5,25,-3,12,8,-18,11)
      poly('#2a1d4f',-11,5,23,-3,11,7,-11,9)
      poly(col,-11,2,22,-5,10,3,-11,6)
      poly('#eef6ff',-8,2,20,-4,9,0,-8,3)
      bar(-13,-4,5,16,2,gold,deep,1.6);dot(-10,4,2.4,white)
     }else for(let j=0;j<(m===0?2:1);j++)at(j*5,m===0?j*14-8:0,m===0?.8:1,0,()=>{
      // 2.5D Armored Firearms
      bar(-10,2,8,15,2,'#465870',deep,1.8);bar(-11,0,6,14,2,metal,deep,1.6)
      bar(-18,-6,32,14,3,'#24324a',deep,2)
      bar(-19,-9,31,12,3,col,deep,2);poly('#ffffff44',-17,-8,10,-8,8,-4,-17,-4)
      bar(10,-7,12,10,2,'#5e748f',deep,1.8);bar(10,-8,11,6,1.5,'#c8ddf2')
      if(m===4){bar(7,-11,11,19,3,'#b86812',deep,2);bar(7,-12,9,13,3,gold,deep,1.6);rect(9,-10,5,3,'#fff6b8')}
      if(m===2){line('#253652',3.5,-5,-9,18,-9,23,-5);line('#e8f8ff',2,-5,-10,18,-10,23,-6)}
      if(m===3){bar(-5,-14,14,6,2,'#536982',deep,1.6);rect(-3,-13,9,2,'#d9ebff')}
      line(white,1.8,-15,-5,3,-5)
     })
    })
    return
   }
   if(s===1){
    // 2.5D Dome Tactical Helmet
    bar(-16,-13,34,30,11,'#18253a',deep,2.5)
    bar(-17,-16,34,29,11,col,deep,2.5)
    poly('#ffffff40',-11,-14,9,-14,12,-8,-13,-8)
    bar(-13,-5,26,13,5,'#0c1629',deep,1.8);line('#8ef6ff',2.2,-9,-2,-2,1);line(white,1.4,-8,-3,-4,-1)
   }else if(s===2){
    // 2.5D Sculpted Breastplate
    poly(deep,-22,-9,-9,-18,0,-9,10,-18,22,-9,15,4,13,20,-13,20,-15,4)
    poly(col,-19,-10,-10,-16,0,-7,10,-16,19,-10,12,2,10,15,-10,15,-12,2)
    poly(shade,0,-7,10,-16,19,-10,12,2,10,15,0,15)
    poly('#ffffff38',-17,-9,-9,-14,-1,-7,-1,2,-11,0)
    line(deep,2.4,-10,4,0,9,10,4)
   }else if(s===3){
    // 2.5D Power Gauntlet
    bar(-11,-7,25,27,5,'#19273d',deep,2)
    bar(-12,-9,24,25,5,col,deep,2);poly(shade,2,-8,11,-8,11,15,2,15)
    for(let i=0;i<4;i++){bar(-14+i*7,-15-3*sin(i),7,15,3,metal,deep,1.6);rect(-13+i*7,-14-3*sin(i),3,10,'#e3f1ff')}
    bar(-19,-4,9,14,3,col,deep,1.8);rect(-11,10,22,4,deep);line(gold,2,-9,11,9,11)
   }else if(s===4){
    // 2.5D Utility Belt
    bar(-21,-6,42,17,4,'#3c4e66',deep,2)
    bar(-21,-9,42,15,4,metal,deep,2);poly('#ffffff3c',-19,-8,19,-8,19,-4,-19,-4)
    bar(-10,-10,21,24,4,'#18253a',deep,2)
    bar(-11,-12,21,22,4,col,deep,2);bar(-7,-8,13,14,2.5,deep)
   }else{
    // 2.5D Armored Boot
    poly(deep,-12,-17,10,-17,9,4,21,9,21,19,-16,19)
    poly(col,-11,-16,6,-16,5,4,17,9,17,13,-13,13)
    poly(shade,0,-15,6,-15,5,4,17,9,17,13,0,13)
    bar(-15,12,35,5,2,'#dcebfa',deep,1.6)
    line('#fff7c4',2.6,-10,-11,4,-11);line(deep,2.4,-5,1,5,1)
   }
   at(s===5?-4:0,s===1?-10:s===3?4:0,.68,0,()=>{
    const a=m*pi/6
    if(m===0)poly('#ffef7b',-8,7,-9,-5,-3,0,2,-14,8,4,1,10)
    if(m===1)for(let i=0;i<3;i++)at(0,0,1,a+i*pi/3,()=>line(white,2,-10,0,10,0))
    if(m===2)poly(gold,1,-12,-9,2,-1,2,-3,12,10,-3,2,-3,6,-12)
    if(m===3)for(let i=-1;i<=1;i++)line(white,2,i*6+3,-7,i*6-3,7)
    if(m===4)poly(white,-8,-7,8,-7,6,4,0,10,-6,4)
    if(m===5){dot(0,0,8,deep,white,2);dot(0,0,3,col)}
   })
  })
 }
 function outfit(kit,x,y,z,time){
  at(x,y,z,0,()=>{
   const full=kit[0]&&kit.every(e=>e&&kind(e)===kind(kit[0]))
   if(full)for(let i=0;i<6;i++)arc(0,0,71,time+i*pi/3,time+i*pi/3+.7,hue[kind(kit[0])],3)
   for(let s=0;s<6;s++){
    const e=kit[s];if(!e)continue
    const col=hue[kind(e)],a=[39,0,0,17,0,0][s],b=[16,-50,11,20,30,41][s]
    if(s===0){if(kind(e)===1||kind(e)===5)icon(e.id,41,14,1.2)
     else{bar(14,6,41,12,3,col,ink,3);for(let i=0;i<=kind(e);i++)rect(17+i*6,7,3,7,white);if(kind(e)===0)bar(26,23,30,8,2,col,ink)}}
    if(s===1){
     line(col,8,-34,-48,-20,-59,15,-59,31,-51)
     const tip=kind(e)*2
     for(let d of [-1,1])poly(col,d*16,-56,d*(30+tip),-62-tip,d*29,-45)
     poly(ink,-8,-62,0,-68,8,-62,0,-50);dot(0,-60,4,col)
    }
    if(s===2){bar(-24,10,25,19,5,col,ink,2);icon(e.id,-12,17,.55)}
    if(s===3)bar(8,14,17,13,4,col,ink,2)
    if(s===4)bar(-23,27,46,6,2,col,ink)
    if(s===5)for(let j of [-1,1])bar(15*j-10,36,21,9,3,col,ink,2)
    if(e.q>=4&&!db.lightFx)UI.glint(a+8*cos(time*3+s),b,6+2*sin(time*6+s),tone[e.q])
   }
  })
 }
 function card(e,x,y,w=58,ghost=false){
  const q=e.q,col=tone[q],r=w/2
  plate(x-r,y-r+3,w,w,'#050d1a',null,1,8)
  plate(x-r,y-r,w,w,grad(y-r,y+r,col+'50','#122039'),col,q>3?2.5:1.4,8)
  if(q>=1)line(col+'bb',1.6,x-r+8,y-r+3,x+r-9,y-r+3)
  if(q>=2&&!db.lightFx){
   const u=clock*1.6+e.id
   UI.glint(x+sin(u)*(r-6),y-r+3,3+q*.35,white)
   if(q>=3)for(let i=0;i<q;i++)dot(x+(r-4)*cos(i*pi+u*.3),y+r-4-(u*14+i*11)%(w-8),1.4,col)
   if(q===4)for(let j=0;j<5;j++)poly('#ff7338a0',x-r+5+j*8,y+r-2,x-r+11+j*8,y+r-12-5*sin(u*4+j),x-r+13+j*8,y+r-2)
   if(q===5){
    for(let j=0;j<8;j++)at(x,y,1,u+j*pi/4,()=>line(cream,1.6,r-7,-3,r-4,0,r-7,3))
    arc(x,y,r-3,u,u+1.4,cream,1.6)
   }
  }
  icon(e.id,x,y-1,w/58)
  if(ghost)return
  bar(x-r+1,y+r-13,w-2,13,3,'#071425df')
  type(family[kind(e)]+' +'+level(e),x,y+r-6,10,col,'center',800,w-4)
  if(e.lock)type('锁',x-r+9,y-r+9,11,white,'center',900,18,3)
  if(e.fresh&&!e.lock&&!worn(e))dot(x-r+4,y-r+4,4,pink,white,1)
  if(worn(e))type('穿',x+r-8,y-r+10,11,cyan,'center',900,15,3)
  else if(cache&&cache.ups.has(e.u))type('↑',x+r-9,y-r+10,16,cyan,'center',900,14,2)
 }
 const cream='#ffeaa2'
 function chestCard(b,x,y,w=58){
  const q=b.q,col=tone[q],r=w/2
  plate(x-r,y-r+3,w,w,'#050d1a',null,1,8)
  plate(x-r,y-r,w,w,grad(y-r,y+r,col+'5c','#122039'),col,q>3?2.5:1.6,8)
  drawChest25D(x,y-4,w/92,q,q>=4?.55:q>=2?.25:0)
  bar(x-r+1,y+r-13,w-2,13,3,'#071425df')
  type(A.chestLabel(b,true),x,y+r-6,10,col,'center',800,w-4)
  dot(x-r+4,y-r+4,4,pink,white,1)
  const tag=b.kind==='gear'?'装':b.kind==='coin'?'币':b.kind==='stone'?'石':'洗'
  type(tag,x+r-9,y-r+10,11,b.kind==='coin'?gold:b.kind==='stone'?cyan:b.kind==='wash'?'#beafff':col,'center',900,16,3)
 }
 function inspectChest(b){
  const desc=b.kind==='gear'
   ?'随机获得 1 件 '+tiers[b.q]+' 品质的 '+slots[b.slot]+' 装备（6 大流派随机）'
   :b.kind==='coin'?'开启获得大量金币（品质越高数量越多）'
   :b.kind==='stone'?'开启获得大量强化石（品质越高数量越多）'
   :'开启获得大量洗练石（品质越高数量越多）'
  ask('开启 '+A.chestLabel(b),['品质 · '+tiers[b.q],desc,db.skipChestAnim?'开箱动画：已关闭（直接展示物品）':'开箱动画：已开启（可在开箱时关闭）'],()=>{
   const res=A.openChest(b.u);if(!res)return
   chestFanfare();cache=null
   chestAnim={res,start:clock,phase:db.skipChestAnim?'reveal':'open',revealAt:db.skipChestAnim?clock:0}
  })
 }
 function keyIcon(x,y,s=1){
  at(x,y,s,0,()=>{
   oval(0,9,12,3.5,'#00000044')
   // 2.5D Extruded Golden Key
   dot(-6,2,7.2,'#9c500c',ink,1.8);bar(-1,-1,15,6,2,'#9c500c',ink,1.6)
   dot(-6,0,7,gold,ink,1.8);dot(-6,0,2.8,'#102039')
   bar(-1,-3,15,6,2,gold,ink,1.6);rect(6,3,3,5,'#d97a16');rect(11,3,3,4,'#d97a16')
   line('#fff7c4',1.6,-9,-4,-4,-5);line('#fff7c4',1.4,1,-1,12,-1)
  })
 }
 function currencyIcon(i,x,y,s=1){
  at(x,y,s,0,()=>{
   if(i===0)shell(0,0,.82)
   else if(i===1){
    // 2.5D Faceted Cyan Enhancement Crystal
    poly('#0e6378',0,-10,8,-2,6,9,-6,9,-8,-2);line(ink,1.4,0,-10,8,-2,6,9,-6,9,-8,-2,0,-10)
    poly('#29b8cc',0,-10,0,9,-6,9,-8,-2)
    poly('#96fff0',0,-10,5,-2,0,3,-5,-2);line(white,1.2,-3,-3,0,-7,3,-2)
   }else if(i===2){
    // 2.5D Faceted Purple Reforge Gem
    poly('#4b2299',0,-10,8,-4,8,4,0,10,-8,4,-8,-4);line(ink,1.4,0,-10,8,-4,8,4,0,10,-8,4,-8,-4,0,-10)
    poly('#8e5cf0',0,-10,0,10,-8,4,-8,-4)
    poly('#e3d6ff',0,-8,5,-2,0,4,-5,-2);dot(0,-1,2.2,white)
   }else if(i===3){
    // 2.5D Thick Octagonal Epic Core
    poly('#8c3c08',-6,-6,6,-6,9,2,6,10,-6,10,-9,2);line(ink,1.4,-6,-6,6,-6,9,2,6,10,-6,10,-9,2,-6,-6)
    poly(tone[5],-6,-8,6,-8,9,0,6,8,-6,8,-9,0);line(ink,1.3,-6,-8,6,-8,9,0,6,8,-6,8,-9,0,-6,-8)
    poly('#ffe68a',-4,-6,4,-6,6,0,0,4,-6,0);dot(0,0,3,'#fffbe0')
   }else{
    // 2.5D Thick Beveled Gear Shard
    poly('#3c5069',-6,-6,6,-4,9,5,1,10,-7,7);line(ink,1.4,-6,-6,6,-4,9,5,1,10,-7,7,-6,-6)
    poly('#9ab6d4',-6,-8,5,-6,8,3,1,8,-7,5);line(ink,1.3,-6,-8,5,-6,8,3,1,8,-7,5,-6,-8)
    poly('#eef7ff',-4,-6,4,-4,5,2,-2,4)
   }
  })
 }
 function head(title){
  line('#00f5ff',2.2,12,21,12,15,20,15);line('#ff2ea6',2.2,12,39,12,45,20,45)
  left(title,21,30,21,white,120)
  btn('返回',333,30,80,()=>back(),dark,14,31)
  const a=bag()
  UI.chamfer(14,57,362,36,8,'#0a1629ee','#3b7fa8',1.3)
  line('#00f5ff55',1.2,24,59,366,59)
  ;[db.coin,a.stone,a.wash,a.core,a.parts].forEach((v,i)=>{
   const x=30+72*i
   currencyIcon(i,x,75);left(v,x+14,75,13,white,48)
  })
 }
 function slotPrismGlow(x,y,w,tier,idx){
  const r=w/2+1.5,a=clock*2.2+idx*.9,cs=cos(a)*r,sn=sin(a)*r
  const g=c.createLinearGradient(x-cs,y-sn,x+cs,y+sn)
  const stops=['#59f8ff','#9f7aff','#ff5fd8','#ffd84d','#6bff9e','#59f8ff']
  stops.forEach((col,i)=>g.addColorStop(i/(stops.length-1),col))
  const pulse=.65+.35*sin(clock*5+idx)
  c.save()
  c.globalAlpha=.38*pulse+(tier>=6?.25:tier>=4?.14:0)
  bar(x-r-2,y-r-2,w+7,w+7,10,null,g,tier>=6?5.5:tier>=4?4.2:3)
  c.globalAlpha=1
  bar(x-r,y-r,w+3,w+3,9,null,g,tier>=6?2.8:tier>=4?2.3:1.9)
  if(!db.lightFx){
   const n=tier>=6?4:tier>=4?3:2,perim=(w+4)*4
   for(let j=0;j<n;j++){
    let d=((clock*95+idx*37+j*(perim/n))%perim),px,py,s=w+4
    if(d<s){px=x-s/2+d;py=y-s/2}
    else if(d<2*s){px=x+s/2;py=y-s/2+(d-s)}
    else if(d<3*s){px=x+s/2-(d-2*s);py=y+s/2}
    else{px=x-s/2;py=y+s/2-(d-3*s)}
    UI.glint(px,py,tier>=6?5.2:4,stops[(j+Math.floor(clock*4))%5])
   }
  }
  c.restore()
 }
 function inventory(){
  head('特工装备')
  const a=bag()
  if(!cache){
   const list=entries(),stats=build()
   cache={list,stats,ups:new Set(bag().list.filter(e=>!worn(e)&&build(e).power>stats.power).map(e=>e.u))}
  }
  const {stats:s,list}=cache
  UI.chamfer(128,16,146,28,6,'#181b2fe8','#ffb82ecc',1.3)
  type('战力 '+s.power+' ›',201,30,14,gold,'center',900,136)
  tap(201,30,146,32,()=>{screen='stats';cache=null})
  // Spacious cyberpunk holographic projection pad under hero (clear headroom above hero)
  oval(195,232,84,18,'#ff2ea618','#ff2ea688',1.4)
  oval(195,231,70,13,'#00f5ff20','#00f5ff',1.8)
  for(let j=0;j<3;j++)oval(195,230,36+j*11+4*sin(clock*2.2+j),5.5+j*1.8,null,j%2?'#ff4cc466':'#59f8ff66',1.1)
  if(!db.lightFx)for(let j=-2;j<=2;j++){const hx=195+j*24;line('#00f5ff24',1,hx,226,hx,152+Math.abs(j)*11)}
  at(195,184+2*sin(clock*3),1.05,0,()=>{hero(0,-.12);outfit(s.kit,0,0,1,clock)})
  for(let i=0;i<6;i++){
   let x=i<3?59:331,y=132+64*(i%3),e=s.kit[i]
   if(e){
    card(e,x,y,55)
    if(e.q>=4)slotPrismGlow(x,y,55,e.q===5?6:Math.max(4,s.set[kind(e)]),i)
   }
   else{UI.chamfer(x-27,y-27,54,54,8,'#0e1b30','#3c6d8f',1.2);type('+',x,y-7,23,dim);type(slots[i],x,y+13,12,dim)}
   tap(x,y,59,60,()=>{if(e)select(e);else{cat=1;filter=i;scrollY=0;cache=null}})
  }
  type('攻击 '+Math.round(s.atk*100)+'%  ·  生命 '+s.hp+'  ·  移速 '+s.speed,195,256,11.5,cyan,'center',800,198)
  const presets=A.presets()
  for(let i=0;i<3;i++){
   const px=135+i*60,info=A.presetInfo(i),match=info.filled>0&&presets[i].every((u,k)=>u===a.wear[k])
   UI.chamfer(px-27,271,54,22,5,match?'#103848':info.filled?'#14233b':'#0b1526',match?cyan:info.filled?'#487ea6':'#2c435e',match?1.5:1)
   type('方案'+(i+1),px,282,11,match?cyan:info.filled?white:dim)
   tap(px,282,56,26,()=>{cache=null;A.loadPreset(i)})
  }
  // Clean 3-button primary action row
  btn('一键穿戴',84,324,138,A.equipBest,cyan,14,36)
  btn('一键合成',216,324,112,()=>merge(),dark,14,36)
  btn('更多 ▾',326,324,96,()=>{popupMenu={type:'more',at:clock}},dark,14,36)
  // Clean bag tab bar (3 tabs + 1 filter drawer trigger)
  const chCount=A.bagChests().length
  btn('全部',46,368,58,()=>{cat=0;filter=-1;famFilter=-1;scrollY=0},cat===0?cyan:dark,12,28)
  btn('装备',110,368,58,()=>{cat=1;scrollY=0},cat===1?cyan:dark,12,28)
  btn(chCount?'宝箱'+chCount:'宝箱',180,368,70,()=>{cat=2;scrollY=0},cat===2?yellow:chCount?'#3b2b12':dark,12,28)
  type((a.list.length+chCount)+'/'+a.size,242,368,10.5,dim,'center',700,48)
  const hasFilter=filter>=0||famFilter>=0
  const fLabel=hasFilter?[filter>=0?slots[filter]:'',famFilter>=0?family[famFilter]:''].filter(Boolean).join('·'):'筛选 ▾'
  btn(fLabel,322,368,104,()=>{popupMenu={type:'filter',at:clock}},hasFilter?cyan:dark,12,28)
  const viewTop=390,viewH=212,rows=Math.max(3,Math.ceil(list.length/5))
  maxScroll=Math.max(0,rows*70+8-viewH)
  scrollY=Math.max(0,Math.min(maxScroll,scrollY))
  UI.chamfer(12,viewTop-2,366,viewH+4,10,'#081224d6','#37749c',1.3)
  line('#00f5ff88',1.6,24,viewTop-2,96,viewTop-2);line('#ff2ea688',1.6,294,viewTop+viewH+2,366,viewTop+viewH+2)
  c.save();c.beginPath();c.rect(14,viewTop,362,viewH);c.clip()
  if(!list.length){
   type(cat===2?'背包暂无宝箱 · 击败首领获取':'暂无符合条件的物品',195,viewTop+viewH/2,14,dim)
  }else{
   const startRow=Math.max(0,Math.floor((scrollY-40)/70)),endRow=Math.min(rows-1,Math.ceil((scrollY+viewH+40)/70))
   for(let r=startRow;r<=endRow;r++){
    for(let col=0;col<5;col++){
     const idx=r*5+col,e=list[idx],x=51+72*col,y=viewTop+36+r*70-scrollY
     if(e){
      if(e.isChest){chestCard(e,x,y);if(y>viewTop-12&&y<viewTop+viewH+12)tap(x,Math.max(viewTop+20,Math.min(viewTop+viewH-20,y)),64,58,()=>inspectChest(e))}
      else{card(e,x,y);if(y>viewTop-12&&y<viewTop+viewH+12)tap(x,Math.max(viewTop+20,Math.min(viewTop+viewH-20,y)),64,58,()=>select(e))}
     }else if(r<3)plate(x-29,y-29,58,58,'#0e1c2c99','#304259',1,7)
    }
   }
  }
  c.restore()
  if(maxScroll>0){
   const trackH=viewH-12,thumbH=Math.max(26,trackH*viewH/(rows*70+8)),thumbY=viewTop+6+(trackH-thumbH)*(scrollY/maxScroll)
   bar(379,viewTop+6,3.5,trackH,2,'#1b2e46')
   bar(379,thumbY,3.5,thumbH,2,cyan)
  }
  btn('装备图鉴',56,635,84,()=>screen='book',dark,13,43)
  btn('金币商店',146,635,84,()=>screen='shop','#243c5c',13,43)
  btn('钥匙寻宝',236,635,86,()=>screen='chest',yellow,13,43)
  btn('每日副本',328,635,86,()=>screen='daily',dark,13,43)
 }
 function scrap(list){
  if(!list.length)return toast('没有可分解的未锁定白绿装')
  if(!list.every(A.safe))return toast('请先卸下并解除装备和词条锁定')
  ask('分解 '+list.length+' 件装备',[list.length===1?tiers[list[0].q]+' · '+titles[list[0].id]:'仅分解背包内未保护的白装、绿装','强化石 +'+list.reduce((n,e)=>n+1+e.q,0)+'    碎片 +'+list.reduce((n,e)=>n+2**e.q,0),'分解后无法恢复'],()=>{A.dissolve(list);if(focus&&list.includes(focus))focus=null})
 }
 function merge(e){
  if(e&&e.lock)return toast('请先解锁主装备')
  const jobs=A.plan(e)
  if(!jobs.length)return toast('同部位同品质需三件，红装另需核心')
  const cost=jobs.filter(g=>g[0].q===4).length
  const lines=jobs.map(([a,b,d])=>tiers[a.q]+' '+titles[a.id]+' + '+titles[b.id]+' + '+titles[d.id]+' → '+tiers[a.q+1])
  ask('合成 '+jobs.length+' 件 · 核心 '+cost,lines,()=>{
   A.fuse(jobs);show(jobs.sort((a,b)=>b[0].q-a[0].q)[0][0])
  })
 }
 function detailModal(){
  const e=focus,a=bag(),s=slot(e),m=kind(e),q=e.q,col=tone[q],n=level(e),other=find(a.wear[s])
  buttons=[];rect(0,-offset,390,H,'#010719de')
  const du=focusAt>0?Math.min(1,(clock-focusAt)/.16):1,dq=du-1,dsc=du<1?.88+.12*(1+2.2*dq*dq*dq+1.2*dq*dq):1
  c.save();if(du<1){c.translate(195,355);c.scale(dsc,dsc);c.translate(-195,-355)}
  UI.panel(10,62,370,594,col,true)
  left('装备详情',24,84,18,col)
  btn('关闭',338,84,68,()=>{focus=null;cache=null},dark,13,28)
  card(e,58,150,74)
  left(titles[e.id],108,124,19,col,176)
  left(tiers[q]+' · '+slots[s]+'   '+family[m]+'套装',108,150,13.5,white,176)
  left(A.base(e),108,173,13.5,cyan,176)
  btn(e.lock?'解锁':'锁定',333,136,72,()=>{e.lock=!e.lock;save()},dark,13,30)
  const curPower=build().power,diff=build(e).power-curPower
  left(worn(e)?'已穿戴  ·  当前强化 +'+n:'当前 '+(other?titles[other.id]+'  '+A.base(other):'未穿戴'),22,208,12.5,dim,224)
  right(worn(e)?'总战力 '+curPower:'换装变化 '+(diff>=0?'+':'')+diff,366,208,12.5,worn(e)?gold:diff>=0?cyan:pink,122)
  left(A.traits(e),22,234,13.5,col,346)
  left(q===5?'终极形态  ·  '+(s===0?A.ultimate[m]:A.spells[m]+'增强'):('下一品质  '+tiers[q+1]+'  ·  '+A.traits({...e,q:q+1})+'  ·  词条 +1'),22,258,11.5,dim,346)
  UI.chamfer(20,276,350,154,8,'#091526','#3b6e91',1.1)
  left('随机词条',32,295,14);right('点选保留  ·  洗练石 ×'+(1+e.mods.filter(f=>f.hold).length),356,295,11.5,dim)
  if(!q)type('升至绿装后解锁词条',195,355,14,dim)
  const freshWash=washNote&&washNote.u===e.u&&clock-washNote.at<3.5
  e.mods.forEach((f,i)=>{
   const y=320+i*23,prev=freshWash&&washNote.before[i],changed=prev&&!f.hold&&(prev.k!==f.k||prev.v!==f.v)
   left(labels[f.k],34,y,13,changed?yellow:white);left('+'+f.v+'%',136,y,13,changed?yellow:cyan)
   if(changed)left('← '+labels[prev.k]+'+'+prev.v+'%',188,y,11,dim,90)
   right(f.hold?'◆  已保留':'◇  可洗练',352,y,12.5,f.hold?gold:dim)
   tap(195,y,334,22,()=>{f.hold=!f.hold;save()})
  })
  const count=build(e).set[m]
  left('穿戴后  '+family[m]+'  '+count+'/6',22,450,13.5,hue[m])
  right('强化上限 +'+cap[q]+'  ·  每 10 级额外加成',366,450,11.5,dim)
  sets[m].forEach((v,i)=>left((2+i*2)+'件 '+v,22+i*116,475,11.5,count>=2+i*2?cyan:dim,110))
  type(n>=cap[q]?'该装备已达当前品质强化上限':'强化消耗  '+(16+14*n)+' 金币   '+(1+Math.floor(n/10))+' 强化石',195,507,13.5,gold)
  btn('强化',58,546,80,()=>A.enhanced(e,false),yellow,13,34)
  btn('一键强化',149,546,84,()=>A.enhanced(e,true),dark,13,34)
  btn('重置',240,546,80,()=>ask('重置装备强化',[titles[e.id]+' +'+n+' → +0','返还 '+(16*n+7*n*(n-1))+' 金币 · '+(e.paid||0)+' 强化石'],()=>A.reset(e)),dark,13,34)
  btn('洗练',331,546,80,()=>{const before=A.wash(e);if(before)washNote={u:e.u,at:clock,before}},dark,13,34)
  btn('分解',67,600,98,()=>scrap([e]),dark,13,34)
  btn('合成预览',180,600,104,()=>merge(e),dark,13,34)
  btn(worn(e)?'卸下':'穿戴',308,600,122,()=>{a.wear[s]=worn(e)?0:e.u;A.syncSlotLv();save();focus=null;cache=null},cyan,14,34)
  type('每件装备独立强化  ·  分解/合成自动返还投入  ·  锁定防误删',195,638,11,dim)
  c.restore()
 }
 function extra(){
  const a=bag()
  if(screen==='book'){
   head('装备图鉴')
   const got=Object.keys(a.book).length
   // Cyberpunk collection progress HUD banner
   UI.panel(14,101,362,46,cyan,true)
   left('收集进度',26,116,12,dim);left(got+' / 36',82,116,15,cyan)
   bar(26,130,174,8,4,'#071222','#386b8f',1)
   if(got>0)bar(27,131,Math.max(8,172*(got/36)),6,3,grad(131,137,'#ff2ea6','#00f5ff'))
   UI.chamfer(212,108,154,32,6,'#0a1a2fdd','#3c8ab0',1)
   type('每款永久 +1 生命',289,118,10.5,white,'center',800,144)
   type('+0.25% 攻击加成',289,131,10.5,cyan,'center',800,144)
   family.forEach((v,i)=>{
    const fx=48+i*59
    UI.chamfer(fx-25,154,50,20,4,'#0c182ce8',hue[i]+'cc',1.1)
    type(v,fx,164,11.5,hue[i])
   })
   for(let i=0;i<36;i++){
    const x=48+i%6*59,y=206+Math.floor(i/6)*66,unlocked=!!a.book[i],col=unlocked?hue[i%6]:'#395c7a'
    UI.chamfer(x-25,y-24,50,48,7,unlocked?col+'26':'#091426d8',col,unlocked?1.5:1)
    if(unlocked)line(col,1.8,x-18,y-24,x+18,y-24)
    c.save();if(!unlocked)c.globalAlpha=.32;icon(i,x,y-2,.86);c.restore()
    type(titles[i],x,y+31,10,unlocked?white:dim,'center',800,56)
    tap(x,y+2,56,62,()=>ask('兑换 '+titles[i],['消耗 50 碎片，获得蓝装','已有碎片 '+a.parts,A.traits({id:i,q:2})],()=>{
     if(a.parts<50)return toast('碎片不足')
     a.parts-=50;const e=A.grant(i,2);save();show(e)
    }))
   }
   UI.panel(14,610,362,42,cyan,false)
   currencyIcon(4,42,631,1.15)
   left('点击任意图鉴装备 · 消耗 50 碎片兑换蓝装',62,631,12.5,cream,304)
  }else if(screen==='chest'){
   head('钥匙寻宝')
   // Holographic golden key balance banner
   UI.panel(16,102,358,44,yellow,true)
   keyIcon(118,124,1.25)
   left('持有钥匙  × '+a.keys,144,124,19,yellow,210)
   for(let i=0;i<3;i++){
    const y=223+i*144,col=tone[[2,3,5][i]],cost=[1,3,6][i],pity=a.pity[i]||0
    UI.panel(16,y-60,358,120,col,i===2)
    // Holographic pedestal pad under 2.5D chest
    oval(73,y+24,40,11,col+'24',col+'aa',1.3)
    oval(73,y+24,26,6,null,'#ffffff55',1)
    at(73,y-2,1,0,()=>{
     if(!db.lightFx)for(let j=0;j<4;j++)UI.glint(34*cos(clock+j*1.57),28*sin(clock+j*1.57),3.6,col)
     drawChest25D(0,sin(clock*2.6+i)*2,1.08,[2,3,5][i],i===2?.65:i===1?.3:0)
    })
    left(['普通宝箱','紫色宝箱','黄金宝箱'][i],128,y-34,17,col)
    left(tiers[i]+' 至 '+tiers[i+3],128,y-11,13,white)
    // 10-segment visual pity bar
    for(let k=0;k<10;k++){
     const px=128+k*11
     bar(px,y+5,9,7,1.5,k<pity?col:'#101e33',col+'55',.8)
    }
    left((10-pity)+' 次内保底 '+tiers[i+2]+'或以上',128,y+29,11.5,dim,134)
    btn('开箱 ×'+cost,313,y-14,95,()=>{
     const e=A.chest(i)
     if(!e)return toast('钥匙不足')
     chestFanfare();cache=null
     chestAnim={res:{kind:'gear',c:{kind:'gear',q:e.q,slot:slot(e)},item:e},start:clock,phase:db.skipChestAnim?'reveal':'open',revealAt:db.skipChestAnim?clock:0}
    },yellow,13,34)
    btn('十连 ×'+(cost*10),313,y+27,95,()=>{const out=A.chestMulti(i,10);if(out)multiResult={tier:i,items:out,at:clock};else toast('钥匙不足（需 '+(cost*10)+'）')},cyan,12,32)
   }
   UI.chamfer(16,606,358,40,8,'#0a1529e6','#3c7ea6',1.2)
   type('四档概率   40%  /  40%  /  17.5%  /  2.5%',195,626,13,cyan)
  }else if(screen==='shop'){
   head('金币商店')
   // Black market cyber banner
   UI.chamfer(16,102,358,24,6,'#1f1c2ae8','#ffb82eaa',1.2)
   line('#00f5ff88',1.5,28,126,120,126);line('#ff2ea688',1.5,270,102,362,102)
   type('黑市军需补给  ·  金币直购',195,114,12.5,yellow)
   const goods=[
    {name:'强化石 ×15',desc:'用于强化单件装备',price:180,col:cyan,draw:(x,y)=>currencyIcon(1,x,y,1.8),buy:()=>{a.stone+=15;toast('购买成功 · 强化石 +15')}},
    {name:'洗练石 ×5',desc:'重随装备随机词条',price:240,col:'#c79cff',draw:(x,y)=>currencyIcon(2,x,y,1.8),buy:()=>{a.wash+=5;toast('购买成功 · 洗练石 +5')}},
    {name:'寻宝钥匙 ×2',desc:'开启钥匙寻宝宝箱',price:280,col:yellow,draw:(x,y)=>keyIcon(x,y,1.45),buy:()=>{a.keys+=2;toast('购买成功 · 钥匙 +2')}},
    {name:'装备碎片 ×25',desc:'图鉴兑换指定蓝装',price:220,col:'#b8d2eb',draw:(x,y)=>currencyIcon(4,x,y,1.8),buy:()=>{a.parts+=25;toast('购买成功 · 碎片 +25')}},
    {name:'蓝装部位箱',desc:'存入背包 · 开随机蓝装',price:320,col:tone[2],draw:(x,y)=>drawChest25D(x,y,.76,2,.35),buy:()=>{const c=A.addChest('gear',2);toast('已存入背包 · '+A.chestLabel(c))}},
    {name:'史诗核心 ×1',desc:'红装三合一升史诗',price:1200,col:'#ff4cc4',draw:(x,y)=>currencyIcon(3,x,y,1.8),buy:()=>{a.core+=1;toast('购买成功 · 史诗核心 +1')}}
   ]
   goods.forEach((g,idx)=>{
    const cx=104+(idx%2)*182,cy=202+Math.floor(idx/2)*150
    UI.panel(cx-84,cy-68,168,138,g.col,idx===5)
    // Holographic pedestal ring
    oval(cx,cy-6,36,10,g.col+'22',g.col+'aa',1.2)
    oval(cx,cy-6,22,5,null,'#ffffff55',1)
    g.draw(cx,cy-22+sin(clock*2.5+idx)*1.6)
    type(g.name,cx,cy+15,14,white,'center',900,156)
    type(g.desc,cx,cy+33,11,dim,'center',700,156)
    const ok=db.coin>=g.price
    btn(g.price+' 币',cx,cy+54,116,()=>{
     if(db.coin<g.price)return toast('金币不足')
     db.coin-=g.price;g.buy();save();beep(1120,.12)
    },ok?yellow:dark,13,26)
   })
   type('使用战斗与宝箱获得的金币随时补给养成材料',195,626,12,dim)
  }else if(screen==='daily'){
   const day=A.today(),i=day%3
   head('每日副本')
   // Main holographic dungeon showcase panel
   UI.panel(16,104,358,282,cyan,true)
   line('#ff2ea6cc',2.8,18,176,18,296);line('#ff2ea6cc',2.8,372,176,372,296)
   UI.chamfer(100,116,190,22,6,'#0a1a2fe8','#3d8eb5',1)
   type('今日轮换  ·  每日可通关 1 次',195,127,11.5,cyan)
   type(['武器试验场','防具回收站','强化石矿脉'][i],195,163,24,gold,'center',900,300,3)
   // Holographic projection stage
   oval(195,302,94,22,'#00f5ff18','#00f5ff88',1.6)
   oval(195,300,66,14,'#ff2ea620','#ff4cc4aa',1.4)
   if(!db.lightFx)for(let j=-2;j<=2;j++)line('#00f5ff26',1,195+j*24,296,195+j*24,205+Math.abs(j)*12)
   at(195,248+sin(clock*2.5)*3,1.85,0,()=>icon([3,16,24][i],0,0,1.25))
   UI.chamfer(66,342,258,30,7,'#091426ee','#4d98bd',1.2)
   type('生存 45 秒，击败首领 '+bosses[i],195,357,13.5,white)
   // Structured 3-card rewards panel
   UI.panel(16,400,358,128,'#4d98bd',false)
   UI.chamfer(140,392,110,22,5,'#152842',cyan,1.2)
   type('通关奖励',195,403,12.5,cyan)
   const rews=[
    {label:i===0?'紫武器 ×3':i===1?'紫防具 ×3':'紫装 ×3',sub:i===2?'+85石/+15洗':'随机流派',col:tone[3],draw:(x,y)=>icon([3,16,24][i],x,y,.76)},
    {label:'钥匙 ×3',sub:'寻宝开启',col:yellow,draw:(x,y)=>keyIcon(x,y,1.3)},
    {label:'史诗核心 ×1',sub:'红升史诗',col:tone[5],draw:(x,y)=>currencyIcon(3,x,y,1.65)}
   ]
   rews.forEach((rw,idx)=>{
    const rx=82+idx*113,ry=460
    UI.chamfer(rx-44,ry-36,88,72,8,'#0d1b30',rw.col+'cc',1.4)
    oval(rx,ry+12,26,7,rw.col+'26',rw.col+'88',1)
    rw.draw(rx,ry-6)
    type(rw.label,rx,ry+46,12,rw.col,'center',900,104)
   })
   btn(a.day===day?'今日已完成':'进入副本  >>',195,576,242,L.daily,a.day===day?dark:cyan,18,50)
   type('按本机日期轮换，失败可无限重试',195,628,12.5,dim)
  }else{
   head('属性总览')
   const b=build()
   type('战力 '+b.power+'    防御 '+b.armor+'%    拾取 +'+b.reach,195,126,16,cyan)
   labels.forEach((v,i)=>{
    let x=22+i%2*180,y=169+Math.floor(i/2)*33
    left(v,x,y,14);right(b.v[i]+' / '+A.limits[i]+'%',x+159,y,13,gold)
   })
   type('装备加成 / 上限    ·    每通关三局提升一级荣誉',195,365,13,dim)
   family.forEach((v,i)=>{
    let y=404+i*42;left(v+' '+b.set[i]+'/6',18,y,14,hue[i])
    sets[i].forEach((s,j)=>type(s,136+j*95,y,12,b.set[i]>=2+j*2?cyan:dim,'center',700,90))
   })
   type('套装依次激活 2 件、4 件、6 件效果',195,652,13,dim)
  }
 }
 function inBag(x,y){return mode==='gear'&&screen==='bag'&&!focus&&!request&&!multiResult&&!chestAnim&&!popupMenu&&y>=offset+390&&y<=offset+602&&x>=12&&x<=378}
 function scrollBy(dy){scrollY=Math.max(0,Math.min(maxScroll,scrollY+dy))}
 function setVel(v){scrollVel=v}
 function draw(){
  if(screen!==lastScreen){screenDir=screen==='bag'?-1:1;screenAt=clock;lastScreen=screen}
  if(Math.abs(scrollVel)>2){scrollY=Math.max(0,Math.min(maxScroll,scrollY+scrollVel*(1/60)));scrollVel*=.88;if(scrollY<=0||scrollY>=maxScroll)scrollVel=0}
  backdrop();offset=(H-680)/2
  const su=screenAt>0?Math.min(1,(clock-screenAt)/.18):1
  c.save();c.translate(0,offset)
  if(su<1){
   const k=1-(1-su)*(1-su)*(1-su),dx=screenDir*(1-k)*38,sc=.96+.04*k
   c.save();c.translate(195+dx,340);c.scale(sc,sc);c.translate(-195,-340)
   if(screen==='bag')inventory()
   else extra()
   c.restore()
  }else{
   if(screen==='bag')inventory()
   else extra()
  }
  if(focus&&!find(focus.u))focus=null
  if(focus)detailModal()
  if(popupMenu){
   buttons=[];rect(0,-offset,390,H,'#010719de')
   const pm=popupMenu,pu=pm.at>0?Math.min(1,(clock-pm.at)/.16):1,pq=pu-1,psc=pu<1?.86+.14*(1+2.2*pq*pq*pq+1.2*pq*pq):1
   c.save();if(pu<1){c.translate(195,335);c.scale(psc,psc);c.translate(-195,-335)}
   if(pm.type==='more'){
    UI.panel(22,144,346,384,cyan,true)
    type('装备管理与方案',195,176,19,cyan)
    btn('整理背包（同款归类 · 品质降序）',195,228,286,()=>{popupMenu=null;A.organizeBag();scrollY=0},cyan,13,38)
    btn('批量分解未锁定白绿装',195,278,286,()=>{popupMenu=null;scrap(bag().list.filter(e=>e.q<=1&&A.safe(e)))},dark,13,38)
    btn('查看属性总览与套装加成',195,328,286,()=>{popupMenu=null;screen='stats'},dark,13,38)
    type('保存当前穿戴到配装方案',195,378,12,dim)
    for(let i=0;i<3;i++){
     btn('存入方案 '+(i+1),92+i*103,416,92,()=>{A.savePreset(i);popupMenu=null},yellow,12,34)
    }
    btn('关闭',195,484,140,()=>{popupMenu=null},dark,14,36)
   }else{
    UI.panel(18,142,354,394,cyan,true)
    type('筛选背包装备',195,174,19,cyan)
    left('按部位',36,206,13,dim)
    const slotLabels=['全部位',...slots]
    slotLabels.forEach((lb,idx)=>{
     const val=idx-1,col=idx%4,row=Math.floor(idx/4)
     btn(lb,72+col*82,238+row*44,74,()=>{cat=1;filter=val;scrollY=0},filter===val?cyan:dark,12,32)
    })
    left('按流派',36,326,13,dim)
    const famLabels=['全流派',...family]
    famLabels.forEach((lb,idx)=>{
     const val=idx-1,col=idx%4,row=Math.floor(idx/4)
     btn(lb,72+col*82,358+row*44,74,()=>{cat=1;famFilter=val;scrollY=0},famFilter===val?(val<0?cyan:hue[val]):dark,12,32)
    })
    btn('重置筛选',120,490,124,()=>{filter=-1;famFilter=-1;cat=0;scrollY=0},dark,13,38)
    btn('完成',270,490,124,()=>{popupMenu=null},yellow,14,38)
   }
   c.restore()
  }
  if(request){
   buttons=[];rect(0,-offset,390,H,'#010719dd')
   const r=request,total=Math.ceil(r.lines.length/7),n=r.page||0
   const ru=r.at>0?Math.min(1,(clock-r.at)/.16):1,rq=ru-1,rsc=ru<1?.86+.14*(1+2.2*rq*rq*rq+1.2*rq*rq):1
   c.save();if(ru<1){c.translate(195,338);c.scale(rsc,rsc);c.translate(-195,-338)}
   plate(10,141,370,395,'#15243b','#89afcf',1.5)
   type(r.title,195,176,20,yellow)
   r.lines.slice(n*7,n*7+7).forEach((l,i)=>type(l,195,218+i*28,14,white,'center',700,347))
   if(total>1){
    btn('上页',92,421,74,()=>r.page=(n+total-1)%total)
    type((n+1)+' / '+total,195,421,15)
    btn('下页',296,421,74,()=>r.page=(n+1)%total)
   }
   btn('取消',109,486,130,()=>request=null)
   btn('确认',279,486,130,()=>{request=null;r.yes()},yellow)
   c.restore()
  }
  if(multiResult){
   buttons=[];rect(0,-offset,390,H,'#010719e6')
   const mu=multiResult.at>0?Math.min(1,(clock-multiResult.at)/.18):1,mq=mu-1,msc=mu<1?.85+.15*(1+2.2*mq*mq*mq+1.2*mq*mq):1
   c.save();if(mu<1){c.translate(195,336);c.scale(msc,msc);c.translate(-195,-336)}
   plate(10,126,370,420,'#15243b',tone[[2,3,5][multiResult.tier]],1.6)
   type('十连寻宝结果',195,160,20,yellow)
   type('点击任意装备查看详情',195,186,12,dim)
   multiResult.items.forEach((e,idx)=>{
    const x=55+70*(idx%5),y=252+92*Math.floor(idx/5)
    card(e,x,y,56)
    tap(x,y,62,66,()=>{multiResult=null;select(e,'chest')})
   })
   const top=multiResult.items[0]
   type('最高品质 · '+tiers[top.q]+' '+titles[top.id],195,436,14,tone[top.q])
   btn('收下全部',195,496,170,()=>{multiResult=null},yellow,16,42)
   c.restore()
  }
  if(chestAnim){
   buttons=[];rect(0,-offset,390,H,'#060c1de8')
   const ca=chestAnim,res=ca.res,q=res.c.q,col=tone[q]
   if(ca.phase==='open'){
    const el=clock-ca.start
    if(el>=.9){ca.phase='reveal';ca.revealAt=clock}
    else{
     const shake=el<.52?sin(el*72)*7*(el/.52):0
     const glow=Math.min(1,el/.48),burstU=el>.52?(el-.52)/.38:0
     for(let j=0;j<12;j++)at(195,305,1,j*pi/6+clock*2,()=>poly(col+'38',0,0,70+110*glow,-7,70+110*glow,7))
     drawChest25D(195+shake,305,1.55+.25*burstU,q,glow+burstU)
     if(burstU>0){
      oval(195,305,40+150*burstU,40+150*burstU,col+Math.round((1-burstU)*110).toString(16).padStart(2,'0'),white,2)
     }
     type('正在开启 '+A.chestLabel(res.c)+' ...',195,432,16,col)
     btn('跳过动画',118,522,116,()=>{ca.phase='reveal';ca.revealAt=clock},dark,13,34)
     btn(db.skipChestAnim?'动画: 关':'动画: 开',272,522,116,()=>{db.skipChestAnim=!db.skipChestAnim;save();if(db.skipChestAnim){ca.phase='reveal';ca.revealAt=clock}},dark,13,34)
    }
   }
   if(ca.phase==='reveal'){
    const ru=Math.min(1,(clock-ca.revealAt)/.2),rq=ru-1,sc=.84+.16*(1+2.2*rq*rq*rq+1.2*rq*rq)
    c.save();c.translate(195,310);c.scale(sc,sc);c.translate(-195,-310)
    plate(22,146,346,376,'#14233a',col,2,14)
    for(let j=0;j<14;j++)at(195,284,1,j*pi/7+clock,()=>poly(col+'33',0,0,98,-6,98,6))
    type('开启 '+A.chestLabel(res.c),195,180,18,col)
    if(res.kind==='gear'){
     card(res.item,195,286,94,true)
     type(tiers[res.item.q]+' · '+titles[res.item.id],195,358,19,col)
     type(slots[slot(res.item)]+'  ·  '+family[kind(res.item)]+'套装  ·  '+A.base(res.item),195,388,13,cyan,'center',800,316)
     btn('收下装备',195,456,184,()=>{chestAnim=null},yellow,15,40)
    }else{
     const idx=res.kind==='coin'?0:res.kind==='stone'?1:2
     const names=['金币','强化石','洗练石']
     plate(145,234,100,100,grad(234,334,col+'55','#102039'),col,2.2,14)
     currencyIcon(idx,195,284,2.8)
     type(names[idx],195,362,18,white)
     type('+'+res.amt,195,394,26,idx===0?gold:idx===1?cyan:'#beafff')
     btn('收下奖励',195,456,184,()=>{chestAnim=null},yellow,15,40)
    }
    c.restore()
    btn(db.skipChestAnim?'开箱动画: 关':'开箱动画: 开',195,556,156,()=>{db.skipChestAnim=!db.skipChestAnim;save()},dark,12,30)
   }
  }
  if(burst&&clock-burst.start<1.2){
   buttons=[]
   const u=(clock-burst.start)/1.2,e=burst.e
   rect(0,-offset,390,H,'#080d20de')
   for(let j=0;j<16;j++)at(195,315,1,j*pi/8+u,()=>poly(tone[e.q]+'42',0,0,110+90*u,-9,110+90*u,9))
   for(let j=0;j<=e.q;j++)arc(195,315,65+j*9+u*24,j+u*4,j+u*4+2,tone[e.q],2)
   card(e,195,315,101,true);type(tiers[e.q]+' · '+titles[e.id],195,466,21,tone[e.q])
  }
  c.restore();for(const b of buttons)b.y+=offset
 }
 return {draw,open,back,icon,outfit,inBag,scrollBy,setVel}
}
