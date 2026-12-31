// These are snapshots so a later edit to a question won't rewrite a report.
function validFlag(r){
 return r&&['key','movie','question','answer','picked','picture','date'].every(k=>typeof r[k]==='string'&&r[k].length<500)
  &&Array.isArray(r.options)&&r.options.length<=6&&r.options.every(s=>typeof s==='string'&&s.length<200)
}
function escapeHTML(s){
 return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
}
function reportForTurn(){
 return {
  key:q.key,movie:q.heading||q.m.name,question:q.text,answer:q.choices[0],
  picked:trail[position].miss||'',options:[...options],picture:q.alt||(q.photo?'Custom picture':q.real?.alt||''),
  date:new Date().toLocaleDateString()
 }
}
function reportText(r,sharing=true){
 const links=answerSources(r)
 return [r.movie+' · '+r.date,r.question,r.picture&&'Picture: '+r.picture,
  'Game answer: '+r.answer,r.picked&&'Last choice marked wrong: '+r.picked,
  'Choices: '+r.options.join(' / '),
  !links.length?'No checked source recorded.':sharing?links.map(([name,url])=>name+' — '+url).join('\n'):''
 ].filter(Boolean).join('\n')
}
function reviewLink(){
 const saved=save.flags.some(r=>r.key===q.key)
 $('reviewLink').innerHTML='<button class="quiet" onclick="checkPanel()">'+(saved?'Saved for review':'Check this answer')+'</button>'
}
function checkPanel(){
 const saved=save.flags.find(r=>r.key===q.key)
 present(`<h2>${saved?'Saved for review':'Check this answer'}</h2>
 <p>${q.heading||q.m.name}</p><p>${q.text}</p>
 ${done?'<p>Game answer <strong>'+q.choices[0]+'</strong></p>':''}
 ${saved?'<p>'+(storageOK?'You can find this in Settings under Questions to check.':'Storage unavailable. Share it before leaving.')+'</p><div class="row"><button class="prime" onclick="sendFlags(true)">Share question</button><button onclick="undoFlag()">Undo flag</button></div><div id="shareStatus" role="status"></div>':
 '<div class="row"><button class="prime" onclick="flagTurn()">I think it’s wrong</button></div><p>'+(sync?'Joe will take a look.':'Save it here to check later. Nothing gets sent.')+'</p>'}
 <button onclick="$('award').close()">Back to game</button>`)
}
function flagTurn(){
 if(!save.flags.some(r=>r.key===q.key))save.flags.unshift(reportForTurn())
 persist()
 reviewLink()
 checkPanel()
}
function undoFlag(){
 save.flags=save.flags.filter(r=>r.key!==q.key)
 persist()
 reviewLink()
 $('award').close()
}
function flagList(){
 const reports=save.flags
 page(`<h1>Questions to check</h1>
 ${reports.length?`<div class="row"><button class="prime" onclick="sendFlags(false)">Share list</button>
 <button onclick="sendFlags(false,true)">Copy list</button></div>
 <p>Marked questions take a break when there are others to play.</p><div id="shareStatus" role="status"></div>
 ${reports.map((r,i)=>`<section class="card report"><h2>${escapeHTML(r.movie)}</h2>
 <p>${escapeHTML(reportText(r,false).split('\n').slice(1).join('\n'))}</p>
 ${answerSources(r).map(([name,url])=>`<p><a style="color:var(--accent)" target="_blank" rel="noopener noreferrer" href="${url}">${escapeHTML(name)} ↗</a></p>`).join('')}
 <button class="small" onclick="resolveFlag(${i})">Mark checked</button></section>`).join('')}`:
 '<div class="card">No questions saved. After you answer, tap “Check this answer” to save one here.</div>'}
 <button onclick="settings()">Back to Settings</button>`,'menu',null,'flags',flagList)
}
function resolveFlag(i){
 const report=save.flags[i]
 present('<h2>Finished checking?</h2><p>'+escapeHTML(report.question)+'</p><p>This removes it from the list and returns it to play.</p><div class="row"><button id="confirmCheck">Mark checked</button><button onclick="$(\'award\').close()">Cancel</button></div>')
 $('confirmCheck').onclick=()=>{
  save.flags=save.flags.filter(r=>r.key!==report.key)
  persist()
  flagList()
 }
}
async function sendFlags(one,copy=false){
 const reports=one?save.flags.filter(r=>r.key===q.key):save.flags
 const text='Movie quiz questions to check\n\n'+reports.map(r=>reportText(r)).join('\n\n')
 const status=$('shareStatus')
 if(!copy&&navigator.share){
  try{await navigator.share({title:'Movie quiz questions',text});return}
  catch(e){if(e.name==='AbortError')return}
 }
 try{await navigator.clipboard.writeText(text);status.textContent='Copied. Paste into a message to share.'}
 catch{
  status.innerHTML='<p>Select and copy this into a message.</p><textarea aria-label="Questions to copy" readonly rows="7"></textarea>'
  status.lastChild.value=text
  status.lastChild.select()
 }
}
// Use recognizable scene descriptions instead of the visual accessibility captions.
const sceneSearch=[
 'Woody cowboy hat','Marlin Sydney harbour','Joe Gardner piano jazz',
 'Alberto Vespa','Shrek swamp','Genie lamp entrance','Carl house balloons take off',
 'Ash guitar performance','Po noodle shop','Scrat acorn','chess Pixar short',
 'Riley ice hockey','Dory shell trail parents reunion','Tune Squad basketball game',
 'Louis trumpet','Rapunzel Flynn frying pan'
]
function clipTerms(item){
 const {m,text,type,choices,alt}=item
 const title=m.name, answer=choices[0]
 if(item.photo)return title+' '+answer+' movie scene'
 if(item.clue!=null&&item.atlas!=='animals'&&sceneSearch[item.clue])return title+' '+sceneSearch[item.clue]+' scene'
 if(type==='Quotes')return title+' '+answer+' '+text.slice(10,-1)+' scene'
 if(type==='Voices'||type==='Characters'){
  const cast=text.replace(/^Who (voices|plays) |^Which character does | (voice|play)\?|\?$/g,'')
  return [title,cast,answer,/Jumanji|Shaggy Dog/.test(title)?'movie scene':'behind the scenes voice recording'].join(' ')
 }
 const words=text.replace(/[^a-zA-Z0-9À-ž’ ]/g,' ').split(/ +/).filter(w=>w&&!/^(a|an|the|how|who|what|where|why|does|do|is|was|to|for|in|of|it|that|this|these|one|on|which|movie|kind|animal|with|his|her|and|are|at|name|called|its|like|has|they)$/i.test(w))
 return [title,alt,...words.slice(0,6),item.guess?'':answer,'movie clip'].filter(Boolean).join(' ')
}
function youtubeLink(item){
 const url='https://www.youtube.com/results?search_query='+encodeURIComponent(clipTerms(item))
 return `<a class="watch" target="_blank" rel="noopener noreferrer" href="${url}" aria-label="Find on YouTube (opens in a new tab)"><svg aria-hidden="true" width="22" height="16" viewBox="0 0 22 16"><rect width="22" height="16" rx="5" fill="#ea0029"/><path d="M9 4 16 8 9 12Z" fill="white"/></svg>Find on YouTube ↗</a>`
}
