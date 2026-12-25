// Add a theme here with a wide and a portrait image. "layout" picks the controls.
const themes=[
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
const explicit=themes.find(t=>new URLSearchParams(location.search).has(t.id))
applyTheme(explicit||themes.find(t=>t.id===remembered)||themes[0])
function themePicker(){
 return `<div class="themePicker" role="group" aria-label="Theme">
 <button onclick="switchTheme(-1)" aria-label="Previous theme">${glyph('back')}</button>
 <span aria-live="polite">${activeTheme.name}</span>
 <button onclick="switchTheme(1)" aria-label="Next theme">${glyph('back')}</button></div>`
}
function switchTheme(dir){
 const view=document.body.dataset.view
 const t=themes[(themes.indexOf(activeTheme)+themes.length+dir)%themes.length]
 const y=scrollY
 applyTheme(t)
 try{localStorage.setItem(themeKey,t.id)}catch{}
 try{history.replaceState(null,'','?'+t.id)}catch{}
 if(view==='home')home()
 else settings()
 const picker=document.querySelector('.themePicker')
 window.scrollTo(0,y)
 const control=picker.querySelector(dir<0?'button:first-child':'button:last-child')
 control.focus({preventScroll:true})
 picker.scrollIntoView({block:'nearest'})
}
