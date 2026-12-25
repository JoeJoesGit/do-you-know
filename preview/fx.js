// All sounds are short synthesized effects, played after a tap.
const orbit=document.body.classList.contains('orbit')
let audio
function sfx(kind){
 if(!save.sound)return
 try{
  audio ||=new (window.AudioContext||window.webkitAudioContext)()
  if(audio.state==='suspended')audio.resume()
  const effects={
   tap:[[400,650,.055,0,.04]],
   miss:[[310,160,.14,0,.055]],
   correct:[[520,1040,.13,0,.075],[1210,1240,.3,.09,.052],[2450,2400,.32,.12,.016]],
   prize:[[360,1450,.26,0,.06],[1540,1546,.75,.23,.05],[2300,2290,.84,.29,.035],[3080,3082,.6,.35,.023]]
  }
  for(const [f,to,len,delay,vol] of effects[kind]){
   const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay
   o.type=orbit?'triangle':'sine'
   o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+len)
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.01)
   g.gain.exponentialRampToValueAtTime(.0001,t+len)
   o.connect(g).connect(audio.destination);o.start(t);o.stop(t+len+.01)
  }
 }catch{}
}
document.addEventListener('click',e=>{
 if(e.target.closest('button:not(.answer):not(.sound):not(.submit)'))sfx('tap')
},true)
function fire(target,prize=false){
 if(!save.motion||!target)return
 // A canvas in the modal keeps the second burst above the native backdrop.
 const c=prize?$('shower'):$('burst')
 const r=target.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2
 const d=Math.min(devicePixelRatio,2)
 c.width=innerWidth*d;c.height=innerHeight*d
 const ctx=c.getContext('2d');ctx.scale(d,d)
 const colors=['#fff490','#ff4b8a','#51ffe3','#ffc329','#ae83ff','#fff','#47bfff']
 const start=performance.now()
 const bits=Array.from({length:prize?170:115},(_,i)=>{
  const a=Math.random()*Math.PI*2,v=100+Math.random()*Math.min(innerWidth*1.4,750)
  return {vx:Math.cos(a)*v,vy:Math.sin(a)*v-260,spin:Math.random()*14-7,w:5+Math.random()*7,
   color:colors[i%7],star:i%6==0,life:.68+Math.random()*.84}
 })
 function frame(now){
  const t=(now-start)/1000
  ctx.clearRect(0,0,innerWidth,innerHeight)
  if(!save.motion||t>1.55||!c.isConnected)return
  if(t<.32){
   ctx.beginPath();ctx.arc(x,y,20+t*425,0,Math.PI*2)
   ctx.lineWidth=10-t*28;ctx.strokeStyle='rgba(255,249,162,'+(1-t*3)+')';ctx.stroke()
  }
  for(const p of bits){
   if(t>p.life)continue
   ctx.save()
   ctx.translate(x+p.vx*t/(1+t*.6),y+p.vy*t+500*t*t)
   ctx.rotate(p.spin*t);ctx.globalAlpha=Math.min(1,(p.life-t)*3.5)
   ctx.fillStyle=p.color
   if(p.star){
    ctx.beginPath()
    for(let i=0;i<10;i++){
     const a=i*Math.PI/5,r=p.w*(i%2?.5:1.25)
     ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)
    }
    ctx.fill()
   }else ctx.fillRect(-p.w/2,-p.w*.7,p.w*Math.cos(p.spin*t*2),p.w*1.4)
   ctx.restore()
  }
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
const scenery=[
 /Finding|Mermaid|SpongeBob|Luca|Moana|Piper/,
 /Shrek|Brave|Dragon|Tangled|Pony|Beauty and|Aladdin|Hercules|Princess|Gnomeo|Kiki|Spirited|Hoodwinked/,
 /Frozen|Ice Age|Merry Madagascar/,
 /Toy Story|Geri|Luxo|LEGO|Piece by Piece|Shaggy|Bao/,
 /Cars/,
 /Madagascar|Jumanji|Lion King|Croods|Kung Fu|Totoro|Encanto|Bug|Open Season|Turning Red|Tarzan|Mulan|Up|Emperor|Birds/,
 /Incredibles|Despicable|Spider|Pets|Captain Underpants|Big Hero|Zootopia|Monsters|Ralph|Space Jam|Pokémon|Ratatouille|Inside Out|Elemental/,
 /Sing|Piece by Piece|Coco|Soul/
]
function world(m){return scenery.findIndex(re=>re.test(m.name))}
function landscape(i){
 if(i<0)return ''
 return 'background-image:url('+(i<4?'worlds':'places')+'.webp);background-size:202% 202%;background-position:'+(i%2?'99.6%':'0.4%')+' '+(i%4>=2?'99.6%':'0.4%')
}
function stage(m){
 const id=m?world(m):-1
 $('world').style.cssText=landscape(id)
 document.body.dataset.scene=id
 const particles=Array.from({length:id===0?22:32},(_,i)=>
  `<i style="left:${(i*37)%100}%;--t:${8+i%11}s;animation-delay:-${i*1.73}s;--size:${id===0?6+i%15:2+i%4}px"></i>`).join('')
 $('atmosphere').innerHTML=particles+(id===0?fish():id===-1&&orbit?'<b class="comet"></b>':'')
}
function fish(){
 return [0,1,2].map(i=>`<svg class="fish f${i}" viewBox="0 0 150 90">
 <defs><linearGradient id="fin${i}" x2=".2" y2="1"><stop stop-color="#ffcf56"/><stop offset=".5" stop-color="#f26916"/><stop offset="1" stop-color="#ffaf56"/></linearGradient></defs>
 <g stroke="#352036" stroke-width="4" fill="url(#fin${i})"><path d="M34 44Q-3 -1 6 41Q-2 85 34 44M52 29Q58 -6 90 19L114 33M47 62Q60 93 91 64"/>
 <path d="M28 44Q78 -13 136 44Q85 101 28 44Z"/>
 <path fill="ivory" d="M47 27Q40 42 47 61L59 67Q50 46 60 20ZM91 16Q72 41 91 72L106 67Q86 42 106 22Z"/>
 <path d="M77 44Q46 37 63 57Q72 57 77 44Z"/><circle fill="#131631" stroke="white" cx="117" cy="39" r="5"/></g></svg>`).join('')
}
document.addEventListener('pointermove',e=>{
 if(!save.motion||e.pointerType!=='mouse')return
 const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5
 $('back').style.transform='translate('+x*-16+'px,'+y*-12+'px)'
 $('atmosphere').style.transform='translate('+x*20+'px,'+y*15+'px)'
 const tile=e.target.closest('.tile')
 if(tile){
  const r=tile.getBoundingClientRect()
  tile.style.setProperty('--tilt',(e.clientX-r.left-r.width/2)/r.width*14+'deg')
 }
})
function sendStar(target){
 if(!save.motion||!target)return
 const start=target.getBoundingClientRect(),goal=document.querySelector('.score .piece')
 const end=goal.getBoundingClientRect(),star=goal.cloneNode()
 star.classList.add('flying')
 document.body.append(star)
 const x=start.left+start.width/2-15,y=start.top+start.height/2-15
 const dx=end.left,dy=end.top
 const flight=star.animate([
  {transform:'translate('+x+'px,'+y+'px) rotate(-90deg) scale(.1)'},
  {transform:'translate('+(x*.65+dx*.35+42)+'px,'+(y*.42+dy*.58)+'px) rotate(12deg) scale(2.25)',offset:.5},
  {transform:'translate('+dx+'px,'+dy+'px) rotate(144deg) scale(1)'}],
  {duration:810,easing:'ease-in-out'})
 flight.onfinish=()=>{
  star.remove()
  goal.animate([{transform:'scale(1)'},{transform:'scale(1.8)'},{transform:'scale(1)'}],{duration:280})
 }
}

