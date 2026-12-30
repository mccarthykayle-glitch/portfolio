// Copyright (c) 2026 Kayle McCarthy. All rights reserved. See LICENSE-payment-app.md.
{
const OWNER='mccarthykayle-glitch',API=`https://api.github.com/repos/${OWNER}/payment-queue/issues`,BOT='github-actions[bot]';
const IDLE=15*60000;   // locks after 15 minutes without a touch or key press
const DEMO=location.search=='?demo'||top!==self;   // the demo page, or any page that frames this one: pretend payments only, never the key
const $=i=>document.getElementById(i);
const box=(s,k,v)=>{try{return v===undefined?s.getItem(k):v===null?s.removeItem(k):s.setItem(k,v)}catch{return null}};
const load=k=>box(localStorage,k),save=(k,v)=>box(localStorage,k,v);
const pad=n=>String(n).padStart(2,'0'),iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`,today=()=>iso(new Date());
const plus=n=>{const d=new Date();d.setDate(d.getDate()+n);return iso(d)};
const nice=s=>{const[y,m,d]=s.split('-');return new Date(y,m-1,d).toLocaleDateString('en-ZA',{day:'numeric',month:'long',year:'numeric'})};
const cents=a=>Math.round(a*100),cash=(c,k)=>{const[a,b]=(c/100).toFixed(2).split('.');return k=='USD'?`$${a.replace(/\B(?=(\d{3})+$)/g,',')}.${b} USD`:`R${a.replace(/\B(?=(\d{3})+$)/g,' ')}.${b}`};
const shown=p=>cash(cents(p.amount),p.currency);
const PLAIN=/^[\p{L}\p{N}_ .,'&()\/+-]{1,60}$/u;
const nextDue=(s,day)=>{let[y,m]=s.split('-').map(Number);if(++m>12){m=1;y++}return `${y}-${pad(m)}-${pad(Math.min(day,new Date(y,m,0).getDate()))}`};
const paypal=p=>{let t=(load('pq-paypal')||'').trim();const m=/^(?:https:\/\/)?(?:www\.)?paypal\.(?:me|com\/paypalme)\/([A-Za-z0-9]{1,20})\/?$/i.exec(t);
 if(m)return `https://paypal.me/${m[1]}`+(p?`/${p.amount}USD`:'');
 if(t.startsWith('https://www.paypal.com/cgi-bin/webscr?'))t=new URL(t).searchParams.get('business')||'';
 return /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/.test(t)?`https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=${encodeURIComponent(t)}&currency_code=USD`+(p?`&amount=${p.amount}&item_name=${encodeURIComponent(p.what||'Payment')}`:''):null};
const message=p=>{const t=today(),w=p.due>t?`is due on ${nice(p.due)}`:p.due==t?'is due today':`was due on ${nice(p.due)}`;
 return `Hi ${p.who}, ${shown(p)}${p.what?` for ${p.what}`:''} ${w}.`+(paypal()&&p.currency=='USD'?`\nPay with PayPal: ${paypal(p)}`:'')+(p.due<=t?'\nIf you have already paid, thank you, and please ignore this.':'')};
let hush;const say=(t,bad)=>{clearTimeout(hush);hush=setTimeout(()=>{$('msg').textContent=''},bad?12000:6000);$('msg').textContent=t;$('msg').className=bad?'bad':''};
// The issue text matches the form in the payment-queue repository, so its automation reads both the same way.
const body=p=>[['Who',p.who],['What is it for',p.what||'_No response_'],['Amount',p.amount],['Currency',p.currency=='ZAR'?'Rand (paid another way)':'US dollars (PayPal)'],['Due date',p.due],['Repeat',p.repeat=='monthly'?'Every month':'Once']].map(([k,v])=>`### ${k}\n\n${v}`).join('\n\n');
const parse=i=>{const f={},s=(i.body||'').replace(/\r/g,'').split(/^### +(.+?) *$/m);for(let k=1;k<s.length;k+=2)f[s[k].toLowerCase()]=s[k+1].split('\n\n---')[0].trim().replace('_No response_','').replace(/<!--.*?-->/g,'').trim();
 const a=(f.amount||'').replace(/^(ZAR|R)|\s/gi,'').replace(/,(?=\d{3}(\D|$))/g,'').replace(',','.');
 if(!f.who||!(a>0)||!/^\d{4}-\d\d-\d\d$/.test(f['due date']||''))return null;
 return{id:i.number,url:i.html_url,who:f.who,what:f['what is it for']||'',amount:Number(a).toFixed(2),currency:/rand/i.test(f.currency)?'ZAR':'USD',due:f['due date'],repeat:/month/i.test(f.repeat)?'monthly':'once',status:i.state=='open'?'waiting':i.state_reason=='completed'?'paid':'cancelled',closed:i.closed_at?iso(new Date(i.closed_at)):null}};
const PRACTICE=DEMO?'pq-demo':'pq-practice';
const local={
 list(){try{const l=JSON.parse(load(PRACTICE));if(Array.isArray(l))return l}catch{}return this.fresh()},
 put(l){save(PRACTICE,JSON.stringify(l));return l},
 fresh(){return this.put([{id:1,who:'Sam (pretend)',what:'One IT lesson',amount:'25.00',currency:'USD',due:plus(-3),repeat:'once',status:'waiting'},{id:2,who:'Lerato (pretend)',what:'Monthly membership',amount:'10.00',currency:'USD',due:plus(5),repeat:'monthly',status:'waiting'},{id:3,who:'Corner Shop (pretend)',what:'Printer setup',amount:'450.00',currency:'ZAR',due:plus(-9),repeat:'once',status:'paid',closed:plus(-8)}])},
 async all(){return this.mem||(this.mem=this.list())},
 async add(p){const l=await this.all();l.push({...p,id:Math.max(0,...l.map(x=>x.id))+1,day:Number(p.due.slice(8)),status:'waiting'});this.put(l)},
 async set(p,s){const l=await this.all(),q=l.find(x=>x.id==p.id);q.status=s;q.closed=s=='waiting'?null:today();this.put(l);
  if(s=='paid'&&q.repeat=='monthly'&&!l.some(x=>x.after==q.id)){const day=q.day||Number(q.due.slice(8));l.push({...q,id:Math.max(...l.map(x=>x.id))+1,due:nextDue(q.due,day),day,after:q.id,status:'waiting',closed:null});this.put(l)}}};
let key=null;
// A key kept on this device is encrypted with the passcode. The passcode itself is never stored.
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))),un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const derive=async(pass,salt)=>crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
const seal=async(k,pass)=>{const s=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));return JSON.stringify({s:b64(s),iv:b64(iv),d:b64(await crypto.subtle.encrypt({name:'AES-GCM',iv},await derive(pass,s),new TextEncoder().encode(k)))})};
const unseal=async(t,pass)=>{const o=JSON.parse(t);return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(o.iv)},await derive(pass,un64(o.s)),un64(o.d)))};
const call=async(u,m='GET',b)=>{let r;try{r=await fetch(u,{method:m,cache:'no-store',headers:{Authorization:`Bearer ${key}`,Accept:'application/vnd.github+json'},body:b&&JSON.stringify(b)})}catch{throw Error('Could not reach GitHub. Check your internet and try again.')}
 if(!r.ok)throw Error(r.status==401?'GitHub did not accept the key. It may be wrong or expired.':r.status==403||r.status==404?'The key cannot open payment-queue. Check the repository and the Issues permission.':`GitHub answered with error ${r.status}. Try again in a minute.`);return r.json()};
const hub={async all(){let l=[],n=1,p;do{p=await call(`${API}?state=all&per_page=100&page=${n++}`);l=l.concat(p)}while(p.length==100);
  return l.filter(i=>!i.pull_request&&/^payment:/i.test(i.title)&&[OWNER,BOT].includes(i.user.login)).map(parse).filter(Boolean)},
 add:p=>call(API,'POST',{title:'Payment: new request',body:body(p)}),
 set:(p,s)=>call(`${API}/${p.id}`,'PATCH',s=='waiting'?{state:'open'}:{state:'closed',state_reason:s=='paid'?'completed':'not_planned'})};
const store=()=>key?hub:local;
const el=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e};
const sums=(id,l)=>{const s=k=>l.filter(p=>p.currency==k).reduce((n,p)=>n+cents(p.amount),0);$(id).replaceChildren(el('span',cash(s('USD'),'USD')),el('span',cash(s('ZAR'),'ZAR')))};
let busy=false;
const act=async(f,ok)=>{if(busy)return false;busy=true;document.querySelectorAll('button').forEach(b=>b.disabled=true);let good=true;
 try{await f();await show();if(ok)say(ok)}catch(e){good=false;say(e.message,1)}busy=false;document.querySelectorAll('button').forEach(b=>b.disabled=false);return good};
const btn=(t,f,alt)=>{const b=el('button',t,alt?'alt':'');b.type='button';b.onclick=f;return b};
const item=p=>{const li=el('li'),late=p.status=='waiting'&&p.due<today();li.append(el('b',p.who),el('span',shown(p),'m'));
 const s=el('div',null,'s');s.append(`${p.what?p.what+'. ':''}${p.status=='paid'?`Paid ${nice(p.closed||p.due)}`:`Due ${nice(p.due)}`}${p.repeat=='monthly'?', every month':''}`);if(late)s.append(' ',el('span','Overdue','late'));
 if(p.url){const a=el('a','Open on GitHub');a.href=p.url;a.target='_blank';a.rel='noopener';s.append(' ',a)}
 const b=el('div',null,'b');
 if(p.status=='waiting')b.append(btn('Mark as paid',()=>act(()=>store().set(p,'paid'),`${p.who}: marked as paid.`).then(later)),
  btn('Copy message',async()=>{const t=message(p);if(!li.querySelector('pre'))li.append(el('pre',t));try{await navigator.clipboard.writeText(t);say('Message copied. Paste it to the person who owes you.')}catch{say('Copy the message shown under the payment.')}},1),
  btn('Cancel',()=>act(()=>store().set(p,'cancelled'),`${p.who}: cancelled.`).then(later),1));
 else b.append(btn('Undo',()=>act(()=>store().set(p,'waiting'),`${p.who}: back in the queue.`).then(later),1));
 li.append(s,b);return li};
let timer;const later=ok=>{if(ok&&key){clearTimeout(timer);timer=setTimeout(()=>key&&!busy&&show().catch(()=>{}),60000)}};
const fill=(id,l,none)=>$(id).replaceChildren(...(l.length?l.map(item):[el('li',none)]));
const show=async()=>{const from=key,l=await store().all();if(from!==key||!$('lock').hidden)return;const w=l.filter(p=>p.status=='waiting').sort((a,b)=>a.due<b.due?-1:a.due>b.due?1:a.id-b.id),d=l.filter(p=>p.status=='paid').sort((a,b)=>a.closed<b.closed?1:a.closed>b.closed?-1:b.id-a.id);
 sums('tw',w);sums('to',w.filter(p=>p.due<today()));sums('tp',d);fill('waiting',w,'Nobody owes you anything right now.');fill('paid',d.slice(0,30),'No payments yet.');
 $('mode').textContent=key?'Connected to GitHub':'Practice mode: pretend payments';$('cxs').textContent=key?'GitHub connection':'Connect to GitHub';$('off').hidden=!!key;$('on').hidden=!key;$('reset').hidden=!!key;$('locknow').hidden=!(key&&load('pq-locked'))};
$('add').onsubmit=async e=>{e.preventDefault();const v=i=>$(i).value.trim().replace(/\s+/g,' '),a=v('amount').replace(/^(R|\$)\s*/i,'').replace(',','.');
 if(!PLAIN.test(v('who'))||(v('what')&&!PLAIN.test(v('what'))))return say("Use only letters, numbers and simple punctuation like . , ' & ( ) / + -",1);
 if(!/^\d{1,9}(\.\d{1,2})?$/.test(a)||!(a>0))return say('Write the amount like 25.00',1);
 if(await act(()=>store().add({who:v('who'),what:v('what'),amount:Number(a).toFixed(2),currency:v('currency'),due:v('due'),repeat:v('repeat')}),`Added ${v('who')}. Press Copy message to get the text to send.`)){for(const i of['who','what','amount'])$(i).value='';later(true)}};
$('ppsave').onclick=()=>{const old=load('pq-paypal');save('pq-paypal',$('pp').value.trim());if($('pp').value.trim()&&!paypal()){save('pq-paypal',old);return say('That is not a PayPal email or PayPal link.',1)}say(paypal()?'PayPal saved in this browser.':'PayPal removed.');show().catch(()=>{})};
$('keep').onchange=()=>{$('newbox').hidden=!$('keep').checked};
$('join').onclick=async()=>{const k=$('key').value.trim(),keep=$('keep').checked,pass=$('newpass').value;if(!k)return say('Paste your GitHub key first.',1);if(keep&&pass.length<8)return say('Choose a passcode with at least 8 characters.',1);
 key=k;if(await act(async()=>{await hub.all();if(keep)save('pq-locked',await seal(k,pass));else box(sessionStorage,'pq-key',k)},'Connected. These are your real payments.')){$('key').value=$('newpass').value='';$('cx').open=false}else{key=null;show()}};
const wall=on=>{for(const i of['band','main'])$(i).hidden=on;$('lock').hidden=!on};
const lock=()=>{if(!load('pq-locked')||!$('lock').hidden)return;key=null;clearTimeout(timer);for(const i of['waiting','paid','tw','to','tp'])$(i).replaceChildren();for(const i of['who','what','amount'])$(i).value='';$('mode').textContent='';wall(true);$('pass').focus()};
const forget=()=>{key=null;clearTimeout(timer);save('pq-locked',null);save('pq-key',null);box(sessionStorage,'pq-key',null);wall(false)};
$('unlock').onsubmit=async e=>{e.preventDefault();if(busy)return;busy=true;const b=e.submitter;if(b)b.disabled=true;let k=null;try{k=await unseal(load('pq-locked'),$('pass').value)}catch{}$('pass').value='';busy=false;if(b)b.disabled=false;
 if(!k)return say('That passcode is not right.',1);key=k;seen=Date.now();wall(false);if(!await act(()=>{}))lock()};
$('forget').onclick=()=>{forget();act(()=>{},'The key is removed from this device. Delete it on GitHub too.')};
$('locknow').onclick=lock;
let seen=Date.now();for(const n of['pointerdown','keydown'])addEventListener(n,()=>{if(key&&Date.now()-seen>IDLE)lock();seen=Date.now()},true);
const idle=()=>{if(key&&Date.now()-seen>IDLE)lock()};setInterval(idle,15000);document.addEventListener('visibilitychange',idle);
$('leave').onclick=()=>{forget();act(()=>{},'Disconnected. The key is removed from this browser. To cancel it fully, delete it on GitHub too.')};
$('export').onclick=async()=>{try{const l=await store().all(),a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(l,null,1)],{type:'application/json'}));a.download=`payments-${today()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);say(key?'Downloaded. The file holds names, so keep it private.':'Downloaded the practice payments.')}catch(e){say(e.message,1)}};
$('wipe').onclick=()=>{const b=$('wipe');if(b.dataset.sure!='1'){b.dataset.sure='1';b.textContent='Press again to erase';setTimeout(()=>{b.dataset.sure='';b.textContent="Erase this device's data"},6000);return}
 forget();save('pq-paypal',null);save(PRACTICE,null);local.mem=null;$('pp').value='';act(()=>{},'Erased from this device. Payments on GitHub are still there.')};
$('re').onclick=()=>act(()=>{},'Up to date.');
$('reset').onclick=()=>act(()=>{local.mem=local.fresh()},'Practice payments are back to the start.');
$('mk').href='https://github.com/settings/personal-access-tokens/new?name=Payment+queue+app&description=Lets+the+payment+queue+app+read+and+change+payments&expires_in=90&issues=write';
$('due').value=plus(7);$('pp').value=load('pq-paypal')||'';if(!DEMO){save('pq-key',null);key=box(sessionStorage,'pq-key')}$('cx').hidden=DEMO;
let ask;addEventListener('beforeinstallprompt',e=>{e.preventDefault();if(!DEMO){ask=e;$('install').hidden=false}});addEventListener('appinstalled',()=>{$('install').hidden=true});
$('install').onclick=async()=>{if(!ask)return;ask.prompt();await ask.userChoice;ask=null;$('install').hidden=true};
if(!DEMO&&'serviceWorker'in navigator)navigator.serviceWorker.register('payments-sw.js',{scope:'payments.html'}).catch(()=>{});
if(!DEMO&&!key&&load('pq-locked'))lock();else show().catch(e=>{say(e.message,1);key=null;show()});
}
