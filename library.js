// When appending a batch to collection.js, move this marker to its first title.
// Leave it in place if the last batch is only a few days old.
const firstAddition='The Pebble and the Penguin'
const firstIndex=library.findIndex(m=>m.name===firstAddition)
const latest=new Set(firstIndex<0?[]:library.slice(firstIndex).map(m=>m.name))
// The seven days start over when a newer title joins the batch.
const launchKey='quiz-premiere:'+library.at(-1).name
let premiere=Date.now()
try{
 const saved=Number(localStorage.getItem(launchKey))
 if(saved>0&&saved<=premiere)premiere=saved
 else localStorage.setItem(launchKey,String(premiere))
}catch{}
const announcing=()=>latest.size>0&&Date.now()-premiere<7*86400000
const isLatest=m=>latest.has(m.name)
const badge='<b class="newTag"><em aria-hidden="true">★</em> NEW</b>'
// A little theater marquee that scrolls the names of what was just added.
function premiereTicket(){
 if(!announcing())return ''
 // Newest first. A big batch from one series shares a single line.
 const names=[...new Set(library.filter(isLatest).reverse().map(m=>{
  const mates=familyOf.get(m)?.entries.filter(isLatest).length
  return mates>3?mates+' '+familyOf.get(m).label+' movies':m.name
 }))],shown=names.slice(0,10)
 if(names.length>shown.length)shown.push('and '+(names.length-shown.length)+' more')
 const line=shown.map(n=>`<span>${escapeHTML(n)}</span>`).join('')
 // One short title still has to fill the sign.
 const length=shown.join('').length,copies=Math.ceil(45/length)
 const half=`<span class="reel">${line}</span>`+`<span class="reel again" aria-hidden="true">${line}</span>`.repeat(copies-1)
 return `<button class="premiere" onclick="pick(false,'New')" style="--roll:${Math.max(9,Math.round(length*copies*.17))}s">
 <strong>NEW!</strong>
 <span class="sign"><span class="roll">${half}${half.replaceAll('class="reel"','class="reel again" aria-hidden="true"')}</span></span></button>`
}
function mixLatest(){
 selected=-1
 pool=bank.filter(q=>isLatest(q.m)&&!q.guess)
 beginRound()
}
// A filter finds families. The latest shelf only includes the new members.
const families=[
 ['Toy Story',/^Toy Story/],['Shrek',/^(Shrek|Puss in Boots)/],['Ice Age',/^Ice Age/],
 ['Finding Nemo & Dory',/^Finding (Nemo|Dory)/],['The Incredibles',/^(The Incredibles|Incredibles 2)/],
 ['Madagascar',/Madagascar/],['Cars',/^Cars/],['Kung Fu Panda',/^Kung Fu Panda/],
 ['How to Train Your Dragon',/^(How to Train Your Dragon|Dragons:)/],['Despicable Me',/^(Despicable Me|Minions|Saturday Morning Minions)/],
 ['The Croods',/^The Croods/],['The Secret Life of Pets',/^The Secret Life of Pets/],
 ['Sing',/^Sing/],['SpongeBob SquarePants',/SpongeBob/],['My Little Pony: The Movie',/Pony/],
 ['Frozen',/^Frozen/],['Spider-Man',/Spider-Man/],['The Shaggy Dog',/^The Shaggy Dog/],
 ['Pixar shorts',/^(Luxo Jr|Geri’s Game|For the Birds|Piper|Bao|Pixar Short Films Collection)/],
 ['Monsters, Inc.',/^Monsters(, Inc| University)/],['Inside Out',/^Inside Out/],
 ['The Lion King',/^The Lion King/],['Open Season',/^Open Season/],
 ['Gnomeo & Juliet',/^(Gnomeo|Sherlock Gnomes)/],['LEGO',/^The LEGO/],
 ['Jumanji',/^(Jumanji|Zathura)/],['Grown Ups',/^Grown Ups/],['Happy Feet',/^Happy Feet/],
 ['Bambi',/^Bambi/],['Babe',/^Babe\b/],['Hotel Transylvania',/^Hotel Transylvania/],
 ['Night at the Museum',/^Night at the Museum/],['The Secret of NIMH',/^The Secret of NIMH/],
 ["Surf's Up",/^Surf['’]s Up/],['Ted',/^Ted(?: |$)/],
 ['Paul Blart: Mall Cop',/^Paul Blart/],['The Simpsons',/^The Simpsons/],
 ['Peanuts',/Peanuts|Charlie Brown/],['Angry Birds',/Angry Birds|Piggy Tales/],['Transformers',/Transformers|^Bumblebee$/],
 ['Scooby-Doo',/Scooby-Doo|^Scoob!/],['Rugrats',/^(The )?Rugrats|^All Grown Up!/],
 ['The Jungle Book',/^The Jungle Book/],['Garfield',/^Garfield/],
 ['Paddington',/^Paddington/],['Dumbo',/^Dumbo/],['Alvin and the Chipmunks',/^Alvin and the Chipmunks/],
 ['Cloudy with a Chance of Meatballs',/^Cloudy with a Chance of Meatballs/],
 ['A Goofy Movie',/Goofy Movie/],['The Smurfs',/^The Smurfs/],
 ['An American Tail',/^An American Tail/],['The Reef',/^The Reef/],
 ['All Dogs Go to Heaven',/^All Dogs Go to Heaven/]
].map(([name,re],id)=>({name,id,label:name==='Despicable Me'?'Despicable Me & Minions':name,entries:library.filter(m=>re.test(m.name))}))
const familyOf=new Map()
for(const g of families)for(const m of g.entries)familyOf.set(m,g)
const photosByMovie=[
 [/^Toy Story/,0],[/^Shrek/,4],[/^Ice Age/,9],[/^Finding Dory/,12],[/^Finding Nemo/,3,'animals'],
 [/^Madagascar/,5,'animals'],[/^Kung Fu Panda/,0,'animals'],[/^Sing/,1,'animals'],[/^Hoodwinked/,4],
 [/^Gnomeo/,2,'animals'],[/^Turning Red/,9,'animals'],[/^Zootopia/,12,'animals'],
 [/^Ratatouille/,15,'animals'],[/^Space Jam/,13],[/^The Lion King/,7,'animals'],
 [/^Soul/,2],[/^Luca/,3],[/^Aladdin/,5],[/^Up$/,6],[/^Inside Out/,11],
 [/^The Princess and the Frog/,14],[/^Tangled/,15],[/^Geri/,10]
]
function cover(m){
 if(posterOf(m))return unlock?'background-image:none':`background-image:url('${localPath(posterOf(m))}')`
 const entry=photosByMovie.find(([test])=>test.test(m.name))
 return entry?clueStyle(entry[1],entry[2])+';background-size:400% 400%':landscape(world(m))
}
function studio(m){
 if(/^(Shrek|Madagascar|Merry Madagascar|The Croods|Kung Fu Panda|How to Train Your Dragon|Captain Underpants)/.test(m.name))return 'DreamWorks'
 if(/^(Sing|The Secret Life of Pets|Despicable Me)/.test(m.name))return 'Illumination'
 return m.studio
}
function members(i){
 const entries=families[i].entries
 return filter==='New'&&!query?entries.filter(isLatest):entries
}
function favoriteButton(m,group){
 const id=group==null?'film:'+m.name:'series:'+families[group].name
 const liked=save.likes.includes(id)
 return `<button class="small" aria-pressed="${liked}" onclick="toggleFavorite(${m.id},${group??'null'},this)">${liked?'♥ In Favorites':'♡ Add to Favorites'}</button>`
}
function toggleFavorite(i,group,btn){
 const id=group==null?'film:'+library[i].name:'series:'+families[group].name
 save.likes=save.likes.includes(id)?save.likes.filter(k=>k!==id):[...save.likes,id]
 persist()
 btn.outerHTML=favoriteButton(library[i],group)
 sfx('tap')
}
function tileFor(m,group){
 const entries=group==null?[m]:members(group)
 const bundle=entries.length>1
 if(!bundle||!entries.includes(m))m=entries[0]
 if(bundle&&!posterOf(m))m=entries.find(posterOf)||m
 return `<button data-film="${m.id}" class="movie ${bundle?'bundle':''}" onclick="${bundle?'franchise('+group+')':'movie('+m.id+')'}">
 <i style="${cover(m)}" ${posterOf(m)&&unlock?realImage(posterOf(m)):''}>${announcing()&&entries.some(isLatest)?badge:''}</i>${bundle?'<small>'+entries.length+' titles</small>':''}
 <span>${bundle?families[group].label:m.name}</span></button>`
}
let filter='All',query='',previous=0
function pick(back=false,shelf='All'){
 if(!back){query='';previous=0;filter=shelf}
 page(`${askButton()}<h1>Pick a Movie</h1><input id="search" placeholder="Movie or character" aria-label="Movie or character" oninput="showMovies()"><div class="row" id="filters"></div><div id="latestMix"></div><div class="list" id="movies"></div>`,'menu',null,'pick',()=>pick(true))
 $('search').value=query
 showMovies()
 window.scrollTo(0,previous)
}
function showMovies(){
 query=$('search').value
 const term=norm(query)
 if(!save.likes.length&&filter==='Favorites')filter='All'
 $('filters').innerHTML=['All','New','TV shows','Pixar','Disney','DreamWorks','Illumination','Pixar shorts','More movies',...(save.likes.length?['Favorites']:[])].map(x=>`<button class="small ${!term&&filter==x?'active':''}" onclick="filter='${x}';$('search').value='';showMovies()">${x==='New'&&!announcing()?'Latest':x}</button>`).join('')
 $('latestMix').innerHTML=!term&&filter==='New'?`<button class="prime" onclick="mixLatest()">Mix all ${latest.size} ${announcing()?'new':'latest'} titles</button>`:''
 const matches=new Set(term?bank.filter(q=>q.type==='Characters'&&norm(q.choices[0]).includes(term)).map(q=>q.m):[])
 if(!term&&filter==='Favorites'){
  $('movies').innerHTML=save.likes.map(id=>{
   const group=families.findIndex(g=>'series:'+g.name===id)
   const m=library.find(m=>'film:'+m.name===id)
   return group>=0?tileFor(families[group].entries[0],group):m?tileFor(m):''
  }).join('')||'<p style="grid-column:1/-1">Open a movie or series and tap ♡ Add to Favorites to put it here.</p>'
  return
 }
 const tiles=new Set()
 for(const m of library){
  const g=familyOf.get(m)
  if(term){
   if(norm(m.name).includes(term)||matches.has(m)||g&&norm(g.name).includes(term))tiles.add(m)
  }else if(filter==='All'||(filter==='New'&&isLatest(m))||studio(m)===filter){
   tiles.add(g||m)
  }
 }
 const sorted=[...tiles].sort((a,b)=>a.name.localeCompare(b.name))
 const html=sorted.map(x=>x.entries?tileFor(x.entries.find(m=>m.name===x.name)||x.entries[0],x.id):tileFor(x))
 $('movies').innerHTML=html.join('')||'<div style="grid-column:1/-1"><p>Try another title.</p>'+askButton(query.trim())+'</div>'
}
document.addEventListener('click',e=>{
 if(e.target.closest('#movies .movie'))previous=scrollY
},true)
function franchise(i){
 const g=families[i]
 const movies=members(i).slice().sort((a,b)=>a.name===g.name?-1:b.name===g.name?1:a.name.localeCompare(b.name))
 page(`<section class="card"><h1>${g.label}</h1>
 <button class="prime" onclick="playGroup(${i})">Mix all ${movies.length} titles</button>
 <div class="list">${movies.map(m=>`<button data-film="${m.id}" onclick="movie(${m.id})">${typeof miniPoster==='function'?miniPoster(m):''}${announcing()&&isLatest(m)?badge:''}${m.name}</button>`).join('')}</div>${favoriteButton(movies[0],i)}</section>
 <button onclick="pick(true)">Change movie</button>`,'movie',movies[0],'series '+i,()=>franchise(i))
}
function playGroup(i){
 selected=-1
 const entries=members(i)
 pool=bank.filter(q=>entries.includes(q.m)&&!q.guess)
 beginRound(true)
}
