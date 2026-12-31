---
permalink: /game-shows.js
---
// The website sends this to copies of the game from before index.html became a
// front door (2026-12-30). Chrome can bring such a copy back from memory days
// later. It takes its own files from memory too, except game-shows.js, which it
// asks the website for. So this answers instead: fetch the current page and
// start it. The current game has game-shows.js inside locked/game.
try{
 // One try every ten minutes, and only if the current page really came, so it
 // can never go round in circles.
 if(Date.now()-(sessionStorage.getItem('left-old-copy')||0)>600000){
  sessionStorage.setItem('left-old-copy',Date.now())
  fetch(location.pathname,{cache:'reload'}).then(r=>r.ok?r.text():'').then(page=>page.includes('open.js')&&location.reload()).catch(()=>{})
 }
}catch{}
