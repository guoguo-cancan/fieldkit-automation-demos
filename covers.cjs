const {chromium}=require(process.env.PW_PATH||'playwright'),{pathToFileURL}=require('url')
;(async()=>{let b=await chromium.launch({channel:'chrome'});try{
for(const id of ['mail','sms','docs']){
let p=await b.newPage({viewport:{width:1240,height:930},deviceScaleFactor:1.5})
await p.goto(pathToFileURL(require('path').resolve(id+'.html')).href)
await p.waitForSelector('article h2')
await p.screenshot({path:''+id+'-cover.png'})
await p.close()
}
}finally{await b.close()}})()

