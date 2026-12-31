const ranks=['Locked','Bronze','Silver','Gold','Amethyst','Diamond','Rainbow']
const series=[
 ['Toy Story','Toy Box'],['Finding','Ocean Expert'],['Shrek','Swamp Star'],['Cars','Speed Racer'],['Ice Age','Ice Age'],['Madagascar','Madagascar'],['Sing','Sing'],['Kung Fu Panda','Kung Fu Panda'],['The Croods','The Croods'],['Despicable Me','Despicable Me'],['Frozen','Frozen'],['How to Train Your Dragon','Dragon Trainer'],['The Secret Life of Pets','Pet Expert'],['The SpongeBob','Bikini Bottom'],['My Little Pony','Pony Expert'],[/^(The Incredibles|Incredibles 2)/,'Super Family']
]
function medals(){
 const all=()=>true
 const items=[
  ['Star Player',save.wins,[3,12,35,90,200,500],'correct answers',all],
  ['Movie Explorer',Object.keys(save.movies).length,[3,8,16,32],'different movies',all],
  ['Movie Legend',save.wins,[100,250,500,1000],'correct answers',all],
  ...Object.entries({Voices:'Voice Detective',Quotes:'Quote King',Scenes:'Scene Expert',Characters:'Cast Champion',Pictures:'Eagle Eye'}).map(([type,name])=>[name,save.types[type]||0,[4,12,30,60],type.slice(0,-1).toLowerCase()+' questions right',q=>q.type===type]),
  ...series.map(([pattern,title])=>{
   const matches=k=>typeof pattern=='string'?k.startsWith(pattern):pattern.test(k)
   const total=Object.entries(save.movies).reduce((v,[name,n])=>v+(matches(name)?n:0),0)
   return [title,total,[5,15,35,75],'correct answers',q=>matches(q.m.name)]
  })
 ]
 return items.map(([name,n,goals,unit,match],id)=>{
  const level=goals.filter(goal=>n>=goal).length
  return {name,n,goals,unit,match,id,level,next:goals[level]}
 })
}
function trophy(level,id){
 if(id>0)return statuette(level,id)
 const i=Math.max(0,level-1)
 return `<i class="cup cup${level}" aria-hidden="true" style="--x:${[0,50,100][i%3]}%;--y:${i<3?'top':'bottom'}"></i>`
}
function trophies(){
 const items=medals().sort((a,b)=>b.level-a.level||(b.n/(b.next||1))-(a.n/(a.next||1)))
 let shelves=''
 for(let i=0;i<items.length;i+=3){
  shelves+='<div class="shelf">'+items.slice(i,i+3).map(a=>`<button class="slot ${a.level?'earned':''}" onclick="inspect(${a.id})">${trophy(a.level,a.id)}
  <span class="plate">${a.name}<small>${a.level?ranks[a.level]:a.n+' / '+a.next}</small></span></button>`).join('')+'</div>'
 }
 page(`<h1>William’s Trophy Case</h1><div class="row"><span>${items.filter(a=>a.level).length} of ${items.length} collected</span><button class="small" onclick="backup()">Save a copy</button></div>
 <div class="case">${shelves}</div><button onclick="home()">Home</button>`,'case',null,'trophies',trophies)
}
function progress(a){
 return a.next?`<progress value="${a.n}" max="${a.next}"></progress><div>${a.n} / ${a.next} for ${ranks[a.level+1]}</div>`:'All '+a.goals.length+' levels earned!'
}
function present(content){
 const d=$('award')
 d.innerHTML=content
 if(!d.open)d.showModal()
 settle()
 d.scrollTop=0
}
function inspect(id){
 const a=medals()[id]
 const answers=save.history.map(k=>bank.find(x=>x.key===k)).filter(x=>x&&a.match(x)).slice(0,5)
 present(`<button class="close" aria-label="Close" onclick="$('award').close()">${glyph('no')}</button>
 <h2>${a.name}</h2>${trophy(a.level,a.id)}<h3>${ranks[a.level]}</h3><p>${a.n} ${a.unit}</p>${progress(a)}
 <div class="ranks">${a.goals.map((g,i)=>`<div class="${i<a.level?'won':''}">${trophy(i+1,a.id)}${g}</div>`).join('')}</div>
 ${answers.length?'<h3>Recent correct answers</h3>'+answers.map(x=>`<div class="log"><small>${x.m.name}</small>${x.clue==null?'':'<div class="clue" style="'+clueStyle(x.clue,x.atlas)+'"></div>'}${x.text}<strong>${x.choices[0]}</strong></div>`).join(''):''}
 <button onclick="$('award').close()">Back to case</button>`)
}
function celebrate(items){
 const [a,...rest]=items
 present(`<canvas id="shower"></canvas><h2>${a.level===1?'New trophy!':'Level up!'}</h2>
 <div class="reveal">${trophy(a.level,a.id)}</div>
 <h3>${a.name}</h3><strong>${ranks[a.level]} · Level ${a.level}</strong><p>${a.n} ${a.unit}</p>${progress(a)}
 <div class="row"><button class="prime" id="continue">${rest.length?'Next trophy':'Keep playing'} ›</button></div>`)
 $('continue').onclick=()=>rest.length?celebrate(rest):$('award').close()
 sfx('prize')
 fire($('award').querySelector('.reveal'),true)
}
// The globe and reel are overall milestones. Each category then has its own sculpt.
function statuette(level,id){
 const sprite=id===1?0:id===2?22:id-2
 const n=sprite%12,atlas=sprite>=12?'moreprizes':'prizes'
 const gilding=level>=3?`<svg class="wings" viewBox="0 0 100 100">
 <path d="M49 88Q13 88 3 30L19 46L12 23L32 48L31 31L49 57Z"/>
 <path d="M51 88Q87 88 97 30L81 46L88 23L68 48L69 31L51 57Z"/>
 </svg>`:''
 return `<i class="cup award tier${level}" aria-hidden="true">
 ${gilding}<i class="object" style="background-image:url(${atlas}.webp);background-position:${n%4*100/3}% ${Math.floor(n/4)*50}%"></i>
 <i class="base">${'★'.repeat(level)}</i>
 ${level===4?'<i class="crown"></i>':''}</i>`
}
