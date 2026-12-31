// Loaded after the movie library is available. Only request art as needed.
const still=n=>'stills/'+n+'.webp'
const artURL=file=>unlock?lockedURL(file):Promise.resolve(localPath(file))
themes.length=0
const sceneThemes=[
 ['reef','Finding Nemo',30,'#20dbeb'],['ice','Frozen',107,'#9adbff'],
 ['lantern','Tangled',125,'#ffd583'],['valley','The Good Dinosaur',389,'#b9e670'],
 ['room','Toy Story',13,'#ffd047'],['rally','Cars',45,'#ff9675'],
 ['stage','Sing',214,'#a5ffff'],['candy','Wreck-It Ralph',151,'#f594d6'],
 ['bridge','Spirited Away',175,'#ffaca9'],['marigold','Coco',73,'#ffcd69'],
 ['swamp','Shrek',287,'#cee86a']
]
for(const [id,name,n,tint] of sceneThemes)themes.push({id,name,tint,layout:'palace',file:still(n),wide:'palace.webp',tall:'grand.webp'})
const presetTheme=applyTheme
// Horizontal framing for the full background and the portrait home scene.
// Keep both edges of the frame for two-shots like Woody and Buzz.
const sceneFrames={
 reef:[39,121],ice:[32,118],lantern:[50,108],valley:[50,105],
 room:[23,100],rally:[50,106],stage:[50,114],candy:[45,104],
 bridge:[28,110],marigold:[58,103],swamp:[40,119]
}
applyTheme=function(t){
 presetTheme(t)
 artURL(t.file).then(url=>{
  t.wide=t.tall=url
  if(activeTheme===t)presetTheme(t)
 }).catch(()=>{})
 document.body.classList.toggle('cinema',!!t.tint)
 document.body.style.setProperty('--trim',t.tint||'#fff')
 const [focus,scale]=sceneFrames[t.id]||[50,100]
 document.body.style.setProperty('--focus',focus+'%')
 document.body.style.setProperty('--scene-scale',scale+'%')
}
loadTheme()
function miniPoster(m){
 const file=real.posters[m.name]
 return file?`<img class="miniPoster" alt="" ${realImage(file)} onerror="this.remove()">`:''
}
let currentArt
function movieBackdrop(view,m){
 const scoped=m&&(view==='movie'||movieRound&&['play','complete'].includes(view))
 const frame=film=>real.stills[film.name]?.[0]
 const art=scoped&&(frame(m)||real.posters[m.name]||familyOf.get(m)?.entries.map(frame).find(Boolean))
 if(currentArt===art)return
 currentArt=art
 document.body.classList.remove('movieSet')
 document.body.style.removeProperty('--movie-bg')
 if(art)artURL(art).then(url=>{
  if(currentArt!==art)return
  document.body.style.setProperty('--movie-bg','url("'+url+'")')
  document.body.classList.add('movieSet')
 }).catch(()=>{})
}
// Capture before the library replaces the clicked tile.
document.addEventListener('click',event=>{
 const tile=event.target.closest('button[data-film]')
 if(!tile||!save.motion||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const film=library[Number(tile.dataset.film)]
 const rect=tile.getBoundingClientRect()
 const box=document.createElement('div')
 box.className='dvdOpen'
 box.setAttribute('aria-hidden','true')
 box.style.setProperty('--x',rect.left+rect.width/2-innerWidth/2+'px')
 box.style.setProperty('--y',rect.top+rect.height/2-innerHeight/2+'px')
 box.innerHTML='<div class="dvdTray"><i></i><div class="dvdCover"></div></div>'
 const cover=box.querySelector('.dvdCover')
 cover.textContent=film.name
 cover.insertAdjacentHTML('beforeend',miniPoster(film))
 document.body.append(box)
 setTimeout(()=>box.remove(),900)
},true)
// The new shows wear a NEW corner for seven days, counted on each device from
// the first time it sees them. For the next new show, change the key.
let showsSince=Date.now()
try{
 const showsKey='quiz-new-shows:Movie Chains',saved=Number(localStorage.getItem(showsKey))
 if(saved>0&&saved<=showsSince)showsSince=saved
 else localStorage.setItem(showsKey,String(showsSince))
}catch{}
const newCorner=()=>Date.now()-showsSince<7*86400000?'<i class="newCorner"><em>NEW</em></i>':''
function studioLinks(){
 const backdrop=activeTheme.tint?`<div class="homeScene" aria-hidden="true"><img ${realImage(activeTheme.file)} alt=""></div>`:''
 return backdrop+modeTiles([
  ['Pick a Movie','pick()',0,0],['Quiz Categories','quizCategories()',3,3],
  ['Game Shows','shows()',1,1,newCorner()],['Did You Know?','facts()',2,8]
 ],'hub')
}
function quizCategories(){
 const items=[1,2,3,4,6,5].map(i=>[...modes[i],i===5?7:i,i===6?8:i])
 page(`<h1>Quiz Categories</h1>${modeTiles(items)}`,'categories',null,'categories',quizCategories)
}
const programs=[
 ['The Big Reveal','Uncover a mystery picture',28,reveal],
 ['Find Them All','Find everyone from one movie',13,findAll],
 ['Finish the Line','Fill in the missing word',287,lines],
 ['Casting Call','Find both roles for one actor',175,casting],
 ['Perfect Pairs','Match each face to a movie',45,pairs],
 ['First to Last','Put movies in release order',389,timeline],
 ['Picture Dash','Play at your pace or race the clock',151,dashMenu]
]
const newShows=[
 ['Movie Chains','Hop from movie to movie',45,'chainMenu()'],
 ...(similarities.length?[['Similarities','Find what movies share',30,'playSimilar()']]:[])
]
let clockId,round={},decks={}
function leaveStudio(){clearInterval(clockId)}
function shows(){
 page(`<h1>Game Shows</h1><div class="programs">${newShows.map(([name,desc,n,go])=>`<button onclick="${go}"><img ${realImage(still(n))} alt=""><span>${name}<small>${desc}</small></span>${newCorner()}</button>`).join('')}${programs.map(([name,desc,n],i)=>`<button onclick="programs[${i}][3]()"><img ${realImage(still(n))} alt=""><span>${name}<small>${desc}</small></span></button>`).join('')}</div>`,'menu',null,'shows',shows)
}
function deal(name,items){
 if(!decks[name]?.length)decks[name]=mix(items)
 return decks[name].pop()
}
function showStage(i,html,name,redraw){
 if(i!==6||round.seconds==null)track('mode',i===7?'Did You Know?':programs[i][0])
 const bar=i===7?'<h2>Did You Know?</h2>':`<button class="small" onclick="shows()">‹ Shows</button><h2>${programs[i][0]}</h2>${i===6?'':`<button class="small" onclick="programs[${i}][3]()">Skip ›</button>`}`
 page(`<section id="studio"><div class="showbar">${bar}</div>
 <div id="set">${html}</div><div role="status" id="message"></div><div id="again"></div></section>`,'menu',null,name,redraw)
}
function msg(text){$('message').textContent=text}
function hit(btn){
 btn.classList.add('good')
 btn.disabled=true
 sfx('tap')
}
function miss(btn,tip='Try another one'){
 btn.classList.add('nope')
 msg(tip)
 sfx('miss')
}
function win(i,btn,text='You got it!'){
 if(round.finished)return
 round.finished=true
 for(const b of $('set').querySelectorAll('button'))b.disabled=true
 sfx('correct')
 fire(btn)
 save.wins++
 persist()
 $('stars').textContent=save.wins
 msg(text+'  +1 ★')
 $('again').innerHTML=`<button class="prime" onclick="programs[${i}][3]()">Play again ›</button> <button onclick="shows()">Shows</button>`
 $('again').scrollIntoView({block:'nearest'})
}
function choices(items,handler){
 return `<div class="six">${items.map((v,i)=>`<button onclick="${handler}(${i},this)">${v}</button>`).join('')}</div>`
}
function portrait(c){
 return `<img class="portrait" alt="" ${realImage(c.file)}>`
}

const sampled=["Toy Story","Shrek","Frozen","Finding Nemo","Monsters, Inc.","The Incredibles","Cars","The Lion King","Moana","Coco","Inside Out","Madagascar","Luca","Sing","Zootopia","Kung Fu Panda","Lilo & Stitch","Aladdin","My Neighbor Totoro (Disney dub)","Spirited Away (English dub)","Hercules","A Goofy Movie","Tangled","Beauty and the Beast","Ice Age","Brave","The Little Mermaid"]

const castCards=sampled.flatMap(title=>Object.entries(real.characters[title]).filter(([name])=>!['Simba','Mr. Incredible','Violet','Lumière','The Witch'].includes(name)).map(([name,file])=>({title,name,file})))
const cardFor=name=>castCards.find(c=>c.name===name)
const byFilm=title=>castCards.filter(c=>c.title===title)
const voiceSets=[
 ['Daveigh Chase','Lilo','Chihiro'],['Jason Marsden','Max','Haku'],['Susan Egan','Meg','Lin'],
 ['Josh Gad','Olaf','Chuck','The Angry Birds Movie'],['Jack Black','Po','Lenny','Shark Tale'],
 ['Steve Carell','Gru','Hammy','Over the Hedge','Despicable Me'],
 ['Robin Williams','Genie','Fender','Robots'],
 ['Danny DeVito','Phil','the Lorax','The Lorax'],['Reese Witherspoon','Rosita','Ginormica','Monsters vs. Aliens']
].filter(([,a,b,m,n])=>(!m||real.characters[m][b])&&(!n||real.characters[n][a]))
function casting(){
 const [actor,a,b,m,n]=deal('cast',voiceSets)
 const role=(name,title)=>title?{name,title,file:real.characters[title][name]}:cardFor(name)
 gridRound(3,`Which two characters does ${actor} voice?`,[role(a,n),role(b,m)],castCards.filter(c=>![a,b].includes(c.name)))
}
function findAll(){
 const title=deal('find',sampled.filter(t=>byFilm(t).length>=3))
 gridRound(1,'Find 3 from '+title,mix(byFilm(title)).slice(0,3),castCards.filter(c=>c.title!==title))
}
function gridRound(i,prompt,targets,others){
 const cards=mix([...targets,...mix(others).slice(0,9-targets.length)])
 round={cards,targets,i,count:0}
 showStage(i,`<h3>${prompt}</h3><div class="counter" id="found">0 of ${targets.length} found</div>
 <div class="nine">${cards.map((c,j)=>`<button onclick="selectCard(${j},this)">${portrait(c)}<span>${c.name}</span></button>`).join('')}</div>`)
}
function selectCard(j,b){
 const r=round,c=r.cards[j]
 if(!r.targets.includes(c)){b.disabled=true;return miss(b)}
 hit(b)
 msg('')
 $('found').textContent=++r.count+' of '+r.targets.length+' found'
 if(r.count===r.targets.length)win(r.i,b,r.targets.map(t=>t.name).join(' • '))
}
function pairs(){
 const left=mix(sampled).slice(0,4).map(t=>mix(byFilm(t))[0])
 const right=mix(left)
 round={count:0,selected:null}
 const column=(arr,side)=>arr.map((c,i)=>`<button data-side="${side}" data-index="${left.indexOf(c)}" onclick="pairTap(this)">${side?c.title:portrait(c)+`<span>${c.name}</span>`}</button>`).join('')
 showStage(4,`<h3>Match each character to a movie</h3><div class="pairs"><div>${column(left,0)}</div><div>${column(right,1)}</div></div>`)
 msg('Tap one from each side.')
}
function pairTap(b){
 const a=round.selected
 document.querySelectorAll('.nope').forEach(x=>x.classList.remove('nope'))
 if(!a||a.dataset.side===b.dataset.side){
  a?.classList.remove('chosen')
  round.selected=a===b?null:b
  if(round.selected)b.classList.add('chosen')
  msg(a===b?'Tap one from each side.':'Now tap the other side.')
  return
 }
 if(a.dataset.index!==b.dataset.index)return miss(b,'Try another match.')
 a.classList.remove('chosen')
 hit(a);hit(b)
 round.selected=null
 msg('A match!')
 if(++round.count===4)win(4,b,'All four pairs!')
}
// Six alternatives chosen from a similar group. Only one clownfish per group.
const casts=[
 'Elsa/Anna/Rapunzel/Belle/Ariel/Jasmine/Merida/Moana/Fiona',
 'Lilo/Chihiro/Mei/Satsuki/Boo/Giulia',
 'Aladdin/Eric/Flynn Rider/Hans/Kristoff/Adult Hercules',
 'Jafar/Gaston/Hades/Lord Farquaad/Scar/Syndrome/Tai Lung',
 'Lightning McQueen/Mater/Sally/Doc Hudson/Chick Hicks/Luigi',
 'Nemo/Dory/Gill/Flounder/Bruce/Crush/Sebastian/Peach',
 'Adult Simba/Alex/Scar/Mufasa/Diego/Tai Lung/Tigress',
 'Woody/Buzz Lightyear/Rex/Hamm/Mr. Potato Head/Slinky Dog/Bo Peep',
 'Joy/Sadness/Anger/Fear/Disgust/Bing Bong',
 'Manny/Po/Shifu/Sid/Donkey/Scrat/Pumbaa/Timon',
 'Gloria/Judy Hopps/Tigress/Rosita/Ash/Meena'
].map(x=>x.split('/').map(cardFor).filter(Boolean))
const mysteries=casts.flatMap(group=>group.map(c=>({c,group})))
function mystery(){
 const {c,group}=deal('mystery',mysteries)
 return {c,answers:mix([c,...mix(group.filter(a=>a!==c)).slice(0,5)]).map(a=>a.name)}
}
function reveal(){
 round={...mystery(),open:0,canGuess:false,qs:[]}
 showStage(0,`<div class="mosaic">${portrait(round.c)}<div class="panels">${Array.from({length:16},(_,i)=>`<button disabled aria-label="Panel ${i+1}" onclick="uncover(this)">${i+1}</button>`).join('')}</div></div><div id="clues"></div>`)
 clueQuestion()
}
function clueQuestion(){
 const r=round
 if(r.open===16&&r.canGuess)return guessNow()
 if(!r.qs.length)r.qs=mix(playable(bank.filter(x=>x.type==='Scenes'&&!x.guess&&x.choices.length>=4)))
 r.question=r.qs.pop()
 $('clues').innerHTML=`${r.canGuess?'<button class="prime" onclick="guessNow()">I know it!</button>':'<p class="hint">Answer to '+(r.open===16?'guess again':'uncover a panel')+'</p>'}<h3>${r.question.m.name}</h3><div>${r.question.text}</div>${choices(mix(r.question.choices.slice(0,4)),'clueAnswer')}<button class="small" onclick="clueQuestion()">Different question</button>`
 msg('')
}
function clueAnswer(i,b){
 if(b.textContent!==round.question.choices[0]){b.disabled=true;return miss(b)}
 hit(b)
 sfx('correct')
 fire(b)
 if(round.open===16){round.canGuess=true;return guessNow()}
 $('clues').innerHTML='<h3>Correct! Tap a panel to uncover it.</h3>'
 msg('')
 document.querySelectorAll('.panels button:not(.open)').forEach(x=>x.disabled=false)
}
function uncover(b){
 b.classList.add('open')
 document.querySelectorAll('.panels button').forEach(x=>x.disabled=true)
 round.open++
 round.canGuess=true
 sfx('tap')
 clueQuestion()
}
function guessNow(){
 const r=round
 if(!r.canGuess)return
 msg('')
 $('clues').innerHTML='<h3>Who is hiding?</h3>'+choices(r.answers,'solveReveal')+(r.open<16?'<button class="small" onclick="clueQuestion()">Keep uncovering</button>':'')
}
function solveReveal(i,b){
 if(!round.canGuess)return
 round.canGuess=false
 if(round.answers[i]!==round.c.name){
  $('clues').querySelectorAll('button').forEach(x=>x.disabled=true)
  miss(b,'Answer another question to guess again.')
  later(clueQuestion,1100)
  return
 }
 $('set').querySelectorAll('.panels button').forEach(x=>x.classList.add('open'))
 win(0,b,round.c.name+' from '+round.c.title+'!')
}

// Use the exact lines already in the player's library.
const blanks={
 beyond:'back/above/forever/away/around',
 swimming:'floating/paddling/splashing/diving/dancing',
 watching:'following/calling/helping/warning/asking',
 capes:'masks/gloves/boots/hats/belts',
 cook:'paint/dance/sing/bake/dream',
 king:'prince/queen/lion/chief/hero',
 melting:'waiting/fighting/staying/running/wishing',
 lever:'rope/handle/chain/switch/cord',
 onions:'apples/potatoes/olives/cabbages/pickles',
 waffles:'pancakes/muffins/cookies/toast/omelets',
 wave:'nod/clap/dance/laugh/sing',
 fluffy:'tiny/soft/pretty/silly/fuzzy',
 Goober:'Goose/Guppy/Gopher/Goblin/Grouper'
}
const lineBank=bank.filter(q=>q.type==='Quotes').flatMap(q=>{
 const quote=q.text.split('“')[1]?.split('”')[0]
 const word=Object.keys(blanks).find(w=>quote?.includes(w))
 return word?[{q,quote,word}]:[]
})
function lines(){
 const {q,quote,word}=deal('words',lineBank)
 const answers=mix([word,...blanks[word].split('/')])
 round={quote,word,answers}
 showStage(2,`<h3>${q.m.name}</h3><p>${q.choices[0]} says…</p><blockquote>“${quote.replace(word,'<u>_____</u>')}”</blockquote>${choices(answers,'wordTap')}`)
}
function wordTap(i,b){
 if(round.answers[i]!==round.word){b.disabled=true;return miss(b)}
 hit(b)
 document.querySelector('blockquote').textContent='“'+round.quote+'”'
 win(2,b)
}
const sequences=[
 ['Ice Age',['Ice Age: The Meltdown',2006],['Ice Age: Dawn of the Dinosaurs',2009],['Ice Age: Continental Drift',2012],['Ice Age: Collision Course',2016]],
 ['Shrek',['Shrek',2001],['Shrek the Third',2007],['Shrek Forever After',2010],['Puss in Boots',2011]],
 ['Madagascar',['Madagascar',2005],['Merry Madagascar',2009],['Madly Madagascar',2013],['Penguins of Madagascar',2014]]
]
function timeline(){
 const [title,...items]=deal('timeline',sequences)
 const order=mix(items.filter(([name])=>name!=='Shrek the Third')).slice(0,3).sort((a,b)=>a[1]-b[1])
 const cards=mix(order)
 if(cards.every((a,i)=>a===order[i]))cards.reverse()
 round={order,cards,count:0}
 showStage(5,`<h3>${title}</h3><p class="hint" id="instruction">Tap the title that came out first.</p>
 <ol class="timeline">${order.map((_,i)=>`<li ${i===0?'aria-current="step"':''}><div>${i+1}</div><span>${['First','Next','Last'][i]}</span></li>`).join('')}</ol>
 <div class="dates" id="titles">${cards.map(([name],i)=>`<button onclick="dateTap(${i},this)">${name}</button>`).join('')}</div>`)
}
function dateTap(i,b){
 const r=round,item=r.cards[i]
 if(r.finished||b.disabled)return
 if(item!==r.order[r.count])return miss(b,'That one comes later. Try another title.')
 $('titles').querySelectorAll('button').forEach(el=>el.classList.remove('nope'))
 hit(b)
 msg('')
 const slot=document.querySelector('.timeline [aria-current]')
 slot.removeAttribute('aria-current')
 const [name,year]=item
 const file=real.posters[name]
 slot.innerHTML=`<div>${file?`<img alt="${name}" ${realImage(file)}>`:name}</div><span>${year}</span>`
 slot.classList.add('filled')
 slot.nextElementSibling?.setAttribute('aria-current','step')
 if(++r.count===r.order.length){
  $('instruction').textContent='First to last'
  win(5,slot,'In order!')
 }else $('instruction').textContent=r.count===1?'What came next?':'Which came last?'
}
const dashLevels=[['No timer',0],['Easy',120],['Medium',75],['Hard',45]]
const dashPoints=[100,80,60,40,20,10]
const dashSize=10
let dashKind=0
function dashMenu(){
 round={type:dashKind}
 showStage(6,`<h3>What do you want to name?</h3>
 <div class="dates">${['Characters','Movies from scenes'].map((name,i)=>`<button class="${i===dashKind?'active':''}" aria-pressed="${i===dashKind}" onclick="dashType(this,${i})">${name}</button>`).join('')}</div>
 <h3>Choose your pace</h3><div class="six levels">${dashLevels.map(([name,sec],i)=>`<button onclick="startDash(${i})">${name}<small>${sec?clockLabel(sec):'Take your time'}</small></button>`).join('')}</div>
 <p class="hint">10 pictures · Up to 100 points each</p>`,'dash menu',dashMenu)
}
function dashType(btn,i){
 round.type=dashKind=i
 btn.parentElement.querySelectorAll('button').forEach(b=>{
  b.classList.toggle('active',b===btn)
  b.setAttribute('aria-pressed',String(b===btn))
 })
}
const sceneChoices=[
 ['Finding Nemo',28],['Toy Story',13],['Shrek',287],['Frozen',107],['The Good Dinosaur',389],['Cars',45],['Wreck-It Ralph',151],['Sing',214],['Spirited Away',175],['Ratatouille',61],['Coco',73],['Up',65],['Moana',115],['Tangled',125]
]
function dashCards(type){
 if(type)return mix(sceneChoices).slice(0,dashSize).map(([correct,n])=>({
  correct,image:`<img class="scenePhoto" ${realImage(still(n))} alt="Mystery movie">`,
  answers:mix([correct,...mix(sceneChoices.map(a=>a[0]).filter(x=>x!==correct)).slice(0,5)])
 }))
 const cards=[]
 for(const {c,group} of mix(mysteries)){
  if(cards.some(card=>card.correct===c.name))continue
  cards.push({correct:c.name,image:portrait(c),answers:mix([c,...mix(group.filter(a=>a!==c)).slice(0,5)]).map(a=>a.name)})
  if(cards.length===dashSize)break
 }
 return cards
}
function startDash(level,replay=false){
 const {type}=round
 const deck=replay?round.deck:dashCards(type)
 const seconds=dashLevels[level][1]
 round={type,level,deck,seconds,ms:seconds*1000,score:0,seen:0,paused:false}
 showStage(6,`<div class="dashbar"><strong id="score"></strong><button class="small" onclick="pauseDash()" id="pause">Pause</button></div><div id="dash"></div>`)
 nextDash()
}
function nextDash(){
 const r=round
 stopDashClock()
 if(r.seen>=r.deck.length)return endDash()
 const card=r.deck[r.seen++]
 Object.assign(r,card,{ready:false,busy:false,attempt:0})
 msg('')
 $('dash').innerHTML=card.image+choices(card.answers,'dashTap')+'<button class="small" onclick="nextDash()">Pass ›</button> <button class="small" onclick="endDash()">Finish</button>'
 const photo=$('dash').querySelector('img')
 photo.onload=()=>{if(r.correct===card.correct){r.ready=true;runClock()}}
 photo.onerror=()=>{if(photo.isConnected)msg('Picture unavailable. Tap Pass.')}
 dashScore()
}
function clockLabel(sec){
 return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')
}
function dashScore(){
 const r=round
 $('score').textContent=`${r.seen} / ${r.deck.length}  ·  ${r.score} pts`+(r.seconds?'  ·  '+clockLabel(Math.ceil(r.ms/1000)):'')
}
// Only count time while a picture is visible and accepting answers.
function stopDashClock(){
 leaveStudio()
 if(round.started!=null){
  round.ms=Math.max(0,round.ms-(performance.now()-round.started))
  round.started=null
 }
}
function runClock(){
 const r=round
 if(!r.seconds||r.paused||!r.ready||r.busy||r.finished)return
 r.started=performance.now()
 clockId=setInterval(()=>{
  const prev=r.ms
  const now=performance.now()
  r.ms=Math.max(0,r.ms-(now-r.started))
  r.started=now
  if(prev>10000&&r.ms<=10000)sfx('tap')
  if(Math.ceil(prev/1000)!==Math.ceil(r.ms/1000))dashScore()
  if(!r.ms)endDash()
 },100)
}
function pauseDash(){
 stopDashClock()
 round.paused=!round.paused
 $('dash').hidden=round.paused
 $('pause').textContent=round.paused?'Resume':'Pause'
 runClock()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&$('dash')&&!round.paused)pauseDash()})
function dashTap(i,b){
 const r=round
 if(!r.ready||r.busy||r.paused||b.disabled)return
 if(r.answers[i]!==r.correct){
  r.attempt++
  b.disabled=true
  return miss(b)
 }
 stopDashClock()
 if(r.seconds&&!r.ms)return endDash()
 const earned=dashPoints[r.attempt]
 r.score+=earned
 r.busy=true
 hit(b);sfx('correct');dashScore()
 msg(`+${earned} points!`)
 $('dash').querySelectorAll('button').forEach(x=>x.disabled=true)
 later(nextDash,750)
}
function endDash(){
 const r=round
 if(r.finished)return
 stopWaiting()
 stopDashClock()
 const bestKey=r.type+'-'+r.level
 save.dashBest??={}
 const old=save.dashBest[bestKey]||0
 const best=save.dashBest[bestKey]=Math.max(old,r.score)
 const perfect=r.score===dashSize*dashPoints[0]
 const headline=perfect?'Perfect round!':old&&best>old?'New personal best!':r.score?'Great job!':'Ready for another go?'
 $('set').innerHTML=`<section class="dashResult"><h3>${headline}</h3>
 <div class="bigPoints">${r.score.toLocaleString('en-US')} points</div>
 <p>${r.type?'Movie scenes':'Characters'} · ${dashLevels[r.level][0]}</p>
 <p>Personal best: ${best.toLocaleString('en-US')}<br>Maximum: 1,000 points</p></section>`
 if(r.score)win(6,$('set'),perfect?'You got them all on the first try!':'Round complete!')
 else{r.finished=true;msg('')}
 $('again').innerHTML=`<div class="dates"><button class="prime" onclick="startDash(round.level,true)">Try again · Same pictures</button><button onclick="startDash(round.level)">New pictures</button><button class="small" onclick="dashMenu()">Change category or pace</button></div>`
}
const linksByVoice=[
 ['Daveigh Chase','Lilo','Lilo & Stitch','Lilo_%26_Stitch','Chihiro','Spirited Away','Spirited_Away'],
 ['Jason Marsden','Max','A Goofy Movie','A_Goofy_Movie','Haku','Spirited Away','Spirited_Away'],
 ['Susan Egan','Meg','Hercules','Hercules_(1997_film)','Lin','Spirited Away','Spirited_Away'],
 ['Elle Fanning','Félicie','Leap!','Ballerina_(2016_film)','Mei','My Neighbor Totoro','My_Neighbor_Totoro'],
 ['Kirsten Dunst','young Anastasia','Anastasia','Anastasia_(1997_film)','Kiki','Kiki’s Delivery Service','Kiki%27s_Delivery_Service']
]
const studioFacts=[
 ['Finding Nemo','finding-nemo',27,'A real ride for Crush','The East Australian Current really exists. Sea turtles and fish travel in it, just like the turtles Marlin meets.','Crush EAC'],
 ['Finding Nemo','finding-nemo',30,'A field trip for jellyfish','The artists visited the jellyfish at Monterey Bay Aquarium to study how to bring the jellyfish scene to life.','jellyfish scene'],
 ['Cars','cars',45,'Where is Radiator Springs?','Pixar took road trips on Route 66 to design the town. The team imagined it somewhere between New Mexico and Arizona.','Radiator Springs'],
 ['Inside Out','inside-out',null,'Who decides what Riley forgets?','There are workers called the Forgetters in Long Term Memory. Their job is to clear out memories Riley no longer needs.','forgetters scene'],
 ['Ratatouille','ratatouille',60,'Beyond the kitchen','Pixar could have told almost the whole story in the kitchen. The artists kept taking us outside to show the world Remy wanted to join.','Paris rooftops']
]
function facts(){
 const item=deal('facts',[...linksByVoice,...studioFacts])
 if(item.length===6){
  const [title,path,num,headline,info,terms]=item
  const m=library.find(x=>x.name===title)
  const src=num?still(num):real.stills[title][0]
  showStage(7,`<div class="fact"><h3>${headline}</h3><img class="scenePhoto" ${realImage(src)} alt="${title}"><p>${info}</p><a href="https://www.pixar.com/${path}" target="_blank" rel="noopener">Source · Pixar ↗</a> · <a href="https://www.youtube.com/results?search_query=${encodeURIComponent(title+' '+terms+' Pixar official clip')}" target="_blank" rel="noopener">Find on YouTube ↗</a></div><button class="prime" onclick="facts()">Another fact ›</button> <button class="small" onclick="movie(${m.id})">Play ${title}</button>`)
  return
 }
 const [actor,a,m,urlA,b,n,urlB]=item
 const lookup=title=>library.find(x=>x.name===title||x.name.startsWith(title+' ('))
 const half=(role,title,url)=>{
  const film=lookup(title)
  const image=real.characters[film.name]?.[role]||real.posters[film.name]
  return `<div><button onclick="movie(${film.id})">${image?`<img ${realImage(image)} alt="">`:''}${title}</button><a target="_blank" rel="noopener" href="https://en.wikipedia.org/wiki/${url}">Cast source ↗</a></div>`
 }
 const video=encodeURIComponent(n+' '+b+' English dub '+actor+' official clip')
 showStage(7,`<div class="fact"><h3>One voice, two movies!</h3><p>${actor} is the speaking voice of ${a} in <strong>${m}</strong> and ${b} in the English dub of <strong>${n}</strong>.</p><div class="duo">${half(a,m,urlA)}${half(b,n,urlB)}</div><a target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${video}">Find ${b} on YouTube ↗</a></div><button class="prime" onclick="facts()">Another fact ›</button>`)
}
