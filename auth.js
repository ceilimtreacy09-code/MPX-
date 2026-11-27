/* login gate (device-only) */
const AK="mp-auth";let sess=false;
function getAuth(){try{return JSON.parse(localStorage.getItem(AK))}catch(e){return null}}
function isIn(){try{return sess||sessionStorage.getItem("mp-session")==="1"}catch(e){return sess}}
function setIn(v){sess=v;try{v?sessionStorage.setItem("mp-session","1"):sessionStorage.removeItem("mp-session")}catch(e){}}
async function hash(p,salt){const h=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(salt+p));return Array.from(new Uint8Array(h)).map(x=>x.toString(16).padStart(2,"0")).join("")}
function view(){const a=getAuth(),inn=isIn()&&a;$("app").hidden=!inn;$("login").hidden=!!inn;
 if(inn){$("who").textContent=a.name;route();post();return}
 const c=!a;$("nrow").hidden=!c;$("crow").hidden=!c;$("lreset").hidden=c;$("lerr").textContent="";
 $("lmsg").textContent=c?"Create your account to begin.":"Welcome back, "+a.name+".";$("lbtn").textContent=c?"Create account":"Sign in"}
$("lform").onsubmit=async e=>{e.preventDefault();const a=getAuth(),p=$("lpass").value;
 try{if(!a){const n=$("lname").value.trim();
   if(!n)return $("lerr").textContent="Enter your name.";
   if(p.length<4)return $("lerr").textContent="Use at least 4 characters.";
   if(p!==$("lpass2").value)return $("lerr").textContent="Passcodes don’t match.";
   const salt=uid();localStorage.setItem(AK,JSON.stringify({name:n,salt,h:await hash(p,salt)}));setIn(true)}
  else{if(await hash(p,a.salt)!==a.h)return $("lerr").textContent="Wrong passcode. Try again.";setIn(true)}
 }catch(err){return $("lerr").textContent="Sign-in isn’t available in this browser."}
 $("lpass").value=$("lpass2").value="";view()};
$("out").onclick=()=>{setIn(false);view()};
$("lreset").onclick=()=>{if(confirm("Remove this account? Your data stays on this device and you can set a new passcode.")){try{localStorage.removeItem(AK)}catch(e){}setIn(false);view()}};
