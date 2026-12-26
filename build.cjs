const fs=require('fs')
const read=file=>fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'')
for(const [id,name,title] of [['mail','Inbox','Dispatch — Support inbox'],['sms','Messages','Grove Cleaning — Customer desk'],['docs','Knowledge','Northline — Service handbook']]){
let vals={id,name,title,code:read(id+'.js')}
fs.writeFileSync(id+'.html',read('base.html').replace(/@(id|name|title|code)/g,(_,k)=>vals[k]))
}

