function seed(){return {q:'How do I reschedule a booking?',items:[
{title:'Booking changes',body:'To reschedule a booking, open My Visits, select your appointment and choose Change time.\nChanges made at least 24 hours before the visit are free.\nFor same-day changes, contact the scheduling team directly.'},
{title:'Refund policy',body:'Refunds for canceled visits are issued to the original payment method within 5–7 business days.\nFor a missing refund, provide your booking number to support.'},
{title:'Service area',body:'We serve Oak Park, Riverside and Lakeview.\nFor addresses outside our service area, request a custom quote.'},
{title:'Office hours',body:'Our office hours are Monday to Friday from 9 am to 5 pm local time.\nWe are closed on weekends and public holidays.'},
{title:'Pet guidelines',body:'Pets are welcome. Please keep pets in a separate room during the cleaning visit.\nLet the team know about any pets before arrival.'}
]}}
function tokens(s){return s.toLowerCase().replace(/rebook|move my appointment/g,'reschedule').match(/[a-z0-9]+|[一-龥]/g)?.filter(w=>!('i my our for the of from with when why what how long where you your do does can is are there to get it a an in on will have we take about and be tell me'.split(' ').includes(w))).map(w=>w.length>4?w.replace(/s$/,''):w)||[]}
function retrieve(q,items){
let query=[...new Set(tokens(q))],docs=items.map(x=>tokens(x.title+' '+x.body))
let freq=query.map(w=>docs.filter(d=>d.includes(w)).length)
let score=d=>query.reduce((sum,w,i)=>sum+(d.includes(w)?Math.log(1+(docs.length+.5)/(freq[i]+.5)):0),0)
return items.map((x,i)=>{let lines=x.body.split(/\n+/).filter(l=>l.trim()),best=lines.map((l,j)=>({j,s:score(tokens(l))})).sort((a,b)=>b.s-a.s)[0];return {i,score:score(docs[i])+score(tokens(x.title))*.5,j:best.j,lines,hits:query.filter(w=>docs[i].includes(w))}}).filter(r=>r.hits.length>=Math.max(1,Math.ceil(query.length*.45))&&r.hits.some(w=>w.length>2||/[一-龥]/.test(w))).sort((a,b)=>b.score-a.score)
}
function docForm(i){let x=state.items[i];popup(x?'Edit article':'Add article',field('Title','title',false,x?.title||'')+field('Plain text · One passage per line','body',true,x?.body||''),'Save & index',d=>{if(x)state.items[i]=d;else state.items.unshift(d)})}
function ask(q){if(q.trim()){state.q=q.trim();save()}}
function render(){
let {items,q}=state,res=retrieve(q,items),r=res[0]
$('head').innerHTML=`<strong>Northline</strong><span class="sub"> / &nbsp; Operations library</span><button class="outline push" onclick="docForm()">+ Add article</button>`
list.innerHTML=`<h1>Service handbook</h1><form id="question"><input type="search" aria-label="Question" id="query" required maxlength="300" value="${esc(q)}"><button class="primary">Search</button></form>
<div class="row links"><small>Quick searches</small>${['How long do refunds take?','Office hours','Are pets allowed?'].map(v=>`<button onclick="ask(this.textContent)">${v}</button>`).join('')}</div>`
detail.innerHTML=`<section>${r?`<div class="smallcap">Top result &nbsp; / &nbsp; Source [1] · Passage ${r.j+1}</div><h2>${esc(items[r.i].title)}</h2>
<div class="source"><p class="copy">${esc(r.lines[r.j])}</p><small>[1] ${esc(items[r.i].title)} · Passage ${r.j+1}</small></div>
${modelButton?'<label>Optional paraphrase · Verify against source</label><textarea id="draft" rows="3">'+esc(r.lines[r.j])+'</textarea>'+modelButton:''}
<h3 class="top">Source evidence</h3>${res.slice(0,3).map((y,j)=>`<details ${j?'':'open'}><summary>[${j+1}] ${esc(items[y.i].title)}</summary><p class="copy">${y.lines.map((l,k)=>k===y.j?'<mark>'+esc(l)+'</mark>':esc(l)).join('<br>')}</p><small>Matched terms · ${esc(y.hits.join(', '))}</small></details>`).join('')}`:'<h2>No reliable match</h2>Try fewer keywords or add an article to the library.'}</section>
<aside class="index"><div class="smallcap">Article index &nbsp; / &nbsp; ${items.length}</div>${items.map((x,i)=>`<button class="${r?.i===i?'active':''}" onclick="docForm(${i})"><small>${String(i+1).padStart(2,'0')}</small>${esc(x.title)}<span class="push">${icon('M4 16L17 3l4 4L8 20H4zM14 6l4 4')}</span></button>`).join('')}<p class="top sub">Select an article to edit its text. Changes are indexed locally.</p></aside>`
$('question').onsubmit=e=>{e.preventDefault();ask($('query').value)}
}
