/* MPX core: state, storage, shared helpers, original pages */
const $=id=>document.getElementById(id);
const T={
 money:{n:"Money",s:"Earn, keep, deploy",d:["Log every spend today","Move any amount into savings","Price one purchase in hours of work"]},
 people:{n:"People",s:"Listen, read, communicate",d:["Ask one question and don’t interrupt the answer","Write down what someone really wanted from a chat","Give one specific compliment"]},
 business:{n:"Business",s:"Offer, sell, systemise",d:["Write your offer in one sentence","Message one potential customer","Improve one thing in your product or site"]},
 discipline:{n:"Discipline",s:"Show up, review",d:["Train as planned","Plan tomorrow tonight","Phone away for one focused hour"]}
};
const XP=10,PER=100,key="mpx-db",STAGES=["Lead","Contacted","Offer sent","Won","Lost"];
let S;
const td=()=>new Date().toISOString().slice(0,10);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const eur=n=>(n<0?"-":"")+"€"+Math.abs(n).toLocaleString("en-IE",{maximumFractionDigits:2});
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
function load(){try{S=JSON.parse(localStorage.getItem(key))}catch(e){}
 if(!S){try{S=JSON.parse(localStorage.getItem("mp-v2"))}catch(e){}}
 S=S||{};norm()}
function save(){try{localStorage.setItem(key,JSON.stringify(S))}catch(e){}}
function all(t){return T[t].d.map((x,i)=>({id:t+i,t:x})).concat(S.custom.filter(c=>c.track===t))}
function trackXp(t){let n=0;for(const d in S.done)for(const id of S.done[d])if(id.startsWith(t)||id.startsWith("c-"+t+"-"))n+=XP;return n+S.journal.filter(j=>(j.track||"discipline")===t).length*15}
function streak(){let n=0,d=new Date();if(!(S.done[td()]||[]).length)d.setDate(d.getDate()-1);
 while((S.done[d.toISOString().slice(0,10)]||[]).length){n++;d.setDate(d.getDate()-1)}return n}
function renderDash(){
 const dt=S.done[td()]||[],el=$("tracks");let total=0;el.innerHTML="";
 for(const t in T){const xp=trackXp(t);total+=xp;
  const c=document.createElement("div");c.className="card";
  c.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:baseline"><h3>${T[t].n}</h3><span class="mute">Level ${Math.floor(xp/PER)+1} · ${xp} XP</span></div><p class="mute">${T[t].s}</p><div class="bar2"><i style="width:${xp%PER}%"></i></div>`+
  all(t).map(d=>`<label class="row drill ${dt.includes(d.id)?"done":""}"><input type="checkbox" data-id="${d.id}" ${dt.includes(d.id)?"checked":""}><span class="grow">${esc(d.t)}</span>${d.id.startsWith("c-")?`<button class="x" data-del="${d.id}" aria-label="Delete drill">✕</button>`:""}</label>`).join("")+
  `<div class="row" style="gap:8px"><input type="text" placeholder="Add your own drill" data-add="${t}"><button class="btn sm" data-addbtn="${t}">Add</button></div>`;
  el.appendChild(c)}
 const s=streak();S.best=Math.max(S.best,s);
 $("streak").textContent=s;$("best").textContent=S.best;$("xp").textContent=total;$("today").textContent=dt.length;
 $("jn").textContent=S.journal.length;$("wr").textContent=S.journal.filter(j=>j.type==="Weekly review").length}
function renderMoney(){
 const m=td().slice(0,7),sum=(f)=>S.tx.filter(f).reduce((a,t)=>a+t.amt,0);
 $("m-net").textContent=eur(sum(t=>t.type==="in")-sum(t=>t.type==="out")-sum(t=>t.type==="save"));
 $("m-in").textContent=eur(sum(t=>t.type==="in"&&t.d.startsWith(m)));
 $("m-out").textContent=eur(sum(t=>t.type==="out"&&t.d.startsWith(m)));
 $("m-save").textContent=eur(sum(t=>t.type==="save"));
 const L={in:"Earned",out:"Spent",save:"Saved"};
 $("t-list").innerHTML=S.tx.length?S.tx.slice().reverse().map(t=>`<div class="row"><div class="grow"><b>${esc(t.cat||L[t.type])}</b> <span class="mute">${t.d}${t.note?" · "+esc(t.note):""}</span></div><b class="${t.type==="out"?"neg":""}">${t.type==="out"?"-":""}${eur(t.amt)}</b><span class="pill ${t.type==="save"?"good":""}">${L[t.type]}</span><button class="x" data-deltx="${t.id}" aria-label="Delete">✕</button></div>`).join(""):`<p class="mute">No entries yet. Log what you earn, spend and save.</p>`}
function days(d){return d?Math.floor((new Date(td())-new Date(d))/864e5):null}
function renderPeople(){
 const L=S.people.slice().sort((a,b)=>(a.last||"")<(b.last||"")?-1:1);
 $("p-list").innerHTML=L.length?L.map(p=>{const n=days(p.last),bad=n===null||n>14;
  return `<div class="row"><div class="grow"><b>${esc(p.name)}</b> <span class="mute">${esc(p.rel||"")}</span>${p.note?`<p class="mute">${esc(p.note)}</p>`:""}</div><span class="pill ${bad?"bad":""}">${n===null?"Never contacted":n===0?"Today":n+" days ago"}</span><button class="ghost sm" data-touch="${p.id}">Spoke today</button><button class="x" data-delp="${p.id}" aria-label="Delete">✕</button></div>`}).join(""):`<p class="mute">Your network is empty. Add the first person you want to stay close to.</p>`}
function renderBiz(){
 const o=S.leads.filter(l=>l.stage!=="Won"&&l.stage!=="Lost"),w=S.leads.filter(l=>l.stage==="Won"),v=a=>a.reduce((x,l)=>x+l.val,0);
 $("b-open").textContent=o.length;$("b-won").textContent=w.length;$("b-pipe").textContent=eur(v(o));$("b-rev").textContent=eur(v(w));
 $("b-list").innerHTML=S.leads.length?S.leads.slice().reverse().map(l=>`<div class="row"><div class="grow"><b>${esc(l.name)}</b> <span class="mute">${esc(l.offer||"")} ${l.val?"· "+eur(l.val):""}</span></div><select style="width:auto" data-stage="${l.id}">${STAGES.map(s=>`<option ${s===l.stage?"selected":""}>${s}</option>`).join("")}</select><button class="x" data-dell="${l.id}" aria-label="Delete">✕</button></div>`).join(""):`<p class="mute">No leads yet. Add one business you could help this week.</p>`}
function renderLog(){
 $("entries").innerHTML=S.journal.length?S.journal.slice().reverse().map(j=>`<div class="row"><div class="grow"><span class="mute">${j.d} · ${j.type}</span><p>${esc(j.text)}</p></div></div>`).join(""):`<p class="mute">Nothing logged yet. Write your first entry above.</p>`}
function render(){renderDash();renderMoney();renderPeople();renderBiz();renderLog();renderNew();save()}
function route(){const p=(location.hash||"#dashboard").slice(1);const pages=[...document.querySelectorAll("[data-page]")];
 const cur=pages.some(s=>s.dataset.page===p)?p:"dashboard";
 pages.forEach(s=>s.hidden=s.dataset.page!==cur);
 document.querySelectorAll("#nav a,#bottom a").forEach(a=>a.classList.toggle("on",a.getAttribute("href")==="#"+cur));window.scrollTo(0,0);document.body.classList.remove("menu")}
window.addEventListener("hashchange",route);
document.addEventListener("change",e=>{const t=e.target;
 if(t.dataset.id){const d=td();S.done[d]=S.done[d]||[];t.checked?(S.done[d].includes(t.dataset.id)||S.done[d].push(t.dataset.id)):(S.done[d]=S.done[d].filter(x=>x!==t.dataset.id));render()}
 if(t.dataset.stage){S.leads.find(l=>l.id===t.dataset.stage).stage=t.value;render()}});
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const D=b.dataset;
 if(D.addbtn){const i=document.querySelector(`[data-add="${D.addbtn}"]`);if(i.value.trim()){S.custom.push({id:"c-"+D.addbtn+"-"+uid(),track:D.addbtn,t:i.value.trim()});render()}}
 if(D.del){e.preventDefault();S.custom=S.custom.filter(c=>c.id!==D.del);for(const d in S.done)S.done[d]=S.done[d].filter(x=>x!==D.del);render()}
 if(D.deltx){S.tx=S.tx.filter(t=>t.id!==D.deltx);render()}
 if(D.touch){S.people.find(p=>p.id===D.touch).last=td();render()}
 if(D.delp){S.people=S.people.filter(p=>p.id!==D.delp);render()}
 if(D.dell){S.leads=S.leads.filter(l=>l.id!==D.dell);render()}});
$("t-add").onclick=()=>{const a=parseFloat($("t-amt").value);if(!(a>0))return msg("Enter an amount above 0.");if(S.tx.some(t=>t.d===td()&&t.type===$("t-type").value&&t.amt===a&&(t.cat||"")===$("t-cat").value.trim()&&(t.note||"")===$("t-note").value.trim()&&Date.now()-parseInt(t.id.slice(0,8),36)<6e4))return msg("Duplicate of an entry you just added.");S.tx.push({id:uid(),d:td(),type:$("t-type").value,amt:a,cat:$("t-cat").value.trim(),note:$("t-note").value.trim()});["t-amt","t-cat","t-note"].forEach(i=>$(i).value="");render()};
$("p-add").onclick=()=>{const n=$("p-name").value.trim();if(!n)return;S.people.push({id:uid(),name:n,rel:$("p-rel").value.trim(),note:$("p-note").value.trim(),last:""});["p-name","p-rel","p-note"].forEach(i=>$(i).value="");render()};
$("b-add").onclick=()=>{const n=$("b-name").value.trim();if(!n)return;S.leads.push({id:uid(),name:n,offer:$("b-offer").value.trim(),val:parseFloat($("b-val").value)||0,stage:"Lead"});["b-name","b-offer","b-val"].forEach(i=>$(i).value="");render()};
$("jsave").onclick=()=>{const v=$("jtext").value.trim();if(!v)return;S.journal.push({d:td(),type:$("jtype").value,text:v,track:"discipline"});$("jtext").value="";render()};
$("d-exp").onclick=()=>{$("d-box").value=JSON.stringify(S);$("d-msg").textContent="Backup created. Copy it somewhere safe."};
$("d-copy").onclick=async()=>{try{await navigator.clipboard.writeText($("d-box").value);$("d-msg").textContent="Copied."}catch(e){$("d-box").select();$("d-msg").textContent="Select and copy the text manually."}};
$("d-imp").onclick=()=>{try{const o=JSON.parse($("d-box").value);if(typeof o!=="object"||!o)throw 0;S=o;load2();render();$("d-msg").textContent="Restored."}catch(e){$("d-msg").textContent="That isn’t a valid backup."}};
function load2(){norm()}
$("reset").onclick=()=>{if(confirm("Delete all data on this device?")){S={};try{localStorage.removeItem(key)}catch(e){}load();render()}};

