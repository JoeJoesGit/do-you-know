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
{
 const title='A Bug’s Life'
 const plot=[['Wikipedia · Plot','https://en.wikipedia.org/wiki/A_Bug%27s_Life#Plot']]
 const bugs=[['Screen Rant · Every kind of insect','https://screenrant.com/bugs-life-every-kind-insect-explained/'],['Pixar · A Bug’s Life','https://pixar.com/a-bugs-life']]
 const pixar=[['Pixar · A Bug’s Life','https://pixar.com/a-bugs-life']]
 const trivia=[['FunTrivia · A Bug’s Life','https://www.funtrivia.com/trivia-quiz/Movies/A-Bugs-Life-396164.html']]
 const francis=[['Pixar Wiki · Francis','https://pixar.fandom.com/wiki/Francis']]
 const flik=[['A Bug’s Life Wiki · Flik','https://a-bugs-life.fandom.com/wiki/Flik']]
 cite(title,'What do the ants collect for the grasshoppers?','Food',plot)
 cite(title,'What happens to the first pile of food?','It falls in the water',plot)
 cite(title,'How much food does Hopper demand after the first pile is lost?','Twice as much',plot)
 cite(title,'When does Hopper want the new pile of food to be ready?','When the last leaf falls',trivia)
 cite(title,'What is the ants’ home called?','Ant Island',plot)
 cite(title,'What does Flik make out of a blade of grass and a drop of dew?','A telescope',flik)
 cite(title,'Who is Atta’s little sister?','Dot',plot)
 cite(title,'What kind of bugs does Flik think he is bringing home?','Warriors',plot)
 cite(title,'What animal scares Hopper the most?','A bird',plot)
 cite(title,'What does the colony build to scare the grasshoppers away?','A fake bird',plot)
 cite(title,'Who sets the colony’s big invention on fire by mistake?','P.T. Flea',plot)
 cite(title,'Who is Hopper’s brother?','Molt',plot)
 cite(title,'Who is the boss of Francis, Slim and Heimlich?','P.T. Flea',plot)
 cite(title,'Who makes Francis their den mother?','The Blueberry Scouts',francis)
 cite(title,'What kind of bug is Francis?','A ladybug',bugs)
 cite(title,'What kind of bug is Heimlich?','A caterpillar',bugs)
 cite(title,'What does Heimlich dream of becoming?','A butterfly',bugs)
 cite(title,'What kind of bug is Slim?','A walking stick',bugs)
 cite(title,'What kind of bug is Dim?','A rhinoceros beetle',bugs)
 cite(title,'What kind of animal is Rosie?','A spider',bugs)
 cite(title,'What does Manny do in his act?','Magic',pixar)
 cite(title,'What do Tuck and Roll curl up into?','Balls',bugs)
 cite(title,'What starts falling from the sky near the end?','Rain',plot)
}
