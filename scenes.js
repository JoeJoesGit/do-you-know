// Original stage scenery. Each set can serve several movies.
const sets=[
 [/Toy Story/,'#56bafb','#3657ba','clouds','🪁','🧸','🪀','🚂'],
 [/Cars/,'#f45a3a','#36143f','track','🏎️','🏁','🏆','🏎️'],
 [/Frozen|Ice Age|Merry Madagascar|Halls/,'#71d8fa','#363a9b','snow','⛷️','🌲','⛄','🌲'],
 [/Shrek|Brave|Dragon|Tangled|Pony|Beauty and|Frozen/,'#a877d9','#23154c','hills','🌲','🏰','🌳','🌷'],
 [/Sing|Piece by Piece|Coco|Soul/,'#c93288','#290c59','music','🎸','🎹','🎙️','🎷'],
 [/Madagascar|Jumanji|Lion King|Croods|Kung Fu|Totoro|Encanto|Bug|Open Season|Turning Red/,'#1caa91','#033c49','hills','🌴','🌺','🌿','🌳'],
 [/Incredibles|Despicable|Spider|Pets|Captain Underpants|Big Hero|Zootopia|Monsters|LEGO/,'#6436ac','#17124b','city','🌃','🏙️','🌆','🌃']
]
const scenery=document.createElement('div')
scenery.id='scenery'
document.body.append(scenery)
function setStage(m){
 const set=m&&sets.find(a=>a[0].test(m.name))
 document.body.classList.toggle('set',!!set)
 if(!set){scenery.replaceChildren();return}
 const [,sky,base,style,...props]=set
 scenery.style.background='linear-gradient('+sky+','+base+')'
 const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
 let decor=''
 if(style=='clouds')decor=many(20,i=>`<g transform="translate(${i%4*325+(Math.floor(i/4)%2)*145-70} ${40+Math.floor(i/4)*165})" fill="#ffffff63"><circle cx="44" cy="26" r="36"/><rect width="112" height="39" rx="22" y="23"/></g>`)
 if(style=='city')decor=many(22,i=>`<g transform="translate(${i*56} ${510-i*73%290})"><rect width="54" height="530" fill="#190e49"/>${many(18,j=>`<rect x="${7+j%3*15}" y="${12+Math.floor(j/3)*21}" width="9" height="13" fill="${(i+j)%3?'#ffc84d':'#423093'}"/>`)}</g>`)
 if(style=='hills'||style=='snow')decor='<circle cx="1080" cy="121" r="60" fill="#fff3ce"/>'+many(8,i=>`<path d="M${i*180-220} 740l180 -${340+i*67%235}L${i*180+140} 740Z" fill="${style=='snow'?'#e6fbff':'#114761'}" opacity=".5"/>`)+'<path d="M0 500Q600 920 1200 450V740H0" fill="'+(style=='snow'?'#b3e2ff':'#085057')+'"/>'
 if(style=='track')decor='<path fill="#251b3c" d="M0 740 560 260H640L1200 740"/>'+many(60,i=>`<rect x="${i%30*40}" y="${650+40*Math.floor(i/30)}" width="40" height="40" fill="${(i+Math.floor(i/30))%2?'#111':'#fff'}"/>`)
 if(style=='music'||style=='snow')decor+=many(55,i=>`<text x="${i*173%1200}" y="${i*219%740}" font-size="${22+i%25}" fill="#fff9">${style=='snow'?'❄':'♫'}</text>`)
 scenery.innerHTML=`<svg width="100%" height="100%" viewBox="0 0 1200 730" preserveAspectRatio="none">${decor}</svg>`+props.map((p,i)=>`<span style="left:${[1,8,83,91][i]}%;bottom:${[1,8,8,1][i]}%">${p}</span>`).join('')
}
// Optional local pictures stay in this tab. File names are matched to roles.
const photos=new Map()
function loadPictures(files){
 for(const file of files){
  if(!/^image\/(jpeg|png|webp|gif|avif)$/i.test(file.type))continue
  const name=norm(file.name.replace(/\.[^.]+$/,''))
  if(photos.has(name))URL.revokeObjectURL(photos.get(name))
  photos.set(name,URL.createObjectURL(file))
 }
 const matches=bank.filter(q=>q.type=='Characters'&&photos.has(norm(q.choices[0])))
 if(!matches.length){$('status').textContent='No names matched. Try a file named after a character.';return}
 pool=matches.map(q=>({...q,key:'pic'+q.key,text:'Who is this?',photo:photos.get(norm(q.choices[0]))}))
 selected=null;typed=false;next()
}
