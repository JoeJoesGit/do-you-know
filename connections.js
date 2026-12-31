// Two games about how movies connect.
// Movie Chains: get from one movie to another, or all the way around, through
// actors who are in both. Chains are made up on the spot from the cast lists.
// Similarities: movies that share a detail, asked both ways.
//
// While a journey is on, show.js deals its questions in order and draws its
// extras. Every other part of a turn (stars, reports, saving) stays the same.
const shortName=name=>name.replace(/ \((English dub|Disney dub|US|TV|1987 series|Spanish voices)\)$/,'')
const moviePoster=(m,extra='')=>`<span class="stub ${extra}"><b>${escapeHTML(shortName(m.name))}</b>${posterOf(m)?`<img alt="" ${realImage(posterOf(m))} onerror="this.remove()">`:''}</span>`
const movieNamed=name=>library.find(m=>m.name===name)
const seriesOf=m=>familyOf.get(m)||m

// ---- who is in what ----
// castOf: movie -> actor -> role, from the cast questions plus moreRoles.
// alsoIn: actor -> every other title in the game they are in, small parts too.
// moreRoles, extraCredits and thinCasts come from credits.js, when it is there.
const castOf=new Map(),filmsOf=new Map()
const oneName={'J. K. Simmons':'J.K. Simmons','Sofia Vergara':'Sofía Vergara','Freddie Prinze, Jr.':'Freddie Prinze Jr.'}
function addRole(m,name,role){
 const actor=oneName[name]||name
 if(!castOf.has(m))castOf.set(m,new Map())
 castOf.get(m).set(actor,role)
 if(!filmsOf.has(actor))filmsOf.set(actor,new Set())
 filmsOf.get(actor).add(m)
}
for(const x of bank)if(x.type==='Voices'){
 const role=x.text.match(/^Who (?:voices|plays) (.+)\?$/)?.[1]
 if(role)addRole(x.m,x.choices[0],role)
}
if(typeof moreRoles==='object')for(const [actor,title,role] of moreRoles){
 const m=movieNamed(title)
 if(m&&!castOf.get(m)?.has(actor))addRole(m,actor,role)
}
const alsoIn=typeof extraCredits==='object'?extraCredits:{}
const unsure=new Set(typeof thinCasts==='object'?thinCasts:[])
const isIn=(actor,m)=>castOf.get(m)?.has(actor)||!!alsoIn[actor]?.includes(m.name)
// Ways out of a movie: an actor and another movie, never a sequel.
function waysOut(m){
 const ways=[]
 for(const actor of castOf.get(m)?.keys()||[])for(const to of filmsOf.get(actor))
  if(seriesOf(to)!==seriesOf(m))ways.push({actor,to})
 return ways
}
// A chain never uses a movie, a series or an actor twice, so the way back around
// a loop is a new set of questions.
function findChain(hops,loop){
 const starts=mix([...castOf.keys()].filter(m=>waysOut(m).length))
 for(const from of starts.slice(0,60)){
  let budget=4000
  const path=[],series=new Set([seriesOf(from)]),actors=new Set()
  const walk=m=>{
   if(path.length===hops)return !loop||m===from
   if(!budget--)return false
   for(const way of mix(waysOut(m))){
    const last=path.length===hops-1
    if(actors.has(way.actor)||(loop&&last?way.to!==from:series.has(seriesOf(way.to))))continue
    path.push(way);actors.add(way.actor);series.add(seriesOf(way.to))
    if(walk(way.to))return true
    path.pop();actors.delete(way.actor)
    if(way.to!==from)series.delete(seriesOf(way.to))
   }
   return false
  }
  if(walk(from))return {from,path}
 }
 return null
}

// ---- chain questions ----
function askWho(a,b,actor){
 const wrong=list=>mix([...new Set(list)].filter(p=>p!==actor&&!(isIn(p,a)&&isIn(p,b))))
 let others=wrong([a,b].flatMap(m=>mix([...castOf.get(m).keys()]).slice(0,4)))
 // Two casts that are nearly the same need a few faces from similar movies.
 if(others.length<3)others=[...new Set([...others,...wrong([...castOf].filter(([m])=>studio(m)===studio(b)).flatMap(([,cast])=>[...cast.keys()]))])]
 return {text:`Who is in both ${shortName(a.name)} and ${shortName(b.name)}?`,choices:[actor,...others.slice(0,3)],pair:[a,b],
  after:`${actor} is ${castOf.get(a).get(actor)} in ${shortName(a.name)} and ${castOf.get(b).get(actor)} in ${shortName(b.name)}!`}
}
function askWhere(a,b,actor,path){
 const used=new Set(path.map(m=>seriesOf(m))),mine=new Set([...filmsOf.get(actor)].map(seriesOf))
 const can=library.filter(m=>castOf.has(m)&&!unsure.has(m.name)&&!used.has(seriesOf(m))&&!mine.has(seriesOf(m))&&!isIn(actor,m))
 // Same kind of movie first, one from each series, so the answer does not stand out.
 const near=mix(can.filter(m=>studio(m)===studio(b))),rest=mix(can),others=[],taken=new Set()
 for(const m of [...near,...rest]){
  if(others.length===3)break
  if(taken.has(seriesOf(m)))continue
  taken.add(seriesOf(m));others.push(m)
 }
 return {text:`${actor} is ${castOf.get(a).get(actor)} in ${shortName(a.name)}. Where else can you find ${actor}?`,choices:[b,...others].map(m=>m.name),posters:true,
  after:`${actor} is ${castOf.get(b).get(actor)} in ${shortName(b.name)}!`}
}
function askRole(b,actor){
 const role=castOf.get(b).get(actor),others=[...new Set(castOf.get(b).values())].filter(r=>r!==role)
 return others.length>2&&{text:`Who is ${actor} in ${shortName(b.name)}?`,choices:[role,...mix(others).slice(0,3)]}
}
function chainQuestions({from,path}){
 const films=[from,...path.map(w=>w.to)],list=[]
 path.forEach(({actor},i)=>{
  const a=films[i],b=films[i+1],last=i===path.length-1
  // The title already names the last movie, so the last question asks who.
  const ask=last||i%2?askWho(a,b,actor):askWhere(a,b,actor,films)
  const add=(x,reach)=>list.push({m:b,type:'Movie Chains',key:'Movie Chains|'+x.text,heading:'Movie Chains',reach,...x})
  add(ask,i+1)
  const role=i===1&&path.length>3&&askRole(b,actor)
  if(role){delete list.at(-1).after;add({...role,after:`${actor} is ${castOf.get(b).get(actor)}!`},i+1)}
 })
 return {films,list}
}

// ---- playing a chain ----
const trips=[['Short trip',3,false,'3 hops'],['Long trip',5,false,'5 hops'],['All the way around',4,true,'A loop of 4 movies'],['The big loop',6,true,'A loop of 6 movies'],['The giant loop',8,true,'A loop of 8 movies']]
function chainMenu(){
 journey=null
 page(`<h1>Movie Chains</h1><section class="card"><p>Chain movies together based on which actors they have in common.</p>
 <div class="list">${trips.map(([name,,,what],i)=>`<button onclick="startChain(${i})">${name}<small class="what">${what}</small></button>`).join('')}</div></section>
 <button onclick="shows()">‹ Shows</button>`,'menu',null,'chains',chainMenu)
}
function startChain(i){
 const [,hops,loop]=trips[i]
 const found=findChain(hops,loop)||findChain(3,false)
 const around=found.path.at(-1).to===found.from
 const {films,list}=chainQuestions(found)
 journey={kind:'chain',trip:i,films,path:found.path,loop:around,list,reached:0}
 track('mode','Movie Chains')
 const a=films[0],b=films.at(-1)
 page(`<section class="card trip"><h1>${around?`Can you go all the way around and get back to <em>${escapeHTML(shortName(a.name))}</em>?!`:`How do we get from <em>${escapeHTML(shortName(a.name))}</em> to <em>${escapeHTML(shortName(b.name))}</em>?!`}</h1>
 ${around?ring(films.slice(0,-1),()=>false):`<div class="ends">${moviePoster(a)}<span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>${moviePoster(b)}</div>`}
 <button class="prime" onclick="playJourney()">Let’s go! ›</button> <button class="small" onclick="startChain(${i})">A different one</button></section>
 <button onclick="chainMenu()">‹ Movie Chains</button>`,'trip',null,'trip')
}
function playJourney(){
 selected=null
 movieRound=false
 pool=journey.list
 journey.reached=0
 trail=[]
 position=-1
 next()
}
// The strip above a question: the movies so far, then question marks.
function journeyTop(){
 if(journey?.kind!=='chain')return ''
 const at=journey.reached,end=journey.films.length-1
 return `<ol class="path" aria-label="Your chain">${journey.films.map((m,i)=>`<li class="${i<=at?'on':''}">${i<=at||i===end||q.pair?.includes(m)?moviePoster(m):'<span class="stub blank"><b>?</b></span>'}</li>`).join('')}</ol>`
}
function journeyStep(){
 if(journey?.kind==='chain'&&q.reach>journey.reached){
  journey.reached=q.reach
  const top=document.querySelector('.path')
  if(top)top.outerHTML=journeyTop()
  document.querySelector('.path li:nth-child('+(q.reach+1)+')')?.classList.add('fresh')
 }
}
const afterNote=()=>q.after?`<p class="after">${escapeHTML(q.after)}</p>`:''

// ---- the finished chain ----
function ring(films,name){
 const n=films.length
 return `<div class="ring" style="--n:${n};--part:${n>6?.18:n>4?.225:.25}">${films.map((m,i)=>`<div class="spot" style="--i:${i}">${i&&!name(i)?'<span class="stub blank"><b>?</b></span>':moviePoster(m)}</div>`).join('')}</div>`
}
function chainFinale(){
 const {films,path,loop,trip}=journey,a=shortName(films[0].name),b=shortName(films.at(-1).name)
 const person=i=>`<span class="link" style="--i:${i}"><b>${escapeHTML(path[i].actor)}</b></span>`
 page(`<section class="card finale"><h1>${loop?'You went all the way around!':`You connected <em>${escapeHTML(a)}</em> to <em>${escapeHTML(b)}</em>!`}</h1>
 ${loop?ring(films.slice(0,-1),()=>true)+`<ol class="legend">${path.map((w,i)=>`<li style="--i:${i}"><span>${escapeHTML(shortName(films[i].name))}</span><b>${escapeHTML(w.actor)}</b><span>${escapeHTML(shortName(w.to.name))}</span></li>`).join('')}</ol>`:
 `<div class="strip" tabindex="0" aria-label="Your chain of movies">${films.map((m,i)=>`<div class="spot" style="--i:${i}">${moviePoster(m)}</div>${i<path.length?person(i):''}`).join('')}</div>`}
 <div class="row"><button class="prime" onclick="startChain(${trip})">Another one ›</button><button onclick="chainMenu()">Movie Chains</button></div>
 <button class="small" onclick="revisit(position)">‹ Previous</button></section>`,'finale')
 sfx('prize')
 fire(document.querySelector('.finale h1'))
 const strip=document.querySelector('.strip')
 if(strip&&strip.scrollWidth>strip.clientWidth){
  // Run along the chain once as the posters land, unless he takes over.
  let mine=true
  strip.addEventListener('pointerdown',()=>{mine=false},{once:true})
  if(save.motion)films.forEach((_,i)=>setTimeout(()=>{if(mine&&strip.isConnected)strip.scrollTo({left:(strip.scrollWidth-strip.clientWidth)*i/(films.length-1),behavior:'smooth'})},450*i+200))
 }
}

// ---- Similarities ----
const similarities=[]
// similar(detail, {fits, close, other}) as described at the top of similarities.js.
function similar(detail,{fits,close,other}){
 const find=list=>list.map(movieNamed).filter(Boolean)
 const s={detail,fits:find(fits),close:find(close),other}
 if(s.fits.length>1)similarities.push(s)
}
function similarQuestions(){
 const list=[]
 for(const {detail,fits,close,other} of similarities){
  // Two movies a round, three when plenty fit. All of them stay out of the wrong ones.
  const right=mix(fits).slice(0,fits.length>4?3:2)
  if(close.length>1)list.push({m:right[0],type:'Similarities',key:'Similarities|'+detail,heading:'Similarities',posters:true,all:right.map(m=>m.name),
   text:`Which ${right.length} movies share this? ${detail}`,choices:[right.map(m=>m.name).join(' + '),...mix(close).slice(0,6-right.length).map(m=>m.name)]})
  const two=mix(fits).slice(0,2)
  list.push({m:two[0],type:'Similarities',key:'Similarities|both|'+detail,heading:'Similarities',pair:two,
   text:'What do these two have in common?',choices:[detail,...other]})
 }
 return list
}
function playSimilar(){
 journey={kind:'similar'}
 selected=null
 movieRound=false
 pool=similarQuestions()
 trail=[]
 position=-1
 track('mode','Similarities')
 next()
}
function similarDone(){
 page(`<section class="card"><h1>That’s all of them!</h1><p>Do you know two more movies that have something in common?</p>
 <div class="row"><button class="prime" onclick="playSimilar()">Play again ›</button><button onclick="shows()">Game Shows</button></div></section>`)
}
