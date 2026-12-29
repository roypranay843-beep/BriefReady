const $=id=>document.getElementById(id),input=$('input'),tabs=[...document.querySelectorAll('nav button')]
let data,extra='',edited=false,timer
const samples=['Build a modern website quickly. Include a contact form. I’ll supply the photos.','Build an online store. Include online payments. No login. Budget ₹45,000. Launch by Friday.','Design a logo. Maybe add a brochure. Use navy blue. I will provide the text. Deliver by 12 January.']
function el(parent,tag,text,cls=''){
 const item=document.createElement(tag);item.textContent=text;item.className=cls;parent.append(item);return item
}
function button(parent,label,fn,cls=''){let b=el(parent,'button',label,cls);b.onclick=fn;return b}
function message(text){$('notice').textContent=text;clearTimeout(timer);timer=setTimeout(()=>$('notice').textContent='',3200)}
function allow(){return !edited||confirm('Replace your edited draft with a fresh version? Cancel to keep your edits.')}
function count(){
 $('count').textContent=input.value.length+' / 6000'
 $('analyze').disabled=!input.value.trim()
}
function invalidate(){
 $('result').hidden=true;$('empty').hidden=false;data=null;edited=false;extra='';count()
 for(const id of ['scope','output','findings'])$(id).replaceChildren()
}
function setInput(text){if(!allow())return;input.value=text;invalidate();input.focus()}
input.onbeforeinput=e=>{if(!allow())e.preventDefault()}
input.oninput=invalidate
$('reset').onclick=()=>{if(!input.value||confirm('Clear this request and its draft?')){edited=false;setInput('');window.scrollTo(0,0)}}
document.querySelectorAll('#samples button').forEach((b,i)=>b.onclick=()=>setInput(samples[i]))
function view(id){
 for(const b of tabs){const yes=b.dataset.view===id;b.classList.toggle('active',yes);b.setAttribute('aria-pressed',yes);$(b.dataset.view).hidden=!yes}
}
tabs.forEach(b=>b.onclick=()=>view(b.dataset.view))
function findings(){
 const f=$('findings');f.replaceChildren()
 el(f,'p','Select a quote to find it in the request. Check the wording before using the draft.','minor')
 for(const state of ['Confirmed','Unclear','Missing']){
  const list=data.rows.filter(r=>r.state===state)
  if(!list.length)continue
  el(f,'h3',state+' ('+list.length+')','tag '+state).style.marginTop='20px'
  for(const r of list){
   const a=el(f,'article',''),line=el(a,'div','','row')
   el(line,'b',r.summary||r.topic)
   if(r.state==='Confirmed'||r.demoted)button(line,r.demoted?'Restore':'Mark unclear',()=>{
    if(!allow())return
    r.demoted=!r.demoted;r.state=r.demoted?'Unclear':'Confirmed';extra=''
    render();message('Draft updated. Check your revised list.')
   })
   if(r.quote)button(a,'“'+r.quote+'”',()=>{
    const start=input.value.indexOf(r.quote);input.focus();input.setSelectionRange(start,start+r.quote.length)
    input.scrollTop=Math.max(0,(input.scrollHeight-32)*start/input.value.length-40)
   },'quote')
   if(state!=='Confirmed')el(a,'p',r.question||'Please confirm this detail.','minor')
  }
 }
 button(f,'Review the draft',()=>{view('output');$('panel').scrollIntoView()},'primary')
}
function simulate(){
 const s=$('scope'),topic=data.simulation;s.replaceChildren()
 el(s,'h2','Scope Simulator')
 if(!topic||data.rows.some(r=>r.task&&r.demoted)){
  el(s,'p','No matching scenario. Try a website with an unspecified contact form, payment method or page structure.');return
 }
 el(s,'p',topic+' is open. These examples change the questions only. They never add a task.')
 for(const [label,body,q] of scenarios[topic]){
  const a=el(s,'article','');el(a,'b',label);el(a,'p',body);el(a,'div',q)
  button(a,extra===q?'Remove question':'Ask this first',()=>{
   if(!allow())return
   extra=extra===q?'':q;simulate();outputs();message('Questions updated in Draft & copy')
  },extra===q?'active':'')
 }
 button(s,'See questions',()=>view('output'),'primary')
}
async function copy(text,field){
 try{await navigator.clipboard.writeText(text);message('Copied to clipboard')}
 catch{field.focus();field.select();message('Text selected. Use your device’s Copy command.')}
}
function outputs(){
 const o=$('output');o.replaceChildren();edited=false
 const labels=['Project brief','Deliverables','Client questions'],fields=[]
 draft(data.rows,extra).forEach((value,i)=>{
  const line=el(o,'div','','row'),label=el(line,'b',labels[i])
  const field=el(o,'textarea','');fields.push(field);field.value=value;field.setAttribute('aria-label',labels[i]);field.rows=Math.min(15,Math.max(4,value.split('\n').length+2))
  field.oninput=()=>{edited=true;label.textContent=labels[i]+' (edited)'}
  button(line,'Copy',()=>copy(field.value,field))
 })
 const text=()=>fields.map((f,i)=>labels[i]+'\n'+f.value).join('\n\n')
 button(o,'Download .txt',()=>{const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([text()],{type:'text/plain'}));link.download='BriefReady.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)},'primary')
 button(o,'Restore draft',()=>{if(allow())outputs()})
}
function render(){findings();simulate();outputs()}
$('analyze').onclick=()=>{
 if(!input.value.trim()||!allow())return
 data=review(input.value);extra='';render();view('findings');$('empty').hidden=true;$('result').hidden=false
 $('panel').scrollIntoView({block:'start'})
}
count()
