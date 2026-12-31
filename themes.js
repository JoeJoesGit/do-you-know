// Add a theme here with a wide and a portrait image. "layout" picks the controls.
const themes=document.body.hasAttribute('data-movie-themes')?[]:[
 {id:'palace',name:'Movie Palace',layout:'palace',wide:'palace.webp',tall:'grand.webp'},
 {id:'orbit',name:'Space Arcade',layout:'orbit',wide:'orbit.webp',tall:'cosmos.webp'}
]
const themeKey='william-theme'
let activeTheme,orbit
function applyTheme(t){
 activeTheme=t
 orbit=t.layout==='orbit'
 document.body.classList.remove('palace','orbit')
 document.body.classList.add(t.layout)
 document.body.style.setProperty('--wide','url('+t.wide+')')
 document.body.style.setProperty('--tall','url('+t.tall+')')
}
let remembered
try{remembered=localStorage.getItem(themeKey)}catch{}
function loadTheme(){
 const params=new URLSearchParams(location.search)
 const explicit=themes.find(t=>params.has(t.id))
 applyTheme(explicit||themes.find(t=>t.id===remembered)||themes[0])
}
if(themes.length)loadTheme()
function themePicker(){
 return `<div class="themePicker" role="group" aria-label="Theme">
 <button onclick="switchTheme(-1)" aria-label="Previous theme">${glyph('back')}</button>
 <span aria-live="polite">${activeTheme.name}</span>
 <button onclick="switchTheme(1)" aria-label="Next theme">${glyph('back')}</button></div>`
}
const themeInterval=3*60*1000
let themeDue=Date.now()+themeInterval
function advanceTheme(dir){
 const t=themes[(themes.indexOf(activeTheme)+themes.length+dir)%themes.length]
 applyTheme(t)
 themeDue=Date.now()+themeInterval
 try{localStorage.setItem(themeKey,t.id)}catch{}
 keepAddress()
}
function keepAddress(){
 try{history.replaceState(history.state,'','?'+activeTheme.id+location.hash)}catch{}
}
// Wait for a screen change during play. Never swap art beneath a question.
function rotateIfDue(){
 if(!save.autoTheme||document.hidden||themes.length<2||Date.now()<themeDue)return
 advanceTheme(1)
 const label=document.querySelector('.themePicker span')
 if(label)label.textContent=activeTheme.name
 const scene=document.querySelector('.homeScene img')
 if(scene&&activeTheme.file){scene.dataset.real=activeTheme.file;fill(scene)}
}
function rotateOnHome(){
 if(document.body.dataset.view==='home'&&!document.querySelector('dialog[open]'))rotateIfDue()
}
setInterval(rotateOnHome,1000)
document.addEventListener('visibilitychange',rotateOnHome)
function switchTheme(dir){
 const view=document.body.dataset.view
 const y=scrollY
 advanceTheme(dir)
 if(view==='home')home()
 else settings()
 const picker=document.querySelector('.themePicker')
 window.scrollTo(0,y)
 const control=picker.querySelector(dir<0?'button:first-child':'button:last-child')
 control.focus({preventScroll:true})
 picker.scrollIntoView({block:'nearest'})
}
