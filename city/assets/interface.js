'use strict'
// All interface coordinates are in the same 390-unit viewport as gameplay.
// Keep painted controls and their hit regions together.
const UI=(()=>{
 const night='#090f1b',edge='#506789',paper='#f7fcff',muted='#b2c6df'
 const amber='#ffca38',aqua='#69ffe4',red='#ff7053'
 const covers=[]
 let logoImg=null
 function art(i){
  if(typeof Image==='undefined')return null
  if(!covers[i]){
   const pic=new Image()
   pic.src=['cover.png','harbor.png','station.png'][i]
   covers[i]=pic
  }
  return covers[i]
 }
 function titleArt(){
  if(typeof Image==='undefined')return null
  if(!logoImg){logoImg=new Image();logoImg.src='logo.png'}
  return logoImg
 }
 // Keep the previous illustration visible while the next local image decodes.
 let lastArt=null,press=null,talTab=0
 function touch(x,y){
  if(mode==='play'&&demo<0)return
  press={x,y,when:clock,mode,demo}
 }
 function feedback(){
  if(!press||mode!==press.mode||demo!==press.demo)return
  const u=(clock-press.when)/.23
  if(u<0||u>=1)return
  c.save()
  c.globalAlpha=.66*(1-u)
  dot(press.x,press.y,6+20*u,null,'#fffce6',2-u)
  for(let j=0;j<4;j++){
   const a=j*pi/2+.4,r=10+24*u
   glint(press.x+cos(a)*r,press.y+sin(a)*r,4.7*(1-u))
  }
  c.restore()
 }
 function type(s,x,y,n=15,col=paper,align='center',weight=800,limit=380,outline=0){
  c.font=weight+' '+n+'px "PingFang SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif'
  c.textAlign=align;c.textBaseline='middle'
  if(outline){c.lineWidth=outline;c.strokeStyle=night;c.strokeText(String(s),x,y,limit)}
  c.fillStyle=col;c.fillText(String(s),x,y,limit)
 }
 function left(s,x,y,n=15,col=paper,limit=340,weight=800){type(s,x,y,n,col,'left',weight,limit)}
 function right(s,x,y,n=15,col=paper,limit=340,weight=800){type(s,x,y,n,col,'right',weight,limit)}
 function tap(x,y,w,h,fn){buttons.push({x,y,w,h,fn})}
 function shape(x,y,w,h,k=9){
  const d=Math.min(w*.21,h*.29,k),i=Math.min(4,d)
  c.beginPath();c.moveTo(x+d,y);c.lineTo(x+w-i,y);c.lineTo(x+w,y+i)
  c.lineTo(x+w,y+h-d);c.lineTo(x+w-d,y+h);c.lineTo(x+i,y+h)
  c.lineTo(x,y+h-i);c.lineTo(x,y+d);c.closePath()
 }
 function plate(x,y,w,h,bg,border,thickness=1,k=9){
  shape(x,y,w,h,k);paint(bg,border,thickness)
 }
 function slash(x,y,n,col,dx=6,h=10){
  for(let i=0;i<n;i++){
   let z=x+i*dx
   poly(col,z,y+h,z+h*.48,y,z+dx*.58+h*.48,y,z+dx*.58,y+h)
  }
 }
 function glint(x,y,r,col=paper){
  const b=r*.22
  poly(col,x-r,y,x-b,y-b,x,y-r*1.24,x+b,y-b,x+r,y,x+b,y+b,x,y+r*1.24,x-b,y+b)
 }
 function arrow(x,y,dir,col,r=6,w=3){
  line(col,w,x-dir*r*.52,y-r,x+dir*r*.45,y,x-dir*r*.52,y+r)
 }
 function arrowPair(x,y,dir,col,s=1){
  arrow(x-4*dir*s,y,dir,col,6*s,3*s);arrow(x+3*dir*s,y,dir,col,6*s,3*s)
 }
 function num(n){return String(n).padStart(2,'0')}
 function duration(sec){return num(Math.floor(sec/60))+':'+num(Math.floor(sec%60))}
 function coin(x,y,r=11){
  at(x,y,r/12,0,()=>{
   dot(0,1,12,'#a94913',night,2.5);dot(0,-1,11.4,grad(-12,10,'#fff9a1','#ffc12a','#f08312'),'#ffdf5e',1.3)
   dot(0,-1,8,'#e98d16','#ffed83',1.4)
   poly('#fff9ad',-5,-1,0,-8,5,-1,0,6)
   poly('#ffbd1b',0,-8,5,-1,0,6)
   glint(-6,-8,3.5)
  })
 }
 function wallet(){
  plate(17,21,116,36,'#0d172bf2','#071320',2)
  plate(19,23,112,32,grad(23,55,'#30405a','#121f34'),'#70829d',.85)
  coin(35,39,14)
  type(db.coin,85,40,18,'#ffde6b','center',900,76)
 }
 function speaker(x,y,on){
  at(x,y,1,0,()=>{
   poly('#526784',-11,-4,-6,-4,2,-11,2,13,-6,6,-11,6)
   poly(paper,-13,-6,-7,-6,1,-13,1,11,-7,4,-13,4)
   line(night,1.6,-13,-6,-7,-6,1,-13,1,11,-7,4,-13,4,-13,-6)
   if(on){
    arc(-1,0,9,-.79,.79,aqua,2.6)
    arc(-1,0,14,-.8,.8,aqua,2.3)
   }else{
    line(red,2.8,6,-4,14,4);line(red,2.8,6,4,14,-4)
   }
  })
 }
 function navEmblem(k,x,y,s=1){
  at(x,y,s,0,()=>{
   oval(0,18,18,5,'#0000004a')
   if(k===0){
    // 2.5D Isometric Armory Case
    poly('#f09d18',-20,-5,2,5,2,17,-20,7);line(night,2,-20,-5,2,5,2,17,-20,7,-20,-5)
    poly('#9c520d',2,5,20,-5,20,7,2,17);line(night,2,2,5,20,-5,20,7,2,17,2,5)
    poly('#ffe680',-21,-6,0,-16,21,-6,2,4);line(night,2,-21,-6,0,-16,21,-6,2,4,-21,-6)
    poly('#ffffff48',-15,-7,0,-14,13,-7,1,-1)
    line('#c4d8ef',3,-6,-14,-6,-20,6,-20,6,-14)
    poly('#345070',-14,-2,-9,0,-9,12,-14,10);poly('#e0f1fa',-14,1,-9,3,-9,7,-14,5)
    poly('#fff6b7',-4,2,1,4,1,10,-4,8)
   }else if(k===1){
    // 2.5D Extruded Talent Prism Network
    const nodes=[[0,-15],[-14,1],[14,1],[0,15]]
    at(2,3,1,0,()=>line('#0a2438',6.5,0,-14,-14,1,0,15,14,1,0,-14,0,15))
    line(night,6.5,0,-14,-14,1,0,15,14,1,0,-14,0,15)
    line('#85edff',3.4,0,-14,-14,1,0,15,14,1,0,-14,0,15)
    for(let [a,b] of nodes){
     const r=b===-15?8.5:6.5
     dot(a+1.5,b+2.5,r,'#094c52',night,2)
     dot(a,b,r,grad(b-r,b+r,'#e2fff9','#00c6a2'),night,2.2)
     dot(a-1.5,b-2,r*.35,paper)
    }
    glint(1,-15,6,'#ffffff')
   }else{
    // 2.5D Thick Hardcover Tactical Manual
    poly('#243866',-15,-14,15,-19,20,-13,20,17,-10,22,-15,16);line(night,2,-15,-14,15,-19,20,-13,20,17,-10,22,-15,16,-15,-14)
    poly('#ebffff',-11,16,18,11,18,16,-11,21);line(night,1.4,-11,16,18,11,18,16,-11,21,-11,16)
    poly(grad(-19,14,'#aadaff','#3b76d4'),-16,-15,14,-20,14,12,-16,17);line(night,2,-16,-15,14,-20,14,12,-16,17,-16,-15)
    poly('#203b70',-16,-15,-10,-16,-10,16,-16,17)
    poly('#ffed89',-4,-8,9,-10,9,-1,2,-4,-4,0)
    poly('#ff674a',2,14,9,13,9,24,5.5,21,2,25)
   }
  })
 }
 function button(label,x,y,w,h,fn,color=night,n=16){
  const warm=color===amber,cool=color===aqua,lit=warm||cool
  const big=h>=48,a=x-w/2,b=y-h/2,d=big?4:2.5,cut=Math.min(8,h*.28)
  const bg=warm?['#fff29e','#ffbe24','#f07a0e']:cool?['#c4fff8','#4ae8d8','#15a2ad']:['#253a5a','#16253e','#0e192c']
  const border=warm?'#ffec92':cool?'#a6fff7':'#498bb3'
  const textCol=lit?night:paper
  chamfer(a-1,b+2,w+2,h+d,cut,'#040914','#040914',1.6)
  chamfer(a,b+d,w,h,cut,warm?'#a84a0b':cool?'#08686d':'#091121',night,1.4)
  chamfer(a,b,w,h,cut,grad(b,b+h,...bg),border,big?1.8:1.2)
  line(lit?'#ffffff66':'#7de8ff55',1.2,a+cut+2,b+2,a+w-cut-2,b+2)
  if(!lit){
   line('#ff3ea5cc',1.6,a+w-cut-4,b+h-1.5,a+w-cut+1,b+h-1.5,a+w-1.5,b+h-cut+1)
   line('#00f5ffcc',1.6,a+1.5,b+cut-1,a+cut-1,b+1.5,a+cut+5,b+1.5)
  }
  const attack=label==='主线出击'||label==='开始挑战'
  const alt=label==='特别行动'
  if(attack){
   const tx=w>225?49:43
   arrowPair(x+tx+15,y,1,night,1.12)
   type(label,x-11,y+.7,n,textCol,'center',900,w-46)
  }else if(alt){
   at(x-48,y,1,-.15,()=>{
    poly(night,0,-15,-11,2,-3,2,-6,15,11,-4,3,-4,8,-15)
   })
   type(label,x+10,y+.7,n,textCol,'center',900,w-49)
  }else if(label==='返回'){
   arrow(x-21,y,-1,textCol,5,2.4);type(label,x+7,y+.2,n,textCol,'center',800,w-27)
  }else type(label,x,y+.5,n,textCol,'center',lit?900:700,w-15)
  tap(x,y,w,Math.max(41,h),fn)
 }
 function backdrop(){
  rect(0,0,W,H,grad(0,H,'#0f1b36','#0a1226','#070e1f','#050914'))
  // Ambient cyberpunk neon glows (cyan top-left, magenta bottom-right)
  rect(0,0,W,220,grad(0,220,'#00f5ff14','#00f5ff00'))
  rect(0,H-240,W,240,grad(H-240,H,'#ff2ea600','#ff2ea616'))
  // Cyber grid & perspective lines
  for(let j=0;j<16;j++){
   line('#00f5ff0a',.8,0,48+j*54,390,48+j*54)
   if(j<9)line('#60b8ff08',.8,j*48+24,0,j*48+24,H)
  }
  // Subtle left/right neon circuit rail traces
  line('#00f5ff2e',1.2,7,54,7,170,13,182,13,260)
  line('#ff2ea62e',1.2,383,120,383,240,377,252,377,360)
  line('#00f5ff26',1.2,7,H-220,7,H-110,14,H-98,14,H-42)
  line('#ff2ea626',1.2,383,H-180,383,H-80,376,H-68,376,H-36)
  for(let y of [54,260,H-42])dot(y===54?7:13,y,2,'#00f5ff66')
  for(let y of [120,360,H-36])dot(y===120?383:377,y,2,'#ff2ea666')
  slash(17,H-28,5,'#00f5ff30',6,12)
  slash(330,H-28,5,'#ff2ea630',6,12)
 }
 function panel(x,y,w,h,accent,selected=false){
  const col=accent||'#4996bd',cut=Math.min(10,h*.22)
  chamfer(x,y+3,w,h,cut,'#040814','#040814',1.6)
  chamfer(x,y,w,h,cut,grad(y,y+h,selected?'#1d3454':'#13233d','#0a1426'),selected?col:'#39698c',selected?2:1.25)
  if(selected)chamfer(x+2,y+2,w-4,h-4,Math.max(3,cut-2),col+'14',null,1)
  line('#7de8ff40',1.1,x+cut+4,y+2,x+w-cut-4,y+2)
  // Dual-tone cyber corner brackets
  line(col,2.2,x+2,y+cut+8,x+2,y+cut,x+cut,y+2,x+cut+12,y+2)
  line('#ff3ea5aa',2,x+w-cut-10,y+h-2,x+w-cut,y+h-2,x+w-2,y+h-cut,x+w-2,y+h-cut-8)
  if(accent)slash(x+w-32,y+h-9,3,col+'70',5,6)
 }
 function title(label,y,small,k=-1){
  const tw=label.length*28
  if(k>=0)navEmblem(k,195-tw/2-28,y,.85)
  // Neon cyan & magenta cyber double-slashes flanking title
  const lx=195-tw/2-(k>=0?62:26),rx=195+tw/2+18
  line('#00f5ff',3,lx-8,y+12,lx,y-12);line('#ff2ea6',3,lx-17,y+12,lx-9,y-12)
  line('#ff2ea6',3,rx,y+12,rx+8,y-12);line('#00f5ff',3,rx+9,y+12,rx+17,y-12)
  type(label,195+(k>=0?14:0),y,28,paper,'center',900,260,4)
  type('B L O C K   Z E R O',195+(k>=0?14:0),y+22,9.5,'#57d8ff','center',800,150)
  if(small){
   type(small,195,y+36,12,amber,'center',700,220)
  }
 }
 function tile(k,x,y,col,maxed=false,s=1){
  at(x,y,s,0,()=>{
   plate(-31,-30,62,63,night,night,2,10)
   plate(-29,-29,58,58,grad(-29,29,'#456080','#172941','#111a2c'),col,1.6,8)
   plate(-26,-26,52,52,col+'19','#f3feff1a',1,6)
   poly('#ffffff14',-25,-18,-19,-25,23,-25,-25,17)
   line(col,2,14,26,21,26,27,20)
   if(maxed){
    VFX.ultimate.badge(k,0,0,1.1)
    glint(21,-20,4+1.4*sin(clock*4),'#fff9bc')
   }else icon(k,0,0,1.05)
  })
 }
 function logo(){
  const img=titleArt()
  if(img&&img.width&&img.height&&img.complete!==false){
   const s=Math.min(1,H/760),w=356*s,h=w*img.height/img.width
   const y=H*.176+sin(clock*2.2)*2.4
   c.drawImage(img,195-w/2,y-h/2,w,h)
   glint(195+w*.34,y-h*.36,7+sin(clock*3.4)*2,'#fffed3')
   glint(195-w*.36,y-h*.22,5+cos(clock*2.8)*1.5,'#8ef6ff')
   return
  }
  at(195,H*.173,Math.min(1,H/776),-.071,()=>{
   c.transform(1,0,-.16,1,0,0)
   poly(night,-151,26,149,23,123,42,-119,42)
   for(let side of [-1,1]){
    for(let j=0;j<3;j++){
     let y=13+j*8,w=166-j*8
     poly(night,side*115,y,side*w,y-4,side*(w-11),y+4,side*105,y+7)
    }
   }
   for(let j=0;j<4;j++){
    const x=(j-1.5)*71
    const letter='零点街区'[j]
    type(letter,x,9,74,'#ad351a','center',900,78,13)
    type(letter,x,4,74,'#fc5b19','center',900,78,12)
   }
   for(let j=0;j<4;j++){
    const x=(j-1.5)*71,letter='零点街区'[j]
    for(let n=0;n<2;n++){
     const col=j<2?grad(-30,34,'#ffffff','#fffeda','#b2c8e6'):grad(-31,31,'#fffca3','#ffd626','#ff8b0a')
     type(letter,x,2-n*5,74,n?col:'#d8520c','center',900,78,n?0:5)
    }
   }
   plate(-110,35,220,24,night,null,1,7)
   slash(-97,41,4,amber,6,11);slash(71,41,4,amber,6,11)
   type('B L O C K   Z E R O',0,47,13,paper,'center',900,133)
   glint(125,-34,10+sin(clock*3)*2,'#fffed3')
   glint(-125,-31,5)
  })
 }
 function coverArt(){
  const current=art(stage%3)
  if(current&&current.width&&current.height&&current.complete!==false)lastArt=current
  const img=lastArt
  if(!img){skyline();return}
  const h=Math.min(680,Math.max(W*img.height/img.width,H*.714)),w=h*img.width/img.height
  const y=Math.min(H*.285-h*.4,H*.612-h*.82)
  const bg=['#f95b40','#321662','#112d58'][stage%3]
  rect(0,0,W,H,night)
  rect(0,0,W,Math.max(1,y+1),bg)
  c.drawImage(img,(W-w)/2,y,w,h)
  if(y>0)rect(0,y-1,W,42,grad(y-1,y+41,bg,bg+'00'))
  rect(0,0,W,95,grad(0,95,'#12092864','#12092800'))
  for(let j=0;j<27;j++){
   const v=(j*.37+clock*(.04+.017*(j%4)))%1
   const x=(j*79+v*47)%397-4,yy=H*(.665-v*.51)
   if(x>72&&x<310&&yy<H*.53)continue
   c.globalAlpha=Math.max(0,.85*sin(v*pi))
   if(stage===2||j%5===1)glint(x,yy,1.1+j%3)
   else line(stage===0?'#ffdd76':'#ec95ff',1.5+(j%3)*.55,x,yy,x+2+j%4,yy-3)
  }
  c.globalAlpha=1
 }
 function chamfer(x,y,w,h,k,col,stroke,lw=1.6){
  c.beginPath()
  c.moveTo(x+k,y);c.lineTo(x+w-k,y);c.lineTo(x+w,y+k);c.lineTo(x+w,y+h-k)
  c.lineTo(x+w-k,y+h);c.lineTo(x+k,y+h);c.lineTo(x,y+h-k);c.lineTo(x,y+k)
  c.closePath();paint(col,stroke,lw)
 }
 function mechaCta(label,x,y,w,h,fn,kind,n=21){
  const a=x-w/2,b=y-h/2,cut=10,warm=kind==='gold',cool=kind==='cyan'
  const baseCol=warm?'#9e4209':cool?'#086369':'#0e182b'
  const topGrad=warm?grad(b,b+h,'#fff3a3','#ffbf26','#f0780c'):cool?grad(b,b+h,'#d0fff8','#4be8d8','#15a5b0'):grad(b,b+h,'#344866','#1b2a42')
  const rim=warm?'#ffe98a':cool?'#9efff6':'#526a8a'
  // 3D dark extrusion + metallic body
  chamfer(a-1,b+4,w+2,h+2,cut,'#050b16','#050b16',2)
  chamfer(a,b+4,w,h,cut,baseCol,night,1.8)
  chamfer(a,b,w,h,cut,topGrad,rim,1.8)
  // Inner beveled frame + diagonal sheen
  chamfer(a+4,b+4,w-8,h-8,cut-3,null,warm?'#ffffff66':cool?'#ffffff55':'#7089ab44',1.2)
  poly('#ffffff2c',a+cut+4,b+2,a+w-cut-4,b+2,a+w-cut-16,b+h*.44,a+cut-2,b+h*.44)
  if(warm||cool)slash(a+w-28,b+h-13,3,warm?'#a8460866':'#075e6366',4,9)
  if(warm){
   type(label,x-12,y+1,n,night,'center',900,w-44)
   arrowPair(x+w/2-28,y+1,1,night,.95)
   glint(a+16,b+8,5.5+sin(clock*4)*1.2,'#ffffff')
  }else if(cool){
   at(x-w/2+26,y+1,.88,0,()=>poly(night,3,-11,-8,2,-1,2,-4,12,8,-2,1,-2,6,-11))
   type(label,x+11,y+1,n,night,'center',900,w-46)
   glint(a+w-16,b+8,5+cos(clock*3.6)*1.2,'#e8ffff')
  }else{
   type(label,x,y+1,n,paper,'center',900,w-24)
  }
  tap(x,y,w,h,fn)
 }
 function homeScreen(){
  coverArt()
  const base=H*.68,locked=stage<3&&stage>db.open
  rect(0,H*.529,W,H*.167,grad(H*.529,H*.691,'#0a132200','#0c142342','#0b1427'))
  rect(0,H*.69,W,H*.31+1,grad(H*.69,H,'#0b1427','#132238','#091324'))
  for(let j=0;j<8;j++)line('#85caff09',1,0,base+j*22,390,base+j*22-41)
  logo();wallet()
  button('',336,39,72,36,()=>{db.sound=!db.sound;save()})
  speaker(336,39,db.sound)
  const accent=stage>=3?Routes.data()[2]:[amber,'#f79cff','#78ffde'][stage]
  // Chamfered wing left/right stage switchers
  for(let side of [-1,1]){
   const x=195+147*side,w=46,h=42,a=x-w/2,b=base-h/2
   chamfer(a-1,b+3,w+2,h,8,'#060d1a','#060d1a',1.6)
   chamfer(a,b,w,h,8,grad(b,b+h,'#2e4564','#142338'),'#73b6d4',1.6)
   line('#c4f4ff88',1.4,a+9,b+2,a+w-9,b+2)
   arrow(x,base,side,paper,8.5,3.8)
   tap(x,base,w,h,()=>stage=(stage+stages.length+side)%stages.length)
  }
  // Chamfered cyber-steel stage selector plate
  chamfer(80,base-30,230,64,12,'#050b16','#050b16',2)
  chamfer(80,base-33,230,64,12,grad(base-33,base+31,'#243854ee','#0e1b2ef2'),'#6ba7c7',1.8)
  chamfer(85,base-28,220,54,9,null,'#ffffff1c',1)
  line(aqua,2.2,108,base+30,282,base+30)
  for(let sx of [90,300])dot(sx,base-22,2,'#89d8ff')
  plate(114,base-22,38,25,accent,night,1.4,6);type(num(stage+1),133,base-9,17,night)
  type(stages[stage],210,base-9,22,paper,'center',900,108)
  const count=db.routes&&db.routes[stage]
  const state=stage>=3?(count?'✓ ':'')+Routes.data()[1]:db.clear[stage]?'已通关  × '+db.clear[stage]:locked?'通过上一关解锁':'生存 120 秒后迎战首领'
  type(state,195,base+15,13,locked?'#ffc580':muted,'center',600,206)
  tap(195,base,224,64,()=>mode='map')
  // Top chamfered map badge ribbon
  chamfer(114,base-64,162,25,7,grad(base-64,base-39,'#1f3552','#0d1a2c'),aqua,1.4)
  type('街区地图  ·  '+num(stage+1)+' / 09',195,base-51,12.5,'#c8fff7')
  tap(195,base-51,162,28,()=>mode='map')
  for(let j=0;j<stages.length;j++){
   const w=j===stage?22:7
   bar(195+(j-4)*19-w/2,base+41,w,4.5,2,j===stage?accent:'#485d7d')
  }
  const play=H*.804
  mechaCta(locked?'尚未解锁':stage>=3?'开始挑战':'主线出击',110,play,184,55,()=>locked?toast('请先通关上一街区'):start(),locked?'dark':'gold',21)
  mechaCta('特别行动',296,play,156,55,Ops.open,'cyan',19)
  // Full-width cyber mecha bottom nav dock
  const nav=H*.925,top=nav-35
  poly(grad(top,H,'#1d304a','#0c1628'),0,top+10,24,top-4,366,top-4,390,top+10,390,H,0,H)
  line('#6180a3',1.6,0,top+10,24,top-4,366,top-4,390,top+10)
  line(aqua,2.2,42,top-4,348,top-4)
  poly('#9ef8ff44',0,top+10,24,top-4,44,top-4,20,top+10)
  poly('#9ef8ff44',390,top+10,366,top-4,346,top-4,370,top+10)
  for(let x of [135,255])line('#4a628288',1.2,x,nav-22,x,nav+20)
  ;['装备库','天赋树','作战手册'].forEach((label,i)=>{
   const x=75+i*120
   navEmblem(i,x,nav-12,.82)
   type(label,x,nav+19,14,paper,'center',800)
   tap(x,nav,114,67,()=>i===0?Forge.open():mode=i===1?'tal':'guide')
  })
  if(db.arm.list.some(e=>e.fresh)||Arm.bagChests().length)dot(96,nav-24,5.5,red,paper,1.4)
 }
 function rankBar(x,y,w,v,count,col){
  const sw=(w-3*(count-1))/count
  for(let i=0;i<count;i++)bar(x+i*(sw+3),y,sw,5,1,i<v?col:'#081220')
 }
 function garage(){
  const guide=mode==='guide',s=stats()
  backdrop();wallet();button('返回',324,41,94,36,()=>mode='home')
  if(!guide)button('重置天赋',204,41,94,32,resetTalents,night,13)
  const label=guide?'作战手册':'天赋树'
  const y=guide?H*.144:H*.132
  title(label,y,null,guide?2:1)
  if(guide)manual()
  else{
   const qy=H*.19
   plate(18,qy-15,354,30,'#111f33','#45607b',1)
   ;[['生命',s.hp],['攻击',Math.round(s.atk*100)+'%'],['暴击',Math.round((12+s.v[2])*10)/10+'%'],['移速',s.speed]].forEach(([k,n],i)=>{
    const x=62+88*i
    if(i)rect(x-44,qy-8,1,16,'#536984')
    type(k,x-18,qy+.5,11,muted);type(n,x+16,qy,13,[aqua,amber,'#ff9bd2','#99d4ff'][i])
   })
   const ty=H*.246,branches=[['生存核心',aqua],['火力专精',amber],['战术机动','#ff4cc4']]
   branches.forEach(([bn,bc],b)=>{
    const bx=76+b*119,pts=db.tal.slice(b*3,b*3+3).reduce((a,v)=>a+v,0)
    button(bn+' '+pts+'/15',bx,ty,110,28,()=>{talTab=b},talTab===b?bc:night,12)
   })
   const bc=branches[talTab][1]
   for(let row=0;row<3;row++){
    const i=talTab*3+row,meta=TALENTS[i]
    let py=H*(.342+row*.195),n=db.tal[i],cost=24+n*14,locked=row>0&&db.tal[i-1]<2
    const accent=locked?'#71869f':bc
    panel(17,py-47,356,96,accent,!locked)
    tile(meta.icon,56,py,accent,false,.84)
    const x=92
    {
     left(meta.name,x,py-21,16,locked?muted:paper,84)
     left('Lv.'+n,x+80,py-20,13,accent)
     left(meta.desc,x,py+2,12,locked?muted:aqua,116,700)
     rankBar(x,py+22,86,n,5,bc)
     button(locked?'上项需 2 级':n===5?'已满级':'学习  '+cost+' 币',282,py,145,42,()=>{if(!locked)train(i,cost);else toast('先将本系上一项天赋升至 2 级')},locked||n===5?night:bc,14)
     if(row<2){
      const cy=py+H*.0975,active=n>=2,cc=active?bc:'#365170'
      line(cc,2.2,195,py+49,195,py+H*.195-47)
      for(let s of [-1,1])line(cc+'aa',1.3,195+s*18,py+49,195+s*18,cy-4,195+s*10,cy+4,195+s*10,py+H*.195-47)
      at(195,cy,1,pi/2,()=>arrowPair(0,0,1,active?bc:muted,.72))
     }
    }
   }
   type('三大分支独立解锁，每项满级 5 级，重置 100% 返还金币',195,H*.856,12,muted)
  }
  button('返回街区',195,H*.938,218,41,()=>mode='home',guide?night:amber,17)
 }
 function manual(){
  let y=H*.214,d=H*.046
  panel(17,y-18,356,4*d+34,null)
  const info=['拖动走位，自动攻击最近的感染者','拾取绿晶升级，红十字恢复生命','手雷清除附近弹幕，冷却 9 秒','每 40 秒出现精英，击败首领即可通关','击败精英或首领后，结算时领取装备']
  info.forEach((s,j)=>{
   plate(32,y+j*d-10,26,20,'#ffcb3b21',null,1,4)
   type(num(j+1),45,y+j*d,12,amber)
   left(s,71,y+j*d,14,paper,287,600)
  })
  y=H*.472
  left('武器进化',19,y,19,amber)
  right('武器 4 级并持有配件，下次升级可选',370,y+1,13,muted,240,600)
  for(let i=0;i<4;i++){
   const yy=H*(.53+i*.071),col=VFX.ultimate.colors[i]
   plate(17,yy-H*.03,356,H*.06,'#1d2c44','#3f5471',1)
   icon(i,40,yy,.65);left(names[i],59,yy,14)
   type('+',115,yy,15,muted);icon(i+4,143,yy,.64)
   left(names[i+4],162,yy,14)
   arrowPair(231,yy,1,col,.74)
   VFX.ultimate.badge(i,270,yy,.7);left(evo[i],296,yy,15,col,68)
  }
  button('技能试放',110,H*.834,184,46,()=>rehearse(0,false),amber,18)
  button('敌招演示',296,H*.834,156,46,()=>Ops.enemyDemo(0),aqua,18)
 }
 // Combat layer. Keep the middle of the viewport free for warning shapes.
 function skull(x,y,col=paper){
  at(x,y,1,0,()=>{
   dot(0,-2,8.6,col);bar(-5,2,10,7,1.7,col)
   poly(night,-6,-3,-1,-1,-1,2,-6,1)
   poly(night,6,-3,1,-1,1,2,6,1)
   for(let i of [-2,2])rect(i-.55,5,1.1,4,night)
  })
 }
 // The helmet, instrument faces and enamel keys share a heavy ink edge.
 const edgeInk='#131421',cream='#fff4cc',yellow='#ffcf39'
 function key(x,y,w,h,r,top,base,lip){
  bar(x,y+3,w,h,r,lip,edgeInk,3)
  bar(x,y,w,h,r,grad(y,y+h,top,base),edgeInk,2.5)
  line('#ffffff98',1.7,x+r,y+2.6,x+w-r,y+2.6)
 }
 function helmet(x,y,low){
  at(x,y,1,-.1,()=>{
   poly(edgeInk,-13,9,-29,5,-26,14,-30,18,-9,21)
   poly('#ed4429',-13,11,-26,8,-23,14,-26,16,-8,19)
   bar(-20,-21,41,37,15,grad(-21,16,'#fff080','#ffbe20','#ed691a'),edgeInk,2.7)
   line('#fffadb',2.3,-15,-11,-12,-15,-6,-17)
   poly('#df6819',5,-20,10,-19,12,-12,7,-12)
   bar(-14,-11,36,23,9,'#485162',edgeInk,2.3)
   bar(-11,-9,31,17,6,edgeInk)
   const col=low?'#ff6648':aqua
   poly(col,-7,-5,2,-2,2,3,-7,0)
   poly(col,16,-5,7,-2,7,3,16,0)
   bar(-23,-6,8,13,3,'#768497',edgeInk,2)
   rect(-21,-2,3,5,yellow)
  })
 }
 function gauge(x,y,w,h,f,top,bottom,parts=0){
  const len=Math.min(1,Math.max(0,f))*(w-4)
  bar(x,y+1,w,h,4,'#ffffff42')
  bar(x,y,w,h,4,edgeInk)
  bar(x+2,y+2,w-4,h-4,2,'#343645')
  if(len>.1){
   bar(x+2,y+2,len,h-4,2,grad(y+2,y+h-2,top,bottom))
   if(len>4)rect(x+3,y+2,len-2,1.25,'#ffffff90')
  }
  for(let i=1;i<parts;i++)rect(x+2+(w-4)*i/parts,y+2,1.4,h-4,'#13142194')
 }
 function combatBar(){
  const hp=p.hp/p.max,low=hp<.3,rate=p.xp/p.need
  // Recessed vitals and a loose scarf that sits over the frame.
  bar(19,20,129,44,11,'#151724ef',edgeInk,2.5)
  gauge(49,23,96,19,hp,low?'#ff9773':'#a6f45c',low?'#ee3a34':'#45bf51')
  const hitAge=t-p.hitAt,gainAge=t-p.xpAt,upAge=t-p.upAt
  if(hitAge<.55&&!db.lightFx&&p.beforeHit>p.hp){
   const end=92*(p.beforeHit-p.hp)/p.max*Math.min(1,(.55-hitAge)/.35)
   rect(51+92*hp,26,end,13,'#ffd276')
  }
  type(Math.ceil(p.hp)+' / '+p.max,97,33,12,white,'center',900,87,2.6)
  gauge(52,46,90,12,rate,'#94f6ff','#209cfc',6)
  if(gainAge<.35&&!db.lightFx&&rate>0){
   const v=gainAge/.35
   glint(54+86*Math.min(rate,1),51-4*v,5*(1-v),'#e4ffff')
  }
  const recoil=hitAge<.25&&!db.lightFx?2*(1-hitAge*4)*sin(hitAge*42):0
  helmet(35+recoil,37,low)
  const bounce=upAge<.34&&!db.lightFx?sin(pi*upAge/.34):0
  at(35,59,1+.15*bounce,-.065,()=>{
   bar(-23,-8,46,16,4,yellow,edgeInk,2.2)
   type('Lv.'+p.lv,0,.5,12,edgeInk,'center',900,41)
  })
  // Timer digits have fixed positions so the dial never shifts at 00:59.
  const time=op?Ops.timeText():duration(t),urgent=op&&op.id!==3&&time.startsWith('00:0')
  const dial=urgent?'#ff8857':white
  if(time.length===5){
   for(let j=0;j<5;j++){
    const x=197+[-34,-17,0,17,34][j]
    if(j===2){
     for(let k of [-1,1])dot(x,41+k*5,2.6,dial,edgeInk,2)
    }else{
     type(time[j],x,43,28,edgeInk,'center',900,18,4)
     type(time[j],x,41,28,dial,'center',900,18,3.6)
    }
   }
  }else type(time,197,41,24,dial,'center',900,94,4)
  bar(252,27,68,28,12,'#161723ed',edgeInk,2)
  skull(265,41,cream);type(kills,296,42,16,white,'center',900,40)
  if(p.lootCoins>0){
   bar(252,58,68,20,9,'#161723dd',edgeInk,1.5)
   coin(265,68,6.5);type(p.lootCoins,296,68,12,amber,'center',900,40)
  }
  key(332,20,40,38,9,'#fff285','#ffb318','#b46019')
  for(let i of [-1,1])bar(349+i*5.4,30,6,17,1.6,edgeInk)
  tap(351,41,52,52,pauseGame)
 }
 function emblem(id,x,y,col){
  at(x,y,1,0,()=>{
   if(id==='danger')skull(0,0,col)
   else if(id==='flag'){
    line(col,2.5,-5,8,-5,-8);poly(col,-4,-8,8,-6,5,-2,8,1,-4,0)
   }else if(id==='gem'){
    poly(col,0,-10,8,0,0,10,-8,0);poly(white,0,-8,0,2,-5,0)
   }else if(id==='ship'){
    poly(col,0,-10,9,7,0,4,-9,7);dot(0,0,2,night)
   }else if(id==='shield'){
    poly(col,-8,-7,0,-9,8,-7,7,3,0,10,-7,3);line(ink,2,-4,-1,0,3,4,-3)
   }else if(id==='star'){
    dot(-2,2,5,col);line(col,2,-5,-3,1,-9,0,-5,7,-9,4,-2,8,-3,4,2)
   }else if(id==='help'){
    rect(-8,-3,16,6,col);rect(-3,-8,6,16,col)
   }else{
    dot(0,0,6,null,col,2);dot(0,0,2,col)
    for(let i=0;i<4;i++)at(0,0,1,i*pi/2,()=>line(col,2,0,-5,0,-9))
   }
  })
 }
 function objective(id,title,detail,count,amount,col,parts=0){
  const danger=id==='danger'
  const x=title?35:55,w=390-2*x
  bar(x,77,w,34,8,'#10131fec',edgeInk,1.8)
  if(danger)rect(x+24,78,w-36,22,'#f335351c')
  at(x+10,92,1,-.1,()=>bar(-14,-14,28,28,6,'#222638',col,2))
  emblem(id,x+10,92,col)
  const a=x+31,b=x+w-10
  if(title)left(title,a,89,13,col,69)
  if(count)right(count,b,89,13,cream,47)
  const l=a+(title?69:0),r=b-(count?49:0)
  type(detail,(l+r)/2,89,13,paper,'center',700,r-l)
  gauge(a-1,99,b-a+2,9,amount,col,danger?'#e12d2e':col,parts)
 }
 function timeline(){
  if(boss){
   const f=boss.hp/boss.max
   objective('danger',bosses[stage],['钢轨冲击','三重毒爆','交叉熔束'][stage],Math.ceil(100*f)+'%',f,'#ff7860',10)
  }else{
   if(p.daily)return objective('flag','每日副本','首领倒计时',Math.ceil(45-t)+' 秒',t/45,yellow,3)
   const next=t<40?40:t<80?80:120
   const left=Math.max(0,Math.ceil(next-t))
   objective('flag',stages[stage],next===120?'首领来袭':'精英突袭',left+' 秒',t/120,next===120&&left<=5?'#ff8056':yellow,3)
  }
 }
 function streak(){
  if(chain>=5){
   const col=chain>=50?'#ff8551':yellow
   at(56,139,1+Math.max(0,chainTime-1.62)*.65,-.09,()=>{
    for(let i=0;i<3;i++)line(col,1.9,-39,-8+i*5,-31+i*3,-8+i*5)
    type(chain,-6,-2,24,col,'center',900,38,4)
    type('连击',27,0,13,cream,'center',900,30,3)
    gauge(-32,10,72,7,chainTime/1.75,col,col)
   })
  }
  if(magnet>0&&!(op&&op.id===1)){
   icon(5,304,136,.58);type('回收',342,136,14,aqua,'center',900,48,3)
  }
 }
 function action(y,col,cd,name,painter){
  const x=326,ready=p.bomb<=0,z=ready?1:Math.max(0,1-p.bomb/cd)
  dot(x,y+4,41,'#191a25cc',edgeInk,2)
  dot(x,y,41,'#474759',edgeInk,3)
  arc(x,y,39,pi*1.05,pi*1.85,'#bec2cf',1.7)
  dot(x,y,36,edgeInk)
  dot(x,y,29,grad(y-29,y+29,ready?'#706046':'#45495d','#222434'),edgeInk,2)
  for(let j=0;j<12;j++){
   const a=-pi/2+j*T/12
   arc(x,y,33,a+.048,a+T/12-.048,'#45485b',3.8)
   if(z>j/12)arc(x,y,33,a+.048,a+.048+(T/12-.096)*Math.min(1,z*12-j),col,3.8)
  }
  if(ready){
   painter()
   if(!db.lightFx){
    const u=-p.bomb/.38
    if(u<1&&t>.38){
     c.save();c.globalAlpha=1-u
     dot(x,y,41+11*u,null,col,2.3);c.restore()
    }
    glint(x+24,y-24,4+2*sin(t*4),cream)
   }
  }else{
   c.save();c.globalAlpha=.25;painter();c.restore()
   type((Math.ceil(p.bomb*10)/10).toFixed(1),x,y,24,white,'center',900,56,4)
  }
  bar(x-29,y+31,58,20,6,ready?col:'#313444',edgeInk,2.5)
  type(name,x,y+41,13,ready?edgeInk:paper,'center',900,52)
  tap(x,y+3,94,100,bomb)
 }
 function rack(){
  const baseY=H-46
  for(let i=0;i<4;i++){
   const age=t-p.upAt
   const lift=i===p.upSlot&&age<.34&&!db.lightFx?6*sin(pi*age/.34):0
   const x=36+i*49,y=baseY-lift,v=p.u[i],max=v===5,col=max?yellow:['#ffc14d','#5becc6','#cc99ff','#ff8264'][i]
   if(!v){
    bar(x-19,y-20,38,41,8,'#18192799','#161626af',1.8)
    c.save();c.globalAlpha=.34;icon(i,x,y,.66);c.restore()
    continue
   }
   key(x-21,y-23,42,44,8,col,'#232338','#292637')
   bar(x-18,y-19,36,33,5,'#191729c9')
   if(max){
    VFX.ultimate.badge(i,x,y-3,.82)
    at(x,y+16,1,-.06,()=>{
     bar(-19,-7,38,14,4,yellow,edgeInk,2)
     type('MAX',0,0,11,edgeInk)
    })
   }else{
    if(!i&&p.kit[0])Forge.icon(p.kit[0].id,x,y-3,.73)
    else icon(i,x,y-3,.82)
    for(let j=0;j<4;j++)bar(x-17+j*9,y+14,7,5,1,j<v?col:'#616176',edgeInk,1)
   }
  }
  // Show newly acquired Pulse Field (11) & Hover Drone (12) right above the main rack
  const extras=[11,12].filter(k=>p.u[k]>0)
  extras.forEach((k,idx)=>{
   const x=36+idx*49,y=baseY-48,v=p.u[k],max=v===5,col=max?yellow:k===11?'#00f5ff':'#ff4cc4'
   key(x-19,y-19,38,38,7,col,'#1b2338','#262b42')
   icon(k,x,y-3,.72)
   if(max){bar(x-15,y+9,30,11,3,yellow,edgeInk,1.5);type('MAX',x,y+14.5,9,edgeInk)}
   else for(let j=0;j<4;j++)bar(x-15+j*8,y+11,6,4,1,j<v?col:'#525a70',edgeInk,.8)
  })
 }
 function joystick(x,y,dx,dy){
  const a=atan2(dy,dx)
  dot(x,y,43,'#10152542','#ffffef70',1.5)
  for(let j=0;j<8;j++)arc(x,y,38,j*pi/4-.09,j*pi/4+.09,'#ffffff7d',2)
  if(hypot(dx,dy)>2)at(x,y,1,a,()=>{
   arc(0,0,43,-.55,.55,cream,3)
   poly(cream,53,0,46,-5,46,5)
  })
  dot(x+dx,y+dy+3,17,'#14182e80')
  dot(x+dx,y+dy,16,'#f3faff85','#ffffffda',2)
  arc(x+dx,y+dy,11,pi*1.1,pi*1.55,white,2)
 }
 function enemyHeader(){
  const k=demo-5,accent=['#ffae4a','#c9ff65','#ff98ef','#ff7d6c'][k]
  const names=[...bosses,'精英炮手']
  const skills=['钢轨冲撞','三重毒爆','交叉熔束','信标炮击']
  const hints=['横向移出红色轨道，再避开冲撞','离开三枚落点，绕开残留的毒液','斜向离开交叉区，留意旋转弹幕','炮弹瞄准信标，优先击败精英炮手']
  panel(12,19,366,88)
  button('返回',58,47,68,34,leaveDemo,night,15)
  type(names[k],192,47,21,accent)
  button(enemySlow?'恢复原速':'半速播放',322,47,87,34,()=>{enemySlow=!enemySlow},aqua,14)
  type(hints[k],195,87,14,paper,'center',700,338)
  let y=H-74
  plate(10,y-53,370,106,'#0b1528f5','#537192',1.2,13)
  left('敌招演示',24,y-33,14,accent)
  right('无伤预览  ·  '+(enemySlow?'0.5×':'1×')+'  ·  自动重放',362,y-33,12,muted)
  for(let j=0;j<4;j++){
   const x=61+89*j,col=j===k?accent:'#59718d'
   plate(x-41,y-12,82,51,grad(y-12,y+39,j===k?'#425472':'#253750','#132137'),col,j===k?2:1,8)
   type(skills[j],x,y+5,14,j===k?col:paper)
   type(names[j],x,y+25,11,muted)
   tap(x,y+13,85,55,()=>Ops.enemyDemo(j))
  }
  bar(23,y-22,344,3,1,'#334865')
  bar(23,y-22,344*Math.min(1,t/5),3,1,accent)
 }
 function demoHeader(){
  const epicMode=demo>=10,fam=demo-10
  panel(12,19,366,89)
  button('返回',58,47,68,34,leaveDemo,night,15)
  if(epicMode){
   const col=Arm.hue[fam]
   type(evolvedDemo?Arm.ultimate[fam]:Arm.titles[fam],191,47,20,col,'center',900,154)
   button(evolvedDemo?'看红装':'看史诗',326,47,80,34,()=>rehearseEpic(fam,!evolvedDemo),aqua,14)
   left(Arm.family[fam]+' 6件',27,87,13,col)
   rect(86,81,1,13,'#57708e')
   left(evolvedDemo?'史诗终极 · '+Arm.sets[fam][2]:'红装 · '+Arm.spells[fam],97,87,12,evolvedDemo?amber:paper,176)
  }else{
   type(demo===4?'手雷':evolvedDemo?evo[demo]:names[demo],191,47,22,evolvedDemo?amber:paper,'center',900,154)
   if(demo<4)button(evolvedDemo?'看普通':'看进化',326,47,80,34,()=>{rehearse(demo,!evolvedDemo);if(evolvedDemo)VFX.ultimate.evolve(demo)},aqua,14)
   else button('重放',326,47,80,34,()=>rehearse(4,false),aqua,14)
   left('技能试放',27,87,14,muted)
   rect(96,81,1,13,'#57708e')
   left(demo===4?'范围爆破':evolvedDemo?'MAX  终极形态':'普通形态  Lv.3',111,87,13,evolvedDemo?amber:paper)
  }
  const col=db.lightFx?muted:aqua
  plate(281,75,90,23,col+'18',col,1,6)
  type(db.lightFx?'特效 · 精简':'特效 · 炫彩',326,87,12,col)
  tap(326,86,94,34,()=>{db.lightFx=!db.lightFx;save()})
  button(epicMode?'切换 · 基础武器技能':'切换 · 2.0 史诗武装',195,128,176,26,()=>epicMode?rehearse(0,false):rehearseEpic(0,true),epicMode?night:amber,12)
  const y=H-77
  plate(10,y-47,370,105,'#0b1528f2','#4e6788',1.2,12)
  if(epicMode){
   for(let k=0;k<6;k++){
    let x=40+k*62,sel=k===fam,cl=Arm.hue[k]
    if(sel){
     plate(x-28,y-40,56,87,cl+'24',cl,1.8,9)
     line(cl,3,x-9,y-39,x+9,y-39)
    }
    Forge.icon(k,x,y-10,.9)
    type(Arm.family[k],x,y+26,13,sel?cl:paper,'center',800,54)
    tap(x,y,58,94,()=>rehearseEpic(k,evolvedDemo))
   }
  }else{
   for(let k=0;k<5;k++){
    let x=51+k*72,sel=k===demo,cl=evolvedDemo&&k!==4?VFX.ultimate.colors[k]:amber
    if(sel){
     plate(x-33,y-40,66,87,cl+'20',cl,1.8,9)
     line(cl,3,x-10,y-39,x+10,y-39)
    }
    if(k===4)grenadeIcon(x,y-10)
    else if(evolvedDemo)VFX.ultimate.badge(k,x,y-10,1.07)
    else icon(k,x,y-10,1)
    type(k===4?'手雷':evolvedDemo?evo[k]:names[k],x,y+26,14,sel?cl:paper,'center',800,63)
    tap(x,y,70,94,()=>rehearse(k,evolvedDemo))
   }
  }
 }
 function hordeBanner(info){
  const el=clock-info.start
  if(el>=info.dur){hordeAlert=null;return}
  const enter=Math.min(1,el/.18),exit=el>info.dur-.3?Math.max(0,(info.dur-el)/.3):1
  const pulse=.6+.4*sin(clock*18),y=H*.34
  c.save();c.globalAlpha=enter*exit
  rect(0,y-26,W,52,'#b81428cc')
  line('#ff5e6c',2,0,y-26,W,y-26);line('#ff5e6c',2,0,y+26,W,y+26)
  // Warning triangle emblem
  at(195,y-34,1,0,()=>{poly('#ff2e44',0,-18,18,12,-18,12);line(white,2,0,-18,18,12,-18,12,0,-18);type('!',0,1,18,white)})
  type('敌群来袭  ·  360° 环形合围',195,y+4,20,pulse>.8?'#fff8c4':white,'center',900,340,4)
  c.restore()
 }
 function bossBanner(info){
  const el=clock-info.start
  if(el>=info.dur){bossIntro=null;return}
  const enter=Math.min(1,el/.22),exit=el>info.dur-.35?Math.max(0,(info.dur-el)/.35):1
  const k=enter*exit,a=info.area
  const profiles=[
   ['极度危险 · 威胁度 S','重装碾压者','钢轨烈焰冲击 · 重锤震荡','预警出现时立刻横向撤离轨道'],
   ['极度危险 · 威胁度 SS','生化腐潮领主','三重抛射毒弹 · 腐蚀毒池','避开红圈落点与残留毒液'],
   ['极度危险 · 威胁度 SSS','高能湮灭核心','双轨交叉熔束 · 紫晶弹幕','斜向脱离交叉射线交汇区']
  ][a%3]
  const pulse=.55+.45*sin(clock*16)
  c.save();c.globalAlpha=k
  rect(0,0,W,78,grad(0,78,'#ff1e2e'+Math.round(80*pulse).toString(16).padStart(2,'0'),'#ff1e2e00'))
  rect(0,H-78,W,78,grad(H-78,H,'#ff1e2e00','#ff1e2e'+Math.round(80*pulse).toString(16).padStart(2,'0')))
  const y=H*.29,slide=(1-enter)*70
  c.translate(slide,0)
  plate(12,y-58,366,118,'#1b0812eb','#ff3b48',2,10)
  rect(14,y-56,362,14,'#3a0b15')
  rect(14,y+44,362,14,'#3a0b15')
  for(let i=-2;i<18;i++){
   const sx=18+i*24+((clock*48)%24)
   if(sx>14&&sx<362){
    poly('#ff3b48cc',sx,y-56,sx+10,y-56,sx+4,y-42,sx-6,y-42)
    poly('#ff3b48cc',sx,y+44,sx+10,y+44,sx+4,y+58,sx-6,y+58)
   }
  }
  type('WARNING  //  '+profiles[0],195,y-49,10,'#fff3c4','center',900,340,2)
  dot(62,y-4,31,'#2c0a14','#ff4c58',2)
  arc(62,y-4,25,clock*3,clock*3+4.2,'#ff8a5b',1.6)
  at(62,y-1,1.35,0,()=>{zombie(3,0);poly(gold,-11,-19,-13,-27,-5,-23,0,-29,6,-23,12,-27,10,-19)})
  left(bosses[a%3],106,y-24,22,'#ffdf70',160)
  right(profiles[1],364,y-24,12,'#ff8d96',104)
  left('招式 · '+profiles[2],106,y+1,13,paper,258,700)
  left('警示 · '+profiles[3],106,y+23,12,'#ff9b6a',258,700)
  type('高危首领已锁定你的位置',195,y+51,10,'#ffd2d6','center',800,320,2)
  c.restore()
 }
 function shade(soft=false,alpha=1){
  c.save();c.globalAlpha=alpha
  rect(0,0,W,H,soft?'#0813268c':'#060d20da')
  const top=H*.5-309
  if(soft){
   rect(0,0,W,210,grad(0,210,'#ffca3838','#ffca3800'))
  }else{
   rect(0,top,W,618,grad(top,top+618,'#192e4700','#1d365574','#192e4700'))
   for(let j=0;j<7;j++){
    line('#7aabdd0d',.9,0,top+j*74+25,390,top+j*74-11)
   }
  }
  c.restore()
 }
 function ribbon(label,y,col=amber){
  at(195,y,1,-.025,()=>{
   for(let s of [-1,1]){
    const x=s*107
    poly(col+'aa',x,-7,s*166,3,x,10)
    poly(col+'7d',x,12,s*150,13,x,19)
   }
   plate(-119,-29,238,59,grad(-28,31,'#33445e','#141f36'),night,3,13)
   line(col,2,-106,-28,103,-28)
   line(col,2,-107,29,105,29)
   for(let s of [-1,1])arrowPair(s*96,0,-s,col,.84)
   type(label,0,1,30,col,'center',900,168,3)
  })
 }
 function upgrade(k,a,v,e,detail,hint,pair=-1){
  const col=e?amber:isWeapon(k)?'#78caff':k<8||k===9||k===10?aqua:'#d29cff'
  panel(17,a-52,356,102,col,e)
  if(e){
   plate(20,a-49,350,96,grad(a-48,a+46,'#77481cbf','#3d251ebf'),null,1,10)
   for(let j=0;j<5;j++){
    const x=28+(j*63+clock*36)%320
    glint(x,a+32-70*((clock*.67+j*.27)%1),2+sin(j+clock*3),'#fff19892')
   }
  }
  tile(k,64,a,col,e&&k<4,1.08)
  left(e?evoName(k):names[k],111,a-26,19,e?amber:paper,108)
  const tag=e?'进化':v?'Lv.'+(v+1):'解锁'
  plate(289,a-39,62,23,col,null,1,6)
  type(tag,320,a-27,14,night)
  rankBar(210,a-30,63,v+1,isWeapon(k)?5:k===8?6:4,col)
  const evoDesc=k<4?['五路齐射 · 单发伤害 46','内外双环 · 9 枚月刃','每 0.61 秒电击 10 个目标','燃烧持续 5 秒'][k]:k===11?'超大超导力场 · 减速 50% 高频电击':'双浮游无人机 · 高频追踪蜂群齐射'
  left(e?evoDesc:detail,111,a+1,14.5,paper,244,700)
  left(e?(k<4?['星棱齐射','双月回旋','悬空雷阵','陨星熔池'][k]:evoName(k))+'  ·  终极形态':hint,111,a+27,12.5,col,194,600)
  if(pair>=0&&!e){
   chamfer(306,a+14,54,26,5,'#091426dd',p.u[pair]?amber:'#3f6b8a',1.1)
   icon(pair,323,a+27,.46)
   type(p.u[pair]?'✓':'配',345,a+27,11,p.u[pair]?amber:muted)
  }
  tap(195,a,356,105,()=>pick(k))
 }
 function summary(y,heading,where,paused,elapsed){
  const col=paused?aqua:win?amber:'#ff9276'
  const top=y-219
  type(where,195,top-50,15,muted)
  ribbon(heading,top,col)
  const mid=y-143
  panel(22,mid-31,346,61)
  ;[['用时',elapsed],['击破',kills],['等级',p.lv]].forEach(([s,v],i)=>{
   const cx=80+i*115
   if(i)rect(cx-57,mid-18,1,36,'#526784')
   type(s,cx,mid-12,12,muted)
   type(v,cx,mid+10,21,paper,'center',900,90)
  })
 }
 function rewards(y,active){
  panel(22,y-65,346,126,amber)
  coin(49,y-39,12);left('金币  +'+reward,69,y-38,17,amber,132)
  right('最高连击  '+record,348,y-38,15,paper,142)
  const a=p.summary
  if(a){
   left('装备 ×'+p.stash.length+(a.best>=0?' · 最高'+Arm.tiers[a.best]:''),37,y-9,13,a.best<0?muted:Arm.tone[a.best],170)
   right('钥匙 +'+a.keys+'   核心 +'+a.core,350,y-9,13,amber)
   left('强化石 +'+a.stone+'    洗练石 +'+a.wash,37,y+8,12,muted)
  }
  line('#3e5271',1,39,y+20,350,y+20)
  const total=report.reduce((a,b)=>a+b,0),top=report.indexOf(Math.max(...report))
  const label=top===5?'战场效果':top===4?active:top===0&&p.kit[0]?Arm.titles[p.kit[0].id]:p.u[top]===5?evo[top]:names[top]
  left('主力输出',42,y+39,13,muted)
  right(total?label+'    '+Math.round(100*report[top]/total)+'%':'暂无伤害',348,y+39,14,aqua)
 }
 function missionPanel(y){
  const paused=mode==='pause',next=!p.daily&&!paused&&win&&stage<stages.length-1
  summary(y,paused?'战斗暂停':win?(stage>=3?'行动完成':'街区肃清'):'任务失败',p.daily?'每日副本':num(stage+1)+'  /  '+stages[stage],paused,duration(t))
  if(paused){
   panel(22,y-96,346,112)
   for(let i=0;i<4;i++){
    const cy=y-81+i*27,col=p.u[i]?paper:muted
    icon(i,46,cy,.5)
    left(p.u[i]===5?evo[i]:names[i],65,cy,14,col)
    right(p.u[i]===5?'MAX':'Lv.'+p.u[i],172,cy,13,p.u[i]?amber:muted)
    rect(194,cy-7,1,14,'#4d6282')
    icon(i+4,220,cy,.5);left(names[i+4],238,cy,14,p.u[i+4]?paper:muted)
    right('Lv.'+p.u[i+4],347,cy,13,p.u[i+4]?aqua:muted)
   }
   button('技能特效   '+(db.lightFx?'精简':'炫彩'),195,y+45,198,34,()=>{db.lightFx=!db.lightFx;save()},night,14)
  }else rewards(y-30,'手雷')
  button(paused?'继续战斗':p.daily?'返回装备库':next?'前往下一街区':'再来一局',195,y+(paused?110:82),242,53,paused?()=>mode='play':()=>{if(p.daily)return Forge.open();if(next)stage++;start()},amber,20)
  button(paused?'放弃本局（无奖励）':'返回街区',195,y+(paused?183:155),216,44,()=>mode='home')
 }
 function note(text,y){
  plate(25,y-20,340,41,'#081429f7','#58708d',1.3)
  slash(35,y-5,3,amber,5,11)
  type(text,201,y,15,paper,'center',700,275)
 }
 function mapPage(){
  backdrop()
  const h=Math.min(900,H),y=(H-h)/2
  left('街区地图',22,y+.071*h,26,paper)
  const cleared=stages.filter((_,i)=>i<3?db.clear[i]:db.routes&&db.routes[i]).length
  right('已通关  '+cleared+' / 9',365,y+.071*h,15,aqua)
  stages.forEach((label,i)=>{
   const x=195,cy=y+h*(.15+i*.087),m=Routes.maps[i-3],locked=i<3&&i>db.open
   const tint=m?m[2]:[amber,'#ffa1ea',aqua][i]
   const count=m?db.routes&&db.routes[i]:db.clear[i]
   plate(16,cy-h*.038,358,h*.076,i===stage?'#263d5b':'#152439',i===stage?tint:'#395673',1.3,9)
   plate(26,cy-17,38,34,tint,night,1,6)
   type(num(i+1),45,cy,17,night)
   left(label,77,cy-10,17,paper)
   left(m?m[1]:'生存 120 秒 · '+bosses[i],77,cy+11,13,muted)
   right(locked?'未解锁':count?'通关 × '+count:i<3?'主线':'自由挑战',343,cy,13,locked?muted:tint)
   arrow(357,cy,1,tint,4,2)
   tap(x,cy,358,h*.082,()=>{stage=i;mode='home'})
  })
  button('返回街区',195,y+h*.941,219,43,()=>mode='home',night,17)
 }
 return {streak,objective,mapPage,enemyHeader,touch,feedback,summary,rewards,missionPanel,note,combatBar,timeline,action,rack,joystick,demoHeader,hordeBanner,bossBanner,shade,ribbon,upgrade,button,homeScreen,garage,tile,backdrop,panel,chamfer,type,left,right,arrow,arrowPair,tap,plate,slash,title,duration,coin,glint,rankBar}
})()
