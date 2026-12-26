const training={
Billing:'invoice charged twice refund payment receipt bill billing card price money duplicate charge paid subscription cost discount quote 发票 退款 收费 扣款',
Support:'error broken login issue cannot unable access password bug failed fails crashing stuck working down outage locked support reset 登录 错误 故障',
Booking:'appointment schedule booking book availability reschedule cancel visit available time tomorrow meeting demo calendar friday 预约 改期 预订',
Sales:'interested partnership pricing plans enterprise team purchase estimate proposal buy trial seats sales 合作 报价 购买'}
function classify(text){
let t=text.toLowerCase(),words=t.match(/[a-z]+/g)||[]
let scores=Object.entries(training).map(([k,v])=>[k,v.split(' ').filter(w=>words.includes(w)||(/[一-龥]/.test(w)&&t.includes(w))) ]).sort((a,b)=>b[1].length-a[1].length)
return {category:scores[0][1].length>scores[1][1].length?scores[0][0]:'Review',matches:scores[0][1],urgent:/urgent|asap|outage|immediately|紧急/i.test(t)}
}
function reply(x){
let inv=x.body.match(/INV-\d+/i);let line={Billing:inv?'I’ll check invoice '+inv[0]+' against the payment records and follow up with what I find. Please don’t send card details.':'I’ll review the billing details. Could you confirm the invoice number if you haven’t included it? Please leave out any card details.',Support:'I’ll look into the issue. Could you share the steps just before it happened and any error message?',Booking:'Which two time slots would work best for you, and in which time zone? I’ll check availability before confirming.',Sales:'Could you tell me a little about your team size and the workflow you want to improve? That will help me suggest the right plan.',Review:'I’ll review your request and get back to you with the next step.'}
return 'Hi '+x.name.split(' ')[0]+',\n\nThanks for reaching out. '+line[x.category]+'\n\nBest,\nCustomer Care'
}
function mail(name,subject,body){let x={name,subject,body,...classify(subject+' '+body)};x.draft=reply(x);return x}
function seed(){return {i:0,items:[
mail('Maya Brooks','Charged twice for my subscription','Hi team, I see two identical charges for $89 on my card this morning. Could you check invoice INV-2048 and refund the duplicate payment? This is urgent.'),
mail('Leo Park','Move Friday’s appointment','Can we reschedule our meeting to Monday afternoon instead?'),
mail('Alex Chen','Unable to access my account','The password reset link returns error 403. Can you help?'),
mail('Isabel Reed','Enterprise plan for 25 seats','Our team is interested in a trial. Can you send a proposal?'),
mail('Sam Davis','A quick question','Do you have a local office in Boston?')
]}}
function incoming(){popup('Simulate incoming email',field('Sender name','name')+field('Subject','subject')+field('Message','body',true),'Classify email',d=>{clearFilters();state.items.unshift(mail(d.name,d.subject,d.body));state.i=0})}
function reclass(k){let x=state.items[state.i];if(x.draft!==reply(x)&&!confirm('Replace your edited draft?'))return render();x.category=k;x.draft=reply(x);x.done=false;save()}
let folder='Inbox',query=''
function clearFilters(){folder='Inbox';query=''}
const folders=['Inbox','High priority','Approved',...Object.keys(training),'Review']
const colors=['#4877c3','#d08e36','#508e75','#926eb0','#818896']
function belongs(x,k){return k==='Inbox'||(k==='High priority'?x.urgent&&!x.done:k==='Approved'?x.done:x.category===k)}
function matches(x){return belongs(x,folder)&&[x.name,x.subject,x.body].join(' ').toLowerCase().includes(query.toLowerCase())}
function filterMail(k,v=''){folder=k;query=v;state.i=Math.max(0,state.items.findIndex(matches));save()}
function render(){
let {items,i}=state,x=items[i]
if(!matches(x)){i=items.findIndex(matches);state.i=Math.max(0,i);x=items[i]}
$('head').innerHTML=`<div class="row">${icon('M2 5h20v14H2zM2 5l10 8L22 5','brand')}<strong>Dispatch</strong></div><input type="search" id="mailsearch" placeholder="Search this folder" aria-label="Search this folder" value="${esc(query)}"><div class="row push"><span class="sub">Support</span><span class="avatar">SG</span></div>`
$('mailsearch').oninput=e=>{let pos=e.target.selectionStart;filterMail(folder,e.target.value);$('mailsearch').focus();$('mailsearch').setSelectionRange(pos,pos)}
list.innerHTML=`<section class="folders"><button class="primary" onclick="incoming()">+ New email</button><div class="smallcap">Mailbox</div>${folders.map((k,j)=>`${j===3?'<div class="smallcap">Routing labels</div>':''}<button class="${folder===k?'on':''}" onclick="filterMail(folders[${j}])">${j<3?icon(['M3 13l3-9h12l3 9v7H3zM3 13h6l1 3h4l1-3h6','M5 21V3h14l-3 5 3 5H5','M3 12l6 6L21 5'][j]):'<span class="dot" style="background:'+colors[j-3]+'"></span>'}${k}<small class="push">${items.filter(y=>belongs(y,k)).length}</small></button>`).join('')}</section>
<section class="letters"><h2 class="rule">${folder} <small class="muted"> / ${items.filter(matches).length}</small></h2>${items.map((y,j)=>matches(y)?`<button class="letter ${j===i?'on':''}" onclick="pick(${j})"><div class="row"><b>${esc(y.name)}</b><small class="push">${y.done?'Approved':y.urgent?'<span class="hot">Priority</span>':''}</small></div><b style="font-weight:500">${esc(y.subject)}</b><small>${esc(y.body)}</small><small><span class="dot" style="background:${colors[folders.indexOf(y.category)-3]}"></span> ${esc(y.category)}</small></button>`:'').join('')}</section>`
if(!x){detail.innerHTML='<div class="reading"><h2>No matching emails</h2><button class="outline top" onclick="filterMail(\'Inbox\')">Show all emails</button></div>';return}
detail.innerHTML=`<div class="row tools rule"><span class="sub">Route to</span><select aria-label="Route" onchange="reclass(this.value)">${folders.slice(3).map(k=>'<option '+(x.category===k?'selected':'')+'>'+k+'</option>').join('')}</select><span class="push">${badge(x.done?'Approved':x.urgent?'High priority':'Normal priority',x.urgent&&!x.done)}</span></div>
<div class="reading"><h2>${esc(x.subject)}</h2><div class="row top"><span class="avatar">${initials(x.name)}</span><div><b>${esc(x.name)}</b><br><small>To support@dispatch.example</small></div></div><p class="copy">${esc(x.body)}</p>
<details><summary>Routing details · ${x.matches.length} matched keywords</summary>${esc(x.matches.join(', ')||'Manual review')}</details>
<div class="composer"><div class="row rule">${icon('M9 5l-6 6 6 6M3 11h10c6 0 8 4 8 8')}<b>Reply to ${esc(x.name)}</b><small class="push">${x.done?'Approved':'Draft'}</small></div><textarea aria-label="Reply draft" rows="9" id="draft" ${x.done?'readonly':''}>${esc(x.draft)}</textarea><div class="row bottom"><button class="primary" onclick="approve()">${x.done?'Reopen draft':'Approve draft'}</button>${x.done?'':modelButton}<button onclick="copyText()">Copy</button><small class="push">No email sent</small></div></div></div>`
$('draft').oninput=e=>{x.draft=e.target.value;try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
}
function approve(){let x=state.items[state.i];if(!x.draft.trim())return toast('Write a reply first.');x.done=!x.done;save();toast(x.done?'Draft approved locally.':'Draft reopened.')}
async function copyText(){try{await navigator.clipboard.writeText($('draft').value);toast('Copied')}catch{$('draft').select();toast('Press Ctrl+C to copy.')}}
