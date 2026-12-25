const key='movie-show-preview-2',original='movie-show-v1'
let save={wins:0,movies:{},types:{},recent:[],history:[],motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,count:4,sound:true}
try{
 const own=localStorage.getItem(key)
 const data=JSON.parse(own||localStorage.getItem(original))
 if(data)Object.assign(save,data)
 if(!own)save.sound=true
}catch{}
let storageOK=true,delay
window.addEventListener('storage',e=>{
 if(e.key===key&&e.newValue){
  Object.assign(save,JSON.parse(e.newValue))
  $('stars').textContent=save.wins
  if(document.body.dataset.view==='case'&&!$('award').open)trophies()
 }
})
window.addEventListener('pageshow',e=>{
 if(e.persisted){
  try{Object.assign(save,JSON.parse(localStorage.getItem(key)))}catch{}
  home()
 }
})
function persist(){
 try{localStorage.setItem(key,JSON.stringify(save))}
 catch{storageOK=false;if($('notice'))$('notice').textContent='Storage unavailable. Save a copy in Settings.'}
}
function norm(s){return s.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g,'')}
const pictureFacts=[
 ['Toy Story','Who wears this kind of hat?','Woody/Buzz Lightyear/Rex/Hamm','A brown cowboy hat'],
 ['Finding Nemo','Which city is Marlin looking for?','Sydney/Paris/Rome/London','A harbor with a white sail-shaped opera house'],
 ['Soul','Who plays this instrument?','Joe Gardner/Dorothea Williams/Libba Gardner/22','A red piano'],
 ['Luca','What do Luca and Alberto want to buy?','A Vespa/A tractor/A train/A van','A blue scooter'],
 ['Shrek','Who calls a place like this home?','Shrek/Lord Farquaad/Pinocchio/Gingy','A swamp'],
 ['Aladdin','Who comes out of this object?','Genie/Jasmine/Abu/Rajah','A golden oil lamp'],
 ['Up','What do these lift into the sky?','Carl’s house/A school/A car/A boat','A bunch of balloons'],
 ['Sing','Which porcupine plays this instrument?','Ash/Johnny/Rosita/Meena','An electric guitar'],
 ['Kung Fu Panda','Who runs a shop that serves this food?','Mr. Ping/Master Shifu/Oogway/Tigress','A bowl of noodles'],
 ['Ice Age','Who keeps chasing one of these?','Scrat/Sid/Manny/Diego','An acorn'],
 ['Geri’s Game','What game is this?','Chess/Checkers/Monopoly/Dominoes','A board with black and white pieces'],
 ['Inside Out','What sport does Riley play with these?','Ice hockey/Tennis/Baseball/Golf','A hockey stick and puck'],
 ['Finding Dory','Who helps Dory find her way home with these?','Her parents/Her teacher/Her sister/Her cousin','A purple shell'],
 ['Space Jam (1996)','Which sport does the Tune Squad play?','Basketball/Football/Volleyball/Baseball','An orange ball on a wooden court'],
 ['The Princess and the Frog','Who plays this instrument?','Louis/Tiana/Ray/Charlotte','A gold trumpet'],
 ['Tangled','Who hits Flynn with one of these?','Rapunzel/Pascal/Maximus/Mother Gothel','A frying pan']
]
for(const [i,[name,text,answers,alt]] of pictureFacts.entries()){
 const m=library.find(m=>m.name===name)
 if(m)bank.push({m,type:'Pictures',text,choices:answers.split('/'),key:name+'|pic'+i,clue:i,alt})
}
const glyphs={
 gear:'<path d="M10 2h4l1 3 2 1 3-.5 2 3-2 2.5v2l2 2.5-2 3-3-.5-2 1-1 3h-4l-1-3-2-1-3 .5-2-3L4 13v-2L2 8.5l2-3L7 6l2-1z"/><circle cx="12" cy="12" r="3.5"/>',
 sound:'<path d="M3 9h4l6-5v16l-6-5H3ZM16 8q4 4 0 8M19 5q7 7 0 14"/>',
 mute:'<path d="M3 9h4l6-5v16l-6-5H3ZM17 9l6 6m0-6-6 6"/>',
 back:'<path d="M15 5l-7 7 7 7"/>',
 yes:'<path stroke-width="3.5" d="M4 12l5 5L20 6"/>',
 no:'<path stroke-width="3.5" d="M5 5l14 14M5 19 19 5"/>'
}
const glyph=name=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${glyphs[name]}</svg>`
const piece=n=>`<i aria-hidden="true" class="piece" style="background-position:${n%3*50}% ${Math.floor(n/3)*50}%"></i>`
function soundButton(){
 return `<button class="sound" onclick="toggleSound()" aria-label="${save.sound?'Mute':'Enable'} sound">${glyph(save.sound?'sound':'mute')}</button>`
}
function toggleSound(){
 save.sound=!save.sound;persist()
 document.querySelector('.sound').outerHTML=soundButton()
 sfx('correct')
}
function page(content,view='menu',m=null){
 clearTimeout(delay)
 if($('award').open)$('award').close()
 document.body.classList.toggle('off',!save.motion)
 document.body.dataset.view=view
 stage(m)
 app.innerHTML=`<nav>${view==='home'?'<button onclick="trophies()">'+piece(6)+' Trophies</button>':'<button onclick="home()">'+glyph('back')+' Home</button>'}
 <span class="score">${piece(7)}<span id="stars">${save.wins}</span></span>${soundButton()}<button aria-label="Settings" onclick="settings()">${glyph('gear')}</button></nav>
 <div id="notice">${storageOK?'':'Storage unavailable. Save a copy in Settings.'}</div>${content}`
 window.scrollTo(0,0)
}
const modes=[
 ['Pick a Movie','pick()'],['Voice Actors',"play('Voices')"],['Picture Quiz',"play('Pictures')"],
 ['Who Said It?',"play('Quotes')"],['Characters',"play('Characters')"],['Surprise Me!','play()'],['Movie Scenes',"play('Scenes')"]
]
function home(){
 const bulbs=Array.from({length:19},(_,i)=>'<i style="--i:'+i+'"></i>').join('')
 const order=orbit?[0,2,1,4,3,6,5]:[0,1,2,3,4,6,5]
 page(`<header><div class="logo">
 <div class="bulbs">${bulbs}</div>
 <h1><small>WILLIAM,</small><strong>DO YOU KNOW?!</strong></h1>
 <div class="bulbs">${bulbs}</div></div></header>
 <section class="modes">${order.map(i=>`<button class="tile t${i}" onclick="${modes[i][1]}">${piece(i===6?8:i)}<span>${modes[i][0]}</span><b aria-hidden="true">›</b></button>`).join('')}</section>
 <a class="switch" href="?${orbit?'palace':'orbit'}">Try ${orbit?'Movie Palace':'Space Arcade'} ›</a>`,'home')
}
let filter='Favorites'
function pick(){
 page(`<h1>Pick a Movie</h1><input id="search" placeholder="Search movies" aria-label="Search movies" oninput="showMovies()"><div class="row" id="filters"></div><div class="list" id="movies"></div>`)
 showMovies()
}
function showMovies(){
 const term=norm($('search').value)
 $('filters').innerHTML=['Favorites','All',...Object.keys(films)].map(x=>`<button class="small ${!term&&filter==x?'active':''}" onclick="filter=this.textContent;$('search').value='';showMovies()">${x}</button>`).join('')
 $('movies').innerHTML=library.filter(m=>term?norm(m.name).includes(term):filter=='All'||filter==m.studio||filter=='Favorites'&&m.fav).sort((a,b)=>a.name.localeCompare(b.name)).map(m=>`<button class="movie" onclick="movie(${m.id})"><i style="${landscape(world(m))}"></i><span>${m.name}</span></button>`).join('')||'<p>Try another title.</p>'
}
function movie(id){
 const m=library[id],types=[...new Set(bank.filter(q=>q.m==m).map(q=>q.type))]
 page(`<section class="card"><h1>${m.name}</h1><button class="prime" onclick="play('',${id})">Play all questions</button><div class="list">${types.map(t=>`<button onclick="play('${t}',${id})">${t}</button>`).join('')}</div></section><button onclick="pick()">Change movie</button>`,'movie',m)
}
let pool,q,options,done,selected,typed=false,misses=[]
function play(type,id){
 selected=id
 pool=bank.filter(x=>(!type||x.type==type)&&(id==null||x.m.id==id))
 next()
}
function next(){
 const seen=new Set(save.recent),unseen=pool.filter(x=>!seen.has(x.key))
 if(unseen.length)q=mix(unseen)[0]
 else{
  const index=new Map(save.recent.map((k,i)=>[k,i]))
  q=pool.reduce((a,b)=>index.get(a.key)<index.get(b.key)?a:b)
 }
 save.recent=[...save.recent.filter(x=>x!=q.key),q.key].slice(-bank.length)
 persist()
 done=false;misses=[]
 options=mix([q.choices[0],...mix(q.choices.slice(1)).slice(0,save.count-1)])
 draw()
}
function draw(){
 let picture=''
 if(q.photo)picture='<img class="clue" alt="Mystery character" src="'+q.photo+'">'
 if(q.clue!=null)picture=`<div class="clue" role="img" aria-label="${q.alt}" style="background-position:${q.clue%4*100/3}% ${Math.floor(q.clue/4)*100/3}%"></div>`
 page(`<article class="board ${picture?'visual':''}">${picture}<div><h2>${q.m.name}</h2><div class="question">${q.text}</div></div></article>
 <div id="feedback" role="status"></div>
 ${typed?`<form onsubmit="event.preventDefault();check($('entry').value,$('submit'))"><input id="entry" aria-label="Your answer" placeholder="Your answer" required autocomplete="off"><button class="submit prime" id="submit">Check</button></form>`:
 `<div class="answers">${options.map((a,i)=>`<button class="answer" onclick="check(options[${i}],this)"><b>${'ABCD'[i]}</b><span>${a}</span></button>`).join('')}</div>`}
 <footer id="actions"><button onclick="typed=!typed;draw()">${typed?'Show choices':'Type answer'}</button>
 <button onclick="finish(false)">Show answer</button><button onclick="next()">Skip ›</button></footer>
 ${selected!=null?'<button class="small" onclick="pick()">Change movie</button>':''}`,'play',q.m)
 document.querySelectorAll('.answer').forEach((b,i)=>{if(misses.includes(options[i]))mark(b,false)})
}
function mark(btn,yes){
 btn.classList.add(yes?'correct':'wrong')
 btn.disabled=true
 btn.querySelector('b').innerHTML=glyph(yes?'yes':'no')
 btn.setAttribute('aria-label',btn.textContent+(yes?', correct':', try another'))
}
function check(a,btn){
 if(done)return
 if(norm(a)==norm(q.choices[0])||norm(a)==norm(q.choices[0].replace(/^(a|an|the|young|adult) /i,'')))return finish(true,btn)
 if(!typed){mark(btn,false);misses.push(a)}
 else{$('entry').classList.add('wrong');$('entry').select()}
 $('feedback').className='retry'
 $('feedback').innerHTML=glyph('no')+(typed?'Try again, William!':'Try another one, William!')
 sfx('miss')
}
function finish(win,btn){
 if(done)return
 done=true
 const before=medals()
 if(win){
  save.wins++
  for(const [map,k] of [[save.movies,q.m.name],[save.types,q.type]])map[k]=(map[k]||0)+1
  if(!q.photo)save.history=[q.key,...save.history.filter(k=>k!==q.key)].slice(0,200)
  persist()
  $('stars').textContent=save.wins
  sfx('correct')
 }
 const unlocked=medals().filter((a,i)=>a.level>before[i].level)
 $('feedback').className='right'
 $('feedback').innerHTML=win?glyph('yes')+'You got it! +1 star':'Here’s the answer'
 document.querySelectorAll('.answer').forEach((b,i)=>{
  if(options[i]===q.choices[0])mark(b,true)
  b.disabled=true
 })
  if(typed){
  $('entry').disabled=true;$('entry').value=q.choices[0];$('entry').className='correct'
  $('submit').disabled=true
 }
 if(win)fire(btn)
 $('actions').innerHTML=''
 delay=setTimeout(()=>{
  $('actions').innerHTML='<button class="prime" id="next" onclick="next()">Next question ›</button><button onclick="trophies()">Trophies</button>'
  if(unlocked.length)celebrate(unlocked)
  else $('next').scrollIntoView({block:'nearest',behavior:save.motion?'smooth':'instant'})
 },win?1050:180)
}
function settings(){
 page(`<h1>Settings</h1><section class="card">Answer choices<div class="row">${[2,3,4].map(n=>`<button class="${n==save.count?'active':''}" onclick="save.count=${n};persist();settings()">${n}</button>`).join('')}</div>
 <label><input type="checkbox" ${save.motion?'checked':''} onchange="save.motion=this.checked;persist();settings()"> Motion and confetti</label>
 <h2>Keep your trophies</h2><p>Both previews share progress in this browser. The original game keeps its own save.</p>
 <div class="row"><button onclick="backup()">Save a copy</button><button onclick="$('file').click()">Load a copy</button></div><input hidden type="file" id="file" accept=".json" onchange="restore(this.files[0])">
 <h2>Custom picture round</h2><p>Choose pictures named after characters. They stay in this tab.</p><button onclick="$('pics').click()">Choose pictures</button><input id="pics" hidden multiple type="file" accept="image/*" onchange="loadPictures(this.files)"><p id="status"></p></section>`)
}
function backup(){
 const link=document.createElement('a');link.download='William-'+save.wins+'-stars.json';link.href=URL.createObjectURL(new Blob([JSON.stringify({...save,game:key})],{type:'application/json'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
}
async function restore(file){
 if(!file)return
 try{
 const data=JSON.parse(await file.text())
 if(![key,original].includes(data.game)||!Number.isSafeInteger(data.wins)||data.wins<0)throw Error()
 const merged=JSON.parse(JSON.stringify(save))
 for(const k of ['movies','types'])for(const [name,n] of Object.entries(data[k])){
 if(!Number.isSafeInteger(n)||n<0||n>data.wins||name in Object.prototype)throw Error()
 merged[k][name]=Math.max(merged[k][name]||0,n)
 }
 merged.wins=Math.max(save.wins,data.wins)
 merged.history=[...new Set([...save.history,...(data.history||[])])].filter(id=>bank.some(q=>q.key===id)).slice(0,200)
 save=merged;persist();trophies()
 }catch{$('status').textContent='Please choose a saved game file.'}
}

const photos=new Map()
function loadPictures(files){
 for(const file of files){
  if(!/^image\/(jpeg|png|webp|gif|avif)$/i.test(file.type))continue
  const name=norm(file.name.replace(/\.[^.]+$/,''))
  if(photos.has(name))URL.revokeObjectURL(photos.get(name))
  photos.set(name,URL.createObjectURL(file))
 }
 const matches=bank.filter(q=>q.type=='Characters'&&photos.has(norm(q.choices[0])))
 if(!matches.length){$('status').textContent='No names matched. Try a file named after a character.';return}
 pool=matches.map(q=>({...q,key:'pic'+q.key,text:'Who is this?',photo:photos.get(norm(q.choices[0]))}))
 selected=null;typed=false;next()
}
