// Saves progress online for devices that opened a private link (#save=...).
// Without that link nothing here runs and nothing leaves the device. The other
// half is service/worker.js. The game always saves on the device first, so a
// missing connection never interrupts play.
const syncKey='william-saving'
let sync=null
try{sync=JSON.parse(localStorage.getItem(syncKey))}catch{}
const syncURL=s=>(s.host.startsWith('localhost')?'http://':'https://')+s.host+'/save'
const today=()=>new Date().toLocaleDateString('en-CA')
function keepSync(){try{localStorage.setItem(syncKey,JSON.stringify(sync))}catch{}}
window.addEventListener('storage',e=>{if(e.key===syncKey&&e.newValue)sync=JSON.parse(e.newValue)})

// ---- counting ----
// Counts only ever go up. Joe reads them; the game never shows them.
function track(kind,id=today(),n=1){
 if(!sync)return
 const k=kind+'|'+id
 sync.counts[k]=(sync.counts[k]||0)+n
}
function trackTurn(what){
 if(!sync||q.photo)return
 const turn=trail[position]
 turn.noted??={}
 if(turn.noted[what])return
 turn.noted[what]=true
 // Chains are made up on the spot, so they say nothing about questions running out.
 if(what==='seen'&&q.type!=='Movie Chains'&&!sync.counts['seen|'+q.key]&&!sync.known?.[q.key])track('new')
 track(what,q.key)
 if((what==='right'||what==='show')&&!turn.noted.done){turn.noted.done=true;track('done')}
 if(what==='miss'||what==='show')noteMark('q',q.key,{movie:q.m.name,text:q.text+(q.alt||q.real?' [picture]':''),answer:q.choices[0],options:q.choices.slice(0,60)})
 keepSync()
}
function trackPick(answer){
 if(!sync||q.photo)return
 track('pick',q.key+'|'+answer)
 trackTurn('miss')
}
function trackRound(items){
 const types=new Set(items.map(x=>x.type))
 track('mode',movieRound?'One movie or series':types.size===1?[...types][0]:'Surprise Me!')
}

// Time counts only while the game is on screen and was touched lately, so a
// phone left lying open does not add up.
let lastTouch=Date.now(),lastTick=Date.now(),lastOpen=0
for(const type of ['pointerdown','keydown','scroll'])addEventListener(type,()=>{lastTouch=Date.now()},{passive:true,capture:true})
function tick(){
 const now=Date.now(),seconds=Math.round((now-lastTick)/1000)
 lastTick=now
 // A long gap means the phone slept.
 if(!sync||seconds<1||seconds>40||now-lastTouch>180000)return
 track('time',today(),seconds)
 keepSync()
}
setInterval(()=>{if(!document.hidden)tick()},15000)
function noteOpen(){
 if(Date.now()-lastOpen>600000)track('open')
 lastOpen=Date.now()
}

// ---- what is shared between devices ----
// save.others holds what the other devices earned. This device's own share is
// the rest, which lets two devices add up without counting a star twice.
function totals(){
 const t={'w|':save.wins}
 for(const [k,n] of Object.entries(save.movies))t['m|'+k]=n
 for(const [k,n] of Object.entries(save.types))t['t|'+k]=n
 return t
}
function ownCounts(){
 const own={...sync.counts}
 for(const [k,n] of Object.entries(totals()))own[k]=Math.max(0,n-(save.others?.[k]||0))
 for(const [k,n] of Object.entries(save.dashBest||{}))own['b|'+k]=n
 return own
}
// Favorites, reports and requests carry the time they changed; the latest wins.
function noteMark(kind,id,value,at=Date.now()){
 const k=kind+'|'+id,v=JSON.stringify(value)
 if(sync.marks[k]?.value!==v)sync.marks[k]={kind,id,at,value:v}
}
function gatherMarks(){
 const on=(kind,id)=>{try{return JSON.parse(sync.marks[kind+'|'+id].value).on}catch{return false}}
 for(const id of save.likes)if(!on('like',id))noteMark('like',id,{on:1})
 for(const r of save.flags)if(!on('flag',r.key))noteMark('flag',r.key,{on:1,report:r})
 const flags=new Set(save.flags.map(r=>r.key)),likes=new Set(save.likes)
 for(const m of Object.values(sync.marks)){
  if(m.kind==='like'&&!likes.has(m.id)&&on('like',m.id))noteMark('like',m.id,{on:0})
  if(m.kind==='flag'&&!flags.has(m.id)&&on('flag',m.id))noteMark('flag',m.id,{on:0,report:JSON.parse(m.value).report})
 }
 for(const {id,text,date} of requests())if(inGame(text))noteMark('ask',id,{text,date,off:'In the game'})
 const size={}
 for(const x of bank)if(!x.photo)size[x.m.name]=(size[x.m.name]||0)+1
 noteMark('bank','all',size)
}
function takeIn(reply,joining){
 const before=save.others||{},others={...before}
 for(const [k,n] of Object.entries(reply.others))if(/^[wmt]\|/.test(k))others[k]=Math.max(before[k]||0,n)
 const own=ownCounts()
 for(const [k,n] of Object.entries(reply.mine))own[k]=Math.max(own[k]||0,n)
 const total=k=>(own[k]||0)+(others[k]||0)
 save.wins=total('w|')
 for(const k of new Set([...Object.keys(own),...Object.keys(others)])){
  if(k.startsWith('m|'))save.movies[k.slice(2)]=total(k)
  if(k.startsWith('t|'))save.types[k.slice(2)]=total(k)
 }
 save.others=others
 for(const [k,n] of [...Object.entries(reply.others),...Object.entries(reply.mine)])if(k.startsWith('b|')){
  save.dashBest??={}
  save.dashBest[k.slice(2)]=Math.max(save.dashBest[k.slice(2)]||0,n)
 }
 // Questions he had elsewhere wait their turn here too.
 const ids=kind=>Object.keys(reply.others).filter(k=>k.startsWith(kind+'|')).map(k=>k.slice(kind.length+1))
 const real=new Set(bank.map(x=>x.key)),seen=ids('seen')
 sync.known=Object.fromEntries(seen.map(k=>[k,1]))
 const recent=new Set(save.recent),history=new Set(save.history)
 save.recent=[...seen.filter(k=>real.has(k)&&!recent.has(k)),...save.recent]
 save.history=[...save.history,...ids('right').filter(k=>real.has(k)&&!history.has(k))].slice(0,200)
 for(const m of reply.marks){
  const k=m.kind+'|'+m.id
  if(sync.marks[k]&&sync.marks[k].at>=m.at)continue
  const value=JSON.parse(m.value)
  sync.marks[k]=m
  sync.sentMarks[k]=m.at
  if(m.kind==='like')save.likes=value.on?[...new Set([...save.likes,m.id])]:save.likes.filter(x=>x!==m.id)
  if(m.kind==='flag'){
   save.flags=save.flags.filter(r=>r.key!==m.id)
   if(value.on&&validFlag(value.report))save.flags.push(value.report)
  }
 }
 persist()
 keepSync()
 if($('stars'))$('stars').textContent=save.wins
}

// ---- sending ----
let sending=false,soon,retry
function changes(){
 gatherMarks()
 const counts={},marks=[]
 for(const [k,n] of Object.entries(ownCounts()))if(n>(sync.sent[k]||0)&&k.length<600)counts[k]=n
 for(const [k,m] of Object.entries(sync.marks))if(m.at>(sync.sentMarks[k]||0))marks.push(m)
 return {counts,marks}
}
async function post(target,body,keepalive=false){
 const response=await fetch(syncURL(target),{method:'POST',body:JSON.stringify({key:target.key,device:target.device,...body}),keepalive,
  signal:keepalive?undefined:AbortSignal.timeout(20000)})
 const reply=await response.json()
 if(!reply.ok)throw Error('Not saved')
 return reply
}
async function sendNow(pull=false){
 if(!sync||sending)return
 sending=true
 clearTimeout(soon)
 soon=0
 const target=sync,{counts,marks}=changes()
 try{
  const reply=await post(target,{counts,marks,pull})
  if(sync.device!==target.device)return
  for(const [k,n] of Object.entries(counts))sync.sent[k]=Math.max(sync.sent[k]||0,n)
  for(const m of marks)sync.sentMarks[m.kind+'|'+m.id]=m.at
  sync.last=Date.now()
  if(pull)takeIn(reply)
  keepSync()
  retry=0
 }catch{
  if(navigator.onLine)track('fail')
  keepSync()
  retry=Math.min((retry||15000)*2,600000)
  soon=setTimeout(()=>{soon=0;if(!document.hidden)sendNow(pull)},retry)
 }finally{sending=false}
}
function saveSoon(){
 if(sync&&!soon)soon=setTimeout(()=>{soon=0;sendNow()},8000)
}
function leaving(){
 if(!sync)return
 if(!document.hidden)return
 tick()
 const {counts,marks}=changes()
 keepSync()
 // Browsers allow 64 KB for a message that outlives the page.
 const body={counts,marks}
 if((Object.keys(counts).length||marks.length)&&JSON.stringify(body).length<50000)post(sync,body,true).catch(()=>{})
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)return leaving()
 lastTick=lastTouch=Date.now()
 // Like the stars in show.js: another tab may have counted on.
 try{sync=JSON.parse(localStorage.getItem(syncKey))||sync}catch{}
 if(sync){noteOpen();sendNow(true)}
})
window.addEventListener('online',()=>sendNow(true))

// ---- connecting a device ----
function takeSaveLink(){
 const [,host,key]=location.hash.match(/[#&]save=([a-z0-9.-]+\.workers\.dev|localhost:\d+)\/([\w-]{20,})(?=&|$)/)||[]
 return host&&{host,key}
}
const freshSync=link=>({...link,device:crypto.randomUUID(),counts:{},sent:{},marks:{},sentMarks:{},last:0})
function clearProgress(){
 try{localStorage.setItem(key+'-before-link',JSON.stringify(save))}catch{}
 Object.assign(save,{wins:0,movies:{},types:{},recent:[],history:[],flags:[],likes:[],dashBest:{},others:{}})
}
function useLink(link,keep){
 if(!keep)clearProgress()
 sync=freshSync(link)
 // Start the question counts from what this device still remembers.
 for(const k of save.recent)sync.counts['seen|'+k]=1
 for(const k of save.history){sync.counts['seen|'+k]=1;sync.counts['right|'+k]=1}
 save.others={}
 persist()
 keepSync()
}
async function startSaving(){
 const link=takeSaveLink()
 if(!link||sync?.key===link.key){
  if(sync){sync.host=link?.host||sync.host;noteOpen();sendNow(true)}
  return
 }
 // Only the person who tapped a new link gets here.
 const switching=!!sync
 let reply
 try{reply=await post({...link,device:'just-looking'},{look:true,pull:true})}
 catch{
  present('<h2>Not connected yet</h2><p>Saving online could not be reached. The game works as usual. Tap the private link again later.</p><button class="prime" onclick="$(\'award\').close()">Play</button>')
  return
 }
 const online=reply.others['w|']||0
 // Each browser keeps its own stars, so a link opened in the wrong one finds none.
 if(!save.wins&&!online){
  present(`<h2>No stars here</h2><p>Is this the browser William plays in? If he already has stars, they are in another browser. Tap “Not now”, then open the link there.</p>
 <div class="row"><button class="prime" onclick="$('award').close()">Not now</button><button id="linkEmpty">Start from 0 stars</button></div>`)
  $('linkEmpty').onclick=()=>finishLink(link,true)
  return
 }
 const ask=save.wins>0&&(switching||Object.keys(reply.others).length>0)
 if(!ask)return finishLink(link,true)
 present(`<h2>Connect this device</h2><p>Saved online: ${online} stars.<br>On this device: ${save.wins} stars.</p>
 <p>Were the stars on this device earned by the same player?</p>
 <div class="row"><button class="prime" id="linkAdd">Yes, add them together</button><button id="linkFresh">No, use the online ones</button></div>
 <button class="small" onclick="$('award').close()">Not now</button>`)
 $('linkAdd').onclick=()=>finishLink(link,true)
 $('linkFresh').onclick=()=>finishLink(link,false)
}
async function finishLink(link,keep){
 useLink(link,keep)
 noteOpen()
 await sendNow(true)
 home()
 present(`<h2>Progress connected</h2><p>${save.wins} stars. ${sync.last?'They are saved online now.':'They will be saved online as soon as possible.'}</p><button class="prime" onclick="$('award').close()">Play</button>`)
}
function savingStatus(){
 if(!sync)return ''
 const waiting=Date.now()-sync.last>86400000
 return `<p>${sync.last?'Saved online: '+new Date(sync.last).toLocaleString([],{dateStyle:'medium',timeStyle:'short'})+'.':'Not saved online yet.'}${waiting?' Progress is safe on this device and will be sent when it can.':''}</p>`
}

// ---- asking for a movie ----
// A request leaves his list when a movie of that name joins the game, or when
// Joe takes it off from the Sheet. Both set off, and every device follows.
const plainTitle=s=>norm(s.replace(/^the /i,''))
const inGame=text=>library.find(m=>plainTitle(m.name)===plainTitle(text))
const requests=()=>Object.values(sync?.marks||{}).filter(m=>m.kind==='ask').map(m=>({...m,...JSON.parse(m.value)})).filter(r=>!r.off)
const asked=()=>requests().sort((a,b)=>b.at-a.at).map(r=>r.text)
function askButton(title=''){
 return sync?`<button class="ask" onclick="${title?"sendAsk($('search').value)":'askPage()'}">${title?'Ask for “'+escapeHTML(title)+'”':'Ask for a movie'}</button>`:''
}
function askPage(){
 const list=asked()
 page(`<h1>Ask for a Movie</h1><section class="card"><p>Which movie should be in the game?</p>
 <input id="wish" maxlength="100" placeholder="Movie name" aria-label="Movie name" enterkeyhint="send" onkeydown="if(event.key==='Enter')sendAsk(this.value)">
 <button class="prime" onclick="sendAsk($('wish').value)">Ask for this movie</button><div id="wishNote" role="status"></div></section>
 <button onclick="pick()">Back to Pick a Movie</button>
 ${list.length?'<section class="card asked"><h2>You asked for</h2>'+list.map(t=>'<p>'+escapeHTML(t)+'</p>').join('')+'</section>':''}`,'menu',null,'ask',askPage)
}
function sendAsk(value){
 const text=value.trim().replace(/\s+/g,' ').slice(0,100)
 if(!text)return $('wish')?.focus()
 const here=inGame(text)
 if(!here&&!asked().some(t=>norm(t)===norm(text)))noteMark('ask',crypto.randomUUID(),{text,date:today()})
 keepSync()
 saveSoon()
 askPage()
 if(here)$('wishNote').innerHTML=`<p>${escapeHTML(here.name)} is already in the game!</p><button onclick="movie(${here.id})">Go to it</button>`
 else $('wishNote').textContent='Got it! Joe will see that you asked for '+text+'.'
 sfx('correct')
}
