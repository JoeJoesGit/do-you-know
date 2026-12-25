const app=document.querySelector('main'), $=id=>document.getElementById(id)
function mix(items){
 const a=[...items]
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
const library=[],bank=[]
for(const [studio,rows] of Object.entries(films))for(const line of rows.trim().split('\n')){
 const [name,emoji,roles,...facts]=line.trim().split('|')
 const m={name,emoji,studio,id:library.length,fav:/Toy Story|Shrek|Ice Age|Finding|Incredibles|Madagascar|Cars|Kung Fu|Dragon|Despicable|Croods|Pets|Sing|SpongeBob|Pony|Encanto|Frozen|Gnomeo|Hoodwinked|Kiki|Luca|Moana|Monsters|Totoro|Open Season|Piece by Piece|Pok.mon|Space Jam|Spider-Man|Spirited Away|Shaggy Dog|Zootopia/.test(name)||studio=='Pixar shorts'}
 library.push(m)
 const cast=roles?roles.split('/').map(pair=>pair.split(':')):[]
 function add(type,text,choices){
  bank.push({m,type,text,choices,key:name+'|'+text})
 }
 const live=/Jumanji|Shaggy Dog/.test(name)
 for(const [character,actor] of cast){
  const other=cast.filter(pair=>pair[0]!=character)
  add('Voices',live?'Who plays '+character+'?':'Who voices '+character+'?',[actor,...other.map(a=>a[1])])
  add('Characters','Which character does '+actor+(live?' play?':' voice?'),[character,...other.map(a=>a[0])])
 }
 for(const fact of facts){
  if(fact.startsWith('"')){
   const [,quote,choices]=fact.match(/^"(.+?[.!?]) (.+)$/)
   add('Quotes','Who said “'+quote+'”',choices.split('/'))
  }else{
   const [text,choices]=fact.split('?')
   add('Scenes',text+'?',choices.split('/'))
  }
 }
}
