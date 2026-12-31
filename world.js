// Die lebendige Welt hinter allem: ein Bild von Höhe 0 (Meeresgrund) bis 5 (Weltall).
// World.cam ist die Kamerahöhe. Karte und Aufgaben bewegen nur diese Kamera.
const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const World=(()=>{
 const cv=document.getElementById('sky'),g=cv.getContext('2d'),TAU=Math.PI*2;
 let w=0,h=0,H=1000,t=0,cam=.5,tw=null,zoom=1,zt=1,last=0;const sparks=[];
 const rgb=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16)),mixc=(a,b,p)=>a.map((v,i)=>v+(b[i]-v)*p),css=(c,a=1)=>`rgba(${c.map(Math.round)},${a})`;
 // Himmelsfarben nach Höhe
 const SKY=[[0,'#020b18'],[.3,'#052440'],[.65,'#0a5674'],[.9,'#1f9aa3'],[1,'#7fe0cc'],[1.001,'#ffe2ad'],[1.12,'#ffd09a'],[1.4,'#f9a488'],[1.7,'#b98a9c'],[1.95,'#4f8a86'],[2.15,'#17564f'],[2.55,'#2a8263'],[2.9,'#a4cf8c'],[3.08,'#ffdcae'],[3.4,'#f7a99a'],[3.75,'#a272b4'],[4.05,'#443087'],[4.4,'#1a1550'],[4.85,'#0b0a2c'],[5.05,'#1d1248'],[5.3,'#6a2f7e'],[5.55,'#e27a94'],[5.72,'#ffc29a'],[5.95,'#8d6ac0'],[6.3,'#1b1546']].map(([a,c])=>[a,rgb(c)]);
 const at=A=>{for(let i=1;i<SKY.length;i++)if(A<=SKY[i][0]){const[a,b]=[SKY[i-1],SKY[i]];return mixc(a[1],b[1],Math.max(0,(A-a[0])/(b[0]-a[0])))}return SKY.at(-1)[1]};
 const hash=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)},no=(x,s=0)=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return hash(i+s*57)*(1-u)+hash(i+1+s*57)*u};
 const Y=(A,p=1)=>h/2-(A-cam)*H*p,seen=(A,p,m=.6)=>Math.abs(A-cam)*H*p<h/2+m*H;
 const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
 // weicher Lichtfleck, einmal gerendert
 const glowC={};function glow(x,y,r,c,a=1){let s=glowC[c];if(!s){s=glowC[c]=document.createElement('canvas');s.width=s.height=128;const q=s.getContext('2d'),d=q.createRadialGradient(64,64,0,64,64,64),k=rgb(c);d.addColorStop(0,css(k,1));d.addColorStop(.25,css(k,.45));d.addColorStop(1,css(k,0));q.fillStyle=d;q.fillRect(0,0,128,128)}g.globalAlpha=clamp(a);g.drawImage(s,x-r,y-r,r*2,r*2);g.globalAlpha=1}
 function ridge(y,amp,sc,seed,c){g.beginPath();g.moveTo(-60,h+80);for(let x=-60;x<=w+60;x+=18)g.lineTo(x,y-amp*(no(x/sc,seed)*.7+no(x/sc*2.7,seed+3)*.3));g.lineTo(w+60,Math.max(h,y)+80);g.fillStyle=c;g.fill()}
 function frond(x,y,len,wd,ph,c,lean=0){ // Seetang, schwingt
  const n=9,P=[];for(let i=0;i<=n;i++){const f=i/n;P.push([x+lean*len*f*f+Math.sin(t*.8+ph+f*3)*len*.09*f,y-len*f])}
  g.beginPath();P.forEach(([a,b],i)=>g.lineTo(a-wd*(1-i/n)*(.7+.3*Math.sin(i*2.2+ph)),b));P.reverse().forEach(([a,b],i)=>g.lineTo(a+wd*(i/n)*(.7+.3*Math.cos(i*2.2+ph)),b));g.fillStyle=c;g.fill()}
 function coral(x,y,s,seed,c,tip){const br=(x,y,a,l,d)=>{const X=x+Math.cos(a)*l,Y2=y+Math.sin(a)*l;g.lineWidth=Math.max(2,d*s*.05);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+(X-x)*.3,y+(Y2-y)*.7,X,Y2);g.stroke();if(d>1){br(X,Y2,a-.32-hash(seed+d)*.35,l*.74,d-1);br(X,Y2,a+.3+hash(seed+d+9)*.35,l*.74,d-1)}else if(tip)glow(X,Y2,s*.08,tip,.5+.3*Math.sin(t*1.5+X))};g.strokeStyle=c;g.lineCap='round';br(x,y,-Math.PI/2,s*.36,4)}
 function fish(x,y,s,dir,c,wag){g.save();g.translate(x,y);g.scale(dir*s,s);g.beginPath();g.moveTo(10,0);g.quadraticCurveTo(2,-6,-8,-1);g.lineTo(-14,-5+wag*3);g.quadraticCurveTo(-11,0,-14,5+wag*3);g.lineTo(-8,1);g.quadraticCurveTo(2,6,10,0);g.fillStyle=c;g.fill();g.restore()}
 function whale(x,y,s,c,belly){g.save();g.translate(x,y);g.rotate(Math.sin(t*.35)*.05);g.scale(s,s);const q=Math.sin(t*.9)*12;g.beginPath();g.moveTo(150,6);g.bezierCurveTo(150,-34,86,-52,20,-46);g.bezierCurveTo(-40,-40,-96,-18,-140,-6+q*.4);g.bezierCurveTo(-160,-20+q,-184,-30+q,-198,-26+q);g.bezierCurveTo(-184,-8+q,-184,8+q,-196,24+q);g.bezierCurveTo(-176,20+q,-156,14+q,-138,6+q*.4);g.bezierCurveTo(-80,26,0,44,70,40);g.bezierCurveTo(120,38,150,26,150,6);g.fillStyle=c;g.fill();g.beginPath();g.moveTo(148,12);g.bezierCurveTo(100,20,40,24,-30,18);g.bezierCurveTo(10,38,60,44,96,38);g.bezierCurveTo(130,34,146,24,148,12);g.fillStyle=belly;g.fill();g.beginPath();g.moveTo(52,24);g.quadraticCurveTo(34,70+q,-6,82+q);g.quadraticCurveTo(4,48,16,24);g.fillStyle=c;g.fill();g.fillStyle='#e8fbff';g.beginPath();g.arc(112,2,3,0,TAU);g.fill();g.restore()}
 function jelly(x,y,s,c){const p=Math.sin(t*1.4+x),r=s*(1+p*.07);glow(x,y,s*2.6,c,.4);g.strokeStyle=css(rgb(c),.5);g.lineWidth=2;for(let i=-3;i<=3;i++){g.beginPath();g.moveTo(x+i*s*.22,y+s*.2);for(let k=1;k<7;k++)g.lineTo(x+i*s*.22+Math.sin(t*1.6+k*.8+i)*s*.1*k*.5,y+s*.2+k*s*(.24-p*.02));g.stroke()}
  const d=g.createLinearGradient(0,y-s,0,y+s*.4);d.addColorStop(0,'rgba(255,255,255,.85)');d.addColorStop(1,css(rgb(c),.35));g.fillStyle=d;g.beginPath();g.moveTo(x-r,y+s*.25);g.bezierCurveTo(x-r,y-s*1.1,x+r,y-s*1.1,x+r,y+s*.25);for(let i=0;i<4;i++)g.quadraticCurveTo(x+r-(i+.5)*r/2,y+s*.42,x+r-(i+1)*r/2,y+s*.25);g.fill()}
 function bird(x,y,s,c,ph){const f=Math.sin(t*5+ph)*.7*(.6+.4*Math.sin(t*.7+ph));g.strokeStyle=c;g.lineWidth=s*.16;g.lineCap='round';g.beginPath();g.moveTo(x-s,y-s*f*.6);g.quadraticCurveTo(x-s*.4,y-s*.35-s*f*.2,x,y);g.quadraticCurveTo(x+s*.4,y-s*.35-s*f*.2,x+s,y-s*f*.6);g.stroke()}
 function palm(x,y,s,dir,c){g.strokeStyle=c;g.lineCap='round';g.lineWidth=s*.055;const X=x+dir*s*.3,T=y-s;g.beginPath();g.moveTo(x,y+20);g.quadraticCurveTo(x-dir*s*.05,y-s*.5,X,T);g.stroke();g.fillStyle=c;for(let i=0;i<9;i++){const a=-Math.PI/2+(i-4)*.52+Math.sin(t*.7+i)*.05,l=s*(.5+.1*hash(i)),ex=X+Math.cos(a)*l,ey=T+Math.sin(a)*l*.7+Math.abs(i-4)*s*.055+s*.06;g.beginPath();g.moveTo(X,T);g.quadraticCurveTo(X+Math.cos(a)*l*.5,T+Math.sin(a)*l*.75-s*.08,ex,ey);g.quadraticCurveTo(X+Math.cos(a)*l*.45,T+Math.sin(a)*l*.5+s*.02,X,T+s*.03);g.fill()}}
 function leaf(x,y,l,a,c,vein){g.save();g.translate(x,y);g.rotate(a+Math.sin(t*.6+x*.01+y*.02)*.05);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(l*.2,-l*.34,l*.7,-l*.32,l,0);g.bezierCurveTo(l*.7,l*.26,l*.2,l*.3,0,0);g.fillStyle=c;g.fill();if(vein){g.strokeStyle=vein;g.lineWidth=l*.012;g.beginPath();g.moveTo(0,0);g.lineTo(l*.94,0);for(let i=1;i<6;i++){g.moveTo(l*i*.15,0);g.lineTo(l*(i*.15+.12),-l*.15);g.moveTo(l*i*.15,0);g.lineTo(l*(i*.15+.12),l*.13)}g.stroke()}g.restore()}
 function trunk(x,wd,seed,c,p){g.beginPath();g.moveTo(x-wd,-20);for(let y=-20;y<=h+20;y+=40)g.lineTo(x-wd*(.8+.35*no((y+cam*H*p)/150,seed)),y);for(let y=h+20;y>=-20;y-=40)g.lineTo(x+wd*(.8+.35*no((y+cam*H*p)/150,seed+4)),y);g.fillStyle=c;g.fill()}
 function cloud(x,y,s,seed,top,bot){const d=g.createLinearGradient(0,y-s*.55,0,y+s*.3);d.addColorStop(0,top);d.addColorStop(1,bot);g.fillStyle=d;g.beginPath();for(let i=0;i<9;i++){const u=(i-4)/4,r=s*(.2+.2*hash(seed+i))*(1.15-u*u*.65),X=x+u*s*1.15,Y1=y-r*.35;g.moveTo(X+r,Y1);g.arc(X,Y1,r,0,TAU)}g.rect(x-s*1.05,y-s*.06,s*2.1,s*.16);g.fill()}
 function island(x,y,s,c1,c2,leafc){g.save();g.translate(x,y+Math.sin(t*.5+x)*8);g.fillStyle='rgba(255,255,255,.55)';g.beginPath();const fx=s*.42;g.moveTo(fx-s*.05,-2);for(let i=0;i<8;i++)g.lineTo(fx-s*.05-Math.sin(t*3+i)*2,i*s*.14);for(let i=7;i>=0;i--)g.lineTo(fx+s*.04+Math.sin(t*3+i+1)*2,i*s*.14);g.fill();const d=g.createLinearGradient(-s,0,s,s);d.addColorStop(0,c1);d.addColorStop(1,c2);g.fillStyle=d;g.beginPath();g.moveTo(-s,0);g.quadraticCurveTo(-s*.7,s*.3,-s*.35,s*.42);g.lineTo(-s*.12,s*.86);g.lineTo(s*.12,s*.5);g.lineTo(s*.34,s*.6);g.quadraticCurveTo(s*.8,s*.25,s,0);g.closePath();g.fill();g.fillStyle=leafc;g.beginPath();g.ellipse(0,0,s*1.02,s*.13,0,0,TAU);g.fill();for(const[a,b]of[[-.55,.42],[-.2,.62],[.15,.36]]){g.fillRect(a*s-s*.02,-b*s*.6,s*.04,b*s*.6);for(let i=0;i<5;i++){g.beginPath();g.arc(a*s+Math.cos(i*1.26)*b*s*.2,-b*s*.72+Math.sin(i*1.26)*b*s*.15,b*s*.23,0,TAU);g.fill()}}g.restore()}
 function star(x,y,r,a){g.globalAlpha=a;g.fillStyle='#fff6d8';g.beginPath();for(let i=0;i<8;i++){const q=i%2?r*.28:r,b=i*Math.PI/4;g.lineTo(x+Math.cos(b)*q,y+Math.sin(b)*q)}g.fill();g.globalAlpha=1}
 function shafts(x0,y0,n,len,c,a,lean){g.save();g.globalCompositeOperation='lighter';for(let i=0;i<n;i++){const x=x0+(i/n)*w*1.1+Math.sin(t*.16+i*2)*50,wd=30+70*hash(i+3),al=a*(.45+.55*Math.sin(t*.35+i*1.7)**2),d=g.createLinearGradient(0,y0,0,y0+len);d.addColorStop(0,css(c,al));d.addColorStop(1,css(c,0));g.fillStyle=d;g.beginPath();g.moveTo(x,y0);g.lineTo(x+wd,y0);g.lineTo(x+wd*2.3+lean,y0+len);g.lineTo(x-wd*.6+lean,y0+len);g.fill()}g.restore()}

 function sea(){
  const near=clamp((cam-.15)/.8);shafts(-w*.05,Math.max(-40,Y(1)),8,h*.95,[150,240,230],.06+.12*near,-w*.1);
  if(seen(.72,.5))whale(((t*16+w*.2)%(w+900))-450,Y(.74,.5),clamp(w/950,.55,1.25),css(mixc(at(.5),[4,20,40],.35),.75),css(mixc(at(.75),[190,240,240],.18),.6));
  const dk=(p)=>css(mixc(at(clamp(cam,.2,.8)),[1,10,24],p));
  if(seen(0,.55,.9)){ridge(Y(.06,.5),h*.24,240,1,dk(.4));for(let i=0;i<7;i++)frond(w*(i/6)+30,Y(-.02,.55),h*.24*(.6+hash(i)),10,i*2,dk(.5));ridge(Y(.04,.72),h*.17,190,5,dk(.65))}
  // Schwarm
  if(seen(.6,.8)){const c=css(mixc(at(.9),[255,214,140],.55),.95);for(let i=0;i<26;i++){const u=t*.22+hash(i)*.7,X=w*.5+Math.cos(u)*w*.46+(hash(i+40)-.5)*170,dx=-Math.sin(u);fish(X,Y(.62,.8)+Math.sin(u*2)*h*.12+(hash(i+80)-.5)*120,.75+hash(i)*.7,dx>0?1:-1,c,Math.sin(t*9+i))}}
  [[.09,.42,30,'#ff9ecb'],[.9,.66,42,'#8fd8ff'],[.84,.3,24,'#ffc27a'],[.14,.86,26,'#b7a6ff']].forEach(([x,A,s,c],i)=>{if(seen(A,.9))jelly(w*x+Math.sin(t*.25+i*2)*26,Y(A,.9)+Math.sin(t*.5+i)*22,s*clamp(w/800,.7,1.35),c)});
  if(seen(0,1,.8)){const y=Y(.02,1.02),k=clamp(w/900,.6,1.3);for(let i=0;i<5;i++){coral(w*[.05,.2,.79,.93,.62][i],y-h*.02,150*k*(.7+.5*hash(i+2)),i*7,['#a4365c','#7a3f8e','#b3553f','#8a2f62','#4b4f97'][i],['#ffb3c9','#dcb0ff','#ffd2a0','#ffa6c4','#b5c8ff'][i])}
   [[-.01,.5],[.035,.36],[.075,.25],[.985,.55],[.94,.34],[.9,.22]].forEach(([x,l],i)=>frond(w*x,y+h*.05,h*l,15*k,i*1.7,['#0b4a4b','#0e5f56','#0a3d47'][i%3],x<.5?.12:-.12));ridge(y+h*.05,h*.13,150,9,'#020d1b');}
  for(let i=0;i<44;i++){const X=(hash(i)*w+Math.sin(t*.2+i)*30),yy=((hash(i+50)*h*1.2-t*(6+hash(i)*14)+cam*H*.9)%(h*1.1)+h*1.1)%(h*1.1),al=(.25+.5*Math.sin(t+i*2)**2)*clamp(yFade(yy));if(al>.02)glow(X,yy,3+hash(i+9)*7,i%4?'#9af0e6':'#ffe2a0',al)}
 }
 const yFade=y=>(y-Y(1))/90;
 function surface(){const y=Y(1);if(y<-60||y>h+60)return;for(let k=0;k<3;k++){g.beginPath();g.moveTo(0,y+90);for(let x=0;x<=w+20;x+=14)g.lineTo(x,y+k*9+Math.sin(x*.012+t*(1+k*.3)+k*2)*7+Math.sin(x*.03-t*1.3)*3);g.lineTo(w+20,y+90);const d=g.createLinearGradient(0,y-8,0,y+90);d.addColorStop(0,['#d8fff0','#a8ecdc','#7fe0cc'][k]);d.addColorStop(1,'rgba(127,224,204,0)');g.fillStyle=d;g.fill()}}
 function coast(){
  const X=w*.5,s=Y(1.4,.42),a=1;glow(X,s,w*.55+140,'#fff0c4',.75);g.fillStyle='#fff6dc';g.beginPath();g.arc(X,s,clamp(w*.09,48,96),0,TAU);g.fill();
  for(let i=0;i<5;i++){const y=Y(1.45+i*.09,.55),x=((i*w*.37+t*(5+i))%(w+500))-250;g.fillStyle=`rgba(255,246,226,${.42-i*.05})`;g.beginPath();g.ellipse(x,y,170-i*14,9,0,0,TAU);g.ellipse(x+60,y-10,90,7,0,0,TAU);g.fill()}
  const hy=Y(1.14,.8);if(hy<h+200){ridge(hy,h*.13,260,21,css([222,150,140],.75));ridge(hy+6,h*.075,170,25,css([170,112,128],.85));
   const d=g.createLinearGradient(0,hy,0,Y(1));d.addColorStop(0,'#ffdca4');d.addColorStop(.5,'#8fd0c0');d.addColorStop(1,'#4fb6b0');g.fillStyle=d;g.fillRect(0,hy,w,Math.max(0,Y(1)-hy)+16);
   for(let i=0;i<34;i++){const f=hash(i),yy=hy+f*(Y(1)-hy),q=(1-f*.4)*(10+36*hash(i+7));g.fillStyle=`rgba(255,250,224,${.25+.55*Math.sin(t*1.8+i*3)**2})`;g.fillRect(X-q/2+(hash(i+3)-.5)*w*.3*(.35+f),yy,q,2.2)}
   const bx=w*.24+Math.sin(t*.05)*w*.05,by=hy+14+Math.sin(t*1.1)*2;g.fillStyle='#6d4358';g.beginPath();g.moveTo(bx-22,by);g.quadraticCurveTo(bx,by+17,bx+24,by);g.fill();g.fillStyle='#fff3dc';g.beginPath();g.moveTo(bx,by-3);g.lineTo(bx,by-50);g.quadraticCurveTo(bx+27,by-22,bx+22,by-3);g.moveTo(bx-3,by-3);g.lineTo(bx-3,by-42);g.lineTo(bx-18,by-3);g.fill()}
  for(let i=0;i<6;i++)bird(((t*26+i*46+hash(i)*30)%(w+300))-150,Y(1.62,.7)+Math.abs(i-2.5)*18+Math.sin(t*.6+i)*7,13,'#6b4a5e',i);
  const cliff=(m,A0,A1,c,sd,p)=>{const y0=Y(A0,p),y1=Y(A1,p);if(y1>h+80||y0<-200)return;g.beginPath();g.moveTo(m<0?-20:w+20,y0+260);for(let i=0;i<=14;i++){const f=i/14,ww=clamp(w*.2,58,230)*(1.15-f*.62)*(.72+.5*no(i*.8,sd));g.lineTo(m<0?ww:w-ww,y0+(y1-y0)*f+(i?0:260))}g.lineTo(m<0?-20:w+20,y1);const d=g.createLinearGradient(m<0?0:w,0,m<0?w*.22:w*.78,0);d.addColorStop(0,c[0]);d.addColorStop(1,c[1]);g.fillStyle=d;g.fill();return y1};
  const k=clamp(w/900,.55,1.2);palm(w*.075,Y(1.62,1)+16,250*k,1,'#3d2c49');palm(w*.02,Y(1.62,1)+20,190*k,-1,'#4b3654');cliff(-1,1,1.62,['#4a3354','#a86a70'],31,1);palm(w*.95,Y(1.4,1)+16,300*k,-1,'#3d2c49');cliff(1,1,1.4,['#4a3354','#9a6070'],37,1)
 }
 function jungle(){
  const f=clamp((cam-1.72)/.3)*clamp((3.18-cam)/.28);if(f<=0)return;g.globalAlpha=f;g.fillStyle=G;g.fillRect(-w,-h,w*3,h*3);const b=at(clamp(cam,2.1,2.75)),L=q=>css(mixc(b,[214,240,170],q)),D=q=>css(mixc(b,[3,24,26],q));
  for(let i=0;i<9;i++)trunk(w*(i+.5)/9+(hash(i)-.5)*60,9+13*hash(i+4),i,L(.13),.35);
  g.globalAlpha=1;shafts(-w*.05,-30,6,h*1.02,[255,244,176],.2*f,-w*.28);g.globalAlpha=f;
  [.03,.17,.8,.98].forEach((x,i)=>trunk(w*x,(16+15*hash(i+8))*clamp(w/800,.6,1.4),i+20,D(.32),.6));
  g.strokeStyle=D(.5);g.lineWidth=4;for(let i=0;i<7;i++){const x=[.1,.2,.27,.72,.8,.88,.95][i]*w,l=h*(.2+.45*hash(i+3))+((cam-2.5)*H*.4),s=Math.sin(t*.7+i)*18;g.beginPath();g.moveTo(x,-10);g.quadraticCurveTo(x+s*.3,l*.6,x+s,l);g.stroke();for(let k=1;k<7;k++)leaf(x+s*(k/7)**2,l*k/7,24,k%2?.6:2.5,D(.42))}
  const k=clamp(w/900,.55,1.25);[[0,2.12],[1,2.2],[0,2.42],[1,2.52],[0,2.72],[1,2.82],[0,2.95],[1,3.02],[0,2.26],[1,2.68]].forEach(([r,A],i)=>{const y=Y(A,1.12);if(y<-300||y>h+300)return;for(let q=0;q<5;q++){const a=(r?Math.PI:0)+(q-2)*.43*(r?-1:1)+.1,l=(170+110*hash(i*5+q))*k;leaf(r?w+16:-16,y+(q-2)*24,l,a,D(.52+.09*q),css(mixc(b,[190,235,150],.3),.5))}});
  for(let i=0;i<2;i++){const x=w*(i?.86:.1)+Math.sin(t*.4+i*3)*60,y=Y(2.35+i*.33,.9)+Math.sin(t*.9+i)*40,fl=Math.abs(Math.sin(t*6+i));for(const s of[-1,1]){g.fillStyle=i?'#ffd06b':'#8fe3ff';g.beginPath();g.ellipse(x+s*9*fl,y-4,12*fl+1,11,s*.5,0,TAU);g.ellipse(x+s*7*fl,y+8,8*fl+1,7,-s*.4,0,TAU);g.fill()}}
  g.globalAlpha=1;for(let i=0;i<30;i++){const x=hash(i)*w+Math.sin(t*.4+i*1.7)*46,y=((hash(i+60)*h+cam*H*.8+Math.cos(t*.33+i)*40)%h+h)%h;glow(x,y,5+7*hash(i),'#fff08a',f*(.15+.85*Math.max(0,Math.sin(t*1.3+i*2.4))))}
 }
 function clouds(){
  if(cam<2.45||cam>4.7)return;const f=clamp((cam-2.45)/.3)*clamp((4.7-cam)/.4),k=clamp(w/900,.6,1.35);glow(w*.76,Y(3.3,.3),w*.5,'#fff0cc',.6*f);
  const C=(x,A,p,s,sd,v,hi,lo,al)=>{const y=Y(A,p);if(y<-s||y>h+s)return;g.globalAlpha=al*f;cloud(((x*w+t*v)%(w+s*3)+w+s*3)%(w+s*3)-s*1.5,y,s,sd,hi,lo)};
  for(let i=0;i<7;i++)C(hash(i),3.05+i*.12,.45,(130+70*hash(i))*k,i*11,3+i,'rgba(255,240,226,.8)','rgba(244,176,178,.25)',.7);
  g.globalAlpha=f;[[.1,3.34,96],[.9,3.66,118]].forEach(([x,A,s])=>{const y=Y(A,.85);if(y>-300&&y<h+300)island(w*x,y,s*k,'#a46a8c','#5a3f7d','#3f8f7f')});
  for(let i=0;i<7;i++)bird(w+150-((t*30+Math.abs(i-3)*34)%(w+400)),Y(3.8,.7)+(i-3)*20,15,'#fff4e4',i*.4);
  for(let i=0;i<8;i++)C(hash(i+20)+(i%2?.4:0),2.98+i*.125,1.05,(170+90*hash(i+6))*k,i*17+5,7+i*2,'rgba(255,252,246,.95)',i>4?'rgba(150,112,190,.35)':'rgba(255,190,170,.35)',.85);
  g.globalAlpha=1}
 function space(){
  const f=clamp((cam-3.55)/.6)*(.3+.7*clamp((5.6-cam)/.5));if(f<=0)return;const k=clamp(w/900,.6,1.35);
  g.save();g.translate(w*.5,h*.45);g.rotate(-.55);g.globalCompositeOperation='lighter';for(let i=0;i<15;i++)glow((i-7)*w*.13,Math.sin(i*1.9)*36,w*(.15+.1*hash(i)),i%3?'#5a49b8':'#b0508f',.17*f);g.restore();
  for(let i=0;i<190;i++){const x=hash(i)*w,y=((hash(i+200)*h*1.4+cam*H*(.08+.12*hash(i+7)))%(h*1.05)),b=hash(i+99);const a=f*(.25+.75*Math.sin(t*(.5+b*1.6)+i)**2);if(b>.86)star(x,y,3+b*5,a);else{g.globalAlpha=a;g.fillStyle=b>.6?'#ffe6bd':'#dfe8ff';g.fillRect(x,y,1+b*1.8,1+b*1.8)}}g.globalAlpha=1;
  g.save();g.globalCompositeOperation='lighter';for(let j=0;j<3;j++){const y=Y(4.12,.5)+j*28;if(y>-300&&y<h+300)for(let x=0;x<w;x+=10){const q=y+Math.sin(x*.004+t*.22+j)*55+Math.sin(x*.011-t*.3)*18,l=130+60*no(x*.012+t*.25,j);const d=g.createLinearGradient(0,q-l,0,q);d.addColorStop(0,'rgba(90,120,255,0)');d.addColorStop(1,`rgba(${j?'90,240,200':'150,120,255'},${.13*f})`);g.fillStyle=d;g.fillRect(x,q-l,10,l)}}g.restore();
  g.globalAlpha=f;const px=w*.88,py=Y(4.62,.6),R=92*k;if(py>-300&&py<h+300){const ring=s=>{g.save();g.translate(px,py);g.rotate(-.35);g.scale(1,.26);g.strokeStyle='rgba(255,221,170,.75)';g.lineWidth=R*.26;g.beginPath();g.arc(0,0,R*1.62,s?0:Math.PI,s?Math.PI:TAU);g.stroke();g.strokeStyle='rgba(214,150,140,.6)';g.lineWidth=R*.1;g.beginPath();g.arc(0,0,R*1.94,s?0:Math.PI,s?Math.PI:TAU);g.stroke();g.restore()};ring(0);const d=g.createRadialGradient(px-R*.45,py-R*.5,R*.1,px,py,R);d.addColorStop(0,'#ffe2b0');d.addColorStop(.5,'#ea8f77');d.addColorStop(1,'#5a2a66');g.fillStyle=d;g.beginPath();g.arc(px,py,R,0,TAU);g.fill();g.save();g.clip();g.strokeStyle='rgba(255,236,200,.2)';g.lineWidth=R*.13;for(let i=-2;i<3;i++){g.beginPath();g.ellipse(px,py+i*R*.36,R*1.2,R*.3,-.35,0,Math.PI);g.stroke()}g.restore();ring(1)}
  const mx=w*.13,my=Y(4.36,.6),r=70*k;if(my>-200&&my<h+200){glow(mx,my,r*2.7,'#dfe8ff',.4*f);g.globalAlpha=f;const d=g.createRadialGradient(mx-r*.4,my-r*.4,r*.1,mx,my,r);d.addColorStop(0,'#fffdf2');d.addColorStop(.6,'#cfcfe6');d.addColorStop(1,'#66629a');g.fillStyle=d;g.beginPath();g.arc(mx,my,r,0,TAU);g.fill();g.fillStyle='rgba(96,92,150,.3)';for(const[a,b,q]of[[-.3,-.2,.2],[.3,.15,.26],[-.1,.45,.14],[.35,-.45,.12]]){g.beginPath();g.arc(mx+a*r,my+b*r,q*r,0,TAU);g.fill()}}
  const u=(t%7)/.9;if(u<1&&!CALM){const n=Math.floor(t/7),x=hash(n)*w*.7+w*.25-u*w*.3,y=hash(n+5)*h*.4+u*h*.22,d=g.createLinearGradient(x,y,x+150,y-110);d.addColorStop(0,`rgba(255,250,226,${(1-u)*f})`);d.addColorStop(1,'rgba(255,250,226,0)');g.strokeStyle=d;g.lineWidth=3;g.beginPath();g.moveTo(x,y);g.lineTo(x+150,y-110);g.stroke()}g.globalAlpha=1}
 // Kristallplanet: Boden aus Kristallen, zwei Monde, schwebende Splitter
 function shard(x,y,l,b,a,c,gl){g.save();g.translate(x,y);g.rotate(a);const k=rgb(c),P=(p,f)=>{g.beginPath();p.forEach(q=>g.lineTo(...q));g.closePath();g.fillStyle=f;g.fill()};P([[-b,0],[-b*.9,-l*.72],[0,-l],[0,0]],css(mixc(k,[255,255,255],.42)));P([[0,0],[0,-l],[b*.9,-l*.66],[b,0]],css(mixc(k,[30,10,70],.35)));P([[-b*.3,0],[-b*.24,-l*.62],[0,-l],[0,0]],css(mixc(k,[255,255,255],.7),.5));g.restore();if(gl)glow(x+Math.sin(a)*l*.6,y-Math.cos(a)*l*.6,l*.7,c,.22+.12*Math.sin(t*1.2+x))}
 function crystal(){
  const f=clamp((cam-4.6)/.4),k=clamp(w/900,.6,1.35);if(f<=0)return;
  for(const[x,A,R,c]of[[.78,5.78,86,'#ffe3cf'],[.6,5.92,34,'#d9c4ff']]){const y=Y(A,.4);if(y<-260||y>h+260)continue;glow(w*x,y,R*k*2.600,c,.4*f);g.globalAlpha=f;const d=g.createRadialGradient(w*x-R*k*.4,y-R*k*.4,4,w*x,y,R*k);d.addColorStop(0,'#fffaf0');d.addColorStop(1,c);g.fillStyle=d;g.beginPath();g.arc(w*x,y,R*k,0,TAU);g.fill();g.globalAlpha=1}
  const land=(A,p,amp,sc,seed,c)=>{const y=Y(A,p);if(y>h+amp+20)return y;g.beginPath();g.moveTo(-40,y+h);for(let x=-40;x<=w+40;x+=16)g.lineTo(x,y-amp*(no(x/sc,seed)*.7+no(x/sc*2.4,seed+2)*.3)+((x/w-.5)**2)*90);g.lineTo(w+40,y+h);const d=g.createLinearGradient(0,y-amp,0,y+h*.7);d.addColorStop(0,c);d.addColorStop(.45,css(mixc(rgb(c),[14,8,44],.75),.95));d.addColorStop(1,'rgba(10,8,36,0)');g.fillStyle=d;g.fill();return y};
  const C=['#8f7bff','#5fe0e6','#ff8fc4','#ffb87a'];let y=land(5.16,.55,h*.12,230,61,'#8a4a90');if(y<h+300)for(let i=0;i<8;i++)shard(w*(i+.3)/8,y+6,(90+130*hash(i+3))*k,(13+12*hash(i))*k,(hash(i+8)-.5)*.5,'#a86ab0');
  y=land(5.12,.78,h*.09,170,65,'#5a2f7c');if(y<h+400)for(const[x,l,a,c]of[[.04,300,.1,0],[.13,190,-.22,2],[.2,120,.3,1],[.82,170,-.3,3],[.89,340,-.06,1],[.97,230,.16,0]])shard(w*x,y+16,l*k,l*.115*k,a+Math.sin(t*.3+x*9)*.008,C[c],1);
  y=land(5.05,1.05,h*.06,130,69,'#33195c');if(y<h+300)for(const[x,l,a,c]of[[-.01,240,.24,1],[.09,110,-.1,0],[.3,56,.2,2],[.7,64,-.2,0],[.91,130,.12,2],[1.01,260,-.2,3]])shard(w*x,y+12,l*k,l*.13*k,a,C[c],1);
  for(let i=0;i<9;i++){const Y0=Y(5.4+hash(i)*.55,.9)+Math.sin(t*.6+i*2)*14,x=w*(i%2?.8+.2*hash(i+4):.2*hash(i+4)),l=(26+34*hash(i+1))*k;if(Y0>-90&&Y0<h+90){g.globalAlpha=f;shard(x,Y0,l,l*.24,t*.18*(i%2?1:-1)+i,C[i%4]);shard(x,Y0,l*.5,l*.24,t*.18*(i%2?1:-1)+i+Math.PI,C[i%4]);g.globalAlpha=1}}
  for(let i=0;i<26;i++){const yy=((hash(i+30)*h-t*(8+hash(i)*12)+cam*H*.7)%h+h)%h;glow(hash(i)*w+Math.sin(t*.4+i)*20,yy,4+6*hash(i+2),C[i%4],f*clamp((cam-4.95)/.3)*(.2+.6*Math.sin(t+i*2)**2))}}
 function draw(){
  g.setTransform(D,0,0,D,0,0);G=g.createLinearGradient(0,0,0,h);const hi=cam+h/2/H,lo=cam-h/2/H;
  for(let i=0;i<=24;i++)G.addColorStop(i/24,css(at(hi-(hi-lo)*i/24)));const sy=(hi-1)/(hi-lo);if(sy>.002&&sy<.998){G.addColorStop(sy-.001,css(at(1.002)));G.addColorStop(sy+.001,css(at(1)))}
  g.fillStyle=G;g.fillRect(0,0,w,h);if(zoom!=1){g.translate(w/2,h/2);g.scale(zoom,zoom);g.translate(-w/2,-h/2)}
  if(cam>3.5)space();if(cam>4.6)crystal();if(cam>.8&&cam<2.6)coast();if(cam<1.75){g.save();g.beginPath();g.rect(-99,Math.max(-99,Y(1)),w+198,h*3);g.clip();sea();g.restore()}surface();clouds();jungle();
  for(let i=sparks.length;i--;){const s=sparks[i];s.l-=dt;if(s.l<=0){sparks.splice(i,1);continue}s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=s.g*dt;s.vx*=.985;s.vy*=.985;glow(s.x,s.y,s.r*(.5+s.l/s.m),s.c,s.l/s.m)}}
 let D=1,dt=0,G,Q=1.5,slow=0;
 function size(){w=innerWidth;h=innerHeight;D=Math.min(devicePixelRatio||1,Q);cv.width=w*D;cv.height=h*D;H=Math.max(1000,h*.95);if(CALM)draw()}
 function loop(n){const raw=n-last;slow=raw>27&&raw<200?slow+1:Math.max(0,slow-1);if(slow>70&&Q>.6){Q-=.3;slow=0;size()}dt=Math.min(.05,(n-last)/1000||0);last=n;t+=dt;if(tw){tw.p=Math.min(1,tw.p+dt/tw.d);const e=tw.p<.5?4*tw.p**3:1-(-2*tw.p+2)**3/2;cam=tw.a+(tw.b-tw.a)*e;if(tw.p>=1){const f=tw.f;tw=null;f?.()}}zoom+=(zt-zoom)*Math.min(1,dt*3);draw();requestAnimationFrame(loop)}
 addEventListener('resize',size);size();t=40;
 if(CALM)draw();else requestAnimationFrame(loop);
 return{get cam(){return cam},get H(){return H},
  set(c){tw=null;cam=c;if(CALM)draw()},
  go(c,d=1.2,f){if(CALM){cam=c;draw();f?.();return}tw={a:cam,b:c,p:0,d,f}},
  zoom(z){zt=CALM?1:z},
  burst(x,y,n=26,c=['#ffe08a','#fff6d8','#9af0e6'],v=260){if(!CALM)for(let i=0;i<n;i++){const a=Math.random()*TAU,s=v*(.3+Math.random()),m=.6+Math.random()*.9;sparks.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,g:-30,r:5+Math.random()*13,c:c[i%c.length],l:m,m})}}}
})();
