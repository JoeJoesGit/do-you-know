// Each row points at a cell in a 4 x 4 atlas. Photos from the custom
// picker are temporary and never written to this manifest or to a save.
const animalClues=[
 ['Kung Fu Panda','Po/Shifu/Oogway/Tigress','A giant panda'],
 ['Sing','Buster Moon/Johnny/Rosita/Ash','A koala'],
 ['Gnomeo & Juliet','Featherstone/Nanette/Tybalt/Gnomeo','A flamingo'],
 ['Finding Nemo','Crush/Gill/Bruce/Nigel','A sea turtle'],
 ['Madagascar','Melman/Marty/Alex/Gloria','A giraffe'],
 ['Madagascar','Marty/Melman/Gloria/Alex','A zebra'],
 ['The Lion King','Timon/Pumbaa/Rafiki/Zazu','A meerkat'],
 ['Madagascar','Alex/Marty/Gloria/Melman','A lion'],
 ['Madagascar','Skipper/King Julien/Maurice/Gloria','A penguin'],
 ['Turning Red','Mei/Miriam/Priya/Abby','A red panda'],
 ['Finding Dory','Bailey/Destiny/Hank/Marlin','A beluga whale'],
 ['Finding Dory','Destiny/Bailey/Dory/Jenny','A whale shark'],
 ['Zootopia','Flash/Judy Hopps/Nick Wilde/Chief Bogo','A sloth'],
 ['Tangled','Pascal/Maximus/Flynn Rider/Rapunzel','A chameleon'],
 ['Finding Nemo','Nigel/Crush/Marlin/Bruce','A pelican'],
 ['Ratatouille','Remy/Linguini/Colette/Anton Ego','A rat']
]
const moviePrompts=[
 'Which movie has a toy sheriff who wears a hat like this?',
 'In which movie does a father swim to this city to find his son?',
 'Which movie follows a jazz pianist named Joe?',
 'In which movie do two sea monsters dream of buying one of these?',
 'Which movie starts with an ogre living in a place like this?',
 'In which movie does rubbing this bring out a blue genie?',
 'In which movie do these carry a house to Paradise Falls?',
 'In which movie does a porcupine rock out on this instrument?',
 'Which movie has a panda helping his dad serve this dish?',
 'Which movie has a squirrel called Scrat chasing one of these?',
 'Which short has an old man playing this game against himself?',
 'Which movie follows the emotions of a girl who plays this sport?',
 'Which movie has a blue fish following a trail of these to find her parents?',
 'In which movie does Michael Jordan play this sport with the Tune Squad?',
 'Which movie has a New Orleans alligator who plays this?',
 'In which movie does a princess with very long hair swing one of these?'
]
function addPictures(){
 const props=bank.filter(a=>a.clue!=null)
 for(const [i,[name,choices,alt]] of animalClues.entries()){
  const m=library.find(m=>m.name===name)
  const text=i===9?'Who turns into this kind of animal?':'Which character is this kind of animal?'
  bank.push({m,type:'Pictures',text,choices:choices.split('/'),key:name+'|animal'+i,clue:i,atlas:'animals',alt})
 }
 for(const [i,text] of moviePrompts.entries()){
  const {m,alt}=props[i]
  const names=props.filter(p=>p.m!==m).map(p=>p.m.name)
  bank.push({m,type:'Pictures',text,choices:[m.name,...names],key:m.name+'|guess'+i,clue:i,atlas:'clues',alt,guess:true})
 }
}
function pictureMenu(){
 page(`<h1>Picture Quiz</h1>
 <section class="pack">
 ${realMenu()}
 ${[['Movie Animals','animals',6],['Props & Places','clues',5],['Name the Movie','clues',10]].map(([name,atlas,i],j)=>bank.some(q=>q.type==='Pictures'&&[q.atlas==='animals',q.clue!=null&&!q.atlas,q.clue!=null&&q.guess][j])?
 `<button onclick="picturePlay(${j})"><div class="clue" style="${clueStyle(i,atlas)}"></div><span>${name}</span><b>›</b></button>`:'').join('')}
 </section><button class="prime" onclick="play('Pictures')">Mix them all</button>`,'menu',null,'pictures',pictureMenu)
}
function picturePlay(set){
 selected=null
 pool=bank.filter(q=>q.type==='Pictures'&&[q.atlas==='animals',q.clue!=null&&!q.atlas,q.clue!=null&&q.guess][set])
 beginRound()
}
function clueStyle(i,atlas='clues'){
 return 'background-image:url('+atlas+'.webp);background-position:'+i%4*100/3+'% '+Math.floor(i/4)*100/3+'%'
}
function enlarge(){
 const p=questionPicture(q)
 if(p)present(`<img class="full" alt="${escapeHTML(p.alt)}" ${realImage(p.file)}>
 <button onclick="$('award').close()">Back to question</button>`)
 if(q.clue==null)return
 present(`<div class="clue large" role="img" aria-label="${q.alt}" style="${clueStyle(q.clue,q.atlas)}"></div>
 <button onclick="$('award').close()">Back to question</button>`)
}
