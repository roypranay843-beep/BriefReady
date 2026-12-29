const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 for(const width of [1280,390]){
 const p=await browser.newPage({viewport:{width,height:850}})
 p.setDefaultTimeout(8000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.env.TEST_URL||require('url').pathToFileURL(require('path').resolve('dist/index.html')).href)
 const click=s=>p.locator(s).first().click()
 const expected=[
  ['Website'],
  ['Build an online store','Include online payments','Add a shopping cart'],
  ['Website','Include a contact form'],
  ['Build a mobile app','Include user registration'],
  ['Design a logo'],
  ['Build a website','Include five pages','Add a contact form','Include a gallery'],
  ['Build an online store','Include a product gallery'],
  ['Website','Include a booking form','Add a gallery']
 ]
 for(const [i,raw] of require('./cases.json').entries()){
  await p.fill('#input',raw)
  await click('#analyze')
  const [brief,tasks,qs]=await p.locator('#output textarea').evaluateAll(es=>es.map(e=>e.value))
  assert.equal(tasks,expected[i].map(x=>'☐ '+x).join('\n'))
  assert(qs.length&&qs.split('\n').length<=5)
  const quotes=await p.locator('.quote').allTextContents()
  for(const q of quotes)assert(raw.includes(q.slice(1,-1)))
  if(i===0)assert(quotes.includes('“modern”')&&quotes.includes('“quickly”'))
  if(i===1)assert(brief.includes('₹50,000')&&brief.includes('Friday')&&brief.includes('No login'))
  if(i===3)assert(!/Monday|Friday/.test(brief)&&qs.includes('milestone'))
  if(i===4)assert(qs.includes('brochure')&&qs.includes('video')&&qs.includes('file formats'))
  if(i===5)for(const x of ['WordPress','₹25,000','15 January','provide the content'])assert(brief.includes(x))
  if(i===6)assert.equal(brief.match(/Exclusion/g).length,3)
  if(i===7)assert(qs.includes('payments')&&brief.includes('₹30,000')&&qs.match(/date/g).length===1)
  if([0,1,2,5,7].includes(i)){
   await click('[data-view=scope]')
   const buttons=p.locator('#scope article button')
   assert.equal(await buttons.count(),3)
   for(let k=0;k<3;k++){
    await buttons.nth(k).click()
    assert.equal(await p.locator('#output textarea').nth(1).inputValue(),tasks)
    const first=(await p.locator('#output textarea').last().inputValue()).split('\n')[0]
    assert(first.includes(await p.locator('#scope article div').nth(k).textContent()))
   }
  }
  console.log(width,'case',i+1,'passed')
 }
 await click('#samples button')
 await click('#analyze')
 await click('.quote')
 assert(await p.locator('#input').evaluate(e=>e.selectionEnd>e.selectionStart))
 await click('[data-view=scope]')
 const list=p.locator('#output textarea').nth(1)
 const original=await list.inputValue()
 assert.equal(original.split('\n').length,2)
 for(let i=0;i<3;i++){
 await p.locator('#scope article button').nth(i).click()
 assert.equal(await list.inputValue(),original)
 }
 await click('[data-view=output]')
 await list.fill('My edit')
 const [file]=await Promise.all([p.waitForEvent('download'),click('#output .primary')])
 assert(require('fs').readFileSync(await file.path(),'utf8').includes('My edit'))
 await click('[data-view=findings]')
 await click('#findings .row button')
 assert.equal(await list.inputValue(),'My edit')
 p.once('dialog',d=>d.accept())
 await click('#findings .row button')
 assert.equal((await list.inputValue()).split('\n').length,1)
 await click('button:text-is("Restore")')
 assert.equal(await list.inputValue(),original)
 assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
 await p.evaluate(()=>window.scrollTo(0,0))
 await p.waitForTimeout(3300)
 await p.screenshot({path:'browser'+width+'.png'})
 await click('[data-view=scope]')
 await p.screenshot({path:'scope'+width+'.png'})
 await click('[data-view=output]')
 await p.evaluate(()=>{window.copied='';Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copied=text}}})})
 for(let i=0;i<3;i++){
  await p.locator('#output .row button').nth(i).click()
  assert.equal(await p.evaluate(()=>window.copied),await p.locator('#output textarea').nth(i).inputValue())
 }
 assert.deepEqual(errors,[])
 console.log(width,'passed')
 }
 }finally{await browser.close()}
})()
