const CFG={URL:"https://tmueehnkfphgqyjoimhl.supabase.co",ANON:"sb_publishable_JXEZhD0vadCppu8Goz5_Rg_UnSglfRa",SITE:"1x00000000000000000000AA"};
const $=i=>document.getElementById(i);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const CAT={app:"Apps",school:"Schools",employer:"Employers",housing:"Housing",finance:"Banks and lenders",health:"Health",seller:"Sellers",telecom:"Telecoms",exam_body:"Exam bodies",other:"Other"};
const PL={banned:"Banned",restricted:"Restricted",login:"Can’t log in",messaging:"Can’t send messages",outage:"Outage",blocked:"Blocked on a network",scam:"Scam",fees:"Fees",safety:"Safety",fairness:"Fairness",pay:"Pay",conditions:"Conditions",service:"Service",other:"Other"};
const TL={report:"Report",rating:"Rating",question:"Question",warning:"Warning",win:"Win",story:"Story",open_voice:"Open voice"};
const TOPICS=[["school_life","School life"],["money","Money"],["safety","Safety"],["tech","Tech"],["work","Work"],["housing","Housing"],["health","Health"],["advice","Advice"],["other","Other"]];
const CTRY=["Nigeria","Ghana","Kenya","South Africa","Egypt","Ethiopia","Iran","Russia","India","Pakistan","Turkey","Brazil","United States","United Kingdom","Other"];
const LVL={reported:"Reported",corroborated:"Corroborated",documented:"Documented"};
const ERR={bad_reason:"Choose a reason.",bad_topic:"Choose a topic.",not_approved:"Your claim for this organisation has not been approved yet.",verify_email:"Verify your work email first.",bad_post:"That post can’t take a reply.",bot_check_failed:"The bot check did not load. Open this page in your browser instead of inside a chat, then try again.",rate_limited:"Too many posts from this device. Try again later.",duplicate:"You already posted this a moment ago.",limited_account:"This account can only report and rate.",sign_in:"Verify your phone number first.",conflict_of_interest:"You can’t rate something your own organisation runs.",verify_first:"Verify your phone number first.",too_short:"Write a little more.",entity_required:"Choose a school, app, company or place from the list.",problem_and_country_required:"Choose what happened and the country.",failed:"Something went wrong. Try again."};
let ENT=[],cat="",qs="",jwt=null,phone="",stars=0,qid=null,qres=null,qrej=null;
const ago=t=>{const s=Math.max(1,(Date.now()-t)/1000|0);return s<60?s+"s ago":s<3600?(s/60|0)+"m ago":s<86400?(s/3600|0)+"h ago":(s/86400|0)+"d ago"};
const rh=()=>{const h={apikey:CFG.ANON};if(CFG.ANON.startsWith("eyJ"))h.Authorization="Bearer "+CFG.ANON;return h};
const get=async v=>{const r=await fetch(CFG.URL+"/rest/v1/"+v,{headers:rh()});if(!r.ok)throw 0;return r.json()};
function getToken(){return new Promise((res,rej)=>{
 const to=setTimeout(()=>rej("timeout"),12000);
 qres=t=>{clearTimeout(to);res(t)};qrej=e=>{clearTimeout(to);rej(e)};
 if(typeof turnstile==="undefined")return qrej("noscript");
 try{if(qid===null)qid=turnstile.render("#tsq",{sitekey:CFG.SITE,execution:"execute",appearance:"interaction-only",callback:t=>qres(t),"error-callback":()=>qrej("bot")});
 else turnstile.reset(qid);turnstile.execute(qid)}catch(e){qrej("bot")}})}
async function act(p){
 const h={apikey:CFG.ANON,"Content-Type":"application/json"};
 if(jwt)h.Authorization="Bearer "+jwt;else if(CFG.ANON.startsWith("eyJ"))h.Authorization="Bearer "+CFG.ANON;
 let fn,body;
 if(p.kind==="post"){fn="api_post";body={p_type:p.type,p_entity:p.entity_id??null,p_problem:p.problem??null,p_country:p.country??null,p_stars:p.stars??null,p_body:p.body??"",p_topic:p.topic??null}}
 else if(p.kind==="corroborate"){fn="api_corroborate";body={p_post:p.post_id}}
 else if(p.kind==="flag"){fn="api_flag";body={p_post:p.post_id,p_reason:p.reason,p_note:p.note??""}}
 else if(p.kind==="claim"){fn="api_claim";body={p_entity:p.entity_id,p_role:p.role??""}}
 else if(p.kind==="reply"){fn="api_reply";body={p_post:p.post_id,p_body:p.body??""}}
 else return{ok:false,j:{error:"failed"}};
 try{const r=await fetch(CFG.URL+"/rest/v1/rpc/"+fn,{method:"POST",headers:h,body:JSON.stringify(body)});
  const t=await r.text();let j={};try{j=JSON.parse(t)}catch(e){}
  if(r.ok)return{ok:true,j:{ok:true,id:j}};
  const m=String(j.message||t);return{ok:false,j:{error:Object.keys(ERR).find(k=>m.includes(k))||"failed"}}
 }catch(e){return{ok:false,j:{error:"failed"}}}}
function opts(sel,items){items.forEach(it=>{const [v,l]=Array.isArray(it)?it:[it,it];const o=el("option",null,l);o.value=v;sel.appendChild(o)})}
opts($("pprob"),Object.entries(PL));opts($("pcty"),CTRY);opts($("ptopic"),TOPICS);
// categories
const cats=$("cats");[["","All"],...Object.entries(CAT)].forEach(([v,l])=>{const b=el("button","chip",l);b.setAttribute("aria-pressed",v===cat);b.onclick=()=>{cat=v;[...cats.children].forEach(c=>c.setAttribute("aria-pressed",c===b));if(location.hash)location.hash="";loadHome()};cats.appendChild(b)});
let qt;$("q").oninput=e=>{clearTimeout(qt);qt=setTimeout(()=>{qs=e.target.value.replace(/[*,()]/g," ").trim();if(location.hash)location.hash="";loadHome()},250)};
// post item
function item(p){const d=el("div","post");d.dataset.pid=p.id;const top=el("div","tag",TL[p.type]+(p.problem?" · "+PL[p.problem]:"")+(p.country?" · "+p.country:"")+" · "+ago(new Date(p.created_at).getTime()));d.appendChild(top);
 if(p.entity){const a=el("a",null,p.entity);a.href="#/e/"+p.slug;a.style.fontWeight="600";const w=el("div");w.append(a);d.appendChild(w)}
 if(p.body)d.appendChild(el("p",null,p.body));
 if(p.resolved)d.appendChild(el("div","sub","Resolved"+(p.days_to_resolve?" in "+p.days_to_resolve+" days":"")));
 const acts=el("div","acts"),me=el("button","lnk","This happened to me too ("+(p.me_too||0)+")");
 me.onclick=async()=>{me.disabled=true;const r=await act({kind:"corroborate",post_id:p.id});me.textContent=r.ok?"Counted. Thank you.":(ERR[r.j.error]||ERR.failed)};
 const fl=el("button","lnk","Flag");const fr=el("div","acts");fr.hidden=true;const fs=el("select");opts(fs,[["threat","Threat"],["private_info","Private information"],["minor","Involves a child"],["fake_review","Fake"],["abuse","Abuse"],["spam","Spam"],["other","Other"]]);const fg=el("button","lnk","Send flag");
 fl.onclick=()=>fr.hidden=!fr.hidden;fg.onclick=async()=>{const r=await act({kind:"flag",post_id:p.id,reason:fs.value});fr.textContent=r.ok?"Flagged. A person will check it.":(ERR[r.j.error]||ERR.failed)};
 fr.append(fs,fg);acts.append(me,fl);d.append(acts,fr);
 if(p.entity_id){const rb=el("button","lnk","Reply as the organisation"),rbox=el("div"),ta=el("textarea"),rs=el("button","lnk","Send reply"),rm2=el("div","note");rbox.hidden=true;ta.rows=3;ta.maxLength=2000;ta.placeholder="Your reply is shown beside this post. It never replaces it.";rbox.append(ta,rs,rm2);
  rb.onclick=()=>{if(!jwt){openClaim(p.entity_id,p.entity);return}rbox.hidden=!rbox.hidden};
  rs.onclick=async()=>{const r=await act({kind:"reply",post_id:p.id,body:ta.value});rm2.textContent=r.ok?"Reply posted.":(ERR[r.j.error]||ERR.failed)};acts.appendChild(rb);d.appendChild(rbox)}
 if(p.reply){const r=el("div","reply");r.append(el("div","tag","Reply from "+(p.entity||"the institution")+(p.reply_verified?"":" (not yet verified)")),el("div",null,p.reply));d.appendChild(r)}
 return d}
const MURL=p=>CFG.URL+"/storage/v1/object/public/media/"+p;
function mediaBlock(items){const w=el("div","media"+(items.filter(x=>x.kind==="image").length>1?" g2":""));
 items.forEach(m=>{if(m.kind==="image"){const i=el("img");i.src=MURL(m.path);i.alt="Attached photo";i.loading="lazy";w.appendChild(i)}
  else if(m.kind==="video"){const v=el("video");v.src=MURL(m.path);v.controls=true;v.playsInline=true;v.preload="metadata";w.appendChild(v)}
  else{const a=el("audio");a.src=MURL(m.path);a.controls=true;w.appendChild(a)}});return w}
async function attachMedia(box,rows){try{const ids=rows.map(r=>r.id);if(!ids.length)return;const ms=await get("public_media?post_id=in.("+ids.join(",")+")");
 const by={};ms.forEach(m=>(by[m.post_id]=by[m.post_id]||[]).push(m));
 box.querySelectorAll(".post[data-pid]").forEach(d=>{const l=by[d.dataset.pid];if(l){const t=d.querySelector(".acts");d.insertBefore(mediaBlock(l),t)}})}catch(e){}}
function feedInto(box,rows,empty){box.textContent="";if(!rows.length){box.appendChild(el("div","note",empty));return}rows.forEach(p=>box.appendChild(item(p)));attachMedia(box,rows)}
// home
async function loadHome(){$("home").hidden=false;$("entity").hidden=true;
 try{let u="public_entities?select=*&order=reports_24h.desc,name.asc&limit=24";if(cat)u+="&category=eq."+cat;if(qs)u+="&name=ilike.*"+encodeURIComponent(qs)+"*";
  const [en,wk,fd]=await Promise.all([get(u),get("public_week"),get("public_feed?order=created_at.desc&limit=15")]);
  const w=wk[0]||{complaints:0,countries:0},l=$("line");l.textContent="";
  l.append(el("b",null,w.complaints),w.complaints==1?" complaint. ":" complaints. ",el("b",null,w.countries),w.countries==1?" country. ":" countries. ","One week.");
  const g=$("ents");g.textContent="";en.forEach(e=>{const c=el("div","card app");c.onclick=()=>location.hash="#/e/"+e.slug;c.append(el("b",null,e.name),el("div","sub",CAT[e.category]+(e.country?" · "+e.country:"")),el("div","n",e.reports_24h),el("div","sub","reports in 24 hours"));g.appendChild(c)});
  $("enote").textContent=en.length?"":"Nothing here yet. Add it to the record.";
  feedInto($("feed"),fd,"Nothing posted yet. Be the first.")}catch(e){$("enote").textContent="Could not load the record right now."}}
// entity page
function regLine(e){const d=e.registry_checked_at?new Date(e.registry_checked_at).toLocaleDateString():null,s=e.registry_source||"the official list";
 return e.registry_status==="listed"?"Listed on "+s+" · checked "+d:e.registry_status==="not_listed"?"Not found on "+s+" · checked "+d:e.registry_status==="revoked"?"Removed from "+s+" · checked "+d:"Not yet checked against an official list."}
async function loadEntity(slug){$("home").hidden=true;const box=$("entity");box.hidden=false;box.textContent="";
 try{const [e]=await get("public_entities?slug=eq."+encodeURIComponent(slug));if(!e){box.textContent="Not found.";return}
  const id=e.id;const [st,rt,gd,fd]=await Promise.all([get("public_status?entity_id=eq."+id+"&order=reports.desc"),get("public_ratings?entity_id=eq."+id),get("public_guides?category=eq."+e.category),get("public_feed?entity_id=eq."+id+"&order=created_at.desc&limit=30")]);
  const back=el("button","back","← All");back.onclick=()=>location.hash="";
  const h=el("h2",null,e.name);h.style.marginTop="12px";
  const meta=el("div","reg");meta.append(el("span","badge",CAT[e.category]),regLine(e));
  box.append(back,h,meta);
  if(e.official_url){const a=el("a",null,"Official site");a.href=e.official_url;a.rel="noopener";a.target="_blank";a.style.fontSize="14px";box.appendChild(a)}
  const add=el("button","go","Add to the record about "+e.name);add.onclick=()=>openDlg("report",e.name);box.appendChild(add);const rep=el("button","lnk","Speak for this organisation");rep.style.display="block";rep.style.marginTop="8px";rep.onclick=()=>openClaim(e.id,e.name);box.appendChild(rep);
  if(rt.length){const r=rt[0];const c=el("div","card app");c.style.cursor="default";c.style.marginTop="16px";c.append(el("b",null,"Rating"),el("div","n",Number(r.score).toFixed(1)),el("div","sub",r.ratings+" ratings · "+r.verified_phone+" phone-verified"));box.appendChild(c)}
  box.appendChild(el("h2",null,"What people reported"));
  if(!st.length)box.appendChild(el("div","note","No reports yet."));
  st.forEach(s=>{const d=el("div","post");d.append(el("div","tag",LVL[s.level]+(s.acknowledged?" · Acknowledged":"")),el("p",null,s.people+(s.people==1?" person":" people")+" reported: "+PL[s.problem].toLowerCase()+(s.me_too?" · "+s.me_too+" said it happened to them too":"")));box.appendChild(d)});
  if(gd.length){box.appendChild(el("h2",null,"What to do"));gd.forEach(g=>{const d=el("div","guide");d.appendChild(el("b",null,g.title));const ol=el("ol");(g.steps||[]).forEach(s=>ol.appendChild(el("li",null,s.text||s.title)));d.appendChild(ol);
   (g.where_to_report||[]).forEach(w=>{const a=el("a",null,"Report to "+w.name);a.href=w.url;a.rel="noopener";a.target="_blank";const p=el("div");p.style.marginTop="6px";p.appendChild(a);d.appendChild(p)});box.appendChild(d)})}
  box.appendChild(el("h2",null,"In their words"));const f=el("div","feed");feedInto(f,fd,"Nothing posted yet.");box.appendChild(f);
 }catch(err){box.textContent="Could not load this page right now."}}
function route(){const m=location.hash.match(/^#\/e\/(.+)$/);m?loadEntity(decodeURIComponent(m[1])):loadHome();window.scrollTo(0,0)}
addEventListener("hashchange",route);
// compose
const T=()=>$("ptype").value;
function sync(){const t=T();$("fe").hidden=t==="open_voice";$("fp").hidden=!["report","warning"].includes(t);$("fc").hidden=!["report","warning"].includes(t);
 $("fs").hidden=t!=="rating";$("ft").hidden=t!=="open_voice";$("auth").hidden=!(t==="rating"&&!jwt)}
$("ptype").onchange=sync;
function openDlg(type,name){$("ptype").value=type||"report";{const m=ENT.find(x=>x.name===name);$("pent").value=m?String(m.id):""}$("pmsg").textContent="No name or account is needed to report. Phone numbers are stored privately and never shown.";sync();$("dlg").showModal()}
$("newpost").onclick=()=>openDlg("report","");$("fab").onclick=()=>openDlg("report","");$("close").onclick=()=>$("dlg").close();
[1,2,3,4,5].forEach(n=>{const b=el("button","chip",n+" ★");b.type="button";b.setAttribute("aria-pressed","false");b.onclick=()=>{stars=n;[...$("stars").children].forEach(c=>c.setAttribute("aria-pressed",c===b))};$("stars").appendChild(b)});
const pm=(t,ok)=>{$("pmsg").className="note"+(ok?" ok":"");$("pmsg").textContent=t};
async function loadEnts(){try{ENT=await get("public_entities?select=id,name&order=name.asc&limit=1000");const sl=$("pent");ENT.forEach(e=>{const o=document.createElement("option");o.value=e.id;o.textContent=e.name;sl.appendChild(o)})}catch(e){}}
// phone sign-in for ratings
const auth=(p,b)=>{if(cfgBad())return Promise.reject(new Error("config"));return fetch(CFG.URL+"/auth/v1/"+p,{method:"POST",headers:{apikey:CFG.ANON,"Content-Type":"application/json"},body:JSON.stringify(b)})};
$("sendcode").onclick=async()=>{phone=$("ph").value.replace(/\s/g,"");if(!/^\+\d{8,15}$/.test(phone))return pm("Use the full number with country code, like +2348012345678.");
 try{const r=await auth("otp",{phone});if(r.ok){$("code").hidden=false;$("verify").hidden=false;pm("Code sent. Check your messages.",true)}else pm(await why(r,"phone"))}catch(e){pm(NETERR)}};
$("verify").onclick=async()=>{try{const r=await auth("verify",{type:"sms",phone,token:$("code").value.trim()});const j=await r.json();
 if(r.ok&&j.access_token){jwt=j.access_token;sync();pm("Verified. Now write your rating.",true)}else pm("That code did not work.")}catch(e){pm("Could not verify. Try again.")}};

// ---- media uploads ----
const FILES=[];
function drawPrev(){const pv=$("prev");pv.textContent="";FILES.forEach((m,i)=>{const d=el("div","pv");
 if(m.kind==="image"){const x=el("img");x.src=m.url;d.appendChild(x)}else if(m.kind==="video"){const x=el("video");x.src=m.url;x.muted=true;d.appendChild(x)}else d.textContent="Voice";
 const r=el("button",null,"×");r.onclick=()=>{FILES.splice(i,1);drawPrev()};d.appendChild(r);pv.appendChild(d)})}
async function cleanImg(f){try{const bm=await createImageBitmap(f);const k=Math.min(1,1600/Math.max(bm.width,bm.height));const c=document.createElement("canvas");c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);c.getContext("2d").drawImage(bm,0,0,c.width,c.height);const b=await new Promise(r=>c.toBlob(r,"image/jpeg",.86));return b}catch(e){return f}}
async function addFiles(list,kind){for(const f of list){if(FILES.length>=4){pm("Up to 4 files.");break}
 if(f.size>(kind==="video"?25e6:10e6)){pm(kind==="video"?"Videos can be up to 25 MB.":"Files can be up to 10 MB.");continue}
 const blob=kind==="image"?await cleanImg(f):f;FILES.push({kind,blob,url:URL.createObjectURL(blob),type:blob.type||f.type})}drawPrev()}
$("fi").onchange=e=>{addFiles([...e.target.files],"image");e.target.value=""};
$("fv").onchange=e=>{addFiles([...e.target.files],"video");e.target.value=""};
$("fa").onchange=e=>{addFiles([...e.target.files],"voice");e.target.value=""};
async function uploadAll(postId){let bad=0;
 for(const m of FILES){const ext=({"image/jpeg":"jpg","image/png":"png","image/webp":"webp","video/mp4":"mp4","video/webm":"webm","audio/mpeg":"mp3","audio/mp4":"m4a","audio/webm":"webm","audio/ogg":"ogg"})[m.type]||"bin";
  const path="incoming/"+crypto.randomUUID()+"."+ext;
  try{const h={apikey:CFG.ANON,"Content-Type":m.type};if(jwt)h.Authorization="Bearer "+jwt;else if(CFG.ANON.startsWith("eyJ"))h.Authorization="Bearer "+CFG.ANON;
   const u=await fetch(CFG.URL+"/storage/v1/object/media/"+path,{method:"POST",headers:h,body:m.blob});if(!u.ok){bad++;continue}
   const ah={apikey:CFG.ANON,"Content-Type":"application/json"};if(jwt)ah.Authorization="Bearer "+jwt;else if(CFG.ANON.startsWith("eyJ"))ah.Authorization="Bearer "+CFG.ANON;
   const a=await fetch(CFG.URL+"/rest/v1/rpc/api_attach_media",{method:"POST",headers:ah,body:JSON.stringify({p_post:postId,p_kind:m.kind,p_path:path,p_bytes:m.blob.size})});if(!a.ok)bad++}catch(e){bad++}}
 FILES.length=0;drawPrev();return bad}
$("psend").onclick=async()=>{const t=T();const body=$("pbody").value.trim();const p={kind:"post",type:t,body};
 if(t!=="open_voice"){const eid=Number($("pent").value);if(!eid)return pm(ERR.entity_required);p.entity_id=eid}
 if(["report","warning"].includes(t)){p.problem=$("pprob").value;p.country=$("pcty").value}
 if(t==="rating"){if(!jwt)return pm(ERR.sign_in);if(!stars)return pm("Choose a rating.");p.stars=stars}
 if(t==="open_voice")p.topic=$("ptopic").value;
 $("psend").disabled=true;pm("Sending…");const r=await act(p);$("psend").disabled=false;
 if(r.ok){$("pbody").value="";let msg="Counted. Thank you.";
  if(FILES.length){pm("Uploading files…");const bad=await uploadAll(r.j.id);msg=bad?"Counted. "+bad+" file(s) could not upload.":"Counted. Your files will show after a person checks them."}
  pm(msg,true);setTimeout(()=>{$("dlg").close();route()},2200)}else pm(ERR[r.j.error]||ERR.failed)};

// organisation claims
let claimEnt=null,cem="";
const cm=(t,ok)=>{$("cmsg").className="note"+(ok?" ok":"");$("cmsg").textContent=t};
function openClaim(id,name){claimEnt=id;$("cname").textContent=name;cm("");$("cdlg").showModal()}
$("cclose").onclick=()=>$("cdlg").close();
$("csend").onclick=async()=>{cem=$("cemail").value.trim();if(!/^\S+@\S+\.\S+$/.test(cem))return cm("Enter your work email.");
 try{const r=await auth("otp",{email:cem,create_user:true});if(r.ok){$("ccode").hidden=false;$("cverify").hidden=false;cm("Code sent. Check your email.",true)}else cm(await why(r,"email"))}catch(e){cm(NETERR)}};
$("cverify").onclick=async()=>{try{const r=await auth("verify",{type:"email",email:cem,token:$("ccode").value.trim()});const j=await r.json();
 if(r.ok&&j.access_token){jwt=j.access_token;$("cclaim").hidden=false;cm("Verified. Add your role and send the claim.",true)}else cm("That code did not work.")}catch(e){cm("Could not verify. Try again.")}};
$("csubmit").onclick=async()=>{const r=await act({kind:"claim",entity_id:claimEnt,role:$("crole").value.trim()});
 cm(r.ok?"Sent. A person on the Sifa team will review your claim.":(ERR[r.j.error]||ERR.failed),r.ok)};

const cfgBad=()=>CFG.URL.includes("YOUR-PROJECT")||CFG.ANON.includes("YOUR_");
async function why(r,ch){let j={};try{j=await r.json()}catch(e){}const m=String(j.msg||j.error_description||j.message||j.error||"");
 if(/signups? not allowed|signup.*disabled/i.test(m))return"Sign-ups are turned off in Supabase. Allow them in Authentication → Sign In / Providers, or add this user under Authentication → Users first.";
 if(/rate limit|too many|security purposes/i.test(m))return"Too many codes requested. Wait a few minutes, or set up your own sender in Supabase (Authentication → SMTP Settings for email, or a Twilio provider for phone).";
 if(/invalid api key|apikey/i.test(m)||r.status===401)return"The anon key in this file is wrong. Copy it again from Supabase → Project Settings → API.";
 if(/provider.*disabled|disabled.*provider/i.test(m))return ch==="phone"?"Phone sign-in is turned off. Enable it in Supabase → Authentication → Providers → Phone, and connect an SMS provider.":"Email sign-in is turned off. Enable it in Supabase → Authentication → Providers → Email.";
 if(/sms|twilio/i.test(m))return"Supabase could not send the SMS. Check the SMS provider settings in Authentication → Providers → Phone.";
 if(/error sending|smtp|unable to send|confirmation|recovery|magic/i.test(m))return"Supabase could not send the email. Set up your own sender in Authentication → SMTP Settings.";
 return m?"Supabase said: "+m:"Could not send the code (error "+r.status+").";}
const NETERR="Could not reach Supabase. Check the project URL and anon key at the top of this file.";
loadEnts();route();

// theme toggle (dark is the default)
(function(){const r=document.documentElement;try{if(localStorage.getItem("sifa-theme")==="light")r.dataset.theme="light"}catch(e){}
 const b=document.getElementById("theme");if(b)b.onclick=()=>{const l=r.dataset.theme==="light";r.dataset.theme=l?"":"light";try{localStorage.setItem("sifa-theme",l?"dark":"light")}catch(e){}}})();
