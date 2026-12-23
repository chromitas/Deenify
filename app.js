const PRAYERS=["Fajr","Sunrise","Dhuhr","Asr","Maghrib","Isha"];
const KEYS=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const duas=[
 {a:"رَبِّ زِدْنِي عِلْمًا",l:"Rabbi zidni ‘ilma.",t:"My Lord, increase me in knowledge.",r:"Quran 20:114"},
 {a:"رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",l:"Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanatan wa qina ‘adhaban-nar.",t:"Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.",r:"Quran 2:201"},
 {a:"اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ",l:"Allahumma inni as’aluka al-‘afwa wal-‘afiyah.",t:"O Allah, I ask You for pardon and well-being.",r:"Sunan Abi Dawud 5074"},
 {a:"رَبِّ اغْفِرْ لِي وَلِوَالِدَيَّ",l:"Rabbighfir li wa liwalidayya.",t:"My Lord, forgive me and my parents.",r:"Quran 14:41"},
 {a:"اللَّهُمَّ اهْدِنِي وَسَدِّدْنِي",l:"Allahumma ihdini wa saddidni.",t:"O Allah, guide me and make me steadfast.",r:"Sahih Muslim 2725"}
];
const $=id=>document.getElementById(id), $$=s=>[...document.querySelectorAll(s)];
const get=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}},set=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
// Verified Altrincham Mosque timetable for 23 December 2026. These are a dated
// starting set only; future dates must be checked against the mosque publication.
const MOSQUE_TIMETABLE_DATE="2026-12-23";
const MOSQUE_TIMETABLE_2026_12_23={fajr:"06:45",jamaat_fajr:"07:15",sunrise:"08:24",dhuhr:"12:09",jamaat_dhuhr:"13:15",asr:"13:39",jamaat_asr:"13:44",maghrib:"15:54",jamaat_maghrib:"15:54",isha:"17:09",jamaat_isha:"20:00"};
let userName=get("deenify-name",""),times=get("deenify-times",null),prayed=get("deenify-prayed",{}),count=get("deenify-count",0),duaIndex=Math.floor(Date.now()/86400000)%duas.length,qiblaBearing=null,heading=null,smoothedHeading=null,orientationListening=false;
if(!times || !Object.keys(times).length){times={...MOSQUE_TIMETABLE_2026_12_23};set("deenify-times",times);set("deenify-times-date",MOSQUE_TIMETABLE_DATE)}
function todayKey(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`}
function toast(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2300)}
function renderGreeting(){const name=(userName||"").trim();$("homeTitle").textContent=name?`Assalamu Alaikum, ${name}`:"Assalamu Alaikum"}
function fmtDate(){return new Intl.DateTimeFormat("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(new Date())}
function renderDates(){const now=new Date();const dateOptions={timeZone:"Europe/London"};$("gregorianDate").textContent=new Intl.DateTimeFormat("en-GB",{...dateOptions,weekday:"short",day:"numeric",month:"short",year:"numeric"}).format(now);try{$("islamicDate").textContent=new Intl.DateTimeFormat("en-GB-u-ca-islamic-umalqura",{...dateOptions,day:"numeric",month:"long",year:"numeric"}).format(now)}catch{$("islamicDate").textContent=new Intl.DateTimeFormat("en-GB-u-ca-islamic",{...dateOptions,day:"numeric",month:"long",year:"numeric"}).format(now)}}
function parseTime(s){if(!s||!/^([01]\d|2[0-3]):[0-5]\d$/.test(s))return null;const[h,m]=s.split(":").map(Number),d=new Date();d.setHours(h,m,0,0);return d}
function renderPrayerList(){$("prayerDate").textContent=fmtDate();const root=$("prayerList");root.innerHTML="";const today=prayed[todayKey()]||{};PRAYERS.forEach((name,i)=>{const row=document.createElement("div");row.className="prayer-row"+(today[name]?" done":"");const jamaat=name==="Sunrise"?"—":(times["jamaat_"+KEYS[i]]||"--:--");row.innerHTML=`<span class="prayer-name">${name}</span><span class="prayer-time">${times[KEYS[i]]||"--:--"}</span><div class="prayer-jamaat">${jamaat}</div>${name==="Sunrise"?"<span></span>":`<button class="prayer-check ${today[name]?"is-checked":""}" data-prayer="${name}" type="button" aria-label="${today[name]?"Unmark":"Mark"} ${name} as prayed" aria-pressed="${!!today[name]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg></button>`}`;root.appendChild(row)});root.querySelectorAll("[data-prayer]").forEach(btn=>btn.addEventListener("click",()=>{const p=btn.dataset.prayer;prayed[todayKey()]??={};prayed[todayKey()][p]=!prayed[todayKey()][p];set("deenify-prayed",prayed);renderPrayerList();renderProgress();toast(prayed[todayKey()][p]?p+" marked as prayed":"Prayer mark removed")}));renderNextPrayer()}
function prayerCountForDay(key){return ["Fajr","Dhuhr","Asr","Maghrib","Isha"].filter(p=>prayed[key]?.[p]).length}
function renderPrayerHeatmap(){
 const root=$("prayerHeatmap");if(!root)return;root.innerHTML="";
 const end=new Date();end.setHours(12,0,0,0);const start=new Date(end);start.setDate(start.getDate()-83);
 // Align the first column to Monday so weekday rows remain consistent.
 start.setDate(start.getDate()-((start.getDay()+6)%7));
 const total=prayerCountForDay(todayKey());$("heatmapTotal").textContent=`${total} / 5 today`;
 for(let week=0;week<12;week++){
  const col=document.createElement("div");col.className="heatmap-week";
  for(let day=0;day<7;day++){
   const date=new Date(start);date.setDate(start.getDate()+week*7+day);
   const key=`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
   const count=date<=end?prayerCountForDay(key):0;
   const cell=document.createElement("span");cell.className=`heatmap-cell level-${count}`;
   cell.setAttribute("role","img");cell.setAttribute("aria-label",`${new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short",year:"numeric"}).format(date)}: ${count} of 5 prayers marked`);
   cell.title=cell.getAttribute("aria-label");if(date>end)cell.classList.add("future");col.appendChild(cell);
  }
  root.appendChild(col);
 }
}
function renderProgress(){const done=prayerCountForDay(todayKey());$("progressText").textContent=`${done} / 5`;$ ("dailyProgress").style.width=(done/5*100)+"%";renderPrayerHeatmap()}
function renderNextPrayer(){
 const now=new Date(),prayerNames=["Fajr","Dhuhr","Asr","Maghrib","Isha"],prayerKeys=["fajr","dhuhr","asr","maghrib","isha"];
 const todayAt=(key,offset=0)=>{const d=new Date(now);d.setDate(d.getDate()+offset);const raw=times[key];if(!raw||!/^([01]\d|2[0-3]):[0-5]\d$/.test(raw))return null;const[h,m]=raw.split(":").map(Number);d.setHours(h,m,0,0);return d};
 let nextIndex=-1,nextTime=null;
 for(let i=0;i<prayerKeys.length;i++){const d=todayAt(prayerKeys[i]);if(d&&d>now){nextIndex=i;nextTime=d;break}}
 if(nextIndex===-1){nextIndex=0;nextTime=todayAt("fajr",1)}
 if(!nextTime){$("nextPrayer").textContent="Set your timetable";$("nextHint").textContent="Add your local mosque times in Settings.";$("nextTime").textContent="--:--";$("countdown").textContent="Prayer times are not configured yet.";$("nextProgress").style.width="0%";return}
 const previousIndex=(nextIndex+prayerKeys.length-1)%prayerKeys.length;
 const previousOffset=nextIndex===0&&nextTime.getDate()!==now.getDate()?0:(nextIndex===0?-1:0);
 let previousTime=todayAt(prayerKeys[previousIndex],previousOffset);
 if(previousTime&&previousTime>=nextTime){previousTime.setDate(previousTime.getDate()-1)}
 if(!previousTime){previousTime=new Date(now);previousTime.setHours(0,0,0,0)}
 const total=Math.max(1,nextTime-previousTime),elapsed=Math.max(0,Math.min(total,now-previousTime));
 $("nextProgress").style.width=(elapsed/total*100).toFixed(2)+"%";
 $("nextPrayer").textContent=prayerNames[nextIndex];$("nextHint").textContent="Your next prayer";$("nextTime").textContent=nextTime.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
 const ms=nextTime-now,hrs=Math.floor(ms/3600000),mins=Math.floor(ms%3600000/60000),secs=Math.floor(ms%60000/1000);
 $("countdown").textContent=`${String(hrs).padStart(2,"0")}h ${String(mins).padStart(2,"0")}m ${String(secs).padStart(2,"0")}s remaining`;
}
function showDua(){const d=duas[duaIndex%duas.length];$("duaArabic").textContent=d.a;$("duaTransliteration").textContent=d.l;$("duaTranslation").textContent=d.t;$("duaReference").textContent=d.r}
function open(id){$(id).classList.remove("hidden")}function closeAll(){$$(".overlay").forEach(x=>x.classList.add("hidden"))}
function initTimeFields(){const root=$("timeFields");root.innerHTML="";PRAYERS.forEach((p,i)=>{const group=document.createElement("div");group.className="time-group";const title=document.createElement("strong");title.textContent=p;group.appendChild(title);const startLabel=document.createElement("label");startLabel.textContent="Begins";const start=document.createElement("input");start.type="time";start.id="time-"+KEYS[i];start.value=times[KEYS[i]]||"";startLabel.appendChild(start);group.appendChild(startLabel);if(p!=="Sunrise"){const jamaatLabel=document.createElement("label");jamaatLabel.textContent="Jama'ah";const jamaat=document.createElement("input");jamaat.type="time";jamaat.id="time-jamaat_"+KEYS[i];jamaat.value=times["jamaat_"+KEYS[i]]||"";jamaatLabel.appendChild(jamaat);group.appendChild(jamaatLabel)}root.appendChild(group)})}
function saveTimes(){const next={};KEYS.forEach(k=>{const v=$("time-"+k).value;if(v)next[k]=v;const j=$("time-jamaat_"+k);if(j&&j.value)next["jamaat_"+k]=j.value});if(!next.fajr||!next.dhuhr||!next.asr||!next.maghrib||!next.isha){toast("Please enter all five Salah beginning times.");return}times=next;set("deenify-times",times);renderPrayerList();renderNextPrayer();toast("Prayer timetable saved on this device.");closeAll()}
function setView(v){$$(".page").forEach(p=>p.classList.toggle("active",p.id===`page-${v}`));$$(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===v));window.scrollTo({top:0,behavior:"smooth"})}
function updateCounter(){$("counter").textContent=count;set("deenify-count",count)}
function bearingToKaaba(lat,lon){const kLat=21.4225*Math.PI/180,kLon=39.8262*Math.PI/180,phi=lat*Math.PI/180,lam=lon*Math.PI/180,y=Math.sin(kLon-lam),x=Math.cos(phi)*Math.tan(kLat)-Math.sin(phi)*Math.cos(kLon-lam);return(Math.atan2(y,x)*180/Math.PI+360)%360}
async function findQibla(){
 if(!navigator.geolocation){$("qiblaStatus").textContent="Location is not supported by this browser.";return}
 // iOS requires motion permission to be requested directly from a user tap.
 if(typeof DeviceOrientationEvent!=="undefined"&&typeof DeviceOrientationEvent.requestPermission==="function"){
  try{const permission=await DeviceOrientationEvent.requestPermission();if(permission!=="granted"){$("qiblaStatus").textContent="Motion access was not allowed. Enable Motion & Orientation Access in Safari settings and try again.";return}}
  catch{$("qiblaStatus").textContent="Motion access could not be requested. Check your browser permissions.";return}
 }
 if(!orientationListening){window.addEventListener("deviceorientation",onOrientation,true);window.addEventListener("deviceorientationabsolute",onOrientation,true);orientationListening=true}
 $("qiblaStatus").textContent="Getting your location and compass direction…";
 $("qiblaGuidance").textContent="";
 navigator.geolocation.getCurrentPosition(pos=>{qiblaBearing=bearingToKaaba(pos.coords.latitude,pos.coords.longitude);$("qiblaDegrees").textContent=`${Math.round(qiblaBearing)}° from true north`;$("qiblaStatus").textContent="GPS location found. Hold your iPhone flat for the compass.";updateCompass()},()=>{$("qiblaStatus").textContent="Location permission was unavailable. Allow location access in your browser settings and try again."},{enableHighAccuracy:true,timeout:15000,maximumAge:60000})
}
let compassFrame=null,lastCompassFrame=0,lastGuidanceUpdate=0;
function onOrientation(e){
 let h=null;
 if(typeof e.webkitCompassHeading==="number")h=e.webkitCompassHeading;
 else if(e.absolute&&typeof e.alpha==="number")h=(360-e.alpha+(screen.orientation?.angle||0))%360;
 if(h==null||!Number.isFinite(h))return;
 heading=(h+360)%360;
 if(smoothedHeading==null)smoothedHeading=heading;
 if(compassFrame==null){lastCompassFrame=0;compassFrame=requestAnimationFrame(animateCompass)}
}
function animateCompass(timestamp){
 if(heading!=null){
  if(!lastCompassFrame)lastCompassFrame=timestamp;
  const dt=Math.min(50,timestamp-lastCompassFrame);lastCompassFrame=timestamp;
  // Stronger, time-based circular filtering damps sensor jitter while retaining responsive turns.
  const delta=((heading-smoothedHeading+540)%360)-180;
  const blend=1-Math.exp(-dt/260);
  smoothedHeading=(smoothedHeading+delta*blend+360)%360;
  updateCompass();
  if(Math.abs(delta)>0.025){compassFrame=requestAnimationFrame(animateCompass);return;}
 }
 compassFrame=null;lastCompassFrame=0;
}
function updateCompass(){
 if(qiblaBearing==null)return;
 const dialRotation=smoothedHeading==null?0:-smoothedHeading;
 $("compass").style.transform=`rotate(${dialRotation}deg)`;
 $("needle").style.transform=`rotate(${qiblaBearing}deg)`;const kaabaMarker=$("qiblaKaabaMarker");if(kaabaMarker)kaabaMarker.style.transform=`rotate(${qiblaBearing}deg)`;
 const guidance=$("qiblaGuidance");
 if(!guidance)return;
 if(smoothedHeading==null){guidance.textContent="Waiting for compass signal…";return;}
 const difference=((qiblaBearing-smoothedHeading+540)%360)-180;
 if(Math.abs(difference)<=7){guidance.textContent="You are facing Makkah";guidance.classList.add("is-correct");}
 else if(difference>0){guidance.textContent="Turn right";guidance.classList.remove("is-correct");}
 else{guidance.textContent="Turn left";guidance.classList.remove("is-correct");}
}


function init(){ renderGreeting();renderDates();initTimeFields();renderPrayerList();renderProgress();showDua();updateCounter();$("settingsOpen").onclick=()=>{initTimeFields();$("userNameInput").value=userName;open("settingsModal")};$("saveName").onclick=()=>{userName=$("userNameInput").value.trim();set("deenify-name",userName);renderGreeting();toast(userName?"Name saved":"Name cleared")};$("settingsClose").onclick=closeAll;$("saveTimes").onclick=saveTimes;$("clearTimes").onclick=()=>{times={};set("deenify-times",times);initTimeFields();renderPrayerList();toast("Timetable cleared.")};$("openSettingsFromSalah").onclick=()=>{initTimeFields();open("settingsModal")};$("nextDua").onclick=()=>{duaIndex++;showDua()};$("copyDua").onclick=async()=>{const d=duas[duaIndex%duas.length];try{await navigator.clipboard.writeText(`${d.a}\n${d.l}\n${d.t}\n${d.r}`);toast("Dua copied")}catch{toast("Copy is not available here")}};$("countButton").onclick=()=>{count++;updateCounter()};$("resetCounter").onclick=()=>{count=0;updateCounter()};$("minusCounter").onclick=()=>{count=Math.max(0,count-1);updateCounter()};$("findQibla").onclick=findQibla;$("installHelp").onclick=()=>open("installModal");$$("[data-view]").forEach(b=>b.addEventListener("click",()=>setView(b.dataset.view)));$$(".close-view").forEach(b=>b.onclick=closeAll);$$(".overlay").forEach(o=>o.addEventListener("click",e=>{if(e.target===o)closeAll()}));if("serviceWorker"in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});setInterval(renderNextPrayer,1000);const loader=$("loadingScreen");window.addEventListener("load",()=>setTimeout(()=>loader.classList.add("is-hidden"),2300));setTimeout(()=>loader.classList.add("is-hidden"),3500)}
init();
