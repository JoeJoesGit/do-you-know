const key='movie-show-preview-2',original='movie-show-v1'
let save={wins:0,movies:{},types:{},recent:[],history:[],flags:[],motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,autoTheme:true,sound:true}
try{
 const own=localStorage.getItem(key)
 const data=JSON.parse(own||localStorage.getItem(original))
 if(data)Object.assign(save,data)
 if(!own)save.sound=true
}catch{
 // Set an unreadable save aside, so the next star doesn't overwrite it.
 try{
  const unreadable=localStorage.getItem(key)
  if(unreadable)localStorage.setItem(key+'-unreadable',unreadable)
 }catch{}
}
// Ask the browser not to clear this site when the device runs low on space.
navigator.storage?.persist?.().catch(()=>{})
save.likes??=[]
delete save.count
let storageOK=true
window.addEventListener('storage',e=>{
 if(e.key===key&&e.newValue){
  Object.assign(save,JSON.parse(e.newValue))
  $('stars').textContent=save.wins
  if(document.body.dataset.view==='case'&&!$('award').open)trophies()
 }
})
// A phone can freeze this tab while another one earns stars. Catch up first.
document.addEventListener('visibilitychange',()=>{
 if(document.hidden||!storageOK)return
 try{Object.assign(save,JSON.parse(localStorage.getItem(key)))}catch{}
 if($('stars'))$('stars').textContent=save.wins
})
window.addEventListener('pageshow',e=>{
 if(e.persisted){
  try{Object.assign(save,JSON.parse(localStorage.getItem(key)))}catch{}
  if(document.body.dataset.view==='play')$('stars').textContent=save.wins
  else home()
 }
})
function persist(){
 try{localStorage.setItem(key,JSON.stringify(save))}
 catch{storageOK=false;if($('notice'))$('notice').textContent='Storage unavailable. Save a copy in Settings.'}
 saveSoon()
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
addPictures()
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
// ---- the phone's Back button ----
// Every screen has its own place in the browser's history, so Back returns to
// the screen before and leaves the game only from the home page. A menu has a
// name and a way to draw it again. Opening one that he came through goes back to
// it, so no screen is ever listed twice. A round has no name: all its questions
// are one screen, kept exactly as it was while he looks at another.
let screens=[],here=-1,moving=0
history.scrollRestoration='manual'
const depth=()=>history.state?.depth||0
if(!history.state)history.replaceState({depth:0},'')
// Something about to happen in a round, such as the Next button appearing.
let delay,waiting=null
function later(action,ms){
 waiting=action
 delay=setTimeout(()=>{waiting=null;action()},ms)
}
function stopWaiting(){
 clearTimeout(delay)
 waiting=null
}
function leaveScreen(){
 const s=screens[here]
 if(!s)return
 s.scroll=scrollY
 if(s.redraw)return
 if(typeof pauseDash==='function'&&$('dash')&&round.seconds&&!round.paused)pauseDash()
 s.nodes=[...app.childNodes]
 s.waiting=waiting
 s.game={selected,pool,q,options,done,trail,position,movieRound,journey}
 s.round=typeof round==='object'?round:null
}
function placeScreen(s){
 let i=s.name?screens.slice(0,here+1).findIndex(x=>x.name===s.name):-1
 if(i<0)i=!s.name&&screens[here]&&!screens[here].name?here:here+1
 if(i!==here)leaveScreen()
 if(i>here)screens.length=i
 here=i
 screens[i]=s
}
function returnTo(i){
 leaveScreen()
 here=i
 const s=screens[i]
 if(s.redraw)s.redraw()
 else{
  ({selected,pool,q,options,done,trail,position,movieRound,journey}=s.game)
  if(s.round)round=s.round
  dress(s.view,s.m)
  app.replaceChildren(...s.nodes)
  $('stars').textContent=save.wins
  document.querySelector('.sound').outerHTML=soundButton()
  s.waiting?.()
 }
 window.scrollTo(0,s.scroll||0)
}
// Bring the browser's history in line with the screens. An open trophy or
// picture counts as one more, so that Back closes it. Going back takes a moment,
// and popstate finishes the job.
function settle(){
 if(Date.now()-moving<1000)return
 const open=$('award').open&&navigator.userActivation?.hasBeenActive!==false
 const want=here+(open?1:0)
 if(open)screens.length=want
 if(depth()>want){
  moving=Date.now()
  history.go(want-depth())
 }
 while(depth()<want)history.pushState({depth:depth()+1},'')
}
$('award').addEventListener('close',settle)
window.addEventListener('popstate',e=>{
 if(location.search)keepAddress()
 if(moving){moving=0;return settle()}
 // The address was changed by hand. Start over from here.
 if(!e.state){
  history.replaceState({depth:0},'')
  screens=[];here=-1
  return home()
 }
 if($('award').open)$('award').close()
 if(depth()!==here&&screens[depth()])returnTo(depth())
 settle()
})
function dress(view,m){
 if(typeof leaveStudio==='function')leaveStudio()
 stopWaiting()
 if($('award').open)$('award').close()
 document.body.classList.toggle('off',!save.motion)
 document.body.dataset.view=view
 if(view!=='home'&&view!=='movie'&&!(movieRound&&['play','complete'].includes(view)))rotateIfDue()
 stage(m)
 if(typeof movieBackdrop==='function')movieBackdrop(view,m)
}
// A menu gives its name and how to draw it again. See the Back button above.
function page(content,view='menu',m=null,name='',redraw=null){
 placeScreen({name,redraw,view,m})
 dress(view,m)
 app.innerHTML=`<nav>${view==='home'?'<button onclick="trophies()">'+piece(6)+' Trophies</button>':'<button onclick="home()">'+glyph('back')+' Home</button>'}
 <span class="score">${piece(7)}<span id="stars">${save.wins}</span></span>${soundButton()}<button aria-label="Settings" onclick="settings()">${glyph('gear')}</button></nav>
 <div id="notice">${storageOK?'':'Storage unavailable. Save a copy in Settings.'}</div>${content}`
 window.scrollTo(0,0)
 settle()
}
const modes=[
 ['Pick a Movie','pick()'],['Voice Actors',"play('Voices')"],['Picture Quiz',"pictureMenu()"],
 ['Who Said It?',"play('Quotes')"],['Characters',"play('Characters')"],['Surprise Me!','play()'],['Movie Scenes',"play('Scenes')"]
]
function modeTiles(items,extra=''){
 return `<section class="modes ${extra}">${items.map(([name,action,color,icon,mark=''])=>`<button class="tile t${color}" onclick="${action}">${piece(icon)}<span>${name}</span><b aria-hidden="true">›</b>${mark}</button>`).join('')}</section>`
}
function quizTiles(order){
 return modeTiles(order.map(i=>[...modes[i],i,i===6?8:i]))
}
function home(){
 rotateIfDue()
 const bulbs=Array.from({length:19},(_,i)=>'<i style="--i:'+i+'"></i>').join('')
 const order=orbit?[0,2,1,4,3,6,5]:[0,1,2,3,4,6,5]
 page(`<header><div class="logo">
 <div class="bulbs">${bulbs}</div>
 <h1><small>WILLIAM,</small><strong>DO YOU KNOW?!</strong></h1>
 <div class="bulbs">${bulbs}</div></div>${premiereTicket()}</header>
 ${typeof studioLinks==='function'?studioLinks():quizTiles(order)}
 ${themePicker()}`,'home',null,'home',home)
}
function movieQuestions(id){
 return bank.filter(x=>x.m.id===id&&!x.guess)
}
function playable(items){
 const held=new Set(save.flags.map(r=>r.key))
 const available=items.filter(x=>!held.has(x.key))
 return available.length?available:items
}
function movie(id){
 const m=library[id],items=movieQuestions(id),types=[...new Set(items.map(q=>q.type))]
 page(`<section class="card"><h1>${m.name}</h1><button class="prime" onclick="play('',${id})">Play all questions (${playable(items).length})</button><div class="list">${types.map(t=>`<button onclick="play('${t}',${id})">${t} (${playable(items.filter(x=>x.type===t)).length})</button>`).join('')}</div>${favoriteButton(m)}</section><button onclick="pick(true)">Change movie</button>`,'movie',m,'movie '+id,()=>movie(id))
}
let pool,q,options,done,selected,trail=[],position=-1
function play(type,id){
 selected=id
 pool=(id==null?bank:movieQuestions(id)).filter(x=>!type||x.type===type)
 beginRound()
}
// Each dealt question owns its credit flag, even when retried via Previous.
// Only starting a new round resets the set of dealt questions.
let movieRound=false
// The chain or similarities being played, from connections.js. That file loads
// only for devices with the private link.
let journey=null
function beginRound(fromMovie=selected!=null&&selected>=0){
 journey=null
 movieRound=fromMovie
 trail=[]
 position=-1
 trackRound(pool)
 next()
}
function revisit(index){
 if(index<0||index>=trail.length)return
 position=index
 q=trail[index].q
 options=trail[index].options
 done=false
 draw()
}
function previousButton(){
 return `<button id="previous" onclick="revisit(position-1)" ${position===0?'disabled':''}>&lsaquo; Previous</button>`
}
function remaining(items){
 const dealt=new Set(trail.map(turn=>turn.q.key))
 return playable(items).filter(item=>!dealt.has(item.key))
}
function roundComplete(){
 const moviePool=selected>=0&&selected!=null?movieQuestions(selected):[]
 const more=remaining(moviePool).length
 const count=trail.length
 page(`<section class="card"><h1>Round complete!</h1>
 <p>${count} ${count===1?'question':'questions'} · ${trail.filter(turn=>turn.credited).length} correct</p>
 ${more?`<div class="row"><button class="prime" onclick="pool=movieQuestions(selected);next()">More from ${library[selected].name} (${more})</button></div>`:''}
 <div class="row"><button class="${more?'':'prime'}" onclick="pick()">Pick a Movie</button><button onclick="play()">Surprise Me!</button></div>
 <div class="row"><button class="small" onclick="revisit(position)">‹ Previous</button><button class="small" onclick="beginRound(movieRound)">Play again</button></div>
 </section>`,'complete',q?.m)
}
// ---- keeping similar questions apart ----
// "Who voices Flik?", "Which character does Dave Foley voice?" and Flik's picture
// are nearly one question. Names in the question and its answer show what it is
// about, so nothing needs tagging by hand when a movie is added.
const plainWords=new Set(['The','Mr','Mrs','Dr','Young','Adult'])
function topics(x){
 if(!x.topics){
  const text=x.text.replace(/^\S+/,'')+' '+x.choices[0]
  const names=(text.match(/\p{Lu}[\p{L}ʻ]+|\d+/gu)||[]).filter(w=>!plainWords.has(w))
  x.topics={names:[...new Set(names)],style:[x.type,x.text.split(' ').slice(0,2).join(' '),'movie '+x.m.id]}
 }
 return x.topics
}
const farApart=4
// Pick the question whose names, style and movie have rested the longest for how
// many are left. Earlier rounds count too, since he may switch question types.
function pickNext(deck){
 const known=new Map([...bank,...pool].map(x=>[x.key,x]))
 const ago=new Map(),left=new Map()
 save.recent.slice(-40).reverse().forEach((k,i)=>{
  const x=known.get(k)
  if(x)for(const t of [...topics(x).names,...topics(x).style])if(!ago.has(t))ago.set(t,i+1)
 })
 for(const x of deck)for(const t of [...topics(x).names,...topics(x).style])left.set(t,(left.get(t)||0)+1)
 const rest=x=>Math.min(...topics(x).names.map(t=>ago.get(t)??Infinity))
 function score(x){
  let s=1
  for(const t of [...topics(x).names,...topics(x).style]){
   const n=left.get(t)
   if(n<deck.length&&ago.has(t))s=Math.min(s,ago.get(t)*n/deck.length)
  }
  // Names matter most. A question about someone he just had only comes up last.
  return s+Math.min(rest(x),farApart)
 }
 const best=items=>items.map(x=>[x,score(x)]).reduce((a,b)=>b[1]>a[1]?b:a)[0]
 const order=new Map(save.recent.map((k,i)=>[k,i]))
 // Oldest first, so the ones he had longest ago win a tie.
 function longestAgo(){
  const seen=deck.filter(x=>order.has(x.key)).sort((a,b)=>order.get(a.key)-order.get(b.key))
  return best(seen.slice(0,Math.ceil(seen.length/2)))
 }
 const unseen=deck.filter(x=>!order.has(x.key))
 if(unseen.length){
  const fresh=best(mix(unseen))
  if(rest(fresh)>=farApart||unseen.length===deck.length)return fresh
  // Only the same few names are new. Space them out with ones he has had.
  const old=longestAgo()
  return rest(old)>rest(fresh)?old:fresh
 }
 return longestAgo()
}
function next(){
 if(position+1<trail.length)return revisit(position+1)
 const deck=remaining(pool)
 if(!deck.length)return journey?.kind==='chain'?chainFinale():journey?similarDone():roundComplete()
 q=journey?.kind==='chain'?pool.find(x=>deck.includes(x)):pickNext(deck)
 save.recent=[...save.recent.filter(x=>x!=q.key),q.key].slice(-bank.length)
 persist()
 options=q.all?mix([...q.all,...q.choices.slice(1)]):mix([q.choices[0],...mix(q.choices.slice(1)).slice(0,3)])
 trail.push({q,options,credited:false})
 revisit(trail.length-1)
 trackTurn('seen')
}
function draw(){
 let picture=q.pair?`<div class="pair">${q.pair.map(m=>moviePoster(m)).join('')}</div>`:q.heading?'':realPicture(q)
 const faces=q.heading?[]:answerFaces(q,options)
 if(q.photo)picture='<img class="clue" alt="Mystery character" src="'+q.photo+'">'
 if(q.clue!=null)picture=`<button class="clue" aria-label="Enlarge picture. ${q.alt}" onclick="enlarge()" style="${clueStyle(q.clue,q.atlas)}"></button>`
 const poster=!picture&&!q.guess&&!q.heading&&!q.photo&&typeof miniPoster==='function'?miniPoster(q.m):''
 page(`${journey?journeyTop():''}<article class="board ${picture?'visual':''}">${picture}<div><h2>${poster}${q.heading||(q.guess?'Name the Movie':q.m.name)}</h2><div class="question">${q.text}</div></div></article>
 <div class="result"><div id="feedback" role="status"></div></div>
 <div class="answers ${q.posters?'posters':''}">${options.map((a,i)=>`<button class="answer" onclick="check(options[${i}],this)"><b>${'ABCDEF'[i]}</b>${q.posters?moviePoster(movieNamed(a)):''}${faces[i]?'<img class="face" alt="" '+realImage(faces[i])+'>':''}<span>${q.posters?shortName(a):a}</span></button>`).join('')}</div>
 <footer id="actions">${previousButton()}
 <button onclick="finish(false)">Show answer</button><button onclick="next()">Skip ›</button></footer>
 <div id="reviewLink"></div>
 ${selected!=null?'<button class="small" onclick="pick(true)">Change movie</button>':q.clue!=null?'<button class="small" onclick="pictureMenu()">Picture rounds</button>':''}`,'play',q.guess||q.heading?null:q.m)
}
function mark(btn,yes){
 btn.classList.add(yes?'correct':'wrong')
 btn.disabled=true
 btn.querySelector('b').innerHTML=glyph(yes?'yes':'no')
 btn.setAttribute('aria-label',btn.textContent+(yes?', correct':', try another'))
}
const isRight=a=>q.all?q.all.includes(a):a===q.choices[0]
function check(a,btn){
 if(done)return
 if(isRight(a)){
  // Some questions have more than one right answer to find.
  const left=q.all?q.all.length-document.querySelectorAll('.answer.correct').length-1:0
  if(!left)return finish(true,btn)
  mark(btn,true)
  sfx('tap')
  $('feedback').className='right'
  $('feedback').innerHTML=glyph('yes')+(left===1?'Yes! One more':'Yes! '+left+' more')
  return
 }
 mark(btn,false)
 trail[position].miss=a
 trackPick(a)
 reviewLink()
 $('feedback').className='retry'
 $('feedback').innerHTML=glyph('no')+'Try another one, William!'
 sfx('miss')
}
function finish(win,btn){
 if(done)return
 done=true
 const before=medals()
 const turn=trail[position]
 const earned=win&&!turn.credited
 trackTurn(win?'right':'show')
 if(earned){
  turn.credited=true
  save.wins++
  for(const [map,k] of [[save.movies,q.m.name],[save.types,q.type]])map[k]=(map[k]||0)+1
  if(!q.photo)save.history=[q.key,...save.history.filter(k=>k!==q.key)].slice(0,200)
  persist()
  $('stars').textContent=save.wins
 }
 if(win)sfx('correct')
 const unlocked=medals().filter((a,i)=>a.level>before[i].level)
 $('feedback').className='right'
 $('feedback').innerHTML=win?glyph('yes')+'You got it!'+(earned?'<span class="bonus">+1 star</span>':''):'Here’s the answer'
 document.querySelectorAll('.answer').forEach((b,i)=>{
  if(isRight(options[i])&&!b.classList.contains('correct'))mark(b,true)
  b.disabled=true
 })
 if(win)fire(btn)
 if(earned)sendStar(btn)
 if(q.heading)$('feedback').insertAdjacentHTML('afterend',afterNote())
 else $('feedback').insertAdjacentHTML('afterend',youtubeLink(q))
 if(journey)journeyStep()
 $('reviewLink').replaceChildren()
 $('actions').innerHTML=''
 later(()=>{
  const label=position+1<trail.length||remaining(pool).length?'Next question ›':'Finish round ›'
  $('actions').innerHTML=previousButton()+'<button class="prime" id="next" onclick="next()">'+label+'</button><button onclick="trophies()">Trophies</button>'
  reviewLink()
  if(unlocked.length)celebrate(unlocked)
  else $('next').scrollIntoView({block:'nearest',behavior:save.motion?'smooth':'instant'})
 },win?1050:180)
}
function settingSwitch(name,label){
 return `<button class="settingSwitch" role="switch" aria-checked="${save[name]}" onclick="toggleSetting('${name}',this)">${label}<span aria-hidden="true"></span></button>`
}
function toggleSetting(name,button){
 save[name]=!save[name]
 button.setAttribute('aria-checked',String(save[name]))
 if(name==='autoTheme')themeDue=Date.now()+themeInterval
 document.body.classList.toggle('off',!save.motion)
 persist()
}
function settings(){
 rotateIfDue()
 page(`<h1>Settings</h1>${themePicker()}<section class="card">
 ${settingSwitch('autoTheme','Auto-change theme')}
 ${settingSwitch('motion','Motion and confetti')}
 <button onclick="flagList()">Questions to check (${save.flags.length})</button>
 <h2>Keep your trophies</h2><p>Progress is saved in this browser. Save a copy to bring your trophies to another device.</p>${savingStatus()}
 <div class="row"><button onclick="backup()">Save a copy</button><button onclick="$('file').click()">Load a copy</button></div><input hidden type="file" id="file" accept=".json" onchange="restore(this.files[0])">
 <h2>Custom picture round</h2><p>Choose pictures named after characters. They stay in this tab.</p><button onclick="$('pics').click()">Choose pictures</button><input id="pics" hidden multiple type="file" accept="image/*" onchange="loadPictures(this.files)"><p id="status"></p></section>`,'menu',null,'settings',settings)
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
 merged.likes=[...new Set([...save.likes,...(data.likes||[]).filter(k=>library.some(m=>'film:'+m.name===k)||families.some(g=>'series:'+g.name===k))])]
 for(const [id,points] of Object.entries(data.dashBest||{})){
  if(!/^[01]-[0-3]$/.test(id)||!Number.isInteger(points)||points<0||points>1000)continue
  merged.dashBest??={}
  merged.dashBest[id]=Math.max(merged.dashBest[id]||0,points)
 }
 merged.wins=Math.max(save.wins,data.wins)
 for(const r of data.flags||[]){
  if(validFlag(r)&&!merged.flags.some(f=>f.key===r.key))merged.flags.push(r)
 }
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
 selected=null;beginRound()
}
