const assert=require('node:assert/strict')
const {review,draft,scenarios}=require('./dist/review')
const examples=[
 ['Build a modern website quickly. Include a contact form. I’ll supply the photos.',2,'Form destination'],
 ['Build a website. No checkout.',1,'Page structure'],
 ['Create a store. Include payments.',2,'Payment method'],
 ['Build a website. Include a contact form. Send entries to the sales inbox.',2,'Page structure'],
 ['Make an app. Launch Friday. Launch Monday.',1],
 ['I will provide the copy.',0],
 ['Maybe include login.',0],
 ['ASAP',0],
 ['No login. No signup.',0],
 ['Build a website. Build a website.',1,'Page structure'],
 ['Design a logo. Budget ₹5000.',1],
 ['Create a landing page. Use WordPress.',1],
 ['We love bold colours.',0],
 ['Aimed at parents.',0],
 ['Can you add checkout?',0],
 ['Include a gallery. Launch by Friday.',1],
 ['Build an app. Add a calendar.',2],
 ['Build a portal. No payments.',1],
 ['Build a simple website.',1,'Page structure'],
 ['Create a website. Include checkout. Use Razorpay.',2,'Page structure']
]
for(const [raw,n,sim=''] of examples){
 const {rows,simulation}=review(raw)
 assert.equal(rows.filter(r=>r.state==='Confirmed'&&r.task).length,n,raw)
 assert.equal(simulation,sim,raw)
 assert(rows.every(r=>r.state==='Missing'?!r.quote:r.quote&&raw.includes(r.quote)))
 const original=draft(rows)
 assert(original[2].split('\n').length<=5)
 for(const option of scenarios[sim]||[])assert.equal(draft(rows,option[2])[1],original[1])
}
assert(review(examples[4][0]).rows.filter(r=>r.topic==='Deadline').every(r=>r.state==='Unclear'))
assert(review('Aimed at parents.').rows.some(r=>r.topic==='Possible audience'&&r.state==='Unclear'))
console.log('Passed',examples.length,'fixture cases, quote and scenario checks, conflicting dates and local classifier.')
