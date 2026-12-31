const $=s=>document.querySelector(s),KEY='sternentaucher1';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const BASE={v:1,name:'',pet:'Numi',look:{shape:'ball',color:'#18b5c4',pat:'dots',ears:'feel',eyes:'two',hat:'none',extra:'none'},own:[],gems:0,done:{},skill:{},days:[],room:{wall:0,things:[]},best:0,snd:true,open:false};
const WALLS=[['#ffb199','#c96f55'],['#8fdcd9','#3f8f96'],['#c9b2f5','#7d5cc0'],['#ffe08a','#c99a35']];
const int=(x,m=1e6)=>Math.min(m,Math.max(0,Math.floor(+x)||0));
// Spielstand prüfen: nur bekannte Werte übernehmen (auch bei eingefügtem Code)
function clean(d){const s=structuredClone(BASE);if(!d||typeof d!='object')return s;
 s.name=String(d.name||'').slice(0,14);s.pet=String(d.pet||'Numi').slice(0,14);
 for(const k in LOOK)if(LOOK[k].some(o=>o[0]===d.look?.[k]))s.look[k]=d.look[k];
 const ids=[...Object.keys(LOOK).flatMap(k=>LOOK[k].filter(o=>o[2]).map(o=>k+o[0])),...Object.keys(THINGS)];
 s.own=ids.filter(i=>Array.isArray(d.own)&&d.own.includes(i));s.gems=int(d.gems);s.best=int(d.best);
 for(const l of ALL)if(d.done?.[l.id])s.done[l.id]=Math.max(1,int(d.done[l.id],3));
 for(const k in SK)if(d.skill?.[k])s.skill[k]={r:int(d.skill[k].r),w:int(d.skill[k].w)};
 if(Array.isArray(d.days))s.days=d.days.filter(x=>/^\d{4}-\d\d-\d\d$/.test(x)).slice(-400);
 s.room.wall=int(d.room?.wall,3);
 if(Array.isArray(d.room?.things))s.room.things=d.room.things.filter(t=>t&&(t.id=='me'||s.own.includes(t.id))).map(t=>({id:t.id,x:int(t.x,97),y:int(t.y,97)}));
 s.snd=d.snd!==false;s.open=!!d.open;return s}
let S;try{S=clean(JSON.parse(localStorage.getItem(KEY)))}catch{S=clean()}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const me=(m,l=S.look)=>numi(l,m);
const today=()=>{const d=new Date;return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};

// Töne und Vorlesen
let ac;function tone(list,type='triangle'){if(!S.snd)return;try{ac??=new AudioContext;ac.resume();list.forEach(([f,t,d=.14])=>{const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+t;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(.16,s+.02);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g).connect(ac.destination);o.start(s);o.stop(s+d+.02)})}catch{}}
const snd={ok:()=>tone([[523,0],[659,.09],[784,.18,.25]]),no:()=>tone([[300,0,.18],[240,.14,.25]],'sine'),tap:()=>tone([[620,0,.07]],'sine'),win:()=>tone([[523,0],[659,.12],[784,.24],[1047,.36,.5],[784,.5],[1047,.62,.6]])};
function speak(t){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/(\d+):(\d\d)/g,'$1 Uhr $2').replace(/−/g,' minus ').replace(/·/g,' mal ').replace(/ : /g,' geteilt durch ').replace(/ \? /g,' wie viel ').replace(/\bct\b/g,'Cent').replace(/</g,' kleiner als ').replace(/>/g,' größer als '));u.lang='de-DE';u.rate=.88;const v=speechSynthesis.getVoices().find(v=>v.lang.startsWith('de'));if(v)u.voice=v;speechSynthesis.speak(u)}catch{}}

const I={
 map:S_('32 32','<path d="M16 2Q27 12 21 25H11Q5 12 16 2Z" fill="#e5402f"/><circle cx="16" cy="13" r="4" fill="#fff"/><path d="M12 26h8l-4 5Z" fill="#ffb02e"/>'),
 train:S_('32 32','<circle cx="12" cy="19" r="10" fill="#18a0b0"/><circle cx="24" cy="9" r="6" fill="#5fcbd6"/><circle cx="8" cy="15" r="3" fill="#fff"/><circle cx="22" cy="7" r="2" fill="#fff"/>'),
 room:S_('32 32','<path d="M3 16 16 4 29 16V28H3Z" fill="#8a5ae0"/><path d="M12 28V19Q16 14 20 19V28Z" fill="#ffcb30"/>'),
 snd:S_('24 24','<path d="M3 9v6h4l6 5V4L7 9Z" fill="currentColor"/><path d="M16 8q3 4 0 8M19 5q5 7 0 14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'),
 mute:S_('24 24','<path d="M3 9v6h4l6 5V4L7 9Z" fill="currentColor"/><path d="M16 9l6 6M22 9l-6 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'),
 x:S_('24 24','<path d="M5 5 19 19M19 5 5 19" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>'),
 lock:S_('24 24','<path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="3"/><rect x="4" y="11" width="16" height="11" rx="3" fill="currentColor"/>'),
 chest:S_('40 36','<path d="M3 17Q3 4 14 4H26Q37 4 37 17Z" fill="#a5562a"/><path d="M3 17H37V33H3Z" fill="#8a4420"/><path d="M3 15H37V19H3ZM8 4.500H12V33H8ZM28 4.500H32V33H28Z" fill="#ffd95c"/><rect x="16" y="13" width="8" height="10" rx="2" fill="#fff3a8"/>'),
 star:f=>S_('24 24',star(12,12.5,10,f)),
 gear:S_('24 24','<circle cx="8" cy="7" r="4" fill="currentColor"/><circle cx="17" cy="9" r="3" fill="currentColor"/><path d="M1 21Q1 12 8 12T15 21ZM16 21q0-5-2-7 9-3 9 7Z" fill="currentColor"/>')
};
const pearl='<i class="pearl"></i>';
const stars=(n,e='#ffffff90')=>[1,2,3].map(i=>I.star(i<=n?'#fff7c2':e)).join('');

let tab='map',cat='shape',trial=null;
function chrome(){
 $('#top').innerHTML=`<h1>${esc(S.name?`Hallo, ${S.name}!`:'Sternentaucher')}</h1><div class="gems" aria-label="${S.gems} Perlen">${pearl}<span>${S.gems}</span></div><button class="ic" id="bs" aria-label="Ton ${S.snd?'ausschalten':'einschalten'}">${S.snd?I.snd:I.mute}</button><button class="ic" id="bp" aria-label="Für Eltern">${I.gear}</button>`;
 $('#bs').onclick=()=>{S.snd=!S.snd;save();chrome();snd.tap()};$('#bp').onclick=parents;
 $('#tabs').innerHTML=[['map','Reise',I.map],['train','Training',I.train],['pet',S.pet,me()],['room','Höhle',I.room]].map(([k,n,i])=>`<button data-t="${k}" ${tab==k?'aria-current="page"':''}>${i}${esc(n)}</button>`).join('');
 for(const b of $('#tabs').children)b.onclick=()=>{tab=b.dataset.t;trial=null;snd.tap();render()}}
function render(){chrome();({map:vMap,train:vTrain,pet:vPet,room:vRoom})[tab]()}

// Reisekarte: ganz unten Tiefsee, ganz oben Weltall
const XS=[50,70,64,34,27,50],H=1010;
const isOpen=(w,i)=>S.open||!!S.done[W[w].l[i].id]||(i?!!S.done[W[w].l[i-1].id]:!w||W[w-1].l.filter(l=>S.done[l.id]).length>=4);
const DECO=[
 [['whale',2,130],['kelp',-3,740],['kelp',91,650],['fish',80,190],['jelly',84,400],['fish',6,520],['coral',74,850],['coral',-4,890]],
 [['palm',80,90],['palm',-6,190],['crab',5,640],['castle',76,610],['shell',84,850],['shell',8,480],['crab',78,410]],
 [['monkey',83,60],['parrot',4,250],['bush',-8,800],['bush',84,770],['bush',88,460],['bush',-12,480],['monkey',6,0]],
 [['rainbow',74,130],['balloon',5,120],['cloud',-7,430],['cloud',83,420],['bird',80,600],['cloud',74,790],['cloud',-4,800],['bird',9,640]],
 [['moon',3,90],['planet',78,130],['rocket',84,400],['ufo',2,430],['stars',70,640],['stars',4,650],['stars',36,10],['stars',86,820]]
];
const EDGE=['','M0 30Q60 0 120 30T240 30 360 30 480 30 600 30 720 30 840 30 960 30 1080 30 1200 30V70H0Z','M0 40Q200 0 420 34T820 30 1200 26V70H0Z','M0 50Q30 10 70 34 100 0 150 26 200 4 230 38 280 10 330 30 380 0 420 34 470 12 520 36 570 6 620 28 680 6 720 38 770 10 820 28 870 2 920 34 980 10 1020 32 1080 6 1120 34 1170 14 1200 40V70H0Z','M0 40Q50 0 110 30 160 4 220 34 290 0 350 32 410 8 460 34 530 2 600 34 660 8 720 34 790 0 850 32 910 8 970 36 1040 4 1100 34 1160 12 1200 36V70H0Z'];
const TOPC=['','#1fb0bb','#ffc766','#9fe08a','#ffb9a3'];
function vMap(){
 const cur=ALL.find(l=>!S.done[l.id]&&isOpen(l.w,W[l.w].l.indexOf(l)));
 $('#view').innerHTML=W.map((w,wi)=>{
  const P=w.l.map((_,i)=>[XS[i],H-235-i*138]);let d=`M50 ${H}`,px=50,py=H;
  for(const[x,y]of[...P,[50,0]]){d+=`C${px} ${(py+y)/2} ${x} ${(py+y)/2} ${x} ${y}`;px=x;py=y}
  return`<section class="world" style="background:${w.bg}">${wi?`<svg class="edge" viewBox="0 0 1200 70" preserveAspectRatio="none" aria-hidden="true"><path d="${EDGE[wi]}" fill="${TOPC[wi]}"/></svg>`:''}${DECO[wi].map(([k,x,y],i)=>`<div class="deco ${'fish jelly whale balloon bird ufo rocket cloud'.includes(k)?'sway':''}" style="left:${x}%;top:${y}px;animation-delay:-${i*1.3}s">${ART[k]}</div>`).join('')}
  <div class="col"><svg viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="13" stroke-dasharray="2 25" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg><div class="sign"><h2>${w.n}</h2><p>${w.t}</p></div>
  ${w.l.map((l,i)=>{const s=S.done[l.id],o=isOpen(wi,i),now=l===cur;return`<div class="node ${s?'done':o?'now':'lock'}" style="left:${P[i][0]}%;top:${P[i][1]-38}px">${s?`<div class="st">${stars(s,'#8a6a1e80')}</div>`:''}<button data-l="${l.id}" aria-label="${l.n}, ${s?s+' Sterne':o?'offen':'noch zu'}" ${now?'id="cur"':''}>${l.i=='T'?`<span style="width:42px">${I.chest}</span>`:o?l.i:`<span style="width:27px">${I.lock}</span>`}</button><small>${l.n}</small>${now?`<div class="me" style="${P[i][0]>50?'left:-68px':'right:-68px'}">${me()}</div>`:''}</div>`}).join('')}</div></section>`}).reverse().join('');
 for(const b of document.querySelectorAll('[data-l]'))b.onclick=()=>{const l=ALL.find(x=>x.id==b.dataset.l);if(isOpen(l.w,W[l.w].l.indexOf(l)))start(l);else{snd.no();b.classList.add('shake');setTimeout(()=>b.classList.remove('shake'),400)}};
 const v=$('#view'),c=$('#cur')?.closest('.node');v.scrollTop=c?c.closest('.world').offsetTop+c.offsetTop-v.clientHeight*.52:0}

// Training
function vTrain(){
 $('#view').innerHTML=`<div class="page" style="background:#ffd35c"><div class="in"><h2>Training</h2><p class="lead">Such dir aus, was du üben magst. Für jede richtige Aufgabe gibt es eine Perle.</p><div class="trains"><button class="hunt" id="th"><i style="width:92px;height:92px;right:4%;top:14%">12</i><i style="width:64px;height:64px;right:27%;top:48%">7</i><i style="width:52px;height:52px;right:21%;top:8%">9</i>Blasenjagd<span>60 Sekunden: Triff die Blase mit dem richtigen Ergebnis!${S.best?` Dein Rekord: ${S.best}`:''}</span></button>${[['weak',`${esc(S.pet)}s Auswahl`,'Übt, was dir noch schwerfällt','#d43c2c'],['pm','Plus und Minus','Bis 100, bunt gemischt','#167f49'],['inv','Umkehraufgaben','Vorwärts und rückwärts','#7747cf'],['uhr','Uhr und Geld','Zeiger drehen, Münzen legen','#246bc4']].map(t=>`<button data-k="${t[0]}" style="background:${t[3]}">${t[1]}<span>${t[2]}</span></button>`).join('')}</div><h2 style="font-size:26px;margin-top:32px">Einmaleins-Reihen</h2><div class="rows">${[1,2,3,4,5,6,7,8,9,10].map(n=>`<button data-n="${n}" aria-label="${n}er-Reihe">${n}</button>`).join('')}</div></div></div>`;
 const free=(n,sk,g)=>start({id:null,n,sk,g,w:0});
 for(const b of document.querySelectorAll('[data-n]'))b.onclick=()=>{const s=[+b.dataset.n],m=F.mul(s),q=F.div(s);free(s+'er-Reihe','mal',[K.choice(m),K.pairs(m),K.pad(m),s[0]>1?G.row(s):K.pad(m),K.gap(m),K.choice(q),K.tf(m)])};
 $('#th').onclick=hunt;
 for(const b of document.querySelectorAll('[data-k]'))b.onclick=()=>{const k=b.dataset.k;
  if(k=='pm'){const f=S.done.c2?any(fE,fC,f20):f20;free('Plus und Minus',S.done.c2?'rechnen100':'plus20',[K.choice(f),K.pad(f),K.pairs(f),K.gap(f),K.tf(f),K.cmp(f),G.wall(S.done.c2?15:6)])}
  if(k=='inv'){const f=S.done.d4?any(f20,F.mul(s25),F.div(s25)):f20;free('Umkehraufgaben','umkehr',[K.inv(f),K.gap(f),K.think(f),K.op(f)])}
  if(k=='uhr')free('Uhr und Geld','uhr',[G.set([0,15,30,45]),G.pay(0),G.read([0,30]),G.count(1),G.change].map((g,i)=>Object.assign(()=>g(),{sk:i%2?'geld':i==4?'geld':'uhr'})));
  if(k=='weak'){const d=ALL.filter(l=>S.done[l.id]&&l.sk!='mix'),src=d.length?d:[ALL[0]];const bad=l=>{const s=S.skill[l.sk]||{r:0,w:0};return(s.w+1)/(s.r+s.w+2)};
   const top=[...src].sort((a,b)=>bad(b)-bad(a)).slice(0,4);free(S.pet+'s Auswahl','mix',shuf(top.flatMap(l=>shuf(l.g).slice(0,3).map(g=>Object.assign(()=>g(),{sk:l.sk})))))}}}

// Wesen gestalten
function vPet(){
 const look={...S.look,...(trial?{[trial.k]:trial.o[0]}:{})};
 $('#view').innerHTML=`<div class="page" style="background:#ff9f8a"><div class="in edit"><div class="big">${me(trial?'yay':'happy',look)}<h2>${esc(S.pet)}</h2>${trial?`<button class="go" id="buy" ${S.gems<trial.o[2]?'disabled':''}>${S.gems<trial.o[2]?`Noch ${trial.o[2]-S.gems} Perlen sammeln`:`Für ${trial.o[2]} Perlen holen`}</button>`:''}</div><div><div class="cats">${Object.entries(CATS).map(([k,n])=>`<button data-c="${k}" aria-pressed="${k==cat}">${n}</button>`).join('')}</div><div class="opts">${LOOK[cat].map((o,i)=>`<button data-o="${i}" aria-pressed="${look[cat]==o[0]}">${me('happy',{...S.look,[cat]:o[0]})}${o[1]}${o[2]&&!S.own.includes(cat+o[0])?`<br><span class="price">${pearl}${o[2]}</span>`:''}</button>`).join('')}</div></div></div></div>`;
 for(const b of document.querySelectorAll('[data-c]'))b.onclick=()=>{cat=b.dataset.c;trial=null;snd.tap();vPet()};
 for(const b of document.querySelectorAll('[data-o]'))b.onclick=()=>{const o=LOOK[cat][b.dataset.o];snd.tap();if(o[2]&&!S.own.includes(cat+o[0]))trial={k:cat,o};else{trial=null;S.look[cat]=o[0];save();chrome()}const y=$('#view').scrollTop;vPet();$('#view').scrollTop=trial&&innerWidth<=700?0:y};
 if($('#buy'))$('#buy').onclick=()=>{const{k,o}=trial;if(S.gems<o[2])return;S.gems-=o[2];S.own.push(k+o[0]);S.look[k]=o[0];trial=null;save();snd.win();confetti(40);chrome();vPet()}}

// Höhle einrichten
const SPOT={plant:[12,66],ball:[72,86],rug:[50,88],pic:[27,32],lamp:[54,18],sofa:[30,68],shelf:[88,62],tank:[70,62],trophy:[90,32],rocket:[10,40]};
const spot=k=>({id:k,x:SPOT[k][0],y:SPOT[k][1]});
function vRoom(){
 if(!S.room.things.some(t=>t.id=='me'))S.room.things.push({id:'me',x:50,y:66});
 const[a,b]=WALLS[S.room.wall];
 $('#view').innerHTML=`<div class="page" style="background:#c8ecf0"><div class="in"><h2>${esc(S.pet)}s Höhle</h2><p class="lead">Schieb alles dahin, wo es dir gefällt.</p><div class="room">${`<svg viewBox="0 0 160 100" preserveAspectRatio="none"><path d="M0 0H160V100H0Z" fill="${a}"/><path d="M0 0H160V26Q148 14 134 20 118 6 98 14 78 4 58 14 36 6 22 20 10 14 0 30Z" fill="${b}"/><path d="M0 68Q80 60 160 68V100H0Z" fill="${b}"/><path d="M0 84Q80 74 160 84V100H0Z" fill="#0000001f"/><circle cx="128" cy="40" r="13" fill="#fff"/><circle cx="128" cy="40" r="11" fill="#12779a"/><path d="M118 44Q128 38 138 44 134 51 128 51T118 44Z" fill="#ffd98a"/></svg>`}${S.room.things.map((t,i)=>`<button class="thing" data-i="${i}" aria-label="${t.id=='me'?esc(S.pet):THINGS[t.id][0]} verschieben, auch mit den Pfeiltasten" style="left:${t.x}%;top:${t.y}%">${t.id=='me'?me():THINGS[t.id][2]}</button>`).join('')}</div><div class="sws">${WALLS.map((w,i)=>`<button data-w="${i}" style="background:${w[0]}" aria-label="Wandfarbe ${i+1}" aria-pressed="${i==S.room.wall}"></button>`).join('')}</div><h2 style="font-size:26px;margin:26px 0 14px">Neue Sachen</h2><div class="opts">${Object.entries(THINGS).map(([k,t])=>{const o=S.own.includes(k),p=S.room.things.some(x=>x.id==k);return`<button data-b="${k}" aria-pressed="${p}" ${!o&&S.gems<t[1]?'style="opacity:.6"':''}>${t[2]}${t[0]}<br>${o?(p?'Wegräumen':'Hinstellen'):`<span class="price">${pearl}${t[1]}</span>`}</button>`}).join('')}</div></div></div>`;
 const room=$('.room'),keep=()=>{const y=$('#view').scrollTop;save();chrome();vRoom();$('#view').scrollTop=y};
 for(const e of document.querySelectorAll('.thing')){const t=S.room.things[e.dataset.i],put=(x,y)=>{t.x=Math.min(94,Math.max(6,x));t.y=Math.min(90,Math.max(10,y));e.style.left=t.x+'%';e.style.top=t.y+'%'};
  e.onpointerdown=v=>{e.setPointerCapture(v.pointerId);const b=room.getBoundingClientRect(),ox=v.clientX-b.left-t.x/100*b.width,oy=v.clientY-b.top-t.y/100*b.height;e.style.zIndex=5;e.onpointermove=m=>put((m.clientX-b.left-ox)/b.width*100,(m.clientY-b.top-oy)/b.height*100)};
  e.onpointerup=e.onpointercancel=()=>{if(!e.onpointermove)return;e.onpointermove=null;S.room.things=S.room.things.filter(x=>x!==t).concat(t);keep()};
  e.onkeydown=v=>{const d={ArrowLeft:[-3,0],ArrowRight:[3,0],ArrowUp:[0,-3],ArrowDown:[0,3]}[v.key];if(d){v.preventDefault();put(t.x+d[0],t.y+d[1]);save()}}}
 for(const b of document.querySelectorAll('[data-w]'))b.onclick=()=>{S.room.wall=+b.dataset.w;snd.tap();keep()};
 for(const b of document.querySelectorAll('[data-b]'))b.onclick=()=>{const k=b.dataset.b,t=THINGS[k];
  if(!S.own.includes(k)){if(S.gems<t[1]){snd.no();b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');return}S.gems-=t[1];S.own.push(k);S.room.things.push(spot(k));snd.win()}
  else if(S.room.things.some(x=>x.id==k))S.room.things=S.room.things.filter(x=>x.id!=k);else S.room.things.push(spot(k));
  keep()}}

function confetti(n=90){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;for(let i=0;i<n;i++){const e=document.createElement('i');e.className='conf';e.style.cssText=`left:${r(0,100)}vw;background:${pick(['#e5402f','#ffcb30','#18b5c4','#8a5ae0','#5fcb7a','#fff'])};--x:${r(-120,120)}px;animation-delay:${r(0,900)}ms`;document.body.append(e);setTimeout(()=>e.remove(),4000)}}

// Ziehen oder Antippen
function drag(el,{tap,drop}){
 el.onpointerdown=e=>{if(e.button)return;const sx=e.clientX,sy=e.clientY;let mv=false;el.setPointerCapture(e.pointerId);
  el.onpointermove=m=>{const x=m.clientX-sx,y=m.clientY-sy;if(!mv&&Math.hypot(x,y)<7)return;mv=true;el.classList.add('fly');el.style.transform=`translate(${x}px,${y}px) scale(1.1)`};
  el.onpointerup=el.onpointercancel=u=>{el.onpointermove=el.onpointerup=el.onpointercancel=null;el.classList.remove('fly');el.style.transform='';if(u.type=='pointercancel')return;
   if(mv){el.style.pointerEvents='none';const z=document.elementFromPoint(u.clientX,u.clientY);el.style.pointerEvents='';drop(z)}else tap();snd.tap()}};
 el.onclick=e=>{if(e.detail===0&&e.isTrusted)tap()}}

// Darstellung je Aufgabenart. Jede liefert check() und optional show() für die Lösung.
const big=t=>t.big?`<div class="eq ${t.big.length>13?'long':''}">${esc(t.big).split('?').join('<span class="q" id="q">?</span>')}</div>`:'';
const pic=t=>t.pic?`<div class="pic">${t.pic}</div>`:'';
const R={
 choice(t,st,rdy){let v=null;st.innerHTML=pic(t)+big(t)+`<div class="ch">${t.opts.map((o,i)=>`<button data-i="${i}">${esc(o)}</button>`).join('')}</div>`;const bs=[...st.querySelectorAll('.ch button')];
  for(const b of bs)b.onclick=()=>{v=t.opts[b.dataset.i];bs.forEach(x=>x.classList.toggle('on',x===b));snd.tap();rdy(true)};
  return{check:()=>v===t.ans,again(){const b=st.querySelector('.on');b.classList.remove('on');b.classList.add('bad');b.disabled=true;v=null;rdy(false)},show(){bs.forEach((b,i)=>b.classList.toggle('on',t.opts[i]===t.ans))}}},
 pad(t,st,rdy){let v='';st.innerHTML=pic(t)+`<div>${big(t)}${t.unit?`<p style="text-align:center">${t.unit}</p>`:''}</div><div class="pad">${[1,2,3,4,5,6,7,8,9,0].map(n=>`<button data-n="${n}">${n}</button>`).join('')}<button class="del">Löschen</button></div>`;
  if(!$('#q'))st.querySelector('.eq').insertAdjacentHTML('beforeend','<span>= <span class="q" id="q">?</span></span>');
  const up=()=>{$('#q').textContent=v||'?';rdy(!!v)},put=n=>{if(v.length<3){v=v=='0'?String(n):v+n;snd.tap();up()}},del=()=>{v=v.slice(0,-1);up()};
  for(const b of st.querySelectorAll('[data-n]'))b.onclick=()=>put(b.dataset.n);st.querySelector('.del').onclick=del;
  return{key(k){if(/^\d$/.test(k))put(k);else if(k=='Backspace')del()},check:()=>+v===t.ans,again(){v='';up()},show(){$('#q').textContent=t.ans}}},
 tiles(t,st,rdy){
  const wall=t.cls=='wall';let n=0;const sl=t.rows.flat().filter(x=>x&&x.s!==undefined);
  st.innerHTML=(t.top?`<div class="eq long">${t.top}</div>`:'')+`<div class="${wall?'wall':''}" style="display:grid;gap:${wall?7:14}px">${t.rows.map(w=>`<div class="eq ${t.cls=='wall'?'':t.cls||''}">${w.map(x=>x?.s!==undefined?`<span class="slot" data-s="${n++}"></span>`:`<span class="${wall?'br':''}">${esc(x)}</span>`).join('')}</div>`).join('')}</div><div class="tray">${t.tiles.map((x,i)=>`<button class="tile" data-i="${i}">${esc(x)}</button>`).join('')}</div>`;
  const slots=[...st.querySelectorAll('.slot')],tray=st.querySelector('.tray'),ts=[...st.querySelectorAll('.tile')],up=()=>rdy(slots.every(s=>s.firstChild));
  const put=(e,s)=>{const from=e.parentNode,old=s.firstChild;if(old===e)return;if(old)(from.classList.contains('slot')?from:tray).append(old);s.append(e)};
  for(const e of ts)drag(e,{tap(){if(e.parentNode!==tray)tray.append(e);else{const s=slots.find(s=>!s.firstChild);if(s)put(e,s)}up()},drop(z){const s=z?.closest('.slot');if(s)put(e,s);else tray.append(e);up()}});
  return{check(){const v=slots.map(s=>t.tiles[s.firstChild.dataset.i]);return t.ok?!!t.ok(v):v.every((x,i)=>x===sl[i].s)},again(){slots.forEach((s,i)=>{if(s.firstChild&&(t.ok||t.tiles[s.firstChild.dataset.i]!==sl[i].s))tray.append(s.firstChild)});up()},
   show(){slots.forEach(s=>s.firstChild&&tray.append(s.firstChild));slots.forEach((s,i)=>{const e=[...tray.children].find(e=>t.tiles[e.dataset.i]===sl[i].s);if(e)s.append(e)})}}},
 pairs(t,st,rdy,auto){let sel=null,left=t.pairs.length,err=0;const col=[shuf(t.pairs.map((p,i)=>[p[0],i])),shuf(t.pairs.map((p,i)=>[p[1],i]))];
  st.innerHTML=`<div class="pr">${t.pairs.map((_,k)=>[0,1].map(c=>`<button data-c="${c}" data-p="${col[c][k][1]}">${col[c][k][0]}</button>`).join('')).join('')}</div>`;
  for(const b of st.querySelectorAll('.pr button'))b.onclick=()=>{snd.tap();if(!sel||sel.dataset.c==b.dataset.c){sel?.classList.remove('on');sel=sel===b?null:b;sel?.classList.add('on');return}
   const a=sel;sel=null;a.classList.remove('on');if(a.dataset.p==b.dataset.p){for(const x of[a,b]){x.classList.add('ok');x.disabled=true}if(!--left)auto(err<2)}else{err++;snd.no();for(const x of[a,b]){x.classList.add('shake');setTimeout(()=>x.classList.remove('shake'),400)}}};
  return{auto:true}},
 multi(t,st,rdy){st.innerHTML=big(t)+`<div class="mu">${t.items.map((x,i)=>`<button aria-pressed="false" data-i="${i}">${x[0]}</button>`).join('')}</div>`;const bs=[...st.querySelectorAll('.mu button')],on=b=>b.classList.contains('on');
  for(const b of bs)b.onclick=()=>{b.setAttribute('aria-pressed',b.classList.toggle('on'));snd.tap();rdy(bs.some(on))};
  const set=(b,v)=>{b.classList.toggle('on',v);b.setAttribute('aria-pressed',v)};
  return{check:()=>bs.every((b,i)=>on(b)==t.items[i][1]),again(){bs.forEach((b,i)=>{if(on(b)&&!t.items[i][1])set(b,false)});rdy(bs.some(on))},show(){bs.forEach((b,i)=>set(b,t.items[i][1]))}}},
 line(t,st,rdy){const c=(t.max-t.min)/t.step,P=n=>(n-t.min)/(t.max-t.min)*100,mid=t.min+Math.round(c/2)*t.step,lab=t.max-t.min>50?[0,50,100]:[t.min,t.min+10,t.max];
  st.innerHTML=big(t)+`<div class="line"><div>${me()}</div><input type="range" id="ln" aria-label="Zahlenstrahl" min="${t.min}" max="${t.max}" step="${t.step}" value="${mid}"><div class="ticks">${Array.from({length:c+1},(_,i)=>{const n=t.min+i*t.step;return`<i style="left:${P(n)}%;${n%10?'':'height:20px;width:5px'}"></i>`}).join('')}${lab.map(n=>`<b style="left:${P(n)}%">${n}</b>`).join('')}</div></div>`;
  const e=$('#ln'),f=st.querySelector('.numi'),up=()=>{const p=P(+e.value)/100;f.style.left=`calc(22px + (100% - 44px)*${p})`};up();e.oninput=()=>{up();rdy(true)};const w=st.querySelector('.line'),mv=m=>{const b=e.getBoundingClientRect(),q=Math.min(1,Math.max(0,(m.clientX-b.left-22)/(b.width-44)));e.value=t.min+Math.round(q*c)*t.step;up();rdy(true)};w.onpointerdown=m=>{w.setPointerCapture(m.pointerId);mv(m);w.onpointermove=mv};w.onpointerup=w.onpointercancel=()=>w.onpointermove=null;
  return{check:()=>+e.value===t.ans,again(){},show(){e.value=t.ans;up()}}},
 clock(t,st,rdy){let x=((t.h*60+t.m)+pick([150,210,-210,330]))%720;x=Math.round(((x+720)%720)/t.step)*t.step%720;
  st.innerHTML=big(t)+`<div id="ck"></div><div class="btns"><button data-d="60">Stunde weiter</button><button data-d="${t.step}">${t.step} Minuten weiter</button></div>`;
  const k=$('#ck'),dr=()=>{k.innerHTML=clock(x)},add=d=>{x=((x+d)%720+720)%720;dr();rdy(true)};dr();k.style.touchAction='none';
  const ang=e=>{const b=k.firstChild.getBoundingClientRect();return(Math.atan2(e.clientX-b.left-b.width/2,-(e.clientY-b.top-b.height/2))*180/Math.PI+360)%360},df=(a,b)=>Math.abs((a-b+540)%360-180);
  k.onpointerdown=e=>{k.setPointerCapture(e.pointerId);const a=ang(e),mi=df(a,x%60*6)<=df(a,x/2);k.onpointermove=m=>{const a=ang(m);if(mi){const n=Math.round(a/6/t.step)*t.step%60;let d=n-x%60;if(d>30)d-=60;if(d<-30)d+=60;if(d)add(d)}else{const h=(Math.round(a/30-x%60/60)+12)%12;if(h!=Math.floor(x/60))add(h*60+x%60-x)}}};
  k.onpointerup=k.onpointercancel=()=>k.onpointermove=null;
  for(const b of st.querySelectorAll('[data-d]'))b.onclick=()=>{snd.tap();add(+b.dataset.d)};
  const g=(t.h*60+t.m)%720;return{check:()=>x===g,again(){},show(){x=g;dr()}}},
 coins(t,st,rdy){st.innerHTML=big(t)+`<div class="zone purse"></div><div class="tray">${t.coins.map(v=>coin(v,t.eu)).join('')}</div>`;const z=st.querySelector('.purse'),tr=st.querySelector('.tray'),cs=[...st.querySelectorAll('.coin')],up=()=>rdy(!!z.children.length);
  for(const c of cs)drag(c,{tap(){(c.parentNode===z?tr:z).append(c);up()},drop(e){(e?.closest('.purse')?z:tr).append(c);up()}});
  return{check:()=>[...z.children].reduce((s,c)=>s+ +c.dataset.v,0)===t.ans,again(){},show(){tr.append(...z.children);let x=t.ans;for(const c of [...tr.children].sort((a,b)=>b.dataset.v-a.dataset.v))if(+c.dataset.v<=x){x-=c.dataset.v;z.append(c)}}}},
 share(t,st,rdy){st.innerHTML=`<div class="tray">${Array.from({length:t.n},(_,i)=>`<button class="cookie" aria-label="Keks">${S_('44 44','<circle cx="22" cy="22" r="20" fill="#d99a55"/><circle cx="22" cy="20" r="17" fill="#eab676"/><g fill="#6b3d1e"><circle cx="15" cy="15" r="3"/><circle cx="27" cy="13" r="3"/><circle cx="29" cy="25" r="3"/><circle cx="17" cy="27" r="3"/></g>')}</button>`).join('')}</div><div class="plates">${'<div class="zone plate"></div>'.repeat(t.k)}</div>`;
  const tr=st.querySelector('.tray'),ps=[...st.querySelectorAll('.plate')],cs=[...st.querySelectorAll('.cookie')],up=()=>rdy(!tr.children.length);let i=0;
  for(const c of cs)drag(c,{tap(){if(c.parentNode===tr)ps[i++%t.k].append(c);else tr.append(c);up()},drop(e){(e?.closest('.plate')||tr).append(c);up()}});
  return{check:()=>ps.every(p=>p.children.length*t.k===t.n),again(){},show(){cs.forEach((c,i)=>ps[i%t.k].append(c))}}}
};

// Ablauf einer Runde
let C=null;
const YES=['Super!','Stark!','Genau!','Richtig!','Klasse!','Volltreffer!'],
 tryGen=(gs,last,seen)=>{for(let i=0;i<20;i++){const g=gs[i%gs.length],t=g();if((t.type!==last||i>gs.length)&&!seen.has(t.q+t.big+t.sol)){t.g=g;seen.add(t.q+t.big+t.sol);return t}}const g=gs[0],t=g();t.g=g;return t};
function start(l,at=0,err=0){
 const n=8-at,seen=new Set,q=[];let bag=[];
 while(q.length<n){if(!bag.length)bag=shuf(l.g);const t=tryGen(bag,q.at(-1)?.type,seen);bag=bag.filter(g=>g!==t.g);q.push(t)}
 C={l,q,i:0,at,err,extra:0,right:0,fin:false};
 const o=$('#play');o.hidden=false;o.className='over';o.style.background=l.id?W[l.w].tint:'#fff0c4';$('#app').inert=true;
 o.innerHTML=`<div class="bar"><button class="ic" id="quit" aria-label="Runde beenden">${I.x}</button><div class="prog" role="progressbar" aria-label="Fortschritt"><i></i></div></div><div class="mid"><div class="box"><div class="ask"><div id="who"></div><div class="say"><p id="qt"></p><button class="ic" id="sp" aria-label="Vorlesen">${I.snd}</button></div></div><div id="stage"></div></div></div><div class="foot" id="foot"></div>`;
 $('#quit').onclick=quit;$('#sp').onclick=()=>speak(C.t.q+' '+(C.t.type=='pad'&&C.t.big=='?'?'':C.t.top||C.t.big||''));task()}
function quit(){$('#ask').showModal()}
function leave(){document.querySelectorAll('.conf').forEach(e=>e.remove());try{speechSynthesis.cancel()}catch{}C=null;$('#play').hidden=true;$('#play').innerHTML='';$('#app').inert=false;render()}
function task(){
 const t=C.t=C.q[C.i];C.tries=0;$('#stage').inert=false;$('.mid').scrollTop=0;$('#qt').textContent=t.q;$('#who').innerHTML=me();
 $('.prog i').style.width=`${(C.at+C.i)/(C.at+C.q.length)*100}%`;
 C.R=R[t.type](t,$('#stage'),v=>{const b=$('#chk');if(b)b.disabled=!v},ok=>{if(ok)good();else{note(false);C.err++;sheet('ok','Geschafft!','Beim nächsten Mal klappt es mit weniger Versuchen.','Weiter',next)}});ask()}
function ask(){const f=$('#foot');f.className='foot';f.innerHTML=C.R.auto?'<div><p style="flex:1;text-align:center">Tippe links eine Aufgabe an und dann rechts das Ergebnis.</p></div>':'<div><button class="go" id="chk" disabled>Prüfen</button></div>';if($('#chk'))$('#chk').onclick=check}
function sheet(k,h,p,b,fn){const f=$('#foot');f.className='foot '+k;f.innerHTML=`<div><section role="status"><h3>${esc(h)}</h3><p>${esc(p)}</p></section><button class="go" id="chk">${b}</button></div>`;$('#chk').onclick=fn;$('#chk').focus({preventScroll:true});$('#stage').inert=true}
function note(ok){const k=C.t.g.sk||C.l.sk,s=S.skill[k]??={r:0,w:0};ok?s.r++:s.w++;save()}
function good(){if(!C.tries){note(true);C.right++}snd.ok();$('#who').innerHTML=me('yay');sheet('ok',pick(YES),C.t.sol,'Weiter',next)}
function check(){
 if(C.R.check())return good();
 snd.no();$('#who').innerHTML=me('think');if(!C.tries++){note(false);C.err++}
 if(C.tries<2&&!C.t.one)return sheet('no','Fast! Hier ist ein Tipp:',C.t.hint,'Nochmal',()=>{$('#stage').inert=false;$('#who').innerHTML=me();ask();$('#chk').disabled=['line','clock','coins','share'].includes(C.t.type)?false:true;C.R.again()});
 C.R.show();if(C.extra<3){C.extra++;const t=C.t.g();t.g=C.t.g;C.q.push(t)}
 sheet('no','So geht es:',C.t.sol,'Verstanden',next)}
function next(){if(++C.i<C.q.length)task();else finish()}
function finish(){
 const l=C.l,st=C.err<2?3:C.err<4?2:1,first=l.id&&!S.done[l.id],g=l.id?(first?10:4)+st*4+(l.i=='T'&&first?20:0):C.right;
 if(l.id)S.done[l.id]=Math.max(st,S.done[l.id]||0);S.gems+=g;const d=today(),nd=!S.days.includes(d);if(nd)S.days.push(d);save();snd.win();confetti();
 const w=W[l.w],wd=first&&w.l.every(x=>S.done[x.id]),all=first&&ALL.every(x=>S.done[x.id]);C.fin=true;
 end(all?'Du hast die Sterne erreicht!':wd?`${w.n} geschafft!`:st==3?`Wow, ${S.name||'super'}!`:'Geschafft!',st,g,nd&&S.days.length>1?`Heute ist schon dein ${S.days.length}. Tauchtag.`:`${C.right} von 8 gleich beim ersten Mal richtig.`.replace(/8/,8-C.at))}
function end(h,st,g,p){const o=$('#play');o.hidden=false;o.className='over win';o.style.background='';o.innerHTML=`<div>${st?`<div class="st">${[1,2,3].map(i=>I.star(i<=st?'#e5402f':'#d9a300')).join('')}</div>`:''}${me('yay')}<h2>${esc(h)}</h2><p>${esc(p)}</p><div class="gems">${pearl}<span>+ ${g} ${g==1?'Perle':'Perlen'}</span></div><button class="go" id="fin">Weiter</button></div>`;$('#fin').onclick=leave;$('#fin').focus()}

// Blasenjagd
function hunt(){
 const o=$('#play');o.hidden=false;o.className='over';o.id='play';$('#app').inert=true;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const f=S.done.d3?any(f20,F.mul([2,3,4,5,10]),F.div(s25)):S.done.a2?f20:F.add10;
 o.innerHTML=`<div id="hunt" style="position:absolute;inset:0;display:grid;grid-template-rows:auto auto minmax(0,1fr)"><div class="bar"><button class="ic" id="quit" aria-label="Beenden">${I.x}</button><div class="prog"><i style="width:100%;transition:none"></i></div><b class="num" id="sc" style="font-size:26px">0</b></div><div id="hq" aria-live="polite"></div><div id="sea"></div></div>`;
 let on=true,left=60,score=0,cur,bs=[],lt=performance.now(),lock=false;const sea=$('#sea');C={hunt:true,stop(){on=false}};
 $('#quit').onclick=()=>{on=false;leave()};
 function round(){lock=false;let n;do n=f();while(cur&&str(n)==str(cur));cur=n;$('#hq').textContent=str(cur)+' = ?';sea.innerHTML='';const w=sea.clientWidth,h=sea.clientHeight,vals=shuf([cur.c,...near(cur.c,4)]),m=vals.length;
  bs=vals.map((v,i)=>{const e=document.createElement('button');e.className='bub';e.textContent=v;sea.append(e);const z=e.offsetWidth,lane=(w-z-4)/(m-1);const b={e,x:w<480?(i%3)*(w-92)/2:i*lane,y:w<480?h*.45+(i>2)*130+r(0,30):h*.55+r(0,Math.max(20,h*.3)),s:r(26,46),p:r(0,6)};
   const hit=()=>{if(lock||!on)return;if(v===cur.c){lock=true;score++;$('#sc').textContent=score;e.classList.add('pop');snd.ok();setTimeout(()=>on&&round(),350)}else{e.classList.add('oops');e.disabled=true;left-=2;snd.no()}};e.onpointerdown=hit;e.onclick=k=>{if(k.detail===0)hit()};return b})}
 round();
 (function step(t){if(!on)return;const d=Math.min(.05,Math.max(0,(t-lt)/1000));lt=t;left-=d;$('.prog i').style.width=Math.max(0,left/60*100)+'%';const h=sea.clientHeight;
  for(const b of bs){if(!calm){b.y-=b.s*d;if(b.y<-120)b.y=h}b.e.style.transform=`translate(${b.x+(calm?0:Math.sin(t/700+b.p)*5)}px,${calm?Math.min(b.y,h-120):b.y}px)`}
  if(left<=0){on=false;const rec=score>S.best;S.best=Math.max(S.best,score);S.gems+=score;const dd=today();if(!S.days.includes(dd))S.days.push(dd);save();snd.win();confetti();end(rec?'Neuer Rekord!':'Zeit ist um!',0,score,`Du hast ${score} ${score==1?'Blase':'Blasen'} getroffen.`);return}
  requestAnimationFrame(step)})(lt)}

// Für Eltern
function parents(){const a=r(12,19),b=r(6,9),d=$('#par');
 d.innerHTML=`<h2>Für Eltern</h2><p>Kurz beweisen: Wie viel ist ${a} · ${b}?</p><form id="pg" style="display:flex;gap:10px;margin-top:14px"><input class="t" id="pa" inputmode="numeric" autocomplete="off" aria-label="Ergebnis"><button class="go">Öffnen</button></form><div style="margin-top:20px"><button class="go alt" id="px">Zurück</button></div>`;d.showModal();$('#px').onclick=()=>d.close();
 $('#pg').onsubmit=e=>{e.preventDefault();if(+$('#pa').value===a*b)panel();else $('#pa').value=''}}
function panel(msg=''){const d=$('#par'),sk=Object.entries(S.skill).filter(([,v])=>v.r+v.w);
 const code=btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(S))));
 d.innerHTML=`<h2>Für Eltern</h2><p>${Object.keys(S.done).length} von ${ALL.length} Stationen geschafft, an ${S.days.length} ${S.days.length==1?'Tag':'Tagen'} geübt.</p><h3>Beim ersten Versuch richtig</h3>${sk.length?sk.map(([k,v])=>{const p=Math.round(v.r/(v.r+v.w)*100);return`<div class="sk"><span>${SK[k]}</span><div><i style="width:${p}%"></i></div><span>${p} % von ${v.r+v.w}</span></div>`}).join(''):'<p>Noch keine Aufgaben gerechnet.</p>'}
 <h3>Einstellungen</h3><label class="chk"><input type="checkbox" id="po" ${S.open?'checked':''}> Alle Stationen freischalten</label><div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:8px"><label>Name<input class="t" id="pn" maxlength="14" value="${esc(S.name)}"></label><label>Name des Wesens<input class="t" id="pp" maxlength="14" value="${esc(S.pet)}"></label></div>
 <h3>Spielstand mitnehmen</h3><p>Der Spielstand liegt nur in diesem Browser. Mit dem Code zieht er auf ein anderes Gerät um: hier kopieren, dort einfügen und laden.</p><textarea id="pc" rows="3" aria-label="Spielstand-Code" spellcheck="false" style="font-size:14px;margin-top:8px">${code}</textarea><p role="status" id="pm" style="min-height:1.5em">${msg}</p><div class="btns" style="justify-content:flex-start"><button id="cc" style="background:#d9eef0">Kopieren</button><button id="cl" style="background:#d9eef0">Code laden</button></div><div style="margin-top:24px"><button class="go" id="px">Fertig</button></div>`;
 $('#po').onchange=e=>{S.open=e.target.checked;save()};$('#pn').oninput=e=>{S.name=e.target.value.trim();save()};$('#pp').oninput=e=>{S.pet=e.target.value.trim()||'Numi';save()};
 $('#cc').onclick=async()=>{const c=$('#pc');try{await navigator.clipboard.writeText(c.value);$('#pm').textContent='Kopiert.'}catch{c.select();$('#pm').textContent='Der Code ist markiert. Bitte mit Strg+C kopieren.'}};
 $('#cl').onclick=()=>{try{const o=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob($('#pc').value.trim()),c=>c.charCodeAt(0))));if(o?.v!==1)throw 0;S=clean(o);save();panel('Spielstand geladen.')}catch{$('#pm').textContent='Dieser Code passt nicht. Bitte vollständig einfügen.'}};
 $('#px').onclick=()=>d.close()}
$('#par').addEventListener('close',render);

// Erster Start
const IPAD=/iPad|iPhone/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1),APP=navigator.standalone||matchMedia('(display-mode:standalone)').matches;
function hello(){const h=$('#hello');h.hidden=false;$('#app').inert=true;let nm='',pt='';
 h.innerHTML=`<div><div id="hp"></div><h2>Sternentaucher</h2><form id="hf"><label>Wie heißt du?<input class="t" id="hn" maxlength="14" autocomplete="off"></label><label>Wie heißt dein Wesen?<input class="t" id="hw" maxlength="14" autocomplete="off" placeholder="Numi"></label><div class="sws" role="group" aria-label="Farbe">${LOOK.color.map(c=>`<button type="button" data-h="${c[0]}" style="background:${c[0]}" aria-label="${c[1]}" aria-pressed="${c[0]==S.look.color}"></button>`).join('')}</div><button class="go">Abtauchen!</button></form>${IPAD&&!APP?`<p class="tip"><b>Für Große:</b> Erst in Safari auf Teilen und dann auf „Zum Home-Bildschirm“ tippen. Dann die App dort öffnen und loslegen. Der Spielstand im Browser und in der App sind getrennt.</p>`:''}</div>`;
 const dr=()=>$('#hp').innerHTML=me('yay');dr();
 for(const b of h.querySelectorAll('[data-h]'))b.onclick=()=>{S.look.color=b.dataset.h;h.querySelectorAll('[data-h]').forEach(x=>x.setAttribute('aria-pressed',x===b));snd.tap();dr()};
 $('#hf').onsubmit=e=>{e.preventDefault();S.name=$('#hn').value.trim()||'Taucherkind';S.pet=$('#hw').value.trim()||'Numi';save();snd.win();h.hidden=true;$('#app').inert=false;render()}}

$('#ask').addEventListener('close',()=>{if($('#ask').returnValue=='ja')leave();$('#ask').returnValue=''});
addEventListener('keydown',e=>{if(!C||C.hunt||C.fin||document.querySelector('dialog[open]')||!C.R)return;if(e.key=='Enter'){const b=$('#chk');if(b&&!b.disabled&&!e.target.closest?.('button')){e.preventDefault();b.click()}}else if(!$('#stage').inert)C.R.key?.(e.key)});
render();if(!S.name)hello();
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
