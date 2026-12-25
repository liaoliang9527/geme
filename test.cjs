const fs=require('fs'),assert=require('assert')
const nop=()=>{},ctx=new Proxy({createLinearGradient:()=>({addColorStop:nop})},{get:(o,k)=>o[k]||nop})
const cvMock={getContext:()=>ctx,style:{},getBoundingClientRect:()=>({left:0}),setPointerCapture:nop}
const document={querySelector:()=>cvMock,addEventListener:nop},window={},localStorage={},innerWidth=390,innerHeight=820,devicePixelRatio=2,requestAnimationFrame=nop
let seed=42
Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
eval(fs.readFileSync('assets/reef.js','utf8')+`
frame(1);assert.equal(mode,'home')
cv.onpointerdown({clientX:195,clientY:603});frame(17);assert.equal(mode,'play')
cv.onpointerdown({clientX:130,clientY:500,pointerId:1})
cv.onpointermove({clientX:220,clientY:500,pointerId:1});frame(33);assert(p.x>0)
pauseGame();let before=t;frame(50);assert.equal(before,t);back()
p.xp=p.need;frame(67);assert.equal(mode,'level');assert.equal(choices.length,3)
buttons[0].act();assert.equal(mode,'play');dash();assert(burst>0)
hurt(999);assert.equal(mode,'play');p.inv=0;hurt(999);frame(83);assert.equal(mode,'end');assert(!win)
start();t=90;update(.01);assert(boss);arena();damage(boss,9999);assert(win);assert.equal(save.coins,50);end(true);assert.equal(save.coins,50)
mode='dock';frame(100);buttons[0].act();assert.equal(save.hull,1);assert.equal(JSON.parse(localStorage.reef).coins,30)
save.hull=0
for(let j=0;j<5;j++){
 start()
 for(let i=0;i<9000&&mode!=='end';i++){
 if(mode==='level')pick([2,3,0,1,4,7,5,6].find(k=>choices.includes(k)))
 if(j)joy={x:0,y:0,u:36*cos(t*(.45+j*.23)),v:36*sin(t*(.45+j*.23))}
 if(burst<=0&&enemies.some(e=>dist(e,p)<55))dash()
 if(mode==='play')update(1/60)
 }
 console.log(j,mode,win,t.toFixed(1),kills,p.lv,p.hp,boss&&boss.hp)
}
`)
