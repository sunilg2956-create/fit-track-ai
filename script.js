const DAYS=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const PLAN={
1:["Chest day",[["Barbell bench press",4,8],["Incline dumbbell press",3,10],["Cable fly",3,12],["Push-ups",3,15],["Triceps dips",3,10]]],
2:["Back day",[["Deadlift",4,6],["Lat pulldown",4,10],["Seated cable row",3,10],["Dumbbell row",3,12],["Face pull",3,15]]],
3:["Leg day",[["Barbell squat",4,8],["Leg press",3,12],["Romanian deadlift",3,10],["Walking lunges",3,12],["Calf raise",4,15]]],
4:["Shoulder day",[["Overhead press",4,8],["Lateral raise",4,15],["Rear delt fly",3,15],["Dumbbell shrug",3,12],["Arnold press",3,10]]],
5:["Arms day",[["Barbell curl",4,10],["Close-grip bench press",4,10],["Hammer curl",3,12],["Rope pushdown",3,12],["Concentration curl",3,12]]],
6:["Core and cardio",[["Plank (seconds)",3,45],["Hanging knee raise",3,12],["Cable crunch",3,15],["Russian twist",3,20],["Treadmill intervals (min)",1,20]]],
0:["Rest day",[]]};
const MEALS={
veg:{loss:[["Breakfast","Moong dal chilla, 1 cup curd, green tea"],["Lunch","2 rotis, dal, large salad, sautéed paneer"],["Snacks","Roasted chana, fruit"],["Dinner","Vegetable soup, tofu or paneer bhurji, 1 roti"]],
gain:[["Breakfast","Oats with milk, banana, peanut butter, 2 paneer sandwiches"],["Lunch","Rice, rajma or chole, curd, vegetables"],["Snacks","Milkshake, mixed nuts, whey if you use it"],["Dinner","3 rotis, paneer curry, dal, salad"]],
maintain:[["Breakfast","Poha or upma, glass of milk"],["Lunch","2–3 rotis, dal, sabzi, curd"],["Snacks","Fruit, handful of nuts"],["Dinner","Rice or roti, paneer or soya, vegetables"]]},
non:{loss:[["Breakfast","3 egg-white omelette, 1 brown toast, green tea"],["Lunch","Grilled chicken, 2 rotis, big salad"],["Snacks","Boiled eggs, fruit"],["Dinner","Fish or chicken soup, steamed vegetables"]],
gain:[["Breakfast","4 eggs, oats with milk, banana"],["Lunch","Rice, chicken curry, dal, curd"],["Snacks","Peanut butter sandwich, milk, nuts"],["Dinner","3 rotis, egg curry or fish, vegetables"]],
maintain:[["Breakfast","2 eggs, toast, fruit"],["Lunch","Rice or roti, chicken, dal, salad"],["Snacks","Nuts, curd"],["Dinner","Roti, fish or eggs, sabzi"]]}};
const $=id=>document.getElementById(id);
let S={goal:"loss",pref:"veg",wt0:70,alarm:null,log:[]};
try{const r=localStorage.getItem("fittrack");if(r)S=Object.assign(S,JSON.parse(r))}catch(e){}
function save(){try{localStorage.setItem("fittrack",JSON.stringify(S))}catch(e){$("pmsg").textContent="Could not save: browser storage is full or blocked."}}
const today=new Date(),dow=today.getDay();
$("dayName").textContent=DAYS[dow];
$("dayDate").textContent=today.toLocaleDateString(undefined,{day:"numeric",month:"long",year:"numeric"});
$("goal").value=S.goal;$("pref").value=S.pref;$("wt0").value=S.wt0;

function renderPlan(){
 const [name,ex]=PLAN[dow],g=S.goal;
 $("wTitle").textContent=name;
 if(!ex.length){$("wSub").textContent="Recovery day. Walk for 30 minutes, stretch, and sleep well.";$("wBody").innerHTML='<tr><td colspan="4">No exercises today.</td></tr>';return}
 const rest=g==="gain"?"90–120 s":g==="loss"?"45–60 s":"60–90 s";
 $("wSub").textContent="Sets, reps and rest are adjusted for your goal.";
 $("wBody").innerHTML=ex.map(([n,s,r])=>{
  let reps=r;
  if(!/seconds|min/.test(n)){reps=g==="gain"?Math.max(6,r-2):g==="loss"?r+2:r}
  return `<tr><td>${n}</td><td>${s}</td><td>${reps}</td><td>${/min\)/.test(n)?"–":rest}</td></tr>`}).join("");
}
function renderDiet(){
 const w=+S.wt0||70,m=S.goal==="gain"?1.1:S.goal==="loss"?.9:1;
 const k=Math.round(w*31*m/50)*50,p=Math.round(w*(S.goal==="gain"?2:1.8));
 $("kcal").textContent=k+" kcal";$("prot").textContent=p+" g";$("water").textContent=(w*.035).toFixed(1)+" L";
 $("meals").innerHTML=MEALS[S.pref][S.goal].map(([a,b])=>`<div class="meal"><b>${a}</b><span>${b}</span></div>`).join("");
}
["goal","pref","wt0"].forEach(id=>$(id).addEventListener("change",()=>{S.goal=$("goal").value;S.pref=$("pref").value;S.wt0=+$("wt0").value;save();renderPlan();renderDiet()}));

document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>{
 document.querySelectorAll("nav button").forEach(x=>x.setAttribute("aria-selected",x===b));
 document.querySelectorAll("section").forEach(s=>s.classList.toggle("on",s.id===b.dataset.t));
 if(b.dataset.t==="progress")renderProgress();
});

/* Alarm */
let audio,beepT,lastFired="";
function astatus(){$("astat").textContent=S.alarm?`Alarm set for ${S.alarm.time}, ${S.alarm.days==="all"?"every day":"Monday to Saturday"}.`:"No alarm set."}
$("aset").onclick=()=>{S.alarm={time:$("atime").value,days:$("adays").value};save();astatus();
 try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();if("Notification" in window&&Notification.permission==="default")Notification.requestPermission()}catch(e){}};
$("aoff").onclick=()=>{S.alarm=null;save();astatus();stopRing()};
function ring(){$("ring").classList.add("on");
 try{new Notification("FitTrack AI",{body:"Time to hit the gym: "+PLAN[dow][0]})}catch(e){}
 const beep=()=>{try{const o=audio.createOscillator(),g=audio.createGain();o.connect(g);g.connect(audio.destination);o.frequency.value=880;g.gain.value=.2;o.start();o.stop(audio.currentTime+.3)}catch(e){}};
 beep();beepT=setInterval(beep,900)}
function stopRing(){$("ring").classList.remove("on");clearInterval(beepT)}
$("stop").onclick=stopRing;
setInterval(()=>{if(!S.alarm)return;const n=new Date(),hm=String(n.getHours()).padStart(2,"0")+":"+String(n.getMinutes()).padStart(2,"0"),key=n.toDateString()+hm;
 if(hm===S.alarm.time&&key!==lastFired&&(S.alarm.days==="all"||n.getDay()!==0)){lastFired=key;ring()}},5000);
if(S.alarm){$("atime").value=S.alarm.time;$("adays").value=S.alarm.days}

/* Progress */
function shrink(file){return new Promise((res,rej)=>{const r=new FileReader();r.onerror=rej;r.onload=()=>{const i=new Image();i.onerror=rej;i.onload=()=>{const sc=Math.min(1,480/i.width),c=document.createElement("canvas");c.width=i.width*sc;c.height=i.height*sc;c.getContext("2d").drawImage(i,0,0,c.width,c.height);res(c.toDataURL("image/jpeg",.65))};i.src=r.result};r.readAsDataURL(file)})}
$("psave").onclick=async()=>{
 const w=parseFloat($("pw").value);if(!w){$("pmsg").textContent="Enter your weight to save an entry.";return}
 let photo=null;const f=$("pphoto").files[0];
 if(f){try{photo=await shrink(f)}catch(e){$("pmsg").textContent="That photo could not be read. Try a JPG or PNG.";return}}
 const d=new Date().toISOString().slice(0,10);
 const e={d,w,waist:parseFloat($("pwaist").value)||null,chest:parseFloat($("pchest").value)||null,arm:parseFloat($("parm").value)||null,photo};
 S.log=S.log.filter(x=>x.d!==d);S.log.push(e);S.log.sort((a,b)=>a.d<b.d?-1:1);save();
 $("pmsg").textContent="Saved.";["pw","pwaist","pchest","parm","pphoto"].forEach(i=>$(i).value="");renderProgress()};
$("preset").onclick=()=>{if(confirm("Delete all logged weights and photos?")){S.log=[];save();renderProgress()}};
const dayN=e=>Math.round((new Date(e.d)-new Date(S.log[0].d))/864e5)+1;
function renderProgress(){
 const L=S.log;
 if(!L.length){$("pstats").innerHTML="";$("chart").innerHTML='<p class="note">No entries yet. Log your first weight above to start your graph.</p>';$("cmp").innerHTML="";$("strip").innerHTML='<p class="note">Add a photo with your entry to build a timeline.</p>';return}
 const a=L[0],b=L[L.length-1],ch=b.w-a.w;
 $("pstats").innerHTML=`<div><span>Entries</span><strong>${L.length}</strong></div><div><span>Start</span><strong>${a.w} kg</strong></div><div><span>Latest</span><strong>${b.w} kg</strong></div><div><span>Change</span><strong>${ch>0?"+":""}${ch.toFixed(1)} kg</strong></div>`;
 const W=640,H=220,P=34,ws=L.map(x=>x.w),mn=Math.min(...ws)-1,mx=Math.max(...ws)+1,n=Math.max(L.length-1,1);
 const X=i=>P+(W-2*P)*(L.length===1?.5:i/n),Y=v=>H-P-(H-2*P)*(v-mn)/(mx-mn);
 const pts=L.map((x,i)=>[X(i),Y(x.w)]);
 $("chart").innerHTML=`<svg viewBox="0 0 ${W} ${H}" width="100%" style="min-width:420px" role="img" aria-label="Weight graph">
 <line x1="${P}" y1="${H-P}" x2="${W-P}" y2="${H-P}" stroke="var(--line)"/><line x1="${P}" y1="${P}" x2="${P}" y2="${H-P}" stroke="var(--line)"/>
 <text x="4" y="${P+4}">${mx.toFixed(0)}</text><text x="4" y="${H-P}">${mn.toFixed(0)}</text>
 <polyline fill="none" stroke="var(--teal)" stroke-width="3" points="${pts.map(p=>p.join(",")).join(" ")}"/>
 ${pts.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="var(--amber)"/><text x="${p[0]}" y="${H-12}" text-anchor="middle">${i===0||i===L.length-1?"Day "+dayN(L[i]):""}</text>`).join("")}</svg>`;
 const ph=L.filter(x=>x.photo),fp=ph[0],lp=ph[ph.length-1];
 $("cmp").innerHTML=ph.length<2?'<p class="note">Save photos on two different days to compare them side by side.</p>':
  [fp,lp].map(x=>`<figure><img src="${x.photo}" alt="Progress photo, Day ${dayN(x)}"><figcaption>Day ${dayN(x)} · ${x.w} kg</figcaption></figure>`).join("");
 $("strip").innerHTML=ph.length?ph.map(x=>`<figure><img src="${x.photo}" alt="Day ${dayN(x)}">Day ${dayN(x)}</figure>`).join(""):'<p class="note">Add a photo with your entry to build a timeline.</p>';
}

/* AI coach (rule-based) */
function analyze(){
 const L=S.log,out=[],g=S.goal;
 if(L.length<3){return [["Not enough data yet","Log at least 3 entries over a week or more. The coach compares your weight trend with your goal."]]}
 const a=L[0],b=L[L.length-1],days=Math.max(1,(new Date(b.d)-new Date(a.d))/864e5),rate=(b.w-a.w)/days*7;
 out.push(["Your trend",`${rate>0?"+":""}${rate.toFixed(2)} kg per week over ${Math.round(days)} days.`]);
 const wa=a.waist,wb=b.waist;
 if(g==="loss"){
  if(rate>-0.1)out.push(["Weight loss has stalled","Lower daily calories by about 150–200 kcal (cut sugary drinks and fried snacks first), add 15 minutes of walking or cardio after lifting, and keep protein high."]);
  else if(rate<-1)out.push(["Losing too fast","Over 1 kg per week risks muscle loss. Add about 200 kcal and keep protein at the target on the Diet tab."]);
  else out.push(["On track","This is a healthy loss rate. Keep your current workout and diet."]);
  if(wa&&wb&&wb<wa&&rate>-0.1)out.push(["Good sign","Your waist is shrinking even though weight is flat. You may be gaining muscle while losing fat."]);
 }else if(g==="gain"){
  if(rate<.1)out.push(["Not gaining","Add about 250 kcal a day (an extra shake or sandwich), and increase weights slightly on your main lifts each week."]);
  else if(rate>.7)out.push(["Gaining too fast","More than 0.7 kg a week is likely adding extra fat. Trim about 150 kcal a day."]);
  else out.push(["On track","Steady gain. Keep adding load on main lifts."]);
  if(b.arm&&a.arm&&b.arm<=a.arm)out.push(["Arms not growing","Add 2 extra sets of curls and pushdowns on arms day, and sleep 7–8 hours."]);
 }else{
  if(Math.abs(rate)>.3)out.push(["Weight is drifting",`You are ${rate>0?"gaining":"losing"} weight on a maintenance goal. Adjust daily calories by about ${rate>0?"-":"+"}150 kcal.`]);
  else out.push(["On track","Weight is stable. Try raising workout weights to keep progressing."]);
 }
 if(days>=21)out.push(["Plateau check","After 3–4 weeks on one plan, change something: swap two exercises, add a set, or change rep ranges."]);
 return out}
$("arun").onclick=()=>{$("advice").innerHTML=analyze().map(([t,x])=>`<div class="tip"><h3>${t}</h3><p style="margin:.3rem 0 0">${x}</p></div>`).join("")};

renderPlan();renderDiet();astatus();renderProgress();$("arun").click();
