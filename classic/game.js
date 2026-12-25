const app=document.querySelector('main'), $=id=>document.getElementById(id)
function mix(items){
 const a=[...items]
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
const library=[],bank=[]
for(const [studio,rows] of Object.entries(films))for(const line of rows.trim().split('\n')){
 const [name,emoji,roles,...facts]=line.trim().split('|')
 const m={name,emoji,studio,id:library.length,fav:/Toy Story|Shrek|Ice Age|Finding|Incredibles|Madagascar|Cars|Kung Fu|Dragon|Despicable|Croods|Pets|Sing|SpongeBob|Pony|Encanto|Frozen|Gnomeo|Hoodwinked|Kiki|Luca|Moana|Monsters|Totoro|Open Season|Piece by Piece|Pok.mon|Space Jam|Spider-Man|Spirited Away|Shaggy Dog|Zootopia/.test(name)||studio=='Pixar shorts'}
 library.push(m)
 const cast=roles?roles.split('/').map(pair=>pair.split(':')):[]
 function add(type,text,choices){
  bank.push({m,type,text,choices,key:name+'|'+text})
 }
 const live=/Jumanji|Shaggy Dog/.test(name)
 for(const [character,actor] of cast){
  const other=cast.filter(pair=>pair[0]!=character)
  add('Voices',live?'Who plays '+character+'?':'Who voices '+character+'?',[actor,...other.map(a=>a[1])])
  add('Characters','Which character does '+actor+(live?' play?':' voice?'),[character,...other.map(a=>a[0])])
 }
 for(const fact of facts){
  if(fact.startsWith('"')){
   const [,quote,choices]=fact.match(/^"(.+?[.!?]) (.+)$/)
   add('Quotes','Who said “'+quote+'”',choices.split('/'))
  }else{
   const [text,choices]=fact.split('?')
   add('Scenes',text+'?',choices.split('/'))
  }
 }
}
let save={wins:0,movies:{},types:{},recent:[],motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,count:4,sound:false}
const key='movie-show-v1'
try{Object.assign(save,JSON.parse(localStorage.getItem(key)))}catch{}
function persist(){try{localStorage.setItem(key,JSON.stringify(save))}catch{$('notice')?.replaceChildren('Storage unavailable. Save a copy in Settings.')}}
function page(body,front=false){
 document.body.classList.toggle('off',!save.motion)
 app.innerHTML=`<nav>${front?'<button onclick="trophies()">'+icon('trophy')+' My trophies</button>':'<button onclick="home()">‹ Home</button>'}
 <span class="score">${icon('star')} ${save.wins}</span><button aria-label="Settings" onclick="settings()">${icon('settings')}</button></nav>
 <div id="notice"></div>${body}`
 window.scrollTo(0,0)
}
function home(){
 theme()
 const tiles=[['movie','Pick a Movie','','pick()'],['mic','Voice Actors','pink',"play('Voices')"],['quote','Who Said It?','violet',"play('Quotes')"],['scene','Movie Scenes','green',"play('Scenes')"],['star','Characters','orange',"play('Characters')"],['dice','Surprise Me!','gold','play()']]
 page(`<div class="hero"><h1>WILLIAM,<strong>DO YOU KNOW?!</strong></h1>${host}</div><h2 class="prompt">Pick a way to play!</h2>
 <div class="grid">${tiles.map(([i,t,c,f])=>`<button class="tile ${c}" onclick="${f}">${icon(i)}${t}</button>`).join('')}</div>`,true)
}
let filter='Favorites'
function pick(){
 theme()
 page(`<h1>Pick a Movie</h1><input id="search" placeholder="Search movies" aria-label="Search movies" oninput="showMovies()"><div class="row" id="filters"></div><div class="list" id="movies"></div>`)
 showMovies()
}
function showMovies(){
 const term=norm($('search').value)
 $('filters').innerHTML=['Favorites','All',...Object.keys(films)].map(x=>`<button class="small ${!term&&filter==x?'active':''}" onclick="filter=this.textContent;$('search').value='';showMovies()">${x}</button>`).join('')
 $('movies').innerHTML=library.filter(m=>term?norm(m.name).includes(term):filter=='All'||filter==m.studio||filter=='Favorites'&&m.fav).sort((a,b)=>a.name.localeCompare(b.name)).map(m=>`<button class="movie" onclick="movie(${m.id})"><i>${m.emoji}</i>${m.name}<b style="background:linear-gradient(to right,${palette(m).map((v,i)=>v+' '+i*20+'% '+(i+1)*20+'%').join(',')})"></b></button>`).join('')||'<p>Try another title.</p>'
}
function palette(m){
 if(/Finding|Mermaid/.test(m.name))return ['#042f6c','#0092d7','#70e9f5','#fffcd5','#ff761e']
 if(/Shrek|Croods/.test(m.name))return ['#315736','#86af38','#c9dc67','#fff1ae','#995c33']
 if(/Toy Story/.test(m.name))return ['#0752aa','#81d9ff','#ffdd43','#d14928','#8fa736']
 return [0,1,2,3,4].map((i)=>'hsl('+(m.id*47+i*28)+' 85% '+(40+i*8)+'%)')
}
function theme(m){
 setStage(m)
 document.body.classList.toggle('sea',!!m&&/Finding|Mermaid|SpongeBob|Moana|Luca/.test(m.name))
}
function movie(id){
 const m=library[id];theme(m)
 const modes=[...new Set(bank.filter(q=>q.m==m).map(q=>q.type))]
 page(`<h1>${m.emoji} ${m.name}</h1><div class="panel"><button class="gold" onclick="play('',${id})">Play all questions</button><div class="list">${modes.map(t=>`<button onclick="play('${t}',${id})">${t}</button>`).join('')}</div></div><button onclick="pick()">Change movie</button>`)
}
let pool,q,options,done,selected,typed=false,misses=[]
function play(type,id){
 selected=id
 pool=bank.filter(x=>(!type||x.type==type)&&(id==null||x.m.id==id))
 next()
}
function next(){
 const unseen=pool.filter(x=>!save.recent.includes(x.key))
 q=unseen.length?mix(unseen)[0]:pool.reduce((a,b)=>save.recent.indexOf(a.key)<save.recent.indexOf(b.key)?a:b)
 save.recent=[...save.recent.filter(x=>x!=q.key),q.key].slice(-bank.length)
 persist()
 done=false;misses=[]
 options=mix([q.choices[0],...mix(q.choices.slice(1)).slice(0,save.count-1)])
 theme(q.m)
 draw()
}
function draw(){
 page(`<div class="panel"><h2 style="color:#ffdd57">${q.m.emoji} ${q.m.name}</h2>${q.photo?'<img class="photo" alt="Mystery character" src="'+q.photo+'">':''}<div class="question">${q.text}</div><div id="feedback" aria-live="polite"></div></div>
 ${typed?'<form onsubmit="event.preventDefault();check($(\'entry\').value)"><input id="entry" autocomplete="off" placeholder="Your answer" required aria-label="Your answer"> <button class="gold">Check</button></form>':'<div class="answers">'+options.map((a,i)=>`<button class="answer ${['','pink','green','violet'][i]}" ${misses.includes(a)?'disabled':''} onclick="check(options[${i}],this)">${a}</button>`).join('')+'</div>'}
 <div class="row"><button class="small" onclick="typed=!typed;draw()">${typed?'Show choices':'Type answer'}</button><button class="small" onclick="finish(false)">Show answer</button><button class="small" onclick="next()">Skip ›</button></div>
 ${selected!=null?'<br><button onclick="pick()">Pick a Movie</button>':''}`)
}
function norm(s){return s.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g,'')}
function check(a,btn){
 if(done)return
 if(norm(a)==norm(q.choices[0])||norm(a)==norm(q.choices[0].replace(/^(a|an|the|young|adult) /i,'')))return finish(true)
 if(btn){btn.disabled=true;misses.push(a)}
 $('feedback').innerHTML='<strong>Try again, William!</strong>'
}
const medals=()=>[
 ['🌟','First Star',save.wins,1,'right'],
 ['🍿','Movie Explorer',Object.keys(save.movies).length,5,'movies'],
 ['🎙️','Voice Detective',save.types.Voices||0,10,'voice answers'],
 ['💬','Quote King',save.types.Quotes||0,5,'quotes'],
 ['🎬','Scene Expert',save.types.Scenes||0,10,'scenes'],
 ['🎭','Cast Champion',save.types.Characters||0,10,'characters'],
 ['🏆','Movie Legend',save.wins,100,'right'],
 ...['Toy Story','Finding','Shrek','Cars','Ice Age','Madagascar','Sing','Kung Fu Panda','The Croods','Despicable Me','Frozen','How to Train Your Dragon','The Secret Life of Pets','The SpongeBob','My Little Pony','The Incredibles'].map(t=>[library.find(m=>m.name.startsWith(t)).emoji,t=='Finding'?'Ocean Expert':t=='The SpongeBob'?'Bikini Bottom Star':t+' Fan',Object.entries(save.movies).reduce((n,[k,v])=>n+(k.startsWith(t)?v:0),0),10,'right'])
]
function finish(win){
 if(done)return
 done=true
 const before=medals()
 if(win){
  save.wins++
  for(const [map,k] of [[save.movies,q.m.name],[save.types,q.type]])map[k]=(map[k]||0)+1
  persist()
 }
 const unlocked=medals().filter((a,i)=>a[2]>=a[3]&&before[i][2]<a[3])
 page(`<div class="panel"><h2 class="win">${win?['You got it, William!','That’s right!','Movie magic!'][save.wins%3]:'Here’s the answer'}</h2><p>${q.m.name}</p><p>${q.text}</p><h2>${q.choices[0]}</h2>${unlocked.map(a=>'<p>New trophy! '+a[0]+' '+a[1]+'</p>').join('')}</div>
 <div class="row"><button class="gold" onclick="next()">Next question ›</button><button onclick="pick()">Pick a Movie</button></div><p><button onclick="trophies()">🏆 My trophies</button></p>`)
 if(win&&save.motion)for(let i=0;i<44;i++){
 const e=document.createElement('i');e.className='party';e.style.cssText='left:'+Math.random()*98+'%;background:'+['#ff6082','#5cecff','#ffe351','#a4ff45'][i%4]+';animation-delay:'+Math.random()*.5+'s';app.append(e);setTimeout(()=>e.remove(),2700)
 }
}
function trophies(){
 theme()
 const items=medals()
 page(`<h1>William’s trophies</h1><h2>${items.filter(a=>a[2]>=a[3]).length} of ${items.length} collected</h2><button class="small" style="margin:auto" onclick="backup()">Save a copy</button><div class="list">${items.map(([pic,title,n,goal,unit])=>`<div class="medal ${n>=goal?'earned':''}"><span>${pic}</span>${title}<progress value="${n}" max="${goal}"></progress><small>${n>=goal?'Collected!':n+' / '+goal+' '+unit}</small></div>`).join('')}</div>`)
}
function settings(){
 theme()
 page(`<h1>Settings</h1><div class="panel">Answer choices<div class="row">${[2,3,4].map(n=>`<button class="${n==save.count?'active':''}" onclick="save.count=${n};persist();settings()">${n}</button>`).join('')}</div><label><input type="checkbox" ${save.motion?'checked':''} onchange="save.motion=this.checked;persist();settings()"> Animations and confetti</label>
 <h2>Keep your trophies</h2><p class="muted">Your stars and trophies stay in this browser. Save a copy to bring them to another phone.</p><div class="row"><button onclick="backup()">Save a copy</button><button onclick="$('file').click()">Load a copy</button></div><input hidden type="file" id="file" accept=".json" onchange="restore(this.files[0])"><h2>Picture round</h2><p class="muted">Choose pictures named after characters, such as Woody.jpg. They stay in this tab.</p><button onclick="$('pics').click()">Choose pictures</button><input id="pics" hidden multiple type="file" accept="image/*" onchange="loadPictures(this.files)"><p id="status"></p></div>`)
}
function backup(){
 const link=document.createElement('a');link.download='William-'+save.wins+'-stars.json';link.href=URL.createObjectURL(new Blob([JSON.stringify({game:key,...save})],{type:'application/json'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
}
async function restore(file){
 if(!file)return
 try{
 const data=JSON.parse(await file.text())
 if(data.game!=key||!Number.isSafeInteger(data.wins)||data.wins<0)throw Error()
 const merged=JSON.parse(JSON.stringify(save))
 for(const k of ['movies','types'])for(const [name,n] of Object.entries(data[k])){
 if(!Number.isSafeInteger(n)||n<0||n>data.wins||name in Object.prototype)throw Error()
 merged[k][name]=Math.max(merged[k][name]||0,n)
 }
 merged.wins=Math.max(save.wins,data.wins)
 save=merged;persist();trophies()
 }catch{$('status').textContent='Please choose a saved game file.'}
}
home()
