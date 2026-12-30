// Real posters, faces and film stills. They live in the private pictures/
// folder made by tools/get_pictures.py, or encrypted in
// locked/ for the website. Without them the game looks as it did before.
const real=typeof pictures==='object'?pictures:{posters:{},characters:{},stills:{}}
const hasReal=()=>Object.keys(real.posters).length>0
const localPath=file=>'pictures/'+file.split('/').map(encodeURIComponent).join('/').replaceAll("'",'%27')
// An image source, or a note for fill() below when the picture is locked.
const realImage=file=>unlock?`data-real="${escapeHTML(file)}"`:`src="${localPath(file)}"`
const faceOf=(m,name)=>real.characters[m.name]?.[name]
const posterOf=m=>real.posters[m.name]
function stillOf(m,key){
 const shots=real.stills[m.name]||[]
 let n=0
 for(const c of key)n=(n*31+c.charCodeAt(0))%9973
 return shots[n%shots.length]
}
// The picture beside a question sets the scene. It never shows the answer to a
// "which character" question, whose choices get faces instead.
function questionPicture(q){
 if(q.real)return q.real
 if(q.clue!=null)return null
 const role=q.text.match(/^Who (?:voices|plays) (.+)\?$/)?.[1]
 if(role&&faceOf(q.m,role))return {file:faceOf(q.m,role),alt:role,shape:'face'}
 if(q.type==='Scenes'&&stillOf(q.m,q.key))return {file:stillOf(q.m,q.key),alt:'A scene from '+q.m.name,shape:'still'}
 return posterOf(q.m)&&{file:posterOf(q.m),alt:q.m.name+' poster',shape:'poster'}
}
// Faces go on the answers only when every choice has its own.
function answerFaces(q,options){
 if(q.photo||q.type==='Pictures'||q.type==='Voices')return []
 const files=options.map(name=>faceOf(q.m,name))
 return files.every(Boolean)&&new Set(files).size===files.length?files:[]
}
function realPicture(q){
 const p=questionPicture(q)
 return p?`<button class="clue ${p.shape}" aria-label="Enlarge picture. ${escapeHTML(p.alt)}" onclick="enlarge()"><img alt="" ${realImage(p.file)}></button>`:''
}
const realRounds=[
 ['Who Is This?',q=>q.real?.round==='who',()=>Object.values(real.characters.Shrek||Object.values(real.characters).find(c=>Object.keys(c).length))[0]],
 ['Name That Scene',q=>q.real?.round==='scene',()=>(real.stills['Finding Nemo']||[]).concat(...Object.values(real.stills))[0]]
]
function realMenu(){
 return realRounds.filter(([,test])=>bank.some(test)).map(([name,,cover],i)=>
  `<button onclick="realPlay(${realRounds.findIndex(r=>r[0]===name)})"><img class="clue" alt="" ${realImage(cover())}><span>${name}</span><b>›</b></button>`).join('')
}
function realPlay(i){
 selected=null
 pool=bank.filter(realRounds[i][1])
 beginRound()
}
const sameName=(a,b)=>[[a,b],[b,a]].some(([x,y])=>` ${y.toLowerCase()} `.includes(` ${x.toLowerCase()} `))
function useRealPictures(){
 if(!hasReal())return
 document.body.classList.add('real')
 // A real panda is no stand-in for Po.
 for(let i=bank.length-1;i>=0;i--){
  const q=bank[i]
  if(q.atlas==='animals'&&faceOf(q.m,q.choices[0]))bank.splice(i,1)
 }
 for(const m of library){
  const cast=Object.entries(real.characters[m.name]||{})
  for(const [name,file] of cast){
   // Simba is no wrong answer for young Simba.
   const others=cast.filter(([n,f])=>f!==file&&!sameName(n,name)).map(([n])=>n)
   if(others.length>2)bank.push({m,type:'Pictures',text:'Who is this?',choices:[name,...others],key:m.name+'|face|'+name,
    real:{file,alt:'Mystery character',shape:'face',round:'who'}})
  }
  for(const [i,file] of (real.stills[m.name]||[]).entries()){
   const family=familyOf.get(m)
   const near=library.filter(o=>o!==m&&(!family||familyOf.get(o)!==family)&&studio(o)===studio(m)&&posterOf(o))
   // A steady spread, so replaying a question offers the same kinds of titles.
   const others=near.filter((_,j)=>(j+m.id+i)%Math.max(1,Math.floor(near.length/8))===0).map(o=>o.name).slice(0,8)
   if(others.length>2)bank.push({m,type:'Pictures',text:'Which movie or show is this from?',choices:[m.name,...others],guess:true,
    key:m.name+'|scene|'+i,real:{file,alt:'Mystery scene',shape:'still',round:'scene'}})
  }
 }
}

// ---- locked pictures on the public site ----
// locked/ holds the same pictures, encrypted by tools/lock_pictures.py. The key
// arrives once in a private link (#pictures=...) and stays on this device.

const pictureKey='william-picture-key'
let unlock=null
const opened=new Map()
const fromBase64=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
async function openLocked(name,cache='default'){
 const response=await fetch('locked/'+name,{cache})
 if(!response.ok)throw Error('Missing '+name)
 const data=await response.arrayBuffer()
 return crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},unlock,data.slice(12))
}
function lockedURL(file){
 if(!opened.has(file)){
  const [name,type]=real.files[file]
  const url=openLocked(name).then(data=>URL.createObjectURL(new Blob([data],{type})))
  url.catch(()=>opened.delete(file))
  opened.set(file,url)
 }
 return opened.get(file)
}
// Pictures are written into the page as data-real and filled in when they near
// the screen, so browsing the shelf does not download every poster.
async function fill(el){
 const file=el.dataset.real
 try{
  const url=unlock?await lockedURL(file):localPath(file)
  if(el.dataset.real!==file)return
  if(el.tagName==='IMG')el.src=url
  else el.style.backgroundImage=`url('${url}')`
 }catch{}
}
const nearby=new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting){nearby.unobserve(e.target);fill(e.target)}
},{rootMargin:'400px'})
new MutationObserver(changes=>{
 for(const c of changes)for(const node of c.addedNodes)if(node.querySelectorAll)
  for(const el of [node,...node.querySelectorAll('[data-real]')])if(el.dataset?.real)nearby.observe(el)
}).observe(document.body,{childList:true,subtree:true})

function takeKey(){
 const sent=location.hash.match(/[#&]pictures=([\w-]{43})(?=&|$)/)?.[1]
 if(sent){
  try{localStorage.setItem(pictureKey,sent)}catch{}
  // The address keeps the key: a home screen icon made now will carry it.
  return sent
 }
 try{return localStorage.getItem(pictureKey)}catch{}
}
async function start(){
 const key=!hasReal()&&takeKey()
 if(key){
  try{
   unlock=await crypto.subtle.importKey('raw',fromBase64(key),'AES-GCM',false,['decrypt'])
   Object.assign(real,JSON.parse(new TextDecoder().decode(await openLocked('index','no-cache'))))
  }catch{unlock=null}
 }
 useRealPictures()
 if(hasReal()){
  for(const href of ['game-shows.css?v=3','connections.css?v=1']){
   const css=document.createElement('link')
   css.rel='stylesheet'
   css.href=href
   document.head.append(css)
  }
  for(const src of ['credits.js?v=1','connections.js?v=2','similarities.js?v=1','game-shows.js?v=4'])await new Promise(resolve=>{
   const script=document.createElement('script')
   script.src=src
   script.onload=script.onerror=resolve
   document.body.append(script)
  })
 }
 home()
 startSaving()
}
