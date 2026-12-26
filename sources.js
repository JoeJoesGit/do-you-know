// Record evidence for the exact prompt AND answer. Changes require a new check.
// Only include public sources here. Keep photo provenance in dvd-inventory/.
const evidence=new Map()
function cite(movie,prompt,answer,links){
 evidence.set(JSON.stringify([movie,prompt,answer]),links)
}
function citeVoice(movie,role,actor,links){
 cite(movie,'Who voices '+role+'?',actor,links)
 cite(movie,'Which character does '+actor+' voice?',role,links)
}
function answerSources(r){
 if(r.picture==='Custom picture')return []
 return evidence.get(JSON.stringify([r.movie,r.question,r.answer]))||[]
}
{
 const title='Shrek the Halls'
 const review='https://www.lecinemaparadiso.co.uk/review/shrek-the-halls'
 const cast=[['Le Cinema Paradiso · Voice Cast',review]]
 const plot=[['Wikipedia · Plot','https://en.wikipedia.org/wiki/Shrek_the_Halls#Plot'],['Le Cinema Paradiso · Story',review]]
 citeVoice(title,'Shrek','Mike Myers',cast)
 citeVoice(title,'Fiona','Cameron Diaz',cast)
 citeVoice(title,'Donkey','Eddie Murphy',cast)
 citeVoice(title,'Puss in Boots','Antonio Banderas',cast)
 cite(title,'Which holiday is Shrek getting ready for?','Christmas',plot)
 cite(title,'What does the shopkeeper give Shrek to help him plan Christmas?','A book',plot)
 cite(title,'Who brings the whole group of friends to the swamp on Christmas Eve?','Donkey',plot)
 cite(title,'What does Puss in Boots play with on the Christmas tree?','An ornament',plot)
 cite(title,'Who runs back inside because he’s afraid of Santa?','Gingy',plot)
 cite(title,'Who flies by with reindeer at the end?','Santa Claus',plot)
}
