const {chromium}=require(process.env.PW_PATH||'playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('url')
;(async()=>{
let browser=await chromium.launch({channel:'chrome'})
try{
for(let id of ['mail','sms','docs']){
let p=await browser.newPage({viewport:{width:1440,height:1060}}),errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.setDefaultTimeout(3000)
let click=s=>p.getByRole('button',{name:s,exact:true}).click(),fill=(s,v)=>p.locator(s).fill(v),see=async s=>assert((await p.locator('body').innerText()).includes(s),s)
await p.goto(pathToFileURL(require('path').resolve(id+'.html')).href)
await p.waitForSelector('article h2')
await p.screenshot({path:''+id+'.png',fullPage:true})
await p.setViewportSize({width:390,height:844})
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=390))
await p.setViewportSize({width:1440,height:1060})
if(id==='mail'){
await fill('#mailsearch','nobodyxyz');await see('No matching emails');await click('Show all emails')
await fill('#mailsearch','Maya');assert.equal(await p.locator('.letter').count(),1)
await click('+ New email')
for(let [k,v] of Object.entries({name:'Kim Lee',subject:'Password reset issue',body:'Urgent! Login error'}))await fill('[name='+k+']',v)
await click('Classify email');await see('High priority');assert.equal(await p.locator('select').inputValue(),'Support')
await fill('#draft','Test reply');await click('Approve draft');await p.reload();await see('Reopen draft');assert.equal(await p.locator('#draft').inputValue(),'Test reply')
}else if(id==='sms'){
await click('James Hill');await see('Do you clean offices?');await click('Olivia Chen')
await fill('#draft','Hello');await click('Send demo reply');await click('+30 min');await see('No reminder pending')
await click('+ Inbound message');await fill('[name=body]','test');await click('Receive SMS');await see('Tue 09:00')
await click('Next opening');await see('Follow-up complete')
await click('+ Inbound message');await fill('[name=body]','STOP');await click('Receive SMS');assert(await p.locator('#draft').isDisabled())
assert(await p.evaluate(()=>due(4*1440+1020)===7*1440+540))
}else{
await click('Office hours');await see('Monday to Friday')
await click('How long do refunds take?');await see('5–7 business days')
await fill('#query','Which planet has rings?');await click('Search');await see('No reliable match')
await click('+ Add article');await fill('[name=title]','Planet rings');await fill('[name=body]','Saturn has rings.');await click('Save & index');await see('[1] Planet rings');await p.reload();await see('Saturn has rings.')
}
assert.deepEqual(errors,[]);console.log(id,'PASS');await p.close()
}
}finally{await browser.close()}
})()

