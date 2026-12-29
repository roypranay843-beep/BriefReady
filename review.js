// Local English review. Every finding keeps a literal span of the original request.
const topics = [
 ['Deliverable',/\b(?:web\s?site|web app|mobile app|application|app|landing page|portfolio|store|logo|brochure|dashboard|flyer|poster|prototype|platform|presentation|video|branding|blog|design system|portal|report|api|chatbot|newsletter)\b/i,'What should we deliver at the end of the project?'],
 ['Scope',/\b(?:\d+|single|one|two|three|four|five|six|seven|eight|nine|ten)[ -](?:pages?|screens?|versions?|revisions?)\b|\b(?:home|about|pricing|services|contact) page\b/i,'Which pages, screens or other items should we include?'],
 ['Features',/\b(?:form|contact form|checkout|login|sign[ -]?(?:in|up)|registration|payment\w*|cart|maps?|analytics|gallery|search|filters?|bookings?|chat|notifications?|reviews?|authentication|admin panel|dark mode|upload\w*|newsletter|subscriptions?|scheduling|calendar|tracking|integrat\w+|export|support for|add|include|allow|enable|must|needs? to)\b/i,'What should people be able to do, and what should we leave out?'],
 ['Deadline',/\b(?:by |before |due |within |deadline|launch|deliver on|monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|today|next week|\d+ (?:days?|weeks?|months?)|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w* \d+|\d+[/.-]\d+)\b/i,'What date should we plan for delivery?'],
 ['Content',/\b(?:supply|provid\w*|writ\w*|send|responsible|handl\w*|own|prepar\w*|share|manag\w*)\b/i,'Who will supply the text, images and other materials?'],
 ['Constraints',/[$₹€£]|\b(?:budget|cost|under \d+|at most|only|without|no|avoid|exclude|must|use|using|compatible|responsive|wordpress|shopify|mobile-friendly|accessible|languages?|english|hindi|gdpr)\b/i,'Are there any budget, platform or accessibility limits?'],
 ['Approval',/\b(?:approve\w*|approval|sign[ -]?off|done when|complete when|acceptance|passes? tests?)\b/i,'What will you check before signing off?']
]
const scenarios={
 'Form destination':[['Email the team','Route messages to an inbox and handle bounced mail.','Which inbox should receive new enquiries?'],['Save enquiries','Store entries and control who can read them.','Who can access messages and how long should we keep them?'],['Create tickets','Open a support ticket and return its reference.','Which support queue should receive enquiries?']],
 'Payment method':[['Hosted checkout','Redirect customers to a payment page.','Which provider should host checkout?'],['Payment link','Send a link after order confirmation.','How should customers receive the payment link?'],['Pay on delivery','Record payment when the order arrives.','Which orders qualify for payment on delivery?']],
 'Page structure':[['Single page','Arrange the content in sections on one page.','Which sections belong on the page?'],['Multiple pages','Design navigation and separate page layouts.','Which pages need their own URL?'],['Editable site','Add a content editor and publishing permissions.','Who will update the site after launch?']]
}
function review(raw) {
 const predict=typeof module==='undefined'?suggest:require('./classifier')
 const rows=[],seen=new Set()
 function add(topic,quote,state,question='',task=false){
  const key=topic+'|'+quote.toLowerCase()
  if(seen.has(key))return
  seen.add(key);rows.push({topic,quote,state,question,task})
 }
 const strongNeg=/\b(?:no(?! later| more)|not|never|without|exclude|avoid|don['’]t|cannot|can['’]t|won['’]t)\b/i
 for(const line of raw.split(/(?:[.!;?\n]+(?=\s|$)|,\s+(?=[a-z])|\s+(?:but|and)\s+(?=(?:we|i|you|no|include|add|must|without|need|it)\b))/i)){
  const q=line.trim().replace(/^[-•]\s*/,'')
  if(!q)continue
  const vague=[...q.matchAll(/\b(modern|simple|quickly|quick|asap|soon|fast|easy|nice|beautiful|clean|user[- ]friendly|intuitive|professional|attractive|minimal\w*|urgent\w*|cheap|lightweight|flexible|scalable|secure|affordable|seamless|sleek|basic|etc)\b/gi)]
  for(const [word] of vague){
   const timing=/asap|soon|quickly|urgent/i.test(word)
   add(timing?'Deadline':'Meaning',word,'Unclear',timing?'What exact date do you need for delivery?':'What would “'+word+'” look like in practice? Can you share an example?')
  }
  const tentative=/\b(maybe|might|possibly|optional|if possible|not sure|perhaps|could|either|or|ideally|tbd|considering)\b/i.test(q)||raw.includes(q+'?')
  const negative=strongNeg.test(q)
  const matches=topics.filter(([,re])=>re.test(q))
  let [topic]=matches[0]||[]
  if(negative)topic='Exclusion'
  if(/\b(i|we|client|team|you)\b/i.test(q)&&matches.some(m=>m[0]==='Content'))topic='Content'
  // Avoid asking twice when a clause contains nothing beyond its vague qualifiers.
  const remainder=vague.reduce((s,[word])=>s.replace(word,''),q)
  if(vague.length&&!remainder.replace(/\b(i|we|need|want|make|it|this|and|to|use|please|very)\b/gi,'').trim())continue
  const uncertain=tentative||!topic||vague.length>0
  // A narrow rule allows an explicit website despite a vague style or timing qualifier.
  const site=q.match(/^(?:please )?(?:build|create|design|make|develop|i need|we need) (?:me |us )?(?:a |an )?(?:(?:simple|modern|clean|beautiful|basic|professional|sleek|attractive) )*(website|landing page|app|logo|web app|mobile app)(?: for (?:my|our|a|the) [a-z]+(?: [a-z]+){0,2})?(?: quickly| asap| soon)?$/i)
  if(site&&!tentative&&!negative&&vague.length){
   if(seen.has('Deliverable|'+q.toLowerCase()))continue
   add('Deliverable',q,'Confirmed','',true)
   rows.at(-1).summary=site[1][0].toUpperCase()+site[1].slice(1)
  }else{
   if(!topic){
    const idea=predict(q)
    if(idea){add('Possible '+idea.topic.toLowerCase(),q,'Unclear',idea.question);continue}
    topic='Other detail'
   }
   add(topic,q,uncertain?'Unclear':'Confirmed','Can you clarify “'+q.slice(0,95)+'”?',['Deliverable','Scope','Features'].includes(topic))
  }
 }
 const deadlines=rows.filter(r=>r.topic==='Deadline'&&r.state==='Confirmed')
 if(deadlines.length>1)for(const r of deadlines){r.state='Unclear';r.question='Which dates apply to each milestone?'}
 const logo=rows.some(r=>r.state==='Confirmed'&&r.topic==='Deliverable'&&/\blogo\b/i.test(r.quote))
 for(let [topic,,question] of topics){
  if(logo&&topic==='Scope')question='Which file formats and logo variations do you need?'
  if(logo&&topic==='Features')continue
  if(!rows.some(r=>r.topic===topic||r.state==='Confirmed'&&topics.find(t=>t[0]===topic)[1].test(r.quote)&&r.topic!=='Exclusion'))add(topic,'','Missing',question)
 }
 const positive=rows.filter(r=>r.state==='Confirmed'&&r.task).map(r=>r.quote).join(' ')
 let simulation=''
 if(/\b(contact|enquiry|inquiry|feedback) form\b/i.test(positive)&&!/\b(inbox|ticket|email|save|forward|route|store submissions|crm)\b/i.test(raw))simulation='Form destination'
 else if(/\b(payment\w*|checkout)\b/i.test(positive)&&!/\b(stripe|razorpay|paypal|upi|cash|payment link)\b/i.test(raw))simulation='Payment method'
 else if(/\b(website|site)\b/i.test(positive)&&!topics[1][1].test(raw))simulation='Page structure'
 if(simulation)add(simulation,'','Missing',simulation==='Form destination'?'Where should enquiries go after someone submits the form?':simulation==='Payment method'?'How should customers pay?':'How should visitors navigate the website?')
 return {rows,simulation}
}
function draft(rows,extra=''){
 const confirmed=rows.filter(r=>r.state==='Confirmed'),open=rows.filter(r=>r.state!=='Confirmed')
 const priority=['Deliverable','Deadline','Scope','Form destination','Payment method','Meaning','Content','Features','Approval','Constraints','Page structure']
 const rank=r=>r.topic==='Features'&&r.state==='Unclear'?1:priority.includes(r.topic)?priority.indexOf(r.topic):2
 open.sort((a,b)=>rank(a)-rank(b))
 const questions=[...new Set([extra,...open.filter(r=>!extra||!scenarios[r.topic]).map(r=>r.question||'Could you confirm “'+r.quote+'”?')].filter(Boolean))].slice(0,5)
 return [confirmed.map(r=>r.topic+' — '+(r.summary||r.quote)).join('\n')+(open.length?'\n\nTo be confirmed: '+[...new Set(open.map(r=>r.topic))].join(', '):''),confirmed.filter(r=>r.task).map(r=>'☐ '+(r.summary||r.quote)).join('\n')||'To be confirmed',questions.map((q,i)=>(i+1)+'. '+q).join('\n')].map(x=>x.trim())
}
if(typeof module!=='undefined')module.exports={review,draft,scenarios}
