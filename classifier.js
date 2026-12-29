// Multinomial naive Bayes for selecting a question about an unrecognized clause.
// Hand-authored seed phrases, not user data. A guess cannot add a confirmed fact.
const seeds={
 'Timing':['ship this weekend','go live early','delivery later this month','ready at the end of summer','need it before launch','Christmas release','schedule is tight','in a fortnight'],
 'Design':['love muted tones','similar to Apple','want a bold feel','bright colours','match the reference','minimalist look','visual inspiration','rounded corners','typography and fonts'],
 'Budget':['spend very little','fixed price','maximum spend','reasonable rate','five thousand rupees','cap on spending','dollars available','how much will it cost'],
 'Audience':['for our customers','visitors are students','target audience','aimed at parents','staff use it','senior users','clients are local','children aged six'],
 'Assets':['we have photos','images coming separately','existing copy and text','bring our own graphics','pictures attached','product descriptions','need icons','stock photography'],
 'Access':['staff permissions','members only','private area','admin access','signed in users','guest accounts','public view','restrict editing']
}
const prompts={Timing:'Which milestone and exact date should we use?',Design:'Can you share a design reference and explain what to match?',Budget:'What is the spending limit and currency?',Audience:'Who will use this most often?',Assets:'Which materials already exist and who supplies the rest?',Access:'Who should be able to view or change this?'}
function words(s){return s.toLowerCase().match(/[a-z]{3,}/g)?.filter(w=>!['the','and','for','are','our','this','will','have','can','want','need','use','how','very','what','you'].includes(w))||[]}
const vocabulary=new Set()
const models=Object.entries(seeds).map(([topic,lines])=>{
 const counts=new Map(),tokens=words(lines.join(' '))
 for(const t of tokens){vocabulary.add(t);counts.set(t,(counts.get(t)||0)+1)}
 return {topic,counts,total:tokens.length}
})
function suggest(text){
 const features=words(text).filter(t=>vocabulary.has(t))
 if(!features.length)return null
 const ranked=models.map(({topic,counts,total})=>({topic,score:features.reduce((s,t)=>s+Math.log((1+(counts.get(t)||0))/(total+vocabulary.size)),0)})).sort((a,b)=>b.score-a.score)
 if(ranked[0].score-ranked[1].score<0.45)return null
 const topic=ranked[0].topic
 return {topic,question:prompts[topic]}
}
if(typeof module!=='undefined')module.exports=suggest
