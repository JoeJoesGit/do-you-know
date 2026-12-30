// Saves William's progress and feedback. Runs on Cloudflare Workers with a D1
// database bound as DB and one secret, KEYS, such as "william:KEY test:KEY view:KEY".
// See README.md beside this file. No keys or addresses belong in the repository.
const site='https://joejoesgit.github.io'
const tables=[
 'CREATE TABLE IF NOT EXISTS counts(player TEXT,device TEXT,kind TEXT,id TEXT,n INTEGER,PRIMARY KEY(player,device,kind,id)) WITHOUT ROWID',
 'CREATE TABLE IF NOT EXISTS marks(player TEXT,kind TEXT,id TEXT,at INTEGER,value TEXT,PRIMARY KEY(player,kind,id)) WITHOUT ROWID',
 'CREATE TABLE IF NOT EXISTS devices(player TEXT,device TEXT,seen INTEGER,PRIMARY KEY(player,device)) WITHOUT ROWID'
]
let ready
function prepare(db){
 ready??=db.batch(tables.map(sql=>db.prepare(sql))).catch(e=>{ready=null;throw e})
 return ready
}
const keysOf=env=>Object.fromEntries(String(env.KEYS||'').trim().split(/\s+/).map(x=>x.split(':')))

const text=(s,max)=>typeof s==='string'&&s.length<=max
function validCounts(counts){
 return counts&&typeof counts==='object'&&!Array.isArray(counts)&&Object.entries(counts).every(([k,n])=>/^[a-z]+\|/.test(k)&&k.length<600&&Number.isSafeInteger(n)&&n>=0&&n<1e9)
}
function validMarks(marks){
 return Array.isArray(marks)&&marks.length<=5000&&marks.every(m=>text(m.kind,20)&&/^[a-z]+$/.test(m.kind)&&text(m.id,600)&&Number.isSafeInteger(m.at)&&text(m.value,60000))
}

// Every device only ever raises its own counts, so a repeated or late save
// changes nothing and two devices cannot overwrite each other.
async function saveProgress(request,env){
 const body=await request.text()
 if(body.length>3e6)return {status:413}
 let data
 try{data=JSON.parse(body)}catch{return {status:400}}
 const player=Object.entries(keysOf(env)).find(([name,key])=>name!=='view'&&key&&key===data.key)?.[0]
 if(!player)return {status:403}
 const {device,counts={},marks=[]}=data
 if(!text(device,40)||!/^[\w-]{8,}$/.test(device)||!validCounts(counts)||!validMarks(marks))return {status:400}
 const db=env.DB
 await prepare(db)
 const work=data.look?[]:[db.prepare('INSERT INTO devices VALUES(?,?,?) ON CONFLICT DO UPDATE SET seen=excluded.seen').bind(player,device,Date.now())]
 if(Object.keys(counts).length)work.push(db.prepare(`INSERT INTO counts
  SELECT ?,?,substr(key,1,instr(key,'|')-1),substr(key,instr(key,'|')+1),value FROM json_each(?) WHERE true
  ON CONFLICT DO UPDATE SET n=excluded.n WHERE excluded.n>n`).bind(player,device,JSON.stringify(counts)))
 if(marks.length)work.push(db.prepare(`INSERT INTO marks
  SELECT ?,value->>'kind',value->>'id',value->>'at',value->>'value' FROM json_each(?) WHERE true
  ON CONFLICT DO UPDATE SET at=excluded.at,value=excluded.value WHERE excluded.at>at`).bind(player,JSON.stringify(marks)))
 if(work.length)await db.batch(work)
 if(!data.pull)return {status:200,body:{ok:true}}
 // Only what the game shows: totals, bests, and which questions came up.
 const [mine,others,shared]=await db.batch([
  db.prepare("SELECT kind||'|'||id AS k,n FROM counts WHERE player=? AND device=? AND kind IN('w','m','t','b')").bind(player,device),
  db.prepare("SELECT kind||'|'||id AS k,CASE kind WHEN 'b' THEN max(n) ELSE sum(n) END AS n FROM counts WHERE player=? AND device<>? AND kind IN('w','m','t','b','seen','right') GROUP BY kind,id").bind(player,device),
  db.prepare("SELECT kind,id,at,value FROM marks WHERE player=? AND kind IN('like','flag','ask')").bind(player)
 ])
 const table=r=>Object.fromEntries(r.results.map(x=>[x.k,x.n]))
 return {status:200,body:{ok:true,mine:table(mine),others:table(others),marks:shared.results}}
}

// Pages for the Google Sheet. Titles first, then one row per line.
const pages={
 days:[['Day','Minutes played','Times opened','Questions finished','Questions new to him','Failed saves'],
  `SELECT id,round(sum(iif(kind='time',n,0))/60.0,1),sum(iif(kind='open',n,0)),sum(iif(kind='done',n,0)),sum(iif(kind='new',n,0)),sum(iif(kind='fail',n,0))
   FROM counts WHERE player=?1 AND kind IN('time','open','done','new','fail') GROUP BY id ORDER BY id DESC`],
 movies:[['Movie or show','Questions in the game','Questions he has had','Not seen yet','Times asked','Answered correctly','Needed another guess','Asked for the answer','Stars'],
  `WITH played AS(SELECT substr(id,1,instr(id,'|')-1) movie,count(DISTINCT iif(kind='seen',id,NULL)) had,sum(iif(kind='seen',n,0)) seen,sum(iif(kind='right',n,0)) ok,sum(iif(kind='miss',n,0)) miss,sum(iif(kind='show',n,0)) shown
    FROM counts WHERE player=?1 AND kind IN('seen','right','miss','show') GROUP BY 1),
   stars AS(SELECT id movie,sum(n) n FROM counts WHERE player=?1 AND kind='m' GROUP BY id),
   game AS(SELECT j.key movie,j.value total FROM marks,json_each(marks.value) j WHERE player=?1 AND marks.kind='bank')
   SELECT g.movie,g.total,coalesce(had,0),max(0,g.total-coalesce(had,0)),coalesce(seen,0),coalesce(ok,0),coalesce(miss,0),coalesce(shown,0),coalesce(s.n,0)
   FROM game g LEFT JOIN played p ON p.movie=g.movie LEFT JOIN stars s ON s.movie=g.movie ORDER BY 5 DESC,1`],
 activities:[['Activity','Times started'],
  "SELECT id,sum(n) FROM counts WHERE player=?1 AND kind='mode' GROUP BY id ORDER BY 2 DESC"],
 questions:[['Movie or show','Question','Game answer','Times asked','Answered correctly','Needed another guess','Asked for the answer','Wrong answer he picked most'],
  `WITH q AS(SELECT id,sum(iif(kind='seen',n,0)) seen,sum(iif(kind='right',n,0)) ok,sum(iif(kind='miss',n,0)) miss,sum(iif(kind='show',n,0)) shown
    FROM counts WHERE player=?1 AND kind IN('seen','right','miss','show') GROUP BY id HAVING miss+shown>0),
   picks AS(SELECT m.id,j.value pick,sum(c.n) n FROM marks m,json_each(m.value,'$.options') j JOIN counts c ON c.player=?1 AND c.kind='pick' AND c.id=m.id||'|'||j.value WHERE m.player=?1 AND m.kind='q' GROUP BY 1,2)
   SELECT m.value->>'movie',m.value->>'text',m.value->>'answer',seen,ok,miss,shown,coalesce((SELECT pick||' ('||n||')' FROM picks WHERE picks.id=q.id ORDER BY n DESC LIMIT 1),'')
   FROM q JOIN marks m ON m.player=?1 AND m.kind='q' AND m.id=q.id ORDER BY miss+shown DESC,1,2`],
 reports:[['Date','Movie or show','Question','Game answer','His last wrong guess','Picture','Status'],
  "SELECT value->>'$.report.date',value->>'$.report.movie',value->>'$.report.question',value->>'$.report.answer',value->>'$.report.picked',value->>'$.report.picture',iif(value->>'$.on','To check','Checked or taken back') FROM marks WHERE player=?1 AND kind='flag' ORDER BY value->>'$.on' DESC,at DESC"],
 requests:[['Date','Movie he asked for','Status','Change it'],
  "SELECT value->>'date',value->>'text',coalesce(value->>'off','On his list'),id FROM marks WHERE player=?1 AND kind='ask' ORDER BY value->>'off' IS NOT NULL,value->>'date' DESC,id"]
}
const stamp=ms=>ms?new Date(ms).toISOString().slice(0,16).replace('T',' ')+' UTC':'Never'
async function summary(db,player){
 const one=sql=>db.prepare(sql).bind(player)
 const [a,b,c,d,e]=(await db.batch([
  one("SELECT sum(iif(kind='w',n,0)) stars,count(DISTINCT iif(kind='seen',id,NULL)) had,max(iif(kind='time',id,NULL)) last FROM counts WHERE player=? AND kind IN('w','seen','time')"),
  one('SELECT count(*) n,max(seen) seen FROM devices WHERE player=?'),
  one("SELECT sum(j.value) n FROM marks,json_each(marks.value) j WHERE player=? AND marks.kind='bank'"),
  one("SELECT round(sum(iif(kind='time',n,0))/60.0) minutes,sum(iif(kind='new',n,0)) fresh,count(DISTINCT iif(kind='time',id,NULL)) days FROM counts WHERE player=? AND kind IN('time','new') AND id>date('now','-7 days')"),
  one("SELECT sum(kind='flag' AND value->>'$.on') flags,sum(kind='ask' AND value->>'$.off' IS NULL) asks FROM marks WHERE player=? AND kind IN('flag','ask')")
 ])).map(r=>r.results[0])
 const left=Math.max(0,(c.n||0)-a.had)
 return [['What','Now'],['Stars',a.stars||0],['Last day he played',a.last||'Not yet'],['Game last checked in',stamp(b.seen)],
  ['Days played, last 7 days',d.days],['Minutes played, last 7 days',d.minutes||0],
  ['Questions in the game',c.n||0],['Questions he has not had yet',left],['New questions used, last 7 days',d.fresh||0],
  ['Weeks until he has seen them all',d.fresh?Math.round(left/d.fresh):'Not enough play yet'],
  ['Answers he says are wrong, to check',e.flags||0],['Movies on his request list',e.asks||0],['Devices connected so far',b.n],
  ['This page made',stamp(Date.now())]]
}
const cell=v=>'"'+String(v??'').replace(/^(?=[=+@-]\D)/,"'").replaceAll('"','""').replace(/\s+/g,' ')+'"'
const csv=rows=>rows.map(r=>r.map(cell).join(',')).join('\n')
async function view(path,env,origin){
 const [,key,player,file='']=path.match(/^\/view\/([\w-]+)\/(\w+)\/(\w+)\.\w+$/)||[]
 const keys=keysOf(env)
 if(!keys.view||key!==keys.view||player==='view'||!keys[player])return new Response('Not found',{status:404})
 await prepare(env.DB)
 const headers={'content-type':'text/csv; charset=utf-8','cache-control':'no-store'}
 if(file==='summary')return new Response(csv(await summary(env.DB,player)),{headers})
 if(file==='backup'){
  const all=await env.DB.batch(['counts','marks','devices'].map(t=>env.DB.prepare(`SELECT * FROM ${t} WHERE player=?`).bind(player)))
  return Response.json({made:new Date(),player,counts:all[0].results,marks:all[1].results,devices:all[2].results},{headers:{'cache-control':'no-store'}})
 }
 const load=async name=>{
  const rows=await env.DB.prepare(pages[name][1]).bind(player).raw()
  if(name==='requests')for(const row of rows)row[3]=`${origin}/request/${key}/${player}/${row[3]}`
  return [pages[name][0],...rows]
 }
 if(file==='now')return livePage(player,await summary(env.DB,player),await Promise.all(Object.keys(sections).map(load)))
 if(!Object.hasOwn(pages,file))return new Response('Not found',{status:404})
 return new Response(csv(await load(file)),{headers})
}

// The same numbers as a page for Joe's phone, read fresh on every opening and
// again when he comes back to a page left open.
const sections={days:'Day by day',movies:'Movies and shows',activities:'Activities',requests:'Movies he asked for',reports:'Answers he says are wrong',questions:'Questions he missed'}
const day=v=>/^\d{4}-\d\d-\d\d$/.test(v)?new Date(v).toLocaleDateString('en-US',{timeZone:'UTC',weekday:'short',month:'short',day:'numeric'}):v
const eastern=v=>/ UTC$/.test(v)?new Date(v.replace(' UTC','Z').replace(' ','T')).toLocaleString('en-US',{timeZone:'America/New_York',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):day(v)
function livePage(player,[,...facts],tables){
 const show=v=>/^https:/.test(v)?`<a href="${html(v)}">Change it</a>`:html(eastern(v??''))
 const table=([head,...rows])=>rows.length?`<div><table><tr>${head.map(h=>`<th>${html(h)}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(v=>`<td>${show(v)}</td>`).join('')}</tr>`).join('')}</table></div>`:'<p>Nothing yet.</p>'
 return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${player==='william'?"William's game":'Test player'}</title>
<style>:root{color-scheme:light dark}body{font:17px/1.45 system-ui;max-width:50em;margin:0 auto;padding:1em}h1{font-size:1.5em}dl div{display:flex;justify-content:space-between;gap:1em;padding:.25em 0}dd{margin:0;font-weight:600;text-align:right}details{border-top:1px solid #8886}summary{padding:.8em 0;font-weight:600;cursor:pointer}details div{overflow-x:auto}table{border-collapse:collapse;font-size:.9em;margin-bottom:1em}th,td{text-align:left;vertical-align:top;padding:.4em .8em .4em 0;border-bottom:1px solid #8884;min-width:4em}</style>
<h1>${player==='william'?"William's game":'Test player'}</h1><dl>${facts.map(([k,v])=>`<div><dt>${html(k)}</dt><dd>${show(v)}</dd></div>`).join('')}</dl>
${Object.values(sections).map((title,i)=>`<details><summary>${title} (${tables[i].length-1})</summary>${table(tables[i])}</details>`).join('')}
<script>const made=Date.now();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-made>60000)location.reload()})</script></html>`,
  {headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store','referrer-policy':'no-referrer','x-robots-tag':'noindex'}})
}

// The Sheet links here so Joe can take a request off his list, or put it back.
// Opening the page changes nothing, because Sheets and chat apps preview links.
const html=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`)
async function changeRequest(request,path,env){
 const [,key,player,id]=path.match(/^\/request\/([\w-]+)\/(\w+)\/([\w-]+)$/)||[]
 const keys=keysOf(env)
 if(!keys.view||key!==keys.view||player==='view'||!keys[player])return new Response('Not found',{status:404})
 await prepare(env.DB)
 const row=await env.DB.prepare("SELECT at,value FROM marks WHERE player=? AND kind='ask' AND id=?").bind(player,id).first()
 if(!row)return new Response('Not found',{status:404})
 const {off,...ask}=JSON.parse(row.value)
 let gone=!!off
 if(request.method==='POST'){
  gone=(await request.formData()).get('to')==='off'
  await env.DB.prepare("UPDATE marks SET at=?,value=? WHERE player=? AND kind='ask' AND id=?")
   .bind(Math.max(Date.now(),row.at+1),JSON.stringify(gone?{...ask,off:'Taken off'}:ask),player,id).run()
 }
 return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Movie request</title>
<style>body{font:20px/1.5 system-ui;max-width:28em;margin:3em auto;padding:0 1em}button{font:inherit;padding:.6em 1.2em}</style>
<h1>${html(ask.text)}</h1><p>${gone?'This is off his list. His phone catches up the next time he opens the game.':'This is on his list of movies he asked for.'}</p>
<form method="post"><button name="to" value="${gone?'on':'off'}">${gone?'Put it back on his list':'Take it off his list'}</button></form></html>`,
  {headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store','referrer-policy':'no-referrer'}})
}

export default {
 async fetch(request,env){
  const {pathname,origin:self}=new URL(request.url)
  const origin=request.headers.get('origin')||''
  const headers={'access-control-allow-origin':origin===site||/^http:\/\/localhost:\d+$/.test(origin)?origin:site,vary:'origin','cache-control':'no-store'}
  try{
   if(request.method==='POST'&&pathname==='/save'){
    const {status,body={ok:false}}=await saveProgress(request,env)
    return Response.json(body,{status,headers})
   }
   if(request.method==='GET'&&pathname.startsWith('/view/'))return await view(pathname,env,self)
   if(['GET','POST'].includes(request.method)&&pathname.startsWith('/request/'))return await changeRequest(request,pathname,env)
   if(pathname==='/')return new Response(env.DB&&env.KEYS?'Ready':'Not set up yet: '+[!env.DB&&'the database binding DB',!env.KEYS&&'the secret KEYS'].filter(Boolean).join(' and ')+' is missing')
   return new Response('Not found',{status:404})
  }catch(e){
   console.error(e)
   return Response.json({ok:false},{status:500,headers})
  }
 }
}
