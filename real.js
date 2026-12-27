// Real posters, faces and film stills. They live in the private pictures/
// folder made by tools/get_pictures.py, or in a picture pack kept on this
// device. Neither is published. Without them the game looks as it did before.
const real=typeof pictures==='object'?pictures:{posters:{},characters:{},stills:{}}
const packURLs=new Map()
let packed=null
const picturePath=file=>packed?packURL(file):'pictures/'+file.split('/').map(encodeURIComponent).join('/').replaceAll("'",'%27')
const hasReal=()=>Object.keys(real.posters).length>0
function packURL(file){
 if(!packURLs.has(file)){
  const [start,size,type]=packed.files[file]||[0,0,'']
  packURLs.set(file,URL.createObjectURL(packed.blob.slice(start,start+size,type)))
 }
 return packURLs.get(file)
}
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
 return p?`<button class="clue ${p.shape}" aria-label="Enlarge picture. ${escapeHTML(p.alt)}" onclick="enlarge()"><img alt="" src="${picturePath(p.file)}"></button>`:''
}
const realRounds=[
 ['Who Is This?',q=>q.real?.round==='who',()=>Object.values(real.characters.Shrek||Object.values(real.characters).find(c=>Object.keys(c).length))[0]],
 ['Name That Scene',q=>q.real?.round==='scene',()=>(real.stills['Finding Nemo']||[]).concat(...Object.values(real.stills))[0]]
]
function realMenu(){
 return realRounds.filter(([,test])=>bank.some(test)).map(([name,,cover],i)=>
  `<button onclick="realPlay(${realRounds.findIndex(r=>r[0]===name)})"><img class="clue" alt="" src="${picturePath(cover())}"><span>${name}</span><b>›</b></button>`).join('')
}
function realPlay(i){
 selected=null
 pool=bank.filter(realRounds[i][1])
 beginRound()
}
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
   const others=cast.filter(([n,f])=>n!==name&&f!==file).map(([n])=>n)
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

// ---- picture pack: one file, opened once, then kept in this browser ----

function packStore(mode,run){
 return new Promise((resolve,reject)=>{
  const open=indexedDB.open('william-pictures',1)
  open.onupgradeneeded=()=>open.result.createObjectStore('pack')
  open.onerror=()=>reject(open.error)
  open.onsuccess=()=>{
   const t=open.result.transaction('pack',mode)
   const request=run(t.objectStore('pack'))
   t.oncomplete=()=>{open.result.close();resolve(request.result)}
   t.onerror=t.onabort=()=>reject(t.error)
  }
 })
}
async function openPack(blob){
 // "WPIC", the length of the list, the list itself, then the pictures.
 const head=new DataView(await blob.slice(0,8).arrayBuffer())
 if(head.getUint32(0)!==0x57504943)throw Error('Not a picture pack')
 const start=8+head.getUint32(4)
 const {files,...lists}=JSON.parse(await blob.slice(8,start).text())
 for(const entry of Object.values(files))entry[0]+=start
 packed={blob,files}
 Object.assign(real,lists)
}
async function addPack(file){
 if(!file)return
 const status=$('packStatus')
 status.textContent='Opening pictures…'
 try{
  await openPack(file)
  await packStore('readwrite',s=>s.put(file,'pack'))
  navigator.storage?.persist?.()
  location.reload()
 }catch(e){
  status.textContent=e.name==='QuotaExceededError'?'Not enough room on this device.':'Please choose the William.pictures file.'
 }
}
async function removePack(){
 await packStore('readwrite',s=>s.delete('pack'))
 location.reload()
}
function packSettings(){
 return `<h2>Movie pictures</h2><p>${packed?'Real movie pictures are on this device.':hasReal()?'Using the pictures folder.':'Open the picture pack once to see real posters and characters. It stays on this device.'}</p>
 <div class="row"><button onclick="$('pack').click()">${packed?'Update pictures':'Open picture pack'}</button>${packed?'<button onclick="removePack()">Remove pictures</button>':''}</div>
 <input id="pack" hidden type="file" onchange="addPack(this.files[0])"><p id="packStatus" role="status"></p>`
}
async function start(){
 if(!hasReal()){
  try{
   const blob=await packStore('readonly',s=>s.get('pack'))
   if(blob)await openPack(blob)
  }catch{}
 }
 useRealPictures()
 home()
}
