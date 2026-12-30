import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {webcrypto} from 'node:crypto'
const read=name=>readFileSync(name,'utf8')
const token=read('pictures/private-link.txt').match(/#pictures=([\w-]{43})/)[1]
const box=webcrypto.subtle
const key=await box.importKey('raw',Buffer.from(token,'base64url'),'AES-GCM',false,['encrypt','decrypt'])
const open=b=>box.decrypt({name:'AES-GCM',iv:b.subarray(0,12)},key,b.subarray(12))
await open(readFileSync('locked/index'))
const inline=name=>'data:text/javascript;base64,'+readFileSync(name).toString('base64')
const images=Object.fromEntries(readdirSync('.').filter(n=>n.endsWith('.webp')).map(n=>[n,readFileSync(n).toString('base64')]))
const html=read('family.html')
 .replace(/<script src="pictures\/pictures.js"><\/script>/,'')
 .replace(/<link rel="stylesheet" href="show.css[^"]*">/,()=>'<style>'+read('show.css')+'</style>')
 .replace(/<script src="([\w-]+\.js)[^"]*"><\/script>/g,(_,file)=>{
   let js=read(file)
   if(file==='real.js')js=js.replace(/game-shows.js\?v=\d+/,inline('game-shows.js'))
     .replace(/game-shows.css\?v=\d+/,'data:text/css;base64,'+readFileSync('game-shows.css').toString('base64'))
   if(file==='case.js')js=js.replace('${atlas}.webp','${familyArt[atlas+".webp"]}')
   if(file==='pictures.js')js=js.replace("'+atlas+'.webp","'+familyArt[atlas+'.webp']+'")
   if(file==='fx.js')js=js.replace("+(i<4?'worlds':'places')+'.webp","+familyArt[i<4?'worlds.webp':'places.webp']+'")
   if(/<\/script/i.test(js))throw Error(file)
   return '<script>'+js+'</script>'
 })
const data=Buffer.from(JSON.stringify({html,images}))
const iv=webcrypto.getRandomValues(new Uint8Array(12))
const output=Buffer.concat([iv,Buffer.from(await box.encrypt({name:'AES-GCM',iv},key,data))])
if(!Buffer.from(await open(output)).equals(data))throw Error('Verification failed')
writeFileSync('family.bin',output)
