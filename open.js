// The public site's front door, index.html.
// Without the private link it plays the base game, base.html. With the link it
// opens locked/game, which holds the whole current game, encrypted. It runs as
// a module so that its names never clash with the game's.
const doorKey='william-picture-key'
function privateKey(){
 const sent=location.hash.match(/[#&]pictures=([\w-]{43})(?=&|$)/)?.[1]
 if(sent){
  try{localStorage.setItem(doorKey,sent)}catch{}
  return sent
 }
 try{return localStorage.getItem(doorKey)}catch{}
}
// The copy this device already has is the last resort, when nothing answers.
async function get(file,orSaved){
 for(const pause of [0,1000,3000]){
  await new Promise(resolve=>setTimeout(resolve,pause))
  try{
   const response=await fetch(file,{cache:'no-cache'})
   if(response.ok)return await response.arrayBuffer()
  }catch{}
 }
 if(orSaved)try{
  const saved=await fetch(file,{cache:'force-cache'})
  if(saved.ok)return await saved.arrayBuffer()
 }catch{}
}
async function openGame(data,sent){
 const bytes=Uint8Array.from(atob(sent.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
 const key=await crypto.subtle.importKey('raw',bytes,'AES-GCM',false,['decrypt'])
 const packed=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},key,data.slice(12))
 return new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).json()
}
function add(tag,props){document[tag==='script'?'body':'head'].append(Object.assign(document.createElement(tag),props))}
function playGame({styles,scripts,extras}){
 // Files the game loads later by name come from the package too.
 const urls={}
 for(const [name,text] of Object.entries(extras))urls[name]=URL.createObjectURL(new Blob([text],{type:name.endsWith('.css')?'text/css':'text/javascript'}))
 for(const text of styles)add('style',{textContent:text})
 for(const text of scripts)add('script',{textContent:text.replace(/'([\w-]+\.(?:js|css))\?v=\d+'/g,(all,name)=>urls[name]?`'${urls[name]}'`:all)})
}
async function playBase(){
 const page=await get('base.html')
 if(!page)return tryAgain()
 // Written in place, so the address stays the same for both games.
 const html=new TextDecoder().decode(page)
 document.open()
 document.write(html)
 document.close()
}
function tryAgain(){
 document.querySelector('main').innerHTML='<div style="margin:30vh auto 0;max-width:20em;text-align:center;color:#fff;font:20px/1.5 sans-serif"><p>The game could not load. Check the internet.</p><button style="font:inherit;padding:12px 28px" onclick="location.reload()">Try again</button></div>'
}
async function openDoor(){
 const key=privateKey()
 if(!key)return playBase()
 const data=await get('locked/game',true)
 // Never swap in the base game over a bad connection: it would look as if
 // the pictures and new movies were gone.
 if(!data)return tryAgain()
 let game
 try{game=await openGame(data,key)}catch{return playBase()}
 playGame(game)
 keepCurrent(data)
}
// A tab can stay open for days, or come back from memory, with an old game in
// it. When a newer one is out, start it from the home page, never mid-round.
function keepCurrent(playing){
 // This tab never goes back to a version it already started or tried, so mixed
 // answers from the site can't make it reload again and again.
 const id=data=>new Uint8Array(data,0,12).join()
 let opened=[]
 const remember=data=>{
  opened=[...new Set([...opened,id(data)])]
  sessionStorage.setItem('opened-games',JSON.stringify(opened))
 }
 try{opened=JSON.parse(sessionStorage.getItem('opened-games'))||[];remember(playing)}catch{return}
 let newer=false,busy=false,looked=Date.now()
 async function look(){
  if(newer||document.hidden||Date.now()-looked<600000)return
  looked=Date.now()
  const latest=await get('locked/game')
  newer=!!latest&&!opened.includes(id(latest))
 }
 const resting=()=>document.body.dataset.view==='home'&&!document.hidden&&!document.querySelector('dialog[open]')
 async function change(){
  if(!newer||busy||!resting())return
  busy=true
  // Only leave a working page when every file of the next one just loaded.
  const ready=await Promise.all(['locked/game',location.pathname,import.meta.url].map(file=>get(file)))
  if(ready.every(Boolean)&&resting()){
   try{remember(ready[0])}catch{return}
   location.reload()
  }else setTimeout(()=>{busy=false},30000)
 }
 document.addEventListener('visibilitychange',look)
 setInterval(look,60000)
 setInterval(change,1000)
}
openDoor()
