// Aufgaben-Generatoren. Eine Rechnung ist {a,op,b,c} mit a op b = c.
const r=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[r(0,a.length-1)];
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=r(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
const mk=(a,op,b)=>({a,op,b,c:op=='+'?a+b:op=='−'?a-b:op=='·'?a*b:a/b});
const INV={'+':'−','−':'+','·':':',':':'·'};
const calc=(x,o,y)=>mk(x,o,y).c;
const F={
 ten(){const a=r(1,9);return mk(a,'+',10-a)},
 add10(){const a=r(1,8);return mk(a,'+',r(1,10-a))},
 add20(){const a=r(3,9);return mk(a,'+',r(11-a,9))},
 sub20(){const f=F.add20();return mk(f.c,'−',pick([f.a,f.b]))},
 dbl(){const a=r(2,10);return mk(a,'+',a)},
 tens(){const a=r(1,8);return mk(a*10,'+',r(1,10-a)*10)},
 tensSub(){const a=r(3,10);return mk(a*10,'−',r(1,a-1)*10)},
 addE(){const e=r(1,7),z=r(1,7);return mk(z*10+e,'+',r(0,8-z)*10+r(1,9-e))},
 addC(){const e=r(3,9),z=r(1,6);return mk(z*10+e,'+',r(0,8-z)*10+r(11-e,9))},
 subE(){const f=F.addE();return mk(f.c,'−',f.b)},
 subC(){const f=F.addC();return mk(f.c,'−',f.b)},
 mul:s=>()=>mk(r(2,10),'·',pick(s)),
 div:s=>()=>{const b=pick(s);return mk(r(2,10)*b,':',b)}
};
const any=(...f)=>()=>pick(f)();
const str=f=>`${f.a} ${f.op} ${f.b}`;
const full=f=>`${str(f)} = ${f.c}`;
function near(n,k=3){const s=new Set;let i=0;for(const d of shuf([1,-1,2,-2,10,-10,3,-3,5,4,6,7]))if(n+d>=0&&n+d<=100&&s.size<k)s.add(n+d);return [...s]}
function hint(f){const{a,op,b,c}=f,e=b%10,z=b-e;
 if(op=='+'){if(a%10==0&&b%10==0&&a>9)return`Rechne nur mit den Zehnern: ${a/10} + ${b/10}. Dann hängst du eine 0 an.`;
  if(z&&e)return`Erst die Zehner: ${a} + ${z} = ${a+z}. Dann noch + ${e}.`;
  const t=10-a%10;return a%10&&b>t?`Erst bis zum Zehner: ${a} + ${t} = ${a+t}. Dann noch + ${b-t}.`:`Zähle von ${Math.max(a,b)} aus weiter.`}
 if(op=='−'){if(a%10==0&&b%10==0&&b)return`Rechne nur mit den Zehnern: ${a/10} − ${b/10}. Dann hängst du eine 0 an.`;
  if(z&&e)return`Erst die Zehner: ${a} − ${z} = ${a-z}. Dann noch − ${e}.`;
  return a%10&&b>a%10?`Erst bis zum Zehner: ${a} − ${a%10} = ${a-a%10}. Dann noch − ${b-a%10}.`:`Gehe von ${a} aus ${b} Schritte zurück.`}
 if(op=='·')return a<=4?`${a} · ${b} heißt: ${Array(a).fill(b).join(' + ')}.`:a==5?`10 · ${b} = ${10*b}. 5 · ${b} ist die Hälfte davon.`:a>8?`10 · ${b} = ${10*b}. Zieh davon ${10-a?(10-a)*b:0} ab.`:`5 · ${b} = ${5*b}. Dann noch ${a-5} · ${b} dazu.`;
 return`Wie oft passt die ${b} in die ${a}? Denk an: ? · ${b} = ${a}.`}

const ST={
 '+':[['Im Riff schwimmen A Fische. Dann kommen B dazu. Wie viele Fische sind es jetzt?','Fische'],['N hat A Muscheln und findet noch B. Wie viele Muscheln sind das zusammen?','Muscheln'],['Auf dem Ast sitzen A Papageien, auf dem Boden B. Wie viele sind es zusammen?','Papageien']],
 '−':[['N hat A Perlen und verschenkt B davon. Wie viele Perlen bleiben übrig?','Perlen'],['Am Strand liegen A Krebse. B krabbeln ins Wasser. Wie viele bleiben am Strand?','Krebse'],['Im Glas sind A Murmeln. B rollen heraus. Wie viele sind noch im Glas?','Murmeln']],
 '·':[['In jeder Kiste liegen B Äpfel. Es gibt A Kisten. Wie viele Äpfel sind das?','Äpfel'],['A Raketen starten. In jeder sitzen B Leute. Wie viele Leute fliegen mit?','Leute']],
 ':':[['A Kekse werden gerecht auf B Kinder verteilt. Wie viele Kekse bekommt jedes Kind?','Kekse'],['A Kinder bilden Teams. In jedes Team kommen B Kinder. Wie viele Teams gibt es?','Teams']]
};
// Aufgabenarten zu einer beliebigen Rechnung
const K={
 choice:fn=>()=>{const f=fn();return{type:'choice',q:'Was kommt heraus?',big:`${str(f)} = ?`,ans:f.c,opts:shuf([f.c,...near(f.c)]),sol:full(f),hint:hint(f)}},
 pad:fn=>()=>{const f=fn();return{type:'pad',q:'Rechne aus und tippe das Ergebnis.',big:`${str(f)} = ?`,ans:f.c,sol:full(f),hint:hint(f)}},
 gap:fn=>()=>{const f=fn(),A=Math.random()<.5,v=A?f.a:f.b,i=f.op=='+'?`${f.c} − ${A?f.b:f.a}`:f.op=='−'?(A?`${f.c} + ${f.b}`:`${f.a} − ${f.c}`):f.op=='·'?`${f.c} : ${A?f.b:f.a}`:(A?`${f.c} · ${f.b}`:`${f.a} : ${f.c}`);
  return{type:'tiles',q:'Schieb die fehlende Zahl in die Lücke.',rows:[[A?{s:v}:f.a,f.op,A?f.b:{s:v},'=',f.c]],tiles:shuf([v,...near(v)]),sol:full(f),hint:`Rechne die Umkehraufgabe: ${i}.`}},
 op:fn=>()=>{const f=fn(),o=['+','−','·',':'],good=o.filter(x=>calc(f.a,x,f.b)===f.c);return{type:'tiles',q:'Welches Rechenzeichen fehlt?',rows:[[f.a,{s:f.op},f.b,'=',f.c]],tiles:'·:'.includes(f.op)?o:['+','−'],ok:v=>good.includes(v[0]),sol:full(f),hint:f.c>f.a?'Das Ergebnis ist größer als die erste Zahl.':'Das Ergebnis ist kleiner als die erste Zahl.'}},
 inv:fn=>()=>{let f;do f=fn();while(f.b<1||f.c<1);const o=INV[f.op];return{type:'tiles',q:'Baue aus den Steinen die Umkehraufgabe.',top:full(f),rows:[[{s:f.c},{s:o},{s:f.b},'=',{s:f.a}]],tiles:shuf([f.a,f.b,f.c,f.op,o]),
   ok:v=>v[1]===o&&(('+·'.includes(o))?v[3]===f.a&&calc(v[0],o,v[2])===f.a&&[f.b,f.c].includes(v[0]):v[0]===f.c&&calc(v[0],o,v[2])===v[3]&&[f.a,f.b].includes(v[2])),sol:`${f.c} ${o} ${f.b} = ${f.a}`,hint:`Aus ${f.op} wird ${o}. Fang mit ${'+·'.includes(o)?'dem Ergebnis '+f.c:'der größten Zahl '+f.c} an.`}},
 think:fn=>()=>{const f=fn(),w={'+':`zähle ${f.b} dazu`,'−':`ziehe ${f.b} ab`,'·':`nehme sie mal ${f.b}`,':':`teile sie durch ${f.b}`}[f.op];return{type:'pad',q:`Ich denke mir eine Zahl und ${w}. Heraus kommt ${f.c}. Welche Zahl war es?`,big:`? ${f.op} ${f.b} = ${f.c}`,ans:f.a,sol:full(f),hint:`Rechne rückwärts: ${f.c} ${INV[f.op]} ${f.b}.`}},
 tf:fn=>()=>{const f=fn(),t=Math.random()<.5,x=t?f.c:near(f.c,1)[0];return{type:'choice',one:1,q:'Stimmt das?',big:`${str(f)} = ${x}`,ans:t?'Stimmt':'Falsch',opts:['Stimmt','Falsch'],sol:full(f),hint:hint(f)}},
 pairs:fn=>()=>{const l=[];let i=0;while(l.length<4&&i++<200){const f=fn();if(!l.some(x=>x.c==f.c||str(x)==str(f)))l.push(f)}return{type:'pairs',q:'Welche Aufgabe gehört zu welchem Ergebnis?',pairs:l.map(f=>[str(f),String(f.c)]),sol:'',hint:''}},
 story:fn=>()=>{let f;do f=fn();while(f.c<2||f.b<2);const[s,u]=pick(ST[f.op]);return{type:'pad',q:s.replace(/\bA\b/,f.a).replace(/\bB\b/,f.b).replace(/\bN\b/,()=>S.pet),big:'?',ans:f.c,unit:u,sol:`${full(f)} ${u}`,hint:`Diese Rechnung passt: ${str(f)}.`}},
 cmp:fn=>()=>{const f=fn(),y=pick([f.c,f.c+r(1,3),Math.max(0,f.c-r(1,3))]),s=f.c<y?'<':f.c>y?'>':'=';return{type:'tiles',q:'Größer, kleiner oder gleich? Das offene Maul frisst die größere Zahl.',rows:[[f.a,f.op,f.b,{s},y]],tiles:['<','=','>'],sol:`${str(f)} ${s} ${y}`,hint:`Rechne zuerst ${str(f)}.`}}
};
// Eigene Aufgabenarten
const G={
 sum(lo,hi){return()=>{const t=r(lo,hi),ok=new Set;while(ok.size<3){const a=r(1,t-1);ok.add(`${a} + ${t-a}`)}const no=new Set;while(no.size<3){const a=r(1,t-1),x=t-a+pick([-1,1,2]);if(x>0)no.add(`${a} + ${x}`)}
  return{type:'multi',q:`Tippe alle Blasen an, die ${t} ergeben.`,big:String(t),items:shuf([...[...ok].map(t=>[t,true]),...[...no].map(t=>[t,false])]),sol:[...ok].join(' und '),hint:'Es sind genau 3 Blasen.'}}},
 half(){const a=r(2,10)*2;return{type:'pad',q:`Was ist die Hälfte von ${a}?`,big:`Hälfte von ${a}`,ans:a/2,sol:`${a/2} + ${a/2} = ${a}`,hint:'Welche Zahl plus sich selbst ergibt '+a+'?'}},
 wall(m){return()=>{const[a,b,c]=[r(1,m),r(1,m),r(1,m)],v={a,b,c,x:a+b,y:b+c,t:a+2*b+c},h=pick(['xyt','act','bct','abt']),q=k=>h.includes(k)?{s:v[k]}:v[k];
  return{type:'tiles',cls:'wall',q:'Zahlenmauer: Zwei Steine nebeneinander ergeben den Stein darüber.',rows:[[q('t')],[q('x'),q('y')],[q('a'),q('b'),q('c')]],tiles:shuf([...h].map(k=>v[k]).concat(near(v.t,1),near(v.b,1))),sol:`Oben ${v.t}, Mitte ${v.x} und ${v.y}, unten ${a}, ${b} und ${c}`,hint:'Fang da an, wo zwei Zahlen schon bekannt sind. Von oben nach unten rechnest du minus.'}}},
 blocks(){const n=r(12,98);return{type:'pad',q:'Welche Zahl siehst du? Eine Stange sind 10.',pic:blocks(n),big:'?',ans:n,sol:`${Math.floor(n/10)} Zehner und ${n%10} Einer sind ${n}`,hint:'Zähle erst die Stangen in Zehnern, dann die Würfel.'}},
 ze(){let n;do n=r(12,98);while(n%11==0);const z=Math.floor(n/10),e=n%10;return{type:'tiles',cls:'long',q:`Zerlege die ${n} in Zehner und Einer.`,rows:[[n,'='],[{s:z},'Zehner',{s:e},'Einer']],tiles:shuf([...new Set([z,e,(z+1)%10,(e+2)%10])]),sol:`${n} = ${z} Zehner und ${e} Einer`,hint:'Die vordere Ziffer sagt dir die Zehner.'}},
 nb(){const n=r(11,98);return{type:'tiles',q:'Wie heißen die Nachbarzahlen?',rows:[[{s:n-1},n,{s:n+1}]],tiles:shuf([n-1,n+1,n+10,n-10]),sol:`${n-1}, ${n}, ${n+1}`,hint:'Eine Zahl kommt direkt davor, eine direkt danach.'}},
 order(){const s=new Set;const d=r(2,9),e=r(1,9);if(d!=e){s.add(d*10+e);s.add(e*10+d)}while(s.size<5)s.add(r(1,100));const l=[...s].sort((a,b)=>a-b);return{type:'tiles',cls:'ord',q:'Ordne die Zahlen. Fang mit der kleinsten an.',rows:[l.map(x=>({s:x}))],tiles:shuf(l),sol:l.join(' < '),hint:'Schau zuerst auf die Zehner, dann auf die Einer.'}},
 cmpN(){const a=r(11,99),b=pick([a%10*10+Math.floor(a/10),r(1,100),a]),s=a<b?'<':a>b?'>':'=';return{type:'tiles',q:'Größer, kleiner oder gleich? Das offene Maul frisst die größere Zahl.',rows:[[a,{s},b]],tiles:['<','=','>'],sol:`${a} ${s} ${b}`,hint:'Vergleiche zuerst die Zehner.'}},
 line(lo,hi){return()=>{let min=lo,max=hi,step=1;if(hi-lo>20){if(Math.random()<.5)step=5;else{min=r(0,8)*10;max=min+20}}let v;do v=min+r(1,(max-min)/step-1)*step;while(v%10==0);return{type:'line',q:`Schieb ${S.pet} zur Zahl ${v}.`,big:String(v),min,max,step,ans:v,sol:`Hier ist die ${v}`,hint:step==5?'Ein kleiner Strich sind 5, ein großer sind 10.':'Ein kleiner Strich ist 1. Geh vom nächsten Zehner aus.'}}},
 even(){const o=Math.random()<.5,s=new Set;let i=0;while(s.size<7||![...s].some(n=>n%2==o)||![...s].some(n=>n%2!=o)){s.add(r(1,50));if(s.size>9){s.clear()}}const l=[...s].slice(0,9);return{type:'multi',q:`Tippe alle ${o?'ungeraden':'geraden'} Zahlen an.`,items:l.map(n=>[String(n),n%2==o]),sol:l.filter(n=>n%2==o).join(', '),hint:'Schau nur auf die letzte Ziffer. 0, 2, 4, 6 und 8 sind gerade.'}},
 row(s){return()=>{const k=pick(s),ok=shuf([1,2,3,4,5,6,7,8,9,10]).slice(0,4).map(x=>x*k),no=new Set;while(no.size<3){const x=r(2,k*10);if(x%k)no.add(x)}return{type:'multi',q:`Tippe alle Zahlen aus der ${k}er-Reihe an.`,items:shuf([...ok.map(x=>[String(x),true]),...[...no].map(x=>[String(x),false])]),sol:ok.sort((a,b)=>a-b).join(', '),hint:`Zähle in ${k}er-Schritten: ${k}, ${2*k}, ${3*k} …`}}},
 seq(ds){return()=>{const d=pick(ds),dn=Math.random()<.3,st=ds.length>3||d>9?r(0,Math.floor((100-d*5)/d))*d+(d==10?r(0,9):0):d*r(0,4),l=[0,1,2,3,4,5].map(i=>st+i*d).filter(n=>n<=100).slice(0,5);if(dn)l.reverse();const g=pick([[2,4],[1,3],[3,4]]),v=g.map(i=>l[i]);return{type:'tiles',cls:'long',q:'Wie geht die Reihe weiter?',rows:[l.map((n,i)=>g.includes(i)?{s:n}:n)],tiles:shuf([...new Set([...v,v[0]+1,Math.abs(v[1]-1)])]),sol:l.join(', '),hint:`Von Zahl zu Zahl sind es immer ${dn?'minus':'plus'} ${d}.`}}},
 arr(s){return()=>{const b=pick(s),a=r(2,6),ok=`${a} · ${b}`,o=new Set([ok]);while(o.size<4){const x=r(1,7),y=pick([b,b+1,Math.max(1,b-1)]);if(x*y!=a*b)o.add(`${x} · ${y}`)}return{type:'choice',q:'Welche Malaufgabe passt zum Bild?',pic:dots(a,b),ans:ok,opts:shuf([...o]),sol:`${a} Reihen mit je ${b}: ${ok} = ${a*b}`,hint:'Zähle erst die Reihen. Dann zähle, wie viele in einer Reihe sind.'}}},
 share(){const k=r(2,4),e=r(2,k==4?4:5);return{type:'share',q:`Verteile ${k*e} Kekse gerecht auf ${k} Teller.`,n:k*e,k,sol:`${k*e} : ${k} = ${e}`,hint:'Leg reihum immer einen Keks auf jeden Teller. Alle Teller sollen gleich voll sein.'}},
 set(st){return()=>{let h=r(1,12),m=pick(st);return{type:'clock',q:`Stell die Uhr auf ${uhr(h,m)}.`,big:uhr(h,m),h,m,step:Math.min(15,st.length>4?5:st.length>2?15:30),sol:`${h}:${String(m).padStart(2,'0')} Uhr`,hint:m==30?`Halb ${h%12+1} heißt: Der große Zeiger steht auf der 6. Der kleine steht zwischen ${h} und ${h%12+1}.`:m==0?'Der große Zeiger steht auf der 12.':`Der große Zeiger steht auf der ${m/5}.`}}},
 read(st){return()=>{const h=r(1,12),m=pick(st),t=(h,m)=>`${h}:${String(m).padStart(2,'0')}`,o=new Set([t(h,m)]);while(o.size<4)o.add(t(pick([h,h%12+1,(h+10)%12+1,r(1,12)]),pick(st.length>1?st:[0,30])));return{type:'choice',q:'Wie spät ist es?',pic:clock(h*60+m,190),ans:t(h,m),opts:shuf([...o]),sol:`Es ist ${uhr(h,m)}`,hint:'Der kleine Zeiger zeigt die Stunde. Der große Zeiger zeigt die Minuten.'}}},
 word(){const h=r(1,12),m=pick([0,15,30,45]),o=new Set([uhr(h,m)]);while(o.size<4)o.add(uhr(pick([h,h%12+1,(h+10)%12+1]),pick([0,15,30,45])));return{type:'choice',q:'Welche Uhrzeit ist das in Worten?',big:`${h}:${String(m).padStart(2,'0')}`,ans:uhr(h,m),opts:shuf([...o]),sol:`${h}:${String(m).padStart(2,'0')} ist ${uhr(h,m)}`,hint:'15 Minuten sind eine Viertelstunde, 30 Minuten eine halbe.'}},
 pay(eu){return()=>{const pool=eu?[1,2,5,10,20]:[1,2,5,10,20,50],t=eu?r(6,48):r(12,95);let x=t,c=[];for(const p of [...pool].reverse())while(x>=p){c.push(p);x-=p}c=c.concat(shuf(pool).slice(0,3)).sort((a,b)=>b-a);return{type:'coins',q:`Leg genau ${t} ${eu?'Euro':'Cent'} in die Schatzkiste.`,big:`${t} ${eu?'€':'ct'}`,eu,coins:c,ans:t,sol:`So passt es: ${t} ${eu?'€':'ct'}`,hint:'Fang mit dem größten Geld an, das noch hineinpasst.'}}},
 count(eu){return()=>{const l=Array.from({length:r(3,5)},()=>pick(eu?[1,2,5,10]:[1,2,5,10,20])).sort((a,b)=>b-a),s=l.reduce((a,b)=>a+b);return{type:'pad',q:'Wie viel Geld ist das zusammen?',pic:`<div class="btns">${l.map(v=>coin(v,eu,'span')).join('')}</div>`,big:'?',unit:eu?'Euro':'Cent',ans:s,sol:`${l.join(' + ')} = ${s} ${eu?'Euro':'Cent'}`,hint:'Zähle das größte Geld zuerst.'}}},
 change(){const p=pick([10,20,50]),a=r(2,p-1),x=pick(['Ein Buch','Ein Ball','Ein Kuscheltier','Ein Puzzle']);return{type:'pad',q:`${x} kostet ${a} Euro. Du zahlst mit ${p} Euro. Wie viel bekommst du zurück?`,big:'?',unit:'Euro',ans:p-a,sol:`${p} − ${a} = ${p-a} Euro`,hint:`Rechne ${p} − ${a}.`}},
 chain(){let v=r(3,12),s=[v],t=String(v);for(let i=0;i<3;i++){const o=v>6&&Math.random()<.5?'−':'+',d=r(2,o=='−'?Math.min(6,v-1):9);v=o=='+'?v+d:v-d;t+=` ${o} ${d}`;s.push(v)}return{type:'pad',q:'Rechenkette: Rechne Schritt für Schritt.',big:t+' = ?',ans:v,sol:`${t} = ${v}`,hint:`Der erste Schritt ergibt ${s[1]}. Rechne von dort weiter.`}},
 riddle(){const n=r(11,89),z=Math.floor(n/10),e=n%10;const o=new Set([n]);while(o.size<4){const x=pick([e*10+z,n+10,n+1,n-1,n-10,z*10+(e+2)%10]);if(x>9&&x<100&&!(Math.floor(x/10)==z&&x%10==e))o.add(x);if(o.size<4)o.add(r(10,99))}return{type:'choice',q:`Zahlenrätsel: Ich habe ${z} Zehner. Zusammen ergeben meine beiden Ziffern ${z+e}. Wer bin ich?`,ans:n,opts:shuf([...o]),sol:`${z} Zehner und ${e} Einer: ${n}`,hint:`Rechne ${z+e} − ${z}. Das sind die Einer.`}}
};
const uhr=(h,m)=>m==0?`${h} Uhr`:m==15?`Viertel nach ${h}`:m==30?`halb ${h%12+1}`:m==45?`Viertel vor ${h%12+1}`:m<30?`${m} nach ${h}`:`${60-m} vor ${h%12+1}`;
// Bilder zu Aufgaben
const NS=(w,h,s,l)=>`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${l}">${s}</svg>`;
const orb=(x,y,q,k=0,i=0)=>`<g class="orb" style="--i:${i}"><circle cx="${x}" cy="${y}" r="${q}" fill="${['#ffcf5c','#7fdccb','#ff9fb0'][k]}"/><circle cx="${x-q*.3}" cy="${y-q*.34}" r="${q*.3}" fill="#fff" opacity=".7"/></g>`;
const blocks=n=>{const z=Math.floor(n/10),e=n%10,w=z*30+100;return NS(w,216,Array.from({length:z},(_,i)=>`<g class="orb" style="--i:${i}">${Array.from({length:10},(_,j)=>`<rect x="${i*30+2}" y="${j*21+3}" width="23" height="19" rx="5" fill="#7fdccb"/>`).join('')}</g>`).join('')+Array.from({length:e},(_,i)=>`<rect class="orb" style="--i:${z+i}" x="${z*30+20+i%3*27}" y="${187-Math.floor(i/3)*27}" width="23" height="23" rx="6" fill="#ffcf5c"/>`).join(''),'Stangen und Würfel')};
// a Reihen mit je b Punkten; ab Reihe "cut" in zweiter Farbe
const dots=(a,b,cut=99)=>{const q=a>6||b>8?34:42;return NS(b*q+10,a*q+10+(cut<a?14:0),Array.from({length:a*b},(_,i)=>{const R=Math.floor(i/b);return orb(q/2+5+i%b*q,q/2+5+R*q+(R>=cut?14:0),q*.36,R>=cut?1:0,R*3+i%b)}).join(''),`${a} Reihen mit je ${b} Punkten`)};
const clock=(t,w=290)=>{const m=t%60,A=(d,q)=>`${(120+q*Math.sin(d*Math.PI/180)).toFixed(1)} ${(120-q*Math.cos(d*Math.PI/180)).toFixed(1)}`;return`<svg class="clock" width="${w}" viewBox="0 0 240 240" role="img" aria-label="Uhr"><circle cx="120" cy="120" r="117" fill="#c8953c"/><circle cx="120" cy="120" r="111" fill="#ffdf94"/><circle cx="120" cy="120" r="103" fill="#fffaf0"/>${Array.from({length:60},(_,i)=>`<path d="M${A(i*6,99)}L${A(i*6,i%5?95:90)}" stroke="#1d2348" stroke-width="${i%5?1.2:3.500}" stroke-linecap="round"/>`).join('')}${Array.from({length:12},(_,i)=>{const[x,y]=A((i+1)*30,74).split(' ');return`<text x="${x}" y="${+y+8}" text-anchor="middle" font-family="Lexend,sans-serif" font-weight="600" font-size="22" fill="#1d2348">${i+1}</text>`}).join('')}<path d="M120 120L${A(t*.5,50)}" stroke="#d8432f" stroke-width="11" stroke-linecap="round"/><path d="M120 120L${A(m*6,84)}" stroke="#1d2348" stroke-width="6.500" stroke-linecap="round"/><circle cx="120" cy="120" r="8" fill="#c8953c"/></svg>`};
const coin=(v,eu,tag='button')=>{const c=eu?(v<3?'e'+v:'n'):v<10?'c':'g';return`<${tag} class="coin ${c}" data-v="${v}" style="${c=='n'?'--n:'+({5:'#a9b8ae',10:'#e89a86',20:'#7faadd'})[v]:''}"><b>${v}</b><small>${eu?'€':'ct'}</small></${tag}>`};
const sym=k=>({s:NS(54,54,star(27,29,20,'#ffcf5c'),'Stern'),m:NS(54,54,'<path d="M36 6A23 23 0 1 0 49 37 19 19 0 0 1 36 6Z" fill="#c9d4ff"/>','Mond'),p:NS(54,54,'<circle cx="27" cy="27" r="19" fill="#ff9fb0"/><path d="M6 34Q27 44 48 20" stroke="#ffe0b8" stroke-width="5" fill="none"/>','Planet')})[k];

// Mal und Geteilt zum Anfassen
Object.assign(G,{
 info:(h,p,pic)=>Object.assign(()=>({type:'info',q:h,text:p,pic:pic(),sol:''}),{info:1}),
 groups(s){return()=>{const b=pick(s),a=r(3,4);return{type:'groups',q:`Öffne alle ${a} Muscheln. Wie viele Perlen sind es zusammen?`,a,b,ans:a*b,big:`${a} · ${b} = ?`,sol:`${Array(a).fill(b).join(' + ')} = ${a} · ${b} = ${a*b}`,hint:`In jeder Muschel liegen ${b} Perlen. Rechne ${Array(a).fill(b).join(' + ')}.`}}},
 field(s){return()=>{let b=pick(s),a=r(2,6);if(a==b)a=a>2?a-1:3;return{type:'field',q:`Zieh das Feld auf: ${a} Reihen mit je ${b}.`,big:`${a} · ${b}`,a,b,sol:`${a} · ${b} = ${a*b}`,hint:`Du brauchst ${a} Reihen nach unten und ${b} Punkte in jeder Reihe.`}}},
 fieldN(){const[n,a,b]=pick([[12,3,4],[18,3,6],[20,4,5],[24,4,6],[30,5,6],[16,4,4],[36,6,6],[40,5,8]]);return{type:'field',n,a,b,q:`Baue ein Feld aus genau ${n} Punkten. Eine einzelne Reihe zählt nicht.`,big:String(n),sol:`Zum Beispiel ${a} · ${b} = ${n}`,hint:`Probier es mit ${a} Reihen. Wie viele Punkte müssen dann in jede?`}},
 hops(s){return()=>{const step=pick(s),n=r(3,step>5?5:7);return{type:'hops',q:`Spring in ${step}er-Schritten bis zur ${n*step}. Wie viele Sprünge sind es?`,step,c:n*step,n,sol:`${n} Sprünge: ${n*step} : ${step} = ${n}, denn ${n} · ${step} = ${n*step}`,hint:`Jeder Sprung ist ${step} weit. Du musst genau auf der ${n*step} landen.`}}},
 size(s){return()=>{const step=pick(s),n=r(3,5);return{type:'hops',pickStep:shuf([step,...shuf([2,3,4,5,6,7,8].filter(x=>x!=step)).slice(0,3)]).sort((a,b)=>a-b),q:`Mit genau ${n} gleich großen Sprüngen zur ${n*step}. Wie weit ist ein Sprung?`,step,c:n*step,n,sol:`${n*step} : ${n} = ${step}, denn ${n} · ${step} = ${n*step}`,hint:`${n} · ? = ${n*step}`}}},
 turn(s){return()=>{const b=pick(s);let a=r(2,6);if(a==b)a=b>2?b-1:b+1;const ok=`${b} · ${a}`,o=new Set([ok]);while(o.size<4){const x=r(2,7),y=pick([a,b,a+1]);if(x*y!=a*b)o.add(`${x} · ${y}`)}return{type:'choice',turn:1,q:`Hier siehst du ${a} · ${b}. Tippe auf das Feld, dann dreht es sich. Wie heißt die Tauschaufgabe?`,pic:dots(a,b),ans:ok,opts:shuf([...o]),sol:`${a} · ${b} = ${b} · ${a} = ${a*b}`,hint:'Nach dem Drehen: Zähle erst die Reihen, dann die Punkte in einer Reihe.'}}},
 split(s){return()=>{const b=pick(s),a=pick([6,7,8,9]),x=5*b,y=(a-5)*b;return{type:'tiles',cls:'long',q:`${a} · ${b} ist schwer? Zerleg es in zwei leichte Aufgaben.`,pic:dots(a,b,5),rows:[['5 · '+b,'=',{s:x}],[`${a-5} · ${b}`,'=',{s:y}],[`${a} · ${b}`,'=',{s:x+y}]],tiles:shuf([x,y,x+y,...near(x+y,2)]),ok:v=>v[0]===x&&v[1]===y&&v[2]===x+y,sol:`${x} + ${y} = ${x+y}, also ${a} · ${b} = ${x+y}`,hint:`Rechne erst 5 · ${b}, dann ${a-5} · ${b}. Zähl beides zusammen.`}}},
 family(s){return()=>{const b=pick(s);let a=r(3,9);if(a==b)a=a<9?a+1:8;const c=a*b;return{type:'tiles',cls:'long',cols:2,q:'Drei Zahlen, vier Aufgaben. Ergänze die Familie.',rows:[[a,'·',b,'=',{s:c}],[b,'·',{s:a},'=',c],[c,':',{s:b},'=',a],[c,':',a,'=',{s:b}]],tiles:shuf([a,b,b,c,...near(c,1)]),sol:`${a} · ${b} = ${c} und ${c} : ${b} = ${a}`,hint:`In jeder Aufgabe kommen nur ${a}, ${b} und ${c} vor.`}}},
 rest(){const k=r(2,4),e=r(2,4),q=r(1,k-1),n=k*e+q;return{type:'share',rest:q,q:`Verteile ${n} Kekse gerecht auf ${k} Teller. Was nicht aufgeht, bleibt liegen.`,n,k,sol:`${n} : ${k} = ${e} Rest ${q}`,hint:`Leg reihum einen Keks auf jeden Teller. Reicht es nicht mehr für alle ${k}, ist Schluss.`}},
 machine(){const k=pick(['·','·','·',':','+','−']),v=k=='·'?r(2,9):k==':'?r(2,5):r(4,19),xs=[];while(xs.length<4){const x=k==':'?r(2,10)*v:k=='−'?r(v+1,60):r(2,10);if(!xs.includes(x))xs.push(x)}const f=x=>calc(x,k,v);return{type:'pad',q:'Die Maschine macht mit jeder Zahl das Gleiche. Finde die Regel.',pic:`<div class="mach">${xs.map((x,i)=>`<b>${x}</b><i></i><b>${i<3?f(x):'?'}</b>`).join('')}</div>`,big:`${xs[3]} wird zu ?`,ans:f(xs[3]),sol:`Die Regel ist ${k} ${v}: ${xs[3]} ${k} ${v} = ${f(xs[3])}`,hint:`Aus ${xs[0]} wird ${f(xs[0])}. Probier ${k=='·'?'Malnehmen':k==':'?'Teilen':k=='+'?'Plus':'Minus'} und prüfe es an der nächsten Zeile.`}},
 symbols(){const[x,y]=shuf(['s','m','p']),a=r(2,9),n=pick([2,3]);let b;do b=r(2,9);while(b==a);const mul=Math.random()<.5,e=mul?a*b:a+b;return{type:'pad',q:'Gleiche Zeichen sind gleiche Zahlen. Welche Zahl steckt hinter dem letzten Zeichen?',pic:`<div class="sym"><p>${Array(n).fill(sym(x)).join('<b>+</b>')}<b>= ${n*a}</b></p><p>${sym(x)}<b>${mul?'·':'+'}</b>${sym(y)}<b>= ${e}</b></p><p>${sym(y)}<b>= <span class="q" id="q">?</span></b></p></div>`,ans:b,sol:`Das erste Zeichen ist ${a}, das zweite ${b}`,hint:`${n} gleiche Zeichen ergeben ${n*a}. Also ist eins davon ${a}.`}}
});

// Formen, Muster, Spiegeln, Messen
const COL=['#ffcf5c','#7fdccb','#ff9fb0','#b9a6ff'],PG={k:()=>'<circle cx="50" cy="50" r="36"/>',d:()=>'<path d="M50 12 90 84H10Z"/>',q:()=>'<path d="M16 16H84V84H16Z"/>',r:()=>'<path d="M6 28H94V72H6Z"/>',f:()=>'<path d="M50 8 92 40 76 90H24L8 40Z"/>',s:()=>'<path d="M28 12H72L94 50 72 88H28L6 50Z"/>',e:()=>'<path d="M14 88 26 18 92 74Z"/>'};
const shp=(k,c=0,a=0,z=100)=>`<svg width="${z}" height="${z}" viewBox="0 0 100 100" aria-hidden="true"><g fill="${COL[c]}" stroke="${COL[c]}" stroke-width="7" stroke-linejoin="round" transform="rotate(${a} 50 50) translate(6 6) scale(.88)">${PG[k]()}</g></svg>`;
const PM={L:[[0,0],[1,0],[2,0],[2,1]],T:[[0,0],[0,1],[0,2],[1,1]],P:[[0,0],[0,1],[1,0],[1,1],[2,0]],U:[[0,0],[1,0],[1,1],[1,2],[0,2]],V:[[0,0],[1,0],[2,0],[2,1],[2,2]],X:[[0,1],[1,0],[1,1],[1,2],[2,1]]};
const poly=(key,z=110)=>{let c=PM[key[0]];for(let i=0;i<+key[1];i++)c=c.map(([y,x])=>[x,2-y]);return`<svg width="${z}" height="${z}" viewBox="0 0 100 100" aria-hidden="true">${c.map(([y,x])=>`<rect x="${6+x*30}" y="${6+y*30}" width="28" height="28" rx="5" fill="${key[2]?'#ffcf5c':'#0d7f94'}"/>`).join('')}</svg>`};
Object.assign(G,{
 mirror(){const h=r(3,4),rows=5,on=new Set,n=r(6,h*rows-7);let y=r(1,3),k=0;on.add(y+','+k);while(on.size<n){const[a,b]=pick([...on]).split(',').map(Number),[c,d]=pick([[a+1,b],[a-1,b],[a,b+1],[a,b-1]]);if(c>=0&&c<rows&&d>=0&&d<h)on.add(c+','+d)}return{type:'mirror',h,rows,on:[...on],c:r(0,3),q:'Die goldene Linie ist ein Spiegel. Ergänze die andere Hälfte.',sol:'Beide Hälften sind jetzt gleich.',hint:'Was links direkt an der Linie liegt, liegt auch rechts direkt an der Linie.'}},
 pattern(){const p=r(2,4),pool=shuf(['k','d','q','s','f'].flatMap(a=>[0,1,2,3].map(c=>a+c)));let b=pool.slice(0,p);if(p==3&&Math.random()<.4)b=[b[0],b[0],b[1]];const n=2*p+r(0,p-1),sq=Array.from({length:n},(_,i)=>b[i%p]),ans=b[n%p],o=new Set([ans,...b]);for(const x of pool)if(o.size<4)o.add(x);return{type:'choice',q:'Wie geht das Muster weiter?',pic:`<div class="patt">${sq.map(x=>shp(x[0],+x[1])).join('')}<b class="q">?</b></div>`,ans,opts:shuf([...o]),draw:x=>shp(x[0],+x[1],0,64),sol:`Alle ${p} Bilder beginnt das Muster von vorn.`,hint:'Such das Stück, das sich immer wiederholt.'}},
 grow(){const a=r(1,6),d=r(1,3),l=[a];for(let i=0;i<5;i++)l.push(l.at(-1)+d+i);return{type:'pad',q:'Hier wächst der Abstand. Welche Zahl kommt als Nächstes?',big:l.slice(0,5).join(', ')+', ?',ans:l[5],sol:`${l[4]} + ${d+4} = ${l[5]}`,hint:`Erst + ${d}, dann + ${d+1}, dann + ${d+2} … Der Abstand wird immer um 1 größer.`}},
 shapes(){const[n,ok]=pick([['Dreiecke','de'],['Vierecke','qr'],['Kreise','k'],['Sechsecke','s'],['Fünfecke','f']]),good=Array.from({length:3},()=>pick([...ok])),no=shuf([...'kdqrfse'].filter(x=>!ok.includes(x))).slice(0,5);return{type:'multi',q:`Tippe alle ${n} an. Lass dich nicht täuschen, manche sind gedreht.`,items:shuf([...good.map(x=>[x,1]),...no.map(x=>[x,0])]).map(([x,g])=>[shp(x,r(0,3),r(0,11)*30),!!g]),sol:n=='Kreise'?'Kreise haben keine Ecken.':`${n} haben genau ${{Dreiecke:3,Vierecke:4,Sechsecke:6,Fünfecke:5}[n]} Ecken.`,hint:n=='Kreise'?'Such alles, was rundherum rund ist.':'Zähle die Ecken. Farbe und Drehung sind egal.'}},
 corners(){const e={d:3,q:4,f:5,s:6,k:0},l=shuf(Object.keys(e)).slice(0,3),n=l.reduce((a,x)=>a+e[x],0);return{type:'pad',q:'Wie viele Ecken haben alle Formen zusammen?',pic:`<div class="patt">${l.map((x,i)=>shp(x,i,r(0,3)*15,150)).join('')}</div>`,big:'?',ans:n,sol:`${l.map(x=>e[x]).join(' + ')} = ${n}`,hint:'Ein Kreis hat keine Ecken. Fahr die anderen Formen mit dem Finger ab.'}},
 rot(){const l=shuf(Object.keys(PM)),a=r(0,3),turn=l[0]=='X'?0:(a+r(1,3))%4,ans=l[0]+turn;return{type:'choice',q:'Welche Figur ist die gleiche, nur gedreht?',pic:poly(l[0]+a+'g',190),ans,opts:shuf([ans,...l.slice(1,4).map(x=>x+r(0,3))]),draw:x=>poly(x,74),sol:'Gedreht sieht sie so aus.',hint:'Zähle die Kästchen und achte darauf, wo die Figur abknickt.'}},
 cubes(){let h,n;do{h=[0,1,2].map(()=>[0,0,0]);h[0][0]=r(2,3);for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i||j)h[i][j]=r(0,Math.min(i?h[i-1][j]:3,j?h[i][j-1]:3));n=h.flat().reduce((a,b)=>a+b)}while(n<5||n>15);const a=46,cu=(i,j,k)=>{const x=170+(i-j)*a*.87,y=150+(i+j)*a*.5-k*a,X=a*.87,Y=a*.5;return`<g class="orb" style="--i:${(i+j)*2+k*2}"><path d="M${x} ${y-a}L${x+X} ${y-a+Y} ${x} ${y-a+2*Y} ${x-X} ${y-a+Y}Z" fill="#ffe9ac"/><path d="M${x-X} ${y-a+Y}L${x} ${y-a+2*Y}V${y+2*Y}L${x-X} ${y+Y}Z" fill="#f0b43c"/><path d="M${x+X} ${y-a+Y}L${x} ${y-a+2*Y}V${y+2*Y}L${x+X} ${y+Y}Z" fill="#b87718"/><path d="M${x-X} ${y-a+Y}L${x} ${y-a+2*Y} ${x+X} ${y-a+Y}M${x} ${y-a+2*Y}V${y+2*Y}" stroke="#6b4210" stroke-width="1.500" fill="none"/></g>`};let s='';for(let d=0;d<5;d++)for(let i=0;i<3;i++){const j=d-i;if(j>=0&&j<3)for(let k=0;k<h[i][j];k++)s+=cu(i,j,k)}const c=[0,1,2].map(k=>h.flat().filter(x=>x>k).length).filter(Boolean);return{type:'pad',q:'Aus wie vielen Würfeln ist das gebaut? Unter jedem Würfel steht wieder einer.',pic:`<svg width="340" height="300" viewBox="20 0 300 300" role="img" aria-label="Würfelgebäude">${s}</svg>`,big:'?',unit:'Würfel',ans:n,sol:`Von unten nach oben: ${c.join(' + ')} = ${n}`,hint:`Zähle Schicht für Schicht. Ganz unten liegen ${c[0]}.`}},
 ruler(){const a=Math.random()<.5?0:r(1,4),b=a+r(3,8),q=46,X=n=>20+n*q,e=X(b),z=X(a);return{type:'pad',q:a?'Achtung, der Stift liegt nicht bei 0. Wie lang ist er?':'Wie lang ist der Stift?',pic:`<svg width="620" height="190" viewBox="0 0 ${40+12*q} 178" role="img" aria-label="Stift auf einem Lineal"><path d="M${z} 30H${e-40}L${e} 47 ${e-40} 64H${z}Z" fill="#ff9fb0"/><path d="M${z} 30H${e-40}V41H${z}Z" fill="#ffd0d8"/><path d="M${e-40} 30 ${e} 47 ${e-40} 64Z" fill="#ffe6c4"/><path d="M${e-13} 41.500 ${e} 47 ${e-13} 52.500Z" fill="#ff5a3c"/><path d="M${z} 30h16v34h-16Z" fill="#7fdccb"/><path d="M${z} 66V84M${e} 50V84" stroke="#fff" stroke-width="2" stroke-dasharray="4 4"/><rect x="0" y="84" width="${40+12*q}" height="86" rx="12" fill="#fff1cf"/>${Array.from({length:121},(_,i)=>`<path d="M${20+i*q/10} 84v${i%10?i%5?12:19:28}" stroke="#1d2348" stroke-width="${i%10?1.100:2.600}"/>`).join('')}${Array.from({length:13},(_,i)=>`<text x="${X(i)}" y="142" text-anchor="middle" font-family="Lexend,sans-serif" font-weight="600" font-size="25" fill="#1d2348">${i}</text>`).join('')}</svg>`,big:'?',unit:'Zentimeter',ans:b-a,sol:a?`Von ${a} bis ${b} sind es ${b} − ${a} = ${b-a} cm`:`Er reicht von 0 bis ${b}: ${b} cm`,hint:a?`Er fängt bei ${a} an und hört bei ${b} auf.`:'Lies ab, bei welcher Zahl die Spitze liegt.'}},
 meter(){const n=r(2,18)*5,t=pick([['Ein Seil ist 1 Meter lang. A Zentimeter werden abgeschnitten. Wie viele Zentimeter bleiben?',100-n,`100 − ${n} = ${100-n} cm`],['Ein Wurm ist A Zentimeter weit gekrochen. Wie viele Zentimeter fehlen noch bis 1 Meter?',100-n,`${n} + ${100-n} = 100 cm`]]);return{type:'pad',q:t[0].replace(/\bA\b/,n),big:'?',unit:'Zentimeter',ans:t[1],sol:t[2],hint:'1 Meter sind 100 Zentimeter.'}}
});
const L=(id,n,sk,...g)=>({id,n,sk,g}),SEQ=(...a)=>Object.assign(L(...a),{seq:1});
const f20=any(F.add20,F.sub20),fE=any(F.addE,F.subE),fC=any(F.addC,F.subC),s25=[2,5,10],lo=[2,3,4,5],mA=F.mul([2,3,4,5,6,7,8,9]),dA=F.div([2,3,4,5,6,7,8,9]),mL=F.mul(lo),dL=F.div(lo);
const W=[
{n:'Tiefsee',t:'Plus und Minus bis 100',l:[
 L('a1','Aufwärmen','plus20',K.choice(f20),K.gap(F.add20),G.sum(11,18),K.pairs(f20),K.pad(F.sub20),K.tf(f20)),
 L('a2','Zahlen bis 100','zahlen',G.line(0,100),G.order,G.blocks,G.riddle,G.seq([2,3,4,5,10]),G.nb),
 L('a3','Über den Zehner','rechnen100',K.choice(F.addC),K.pad(F.addC),K.pairs(F.addC),K.cmp(F.addC),K.gap(F.addE),K.story(F.addC)),
 L('a4','Minus bis 100','rechnen100',K.choice(F.subE),K.pad(F.subC),K.gap(F.subE),K.story(F.subC),K.tf(F.subC),K.pairs(F.subC)),
 L('a5','Umkehraufgaben','umkehr',K.inv(fC),K.gap(fE),K.think(fE),K.op(fC),K.inv(f20),K.pad(fC)),
 L('a6','Großer Tauchgang','mix',G.wall(14),K.inv(fC),G.chain,G.symbols,K.story(fC),K.cmp(fC),G.mirror,G.order,K.pairs(fC))]},
{n:'Küste',t:'Malnehmen entdecken',l:[
 SEQ('b1','Gleiche Gruppen','mal',G.info('Malnehmen ist schnelles Plus','3 Reihen mit je 4 Punkten: 4 + 4 + 4. Kürzer schreibt man 3 · 4 und sagt „3 mal 4“.',()=>dots(3,4)),G.groups([3,4]),G.groups([3,4,5]),G.arr([2,3,4,5]),G.groups([4,5]),K.choice(F.mul([2,5])),G.arr([3,4,5]),K.story(F.mul([2,3])),K.gap(F.mul([2,5]))),
 SEQ('b2','Punktefelder','mal',G.field([3,4,5]),G.arr([2,3,4,5]),G.field([4,5,6]),G.fieldN,K.choice(mL),G.field([6,7,8]),G.fieldN,K.pad(mL)),
 SEQ('b3','Große Sprünge','mal',G.hops([2]),G.seq([2,5,10]),G.hops([5]),G.row([2,5]),G.size([3,4,5]),G.hops([10]),G.seq([3,4]),G.size([2,4,6])),
 L('b4','2er, 5er, 10er','mal',K.choice(F.mul(s25)),K.pairs(F.mul(s25)),G.row(s25),K.pad(F.mul(s25)),K.gap(F.mul(s25)),G.hops(s25)),
 SEQ('b5','Tauschaufgaben','mal',G.info('Drehen ändert nichts','3 Reihen mit je 5 sind genauso viele Punkte wie 5 Reihen mit je 3. Nimm immer die Aufgabe, die dir leichter fällt.',()=>dots(3,5)),G.turn([3,4,5]),G.turn([4,5,6]),K.choice(mL),G.turn([5,7,8]),K.pairs(mL),G.fieldN,K.gap(mL),K.tf(mL)),
 L('b6','Brandung','mix',G.pattern,G.fieldN,K.story(mL),K.pairs(mL),G.row(lo),K.gap(mL),G.size(lo),K.op(any(mL,fE)),K.cmp(mL))]},
{n:'Dschungel',t:'Teilen entdecken',l:[
 SEQ('c1','Gerecht verteilen','geteilt',G.info('Teilen heißt gerecht verteilen','12 Punkte auf 3 Reihen verteilt: In jeder Reihe liegen 4. Man schreibt 12 : 3 = 4 und sagt „12 geteilt durch 3“.',()=>dots(3,4)),G.share,G.share,K.story(F.div([2,3])),G.share,K.choice(F.div([2,5])),K.pad(F.div([2,3])),K.pairs(F.div([2,5,10])),K.choice(F.div([3,4]))),
 SEQ('c2','Wie oft passt es?','geteilt',G.hops([3]),G.hops([4]),K.choice(F.div([2,5])),G.size([3,4,5]),K.pad(F.div([3,4])),G.hops([6]),K.tf(dL),G.size([4,6,7])),
 SEQ('c3','Mal und Geteilt','umkehr',G.info('Teilen macht Malnehmen rückgängig','4 · 5 = 20. Und zurück: 20 : 5 = 4. Kennst du die Malaufgabe, kennst du auch die Geteiltaufgabe.',()=>dots(4,5)),K.inv(mL),K.choice(dL),K.gap(mL),K.inv(dL),K.think(mL),K.pairs(dL),K.gap(dL),K.pad(dL)),
 L('c4','Aufgabenfamilien','umkehr',G.family(lo),K.inv(dL),K.op(any(mL,dL)),K.think(any(mL,dL)),G.family([3,4,6])),
 L('c5','Teilen üben','geteilt',K.choice(F.div([2,3,4,5,10])),K.pad(dL),K.pairs(dL),K.gap(dL),K.story(dL),K.cmp(dL)),
 L('c6','Lianenbrücke','mix',G.cubes,G.family([4,5,6]),G.size([4,5,6]),K.story(dL),K.op(any(mL,dL,fE)),G.machine,K.think(dL),K.pairs(dL),G.wall(20))]},
{n:'Wolken',t:'Das ganze Einmaleins',l:[
 L('d1','3er und 4er','mal',K.choice(F.mul([3,4])),G.row([3,4]),K.pairs(F.mul([3,4])),K.pad(F.mul([3,4])),K.gap(F.mul([3,4])),G.seq([3,4])),
 SEQ('d2','Clever zerlegen','mal',G.info('Schweres in Leichtes zerlegen','7 · 6 ist schwer. Aber 5 · 6 = 30 ist leicht und 2 · 6 = 12 auch. Zusammen sind das 42.',()=>dots(7,6,5)),G.split([3,4]),G.split([6]),K.pad(F.mul([3,4,6])),G.split([7]),K.choice(F.mul([6])),G.split([8]),K.pad(F.mul([6,7])),K.gap(F.mul([4,6]))),
 L('d3','6er und 7er','mal',K.choice(F.mul([6,7])),K.pairs(F.mul([6,7])),G.row([6,7]),G.split([6,7]),K.pad(F.mul([6,7])),K.gap(F.mul([6,7]))),
 L('d4','8er und 9er','mal',K.choice(F.mul([8,9])),K.pairs(F.mul([8,9])),G.row([8,9]),G.split([8,9]),K.pad(F.mul([8,9])),K.tf(F.mul([8,9]))),
 L('d5','Teilen bis 100','geteilt',K.choice(dA),K.pad(dA),K.pairs(dA),G.family([6,7,8]),K.gap(dA),K.story(dA)),
 L('d6','Über den Wolken','mix',K.inv(any(mA,dA)),G.split([6,7,8,9]),K.op(any(mA,dA)),K.think(any(mA,dA)),G.machine,K.pairs(any(mA,dA)),K.cmp(mA),K.pad(mA))]},
{n:'Weltall',t:'Knobeln, Uhr und Geld',l:[
 L('e1','Die Uhr','uhr',G.set([0,30]),G.read([0,15,30,45]),G.set([0,15,30,45]),G.word),
 L('e2','Geld','geld',G.pay(0),G.pay(1),G.count(1),G.change,G.count(0)),
 L('e3','Zahlenmaschine','knobeln',G.machine,G.symbols,G.chain,G.grow,G.riddle,G.wall(20)),
 L('e4','Geschichten','sach',K.story(fC),K.story(mA),G.change,K.story(dA),K.think(any(mA,dA))),
 SEQ('e5','Teilen mit Rest','geteilt',G.info('Manchmal bleibt etwas übrig','7 Punkte auf 2 Reihen: In jede Reihe passen 3, einer bleibt übrig. Man schreibt 7 : 2 = 3 Rest 1.',()=>NS(150,150,[0,1,2,3,4,5].map(i=>orb(26+i%3*42,26+(i>2)*42,15,0,i)).join('')+orb(26,126,15,2,9),'Zwei Reihen mit 3 Punkten und ein Punkt übrig')),G.rest,G.rest,K.choice(dA),G.rest,K.story(dA),G.rest,K.pad(dA),G.rest),
 L('e6','Bei den Sternen','mix',G.set([5,10,15,20,30,40,45,50]),G.symbols,G.pay(1),G.machine,G.family([6,7,8,9]),G.rest,K.story(any(mA,dA,fC)),G.wall(24))]},
{n:'Kristallplanet',t:'Formen, Spiegeln, Messen',l:[
 L('f1','Spiegelbilder','geo',G.mirror,G.rot,G.mirror),
 L('f2','Muster','geo',G.pattern,G.grow,G.pattern,G.seq([3,4,6])),
 L('f3','Formen','geo',G.shapes,G.corners,G.rot),
 L('f4','Würfelbauten','geo',G.cubes,G.rot,G.cubes,G.pattern),
 L('f5','Messen','geo',G.ruler,G.meter,G.ruler,K.cmp(F.addC)),
 L('f6','Kristallhöhle','mix',G.mirror,G.cubes,G.symbols,G.ruler,G.pattern,G.corners,G.machine,G.grow)]}
];
const ALL=W.flatMap((w,wi)=>w.l.map(l=>(l.w=wi,l)));
const SK={plus20:'Plus und Minus bis 20',minus20:'Minus bis 20',zahlen:'Zahlen bis 100',rechnen100:'Rechnen bis 100',umkehr:'Umkehraufgaben',mal:'Malnehmen',geteilt:'Teilen',uhr:'Uhrzeit',geld:'Geld',sach:'Sachaufgaben',knobeln:'Knobeln',geo:'Formen und Messen',mix:'Gemischt'};
// Sternbilder: Name, 8 Punkte, Linien
const SB=Object.fromEntries(`a1|Der Fisch|8,50 30,30 58,32 74,48 94,28 94,70 58,68 30,68|01 12 23 34 45 53 36 67 70
a2|Der Anker|50,8 50,28 30,28 70,28 50,92 14,62 86,62 50,60|01 21 13 17 74 54 46
a3|Die Qualle|14,46 28,18 50,8 72,18 86,46 24,90 50,94 76,88|01 12 23 34 40 05 26 47
a4|Der Wal|6,52 24,28 56,26 78,44 96,20 92,56 60,74 22,72|01 12 23 34 45 56 67 70
a5|Das Seepferdchen|28,24 50,8 64,26 52,44 70,60 58,80 40,92 32,76|01 12 20 23 34 45 56 67
a6|Die Schatztruhe|12,40 22,16 78,16 88,40 88,84 12,84 50,40 50,58|01 12 23 34 45 50 06 63 67
b1|Die Muschel|50,82 10,46 24,18 50,8 76,18 90,46 38,95 62,95|01 12 23 34 45 50 02 03 04 06 67 70
b2|Das Segelboot|50,6 50,66 18,60 84,58 8,70 92,70 76,90 24,90|01 02 21 03 31 45 56 67 74
b3|Der Delfin|6,58 26,34 48,24 56,6 68,28 84,54 96,76 74,84|01 12 23 34 45 56 67 75
b4|Der Krebs|10,14 28,18 24,46 50,38 76,46 72,18 90,14 50,80|01 12 23 34 45 56 27 74
b5|Die Möwe|4,34 24,18 42,42 50,54 58,42 76,18 96,34 50,78|01 12 23 34 45 56 37
b6|Der Leuchtturm|34,92 42,36 32,30 50,6 68,30 58,36 66,92 50,20|01 12 23 34 45 56 60 24 37
c1|Das Blatt|50,95 50,68 20,52 26,22 50,4 74,22 80,52 50,36|01 12 23 34 45 56 61 17 74
c2|Der Frosch|28,18 72,18 12,46 88,46 28,70 72,70 8,90 92,90|01 02 13 24 35 45 46 57
c3|Der Schmetterling|50,30 50,74 14,12 8,46 26,86 86,12 92,46 74,86|01 02 23 30 14 43 05 56 60 17 76
c4|Der Papagei|40,10 60,16 66,40 60,64 74,94 44,66 34,40 20,24|01 12 23 34 45 56 60 07 76
c5|Die Schlange|8,82 26,64 44,80 62,62 48,42 66,26 84,30 95,12|01 12 23 34 45 56 67
c6|Die Maske|20,12 80,12 90,50 50,94 10,50 32,40 68,40 50,64|01 12 23 34 40 57 76
d1|Der Drachen|50,4 80,34 50,70 20,34 42,78 57,84 44,91 58,97|01 12 23 30 02 13 24 45 56 67
d2|Der Kranich|4,30 28,36 46,50 38,10 62,52 78,8 80,64 96,76|01 12 23 34 24 45 46 67
d3|Der Ballon|50,5 82,28 74,58 58,76 42,76 26,58 18,28 50,95|01 12 23 34 45 56 60 37 74
d4|Das Einhorn|90,4 68,24 46,16 26,36 18,90 54,90 58,58 86,64|01 12 23 34 45 56 67 71
d5|Das Schloss|10,92 10,30 32,46 50,8 68,46 90,30 90,92 50,68|01 12 23 34 45 56 60 27 74
d6|Der Wolkendrache|6,30 24,14 34,36 22,60 46,74 60,46 82,56 94,88|01 12 20 23 34 45 56 67
e1|Die Sanduhr|18,8 82,8 56,50 82,92 18,92 44,50 50,24 50,78|01 12 23 34 45 50 06 61 47 73
e2|Die Krone|10,84 6,24 30,50 50,10 70,50 94,24 90,84 50,72|01 12 23 34 45 56 67 70
e3|Der Roboter|28,30 72,30 78,66 22,66 50,8 50,30 36,94 64,94|01 12 23 30 45 36 27
e4|Das Buch|50,24 14,12 10,76 50,90 90,76 86,12 30,44 70,44|01 12 23 34 45 50 03 26 74
e5|Die Rakete|50,4 68,28 68,66 88,90 50,78 12,90 32,66 32,28|01 12 23 34 45 56 67 70 17
e6|Der Stern|50,4 61,37 96,50 61,63 50,96 39,63 4,50 39,37|01 12 23 34 45 56 67 70
f1|Der Spiegel|50,6 78,20 78,48 50,62 22,48 22,20 50,78 50,96|01 12 23 34 45 50 36 67
f2|Die Blume|50,38 50,8 80,26 72,58 28,58 20,26 50,76 50,96|01 02 03 04 05 12 45 06 67
f3|Der Diamant|26,14 74,14 94,40 50,92 6,40 36,40 64,40 50,14|07 71 12 23 34 40 45 56 62 53 63
f4|Der Würfel|50,6 88,26 88,70 50,92 12,70 12,26 50,48 50,28|01 12 23 34 45 50 56 61 63
f5|Die Waage|50,8 14,24 86,24 4,58 26,58 74,58 96,58 50,92|01 02 13 14 34 25 26 56 07
f6|Der Fuchs|18,8 34,34 66,34 82,8 90,52 50,92 10,52 50,62|01 12 23 34 45 56 60 17 27 75`.split('\n').map(z=>{const[id,n,p,e]=z.split('|');return[id,{n,p:p.split(' ').map(q=>q.split(',').map(Number)),e:e.split(' ').map(q=>[+q[0],+q[1]])}]}));
SB.free={n:'',p:[[4,60],[17,40],[30,58],[43,38],[57,56],[70,36],[83,56],[96,40]],e:[0,1,2,3,4,5,6].map(i=>[i,i+1])};

// Flaschenpost: jeden Tag ein Fundstück
const POST=['Eine Krake hat drei Herzen und blaues Blut.','Das Licht der Sonne braucht ungefähr 8 Minuten bis zu uns.','Bei den Seepferdchen bringen die Männchen die Babys zur Welt.','Auf dem Mond würdest du nur ein Sechstel wiegen. Du könntest dort riesige Sprünge machen.','Quallen gab es schon lange vor den Dinosauriern.','Eine Schönwetterwolke kann etwa 500 Tonnen wiegen. Das ist so viel wie 100 Elefanten.','Seesterne haben kein Gehirn. Und trotzdem finden sie ihr Futter.','Auf der Venus dauert ein Tag länger als ein ganzes Jahr.','Kolibris können rückwärts fliegen.','Ein Blauwal kann ungefähr 30 Meter lang werden. Er ist das größte Tier, das wir kennen.','Haie haben keine Knochen. Ihr Skelett ist aus Knorpel, so wie deine Ohren.','Auf dem Jupiter tobt ein Sturm, der größer ist als die ganze Erde.','Bienen bauen ihre Waben aus lauter Sechsecken. So sparen sie Wachs.','Delfine schlafen immer nur mit einer Hälfte ihres Gehirns.','Ein Blitz ist heißer als die Oberfläche der Sonne.','Große Papageien können über 50 Jahre alt werden.'];
