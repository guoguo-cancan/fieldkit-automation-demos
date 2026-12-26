const clock=t=>['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][Math.floor(t/1440)%7]+' '+[Math.floor(t/60)%24,t%60].map(n=>String(n).padStart(2,'0')).join(':')
function due(t){while(Math.floor(t/1440)%7>4||t%1440>=1020)t=t-t%1440+1440;return Math.max(t,t-t%1440+540)}
function receive(phone,name,body,t){
let x=state.items.find(y=>y.phone===phone)
if(!x){x={phone,name,log:[]};state.items.unshift(x)}
state.i=state.items.indexOf(x)
x.log.push({by:'Customer',body,t})
if(/^(stop|unsubscribe|quit|cancel|end)$/i.test(body)){x.block=true;x.due=null;return}
if(/^start$/i.test(body)){x.block=false;return}
if(x.block)return
if(!x.due){x.log.push({by:'Auto',body:'Thanks for contacting Grove Cleaning. Please add your service details here: grove.example/request',t});x.due=due(t+30)}
x.done=false
}
function seed(){state={i:0,t:985,items:[]}
receive('+12025550118','Nora Bell','Please stop reminders.',925);receive('+12025550118','Nora Bell','STOP',926)
receive('+12025550126','James Hill','Do you clean offices?',940);send('Yes, we do! How many rooms are there?',944)
receive('+12025550161','Ava Singh','Can I book for next week?',960)
receive('+12025550142','Olivia Chen','Hi! Could I get a quote for a move-out clean this Friday?',978)
receive('+12025550142','Olivia Chen','It’s a two-bedroom apartment near Oak Park.',983)
return state}
function send(body,t){let x=state.items[state.i];if(x.block||!body.trim())return;x.log.push({by:'Team',body:body.trim(),t});x.done=true;x.due=null}
function advance(delta){state.t+=delta;let count=0;for(let x of state.items){if(x.due&&x.due<=state.t&&!x.block){x.log.push({by:'Follow-up',body:'Just checking in. Do you still need help with your request? Reply STOP to opt out.',t:x.due});x.due=null;count++}}save();toast(count+' simulated follow-ups added.')}
function smsNew(existing=false){let x=state.items[state.i];popup('Simulate inbound SMS',existing?'<b>'+esc(x.phone)+'</b>'+field('Message','body',true):field('Customer name','name')+field('Phone with country code','phone',false,'+1')+field('Message','body',true),'Receive SMS',d=>{let p=existing?x.phone:d.phone.replace(/[ ().-]/g,'');if(!/^\+[1-9]\d{7,14}$/.test(p)){alert('Use a number such as +12025550123');return false}receive(p,existing?x.name:d.name,d.body,state.t)})}
function render(){
let {items,i,t}=state,x=items[i]
$('head').innerHTML=`<strong>Grove Cleaning</strong><span class="sub"> / &nbsp; Service operations</span><b class="push">SMS desk</b>`
list.innerHTML=`<div class="row between"><h1>Customer queue</h1><button class="primary" onclick="smsNew()">+ New SMS</button></div>
<div class="row between top"><small>${items.filter(y=>y.due).length} waiting for a reply · ${items.length} conversations</small><div class="row time">${icon('M12 3a9 9 0 1 0 .01 0M12 7v5l4 2')}<b>Demo clock &nbsp; ${clock(t)}</b> <button class="outline" onclick="advance(10)">+10 min</button><button class="outline" onclick="advance(30)">+30 min</button><button class="outline" onclick="advance(120)">+2 hours</button><button class="outline" onclick="advance(due(state.t-state.t%1440+1440)-state.t)">Next opening</button></div></div>
<div class="tablebox"><table><thead><tr><th>Customer</th><th>Phone number</th><th>Last activity</th><th>Status</th><th>Follow-up</th></tr></thead><tbody>${items.map((y,j)=>`<tr class="${j===i?'active':''}" onclick="pick(${j})"><td><button>${esc(y.name)}</button></td><td>${esc(y.phone)}</td><td>${clock(y.log.at(-1).t)}</td><td><span class="dot" style="background:${y.block?'#888':y.due?'#cb841c':'#318256'}"></span> ${y.block?'Opted out':y.done?'Replied':y.due?'Waiting':'Followed up'}</td><td>${y.due?clock(y.due):'—'}</td></tr>`).join('')}</tbody></table></div>`
detail.innerHTML=`<section><div class="row rule"><h2>${esc(x.name)}</h2><small>${esc(x.phone)}</small><button class="outline push" onclick="smsNew(true)">+ Inbound message</button></div>
<div id="thread">${x.log.map(y=>`<div class="bubble ${y.by==='Customer'?'':'out'}">${esc(y.body)}<small>${y.by} · ${clock(y.t)}</small></div>`).join('')}</div>
<form id="respond"><textarea aria-label="Team reply" id="draft" rows="2" required placeholder="Write a team reply…" ${x.block?'disabled':''}></textarea><div class="row between"><small>Simulation only · No live SMS</small><button class="primary" ${x.block?'disabled':''}>Send demo reply</button></div></form></section>
<aside class="side"><h3>Follow-up rules</h3><p class="row between"><small>Delay</small>30 minutes</p><p class="row between"><small>Office hours</small>09:00 – 17:00</p><p class="row between"><small>Active days</small>Mon – Fri</p><p class="row between"><small>Reminder limit</small>1 per request</p>
<div class="timebox"><h3>Activity log</h3>${x.log.slice(-5).map(l=>'<p><small>'+clock(l.t).slice(4)+'</small> &nbsp; '+({'Customer':'Message received','Auto':'Form link sent','Team':'Team replied','Follow-up':'Reminder sent'})[l.by]+'</p>').join('')}<p style="color:var(--ink)"><b>${x.block?'Opted out · Send START as inbound to resume':x.due?'Follow-up scheduled · '+clock(x.due):x.done?'Team replied · No reminder pending':'Follow-up complete'}</b></p></div></aside>`
$('thread').scrollTop=$('thread').scrollHeight
$('respond').onsubmit=e=>{e.preventDefault();if(!$('draft').value.trim())return;send($('draft').value,t);save()}
}
