const $=s=>document.querySelector(s),KEY='sternentaucher1';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const BASE={v:2,name:'',pet:'Numi',look:{shape:'ball',color:'#18b5c4',pat:'dots',ears:'feel',eyes:'two',hat:'none',extra:'none'},own:[],gems:0,done:{},skill:{},days:[],room:{wall:0,things:[]},best:0,snd:true,open:false,intro:false,post:0,postDay:''};
const V1={a1:'a1',a4:'a5',b2:'a2',c3:'a3',c4:'a4',d1:'b1',d2:'b4',d3:'d1',d4:'c1',d5:'d3',e1:'e1',e3:'e2',e5:'e4'};
const WALLS=[['#b06a78','#3c2148'],['#3f9c9a','#123a52'],['#8468c0','#2a1c58'],['#d09a58','#5a3140']];
const int=(x,m=1e6)=>Math.min(m,Math.max(0,Math.floor(+x)||0));
// Spielstand prüfen: nur bekannte Werte übernehmen (auch bei eingefügtem Code)
function clean(d){const s=structuredClone(BASE);if(!d||typeof d!='object')return s;
 s.name=String(d.name||'').slice(0,14);s.pet=String(d.pet||'Numi').slice(0,14);
 for(const k in LOOK)if(LOOK[k].some(o=>o[0]===d.look?.[k]))s.look[k]=d.look[k];
 const ids=[...Object.keys(LOOK).flatMap(k=>LOOK[k].filter(o=>o[2]).map(o=>k+o[0])),...Object.keys(THINGS)];
 s.own=ids.filter(i=>Array.isArray(d.own)&&d.own.includes(i));s.gems=int(d.gems);s.best=int(d.best);
 // Spielstände der ersten Fassung: Stationen auf den neuen Lehrplan umlegen
 const old=d.v===1&&d.done?Object.fromEntries(Object.entries(V1).filter(([k])=>d.done[k]).map(([k,n])=>[n,d.done[k]])):d.done;
 for(const l of ALL)if(old?.[l.id])s.done[l.id]=Math.max(1,int(old[l.id],3));
 for(const k in SK)if(d.skill?.[k])s.skill[k]={r:int(d.skill[k].r),w:int(d.skill[k].w)};
 if(Array.isArray(d.days))s.days=d.days.filter(x=>/^\d{4}-\d\d-\d\d$/.test(x)).slice(-400);
 s.room.wall=int(d.room?.wall,3);
 if(Array.isArray(d.room?.things))s.room.things=d.room.things.filter(t=>t&&(t.id=='me'||s.own.includes(t.id)||FR.some((_,i)=>t.id=='fr'+i&&s.done['abcdef'[i]+'6']))).map(t=>({id:t.id,x:int(t.x,97),y:int(t.y,97)}));
 s.intro=!!d.intro;s.post=int(d.post,POST.length);s.postDay=/^\d{4}-\d\d-\d\d$/.test(d.postDay)?d.postDay:'';s.snd=d.snd!==false;s.open=!!d.open;return s}
let S;try{S=clean(JSON.parse(localStorage.getItem(KEY)))}catch{S=clean()}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const freed=i=>!!S.done['abcdef'[i]+'6'],item=id=>id.startsWith('fr')?[FR[id[2]][0],0,FR[id[2]][2]]:THINGS[id];
const nDone=()=>Object.keys(S.done).length;
// Der Stern in der Brust leuchtet heller, je mehr Sternbilder gefunden sind
const me=(m,l=S.look)=>numi(l,m,.15+nDone()/ALL.length*.85);
const today=()=>{const d=new Date;return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};

// Bewegung
const SPRING='cubic-bezier(.3,1.55,.5,1)',anim=(e,k,d=400,ease=SPRING,o={})=>CALM||!e?null:e.animate(k,{duration:d,easing:ease,...o});
const pop=e=>anim(e,[{scale:.75},{scale:1.12,offset:.55},{scale:1}],340,'ease-out');
const shake=e=>anim(e,[0,-9,8,-6,4,0].map(x=>({translate:x+'px 0'})),380,'ease-out');
const fly=(e,f)=>{const a=e.getBoundingClientRect();f();const b=e.getBoundingClientRect();anim(e,[{translate:`${a.x-b.x}px ${a.y-b.y}px`},{translate:'0 0'}],340)};
const enter=(st)=>{let i=0;for(const e of st.querySelectorAll('.eq,.pic,.turn,.ch button,.tile,.pad button,.pr button,.mu button,.coin,.cookie,.plate,.purse,.line,.clock,.shell,.fieldw,.hop,.btns button,.info p,.wall .br'))anim(e,[{opacity:0,translate:'0 34px',scale:.86},{opacity:1,translate:'0 0',scale:1}],460,SPRING,{delay:60+Math.min(i++,16)*32,fill:'backwards'})};
const mitte=e=>{const b=e.getBoundingClientRect();return[b.x+b.width/2,b.y+b.height/2]};
// kleine Lichtfunken im Vordergrund
const spark=(e,n=12,c=['#ffcf5c','#fff6d8','#7fdccb'])=>{if(CALM||!e)return;const[x,y]=mitte(e);for(let i=0;i<n;i++){const p=document.createElement('i');p.className='sp';p.style.cssText=`left:${x}px;top:${y}px;background:${c[i%c.length]}`;document.body.append(p);const a=Math.random()*6.3,q=50+Math.random()*90;p.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(${Math.cos(a)*q}px,${Math.sin(a)*q}px) scale(0)`,opacity:0}],{duration:500+Math.random()*400,easing:'cubic-bezier(.1,.8,.4,1)'}).onfinish=()=>p.remove()}};
// Das Wesen reagiert
const act=(box,k)=>{const e=box?.querySelector?.('.rg-all');if(!e)return;const o='100px 206px';e.style.transformOrigin=o;
 anim(e,{jump:[{transform:'scale(1.12,.84)'},{transform:'translateY(-46px) scale(.92,1.1)',offset:.4},{transform:'scale(1.1,.88)',offset:.75},{transform:'none'}],
  spin:[{transform:'scale(1.12,.84)'},{transform:'translateY(-52px) rotate(180deg)',offset:.4},{transform:'translateY(-10px) rotate(360deg)',offset:.75},{transform:'scale(1.08,.9) rotate(360deg)',offset:.88},{transform:'rotate(360deg)'}],
  no:[0,-9,8,-6,4,0].map(a=>({transform:`rotate(${a}deg)`})),poke:[{transform:'scale(1.16,.8)'},{transform:'scale(.93,1.1)',offset:.45},{transform:'scale(1.04,.97)',offset:.75},{transform:'none'}]}[k],k=='spin'?820:k=='jump'?620:480,'ease-out')};
let eyeT=0;const eyes=e=>{if(CALM||performance.now()-eyeT<45)return;eyeT=performance.now();for(const s of document.querySelectorAll('.live .numi')){const b=s.getBoundingClientRect(),x=e.clientX-b.x-b.width/2,y=e.clientY-b.y-b.height*.45,q=Math.hypot(x,y)||1,m=Math.min(6,q/28);for(const p of s.querySelectorAll('.rg-pu'))p.style.transform=`translate(${x/q*m}px,${y/q*m}px)`}};
addEventListener('pointermove',eyes);addEventListener('pointerdown',e=>{eyes(e);const l=e.target.closest?.('.live');if(l&&!e.target.closest('.room,.hop,.line')&&l.querySelector('.numi')){act(l,Math.random()<.25?'spin':'poke');snd.soft(r(3,9))}});

// Töne: jeder Stern klingt einen Ton höher
let ac;function tone(list,type='triangle',v=.15){if(!S.snd)return;try{ac??=new AudioContext;ac.resume();list.forEach(([f,t,d=.14])=>{const o=ac.createOscillator(),q=ac.createGain(),s=ac.currentTime+t;o.type=type;o.frequency.value=f;q.gain.setValueAtTime(.0001,s);q.gain.exponentialRampToValueAtTime(v,s+.012);q.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(q).connect(ac.destination);o.start(s);o.stop(s+d+.02)})}catch{}}
const PENT=[392,440,523,587,659,784,880,1047,1175,1319,1568,1760],hz=i=>PENT[Math.max(0,Math.min(11,i))];
const snd={ok:()=>{},note:i=>{tone([[hz(i),0,.7],[hz(i)*2,.03,.4]],'sine',.13);tone([[hz(i)*3,0,.12]],'sine',.03)},no:()=>tone([[196,0,.25],[175,.13,.3]],'sine',.12),tap:()=>tone([[520,0,.06]],'sine',.07),soft:i=>tone([[hz(i%12),0,.16]],'sine',.06),win:()=>[0,2,4,5,7,9].forEach((n,i)=>tone([[hz(n),i*.09,.9],[hz(n)*2,i*.09,.4]],'sine',.1)),melody:n=>tone(Array.from({length:n},(_,i)=>[hz(i),i*.13,.7]),'sine',.12)};
function speak(t){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/(\d+):(\d\d)/g,'$1 Uhr $2').replace(/−/g,' minus ').replace(/·/g,' mal ').replace(/ : /g,' geteilt durch ').replace(/ \? /g,' wie viel ').replace(/\bct\b/g,'Cent').replace(/</g,' kleiner als ').replace(/>/g,' größer als '));u.lang='de-DE';u.rate=.88;const v=speechSynthesis.getVoices().find(v=>v.lang.startsWith('de'));if(v)u.voice=v;speechSynthesis.speak(u)}catch{}}

// Sternbild zeichnen: n Sterne leuchten, Linien zwischen leuchtenden Sternen
const orbS=(x,y,on,i)=>`<g class="cs ${on?'on':''}" data-k="${i}" style="--i:${i}"><circle class="ha" cx="${x}" cy="${y}" r="9"/><path d="M${x} ${y-4.6}L${x+1.2} ${y-1.2} ${x+4.6} ${y} ${x+1.2} ${y+1.2} ${x} ${y+4.6} ${x-1.2} ${y+1.2} ${x-4.6} ${y} ${x-1.2} ${y-1.2}Z"/></g>`;
const sky=(id,n,cls='')=>{const b=SB[id];return`<svg class="con ${cls}" viewBox="-6 -4 112 108" aria-hidden="true">${b.e.map(([i,j],k)=>`<path class="ln ${i<n&&j<n?'on':''}" data-a="${i}" data-b="${j}" style="--i:${k}" pathLength="1" d="M${b.p[i]}L${b.p[j]}"/>`).join('')}${b.p.map(([x,y],i)=>orbS(x,y,i<n,i)).join('')}</svg>`};

const ico=p=>S_('32 32',`<g fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round">${p}</g>`);
const I={
 map:ico('<path d="M9 28Q3 21 14 17T21 6"/><circle cx="22" cy="5" r="2.500" fill="currentColor"/><circle cx="14" cy="17" r="2.500" fill="currentColor"/><circle cx="9" cy="28" r="2.500" fill="currentColor"/>'),
 train:ico('<circle cx="13" cy="19" r="9"/><circle cx="25" cy="8" r="4"/><path d="M8 17a5 5 0 0 1 4-4"/>'),
 pet:ico('<path d="M16 9c8 0 11 6 11 11 0 6-5 8-11 8S5 26 5 20c0-5 3-11 11-11ZM10 10 6 4M22 10l4-6"/><circle cx="12" cy="18" r="1.200" fill="currentColor"/><circle cx="20" cy="18" r="1.200" fill="currentColor"/>'),
 room:ico('<path d="M4 28V17Q5 5 16 5T28 17V28ZM12 28V21Q16 15 20 21V28"/>'),
 sky:ico('<path d="M16 4l3 8 9 1-7 6 2 9-7-5-7 5 2-9-7-6 9-1Z"/>'),
 snd:S_('24 24','<path d="M3 9v6h4l6 5V4L7 9Z" fill="currentColor"/><path d="M16 8q3 4 0 8M19 5q5 7 0 14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'),
 mute:S_('24 24','<path d="M3 9v6h4l6 5V4L7 9Z" fill="currentColor"/><path d="M16 9l6 6M22 9l-6 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'),
 x:S_('24 24','<path d="M6 6 18 18M18 6 6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'),
 gear:S_('24 24','<circle cx="8" cy="7" r="4" fill="currentColor"/><circle cx="17" cy="9" r="3" fill="currentColor"/><path d="M1 21Q1 12 8 12T15 21ZM16 21q0-5-2-7 9-3 9 7Z" fill="currentColor"/>')
};
const pearl='<i class="pearl"></i>',lights=n=>`<span class="lights" aria-hidden="true">${[1,2,3].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('')}</span>`;

let tab='map',cat='shape',trial=null,moved=null,shown=S.gems;
function chrome(){
 $('#top').innerHTML=`<h1>${esc(S.name||'Sternentaucher')}</h1><div class="gems" id="gm" aria-label="${S.gems} Perlen">${pearl}<span>${shown}</span></div><button class="ic" id="bs" aria-label="Ton ${S.snd?'ausschalten':'einschalten'}">${S.snd?I.snd:I.mute}</button><button class="ic" id="bp" aria-label="Für Eltern">${I.gear}</button>`;
 $('#bs').onclick=()=>{S.snd=!S.snd;save();chrome();snd.tap()};$('#bp').onclick=parents;
 if(shown!=S.gems){const a=shown,b=S.gems,t0=performance.now(),e=$('#gm span');shown=b;pop($('#gm'));if(CALM)e.textContent=b;else(function f(n){const p=Math.min(1,Math.max(0,(n-t0)/700));e.textContent=Math.round(a+(b-a)*p);if(p<1&&e.isConnected)requestAnimationFrame(f)})(t0)}
 $('#tabs').innerHTML=[['map','Reise'],['train','Training'],['pet',S.pet],['room','Höhle'],['sky','Himmel']].map(([k,n])=>`<button data-t="${k}" ${tab==k?'aria-current="page"':''}>${I[k]}<span>${esc(n)}</span></button>`).join('');
 for(const b of $('#tabs').children)b.onclick=()=>{const go=tab!=b.dataset.t;tab=b.dataset.t;trial=null;snd.tap();render();if(go){pop($('#tabs [aria-current] svg'));if(tab!='map')slide()}}}
const slide=()=>{let i=0;for(const e of $('#view').querySelectorAll('.big,.in>h2,.lead,.trains button,.rows button,.cats button,.opts button,.room,.atlas button'))anim(e,[{opacity:0,translate:'0 40px'},{opacity:1,translate:'0 0'}],480,'cubic-bezier(.2,.9,.3,1)',{delay:Math.min(i++,18)*24,fill:'backwards'})};
function render(){$('#bo')?.remove();chrome();$('#view').onscroll=null;if($('#view').className!='v-'+tab){$('#view').className='v-'+tab;$('#view').scrollTop=0}({map:vMap,train:vTrain,pet:vPet,room:vRoom,sky:vSky})[tab]();if(tab!='map')World.go({train:.55,pet:Math.max(.5,curAlt()),room:.5,sky:4.62}[tab],1.6)}

// Reisekarte: durchsichtige Ebene über der Welt, Scrollen bewegt die Kamera
const XS=[50,72,64,32,27,52];
const isOpen=(w,i)=>S.open||!!S.done[W[w].l[i].id]||(i?!!S.done[W[w].l[i-1].id]:!w||W[w-1].l.filter(l=>S.done[l.id]).length>=4);
const current=()=>ALL.find(l=>!S.done[l.id]&&isOpen(l.w,W[l.w].l.indexOf(l)));
const posOf=l=>{const i=W[l.w].l.indexOf(l),H=World.H;return[XS[i],(W.length-l.w)*H-H*(.24+i*.135)]};
const altOf=l=>W.length-posOf(l)[1]/World.H,curAlt=()=>altOf(current()||ALL.at(-1));
function vMap(){
 const cur=current()||ALL.at(-1),H=World.H,T=H*W.length,P=ALL.map(posOf);const cw=Math.min($('#view').clientWidth,720)/100,way=w=>{const o=(W.length-w-1)*H,pts=P.slice(w*6,w*6+6).map(([x,y])=>[x*cw,y-o]);let px=50*cw,py=H,d=`M${px} ${py}`;for(const[x,y]of[...pts,[50*cw,0]]){const m=(py-y)*.42;d+=`C${px} ${py-m} ${x} ${y+m} ${x} ${y}`;px=x;py=y}return`<svg style="top:${o}px;height:${H}px" aria-hidden="true"><path d="${d}" class="way"/><path d="${d}" class="flow"/></svg>`};
 $('#view').innerHTML=`<div class="map" style="height:${T}px"><div class="col">${W.map((_,i)=>way(i)).join('')}
 ${W.map((w,i)=>`<div class="sign" style="top:${(W.length-i)*H-H*.135}px"><h2>${w.n}</h2><p>${w.t}</p></div>`).join('')}
 ${ALL.map((l,k)=>{const i=k%6,s=S.done[l.id],o=isOpen(l.w,i),now=l===cur&&!s;return`<button class="node ${s?'done':o?'now':'lock'} ${i==5?'boss':''}" data-l="${l.id}" ${now?'id="cur"':''} style="left:${P[k][0]}%;top:${P[k][1]}px" aria-label="${l.n}, ${s?'geschafft':o?'offen':'noch zu'}"><span class="disc">${sky(l.id,s?8:0)}</span><small>${l.n}</small>${s?lights(s):''}</button>`}).join('')}${FR.map((f,i)=>`<div class="pal ${freed(i)?'':'sil'}" style="left:calc(${P[i*6+5][0]}% + 118px);top:${P[i*6+5][1]}px">${f[2]}</div>`).join('')}<div class="me live" id="mm">${me()}</div></div></div>`;
 if(S.postDay!=today()&&S.post<POST.length){$('#app').insertAdjacentHTML('beforeend',`<button class="bottle" id="bo">${BOTTLE}<span>Flaschenpost</span></button>`);$('#bo').onclick=()=>{snd.note(6);spark($('#bo'),18);mail()}}
 for(const b of document.querySelectorAll('[data-l]'))b.onclick=()=>{const l=ALL.find(x=>x.id==b.dataset.l);if(isOpen(l.w,W[l.w].l.indexOf(l))){snd.note(4);spark(b.firstChild,14);start(l,0,b)}else{snd.no();shake(b)}};
 const v=$('#view'),m=$('#mm'),off=x=>x>50?-1:1,put=(x,y,s)=>{m.style.left=`calc(${x}% + ${s*96}px)`;m.style.top=y+'px'},see=y=>y-v.clientHeight*.54;
 v.onscroll=()=>World.set(W.length-(v.scrollTop+v.clientHeight/2)/H);
 const[cx,cy]=posOf(cur),from=moved&&moved!==cur?posOf(moved):null;moved=null;
 if(from&&!CALM){let t0;const[ax,ay]=from;const f=n=>{if(!m.isConnected)return;t0??=n;const p=Math.min(1,(n-t0)/1700),e=p<.5?2*p*p:1-(-2*p+2)**2/2;put(ax+(cx-ax)*e,ay+(cy-ay)*e-Math.sin(e*Math.PI)*30,off(ax)+(off(cx)-off(ax))*e);m.style.rotate=Math.sin(e*Math.PI)*(cx>ax?16:-16)+'deg';v.scrollTop=see(ay+(cy-ay)*e);if(p<1)requestAnimationFrame(f);else{act(m,'jump');const c=$('#cur .disc');spark(c,16);pop(c);snd.note(7)}};put(ax,ay,off(ax));v.scrollTop=see(ay);setTimeout(()=>requestAnimationFrame(f),350)}
 else{put(cx,cy,off(cx));v.scrollTop=see(cy)}
 v.onscroll()}

// Flaschenpost: eine gemischte Runde am Tag, passend zum Stand
function mail(){const d=S.done,f=d.d3?any(mA,dA,fC):d.c3?any(mL,dL,fC):d.b4?any(mL,fC):d.a3?fC:f20;start({id:null,post:1,n:'Flaschenpost',sk:'mix',w:0,g:[K.choice(f),K.pad(f),K.pairs(f),K.gap(f),G.mirror,G.pattern,G.fieldN,G.riddle,...(d.a5?[G.machine,G.symbols]:[])]})}

// Himmel: alle gefundenen Sternbilder
function vSky(){
 $('#view').innerHTML=`<div class="page"><div class="in"><h2>Dein Sternenhimmel</h2><p class="lead">${nDone()?`${nDone()} von ${ALL.length} Sternbildern leuchten wieder. Tippe eins an.`:'Noch ist es dunkel. Mit jeder Station kehrt ein Sternbild zurück.'}</p><div class="atlas">${ALL.map(l=>`<button data-a="${l.id}" ${S.done[l.id]?'':'disabled'}>${sky(l.id,S.done[l.id]?8:0)}<span>${S.done[l.id]?SB[l.id].n:'Verschollen'}</span></button>`).join('')}</div></div></div>`;
 for(const b of document.querySelectorAll('[data-a]'))b.onclick=()=>{b.querySelector('svg').outerHTML=sky(b.dataset.a,8,'draw');snd.melody(8)}}

// Training
function vTrain(){
 $('#view').innerHTML=`<div class="page"><div class="in"><h2>Training</h2><p class="lead">Jede richtige Aufgabe bringt eine Perle.</p><div class="trains"><button class="hunt" id="th"><i style="width:104px;height:104px;right:5%;top:12%">42</i><i style="width:68px;height:68px;right:30%;top:46%">7</i><i style="width:54px;height:54px;right:22%;top:9%">18</i><b>Blasenjagd</b><span>60 Sekunden. Triff die Blase mit dem richtigen Ergebnis.${S.best?`<br>Dein Rekord: ${S.best}`:''}</span></button>${[['weak','Schwachstellen','Das, was zuletzt noch gehakt hat'],['md','Mal und Geteilt','Felder, Sprünge, Familien'],['pm','Plus und Minus','Bis 100, gemischt'],['knob','Knobeln','Maschinen, Mauern, Rätsel'],['inv','Umkehraufgaben','Vorwärts und rückwärts'],['uhr','Uhr und Geld','Zeiger drehen, Münzen legen'],['geo','Formen und Spiegeln','Muster, Würfel, Lineal'],['chef','Alles gemischt','Von jedem etwas']].map(t=>`<button data-k="${t[0]}"><b>${t[1]}</b><span>${t[2]}</span></button>`).join('')}</div><h2 class="sub">Einmaleins-Reihen</h2><div class="rows">${[1,2,3,4,5,6,7,8,9,10].map(n=>`<button data-n="${n}" aria-label="${n}er-Reihe">${n}</button>`).join('')}</div></div></div>`;
 const free=(n,sk,g)=>start({id:null,n,sk,g,w:0}),T=(g,sk)=>Object.assign(()=>g(),{sk});
 for(const b of document.querySelectorAll('[data-n]'))b.onclick=()=>{const s=[+b.dataset.n],m=F.mul(s),q=F.div(s);free(s+'er-Reihe','mal',[K.choice(m),K.pairs(m),K.pad(m),...(s[0]>1?[G.row(s),G.hops(s)]:[]),K.gap(m),K.choice(q),K.tf(m)])};
 $('#th').onclick=hunt;
 for(const b of document.querySelectorAll('[data-k]'))b.onclick=()=>{const k=b.dataset.k;
  if(k=='pm')free('Plus und Minus','rechnen100',[K.choice(fC),K.pad(fC),K.pairs(fC),K.gap(fE),K.tf(fC),K.cmp(fC),G.wall(15)]);
  if(k=='md'){const f=S.done.d3?any(mA,dA):S.done.c3?any(mL,dL):mL;free('Mal und Geteilt','mal',[G.fieldN,G.hops(lo),K.choice(f),K.pad(f),G.size(lo),K.pairs(f),K.gap(f),...(S.done.c3?[G.family(lo)]:[G.groups(lo)])])}
  if(k=='geo')free('Formen und Spiegeln','geo',[G.mirror,G.pattern,G.shapes,G.cubes,G.rot,G.corners,G.ruler,G.meter]);
  if(k=='chef')free('Alles gemischt','mix',shuf([K.pad(S.done.c3?any(fC,mL,dL):fC),K.pairs(S.done.b4?any(fC,mL):fC),G.mirror,G.symbols,G.pattern,G.hops(lo),G.set([0,30]),G.cubes,G.wall(15),G.fieldN]));
  if(k=='knob')free('Knobeln','knobeln',[G.machine,G.symbols,G.wall(20),G.chain,G.riddle,G.grow,G.cubes]);
  if(k=='inv'){const f=S.done.c3?any(fC,mL,dL):fC;free('Umkehraufgaben','umkehr',[K.inv(f),K.gap(f),K.think(f),K.op(f)])}
  if(k=='uhr')free('Uhr und Geld','uhr',[T(G.set([0,15,30,45]),'uhr'),T(G.pay(0),'geld'),T(G.read([0,30]),'uhr'),T(G.count(1),'geld'),T(G.change,'geld')]);
  if(k=='weak'){const d=ALL.filter(l=>S.done[l.id]&&l.sk!='mix'),src=d.length?d:[ALL[0]];const bad=l=>{const s=S.skill[l.sk]||{r:0,w:0};return(s.w+1)/(s.r+s.w+2)};
   const top=[...src].sort((a,b)=>bad(b)-bad(a)).slice(0,4);free('Schwachstellen','mix',shuf(top.flatMap(l=>shuf(l.g.filter(g=>!g.info)).slice(0,3).map(g=>T(g,l.sk)))))}}}

// Wesen gestalten
function vPet(){
 const look={...S.look,...(trial?{[trial.k]:trial.o[0]}:{})};
 $('#view').innerHTML=`<div class="page"><div class="in edit"><div class="big"><div class="live" id="pv">${me(trial?'yay':'happy',look)}</div><h2>${esc(S.pet)}</h2>${trial?`<button class="go" id="buy" ${S.gems<trial.o[2]?'disabled':''}>${S.gems<trial.o[2]?`Noch ${trial.o[2]-S.gems} Perlen sammeln`:`Für ${trial.o[2]} Perlen holen`}</button>`:''}</div><div><div class="cats">${Object.entries(CATS).map(([k,n])=>`<button data-c="${k}" aria-pressed="${k==cat}">${n}</button>`).join('')}</div><div class="opts">${LOOK[cat].map((o,i)=>`<button data-o="${i}" aria-pressed="${look[cat]==o[0]}">${me('happy',{...S.look,[cat]:o[0]})}${o[1]}${o[2]&&!S.own.includes(cat+o[0])?`<br><span class="price">${pearl}${o[2]}</span>`:''}</button>`).join('')}</div></div></div></div>`;
 for(const b of document.querySelectorAll('[data-c]'))b.onclick=()=>{cat=b.dataset.c;trial=null;snd.tap();vPet();let i=0;for(const e of document.querySelectorAll('.opts button'))anim(e,[{opacity:0,scale:.8},{opacity:1,scale:1}],320,SPRING,{delay:i++*25,fill:'backwards'})};
 for(const b of document.querySelectorAll('[data-o]'))b.onclick=()=>{const o=LOOK[cat][b.dataset.o];snd.soft(+b.dataset.o+2);if(o[2]&&!S.own.includes(cat+o[0]))trial={k:cat,o};else{trial=null;S.look[cat]=o[0];save();chrome()}const y=$('#view').scrollTop;vPet();$('#view').scrollTop=trial&&innerWidth<=700?0:y;act($('#pv'),'poke');spark($('#pv'),10)};
 if($('#buy'))$('#buy').onclick=()=>{const{k,o}=trial;if(S.gems<o[2])return;S.gems-=o[2];S.own.push(k+o[0]);S.look[k]=o[0];trial=null;save();snd.win();chrome();vPet();act($('#pv'),'spin');spark($('#pv'),30)}}

// Höhle einrichten
const SPOT={plant:[12,66],ball:[72,86],rug:[50,88],pic:[27,32],lamp:[54,18],lights:[34,16],shroom:[20,84],crystal:[86,86],globe:[60,66],chest:[40,86],scope:[78,62],bed:[30,64],piano:[64,64],fr0:[24,80],fr1:[60,86],fr2:[80,78],fr3:[74,24],fr4:[42,30],fr5:[36,76],sofa:[30,68],shelf:[88,62],tank:[70,62],trophy:[90,32],rocket:[10,40]};
const spot=k=>({id:k,x:SPOT[k][0],y:SPOT[k][1]});
function vRoom(){
 if(!S.room.things.some(t=>t.id=='me'))S.room.things.push({id:'me',x:50,y:66});
 const[a,b]=WALLS[S.room.wall];
 $('#view').innerHTML=`<div class="page"><div class="in"><h2>Höhle von ${esc(S.pet)}</h2><p class="lead">Schieb alles dahin, wo es dir gefällt.</p><div class="room live">${`<svg viewBox="0 0 160 100" preserveAspectRatio="none"><defs><radialGradient id="rw" cx=".5" cy=".62" r=".75"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient><linearGradient id="rf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(b,a,.35)}"/><stop offset="1" stop-color="${mix(b,'#080620',.45)}"/></linearGradient><radialGradient id="rs" cx=".5" cy="1" r="1"><stop offset="0" stop-color="#1f9aa3"/><stop offset="1" stop-color="#04203a"/></radialGradient></defs><path d="M0 0H160V100H0Z" fill="url(#rw)"/><g fill="${mix(b,'#080620',.25)}" opacity=".5"><path d="M20 72Q14 40 30 26 48 34 44 72ZM92 70Q88 48 100 38 112 48 110 70Z"/></g><path d="M0 70Q40 62 80 65T160 69V100H0Z" fill="url(#rf)"/><ellipse cx="128" cy="38" rx="17" ry="15" fill="${mix(b,'#080620',.4)}"/><ellipse cx="128" cy="38" rx="14.500" ry="12.500" fill="url(#rs)"/><path d="M119 44q3-10 0-15M136 47q-3-8 1-13" stroke="#5fd0b0" stroke-width="1.300" fill="none" stroke-linecap="round"/><path d="M124 36l5-2.500 4 2.500-4 2.500Z" fill="#ffcf7a"/><path d="M0 0H160V22Q154 24 150 34 145 20 136 18 130 30 126 16 112 10 104 12 100 26 95 11 78 5 66 10 60 22 56 11 38 8 30 16 26 32 20 17 8 18 0 34Z" fill="${mix(b,'#080620',.55)}"/><path d="M0 0Q14 40 0 100ZM160 0Q148 46 160 100Z" fill="${mix(b,'#080620',.55)}"/></svg>`}${S.room.things.map((t,i)=>`<button class="thing" data-i="${i}" aria-label="${t.id=='me'?esc(S.pet):item(t.id)[0]} verschieben, auch mit den Pfeiltasten" style="left:${t.x}%;top:${t.y}%">${t.id=='me'?me():item(t.id)[2]}</button>`).join('')}</div><div class="sws">${WALLS.map((w,i)=>`<button data-w="${i}" style="background:${w[0]}" aria-label="Wandfarbe ${i+1}" aria-pressed="${i==S.room.wall}"></button>`).join('')}</div><h2 class="sub">Freunde</h2><div class="opts">${FR.map((f,i)=>`<button data-f="${i}" aria-pressed="${S.room.things.some(x=>x.id=='fr'+i)}" ${freed(i)?'':'disabled'}><span class="${freed(i)?'':'sil'}">${f[2]}</span>${freed(i)?`<b>${f[0]}</b><br>${f[1]}`:`Wartet in:<br>${W[i].n}`}</button>`).join('')}</div><h2 class="sub">Einrichten</h2><div class="opts">${Object.entries(THINGS).map(([k,t])=>{const o=S.own.includes(k),p=S.room.things.some(x=>x.id==k);return`<button data-b="${k}" aria-pressed="${p}" ${!o&&S.gems<t[1]?'style="opacity:.6"':''}>${t[2]}${t[0]}<br>${o?(p?'Wegräumen':'Hinstellen'):`<span class="price">${pearl}${t[1]}</span>`}</button>`}).join('')}</div>${S.post?`<h2 class="sub">Deine Flaschenpost</h2><div class="mails">${POST.slice(0,S.post).map(p=>`<p>${p}</p>`).join('')}</div>`:''}</div></div>`;
 let fresh=null;const room=$('.room'),keep=()=>{const y=$('#view').scrollTop;save();chrome();vRoom();$('#view').scrollTop=y};
 for(const e of document.querySelectorAll('.thing')){const t=S.room.things[e.dataset.i],put=(x,y)=>{t.x=Math.min(94,Math.max(6,x));t.y=Math.min(90,Math.max(10,y));e.style.left=t.x+'%';e.style.top=t.y+'%'};
  e.onpointerdown=v=>{e.setPointerCapture(v.pointerId);const b=room.getBoundingClientRect(),ox=v.clientX-b.left-t.x/100*b.width,oy=v.clientY-b.top-t.y/100*b.height;e.style.zIndex=5;e.onpointermove=m=>put((m.clientX-b.left-ox)/b.width*100,(m.clientY-b.top-oy)/b.height*100)};
  e.onpointerup=e.onpointercancel=()=>{if(!e.onpointermove)return;e.onpointermove=null;S.room.things=S.room.things.filter(x=>x!==t).concat(t);keep()};
  e.onkeydown=v=>{const d={ArrowLeft:[-3,0],ArrowRight:[3,0],ArrowUp:[0,-3],ArrowDown:[0,3]}[v.key];if(d){v.preventDefault();put(t.x+d[0],t.y+d[1]);save()}}}
 for(const b of document.querySelectorAll('[data-f]'))b.onclick=()=>{const k='fr'+b.dataset.f;snd.tap();if(S.room.things.some(x=>x.id==k))S.room.things=S.room.things.filter(x=>x.id!=k);else S.room.things.push(spot(k));keep()};
 for(const b of document.querySelectorAll('[data-w]'))b.onclick=()=>{S.room.wall=+b.dataset.w;snd.tap();keep()};
 for(const b of document.querySelectorAll('[data-b]'))b.onclick=()=>{const k=b.dataset.b,t=THINGS[k];
  if(!S.own.includes(k)){if(S.gems<t[1]){snd.no();b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');return}S.gems-=t[1];S.own.push(k);S.room.things.push(spot(k));snd.win();fresh=k}
  else if(S.room.things.some(x=>x.id==k))S.room.things=S.room.things.filter(x=>x.id!=k);else{S.room.things.push(spot(k));fresh=k}
  keep();if(fresh){const i=S.room.things.findIndex(t=>t.id==fresh);fresh=null;anim($(`.thing[data-i="${i}"]`),[{translate:'0 -160px',scale:'.8 1.2'},{translate:'0 0',scale:'1.18 .82',offset:.6},{scale:'.95 1.06',offset:.8},{scale:'1 1'}],620)}}}


// Ziehen oder Antippen, mit Neigung in Bewegungsrichtung und Rückfedern
function drag(el,{tap,drop,zone}){
 el.onpointerdown=e=>{if(e.button)return;const sx=e.clientX,sy=e.clientY;let mv=false,lx=sx,tilt=0,hot=null;el.setPointerCapture(e.pointerId);
  const under=u=>{el.style.pointerEvents='none';const z=document.elementFromPoint(u.clientX,u.clientY);el.style.pointerEvents='';return z},heat=z=>{if(z!==hot){hot?.classList.remove('hot');hot=z;hot?.classList.add('hot')}};
  el.onpointermove=m=>{const x=m.clientX-sx,y=m.clientY-sy;if(!mv&&Math.hypot(x,y)<7)return;mv=true;tilt+=(Math.max(-16,Math.min(16,(m.clientX-lx)*1.6))-tilt)*.3;lx=m.clientX;el.classList.add('fly');el.style.transform=`translate(${x}px,${y}px) scale(1.12) rotate(${tilt}deg)`;if(zone)heat(under(m)?.closest(zone)||null)};
  el.onpointerup=el.onpointercancel=u=>{el.onpointermove=el.onpointerup=el.onpointercancel=null;heat(null);const a=el.getBoundingClientRect(),ax=a.x+a.width/2,ay=a.y+a.height/2,z=mv?under(u):null;el.classList.remove('fly');el.style.transform='';if(u.type!='pointercancel'){mv?drop(z):tap();snd.tap()}
   const[bx,by]=mitte(el);anim(el,[{translate:`${ax-bx}px ${ay-by}px`,scale:mv?1.12:1,rotate:tilt+'deg'},{translate:'0 0',scale:1,rotate:'0deg'}],360)}};
 el.onclick=e=>{if(e.detail===0&&e.isTrusted)tap()}}

// Darstellung je Aufgabenart. Jede liefert check() und optional show() für die Lösung.
const big=t=>t.big?`<div class="eq ${t.big.length>13?'long':''}">${esc(t.big).split('?').join('<span class="q" id="q">?</span>')}</div>`:'';
const pic=t=>t.pic?`<div class="pic">${t.pic}</div>`:'';
const R={
 choice(t,st,rdy){let v=null,turned=false;st.innerHTML=(t.turn?`<button class="turn" id="tu" aria-label="Feld drehen">${t.pic}</button>`:pic(t))+big(t)+`<div class="ch">${t.opts.map((o,i)=>`<button data-i="${i}">${t.draw?t.draw(o):esc(o)}</button>`).join('')}</div>`;const bs=[...st.querySelectorAll('.ch button')];
  if(t.turn)$('#tu').onclick=()=>{turned=!turned;$('#tu').classList.toggle('on',turned);snd.tap()};
  for(const b of bs)b.onclick=()=>{v=t.opts[b.dataset.i];bs.forEach(x=>x.classList.toggle('on',x===b));snd.tap();rdy(true)};
  return{check:()=>v===t.ans,again(){const b=st.querySelector('.on');b.classList.remove('on');b.classList.add('bad');b.disabled=true;v=null;rdy(false)},show(){bs.forEach((b,i)=>b.classList.toggle('on',t.opts[i]===t.ans))}}},
 pad(t,st,rdy){let v='';st.innerHTML=pic(t)+`<div>${big(t)}${t.unit?`<p class="unit">${t.unit}</p>`:''}</div><div class="pad">${[1,2,3,4,5,6,7,8,9,0].map(n=>`<button data-n="${n}">${n}</button>`).join('')}<button class="del">Löschen</button></div>`;
  if(!$('#q'))st.querySelector('.eq').insertAdjacentHTML('beforeend','<span>= <span class="q" id="q">?</span></span>');
  const up=()=>{$('#q').textContent=v||'?';rdy(!!v)},put=n=>{if(v.length<3){v=v=='0'?String(n):v+n;snd.tap();up()}},del=()=>{v=v.slice(0,-1);up()};
  for(const b of st.querySelectorAll('[data-n]'))b.onclick=()=>put(b.dataset.n);st.querySelector('.del').onclick=del;
  return{key(k){if(/^\d$/.test(k))put(k);else if(k=='Backspace')del()},check:()=>+v===t.ans,again(){v='';up()},show(){$('#q').textContent=t.ans}}},
 tiles(t,st,rdy){
  const wall=t.cls=='wall';let n=0;const sl=t.rows.flat().filter(x=>x&&x.s!==undefined);
  st.innerHTML=pic(t)+(t.top?`<div class="eq long">${t.top}</div>`:'')+`<div class="${wall?'wall':t.cols?'rows2':'rows1'}">${t.rows.map(w=>`<div class="eq ${t.cls=='wall'?'':t.cls||''}">${w.map(x=>x?.s!==undefined?`<span class="slot" data-s="${n++}"></span>`:`<span class="${wall?'br':''}">${esc(x)}</span>`).join('')}</div>`).join('')}</div><div class="tray">${t.tiles.map((x,i)=>`<button class="tile" data-i="${i}">${esc(x)}</button>`).join('')}</div>`;
  const slots=[...st.querySelectorAll('.slot')],tray=st.querySelector('.tray'),ts=[...st.querySelectorAll('.tile')],up=()=>rdy(slots.every(s=>s.firstChild));
  const put=(e,s)=>{const from=e.parentNode,old=s.firstChild;if(old===e)return;if(old)fly(old,()=>(from.classList.contains('slot')?from:tray).append(old));s.append(e)};
  for(const e of ts)drag(e,{zone:'.slot',tap(){if(e.parentNode!==tray)tray.append(e);else{const s=slots.find(s=>!s.firstChild);if(s)put(e,s)}up()},drop(z){const s=z?.closest('.slot');if(s)put(e,s);else tray.append(e);up()}});
  return{check(){const v=slots.map(s=>t.tiles[s.firstChild.dataset.i]);return t.ok?!!t.ok(v):v.every((x,i)=>x===sl[i].s)},again(){slots.forEach((s,i)=>{if(s.firstChild&&(t.ok||t.tiles[s.firstChild.dataset.i]!==sl[i].s)){const e=s.firstChild;fly(e,()=>tray.append(e))}});up()},
   show(){slots.forEach(s=>s.firstChild&&tray.append(s.firstChild));slots.forEach((s,i)=>{const e=[...tray.children].find(e=>t.tiles[e.dataset.i]===sl[i].s);if(e)fly(e,()=>s.append(e))})}}},
 pairs(t,st,rdy,auto){let sel=null,left=t.pairs.length,err=0;const col=[shuf(t.pairs.map((p,i)=>[p[0],i])),shuf(t.pairs.map((p,i)=>[p[1],i]))];
  st.innerHTML=`<div class="pr">${t.pairs.map((_,k)=>[0,1].map(c=>`<button data-c="${c}" data-p="${col[c][k][1]}">${col[c][k][0]}</button>`).join('')).join('')}</div>`;
  for(const b of st.querySelectorAll('.pr button'))b.onclick=()=>{snd.tap();if(!sel||sel.dataset.c==b.dataset.c){sel?.classList.remove('on');sel=sel===b?null:b;sel?.classList.add('on');return}
   const a=sel;sel=null;a.classList.remove('on');if(a.dataset.p==b.dataset.p){for(const x of[a,b]){x.classList.add('ok');x.disabled=true;pop(x);spark(x,9)}snd.note(t.pairs.length-left);if(!--left)auto(err<2)}else{err++;snd.no();for(const x of[a,b]){x.classList.add('shake');setTimeout(()=>x.classList.remove('shake'),400)}}};
  return{auto:true}},
 multi(t,st,rdy){st.innerHTML=big(t)+`<div class="mu">${t.items.map((x,i)=>`<button aria-pressed="false" data-i="${i}">${x[0]}</button>`).join('')}</div>`;const bs=[...st.querySelectorAll('.mu button')],on=b=>b.classList.contains('on');
  for(const b of bs)b.onclick=()=>{b.setAttribute('aria-pressed',b.classList.toggle('on'));snd.tap();rdy(bs.some(on))};
  const set=(b,v)=>{b.classList.toggle('on',v);b.setAttribute('aria-pressed',v)};
  return{check:()=>bs.every((b,i)=>on(b)==t.items[i][1]),again(){bs.forEach((b,i)=>{if(on(b)&&!t.items[i][1])set(b,false)});rdy(bs.some(on))},show(){bs.forEach((b,i)=>set(b,t.items[i][1]))}}},
 line(t,st,rdy){const c=(t.max-t.min)/t.step,P=n=>(n-t.min)/(t.max-t.min)*100,mid=t.min+Math.round(c/2)*t.step,lab=t.max-t.min>50?[0,50,100]:[t.min,t.min+10,t.max];
  st.innerHTML=big(t)+`<div class="line"><div class="live">${me()}</div><input type="range" id="ln" aria-label="Zahlenstrahl" min="${t.min}" max="${t.max}" step="${t.step}" value="${mid}"><div class="ticks">${Array.from({length:c+1},(_,i)=>{const n=t.min+i*t.step;return`<i style="left:${P(n)}%;${n%10?'':'height:20px;width:5px'}"></i>`}).join('')}${lab.map(n=>`<b style="left:${P(n)}%">${n}</b>`).join('')}</div></div>`;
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
  for(const c of cs)drag(c,{zone:'.purse',tap(){(c.parentNode===z?tr:z).append(c);up()},drop(e){(e?.closest('.purse')?z:tr).append(c);up()}});
  return{check:()=>[...z.children].reduce((s,c)=>s+ +c.dataset.v,0)===t.ans,again(){},show(){tr.append(...z.children);let x=t.ans;for(const c of [...tr.children].sort((a,b)=>b.dataset.v-a.dataset.v))if(+c.dataset.v<=x){x-=c.dataset.v;z.append(c)}}}},
 share(t,st,rdy){st.innerHTML=`<div class="tray">${Array.from({length:t.n},(_,i)=>`<button class="cookie" aria-label="Keks">${S_('44 44','<circle cx="22" cy="23" r="20" fill="#8f5528"/><circle cx="22" cy="21" r="20" fill="#d9995a"/><path d="M6 15Q14 3 28 5" stroke="#f3c892" stroke-width="4" fill="none" stroke-linecap="round"/><g fill="#5a3018"><path d="M12 13l7-2 2 6-6 3ZM27 9l6 3-3 5-5-2ZM30 24l6 1-1 6-6-1ZM16 27l6-2 3 6-7 3ZM8 23l4-1 1 4-4 1Z"/></g>')}</button>`).join('')}</div><div class="plates">${'<div class="zone plate"></div>'.repeat(t.k)}</div>`;
  const tr=st.querySelector('.tray'),ps=[...st.querySelectorAll('.plate')],cs=[...st.querySelectorAll('.cookie')],up=()=>{rdy(t.rest?tr.children.length<t.n:!tr.children.length);ps.forEach(p=>p.dataset.n=p.children.length||'')};let i=0;
  for(const c of cs)drag(c,{zone:'.plate',tap(){if(c.parentNode===tr)ps[i++%t.k].append(c);else tr.append(c);up()},drop(e){(e?.closest('.plate')||tr).append(c);up()}});
  return{check:()=>ps.every(p=>p.children.length*t.k===t.n-(t.rest||0)),again(){},show(){tr.append(...cs);cs.slice(0,t.n-(t.rest||0)).forEach((c,i)=>fly(c,()=>ps[i%t.k].append(c)));up()}}},
 info(t,st){st.innerHTML=`<div class="info">${pic(t)}<p>${esc(t.text)}</p></div>`;return{info:true}},
 mirror(t,st,rdy){const H=t.h,on=new Set(t.on),mine=new Set;st.innerHTML=`<div class="mir" style="--n:${H*2};--c:${COL[t.c]}">${Array.from({length:t.rows*H*2},(_,i)=>{const y=Math.floor(i/H/2),x=i%(H*2);return x<H?`<i class="${on.has(y+','+(H-1-x))?'lit':''}"></i>`:`<button data-m="${y},${x-H}" aria-label="Reihe ${y+1}, Feld ${x-H+1}" aria-pressed="false"></button>`}).join('')}<u></u></div>`;
  const bs=[...st.querySelectorAll('[data-m]')],set=(b,v)=>{v?mine.add(b.dataset.m):mine.delete(b.dataset.m);b.classList.toggle('lit',v);b.setAttribute('aria-pressed',v)};
  for(const b of bs)b.onclick=()=>{set(b,!mine.has(b.dataset.m));snd.soft(+b.dataset.m[0]*2+ +b.dataset.m[2]);pop(b);rdy(mine.size>0)};
  return{check:()=>mine.size==on.size&&[...on].every(k=>mine.has(k)),again(){for(const b of bs)if(mine.has(b.dataset.m)&&!on.has(b.dataset.m)){set(b,false);shake(b)}rdy(mine.size>0)},show(){bs.forEach(b=>set(b,on.has(b.dataset.m)))}}},
 // Muscheln öffnen, dann rechnen
 groups(t,st,rdy){let n=0,sub;st.innerHTML=`<div class="shells">${Array.from({length:t.a},(_,i)=>`<button class="shell" data-g="${i}" aria-label="Muschel öffnen"><span class="pearls">${'<i class="pearl"></i>'.repeat(t.b)}</span>${SHELL}</button>`).join('')}</div><div class="eq long" id="run">&nbsp;</div><div id="gsub"></div>`;
  for(const b of st.querySelectorAll('.shell'))b.onclick=()=>{if(b.classList.contains('open'))return;b.classList.add('open');spark(b,8);snd.note(n);$('#run').textContent=Array(++n).fill(t.b).join(' + ');pop($('#run'));if(n==t.a){const g=$('#gsub');sub=R.pad({...t,q:''},g,rdy);enter(g)}};
  return{key:k=>sub?.key(k),check:()=>!!sub?.check(),again(){sub.again()},show(){if(!sub){for(const b of st.querySelectorAll('.shell'))b.click()}sub.show()}}},
 // Punktefeld mit dem Finger aufziehen
 field(t,st,rdy){let a=1,b=1;const A=t.b>8||t.a>6||t.n?8:6,B=t.b>8?10:8+(t.n?2:0),q=42;
  st.innerHTML=`<div class="fieldw"><svg id="fd" tabindex="0" role="application" aria-label="Punktefeld, mit den Pfeiltasten ändern" viewBox="-4 -4 ${B*q+8} ${A*q+8}">${Array.from({length:A*B},(_,i)=>`<circle data-r="${Math.floor(i/B)}" data-c="${i%B}" cx="${i%B*q+q/2}" cy="${Math.floor(i/B)*q+q/2}" r="${q*.36}"/>`).join('')}<rect id="fr" x="0" y="0" rx="16"/><g id="fh"><circle r="17"/><path d="M-6 6 6-6M0 6 6 0M-6 0 0-6"/></g></svg><div class="eq" id="fl"></div></div>`;
  const v=$('#fd'),cs=[...v.querySelectorAll('circle[data-r]')],dr=()=>{cs.forEach(c=>{const on=+c.dataset.r<a&&+c.dataset.c<b;if(on!=c.classList.contains('lit')){c.style.transitionDelay=on?(+c.dataset.r+ +c.dataset.c)*9+'ms':'0ms';c.classList.toggle('lit',on)}});$('#fr').setAttribute('width',b*q);$('#fr').setAttribute('height',a*q);$('#fh').setAttribute('transform',`translate(${b*q} ${a*q})`);$('#fl').textContent=`${a} · ${b}`},
   set=(x,y)=>{x=Math.min(A,Math.max(1,x));y=Math.min(B,Math.max(1,y));if(x==a&&y==b)return;a=x;b=y;snd.soft(a+b);dr();rdy(true)},mv=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(v.getScreenCTM().inverse());set(Math.ceil((p.y-6)/q),Math.ceil((p.x-6)/q))};dr();
  v.onpointerdown=e=>{v.setPointerCapture(e.pointerId);mv(e);v.onpointermove=mv};v.onpointerup=v.onpointercancel=()=>v.onpointermove=null;
  v.onkeydown=e=>{const d={ArrowDown:[1,0],ArrowUp:[-1,0],ArrowRight:[0,1],ArrowLeft:[0,-1]}[e.key];if(d){e.preventDefault();set(a+d[0],b+d[1])}};
  return{sol:()=>`${a} · ${b} = ${a*b}`,check:()=>t.n?a*b===t.n&&a>1&&b>1:a===t.a&&b===t.b,again(){},show(){set(t.a,t.b)}}},
 // In gleich großen Sprüngen über den Zahlenstrahl
 hops(t,st,rdy){let step=t.pickStep?0:t.step,k=0,busy=false;const max=t.c+Math.max(t.step,2),X=n=>40+n/max*920;
  st.innerHTML=`<div class="hop live"><svg viewBox="0 0 1000 330"><defs><linearGradient id="hg" x1="0" x2="1"><stop offset="0" stop-color="#ffcf5c"/><stop offset="1" stop-color="#ff9fb0"/></linearGradient></defs><path d="M20 250H980" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".9"/>${Array.from({length:max+1},(_,i)=>`<path d="M${X(i)} ${i%5?242:234}V266" stroke="#fff" stroke-width="${i%5?3:6}" stroke-linecap="round" opacity="${i%5?.55:1}"/>${i==0||i==t.c||(i%10==0&&Math.abs(i-t.c)>1)?`<text x="${X(i)}" y="308" text-anchor="middle" class="${i==t.c?'goal':''}">${i}</text>`:''}`).join('')}<g transform="translate(${X(t.c)} 250)"><path d="M0 0V-86" stroke="#ffcf5c" stroke-width="5"/><path d="M2-86 44-72 2-56Z" fill="#ffcf5c"/></g><g id="arcs"></g></svg><div id="hopper">${me()}</div></div><div class="eq long" id="hl">&nbsp;</div><div class="btns">${t.pickStep?t.pickStep.map(n=>`<button data-st="${n}">${n} weit</button>`).join(''):'<button id="hb">Zurück</button><button id="hj" class="pri">Springen</button>'}</div>`;
  const e=$('#hopper'),at=n=>{e.style.left=X(n)/10+'%'},lab=()=>{$('#hl').textContent=k?t.pickStep?`${k} · ${step} = ${k*step}`:Array(k).fill(step).join(' + '):'\u00a0'};at(0);
  const jump=()=>new Promise(ok=>{const a=k*step,b=a+step;if(b>max){snd.no();shake(e);return ok(false)}k++;const m=(X(a)+X(b))/2,p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',`M${X(a)} 236Q${m} ${150-step*7} ${X(b)} 236`);p.setAttribute('pathLength',1);p.setAttribute('class','arc');$('#arcs').append(p);snd.note(k);const w=e.parentNode.clientWidth;at(b);
   const an=anim(e,Array.from({length:9},(_,i)=>{const f=i/8;return{translate:`${-(X(b)-X(a))/1000*w*(1-f)}px ${-Math.sin(f*Math.PI)*(w*.07+step*w*.004)}px`,scale:i==0?'1.15 .82':i==8?'1.12 .86':'.94 1.08'}}).concat({translate:'0 0',scale:'1 1'}),420,'ease-out');lab();setTimeout(()=>ok(true),CALM?0:400)});
  const reset=()=>{k=0;$('#arcs').innerHTML='';at(0);lab()};
  if(t.pickStep)for(const b of st.querySelectorAll('[data-st]'))b.onclick=async()=>{if(busy)return;busy=true;st.querySelectorAll('[data-st]').forEach(x=>x.classList.toggle('on',x===b));rdy(false);reset();step=+b.dataset.st;for(let i=0;i<t.n;i++)if(!e.isConnected||!await jump())break;busy=false;if(e.isConnected)rdy(true)};
  else{$('#hj').onclick=async()=>{if(busy)return;busy=true;await jump();busy=false;if(e.isConnected)rdy(true)};$('#hb').onclick=()=>{if(busy||!k)return;k--;$('#arcs').lastChild.remove();at(k*step);lab();snd.tap();rdy(k>0)}}
  return{check:()=>k*step===t.c&&(!t.pickStep||k===t.n),again(){if(t.pickStep){reset();rdy(false)}},show(){reset();step=t.step;for(let i=0;i<t.n;i++){k++;const p=document.createElementNS('http://www.w3.org/2000/svg','path'),a=(k-1)*step;p.setAttribute('d',`M${X(a)} 236Q${(X(a)+X(a+step))/2} ${150-step*7} ${X(a+step)} 236`);p.setAttribute('pathLength',1);p.setAttribute('class','arc');$('#arcs').append(p)}at(t.c);lab()}}}
};
const SHELL='<svg viewBox="0 0 160 130" aria-hidden="true"><defs><linearGradient id="sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3da"/><stop offset=".5" stop-color="#e9bf8b"/><stop offset="1" stop-color="#8d6172"/></linearGradient></defs><path d="M10 76 20 20Q80-6 140 20L150 76 80 96Z" fill="#5a3a55" class="in"/><path d="M10 76Q80 98 150 76 142 124 80 126 18 124 10 76Z" fill="url(#sh)"/><path d="M38 90 46 116M80 96V122M122 90 114 116" stroke="#6e4488" stroke-width="3" opacity=".6" stroke-linecap="round"/><g class="lid"><path d="M66 6Q80 0 94 6 108 2 118 16 132 16 138 32 150 40 152 76 80 92 8 76 10 40 22 32 28 16 42 16 52 2 66 6Z" fill="url(#sh)"/><path d="M80 12V84M52 16 34 80M108 16 126 80M30 32 16 74M130 32 144 74" stroke="#6e4488" stroke-width="3" opacity=".55" stroke-linecap="round"/><path d="M24 50Q34 26 62 18" stroke="#fff" stroke-width="5" opacity=".6" fill="none" stroke-linecap="round"/></g></svg>';

// Ablauf einer Runde: 8 Aufgaben, 8 Sterne, ein Sternbild
let C=null;
const YES=['Genau.','Sitzt!','Richtig.','Stark!','Stimmt.','Volltreffer!','Sauber gerechnet.','Ja!'],N=8;
const tryGen=(gs,last,seen)=>{for(let i=0;i<20;i++){const g=gs[i%gs.length],t=g();if((t.type!==last||i>gs.length)&&!seen.has(t.q+t.big+t.sol)){t.g=g;seen.add(t.q+t.big+t.sol);return t}}const g=gs[0],t=g();t.g=g;return t};
function start(l,_=0,from){
 const seen=new Set,q=[];let bag=[];
 if(l.seq)for(const g of l.g){if(q.filter(t=>t.type!='info').length<N)q.push(tryGen([g],null,seen))}
 while(q.filter(t=>t.type!='info').length<N){if(!bag.length)bag=shuf(l.g.filter(g=>!g.info));const t=tryGen(bag,q.at(-1)?.type,seen);bag=bag.filter(g=>g!==t.g);q.push(t)}
 const boss=l.id&&l===W[l.w].l[5]?FR[l.w]:null,dark=boss&&!S.done[l.id];if(dark)q.unshift({type:'info',q:'Da ist jemand im Dunkeln',text:'Ohne Sternenlicht findet dieses Tier nicht nach Hause. Acht Sterne, dann ist der Weg frei.',pic:`<div class="sil bigsil">${boss[2]}</div>`,sol:'',g:()=>0});
 C={boss,dark,l,q,i:0,err:0,extra:0,right:0,lit:0,combo:0,fin:false,alt:l.id?altOf(l):.6};
 const o=$('#play');o.hidden=false;o.className='over lesson w'+(l.id?l.w:0);$('#app').inert=true;$('#app').classList.add('away');World.go(C.alt,1.1);World.zoom(1.14);
 o.innerHTML=`<div class="bar"><button class="ic" id="quit" aria-label="Runde beenden">${I.x}</button><div id="con" role="img" aria-label="Sternbild, 0 von 8 Sternen">${sky(l.id||'free',0)}</div>${boss?`<div id="boss" class="${dark?'sil':''}">${boss[2]}</div>`:''}<button class="ic" id="sp" aria-label="Vorlesen">${I.snd}</button></div><div class="mid"><div class="box"><p id="qt"></p><div id="stage"></div></div></div><div class="foot" id="foot"><div><div id="who" class="live"></div><section id="fb" role="status"></section><span id="fbtn"></span></div></div>`;
 anim(o,[{opacity:0},{opacity:1}],500,'ease-out');anim($('#con'),[{opacity:0,scale:.5},{opacity:1,scale:1}],800,SPRING,{delay:200,fill:'backwards'});
 $('#who').innerHTML=me();anim($('#who'),[{translate:'-180px 40px'},{translate:'0 0'}],800,SPRING,{delay:250,fill:'backwards'});
 $('#quit').onclick=quit;$('#sp').onclick=()=>speak(C.t.q+' '+(C.t.text||'')+' '+(C.t.type=='pad'&&(C.t.big||'?')=='?'?'':C.t.top||C.t.big||''));task()}
function quit(){$('#ask').showModal()}
function leave(){try{speechSynthesis.cancel()}catch{}C=null;$('#play').hidden=true;$('#play').innerHTML='';$('#app').inert=false;$('#app').classList.remove('away');World.zoom(1);render()}
const mood=(m,a)=>{const w=$('#who');if(!w)return;w.innerHTML=me(m);if(a)act(w,a)};
function task(){
 const t=C.t=C.q[C.i],st=$('#stage');C.tries=0;st.inert=false;$('.mid').scrollTop=0;$('#qt').textContent=t.q;$('#qt').className=t.type=='info'?'head':'';mood('happy');
 st.className='s-'+t.type+(t.pic&&!String(t.pic).includes('patt')||t.type=='groups'||t.type=='clock'||t.type=='field'?' duo':'');
 C.R=R[t.type](t,st,v=>{const b=$('#chk');if(b)b.disabled=!v},ok=>{if(ok)good();else{note(false);C.err++;C.combo=0;light();sheet('ok','Alle Paare gefunden.','Ein paar Versuche mehr als nötig. Das wird.','Weiter',next)}});
 anim($('#qt'),[{opacity:0,translate:'0 18px'},{opacity:1,translate:'0 0'}],380,'ease-out');enter(st);ask()}
function ask(){$('#foot').className='foot';$('#fb').innerHTML='';$('#fbtn').innerHTML=C.R.info?'<button class="go" id="chk">Ausprobieren</button>':C.R.auto?'':'<button class="go" id="chk" disabled>Prüfen</button>';if($('#chk'))$('#chk').onclick=C.R.info?()=>{snd.tap();next()}:check}
function sheet(k,h,p,b,fn){$('#foot').className='foot '+k;$('#fb').innerHTML=`<h3>${esc(h)}</h3><p>${esc(p)}</p>`;$('#fbtn').innerHTML=`<button class="go" id="chk">${b}</button>`;$('#chk').onclick=fn;$('#chk').focus({preventScroll:true});$('#stage').inert=true;anim($('#fb'),[{opacity:0,translate:'0 24px'},{opacity:1,translate:'0 0'}],380);pop($('#chk'))}
function note(ok){const k=C.t.g.sk||C.l.sk,s=S.skill[k]??={r:0,w:0};ok?s.r++:s.w++;save()}
// Ein Stern löst sich aus der Aufgabe und fliegt ins Sternbild
function light(){
 if(C.lit>=N)return;const c=C,k=c.lit++,g=$(`#con .cs[data-k="${k}"]`),on=()=>{if(C!==c||!g.isConnected)return;g.classList.add('on');for(const e of document.querySelectorAll('#con .ln'))if(+e.dataset.a<c.lit&&+e.dataset.b<c.lit)e.classList.add('on');spark(g,10);snd.note(k+2)};$('#con').setAttribute('aria-label',`Sternbild, ${c.lit} von 8 Sternen`);
 if(c.dark&&$('#boss')){$('#boss').classList.remove('sil');$('#boss').style.filter=`brightness(${.08+c.lit/N*.92}) saturate(${c.lit/N})`;anim($('#boss'),[{scale:1},{scale:1.14},{scale:1}],420,'ease-out')}World.go(c.alt+c.lit*.035,1.4);if(CALM)return on();
 const[x,y]=mitte($('#stage')),[X,Y]=mitte(g),e=document.createElement('i');e.className='comet';e.style.left=x+'px';e.style.top=y+'px';document.body.append(e);World.burst(x,y,20);
 const b=(X>x?-1:1)*120;e.animate(Array.from({length:13},(_,i)=>{const f=i/12,u=f*f*(3-2*f);return{transform:`translate(-50%,-50%) translate(${(X-x)*u+Math.sin(f*Math.PI)*b}px,${(Y-y)*u}px) scale(${1.5-f*.9}) rotate(${f*300}deg)`}}),{duration:640,easing:'linear'}).onfinish=()=>{e.remove();on()}}
function good(){
 const first=!C.tries;if(first){note(true);C.right++;C.combo++}light();mood('yay',C.combo>0&&C.combo%3==0?'spin':'jump');
 sheet('ok',C.combo>=3&&C.combo%3==0?`${C.combo} in Folge!`:pick(YES),C.R.sol?.()||C.t.sol,'Weiter',next)}
function check(){
 if(C.R.check())return good();
 snd.no();shake($('#stage'));mood('think','no');C.combo=0;if(!C.tries++){note(false);C.err++}
 if(C.tries<2&&!C.t.one)return sheet('no','Noch nicht ganz.',C.t.hint,'Nochmal',()=>{$('#stage').inert=false;mood('happy');ask();$('#chk').disabled=!['line','clock','coins','share','field','hops'].includes(C.t.type);C.R.again()});
 C.R.show();if(C.extra<3){C.extra++;const t=C.t.g();t.g=C.t.g;C.q.push(t)}else light();
 sheet('no','So geht es:',C.t.sol,'Verstanden',next)}
function next(){if(++C.i<C.q.length)task();else finish()}
function finish(){
 const l=C.l,st=C.err<2?3:C.err<4?2:1,first=l.id&&!S.done[l.id],g=l.post?C.right+12:l.id?(first?10:4)+st*4+(l===W[l.w].l[5]&&first?20:0):C.right,was=l.id?current():null;
 if(l.id)S.done[l.id]=Math.max(st,S.done[l.id]||0);S.gems+=g;const d=today(),nd=!S.days.includes(d);if(nd)S.days.push(d);if(l.post&&S.postDay!=d){S.postDay=d;S.post=Math.min(POST.length,S.post+1)}if(first&&C.boss)S.room.things.push(spot('fr'+l.w));save();
 if(first&&was===l)moved=l;const all=first&&ALL.every(x=>S.done[x.id]);C.fin=true;
 if(l.post)return end('Post von weit weg',null,g,POST[S.post-1],0);
 if(first&&C.boss&&!all)return end(`${C.boss[0]} ist frei!`,l.id,g,`Sternbild ${nDone()} von ${ALL.length} leuchtet wieder. ${C.boss[0]}, ${C.boss[1]}, zieht in deine Höhle ein.`,st,C.boss);
 end(all?'Der Himmel ist wieder ganz':l.id?SB[l.id].n:l.n,l.id||'free',g,(all?`Alle ${ALL.length} Sternbilder leuchten wieder. `:first?`Sternbild ${nDone()} von ${ALL.length} leuchtet wieder. `:'')+`${C.right} von ${N} gleich beim ersten Mal richtig.`+(nd&&S.days.length>1?` Heute ist dein ${S.days.length}. Tauchtag.`:''),l.id?st:0)}
function end(h,id,g,p,st,pal){const o=$('#play');o.hidden=false;o.className='over win'+(pal?' withpal':'')+(C?.l?.post?' letter':'');
 o.innerHTML=`<div>${id?`<div class="bigcon">${sky(id,8,'draw')}</div>`:''}<h2>${esc(h)}</h2>${st?lights(st):''}<p>${esc(p)}</p><div id="who" class="live">${me('yay')}${pal?`<span class="palw">${pal[2]}</span>`:''}</div><div class="gems">${pearl}<span>+ ${g}</span></div><button class="go" id="fin">Weiter</button></div>`;
 $('#fin').onclick=()=>{const b=$('#who');World.burst(...mitte(b),30);leave()};$('#fin').focus();if(id)snd.melody(8);else snd.win();
 let i=0;for(const e of o.querySelectorAll('h2,.lights,p,#who,.gems,.go'))anim(e,[{opacity:0,translate:'0 30px'},{opacity:1,translate:'0 0'}],520,SPRING,{delay:(id?900:100)+i++*110,fill:'backwards'});
 if(!CALM)setTimeout(()=>{if(o.classList.contains('win')&&$('#who')){act($('#who'),'spin');World.burst(innerWidth/2,innerHeight*.35,60,undefined,420)}},id?1400:500)}

// Blasenjagd
function hunt(){
 const o=$('#play');o.hidden=false;o.className='over hunting';$('#app').inert=true;$('#app').classList.add('away');World.go(.62,1);
 const f=S.done.d3?any(fC,mA,dA):S.done.b4?any(f20,F.mul([2,3,4,5,10]),F.div(s25)):f20;
 o.innerHTML=`<div class="bar"><button class="ic" id="quit" aria-label="Beenden">${I.x}</button><div class="prog"><i></i></div><b id="sc">0</b></div><div id="hq" aria-live="polite"></div><div id="sea"></div>`;
 let on=true,left=60,score=0,combo=0,cur,bs=[],lt=performance.now(),lock=false;const sea=$('#sea');C={hunt:true};
 $('#quit').onclick=()=>{on=false;leave()};
 function round(){lock=false;let n;do n=f();while(cur&&str(n)==str(cur));cur=n;$('#hq').textContent=str(cur);pop($('#hq'));sea.innerHTML='';const w=sea.clientWidth,h=sea.clientHeight,vals=shuf([cur.c,...near(cur.c,4)]),m=vals.length;
  bs=vals.map((v,i)=>{const e=document.createElement('button');e.className='bub';e.innerHTML=`<span>${v}</span>`;sea.append(e);const z=e.offsetWidth,lane=(w-z-4)/(m-1),b={e,x:w<480?(i%3)*(w-92)/2:i*lane,y:w<480?h*.45+(i>2)*130+r(0,30):h*.5+r(0,Math.max(20,h*.35)),s:r(30,52)+score,p:r(0,6)};anim(e.firstChild,[{scale:0},{scale:1}],380);
   const hit=()=>{if(lock||!on)return;if(v===cur.c){lock=true;score++;combo++;$('#sc').textContent=score;pop($('#sc'));e.classList.add('pop');spark(e,18);snd.note(Math.min(11,combo));setTimeout(()=>on&&round(),300)}else{combo=0;e.classList.add('oops');shake(e.firstChild);e.disabled=true;left-=2;snd.no()}};e.onpointerdown=hit;e.onclick=k=>{if(k.detail===0)hit()};return b})}
 round();
 (function step(t){if(!on)return;const d=Math.min(.05,Math.max(0,(t-lt)/1000));lt=t;left-=d;$('.prog i').style.width=Math.max(0,left/60*100)+'%';const h=sea.clientHeight;
  for(const b of bs){if(!CALM){b.y-=b.s*d;if(b.y<-120)b.y=h}b.e.style.transform=`translate(${b.x+(CALM?0:Math.sin(t/600+b.p)*8)}px,${CALM?Math.min(b.y,h-120):b.y}px)`}
  if(left<=0){on=false;const rec=score>S.best;S.best=Math.max(S.best,score);S.gems+=score;const dd=today();if(!S.days.includes(dd))S.days.push(dd);save();end(rec?'Neuer Rekord!':'Zeit ist um',null,score,`${score} ${score==1?'Treffer':'Treffer'} in 60 Sekunden.`,0);return}
  requestAnimationFrame(step)})(lt)}

// Für Eltern
function parents(){const a=r(12,19),b=r(6,9),d=$('#par');
 d.innerHTML=`<h2>Für Eltern</h2><p>Kurz beweisen: Wie viel ist ${a} · ${b}?</p><form id="pg" style="display:flex;gap:10px;margin-top:14px"><input class="t" id="pa" inputmode="numeric" autocomplete="off" aria-label="Ergebnis"><button class="go">Öffnen</button></form><div style="margin-top:20px"><button class="go alt" id="px">Zurück</button></div>`;d.showModal();$('#px').onclick=()=>d.close();
 $('#pg').onsubmit=e=>{e.preventDefault();if(+$('#pa').value===a*b)panel();else $('#pa').value=''}}
function panel(msg=''){const d=$('#par'),sk=Object.entries(S.skill).filter(([,v])=>v.r+v.w);
 const code=btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(S))));
 d.innerHTML=`<h2>Für Eltern</h2><p>${Object.keys(S.done).length} von ${ALL.length} Sternbilder gefunden, an ${S.days.length} ${S.days.length==1?'Tag':'Tagen'} geübt.</p><h3>Beim ersten Versuch richtig</h3>${sk.length?sk.map(([k,v])=>{const p=Math.round(v.r/(v.r+v.w)*100);return`<div class="sk"><span>${SK[k]}</span><div><i style="width:${p}%"></i></div><span>${p} % von ${v.r+v.w}</span></div>`}).join(''):'<p>Noch keine Aufgaben gerechnet.</p>'}
 <h3>Einstellungen</h3><label class="chk"><input type="checkbox" id="po" ${S.open?'checked':''}> Alle Stationen freischalten</label><div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:8px"><label>Name<input class="t" id="pn" maxlength="14" value="${esc(S.name)}"></label><label>Name des Wesens<input class="t" id="pp" maxlength="14" value="${esc(S.pet)}"></label></div>
 <h3>Spielstand mitnehmen</h3><p>Der Spielstand liegt nur in diesem Browser. Mit dem Code zieht er auf ein anderes Gerät um: hier kopieren, dort einfügen und laden.</p><textarea id="pc" rows="3" aria-label="Spielstand-Code" spellcheck="false" style="font-size:14px;margin-top:8px">${code}</textarea><p role="status" id="pm" style="min-height:1.5em">${msg}</p><div class="btns" style="justify-content:flex-start"><button id="cc" class="pri2">Kopieren</button><button id="cl" class="pri2">Code laden</button></div><div style="margin-top:24px"><button class="go" id="px">Fertig</button></div>`;
 $('#po').onchange=e=>{S.open=e.target.checked;save()};$('#pn').oninput=e=>{S.name=e.target.value.trim();save()};$('#pp').oninput=e=>{S.pet=e.target.value.trim()||'Numi';save()};
 $('#cc').onclick=async()=>{const c=$('#pc');try{await navigator.clipboard.writeText(c.value);$('#pm').textContent='Kopiert.'}catch{c.select();$('#pm').textContent='Der Code ist markiert. Bitte mit Strg+C kopieren.'}};
 $('#cl').onclick=()=>{try{const o=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob($('#pc').value.trim()),c=>c.charCodeAt(0))));if(o?.v!==1&&o?.v!==2)throw 0;S=clean(o);save();panel('Spielstand geladen.')}catch{$('#pm').textContent='Dieser Code passt nicht. Bitte vollständig einfügen.'}};
 $('#px').onclick=()=>d.close()}
$('#par').addEventListener('close',render);

// Vorspann: Die Kamera stürzt mit den Sternen vom Himmel bis zum Meeresgrund
const IPAD=/iPad|iPhone/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1),APP=navigator.standalone||matchMedia('(display-mode:standalone)').matches;
function story(then){
 const h=$('#hello');h.hidden=false;h.className='over story';$('#app').inert=true;$('#app').classList.add('away');World.set(4.75);let over=false;const T=[];
 h.innerHTML='<div class="falls"></div><p id="tx"></p><button class="go alt" id="skip">Überspringen</button>';
 const done=()=>{if(over)return;over=true;T.forEach(clearTimeout);World.go(.5,.6);h.hidden=true;S.intro=true;save();then()};$('#skip').onclick=done;if(CALM)return done();
 const say=(ms,s)=>T.push(setTimeout(()=>{const p=$('#tx');if(p){p.textContent=s;anim(p,[{opacity:0,translate:'0 20px'},{opacity:1,translate:'0 0',offset:.15},{opacity:1,offset:.85},{opacity:0}],3000,'ease-out',{fill:'both'})}},ms));
 say(300,'Eines Nachts wurde der Himmel dunkel.');say(3400,'Alle Sterne fielen herunter …');say(6500,'… und versanken im Meer.');say(9600,'Dort unten hat sie jemand gefunden.');
 T.push(setTimeout(()=>World.go(.42,8.2),2600));
 T.push(setTimeout(()=>{for(let i=0;i<34;i++){const e=document.createElement('i');e.style.cssText=`left:${r(2,98)}%;animation-delay:${r(0,5200)}ms;--s:${r(5,14)/10}`;h.firstChild.append(e)}},1700));T.push(setTimeout(done,12900))}
function hello(){const h=$('#hello');h.hidden=false;h.className='over hi';$('#app').inert=true;$('#app').classList.add('away');World.go(.5,.8);
 h.innerHTML=`<div><div id="hp" class="live"></div><h2>Sternentaucher</h2><form id="hf"><label>Wie heißt du?<input class="t" id="hn" maxlength="14" autocomplete="off"></label><label>Wie soll dein Wesen heißen?<input class="t" id="hw" maxlength="14" autocomplete="off" placeholder="Numi"></label><div class="sws" role="group" aria-label="Farbe">${LOOK.color.map(c=>`<button type="button" data-h="${c[0]}" style="background:${c[0]}" aria-label="${c[1]}" aria-pressed="${c[0]==S.look.color}"></button>`).join('')}</div><button class="go">Sterne suchen</button></form>${IPAD&&!APP?`<p class="tip"><b>Für Große:</b> Erst in Safari auf Teilen und dann auf „Zum Home-Bildschirm“ tippen. Dann die App dort öffnen und loslegen. Der Spielstand im Browser und in der App sind getrennt.</p>`:''}</div>`;
 const dr=()=>$('#hp').innerHTML=me('happy');dr();anim($('#hp'),[{translate:'0 60vh',scale:.4},{translate:'0 0',scale:1}],1300,'cubic-bezier(.2,.9,.3,1)');anim($('#hf'),[{opacity:0,translate:'0 40px'},{opacity:1,translate:'0 0'}],600,'ease-out',{delay:700,fill:'backwards'});
 for(const b of h.querySelectorAll('[data-h]'))b.onclick=()=>{S.look.color=b.dataset.h;h.querySelectorAll('[data-h]').forEach(x=>x.setAttribute('aria-pressed',x===b));snd.soft(r(2,9));dr();act($('#hp'),'poke')};
 $('#hf').onsubmit=e=>{e.preventDefault();S.name=$('#hn').value.trim()||'Taucherkind';S.pet=$('#hw').value.trim()||'Numi';save();snd.win();h.hidden=true;$('#app').inert=false;$('#app').classList.remove('away');render()}}

$('#ask').addEventListener('close',()=>{if($('#ask').returnValue=='ja')leave();$('#ask').returnValue=''});
addEventListener('keydown',e=>{if(!C||C.hunt||C.fin||document.querySelector('dialog[open]')||!C.R)return;if(e.key=='Enter'){const b=$('#chk');if(b&&!b.disabled&&!e.target.closest?.('button')){e.preventDefault();b.click()}}else if(!$('#stage').inert)C.R.key?.(e.key)});
let rs;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{if(!C&&tab=='map'&&$('#hello').hidden)render()},180)});
render();if(!S.intro)story(()=>S.name?($('#app').inert=false,$('#app').classList.remove('away'),render()):hello());else if(!S.name)hello();
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
