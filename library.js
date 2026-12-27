// When appending a batch to collection.js, move this marker to its first title.
const firstAddition='Grown Ups'
const firstIndex=library.findIndex(m=>m.name===firstAddition)
const latest=new Set(firstIndex<0?[]:library.slice(firstIndex).map(m=>m.name))
const launchKey='quiz-premiere:'+firstAddition
let premiere=Date.now()
try{
 const saved=Number(localStorage.getItem(launchKey))
 if(saved>0&&saved<=premiere)premiere=saved
 else localStorage.setItem(launchKey,String(premiere))
}catch{}
const announcing=()=>latest.size>0&&Date.now()-premiere<7*86400000
const isLatest=m=>latest.has(m.name)
const badge='<b class="newTag"><em aria-hidden="true">★</em> NEW</b>'
function premiereTicket(){
 return announcing()?`<button class="premiere" onclick="pick(false,'New')"><em aria-hidden="true">★</em> ${latest.size} new movies &amp; shows <b aria-hidden="true">›</b></button>`:''
}
function mixLatest(){
 selected=-1
 pool=bank.filter(q=>isLatest(q.m)&&!q.guess)
 beginRound()
}
// A filter finds families. The latest shelf only includes the new members.
const wishlist=[
 ['Toy Story',/^Toy Story/],['Shrek',/^(Shrek|Puss in Boots)/],['Ice Age',/^Ice Age/],
 ['Finding Nemo & Dory',/^Finding (Nemo|Dory)/],['The Incredibles',/^(The Incredibles|Incredibles 2)/],
 ['Madagascar',/Madagascar/],['Cars',/^Cars/],['Kung Fu Panda',/^Kung Fu Panda/],
 ['How to Train Your Dragon',/^(How to Train Your Dragon|Dragons:)/],['Despicable Me',/^Despicable Me/],
 ['The Croods',/^The Croods/],['The Secret Life of Pets',/^The Secret Life of Pets/],
 ['Sing',/^Sing/],['SpongeBob SquarePants',/SpongeBob/],['My Little Pony: The Movie',/Pony/],
 ['Frozen',/^Frozen/],['Spider-Man',/Spider-Man/],['The Shaggy Dog',/^The Shaggy Dog/],
 ['Pixar shorts',/^(Luxo Jr|Geri’s Game|For the Birds|Piper|Bao|Pixar Short Films Collection)/]
]
const families=[...wishlist,
 ['Monsters, Inc.',/^Monsters(, Inc| University)/],['Inside Out',/^Inside Out/],
 ['The Lion King',/^The Lion King/],['Open Season',/^Open Season/],
 ['Gnomeo & Juliet',/^(Gnomeo|Sherlock Gnomes)/],['LEGO',/^The LEGO/],
 ['Jumanji',/^Jumanji/],['Grown Ups',/^Grown Ups/],['Happy Feet',/^Happy Feet/],
 ['Paul Blart: Mall Cop',/^Paul Blart/],['The Simpsons',/^The Simpsons/],
 ['Peanuts',/Peanuts|Charlie Brown/],['Angry Birds',/Angry Birds|Piggy Tales/],
 ['Scooby-Doo',/Scooby-Doo|^Scoob!/],['Rugrats',/^Rugrats|^All Grown Up!/],
 ['The Jungle Book',/^The Jungle Book/],['Garfield',/^Garfield/],
 ['Paddington',/^Paddington/],['Dumbo',/^Dumbo/],['Alvin and the Chipmunks',/^Alvin and the Chipmunks/],
 ['Cloudy with a Chance of Meatballs',/^Cloudy with a Chance of Meatballs/],
 ['A Goofy Movie',/Goofy Movie/],['The Smurfs',/^The Smurfs/],
 ['An American Tail',/^An American Tail/],['The Reef',/^The Reef/],
 ['All Dogs Go to Heaven',/^All Dogs Go to Heaven/]
].map(([name,re],id)=>({name,id,entries:library.filter(m=>re.test(m.name))}))
const familyOf=new Map()
for(const g of families)for(const m of g.entries)familyOf.set(m,g)
// This seasonal shortcut intentionally overlaps two families in Favorites only.
const holiday=families.push({name:'DreamWorks Holiday Collection',entries:library.filter(m=>/Shrek the Halls|Merry Madagascar/.test(m.name))})-1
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
function tileFor(m,group){
 const entries=group==null?[m]:members(group)
 const bundle=entries.length>1
 if(!bundle||!entries.includes(m))m=entries[0]
 return `<button class="movie ${bundle?'bundle':''}" onclick="${bundle?'franchise('+group+')':'movie('+m.id+')'}">
 <i style="${cover(m)}" ${posterOf(m)&&unlock?realImage(posterOf(m)):''}>${announcing()&&entries.some(isLatest)?badge:''}</i>${bundle?'<small>'+entries.length+' titles</small>':''}
 <span>${bundle?families[group].name:m.name}</span></button>`
}
let filter='Favorites',query='',previous=0
function pick(back=false,shelf=filter==='New'?'Favorites':filter){
 if(!back){query='';previous=0;filter=shelf}
 page(`<h1>Pick a Movie</h1><input id="search" placeholder="Movie or character" aria-label="Movie or character" oninput="showMovies()"><div class="row" id="filters"></div><div id="latestMix"></div><div class="list" id="movies"></div>`)
 $('search').value=query
 showMovies()
 window.scrollTo(0,previous)
}
function showMovies(){
 query=$('search').value
 const term=norm(query)
 $('filters').innerHTML=['Favorites','All','New','TV shows','Pixar','Disney','DreamWorks','Illumination','Pixar shorts','More movies'].map(x=>`<button class="small ${!term&&filter==x?'active':''}" onclick="filter='${x}';$('search').value='';showMovies()">${x==='New'&&!announcing()?'Latest':x}</button>`).join('')
 $('latestMix').innerHTML=!term&&filter==='New'?`<button class="prime" onclick="mixLatest()">Mix all ${latest.size} ${announcing()?'new':'latest'} titles</button>`:''
 const matches=new Set(term?bank.filter(q=>q.type==='Characters'&&norm(q.choices[0]).includes(term)).map(q=>q.m):[])
 const fav=!term&&filter==='Favorites'
 const tiles=new Set()
 for(const m of library){
  const g=familyOf.get(m)
  if(term){
   if(norm(m.name).includes(term)||matches.has(m)||g&&norm(g.name).includes(term))tiles.add(m)
  }else if(fav?m.fav||g?.id<wishlist.length:filter==='All'||(filter==='New'&&isLatest(m))||studio(m)===filter){
   tiles.add(g||m)
  }
 }
 const rank=x=>fav&&x.entries&&x.id<wishlist.length?x.id:wishlist.length
 const sorted=[...tiles].sort((a,b)=>rank(a)-rank(b)||a.name.localeCompare(b.name))
 const html=sorted.map(x=>x.entries?tileFor(x.entries.find(m=>m.name===x.name)||x.entries[0],x.id):tileFor(x))
 if(fav)html.push(tileFor(families[holiday].entries[0],holiday))
 $('movies').innerHTML=html.join('')||'<p>Try another title.</p>'
}
document.addEventListener('click',e=>{
 if(e.target.closest('#movies .movie'))previous=scrollY
},true)
function franchise(i){
 const g=families[i]
 const movies=members(i).slice().sort((a,b)=>a.name===g.name?-1:b.name===g.name?1:a.name.localeCompare(b.name))
 page(`<section class="card"><h1>${g.name}</h1>
 <button class="prime" onclick="playGroup(${i})">Mix all ${movies.length} titles</button>
 <div class="list">${movies.map(m=>`<button onclick="movie(${m.id})">${announcing()&&isLatest(m)?badge:''}${m.name}</button>`).join('')}</div></section>
 <button onclick="pick(true)">Change movie</button>`,'movie',movies[0])
}
function playGroup(i){
 selected=-1
 const entries=members(i)
 pool=bank.filter(q=>entries.includes(q.m)&&!q.guess)
 beginRound()
}
