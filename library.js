// Put the poster wishlist first. Each film also stays available separately.
const favorites=[
 ['Toy Story',/^Toy Story/],['Shrek',/^Shrek/],['Ice Age',/^Ice Age/],['Finding Nemo',/^Finding Nemo/],
 ['Finding Dory',/^Finding Dory/],['The Incredibles',/^(The Incredibles|Incredibles 2)/],
 ['Madagascar',/Madagascar/],['Cars',/^Cars/],['Kung Fu Panda',/^Kung Fu Panda/],
 ['How to Train Your Dragon',/^(How to Train Your Dragon|Dragons:)/],['Despicable Me',/^Despicable Me/],
 ['The Croods',/^The Croods/],['The Secret Life of Pets',/^The Secret Life of Pets/],
 ['Sing',/^Sing/],['SpongeBob SquarePants',/SpongeBob/],['My Little Pony: The Movie',/Pony/],
 ['Frozen',/^Frozen/],['Spider-Verse',/^Spider-Man/],['The Shaggy Dog',/^The Shaggy Dog/],
 ['DreamWorks Holiday Collection',/Shrek the Halls|Merry Madagascar/],
 ['Pixar shorts',/^(Luxo Jr|Geri’s Game|For the Birds|Piper|Bao|Pixar Short Films Collection)/]
].map(([name,re])=>({name,entries:library.filter(m=>re.test(m.name))}))
const photosByMovie=[
 [/^Toy Story/,0],[/^Shrek/,4],[/^Ice Age/,9],[/^Finding Dory/,12],[/^Finding Nemo/,3,'animals'],
 [/^Madagascar/,5,'animals'],[/^Kung Fu Panda/,0,'animals'],[/^Sing/,1,'animals'],[/^Hoodwinked/,4],
 [/^Gnomeo/,2,'animals'],[/^Turning Red/,9,'animals'],[/^Zootopia/,12,'animals'],
 [/^Ratatouille/,15,'animals'],[/^Space Jam/,13],[/^The Lion King/,7,'animals'],
 [/^Soul/,2],[/^Luca/,3],[/^Aladdin/,5],[/^Up$/,6],[/^Inside Out/,11],
 [/^The Princess and the Frog/,14],[/^Tangled/,15],[/^Geri/,10]
]
function cover(m){
 const entry=photosByMovie.find(([test])=>test.test(m.name))
 return entry?clueStyle(entry[1],entry[2])+';background-size:400% 400%':landscape(world(m))
}
function studio(m){
 if(/^(Shrek|Madagascar|Merry Madagascar|The Croods|Kung Fu Panda|How to Train Your Dragon|Captain Underpants)/.test(m.name))return 'DreamWorks'
 if(/^(Sing|The Secret Life of Pets|Despicable Me)/.test(m.name))return 'Illumination'
 return m.studio
}
function tileFor(m,group){
 const bundle=group!=null&&favorites[group].entries.length>1
 return `<button class="movie ${bundle?'bundle':''}" onclick="${bundle?'franchise('+group+')':'movie('+m.id+')'}">
 <i style="${cover(m)}"></i>${bundle?'<small>'+favorites[group].entries.length+' films</small>':''}
 <span>${bundle?favorites[group].name:m.name}</span></button>`
}
let filter='Favorites',query='',previous=0
function pick(back=false){
 if(!back){query='';previous=0}
 page(`<h1>Pick a Movie</h1><input id="search" placeholder="Movie or character" aria-label="Movie or character" oninput="showMovies()"><div class="row" id="filters"></div><div class="list" id="movies"></div>`)
 $('search').value=query
 showMovies()
 window.scrollTo(0,previous)
}
function showMovies(){
 query=$('search').value
 const term=norm(query)
 $('filters').innerHTML=['Favorites','All','New','TV shows','Pixar','Disney','DreamWorks','Illumination','Pixar shorts','More movies'].map(x=>`<button class="small ${!term&&filter==x?'active':''}" onclick="filter=this.textContent;$('search').value='';showMovies()">${x}</button>`).join('')
 const matches=new Set(term?bank.filter(q=>q.type==='Characters'&&norm(q.choices[0]).includes(term)).map(q=>q.m):[])
 const films=library.filter(m=>term?norm(m.name).includes(term)||matches.has(m):filter==='All'||(filter==='New'&&m.extra)||studio(m)===filter).sort((a,b)=>a.name.localeCompare(b.name))
 const fav=!term&&filter==='Favorites'
 const more=library.filter(m=>m.fav&&!favorites.some(g=>g.entries.includes(m))).sort((a,b)=>a.name.localeCompare(b.name))
 $('movies').innerHTML=(fav?favorites.map((g,i)=>tileFor(g.entries[0],i)).join('')+more.map(m=>tileFor(m)).join(''):films.map(m=>tileFor(m)).join(''))||'<p>Try another title.</p>'
}
document.addEventListener('click',e=>{
 if(e.target.closest('#movies .movie'))previous=scrollY
},true)
function franchise(i){
 const g=favorites[i]
 const ids=new Set(g.entries.map(m=>m.id))
 const movies=g.entries.slice().sort((a,b)=>a.name===g.name?-1:b.name===g.name?1:a.name.localeCompare(b.name))
 page(`<section class="card"><h1>${g.name}</h1>
 <button class="prime" onclick="playGroup(${i})">Mix all ${ids.size} films</button>
 <div class="list">${movies.map(m=>`<button onclick="movie(${m.id})">${m.name}</button>`).join('')}</div></section>
 <button onclick="pick(true)">Change movie</button>`,'movie',movies[0])
}
function playGroup(i){
 selected=-1
 pool=bank.filter(q=>favorites[i].entries.includes(q.m)&&!q.guess)
 beginRound()
}
