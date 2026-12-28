// Story questions for movies that are already in movies.js or collection.js.
// Titles from movies.js go in stories-1.js, titles from collection.js in
// stories-2.js. Run "node tools/check_questions.js" after editing either.
//
// stories(title, [source name, link], `
// Question?right answer/wrong/wrong/wrong
// Question from another page?right/wrong/wrong/wrong|Source name|link
// `)
function stories(title,source,rows){
 const m=library.find(m=>m.name===title)
 if(!m)return console.error('No such title: '+title)
 for(const row of rows.trim().split('\n')){
  const [fact,name,link]=row.trim().split('|')
  const [text,answers]=fact.split('?')
  const choices=answers.split('/')
  bank.push({m,type:'Scenes',text:text+'?',choices,key:title+'|'+text+'?'})
  cite(title,text+'?',choices[0],[link?[name,link]:source])
 }
}
