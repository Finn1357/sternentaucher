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
 pairs:fn=>()=>{const l=[];let i=0;while(l.length<4&&i++<200){const f=fn();if(!l.some(x=>x.c==f.c||str(x)==str(f)))l.push(f)}return{type:'pairs',q:'Finde die Paare: Aufgabe und Ergebnis.',pairs:l.map(f=>[str(f),String(f.c)]),sol:'',hint:''}},
 story:fn=>()=>{let f;do f=fn();while(f.c<2||f.b<2);const[s,u]=pick(ST[f.op]);return{type:'pad',q:s.replace(/\bA\b/,f.a).replace(/\bB\b/,f.b).replace(/\bN\b/,()=>S.pet),big:'?',ans:f.c,unit:u,sol:`${full(f)} ${u}`,hint:`Diese Rechnung passt: ${str(f)}.`}},
 cmp:fn=>()=>{const f=fn(),y=pick([f.c,f.c+r(1,3),Math.max(0,f.c-r(1,3))]),s=f.c<y?'<':f.c>y?'>':'=';return{type:'tiles',q:'Größer, kleiner oder gleich? Das offene Maul frisst die größere Zahl.',rows:[[f.a,f.op,f.b,{s},y]],tiles:['<','=','>'],sol:`${str(f)} ${s} ${y}`,hint:`Rechne zuerst ${str(f)}.`}}
};
// Eigene Aufgabenarten
const G={
 frame(){const a=r(2,9);return{type:'choice',q:'Wie viele fehlen noch bis 10?',pic:frame(a),big:`${a} + ? = 10`,ans:10-a,opts:shuf([10-a,...near(10-a)]),sol:`${a} + ${10-a} = 10`,hint:'Zähle die leeren Felder.'}},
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
 arr(s){return()=>{const b=pick(s),a=r(2,Math.min(6,10)),ok=`${a} · ${b}`,o=new Set([ok]);while(o.size<4){const x=r(1,7),y=pick([b,b+1,Math.max(1,b-1)]);if(x*y!=a*b)o.add(`${x} · ${y}`)}return{type:'choice',q:'Welche Malaufgabe passt zum Bild?',pic:dots(a,b),ans:ok,opts:shuf([...o]),sol:`${a} Reihen mit je ${b}: ${ok} = ${a*b}`,hint:'Zähle erst die Reihen. Dann zähle, wie viele in einer Reihe sind.'}}},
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
const frame=n=>`<svg width="300" height="124" viewBox="0 0 300 124" role="img" aria-label="Zehnerfeld mit ${n} Kugeln">${Array.from({length:10},(_,i)=>{const x=5+i%5*58,y=5+(i>4)*58;return`<rect x="${x}" y="${y}" width="54" height="54" rx="12" fill="#fff"/>`+(i<n?`<circle cx="${x+27}" cy="${y+27}" r="19" fill="#e5402f"/><circle cx="${x+20}" cy="${y+20}" r="5" fill="#ffb3a8"/>`:'')}).join('')}</svg>`;
const blocks=n=>{const z=Math.floor(n/10),e=n%10,w=z*24+30+66;return`<svg width="${w*1.15}" height="176" viewBox="0 0 ${w} 153" role="img" aria-label="Stangen und Würfel">${Array.from({length:z},(_,i)=>Array.from({length:10},(_,j)=>`<rect x="${i*24+2}" y="${j*15+2}" width="18" height="14" rx="3" fill="#0d7f94"/>`).join('')).join('')}${Array.from({length:e},(_,i)=>`<rect x="${z*24+24+i%3*22}" y="${134-Math.floor(i/3)*22}" width="18" height="18" rx="4" fill="#e5402f"/>`).join('')}</svg>`};
const dots=(a,b)=>`<svg width="${b*34+8}" height="${a*34+8}" viewBox="0 0 ${b*34+8} ${a*34+8}" role="img" aria-label="Punkte in Reihen">${Array.from({length:a*b},(_,i)=>`<circle cx="${21+i%b*34}" cy="${21+Math.floor(i/b)*34}" r="13" fill="#e5402f"/><circle cx="${17+i%b*34}" cy="${17+Math.floor(i/b)*34}" r="4" fill="#ffb3a8"/>`).join('')}</svg>`;
const clock=(t,w=290)=>{const m=t%60,A=(d,q)=>`${(120+q*Math.sin(d*Math.PI/180)).toFixed(1)} ${(120-q*Math.cos(d*Math.PI/180)).toFixed(1)}`;return`<svg class="clock" width="${w}" viewBox="0 0 240 240" role="img" aria-label="Uhr"><circle cx="120" cy="120" r="116" fill="#0d7f94"/><circle cx="120" cy="120" r="102" fill="#fff"/>${Array.from({length:60},(_,i)=>`<path d="M${A(i*6,99)}L${A(i*6,i%5?94:89)}" stroke="#12324a" stroke-width="${i%5?1.5:4}"/>`).join('')}${Array.from({length:12},(_,i)=>{const[x,y]=A((i+1)*30,74).split(' ');return`<text x="${x}" y="${+y+9}" text-anchor="middle" font-family="Grandstander,sans-serif" font-weight="800" font-size="23" fill="#12324a">${i+1}</text>`}).join('')}<path d="M120 120L${A(t*.5,52)}" stroke="#e5402f" stroke-width="13" stroke-linecap="round"/><path d="M120 120L${A(m*6,86)}" stroke="#12324a" stroke-width="8" stroke-linecap="round"/><circle cx="120" cy="120" r="10" fill="#ffcb30"/></svg>`};
const coin=(v,eu,tag='button')=>{const c=eu?(v<3?'e'+v:'n'):v<10?'c':'g';return`<${tag} class="coin ${c}" data-v="${v}" style="display:inline-grid;place-items:center;${c=='n'?'background:'+({5:'#c3ccc6',10:'#f2a48f',20:'#8fb9ea'})[v]:''}">${v} ${eu?'€':'ct'}</${tag}>`};

const L=(id,n,i,sk,...g)=>({id,n,i,sk,g});
const T=(id,...g)=>L(id,'Schatztruhe','T','mix',...g);
const f20=any(F.add20,F.sub20),fE=any(F.addE,F.subE),fC=any(F.addC,F.subC),s25=[2,5,10],s34=[3,4],s69=[6,7,8,9],mA=F.mul([2,3,4,5,6,7,8,9,10]),dA=F.div([2,3,4,5,6,7,8,9,10]);
const W=[
{n:'Tiefsee',t:'Plus und Minus bis 20',c:'#0b5f7c',tint:'#cdf0f1',bg:'linear-gradient(#1fb0bb,#0b6a86 45%,#063b57)',l:[
 L('a1','Freunde der 10','10','plus20',G.frame,K.gap(F.ten),G.sum(10,10),K.choice(F.add10),K.pairs(F.add10),G.line(0,20)),
 L('a2','Plus bis 20','+','plus20',K.choice(F.add20),K.gap(F.add20),K.pairs(F.add20),K.pad(F.add20),K.tf(F.add20),G.sum(11,18)),
 L('a3','Minus bis 20','−','minus20',K.choice(F.sub20),K.pad(F.sub20),K.tf(F.sub20),K.pairs(F.sub20),K.story(F.sub20),K.gap(F.sub20)),
 L('a4','Umkehraufgaben','⇄','umkehr',K.inv(F.add20),K.gap(f20),K.think(f20),K.op(f20),K.inv(F.sub20)),
 L('a5','Doppelt und halb','2x','plus20',K.choice(F.dbl),G.half,K.pairs(F.dbl),K.tf(F.dbl),K.pad(F.dbl)),
 T('a6',G.wall(5),K.inv(f20),K.story(f20),G.sum(12,18),K.cmp(f20),K.pad(f20),K.pairs(f20))]},
{n:'Muschelstrand',t:'Zahlen bis 100',c:'#ffd98a',tint:'#fff0c4',bg:'linear-gradient(#ffc766,#ffe3a3 55%,#ffd98a)',l:[
 L('b1','Zehner und Einer','Z E','zahlen',G.blocks,G.ze,G.riddle,G.cmpN),
 L('b2','Zahlenstrahl','0–9','zahlen',G.line(0,100),G.nb,G.line(0,20),G.order),
 L('b3','Größer, kleiner','< >','zahlen',G.cmpN,G.order,K.cmp(F.tens),G.nb),
 L('b4','Gerade, ungerade','2 4','zahlen',G.even,G.nb,G.seq([2,5,10]),G.cmpN),
 L('b5','Zahlenreihen','…','zahlen',G.seq([2,3,4,5,10]),G.line(0,100),G.order,G.riddle),
 T('b6',G.riddle,G.order,G.blocks,G.even,G.line(0,100),G.seq([2,3,4,5,10]),G.ze)]},
{n:'Dschungel',t:'Rechnen bis 100',c:'#1d8a50',tint:'#d9f4cd',bg:'linear-gradient(#9fe08a,#4cbc68 40%,#1d8a50)',l:[
 L('c1','Mit Zehnern','20','rechnen100',K.choice(F.tens),K.pad(F.tensSub),K.gap(F.tens),K.pairs(any(F.tens,F.tensSub)),K.tf(F.tensSub)),
 L('c2','Plus bis 100','+','rechnen100',K.choice(F.addE),K.pad(F.addE),K.gap(F.addE),K.story(F.addE),K.tf(F.addE)),
 L('c3','Über den Zehner','+ +','rechnen100',K.choice(F.addC),K.pad(F.addC),K.pairs(F.addC),K.cmp(F.addC),K.story(F.addC)),
 L('c4','Minus bis 100','−','rechnen100',K.choice(F.subE),K.pad(F.subE),K.choice(F.subC),K.gap(F.subE),K.story(F.subC),K.tf(F.subC)),
 L('c5','Zahlenmauern','⇄','umkehr',G.wall(14),K.inv(fC),K.think(fE),K.op(fC),K.gap(fE)),
 T('c6',G.wall(20),K.inv(fC),K.pad(fC),K.story(fC),G.chain,K.cmp(fE),K.pairs(fC))]},
{n:'Wolkenland',t:'Mal und Geteilt',c:'#a5dcf7',tint:'#dcf2ff',bg:'linear-gradient(#ffb9a3,#ffdcc4 35%,#a5dcf7)',l:[
 L('d1','Malnehmen','·','mal',G.arr([2,3,4,5]),K.choice(F.mul([2,5])),G.arr([2,3,5,6]),G.row([2,5]),K.story(F.mul([2,3]))),
 L('d2','2er, 5er, 10er','2 5','mal',K.choice(F.mul(s25)),K.pairs(F.mul(s25)),G.row(s25),K.pad(F.mul(s25)),K.gap(F.mul(s25)),G.seq(s25)),
 L('d3','3er und 4er','3 4','mal',K.choice(F.mul(s34)),G.row(s34),G.arr(s34),K.pairs(F.mul(s34)),K.pad(F.mul(s34)),K.tf(F.mul(s34))),
 L('d4','Gerecht teilen',':','geteilt',G.share,K.choice(F.div([2,3,5])),K.story(F.div([2,3,4,5])),K.pairs(F.div([2,3,5,10])),K.pad(F.div([2,5,10]))),
 L('d5','6er bis 9er','6–9','mal',K.choice(F.mul(s69)),K.pairs(F.mul(s69)),G.row(s69),K.pad(F.mul(s69)),K.gap(F.mul(s69))),
 T('d6',K.inv(any(mA,dA)),G.share,K.think(any(F.mul([2,3,4,5]),dA)),K.op(any(mA,dA)),K.pad(mA),K.pairs(dA),K.story(dA))]},
{n:'Weltall',t:'Uhr, Geld und Knobeln',c:'#5d3a94',tint:'#e8deff',bg:'linear-gradient(#17103d,#332066 50%,#6a429f 85%,#a665ad)',l:[
 L('e1','Volle und halbe','3:30','uhr',G.set([0,30]),G.read([0,30]),G.set([0,30]),G.word),
 L('e2','Viertelstunden','3:15','uhr',G.set([0,15,30,45]),G.read([0,15,30,45]),G.word),
 L('e3','Cent','ct','geld',G.pay(0),G.count(0),G.cmpN,K.story(fE)),
 L('e4','Euro','€','geld',G.pay(1),G.count(1),G.change),
 L('e5','Geschichten','?','sach',K.story(fC),K.story(mA),G.change,K.story(dA),K.think(fC)),
 T('e6',G.set([5,10,15,20,30,40,45,50]),G.pay(1),G.chain,G.wall(20),K.inv(any(mA,fC)),K.story(any(mA,dA,fC)),G.riddle)]}
];
const ALL=W.flatMap((w,wi)=>w.l.map(l=>(l.w=wi,l)));
const SK={plus20:'Plus bis 20',minus20:'Minus bis 20',umkehr:'Umkehraufgaben',zahlen:'Zahlen bis 100',rechnen100:'Rechnen bis 100',mal:'Malnehmen',geteilt:'Teilen',uhr:'Uhrzeit',geld:'Geld',sach:'Sachaufgaben',mix:'Schatztruhen'};
