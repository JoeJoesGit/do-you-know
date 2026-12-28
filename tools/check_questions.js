// Checks the story questions for mistakes a machine can see. Facts still need a
// second reader. Usage: node tools/check_questions.js [stories-1.js|stories-2.js]
const fs=require('fs'),path=require('path'),vm=require('vm')
const root=path.join(__dirname,'..'),only=process.argv[2]
const read=f=>fs.readFileSync(path.join(root,f),'utf8')
const files=['movies.js','bank.js','sources.js','collection.js','stories.js','stories-1.js','stories-2.js']
const problems=[]
const run=code=>vm.runInNewContext(code,{console:{error:t=>problems.push(t)}})
const marked=files.map(f=>f.startsWith('stories-')?`var before=bank.length\n${read(f)}\nfor(const x of bank.slice(before))x.file='${f}'`:read(f)).join('\n')
const {bank,evidence}=run(marked.replace('const app=document','const app=0&&document')+'\n;({bank,evidence:[...evidence]})')
const sources=new Map(evidence)
const plain=s=>s.toLowerCase().replace(/^(a|an|the) /,'').replace(/[^\p{L}\p{N} ]/gu,'')
const keys=new Set(),perTitle={}
for(const x of bank){
 const say=t=>problems.push(`${x.m.name} | ${x.text} | ${t}`)
 if(keys.has(x.key))say('asked twice')
 keys.add(x.key)
 if(!x.file||only&&x.file!==only)continue
 ;(perTitle[x.m.name]??=[]).push(x)
 if(x.choices.length!==4||x.choices.some(c=>!c.trim()))say('needs exactly four answers')
 if(new Set(x.choices.map(plain)).size!==x.choices.length)say('two answers are the same')
 if(x.text.length>95)say('question is long for a phone')
 if(x.choices.some(c=>c.length>32))say('an answer is long for a phone')
 if(` ${plain(x.text)} `.includes(` ${plain(x.choices[0])} `))say('the question contains its answer')
 const lengths=x.choices.map(c=>c.length)
 if(lengths[0]>12&&lengths[0]>1.8*Math.max(...lengths.slice(1)))say('the right answer stands out by length')
 const links=sources.get(JSON.stringify([x.m.name,x.text,x.choices[0]]))
 if(!links?.every(([name,url])=>name&&/^https:\/\//.test(url)))say('needs a source')
}
for(const [title,items] of Object.entries(perTitle)){
 const known=bank.filter(x=>x.m.name===title&&!['Voices','Characters'].includes(x.type))
 for(const x of items)for(const y of known){
  const a=plain(x.choices[0])
  if(x!==y&&a.length>3&&` ${plain(y.text)} `.includes(` ${a} `))problems.push(`${title} | "${y.text}" gives away "${x.text}"`)
  if(x!==y&&a===plain(y.choices[0])&&(!items.includes(y)||x.key<y.key))problems.push(`${title} | "${x.text}" and "${y.text}" have the same answer`)
 }
}
for(const p of problems)console.log(p)
const total=Object.values(perTitle).flat().length
console.log(`${total} story questions for ${Object.keys(perTitle).length} titles. ${problems.length} things to look at.`)
