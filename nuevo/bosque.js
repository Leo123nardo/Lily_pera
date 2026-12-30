'use strict';
const $=id=>document.getElementById(id);
const ctx=document.querySelector('canvas').getContext('2d');
ctx.scale(2,2);
const bg=new Image();

const stride=540,endOffset=stride*2,worldWidth=endOffset+480;
const chapterNames=["Pradera de cerezos","Río de los cerezos","Colinas de flores","Puentes del viento","Gruta de cristal","Jardín de hongos","Cascadas escondidas","Bosque de luciérnagas","Ruinas del corazón","El camino hacia Leo"];
const levels=[[[0,205,88],[125,178,58],[218,152,53],[311,178,48],[390,205,238],[665,190,58],[758,166,53],[851,142,48],[930,175,238],[1205,150,58],[1298,175,53],[1391,198,48],[1470,205,90]],[[0,205,88],[125,205,58],[218,205,53],[311,205,48],[390,205,238],[665,180,58],[758,205,53],[851,180,48],[930,205,238],[1205,205,58],[1298,180,53],[1391,205,48],[1470,205,90]],[[0,220,88],[125,190,58],[218,155,53],[311,120,48],[390,90,238],[665,125,58],[758,160,53],[843,195,72],[930,220,238],[1205,190,58],[1298,155,53],[1391,120,48],[1470,100,90]],[[0,200,88],[125,175,55,15,0,197],[218,175,50,15,0,214],[311,175,45,15,0,231],[390,200,238],[665,175,55,15,0,210],[758,150,50,15,0,227],[851,175,45,15,0,184],[930,200,238],[1205,175,55,15,0,223],[1298,175,50,15,0,180],[1391,150,45,15,0,197],[1470,175,90]],[[0,130,88],[125,165,55],[218,200,50,10,12,214],[311,220,45],[390,200,238],[665,165,55,10,12,210],[758,130,50],[851,165,45],[930,200,238],[1205,220,55],[1298,185,50],[1391,150,45,10,12,197],[1470,120,90]],[[0,205,88],[125,155,55,10,12,197],[218,205,50],[311,155,45],[390,205,238],[665,155,55],[758,205,50],[851,155,45,10,12,184],[930,205,238],[1205,155,55],[1298,205,50,10,12,180],[1391,155,45],[1470,205,90]],[[0,220,88],[125,180,52,0,18,197],[218,140,47,0,18,214],[311,100,42,0,18,231],[390,80,238],[665,120,52,0,18,210],[758,160,47,0,18,227],[851,200,42,0,18,184],[930,220,238],[1205,180,52,0,18,223],[1298,140,47,0,18,180],[1391,100,42,0,18,197],[1470,80,90]],[[0,180,88],[125,150,52],[218,180,47,10,12,214],[311,150,42],[390,180,238],[665,210,52,10,12,210],[758,180,47],[851,210,42],[930,180,238],[1205,150,52],[1298,180,47],[1391,150,42,10,12,197],[1470,180,90]],[[0,205,88],[125,165,52,10,12,197],[218,125,47],[311,165,42],[390,205,238],[665,165,52],[758,205,47],[851,165,42,10,12,184],[930,205,238],[1205,165,52],[1298,125,47,10,12,180],[1391,165,42],[1470,205,90]],[[0,210,88],[125,175,49],[218,140,44],[311,105,39,10,12,231],[390,125,238],[665,165,49],[758,205,44,10,12,227],[851,165,39],[930,125,238],[1205,165,49,10,12,223],[1298,125,44],[1391,165,39],[1470,125,90]]];
// Río: tres tramos con nueve corazones y dos puntos de control.
levels[1]=[[0,205,88],[125,198,58,10,3,210],[218,190,53,12,3,230],[311,200,48,9,2,190],[390,205,238],[665,195,58],[758,180,53],[851,195,48],[930,205,238],[1205,182,58],[1298,164,53,0,24,190],[1391,180,48],[1470,195,90]];
const traps=[[],[],[],[],[],[],[],[[180,125,23,180],[720,125,23,201],[1260,125,23,222],[1445,125,23,243]],[[180,125,28,180],[720,125,28,201],[1260,125,28,222],[1445,125,28,243]],[[180,125,18,180],[720,125,18,201],[1260,125,18,222],[1445,125,18,243]]];
let enemies,checkpoint,camera;
function follow(){
 camera=Math.round(Math.max(0,Math.min(endOffset,x-160)));
}
const cherrySheet=new Image();

const cherryFrames=[
 [14,90,392,234],[420,59,403,288],[840,90,400,264],
 [40,461,350,306],[449,474,358,289],[893,475,311,276],
 [29,943,375,234],[459,876,332,314],[861,950,363,228]
];
function cherryFrame(i,a,b,w,h){
 ctx.drawImage(cherrySheet,...cherryFrames[i],a,b,w,h);
}
function cherryGround(a,b,w,i){
 const kind=i%4===0?0:[0,1,2,0,0,2,1,0,0,1,2,1][i];
 const count=Math.ceil(w/88),width=w/count;
 ctx.save();
 ctx.globalAlpha=1-.16*fade;
 for(let j=0;j<count;j++){
  const left=a+width*j,H=width*[.59,.6,.59][kind];
  const top=b-H*[.26,.35,.21][kind];
  cherryFrame(kind,left-(j?3:0),top,width+(j?3:0),H);
 }
 ctx.restore();
 const time=reduced?.matches?0:t;
 for(let j=0;j<count;j++){
  const u=a+width*(j+.75),phase=time/19+i+j;
  if(fade){
   ctx.save();ctx.globalAlpha=fade*(.63+.3*Math.sin(phase));
   rect(u,b-3,3,2,'#fff4ac');rect(u+1,b-4,1,4,'#fff4ac');ctx.restore();
  }
  const p=(time+i*39+j*60)%170;
  if(p<54&&!reduced?.matches){
   ctx.save();ctx.globalAlpha=1-p/54;
   rect(u+6*Math.sin(p/10),b+9+p*.54,3,2,'#ff92bd');ctx.restore();
  }
 }
}
function cherryPatrol(e){
 const f=clock+e.phase;
 e.guard=e.warn=e.attack=false;
 if(e.type===0){
  const p=f%90,q=Math.min(1,p/42);
  e.x=e.home+10*Math.sin(f/21);
  e.y=e.floor-9-30*4*q*(1-q);
  e.attack=p>=73;
 }else if(e.type===1){
  const p=f%158;
  e.warn=p>=134;e.guard=p<69;e.attack=e.guard;
  e.x=e.home+(e.guard?-48*Math.cos(Math.PI*p/69):48*Math.cos(Math.PI*(p-69)/89));
  e.y=e.floor-10;
  e.dir=e.guard?1:-1;
 }else{
  const p=f%171;
  e.warn=p>=80&&p<108;
  e.attack=p>=108&&p<141;
  const q=Math.min(1,Math.max(0,(p-108)/63));
  const dive=Math.sin(q*Math.PI);
  e.x=e.home+18*Math.sin(p*Math.PI*2/171)-44*dive;
  e.y=e.floor-62+9*Math.sin(p*Math.PI*4/171)+53*dive;
 }
}
// Each row has its own beat, scale and body anchor within a 100-unit cell.
const flightSheet=new Image();
const wingTiming=[
 [5,.31,58,59],[2,.30,55,53],[6,.32,58,50],
 [7,.30,57,48],[3,.30,56,47],[3,.27,52,51]
];
const strokes=[0,1,2,3,2,1];
function flap(e,row,dir){
 if(!flightSheet.naturalWidth)return false;
 const [delay,size,cx,cy]=wingTiming[row],still=reduced?.matches;
 const age=clock+Math.floor(e.home||0);
 const phase=still?1:strokes[Math.floor(age/delay)%6];
 const span=100*size;
 ctx.save();
 ctx.scale(dir,1);
 if(!still){
  const rush=e.attack||e.warning||e.warn;
  if(rush||fade>.5){
   for(let i=0;i<3;i++){
    const d=(age+i*7)%21;
    ctx.globalAlpha=1-d/21;
    rect(-9-d,Math.sin(age/6+i*3)*4+i-1,rush?5:2,1,fade>.5?'#adffff':'#fff1ac');
   }
   ctx.globalAlpha=1;
  }
  ctx.rotate(e.attack ? .18 : .055*Math.sin(age/8));
 }
 ctx.drawImage(flightSheet,phase*256,row*256,256,256,-cx*size,-cy*size,span,span);
 ctx.restore();
 return true;
}

let landing=null;
const trailColors=['#ff9cbe','#8deeff','#ffdc52','#fff5df','#f89efb','#ffdb53','#9affff'];
function landingTrail(){
 if(!landing||reduced?.matches)return;
 const a=clock-landing.start;
 if(a>=20){landing=null;return}
 ctx.save();
 ctx.globalAlpha=1-a/20;
 for(let i=0;i<8;i++){
  const dx=(i%2?1:-1)*(3+a*(.42+i*.1));
  const dy=-Math.sin(a*Math.PI/20)*(5+i%3*4);
  const u=landing.x+dx,b=landing.y+dy-2;
  rect(u,b,stage===3?6:3,2,fade>.5?'#b8edff':trailColors[stage]);
  rect(u+(i%2),b-1,1,1,'#fffef1');
 }
 ctx.restore();
}
function creatureDetails(e){
 if(e.hidden||reduced?.matches)return;
 const f=clock+Math.floor(e.home||0);
 if(e.river==='fish'||(e.river==='frog'&&e.leaping)){
  for(let i=0;i<4;i++){
   const a=(f+i*5)%20;
   rect((i%2?1:-1)*(7+a*.45),a-3,2,3,'#6ad6ff');
   rect((i%2?1:-1)*(7+a*.45),a-3,1,1,'#fff');
  }
 }else if(e.hill===12||e.hill===10){
  for(let i=0;i<4;i++){
   const a=(f+i*9)%36;
   rect(Math.sin(a*.16+i)*15,a*.65-7,2,2,fade>.5?'#9ffaff':'#ffdf68');
  }
 }else if((e.wind===12&&e.attack)||(!stage&&e.guard)||e.hill===9||e.hill===8){
  for(let i=0;i<4;i++){
   const a=(f+i*4)%16;
   rect(-(e.dir||1)*(6+a),7-Math.sin(a*.2)*(3+i),3,2,e.hill===9?'#a66542':'#ffe2b8');
  }
 }
}
// Feet stay on the original baseline. Each pair lifts on a different beat.
function enemyStride(sheet,box,w,h,base,phase,count,depth,reach){
 const [u,v,sw,sh]=box,cut=Math.round(sh*(1-depth)),top=h*cut/sh;
 ctx.drawImage(sheet,u,v,sw,cut,-w/2,base-h,w,top);
 for(let i=0;i<count;i++){
  const a=phase+i*(count===2?Math.PI:1.7);
  const lift=Math.max(0,Math.sin(a));
  const start=Math.round(sw*i/count),end=Math.round(sw*(i+1)/count);
  const dx=Math.cos(a)*reach;
  ctx.drawImage(sheet,u+start,v+cut,end-start,sh-cut,
   -w/2+w*start/sw+dx,base-h+top-.25,w*(end-start)/sw,h-top+.25-lift*1.35);
 }
}
// Eyelids are positioned relative to the face in each original pose.
function enemyBlink(e,w,h,base,color,ax,ay,bx,by){
 if(reduced?.matches||e.warning||e.warn||e.attack||e.guard||e.throwing||e.leaping||e.jumping)return;
 if((clock+Math.floor(e.home||0))%157>=7)return;
 function lid(px,py){
  const u=w*(px-.5),v=base-h*(1-py);
  ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(u,v,1.48,1.57,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#3d1b32';ctx.fillRect(u-1.15,v,2.3,.65);
 }
 lid(ax,ay);if(bx)lid(bx,by);
}
function cherryEnemy(e){
 const time=reduced?.matches?0:clock;
 ctx.save();
 if(e.warn&&!e.dead){
  rect(-3,-24,7,12,ink);rect(-1,-23,3,6,'#ffed64');rect(-1,-16,3,3,'#ffed64');
 }
 if(e.type===2&&flap(e,5,e.attack||x<e.x?-1:1)){ctx.restore();return}
 if(e.type===1&&e.guard&&!reduced?.matches)ctx.rotate(clock*.19);
 if(e.dir===1)ctx.scale(-1,1);
 const h=e.type===0?(e.attack?14:21):e.type===1?21:e.attack?14:18;
 const w=e.type===0&&e.attack?26:e.type===2?22:24;
 const bob=e.guard?0:Math.sin(time/(e.type===2?1.6:4))*1.1;
 if(e.attack&&e.type===2)rect(8,-1,9,2,'#fff2a8');
 if(e.type===1&&!e.guard&&time){
  enemyStride(cherrySheet,cherryFrames[4],w,h,9,time/(e.warn?1.6:4),2,.14,1.2);
  enemyBlink(e,w,h,9,'#ffdfbf',.17,.65,.38,.66);
 }else{
  cherryFrame(3+e.type+(e.attack?3:0),-w/2,9-h+bob,w,h-bob);
  if(!e.type)enemyBlink(e,w,h-bob,9,'#fa86ae',.50,.65,.79,.64);
 }
 ctx.restore();
}
const hillSheet=new Image();
const hillFrames=[
 [30,113,286,169],[348,43,264,249],[635,61,283,229],[937,96,288,185],
 [21,354,301,244],[338,315,279,296],[621,397,311,200],[974,348,231,250],
 [52,691,232,185],[320,650,300,248],[630,661,278,214],[940,678,272,192],
 [37,949,256,249],[319,975,299,215],[655,990,218,201],[923,948,315,237]
];
const hillKinds=[0,0,1,0,0,2,3,4,6,5,5,6,6];
let pollen=[],slow=0,breeze=0;
function hillPatrol(e){
 const f=clock+e.phase,p=platforms[e.tile],near=Math.abs(e.home-x)<108;
 e.warning=e.attack=e.guard=e.hidden=false;
 e.y=p[1]-9;
 switch(e.hill){
 case 8:{
  e.step=(e.step||0)+(near?.094:.032);
  e.x=e.home+14*Math.sin(e.step);
  e.right=Math.cos(e.step)>0;e.attack=near;
  break;
 }
 case 9:{
  const q=f%155;
  e.warning=q>=46&&q<77;e.hidden=q<77;
  e.x=e.home;e.attack=q>=77&&q<122;
  e.y-=30*Math.max(0,1-((q-99)/22)**2);
  break;
 }
 case 10:{
  e.x=e.home+32*Math.sin(f/39);
  e.y=p[1]-70+20*(2/Math.PI)*Math.asin(Math.sin(f/16));
  e.warning=f%165>137;
  if(f%165===0&&near)pollen.push({x:e.x,y:e.y,age:0});
  break;
 }
 case 11:{
  const q=f%153;
  e.warning=q>=89&&q<109;e.guard=q>=109;
  e.x=p[0]+p[2]/2+13*Math.sin(f/23);e.right=Math.cos(f/23)<0;
  break;
 }
 case 12:{
  const q=f%142;
  e.x=e.home+10*Math.sin(f/28);e.y=p[1]-78+8*Math.sin(f/18);
  e.warning=q>=49&&q<82;e.attack=q>=82&&q<122;
  if(e.attack&&!ground&&Math.abs(x-e.x)<98)breeze=-.38;
  break;
 }
 case 13:{
  const q=f%182;
  e.warning=q>=45&&q<80;e.attack=q>=80&&q<109;
  e.x=e.home-(q<80?0:q<109?(q-80)*3.1:90*(182-q)/73);
  e.right=q>=109;
  break;
 }
 }
}
function hillAir(){
 breeze=0;
 if(slow>0)slow--;
 for(let i=pollen.length-1;i>=0;i--){
  const b=pollen[i];b.age++;b.x-=.38;b.y+=.81;
  if(Math.hypot(b.x-x,b.y-y+12)<19){slow=48;pollen.splice(i,1)}
  else if(b.age>83)pollen.splice(i,1);
 }
}
function hillMove(p,i,a,b){
 const kind=hillKinds[i];
 let nx=a,ny=b;
 if(kind===1){
  const phase=clock%168;
  p.closing=phase>=108&&phase<138;
  p.closed=phase>=138;
 }
 if(kind===2){
  p.tilt=(p.tilt||0)*.85+(ride===p?.15:0);
  ny+=6*p.tilt;
 }
 if(kind===3)nx+=7*Math.sin(clock/37);
 if(kind===5)ny+=8*Math.sin(clock/34+i*3);
 if(ride===p){x+=nx-p[0];y+=ny-p[1]}
 p[0]=nx;p[1]=ny;
 p.item.x=nx+p[2]/2;p.item.y=ny-29;
}
function hillTile(a,b,w,i){
 const p=platforms[i],k=hillKinds[i],n=Math.ceil(w/87),width=w/n;
 const time=reduced?.matches?0:clock;
 for(let j=0;j<n;j++){
  const cx=a+width*(j+.5);
  ctx.save();ctx.translate(cx,b);
  if(k===2)ctx.rotate((p.tilt||0)*.16);
  if(k===4)ctx.rotate(Math.sin(time/22)*.12);
  const h=[41,36,34,24,36,45,36][k]-Math.max(0,9-(clock-(p.bounce??-30)));
  if(k===5){
   for(const side of [-1,1]){
    rect(side*13,-28,1,30,'#7d492c');
    rect(side*13-4,-29,9,3,'#fffce5');
   }
   hillImage(5,-width*.52,-32,width*1.25,48);
  }else{
   const offset=[.2,.29,.29,.31,.30,0,.25][k];
   if(k===4){
    ctx.save();ctx.translate(0,1);ctx.rotate(time/47);
    for(let z=0;z<10;z++){ctx.rotate(Math.PI/5);rect(-2,-14,4,7,'#ffba30')}
    ctx.restore();
   }
   hillImage(p.closed?7:k,-width/2,-h*offset,width,h);
  }
  if(p.closing||fade){
   ctx.globalAlpha=p.closing?1:fade*(.74+.24*Math.sin(time/14+i));
   rect(-width*.39,0,width*.78,1,p.closing?'#ffb32a':k===1?'#ff94ed':k===5?'#dcfaff':'#fff0a6');
   rect(width*.28,-3,2,5,'#fffddf');
  }
  ctx.restore();
 }
}
function hillImage(id,a,b,w,h){
 if(hillSheet.naturalWidth)ctx.drawImage(hillSheet,...hillFrames[id],a,b,w,h);
 else rect(a,b,w,h,'#ab5173');
}
function hillEnemy(e){
 const time=reduced?.matches?0:clock;
 if(e.hidden){
  for(let j=0;j<5;j++)rect(j*4-10,5+Math.abs(j-2)-(e.warning?(time+j)%4:0),5,4,'#764438');
 }
 if(e.warning){rect(-3,-24,7,12,ink);rect(-1,-23,3,6,'#ffeb69');rect(-1,-16,3,3,'#ffeb69')}
 if(e.hidden)return;
 if(e.hill===10&&flap(e,3,x<e.x?-1:1))return;
 if(e.hill===12&&e.attack){
  for(let j=0;j<9;j++)rect(-12-(clock*3+j*13)%84,10+j*6,9,2,'#d2ffff');
 }
 const id=e.guard?14:e.hill===13&&e.attack?15:e.hill;
 const h=(e.warning&&id===13?13:21)+Math.sin(time/(e.attack?2:5))*1.4;
 let w=id===10?22+9*Math.cos(time*.35):id===15?33:25;
 if((id===8&&!e.right)||(id!==8&&e.right))ctx.scale(-1,1);
 if(id===14)ctx.rotate(time*.09);
 if(time&&hillSheet.naturalWidth&&(id===8||id===11)){
  enemyStride(hillSheet,hillFrames[id],w,h,9,time/(id===8?3:4),4,id===8?.15:.13,.85);
 }else hillImage(id,-w/2,9-h,w,h);
 if(id===8)enemyBlink(e,w,h,9,'#fff0db',.68,.60,.87,.57);
 if(id===11)enemyBlink(e,w,h,9,'#fff0ca',.10,.57,.31,.55);
 if(id===9)enemyBlink(e,w,h,9,'#ffe4bb',.34,.54,.49,.51);
}
function hillEffects(){
 for(const b of pollen)for(let j=0;j<15;j++){
  const angle=j*2.4+b.age*.04;
  rect(b.x+j*Math.cos(angle),b.y+j*Math.sin(angle),3,3,j%2?'#c577ff':'#f8dfff');
 }
 if(slow)for(let j=0;j<5;j++)rect(x+13*Math.cos(j+clock/9),y-5-j*4,3,3,'#d285ff');
}
const windSheet=new Image();
const windFrames=[
 [27,134,290,112],[350,53,266,237],[638,125,266,100],[937,58,290,217],
 [43,348,249,237],[364,352,260,236],[688,369,174,199],[912,373,342,198],
 [42,655,249,205],[323,669,289,222],[647,670,269,209],[925,687,313,171],
 [29,959,263,234],[311,984,291,206],[632,964,289,213],[944,976,269,195]
];
function windSprite(id,a,b,w,h){
 if(windSheet.naturalWidth)ctx.drawImage(windSheet,...windFrames[id],a,b,w,h);
 else rect(a,b,w,h,'#90553d');
}
function windLine(a,b,c,d,color){
 ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.lineWidth=1.5;ctx.strokeStyle=color;ctx.stroke();
}
function windTile(a,b,w,i){
 const p=platforms[i],f=reduced?.matches?0:clock;
 ctx.save();ctx.translate(Math.round(a+w/2),Math.round(b));
 if(i%4===0){
  const n=Math.ceil(w/92),size=w/n;
  for(let j=0;j<n;j++)windSprite(3,-w/2+j*size-(j?5:0),-13,size+(j?5:0)+(j<n-1?5:0),50);
 }else if(i<4){
  if(p.off){
   const age=clock-p.fell;
   if(age<22){ctx.globalAlpha=1-age/22;windSprite(0,-w/2,age*age*.16,w,14)}
   ctx.restore();return;
  }
  const shake=p.crack>40&&f?Math.sin(f*2):0;
  ctx.translate(shake,0);
  for(const side of [-1,1]){
   rect(side*(w/2-3)-1,-13,3,15,'#672d32');
   windLine(side*(w/2-3),-12,0,-7,'#936035');
  }
  ctx.save();ctx.translate(-w/2+1,-29);
  if(p.goingLeft)ctx.scale(-1,1);
  windSprite(5,-2,0,16+2*Math.sin(f/7),18);ctx.restore();
  windSprite(0,-w/2,-1,w,14);
  if(p.crack>40)rect(-w/2,0,w,2,'#ff9a48');
 }else if(i<8){
  const sway=3*Math.sin(f/29+i);
  for(const side of [-1,1])windLine(sway,-45,side*(w/2-6),3,'#74452d');
  windSprite(1,sway-11,-63,34,24);
  windSprite(2,-w/2,-1,w,13);
 }else{
  ctx.save();ctx.translate(0,27);ctx.rotate(reduced?.matches?0:p.angle||0);
  windSprite(4,-10,-10,20,20);ctx.restore();
  windSprite(3,-w/2,-7,w,27);
 }
 if(fade){ctx.globalAlpha=fade*.8;rect(-w*.4,0,w*.8,1,'#aaffff');rect(-w*.32,-2,2,4,'#fff8bc')}
 ctx.restore();
}
function windMove(p,i,a,b,dx,period){
 const phase=clock*2*Math.PI/period+i*2;
 const nx=a+dx*Math.sin(phase);
 p.goingLeft=Math.cos(phase)<0;
 const ny=b+(i<4?2:i<8?6:9)*Math.sin(phase);
 if(i>8)p.angle=(p.angle||0)+.12-.09*Math.cos(phase);
 if(i===2){
  p.crack=p.crack||0;
  if(ride===p&&++p.crack>=70){
   p.off=true;p.fell=clock;ride=null;ground=false;grace=0;
  }
  if(p.off&&clock-p.fell>=105){p.off=false;p.crack=0}
 }
 if(ride===p){x+=nx-p[0];y+=ny-p[1]}
 p[0]=nx;p[1]=ny;p.item.x=nx+p[2]/2;p.item.y=ny-(i===3?36:29);
}
function windPatrol(e){
 const id=e.wind,deck=platforms[e.tile];
 const baseX=e.home,baseY=deck[1]-9;
 if(e.rest>0)e.rest--;
 if(e.attackAt===undefined&&!e.rest&&Math.abs(x-baseX)<145&&clock>=safeUntil&&(clock+id*29)%75<26){
  e.attackAt=clock+29;
 }
 const age=clock-e.attackAt;
 e.warning=age<0;
 e.attack=age>=0&&age<36;
 e.guard=id===12&&e.attack&&age<18;
 const travel=e.attack?Math.sin(Math.PI*age/36):0;
 const bob=Math.sin(clock/20+id);
 e.x=baseX;e.y=baseY;
 if(id===9){
  const left=platforms[3],u=(1-Math.cos(clock*Math.PI/108))/2;
  e.x=(left[0]+left[2]/2)*(1-u)+baseX*u;
  e.y=(left[1]-9)*(1-u)+baseY*u-43*4*u*(1-u);
  e.jumping=u>.04&&u<.96;
 }else if(id===12){
  e.y=baseY;
 }else{
  e.y-=(id===7?78:96)+6*bob;
  if(id===11)e.y-=9*Math.sin(clock/12);
 }
 // Track the player until launch, then commit so the attack can be dodged.
 if(!e.attack||age===0)e.dir=x<e.x?-1:1;
 if(age===0){
  e.range=Math.min(id===12?68:86,Math.abs(x-e.x)+14);
  e.targetY=Math.max(e.y-24,Math.min(e.y+89,y-14));
  if(id===9){
   const dx=x-e.x;
   shots.push({x:e.x+e.dir*9,y:e.y-5,vx:e.dir*Math.min(3.6,Math.max(1.3,Math.abs(dx)/42)),vy:(y-10-e.y)/42-2.58,life:62});
  }
 }
 if(e.attack){
  if(id===7){
   if(!ground&&Math.abs(x-e.x)<110&&(x-e.x)*e.dir>=0)breeze=e.dir*.46;
  }else if(id!==9){
   e.x+=e.dir*e.range*travel;
   if(id===8||id===11)e.y+=(e.targetY-e.y)*travel;
   if(id===10)e.y+=Math.max(-18,Math.min(41,e.targetY-e.y))*Math.min(1,age/7,(36-age)/7);
  }
 }
 if(age>=36){e.attackAt=undefined;e.rest=id===12?92:81}
}
function windEnemy(e){
 const id=e.wind, f=reduced?.matches?0:clock;
 ctx.scale(e.dir,1);
 if(e.warning){
  rect(-3,-25,7,12,ink);rect(-1,-24,3,6,'#ffed64');rect(-1,-17,3,3,'#ffed64');
  sprite(['p.','pp','p.'],{p:'#ffac31'},12,-6,2);
 }
 if(id===7){
  windSprite(7,-12,-11,34,20);
  if(e.attack)for(let j=0;j<10;j++)rect(12+(f*3+j*9)%86,j*6,10,2,'#ccffff');
  return;
 }
 if((id===8||id===10||id===11)&&flap(e,id===8?0:id===10?1:2,1))return;
 const frame=id===8&&e.attack?15:id===9&&e.jumping?14:id===12&&(e.attack||e.warning)?13:id;
 const air=id===8||id===10||id===11;
 const h=air?18+4*Math.sin(f/(id===10?1.3:3)):e.warning?17:22;
 const w=id===12?29:air?28:24;
 if(f&&windSheet.naturalWidth&&id===12&&(e.attack||e.warning)){
  enemyStride(windSheet,windFrames[frame],w,h,10,f/(e.attack?1.65:2.6),2,.16,e.attack?1.8:.9);
 }else{
  if(f&&id===9&&e.warning)ctx.rotate(-.10+.06*Math.sin(f*.45));
  windSprite(frame,-w/2,10-h,w,h);
  if(frame===9)enemyBlink(e,w,h,10,'#f4a450',.67,.34);
 }
 if(id===12&&e.warning)rect(-14-(f%9),6,5,2,'#ffe89b');
}
function windShots(){
 breeze=0;
 shots=shots.filter(b=>{
  b.x+=b.vx;b.y+=b.vy;b.vy+=.125;
  return --b.life>0&&b.y<260;
 });
}
const gemSheet=new Image();
function cavePopulate(){
 // Species, supporting platform, offset, attack duration, recovery.
 [[3,22,44,91],[4,148,48,78],[6,28,43,76],[8,133,42,90],[9,15,36,96],[10,29,34,93]].forEach(([tile,offset,duration,rest],species)=>{
  const home=platforms[tile][0]+offset;
  enemies.push({type:0,cave:true,species,tile,home,duration,rest,dir:-1,next:0});
 });
}
function cavePatrol(e){
 const k=e.species,f=(e.launch==null?clock:e.launch-32)-(e.pause||0)+e.tile*11,air=k===2||k===4;
 const floor=platforms[e.tile][1],base=e.home+(air?22*Math.sin(f/34):k===1||k===3?27*Math.sin(f/44):0);
 const high=floor-(air?81+9*Math.sin(f/12):k===5?14:10);
 if(clock>=e.next&&e.launch==null&&Math.abs(x-base)<(air?150:126)&&clock>=safeUntil){
  e.launch=clock+32;e.from=base;e.top=high;
 }
 const age=e.launch==null?-1000:clock-e.launch;
 e.warning=age>=-32&&age<0;
 e.attack=age>=0&&age<e.duration;
 if(!e.attack)e.dir=x<base?-1:1;
 if(age===0){
  e.dir=x<e.from?-1:1;
  e.dx=e.dir*Math.min(k===0?21: k===1?69:96,Math.abs(x-e.from)+8);
  e.dy=Math.max(-28,Math.min(91,y-14-e.top));
 }
 const arc=e.attack?Math.sin(Math.PI*age/e.duration):0;
 e.x=e.launch==null?base:e.from;e.y=e.launch==null?high:e.top;
 if(e.attack){
  if(k<=2)e.x+=arc*e.dx;
  if(k===0)e.y-=arc*38;
  if(k===2)e.y+=arc*e.dy;
  if(k===5)e.y-=6*Math.sin(Math.PI*Math.min(1,age/9));
 }
 e.guard=(k===1||k===3||k===5)&&(e.warning||e.attack);
 if((k===0&&age===13)||(k===3&&age===4)||(k===4&&(age===0||age===18))||(k===5&&age===9)){
  const speed=[2.1,0,0,1.55,2.15,2.6][k];
  const aim=Math.max(-1.6,Math.min(1.6,(y-13-e.y)*speed/Math.max(25,Math.abs(x-e.x))));
  for(const delta of k===0?[-.48,.48]:[0]){
   shots.push({k,x:e.x+9*e.dir,y:k===5?floor-5:e.y,vx:e.dir*speed,vy:k===5?0:aim+delta,age:0});
  }
 }
 if(age>=e.duration){e.pause=(e.pause||0)+32+e.duration;e.launch=null;e.next=clock+e.rest}
}
function caveShots(){
 for(let i=shots.length-1;i>=0;i--){
  const b=shots[i];b.age++;b.x+=b.vx;b.y+=b.vy;
  if(b.k===3)b.y+=.65*Math.cos(b.age/6);
  if(b.age>92||b.y>275||b.y<0)shots.splice(i,1);
 }
}
const gemBoxes=[
 [44,31,257,260],[341,83,265,207],[640,45,265,245],[955,63,241,232],
 [26,326,283,238],[333,400,267,164],[629,393,288,187],[945,353,292,224],
 [15,636,291,212],[335,664,268,214],[626,635,303,259],[936,665,308,229],
 [16,977,295,217],[326,1009,291,163],[629,1008,298,175],[940,1007,300,186]
];
function drawCaveGem(id,a,b,w,h){
 if(gemSheet.naturalWidth)ctx.drawImage(gemSheet,...gemBoxes[id],a,b,w,h);
 else rect(a,b,w,h,id<12?'#a73f91':'#615198');
}
function caveEnemy(e){
 const k=e.species,age=clock-e.launch,f=reduced?.matches?0:clock+e.tile*7;
 const beat=Math.sin(f/5),air=k===2||k===4;
 ctx.scale(e.dir,1);
 if(e.warning){
  const z=air?-27:k===5?-30:-26;
  rect(-3,z,7,10,ink);rect(-1,z+1,3,5,'#ffe862');rect(-1,z+7,3,2,'#ffe862');
  for(let i=0;i<3;i++)rect(14+i*3,-1-Math.abs(i-1),2,2,'#ffd96c');
 }
 if(k===0){
  const h=e.warning?15+beat:23+beat,w=e.warning?27:23;
  drawCaveGem(e.warning?1:0,-w/2,10-h,w,h);
  if(!e.warning)enemyBlink(e,w,h,10,'#ea589b',.69,.63,.86,.63);
 }else if(k===1){
  if(e.guard){
   ctx.rotate(e.attack?f*.26:beat*.2);drawCaveGem(3,-11,-11,22,22);
  }else if(gemSheet.naturalWidth){
   enemyStride(gemSheet,gemBoxes[2],25,22,10,f/4,2,.14,1);
   enemyBlink(e,25,22,10,'#ffdab7',.8,.63);
  }else drawCaveGem(2,-12,-12,25,22);
 }else if(air){
  const fast=k===2,down=f%(fast?8:16)>=(fast?4:8);
  if(e.attack&&fast&&f)ctx.rotate(.38*Math.cos(age*Math.PI/e.duration));
  if(!fast&&e.attack){
   const radius=6+age%18;
   ctx.strokeStyle=fade>.5?'#f6bdff':'#cc7aff';ctx.lineWidth=1;
   ctx.beginPath();ctx.arc(0,0,radius,-.78,.78);ctx.stroke();
  }
  const h=fast?(down?16:24):22;
  drawCaveGem(k*2+Number(down),-15,fast?(down?-8:-16):(down?-10:-13),30,h);
  if(f)for(let j=0;j<3;j++)rect(-13-(f+j*6)%18,4*Math.sin(f/6+j),2,1,fast?'#a3ffff':'#ffbcff');
 }else if(k===3){
  const id=e.guard?7:6,h=e.guard?22:17;
  if(gemSheet.naturalWidth)enemyStride(gemSheet,gemBoxes[id],27,h,10,f/3,2,.13,.85);
  else drawCaveGem(id,-14,10-h,27,h);
  if(!e.guard)enemyBlink(e,27,h,10,'#857dda',.58,.51,.72,.51);
 }else{
  const slam=e.attack&&age>=9,h=slam?21:e.warning?31+beat:28+beat;
  drawCaveGem(slam?11:10,-16,14-h,32,h);
  if(f&&e.warning)rect(-1,-1,4,3,'#fff5ff');
  if(slam&&f)for(let i=0;i<7;i++)rect((i%2?1:-1)*(9+(age-9)*.7),12-Math.sin((age-9)*.125)*(i+3),2,2,'#f2bfff');
 }
}
function caveTile(a,b,w,i){
 const p=platforms[i],kind=platformKind(i),mid=a+w/2,f=reduced?.matches?0:clock;
 const id=i%4===0?12:kind==='crumble'?13:kind==='blink'?15:14;
 const phase=(clock+i*31)%240;
 ctx.save();
 if(id===14){
  const len=259-b;
  rect(mid-5,b,10,len,'#239ed4');rect(mid-3,b,6,len,'#73ebff');
  for(let j=0;j<9;j++)rect(mid-4+j%3*3,252-(f*2+j*17)%(len-5),2,5,'#eaffff');
  for(let j=0;j<7;j++)rect(mid+Math.sin(j*7+f/15)*13,259-(f+j*5)%12,2,2,'#baffff');
 }
 if(p.off&&id===13){
  const age=clock-p.restoreAt+110;
  if(f&&age<27)for(let n=0;n<10;n++)rect(a+n*w/10,b+age*age*.13+n%3*4,3,4,n%2?'#ff79ca':'#fff9ff');
 }
 if(p.off)ctx.globalAlpha=.18;
 else if(id===15&&phase>137)ctx.globalAlpha=f?.70+.26*Math.sin(f*.27):.75;
 const count=Math.ceil(w/84),width=w/count;
 for(let j=0;j<count;j++){
  const left=a+width*j;
  drawCaveGem(id,left,b-(id===12?6:1),width+.3,id===12?35:23);
  if(f&&!p.off){
   const shine=left+(f*.5+i*14)%Math.max(1,width-6);
   rect(shine,b+2,6,1,fade>.5?'#cfffff':'#fff7d8');
   rect(shine+3,b+1,1,3,'#fff');
  }
 }
 if(id===15&&!p.off&&phase>137){
  rect(a,b,w*(180-phase)/43,2,'#ffe192');
 }
 if(id===13&&!p.off&&p.crack){
  for(let j=0;j<Math.ceil(p.crack/6);j++)rect(mid+Math.abs(j%6-3)*1.6,b+j*1.5,3,2,'#672650');
  rect(a,b,w*(65-p.crack)/65,2,'#fff4ac');
 }
 ctx.restore();
}
function caveEffects(){
 for(const b of shots){
  ctx.save();ctx.translate(b.x,b.y);
  if(b.k===0){
   ctx.rotate(Math.atan2(b.vy,b.vx));sprite(['..pp..','pwwppp','..pp..'],{p:'#d52e80',w:'#fff6ff'},-6,-3,2);
  }else if(b.k===5){
   sprite(['..w..','.wpw.','pwppp','ppppp'],{p:'#8527c5',w:'#ffcaff'},-5,-4,2);
  }else{
   ctx.lineWidth=2;ctx.strokeStyle=b.k===3?'#67ffff':'#ff90fe';
   ctx.beginPath();ctx.arc(0,0,b.k===3?5:7,0,Math.PI*2);ctx.stroke();
   rect(-3,-4,3,2,'#fff');
  }
  ctx.restore();
 }
}
const gardenSheet=new Image();
function gardenPopulate(){
 // Anchor, patrol radius, lift, duration, recovery.
 [[245,16,0,46,55],[528,34,0,34,76],[690,37,60,36,90],
  [1040,43,0,54,63],[1300,34,79,40,78],[1491,0,0,36,79]].forEach(([home,r,lift,duration,rest],k)=>{
  enemies.push({garden:true,k,home,r,lift,duration,rest,type:0,dir:-1,hp:k===5?3:1,next:0,phase:k*27,flash:0});
 });
}
function gardenMove(p,i,a,b,dx,dy,period){
 const f=clock*2*Math.PI/(period||200)+i*2;
 const nx=a+(dx||7)*Math.sin(f);
 const ny=b+(dy||6)*Math.cos(f);
 if(ride===p){x+=nx-p[0];y+=ny-p[1]}
 p[0]=nx;p[1]=ny;p.item.x=nx+p[2]/2;p.item.y=ny-(i===2?39:29);
}
function gardenPatrol(e){
 const {k,lift,r,home}=e,air=k===2||k===4;
 const p=platforms[k===0?2:k===1?4:k===3?8:12];
 const floor=air?205:p[1];
 if(e.start==null){
  const f=++e.phase;
  e.x=(k===0?p[0]+p[2]/2:home)+r*Math.sin(f/(air?29:49));
  e.y=floor-(k===5?16:10)-lift-(air?9*Math.sin(f/14):0);
  if(clock>=safeUntil&&clock>=e.next&&Math.abs(x-e.x)<(air?150:117)){
   e.start=clock+(k===5?43:29);e.ox=e.x;e.oy=e.y;
  }
 }
 const age=e.start==null?-100:clock-e.start;
 e.warning=e.start!=null&&age<0;e.attack=age>=0&&age<e.duration;
 if(!e.attack)e.dir=x<e.x?-1:1;
 if(age===0){
  e.dir=x<e.ox?-1:1;
  e.dx=e.dir*Math.min(Math.abs(x-e.ox)+10,k===0?41:k===4?100:74);
  e.dy=Math.max(-35,Math.min(92,y-13-e.oy));
 }
 e.guard=(k===1||k===3)&&(e.warning||e.attack);
 if(k===0&&e.warning)e.y=floor-10;
 if(e.attack){
  const u=age/e.duration,arc=Math.sin(Math.PI*u);
  if(k===0||k===1||k===3||k===4){
   e.x=e.ox+arc*e.dx;
   e.y=k===0?floor-10-52*arc:e.oy+(k===4?arc*e.dy:0);
  }
  if(k===2&&age%12===0)shots.push({kind:'dust',x:e.x,y:e.y+6,vx:e.dir*.85,age:0});
  if(k===5&&age===10)for(const d of [-1,1])shots.push({kind:'wave',x:e.x+12*d,y:floor-5,vx:d*2.6,age:0});
 }
 if(k===3&&clock%7===0)shots.push({kind:'trail',x:e.x,y:floor-2,vx:0,age:0});
 if(age>=e.duration){e.start=null;e.next=clock+e.rest}
}
function gardenUpdate(){
 if(slow)slow--;
 for(let i=shots.length-1;i>=0;i--){
  const b=shots[i];b.age++;b.x+=b.vx;
  if(b.kind==='dust')b.y+=.88;
  if(b.age>91||b.y>262)shots.splice(i,1);
 }
}
function gardenContact(prev){
 for(const b of shots){
  if(b.kind==='wave'&&Math.hypot(x-b.x,y-10-b.y)<11){hurt(Math.sign(b.vx));return true}
  if(b.kind==='dust'&&Math.hypot(x-b.x,y-12-b.y)<15)slow=55;
 }
 for(const e of enemies){
  const boss=e.k===5;
  if(e.dead||clock<e.flash||Math.abs(x-e.x)>(boss?20:14)||y<e.y-(boss?15:9)||y>e.y+(boss?37:30))continue;
  if(!e.guard&&v>0&&prev<=e.y-(boss?8:3)){
   sound.fx('enemy');ground=false;ride=null;grace=0;v=boss?-6.2:-5.5;
   if(--e.hp===0)e.dead=clock;
   else{e.flash=clock+20;e.attack=e.warning=false;e.start=null;e.next=clock+46}
   return false;
  }
  hurt(x<e.x?-1:1);return true;
 }
 return false;
}
const gardenBoxes=[
 [25,21,261,230],[334,70,270,217],[640,45,291,244],[956,108,298,182],
 [9,329,300,255],[315,371,303,213],[637,368,295,219],[971,393,257,192],
 [0,636,309,292],[310,674,304,251],[616,641,322,279],[935,672,319,252],
 [0,991,312,201],[315,1002,311,194],[629,1001,304,200],[939,1007,311,190]
];
function gardenSprite(id,a,b,w,h){
 if(gardenSheet.naturalWidth)ctx.drawImage(gardenSheet,...gardenBoxes[id],a,b,w,h);
 else rect(a,b,w,h,id<12?'#ac4287':'#567c36');
}
function gardenEnemy(e){
 const {k,warning,attack}=e,f=reduced?.matches?0:clock+k*19,age=clock-e.start;
 const bob=Math.sin(f/6);
 ctx.scale(e.dir,1);
 if(warning){
  const top=k===5?-36:-25;
  rect(-2,top,5,10,ink);rect(-1,top+1,3,5,'#ffe579');rect(-1,top+7,3,2,'#ffe579');
  for(let j=0;j<3;j++)rect(16+j*3,Math.abs(j-1)*2,2,2,'#ffe878');
 }
 if(k===0){
  const h=attack?23:warning?12+bob:19+bob;
  gardenSprite(attack?0:1,-12,10-h,24,h);
  if(!attack)enemyBlink(e,24,h,10,'#ffdfbd',.56,.66,.7,.66);
 }else if(k===1){
  const id=e.guard?3:2,h=e.guard?17:21;
  if(f&&gardenSheet.naturalWidth)enemyStride(gardenSheet,gardenBoxes[id],28,h,10,f/(attack?1.4:4),3,.22,1);
  else gardenSprite(id,-14,10-h,28,h);
  if(attack||clock<e.next-54)for(let i=0;i<4;i++)rect(-11-(f+i*5)%20,8-Math.abs(Math.sin(f/6+i))*5,3,2,'#ffd49c');
 }else if(k===2||k===4){
  const moth=k===2,step=Math.floor(f/(moth?3:2))%6;
  const down=step>=3;
  if(!moth){
   const radius=(warning?9:5)+2*bob;
   ctx.save();ctx.globalAlpha=.38;ctx.fillStyle='#ffe550';ctx.beginPath();ctx.arc(-6,6,radius,0,Math.PI*2);ctx.fill();ctx.restore();
   if(f)for(let i=0;i<6;i++)rect(-12-i*3,6+Math.sin((f-i*3)/6)*4,2,2,'#fff187');
  }
  const h=[24,21,17,16,18,21][step];
  gardenSprite(k*2+Number(down),-14,-h*(down ? .56:.62),28,h);
 }else if(k===3){
  if(e.guard){if(attack)ctx.rotate(f*.19);gardenSprite(7,-11,-10,22,20)}
  else{
   const w=27+bob*2;
   gardenSprite(6,-w/2,-10,w,20);
   for(let j=0;j<2;j++)rect(w/2-7+j*5+Math.sin(f/8+j),-10+Math.cos(f/8+j),2,2,'#ffd0fe');
  }
 }else{
  const slam=attack&&age>=10,h=slam?27:warning?39+bob:34+bob;
  if(clock<e.flash&&f%6<3)ctx.globalAlpha=.52;
  gardenSprite(slam?11:10,-21,16-h,42,h);
  for(let i=0;i<3;i++)rect(-10+i*7,-24,6,3,i<e.hp?'#ff4072':'#533550');
  for(let i=0;i<3-e.hp;i++)sprite(['.p','p.','pp','.p'],{p:'#412249'},i*12-9,18-h,1.5);
  if(slam&&f)for(let i=0;i<8;i++)rect((i%2?1:-1)*(15+age*.5),14-Math.sin((age-10)*.12)*(i+5),2,2,'#fabfff');
 }
}
function gardenTile(a,b,w,i){
 const p=platforms[i],f=reduced?.matches?0:clock,kind=platformKind(i);
 const id=i%4===0?12:kind==='spring'?13:kind==='blink'?15:14;
 const count=Math.ceil(w/82),size=w/count,phase=(clock+i*31)%240;
 ctx.save();ctx.translate(a+w/2,b);
 if(id===14&&f)ctx.rotate(.025*Math.sin(f/18+i)+(ride===p ? .05*Math.sign(x-a-w/2):0));
 if(id===15){
  if(p.off)ctx.globalAlpha=.25;
  else if(phase>135)ctx.globalAlpha=f ? .72+.26*Math.cos(f/4):.8;
 }
 const age=clock-p.bounce;
 const spring=id===13&&age<22&&f?Math.sin(age*.47)*(1-age/22)*7:0;
 const width=p.off?size*.44:size;
 for(let j=0;j<count;j++){
  const left=-w/2+j*size+(size-width)/2;
  gardenSprite(id,left,(id===12?-5:-1)+spring,width+.4,(id===12?34:28)-spring);
  if(id===12&&f)for(let m=0;m<2;m++){
   const u=left+size*(m ? .78:.2)+Math.sin(f/14+i+m);
   rect(u,-5,1,7,'#86b342');rect(u-2,-6,5,2,'#ffc3e4');rect(u,-7,1,4,'#fff296');
  }
 }
 if(id===14&&f)for(const side of [-1,1])for(let j=0;j<6;j++){
  const u=side*w*.32+Math.sin(f/17+j*.3)*j*.65;
  rect(u,13+j*3,2,4,'#426532');rect(u+side,13+j*3,3,2,'#a4d443');
 }
 if(id===15&&!p.off){
  rect(-w/2+3,1,(w-6)*Math.min(1,(180-phase)/45),2,phase>135?'#ffdc80':'#9dffff');
 }
 if(id===15&&p.off&&f&&phase<204)for(let j=0;j<8;j++)rect(-w/2+j*w/8,180-phase+j%3,2,2,'#9fffff');
 ctx.restore();
}
function gardenEffects(){
 const f=reduced?.matches?0:clock;
 for(const b of shots){
  if(b.kind==='trail')rect(b.x-5,b.y,10,2,b.age>66?'#e6a5f8':'#a65ff7');
  else if(b.kind==='wave')sprite(['..w..','.wpw.','pwpwp','ppppp'],{p:'#9634c3',w:'#ffb4fa'},b.x-5,b.y-5,2);
  else for(let i=0;i<10;i++)rect(b.x+Math.sin(i*3+f/12)*9,b.y+Math.cos(f/10+i)*8,2,2,i%2?'#ffaf19':'#fff796');
 }
 if(slow)for(let i=0;i<5;i++)rect(x+13*Math.cos(i+f/8),y-20+i*4,2,2,'#ffdb31');
}
const lagoonSheet=new Image();
function lagoonPopulate(){
 // Home, altitude, attack length and recovery.
 [[214,236,70,98],[510,70,65,70],[768,78,52,82],
  [1075,210,37,103],[1220,107,50,105],[1494,65,55,88]].forEach(([home,alt,duration,rest],k)=>{
  enemies.push({lagoon:true,type:0,k,home,alt,duration,rest,dir:-1,hp:k===5?4:1,next:0,flash:0,phase:0});
 });
}
function lagoonMove(p,i,a,b,dy,period){
 const angle=clock*2*Math.PI/period+i*2,load=ride===p;
 let nx=a,ny=b+dy*Math.sin(angle);
 if(i<4){
  p.weight=load?(p.weight||0)+1:Math.max(0,(p.weight||0)-2);
  if(p.weight>=67){p.until=clock+76;ride=null;ground=false;grace=0}
  p.off=clock<p.until;
  ny+=p.off?Math.min(145,8*(p.until-clock),8*(clock-p.until+76)):p.weight*.35;
  nx+=5*Math.sin(angle*.8);
 }else if(i<8){
  nx+=14*Math.sin(angle);
  ny+=7*(1-Math.cos(angle))+ (load?3:0);
 }else{
  const q=(clock+38*i)%264;
  p.pulse=q;
  if(q>=194&&ride===p){ride=null;ground=false;grace=0}
  p.off=q>=194;
  if(p.off)ny+=(255-ny)*Math.min(1,(q-194)/16,(264-q)/23);
 }
 if(ride===p){x+=nx-p[0];y+=ny-p[1]}
 p[0]=nx;p[1]=ny;p.item.x=nx+p[2]/2;p.item.y=(p.off?b:ny)-29;
}
function lagoonPatrol(e){
 const {k,home,alt,duration}=e,fast=e.hp<=2&&k===5;
 const f=++e.phase;
 if(e.start==null){
  const span=[0,44,35,35,46,fast?13:5][k];
  e.x=home+span*Math.sin(f/(fast?12:32));
  e.y=alt+((k===2||k===4)?9*Math.sin(f/15):0);
  if(clock>=safeUntil&&clock>=e.next&&Math.abs(x-e.x)<(k===5?164:132)){
   e.start=clock+(fast?26:36);e.ox=e.x;e.oy=e.y;
  }
 }
 const age=e.start==null?-200:clock-e.start;
 e.age=age;e.warning=e.start!=null&&age<0;e.attack=age>=0&&age<duration;
 if(!e.attack)e.dir=x<e.x?-1:1;
 if(age===0){
  e.dir=x<e.x?-1:1;
  e.dx=e.dir*Math.min(94,Math.abs(x-e.x)+10);
  e.dy=Math.min(126,Math.max(-25,y-14-e.y));
 }
 e.guard=k===1&&(e.attack||e.warning);
 if(!e.attack)return;
 const u=age/duration,arc=Math.sin(Math.PI*u);
 if(!k){
  e.x=e.ox+e.dx*arc;e.y=alt-147*arc;
 }else if(k===1){
  e.x=home+100*Math.sin(Math.asin((e.ox-home)/100)+e.dir*2*Math.PI*u);
 }else if(k===2||k===4){
  e.x=e.ox+arc*e.dx;e.y=e.oy+arc*e.dy*(k===4 ? .65:1);
 }else if(k===5){
  e.y=alt+Math.max(0,1-Math.abs(age-44)/10)*140;
  if(fast&&age===8)shots.push({kind:'jet',x,y:0,age:0,vx:0,vy:0});
  if(age===2)shots.push({kind:'surf',x:e.x,y:74,age:0,vx:e.dir*2,vy:0});
 }
 if(k===3&&age%14===0||k===4&&age===18||k===5&&(age===0||fast&&(age===12||age===24))){
  const speed=k===3?1.55:k===4?1.8:2.25;
  const angle=Math.atan2(y-13-e.y,Math.max(20,Math.abs(x-e.x)));
  for(const turn of k===4?[-.38,0,.38]:[0]){
   shots.push({kind:k===3?'bubble':'orb',age:0,x:e.x+e.dir*11,y:e.y,vx:e.dir*speed*Math.cos(angle+turn),vy:speed*Math.sin(angle+turn)});
  }
 }
 if(age===duration-1){e.start=null;e.next=clock+(fast?46:e.rest)}
}
function lagoonUpdate(){
 if(slow)slow--;
 for(let i=shots.length-1;i>=0;i--){
  const b=shots[i];b.x+=b.vx;b.y+=b.vy;b.age++;
  if(b.kind==='bubble')b.y+=.38*Math.cos(b.age/6);
  if(b.age>(b.kind==='jet'?45:104)||b.y>270)shots.splice(i,1);
 }
}
function lagoonContact(prev){
 for(let j=shots.length-1;j>=0;j--){
  const b=shots[j];
  if(b.kind==='jet'?b.age<33||Math.abs(b.x-x)>9||y<48:Math.hypot(b.x-x,b.y-y+11)>11)continue;
  if(b.kind==='bubble'){
   if(!slow){slow=23;v=-1;shots.splice(j,1);sound.fx('water')}
   continue;
  }
  hurt(Math.sign(b.vx)||1);return true;
 }
 for(const e of enemies){
  const boss=e.k===5;
  if(e.dead||clock<e.flash||Math.abs(x-e.x)>(boss?21:14)||y<e.y-(boss?14:9)||y>e.y+(boss?35:29))continue;
  if(!e.guard&&v>0&&prev<=e.y-(boss?8:3)){
   sound.fx('enemy');v=boss?-5.65:-5.5;ground=false;ride=null;grace=slow=0;
   if(--e.hp===0){e.dead=clock;if(boss)shots=[]}
   else{e.flash=clock+21;e.attack=e.warning=false;e.start=null;e.next=clock+43;shots=[]}
   return false;
  }
  hurt(x<e.x?-1:1);return true;
 }
 return false;
}
const lagoonBoxes=[
 [1,28,293,280],[320,62,296,216],[648,73,261,205],[915,61,339,217],
 [20,320,289,275],[314,409,315,171],[627,408,308,219],[945,410,308,132],
 [0,645,305,249],[307,634,322,278],[631,633,307,288],[966,635,282,295],
 [4,1008,305,201],[316,1010,300,170],[620,1041,316,147],[941,1022,312,187]
];
function lagoonSprite(id,a,b,w,h){
 if(lagoonSheet.naturalWidth)ctx.drawImage(lagoonSheet,...lagoonBoxes[id],a,b,w,h);
 else rect(a,b,w,h,id<12?'#176687':'#518354');
}
function lagoonTile(a,b,w,i){
 const p=platforms[i],f=reduced?.matches?0:clock,id=i%4===0?12:i<4?13:i<8?14:15;
 const n=Math.ceil(w/82),span=w/n;
 ctx.save();ctx.translate(a+w/2,b);
 if(id===14){
  const sway=levels[6][i][0]-a;
  for(const side of [-1,1]){
   for(let j=0;j<b+4;j+=3){
    const u=side*w*.34+sway*j/b;
    rect(u,-j,2,4,'#503720');rect(u+1,-j,1,3,'#bb9947');
    if(j%15===0){rect(u+Math.sin(f/13+j)*2-1,-j,4,4,'#649630');rect(u,-j,2,1,'#cef371')}
   }
  }
 }
 if(id===13||id===14)ctx.rotate((ride===p?(x-a-w/2)*.004:0)+.025*Math.sin(f/18+i));
 if(p.off)ctx.globalAlpha=.45;
 for(let j=0;j<n;j++)lagoonSprite(id,j*span-w/2,id===12?-6:id===13?-4:-1,span+.4,id===12?34:id===13?19:id===14?17:28);
 if(id===15){
  rect(-w/2+3,0,(w-6)*Math.min(1,Math.max(0,(194-p.pulse)/44)),2,p.pulse>150?'#ffba54':'#aaffff');
  for(let j=0;j<3;j++)rect((j-1)*w*.32,22+(f+j*15)%27,1,4,'#94ffff');
 }
 if(id===13){
  for(let j=0;j<3;j++)rect(-w/2+4+j*14,14+Math.sin(f/8+j),10,1,'#d3ffff');
  if(p.weight>25)rect(-w/2,1,w*(67-p.weight)/42,2,'#ffd966');
 }
 ctx.restore();
}
const birdCycle=[[4,25,-13],[4,21,-11],[5,16,-4],[6,17,-3],[6,21,-4],[6,18,-3],[5,15,-4],[4,19,-10]];
function lagoonEnemy(e){
 const {k,attack,warning,age}=e,f=reduced?.matches?0:clock,beat=Math.sin(f/6);
 ctx.scale(e.dir,1);
 if(k===5&&f){
  for(let j=0;j<10;j++){
   const wave=Math.sin(f/7+j*.38)*3;
   rect(-15-j*1.6,-9+wave,3,2,'#e4fcff');
   rect(12-j*2,5+j+wave,3,1,'#ffca62');
  }
 }
 if(warning&&k!==0){
  const h=k===5?-30:-24;
  rect(-2,h,5,10,ink);rect(-1,h+1,3,5,'#ffe467');rect(-1,h+7,3,2,'#ffe467');
 }
 if(k===0){
  if(!attack){
   if(warning)for(let j=0;j<5;j++)sprite(['.cc.','c..c','.cc.'],{c:'#e8ffff'},j*5-10,-(f+j*6)%31,1);
   return;
  }
  ctx.rotate(.7-1.45*Math.cos(age*Math.PI/70)+beat*.14);
  if(f)for(let j=0;j<6;j++)rect(-9-j,7+j+2*Math.sin(f/2+j*.6),3,2,j%2?'#fffaf2':'#ff964e');
  lagoonSprite(0,-12,-11,24,22);
  for(let j=0;j<4;j++)rect(-14-j*2,8+Math.sin(f/3+j)*4,2,2,'#e1ffff');
 }else if(k===1){
  if(e.guard){
   ctx.rotate(attack?f*.31:beat*.08);lagoonSprite(2,-12,-10,24,20);
  }else{
   if(f&&lagoonSheet.naturalWidth)enemyStride(lagoonSheet,lagoonBoxes[1],28,20,10,f/4,2,.19,1);
   else lagoonSprite(1,-14,-10,28,20);
   if(clock<e.next-39)for(let j=0;j<3;j++)rect(8*Math.cos(f/6+j*2),-14+2*Math.sin(f/6+j),3,2,'#ffe06a');
  }
 }else if(k===2){
  const [id,h,top]=birdCycle[Math.floor(f/3)%8];
  if(attack)ctx.rotate(.78*Math.cos(age*Math.PI/52));
  if(attack&&age<32)lagoonSprite(7,-15,-6,30,13);
  else lagoonSprite(id,-15,top,30,h);
 }else if(k===3){
  if(f&&lagoonSheet.naturalWidth)enemyStride(lagoonSheet,lagoonBoxes[3],30,20,10,f/5,2,.18,1);
  else lagoonSprite(3,-15,-10,30,20);
  for(let j=0;j<3;j++)rect(1+j+Math.sin(f/5+j),-6-j*2,2,3,'#eb3674');
  if(warning){ctx.fillStyle='#ffafd0';ctx.beginPath();ctx.arc(8,2,3+beat,0,7);ctx.fill()}
 }else if(k===4){
  const h=attack?13:22+beat;lagoonSprite(8,-15,-h/2,30,h);
  for(let j=0;j<4;j++)rect(-12-j*3,4*Math.sin(f/6+j),3,2,'#77f6ff');
 }else{
  if(clock<e.flash&&f%6<3)ctx.globalAlpha=.52;
  lagoonSprite(warning||attack&&age<27?10:9,-26,-18+beat,49,37);
  for(let j=0;j<4;j++)rect(-15+j*8,-22,7,3,j<e.hp?'#ff4474':ink);
  if(warning){
   ctx.fillStyle='#8afaff';ctx.beginPath();ctx.arc(22,5,3+(age+43)*.12,0,7);ctx.fill();rect(20,2,3,2,'#fff');
  }
  for(let j=0;j<7;j++)rect(-16-j*2,-5+Math.sin(f/6+j*.5)*3,3,1,'#e9ffff');
 }
}
function lagoonNeck(){
 const e=enemies[5],f=reduced?.matches?0:clock;
 if(camera<930)return;
 const top=e.y+(e.dead?(clock-e.dead)*5:0);
 if(top>262)return;
 ctx.save();ctx.translate(e.x,0);ctx.scale(e.dir,1);
 if(lagoonSheet.naturalWidth){
  for(let j=231;j>top+15;j-=7){
   const a=-20+10*Math.sin((j-top-20)*.055+f/22);
   ctx.drawImage(lagoonSheet,973,831+(Math.floor(j/7)%3)*19,164,31,a-12,j,26,9);
  }
  if(top<231)lagoonSprite(11,-29+9*Math.sin(f/22),top-2,33,33);
 }
 for(let j=0;j<18;j++)rect(-43+j*3,235-11*Math.abs(Math.sin(f/8+j)),3,5,'#c9ffff');
 ctx.restore();
}
function lagoonEffects(){
 const f=reduced?.matches?0:clock;
 for(const b of shots){
  if(b.kind==='jet'){
   rect(b.x-10,78,20,3,'#ffbc55');
   if(b.age>=33){rect(b.x-7,48,14,185,'#37cafa');rect(b.x-3,48,6,185,'#cfffff')}
   else for(let j=0;j<4;j++)rect(b.x-7+j*4,76-(j*5+f)%18,2,3,'#bfffff');
  }else if(b.kind==='surf'){
   sprite(['..cc.','.cwwc','cww..','wwwww'],{c:'#0d77bc',w:'#aaffff'},b.x-5,b.y-5,2);
  }else{
   ctx.beginPath();ctx.arc(b.x,b.y,6,0,7);ctx.lineWidth=2;ctx.strokeStyle='#197cbb';ctx.stroke();
   ctx.fillStyle=b.kind==='bubble'?'#99e9ff85':'#23d8ff';ctx.fill();rect(b.x-3,b.y-4,3,2,'#fff');
  }
 }
 if(slow>0&&slow<6)for(let i=0;i<8;i++)rect(x+(25-slow)*Math.cos(i*.785),y-13+(25-slow)*Math.sin(i*.785),2,2,'#c4ffff');
 if(slow){ctx.beginPath();ctx.arc(x,y-13,18,0,7);ctx.strokeStyle='#90faff';ctx.lineWidth=2;ctx.stroke()}
}
function populate(){
 enemies=[];
 if(stage===6)return lagoonPopulate();
 if(stage===5)return gardenPopulate();
 if(stage===4)return cavePopulate();
 if(stage===3){
  for(const [wind,tile,dx] of [[8,1,52],[9,4,84],[10,5,35],[7,7,35],[12,8,136],[11,10,12]]){
   enemies.push({wind,tile,type:0,home:platforms[tile][0]+dx});
  }
  return;
 }
 if(stage===2){
  for(const [hill,tile,dx,phase] of [[8,3,26,0],[9,4,130,82],[10,5,27,11],[11,6,26,90],[12,9,20,55]]){
   enemies.push({hill,tile,type:0,home:platforms[tile][0]+dx,phase});
  }
  return;
 }
 if(stage===0){
  for(const [type,i,offset,phase] of [[0,2,27,31],[2,3,35,8],[1,4,146,88],[2,7,29,63],[1,8,142,27],[0,10,26,52],[2,11,24,120]]){
   const [a,b]=platforms[i];
   enemies.push({type,home:a+offset,floor:b,phase});
  }
  return;
 }
 if(stage===1){
  enemies.push(
   {type:4,river:'fish',home:203},
   {type:1,river:'frog',home:483},
   {type:2,river:'dragonfly',home:738},
   {type:0,river:'crab',home:1046},
   {type:0,river:'slime',home:1236},
   {type:0,river:'otter',home:1414}
  );
  return;
 }
 for(const i of [4,8]){
  const [a,b]=platforms[i];
  const type=(stage+i/4)%2;
  enemies.push({type,home:a+115,floor:b});
 }
 // Los voladores vigilan los huecos, lejos de las zonas de reaparición.
 if(stage===7||stage===9)enemies.push({type:2,home:189,floor:159});
 if(stage>=7)enemies.push({type:3,home:stride+274,floor:153});
}
let safeUntil=0,drift=0,shots=[],ripples=[];
function splash(a,b){
 ripples.push({a,b,start:clock});
 if(Math.abs(a-x)<285)sound.fx('water');
}
const riverSheet=new Image();

const riverFrames=[
 [22,90,298,217],[323,107,296,170],[635,73,298,214],[946,107,280,175],
 [14,385,307,231],[370,347,229,268],[655,380,241,219],[928,346,320,241],
 [25,713,285,165],[347,650,255,258],[651,660,282,245],[969,686,236,197],
 [25,975,279,213],[338,1001,265,201],[636,957,286,250],[953,949,274,239]
];
function riverFrame(n,a,b,w,h){
 ctx.drawImage(riverSheet,...riverFrames[n],a,b,w,h);
}
function riverTile(a,b,w,i){
 const p=platforms[i],time=reduced?.matches?0:clock;
 const id=[4,0,0,0,4,1,2,1,4,3,3,3,4][i];
 const count=Math.ceil(w/90),width=w/count;
 ctx.save();
 if(p.off)ctx.globalAlpha=.32;
 ctx.globalAlpha*=1-.12*fade;
 if(i===10&&!p.off){
  for(let j=0;j<12;j++){
   rect(a+8+j*3,b+6,3,Math.max(0,219-b-6),j%2?'#70e6ff':'#319edd');
   rect(a+8+j*3,b+6+(j*7+time*2)%Math.max(1,211-b),2,5,'#e2ffff');
  }
 }
 for(let j=0;j<count;j++){
  const left=a+j*width;
  const h=[31,19,32,24,48][id]-(id===2?Math.max(0,10-(clock-(p.bounce??-100))):0);
  riverFrame(id,left-(j?3:0),b-h*[.35,.26,.51,.32,.28][id],width+(j?3:0),h);
 }
 ctx.restore();
 if(p.off)return;
 if(p.crack>50||p.sinking){
  for(let j=0;j<4;j++)rect(a+w*j/4,b-2,w/7,2,'#ffcf65');
 }
 for(let j=0;j<count;j++){
  const phase=time/18+i+j,u=a+width*(j+.5);
  if(b>191)rect(u-14+3*Math.sin(phase),217,28,1,'#dbffff');
  if(fade||id===3){
   ctx.save();ctx.globalAlpha=(.68+.3*Math.sin(phase))*(id===3?1:fade);
   const color=id===2?'#ffadf9':'#a4ffff';
   rect(u-width*.38,b,width*.76,1,color);
   rect(u+9,b-4,1,5,color);rect(u+7,b-2,5,1,'#ffffff');ctx.restore();
  }
 }
}
function riverCreature(e){
 const time=reduced?.matches?0:clock;
 if(e.hidden){
  if(e.warning)for(let j=0;j<4;j++)sprite(['.ww.','w..w','.ww.'],{w:'#cdffff'},j*4-7,-(time+j*7)%21,1);
  return;
 }
 ctx.save();
 if(e.warning&&!e.dead){
  rect(-3,-26,7,12,ink);rect(-1,-25,3,6,'#ffed64');rect(-1,-18,3,3,'#ffed64');
 }
 const bob=Math.sin(time/5);
if(e.river==='dragonfly'&&flap(e,4,x<e.x?-1:1)){ctx.restore();return}
 let id,w,h;
 switch(e.river){
  case 'fish':id=5;w=19;h=24;ctx.rotate((clock%186-95)*.022);break;
  case 'frog':id=e.leaping?15:6;w=24;h=e.warning?14:21+bob;
   if(e.leaping===e.left)ctx.scale(-1,1);break;
  case 'dragonfly':id=7;w=30;h=19+4*Math.sin(time*.75);
   if(fade)rect(-12,-3,24,2,'#90ffff');break;
  case 'crab':id=e.guard?12:8;w=26;h=(e.guard?21:15)+bob;break;
  case 'slime':id=e.warning?13:9;w=23;h=e.warning?14:22+bob;break;
  case 'otter':id=e.throwing?14:10;w=26;h=23+bob;break;
 }
 if(time&&e.river==='crab'){
  const raised=e.guard||(e.warning&&time%12<6);
  enemyStride(riverSheet,riverFrames[raised?12:8],w,raised?21+bob:15+bob,8,time/3,2,.16,.85);
 }else{
  if(time&&e.warning&&e.river==='otter')ctx.rotate(.09*Math.sin(time*.55));
  if(time&&e.warning&&e.river==='frog')h+=Math.sin(time*.65)*1.5;
  riverFrame(id,-w/2,8-h,w,h);
  if(id===6)enemyBlink(e,w,h,8,'#aaca24',.52,.40,.23,.34);
  if(id===10)enemyBlink(e,w,h,8,'#bc794d',.24,.26,.47,.26);
  if(id===9)enemyBlink(e,w,h,8,'#48d9df',.40,.68,.64,.68);
 }
 ctx.restore();
}
function riverPatrol(e){
 const wave=Math.sin;
 e.x=e.home;
 switch(e.river){
  case 'fish':{
   const phase=clock%186,p=Math.max(0,(phase-52)/86);
   e.warning=phase>=12&&phase<52;
   e.hidden=phase<52||phase>138;
   e.x+=Math.min(1,p)*54-27;
   e.y=219-4*p*(1-p)*72;
   if(phase===52||phase===138)splash(e.x,217);
   break;
  }
  case 'frog':{
   const from=platforms[3],a=from[0]+24;
   const phase=(clock+92)%260;
   const p=Math.min(1,(phase%130)/72);
   e.warning=phase%130>=105;e.leaping=p<1;e.left=phase>=130;
   const u=phase<130?p:1-p;
   e.x=a+(e.home-a)*u;
   e.y=from[1]*(1-u)+205*u-8-4*p*(1-p)*57;
   break;
  }
  case 'dragonfly':{
   const phase=clock%210;
   e.warning=phase>=95&&phase<124;
   const dive=phase<124?0:wave((phase-124)*Math.PI/86);
   e.x+=32*wave(clock/34)-34*dive;
   e.y=82+9*wave(clock/18)+78*dive;
   break;
  }
  case 'crab':
   e.x+=30*wave(clock/36);e.y=197;
   e.guard=clock%165>110;e.warning=clock%165>=89&&!e.guard;
   break;
  case 'slime':
   e.y=174-21*Math.max(0,wave(clock*2*Math.PI/87.5));
   e.warning=clock%175>145;
   if(clock%175===0&&x>1070&&x<e.x)shots.push({x:e.x-7,y:e.y-1});
   break;
  case 'otter':
   e.x+=14*wave(clock/16);e.y=172;
   e.warning=clock%195>=163;
   e.throwing=clock%195<20;
   if(clock%195===0&&x>1210&&x<e.x-36)
    shots.push({shell:true,x:e.x-9,y:e.y-3,vy:-2.3});
   break;
 }
}
function patrol(){
 if(stage===6)lagoonUpdate();
 if(stage===5)gardenUpdate();
 if(stage===4)caveShots();
 if(stage===3)windShots();
 if(stage===2)hillAir();
 if(stage===1){
  shots=shots.filter(b=>{
   if(!b.shell)return (b.x-=1.22)>1090;
   b.x-=1.85;b.y+=b.vy;b.vy+=.058;
   if(b.y>217)splash(b.x,217);
   return b.y<=217;
  });
  ripples=ripples.filter(r=>clock-r.start<30);
 }
 for(const e of enemies){
  if(e.dead)continue;
  if(e.lagoon){lagoonPatrol(e);continue}
  if(e.garden){gardenPatrol(e);continue}
  if(e.cave){
   e.hidden=!!platforms[e.tile].off&&e.species!==2&&e.species!==4;
   if(e.hidden){e.launch=null;e.next=clock+20}
   else cavePatrol(e);
   continue
  }
  if(e.wind){windPatrol(e);continue}
  if(e.hill){hillPatrol(e);continue}
  if(!stage){cherryPatrol(e);continue}
  if(e.river){riverPatrol(e);continue}
  const f=clock*(1+stage*.025);
  e.x=e.home;e.y=e.floor-8;
  if(e.type===0)e.x+=29*Math.sin(f/36);
  if(e.type===1){
   const p=(f%112)/55;
   if(p<1)e.y-=4*p*(1-p)*46;
  }
  if(e.type===2){
   e.x+=25*Math.sin(f/31);
   e.y+=43*Math.sin(f/19);
  }
 if(e.type===3)e.y-=108*(1+Math.cos(f/29))/2;
 }
}
function contact(prev){
 if(stage<=6&&clock<safeUntil)return false;
 if(stage===6)return lagoonContact(prev);
 if(stage===5)return gardenContact(prev);
 if(stage===4){
  const hit=shots.find(b=>Math.hypot(b.x-x,b.y-y+11)<(b.k===4?13:11));
  if(hit){hurt(Math.sign(hit.vx));return true}
 }
 if(stage===3&&shots.some(b=>Math.hypot(b.x-x,b.y-y+14)<11)){hurt(Math.sign(shots[0].vx));return true}
 if(stage===1){
  const hit=shots.findIndex(b=>Math.hypot(b.x-x,b.y-y+13)<12);
  if(hit>=0){
   const [shot]=shots.splice(hit,1);
   if(shot.shell)hurt(-1);
   else{drift=-4;v=-3;ground=false;grace=0;ride=null;splash(x,y);sound.fx('water')}
   return true;
  }
 }
 for(const e of enemies){
  if(e.dead||e.hidden||Math.abs(x-e.x)>(e.wind?12:15)||y<e.y-9||y>e.y+(e.wind?26:32))continue;
  if((!stage||e.type<2||e.river==="dragonfly")&&!e.guard&&v>0&&prev<=e.y-3){
   sound.fx("enemy");e.dead=clock;v=-5.5;ground=false;ride=null;grace=0;
  }else if(e.river==='otter'){
   if(clock<(e.cooldown||0))continue;
   e.cooldown=clock+50;drift=x<e.x?-2.8:2.8;
   v=-3.5;ground=false;grace=0;ride=null;sound.fx('water');
  }else{hurt(x<e.x?-1:1);return true}
 }
 return false;
}
let clock,ride,hazards;
let jumping=false,levelTicks=0,result='';
function platformKind(i){
 if(stage===4&&[1,3,6].includes(i))return 'crumble';
 if(stage===4&&[7,9,10].includes(i))return 'blink';
 if(stage===2&&(i===7||i===2&&!platforms[i].closed))return 'spring';
 if(i%4===0)return '';
 if(stage===1&&i===6)return 'spring';
 if(stage===1&&(i===5||i===7))return 'lilyPad';
 if(stage===5&&i%2===1&&i<6)return 'spring';
 if(stage===5&&i>=9)return 'blink';
 if(stage===7&&i%4===2)return 'blink';
 if(stage===8&&i%4===1)return 'crumble';
 if(stage===9&&i===6)return 'spring';
 return '';
}
function moveScenery(){
 clock++;
 platforms.forEach((p,i)=>{
  const [a,b,,dx,dy,period]=levels[stage][i];
  p.oldY=p[1];
  if(stage===6&&i%4)return lagoonMove(p,i,a,b,dy,period);
  if(stage===5&&(i===2||i===6||i===7))return gardenMove(p,i,a,b,dx,dy,period);
  if(stage===3&&i%4){windMove(p,i,a,b,dx,period);return}
  if(stage===2&&i%4){hillMove(p,i,a,b);return}
  const kind=platformKind(i);
  if(kind==='blink')p.off=(clock+i*31)%240>=180&&ride!==p;
  if(kind==='crumble'||kind==='lilyPad'){
   if(ride===p&&!p.off)p.crack=(p.crack||0)+1;
   if(p.crack>=(kind==='lilyPad'?90:65)&&!p.off){p.off=true;p.restoreAt=clock+110;ride=null;ground=false;grace=0}
   if(p.off&&clock>=p.restoreAt){p.off=false;p.crack=0}
  }
  if(kind==='lilyPad'){
   const sink=p.off?25:Math.max(0,(p.crack||0)-50)*.5;
   const nx=a+6*Math.sin(clock/38+i);
   if(ride===p)x+=nx-p[0];
   p[0]=nx;p[1]=b+sink;
   p.item.x=nx+p[2]/2;p.item.y=p[1]-29;
   if(ride===p)y+=p[1]-p.oldY;
   if(p.off&&p.restoreAt===clock+110)splash(a+p[2]/2,217);
  }
  if(!period)return;
  const wave=Math.sin(clock*2*Math.PI/period+i*2);
  let nx=a+dx*wave,ny=b+dy*wave;
  if(stage===1&&i===10){
   const phase=clock%period;
   p.sinking=phase>=124&&phase<156;
   const depth=Math.max(0,Math.min(1,(phase-142)/14,(period-phase)/14));
   ny+=(224-ny)*depth;
   p.off=ny>215;
   if(p.off&&ride===p){ride=null;ground=false;grace=0}
  }
  if(ride===p){x+=nx-p[0];y+=ny-p[1]}
  p[0]=nx;p[1]=ny;
  p.item.x=nx+p[2]/2;p.item.y=ny-29;
 });
 patrol();
 hazards=traps[stage].map(([a,b,range,period])=>[a,b+range*Math.sin(clock*2*Math.PI/period+2.1)]);
}
const held=new Map();
let stage=0,state='ready',platforms,items,x,y,v,ground,grace,buffer,face,lives,score,t=0,wait;
// Los nombres se pueden completar sin cambiar las claves del progreso.
const gifts=Array.from({length:10},(_,i)=>({cost:(i+1)*9,name:''}));
gifts[0].name='Leo Chihuahua';
gifts[1].name='Lily Rayitas';
gifts[2].name='Noche de luna';
const moonlight=new Image();

let night=false,fade=0;
gifts[3].name='Capucha Simi';
const equipped=[false,false,false,false];
let idleTicks=0;
const best=Array(10).fill(0),stars=Array(10).fill(0);
const storageKey='bosque-corazones-v1';
const collected=new Set();
let unlocked=0,localOnly=false;
try{
 const saved=JSON.parse(localStorage.getItem(storageKey)||'{}');
 if(Array.isArray(saved.ids))for(const id of saved.ids){
  if(Number.isInteger(id)&&id>=0&&id<90)collected.add(id);
 }
 night=saved.night===true&&collected.size>=gifts[2].cost;
 equipped.forEach((_,i)=>{equipped[i]=saved.equipped?.[i]===true&&collected.size>=gifts[i].cost});
 equipped[2]=false;
 if(equipped[3])equipped[1]=false;
 best.forEach((_,i)=>{
  if(Number.isInteger(saved.best?.[i])&&saved.best[i]>0)best[i]=saved.best[i];
  if([1,2,3].includes(saved.stars?.[i]))stars[i]=saved.stars[i];
 });
 if(Number.isInteger(saved.level))unlocked=Math.max(0,Math.min(9,saved.level));
}catch{localOnly=true}
function saveProgress(){
 try{localStorage.setItem(storageKey,JSON.stringify({ids:[...collected],level:unlocked,equipped,night,best,stars}))}
 catch{localOnly=true}
}
function formatTime(ticks){
 const tenths=Math.floor(ticks/6);
 return Math.floor(tenths/600)+':'+String(Math.floor(tenths/10)%60).padStart(2,'0')+'.'+tenths%10;
}
function starText(n){return '★'.repeat(n)+'☆'.repeat(3-n)}
// Una estrella por llegar, otra por los 9 corazones y otra por no perder vidas.
function finishLevel(){
 const n=1+(score===items.length)+(lives===3);
 const record=!best[stage]||levelTicks<best[stage];
 if(record)best[stage]=levelTicks;
 stars[stage]=Math.max(stars[stage],n);
 result=starText(n)+' · '+formatTime(levelTicks)+(record?' · ¡Nuevo récord!':'');
}
function collect(id){
 if(collected.has(id))return;
 collected.add(id);saveProgress();
 const index=gifts.findIndex(g=>g.cost===collected.size);
 if(index>=0){
  sound.fx("reward");
  $('notice').textContent=gifts[index].name?'¡'+gifts[index].name+' disponible!':'¡Regalo '+(index+1)+' desbloqueado!';
  $('notice').hidden=false;
  clearTimeout(collect.timeout);
  collect.timeout=setTimeout(()=>{$('notice').hidden=true},2000);
 }
}
function countLevel(i){
 let n=0;
 for(let j=0;j<9;j++)if(collected.has(i*9+j))n++;
 return n;
}
function choose(i){
 stage=i;setup();mode('play');
}
function openBook(levelsView){
 const book=$('book'),grid=$('tiles');
 $('bookTitle').textContent=levelsView?'Elige un nivel':'Mis coleccionables';
 const next=gifts.find(g=>g.cost>collected.size);
 $('summary').textContent='♥ '+collected.size+' / 90 · '+(levelsView?'Elige un nivel desbloqueado':next?'Siguiente regalo a los '+next.cost+' ♥':'¡Colección completa!');
 $('storage').textContent=localOnly?'Progreso disponible solo en esta sesión.':'Progreso guardado en este navegador.';
 grid.replaceChildren();
 const refreshSkins=[];
 gifts.forEach(({cost,name},i)=>{
  const skin=!levelsView&&(i<2||i===3);
  const moon=!levelsView&&i===2;
  const tile=document.createElement(levelsView||skin||moon?'button':'div');
  const available=levelsView?i<=unlocked:collected.size>=cost;
  tile.className='tile'+(available?' open':'');
  const label=document.createElement('span');
  label.textContent=levelsView?'Nivel '+(i+1)+' · '+chapterNames[i]:available?name||'Regalo '+(i+1):'¿?';
  if(skin){
   tile.className+=' skin';
   tile.disabled=!available;
   label.textContent=name;
   const portrait=document.createElement('canvas');
   portrait.width=168;portrait.height=144;
   portrait.dataset.reward=i;drawSticker(portrait);
   tile.append(portrait);
  }else if(moon){
   tile.className+=' skin';
   label.textContent=name;
   const globe=document.createElement('img');
   globe.src='globo-luna.webp';globe.alt='';
   tile.append(globe);
  }else if(levelsView){
   tile.disabled=!available;
   tile.onclick=()=>{book.close();choose(i)};
  }else{
   const box=document.createElement('i');
   box.className='gift';tile.append(box);
  }
  const detail=document.createElement('span');
  detail.textContent=levelsView?available?countLevel(i)+' / 9 ♥':'Bloqueado':available?'Desbloqueado':cost+' ♥';
  if(moon){
   const toggle=$('moonToggle'),page=$('moonBook');
   const sync=()=>{
    detail.textContent=available?(night?'Activo':'Activar'):cost+' ♥';
    toggle.disabled=!available;
    toggle.textContent=available?(night?'Desactivar':'Activar'):'Bloqueado';
    $('moonCount').textContent='♥ '+Math.min(cost,collected.size)+' / '+cost;
   };
   sync();
   tile.onclick=()=>{
    sync();
    toggle.onclick=()=>{
     if(!available)return;
     night=!night;saveProgress();paintCover();sync();
     if(localOnly)$('storage').textContent='Progreso disponible solo en esta sesión.';
    };
    $('moonBack').onclick=()=>page.close();
    page.showModal();
   };
  }
  if(skin&&available){
   const sync=()=>{
    detail.textContent=equipped[i]?'Desequipar':'Equipar';
    tile.setAttribute('aria-pressed',String(equipped[i]));
   };
   tile.onclick=()=>{
    equipped[i]=!equipped[i];
    if(equipped[i]&&i!==0)equipped[i===1?3:1]=false;
    refreshSkins.forEach(update=>update());saveProgress();paintCover();
    if(localOnly)$('storage').textContent='Progreso disponible solo en esta sesión.';
   };
   refreshSkins.push(sync);sync();
  }
  tile.append(label,detail);
  if(levelsView&&best[i]){
   const record=document.createElement('span');
   record.textContent=starText(stars[i])+' '+formatTime(best[i]);
   tile.append(record);
  }
  grid.append(tile);
 });
 book.showModal();
}
$('collection').onclick=()=>openBook(false);
$('map').onclick=()=>openBook(true);
$('closeBook').onclick=()=>$('book').close();
$('home').onclick=()=>menu();
function menu(){
 paintCover();
 mode('ready','Bosque de corazones','♥ '+collected.size+' / 90 · Lily & Leo',unlocked?'Continuar · Nivel '+(unlocked+1):'Jugar');
}
function spawn(){
 landing=null;jumping=false;
 pollen=[];slow=breeze=0;
 safeUntil=clock+75;drift=0;shots=[];ripples=[];
 idleTicks=0;
 ride=platforms[checkpoint];held.clear();x=ride[0]+(checkpoint?32:47);y=ride[1];follow();v=0;ground=true;grace=5;buffer=0;face=1;
}
function setup(){
 clock=0;platforms=levels[stage].map(p=>p.slice());
 checkpoint=0;populate();
 items=platforms.filter((_,i)=>i%4).map((p,j)=>{
  p.item={id:stage*9+j,x:p[0]+p[2]/2,y:p[1]-29-(stage===4&&(j===2||j===7)?17:0)};
  return p.item;
 });
 score=0;lives=3;levelTicks=0;result='';spawn();moveScenery();
}
function mode(next,title,info,action){
 if(next==="play")prepareScene();
 state=next;held.clear();buffer=0;
 if(action)$('notice').hidden=true;
 $('panel').hidden=!action;
 if(action&&next!=='ready')$('go').focus?.({preventScroll:true});
 $('again').hidden=next!=='lost';
 $('panel').className=next;
 if(action){
  $('title').textContent=title;$('info').textContent=info;$('go').textContent=action;
 }
}
function start(){
 if(state==='ready')return choose(unlocked);
 if(state==='win'){stage++;setup()}
 if(state==='end'){stage=0;setup()}
 if(state==='lost')setup();
 mode('play');
}
function pause(){
 if(state==='play')mode('paused','Pausa','Nivel '+(stage+1)+' · '+collected.size+' / 90 ♥','Continuar');
 else if(state==='paused')start();
}
$('go').onclick=start;
$('again').onclick=()=>{stage=0;setup();mode('play')};
$('reset').onclick=()=>{setup();mode('play')};
$('pause').onclick=pause;
window.onblur=()=>{held.clear();if(state==='play')pause()};
document.onvisibilitychange=()=>{if(document.hidden)window.onblur()};
function press(id,key){
 if(state!=='play')return;
 held.set(id,key);
 if(key==='jump')buffer=7;
}
const keys={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'jump',ArrowUp:'jump',KeyW:'jump'};
window.onkeydown=e=>{
 if($('moonBook').open||$('book').open||(!$('panel').hidden&&e.target?.tagName==='BUTTON'&&e.code==='Space'))return;
 if(e.code==='Escape'&&!e.repeat)pause();
 if(!keys[e.code]||(e.code==='Space'&&e.target===$('again')))return;
 e.preventDefault();
 if(e.repeat)return;
 if(!$('panel').hidden&&keys[e.code]==='jump')start();
 else press(e.code,keys[e.code]);
};
window.onkeyup=e=>held.delete(e.code);
for(const key of ['left','right','jump']){
 const el=$(key);
 el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);press(e.pointerId,key)};
 el.onlostpointercapture=el.onpointerup=el.onpointercancel=e=>held.delete(e.pointerId);
 el.oncontextmenu=()=>false;
}
const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
const hurtTime=48;
let recoil;
function hurt(direction){
 sound.fx("hit");
 lives--;
 recoil=direction;
 mode('hurt');
 wait=hurtTime;
}
function tick(){
 if(state==='paused')return;
 t++;
 if(state==='play'||state==='hurt')levelTicks++;
 if(state==='hurt'){
  if(--wait===0){
   if(lives===0){
    mode('lost','Game Over','Nivel '+(stage+1)+' · Corazones del nivel '+score+' / '+items.length,'Reintentar nivel');
   }else{
    spawn();mode('play');
   }
  }
  return;
 }
 if(state==='hug'&&--wait===0){
  if(stage===levels.length-1)mode('end','¡Juntos por fin!',result+'\n'+collected.size+' de 90 corazones en tu colección','Jugar de nuevo');
  else mode('win','¡Encontraste a Leo!',score+' de '+items.length+' corazones\n'+result,'Nivel '+(stage+2));
 }
 if(state!=='play')return;
 moveScenery();
 const previousRide=ride;ride=null;
 const inputs=[...held.values()];
 const dir=Number(inputs.includes('right'))-Number(inputs.includes('left'));
 if(dir)face=dir;
 const slick=stage===5&&ground&&shots.some(b=>b.kind==='trail'&&Math.abs(x-b.x)<9&&Math.abs(y-b.y)<6);
 const ice=slick||stage===1&&ground&&(previousRide===platforms[9]||previousRide===platforms[11]);
 drift=ice?drift*.83+dir*2.35*.17:drift*.88;
 const speed=stage===6&&slow?0:stage===5&&!ice?dir*(slow?1.89:2.35):stage===3?dir*2.35+breeze:stage===2?dir*(slow?2.04:2.35)+breeze:ice?drift:dir*2.35+(stage===1&&!ground?drift*.45:0);
 x=Math.min(worldWidth-11,Math.max(11,x+speed));
 follow();
 if(ground)grace=6;else grace--;
 if(buffer>0&&grace>0){sound.fx("jump");v=-7.6;grace=buffer=0;jumping=true}
 // Soltar el botón antes recorta el salto.
 if(jumping&&!inputs.includes('jump')&&v<-2)v=-2;
 if(v>=0)jumping=false;
 buffer--;
 const prev=y;
 v+=.38;y+=v;ground=false;
 for(const p of platforms){
  const [a,b,w]=p;
  if(p.off)continue;
  if(prev<=(p===previousRide?b:p.oldY)+0.001&&y>=b&&x>a-5&&x<a+w+5){if(stage<=6&&!previousRide&&v>1)landing={x,y:b,start:clock};
   ride=p;y=b;v=0;ground=true;jumping=false;if(platformKind(platforms.indexOf(p))==='spring'){if(stage===1){splash(x,b);p.bounce=clock}if(stage===2||stage===5)p.bounce=clock;v=stage===2?-8.15:stage===1?-8.3:-9.2;ground=false;ride=null;grace=0;sound.fx('jump')}break}
 }
 if(stage===1&&ride&&ride!==previousRide&&prev<y)splash(x,y);
 idleTicks=ground&&!dir?idleTicks+1:0;
 for(const h of items){
  if(!h.got&&Math.abs(x-h.x)<18&&Math.abs(y-15-h.y)<23){h.got=true;score++;sound.fx('heart');collect(h.id)}
 }
 if(ride===platforms[4]||ride===platforms[8])checkpoint=Math.max(checkpoint,platforms.indexOf(ride));
 const fall=v,hit=contact(prev);
 if(v!==fall)jumping=false;
 if(hit)return;
 const spike=hazards.find(([a,b])=>Math.hypot(x-a,y-13-b)<15);
 if(stage===1&&y>217){sound.fx('water');hurt(0);return}
 if(spike||y>269){
  hurt(spike?(x<spike[0]?-1:1):0);
  return;
 }
 if(((stage!==5&&stage!==6)||enemies[5].dead)&&ground&&x>=endOffset+409&&y===platforms.at(-1)[1]){
  finishLevel();
  unlocked=Math.max(unlocked,Math.min(stage+1,levels.length-1));saveProgress();
  sound.fx('win');mode('hug');x=endOffset+414;face=1;wait=90;
 }
}
const ink='#392038';
function rect(x,y,w,h,color){
 ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h);
}
function sprite(rows,palette,X,Y,s=2){
 rows.forEach((row,j)=>[...row].forEach((k,i)=>{if(palette[k])rect(X+i*s,Y+j*s,s,s,palette[k])}));
}
const gem=[
 '...oooo..oooo...',
 '..owwwwoowwwwo..',
 '.owipppwwppppwo.',
 'owiiipppppppppwo',
 'owiiappppppaapwo',
 'owapppaaaaaaapwo',
 'owpaaarrrrrrapwo',
 '.owaarrrrrrdawo.',
 '..owarrrrrdawo..',
 '...owarrrdawo...',
 '....owardawo....',
 '.....owaawo.....',
 '......owwo......',
 '.......oo.......'
];
const ruby={o:'#9a1754',w:'#ffefd9',i:'#fff',p:'#ff97bb',a:'#ff4275',r:'#f61952',d:'#b91254'};
const empty={o:ink,w:'#9d7694',i:'#dfbec7',p:'#794465',a:'#603358',r:'#542d50',d:ink};
function heart(x,y,on=true,shine=false){
 if(shine){
  ctx.save();
  ctx.shadowColor=fade>.5?'#ffca70':'#ff337a';ctx.shadowBlur=8+fade*6;
  rect(x-5,y-4,10,8,ruby.a);
  ctx.restore();
 }
 sprite(gem,on?ruby:empty,x-8,y-7,1);
 if(shine&&Math.sin(t/10+x)>.38){
  rect(x+6,y-9,1,7,'#ffffdc');rect(x+4,y-6,5,1,'#fff');
 }
}
// Capas de píxeles compartidas. El origen está entre las patas.
// Rectángulos de cada pose, en píxeles del archivo original.
const seated=[
 [[49,34,492,565],[702,34,500,565]],
 [[49,650,492,575],[702,650,419,575]]
];
const impactFrames=[[146,81,619,762],[972,81,615,762]];
const eyesClosed=new Image(),impact=new Image();
eyesClosed.src='bosque-rescate.webp';
impact.src='bosque-golpe.webp';
const strides=[
 [[30,84,566,450],[656,84,538,472]],
 [[29,684,571,492],[656,684,540,501]]
];
const friends=new Image(),running=new Image();
friends.onload=()=>{paintCover();if($('book').open)drawStickers()};
friends.src='bosque-reposo.webp';
running.src='bosque-carrera.webp';

function pose(context,sheet,frame,center,feet,height){
 if(!sheet.naturalWidth)return;
 const width=height*frame[2]/frame[3];
 context.drawImage(sheet,...frame,center-width/2,feet-height,width,height);
}
const simi=new Image();
const simiFrames=[
 [54,7,343,420],[479,7,343,420],[882,41,410,377],[1351,40,365,377],
 [47,442,340,436],[479,446,354,432],[923,446,354,432],[1364,446,354,432]
];
// Cada disfraz ocupa el mismo espacio que la pose original de Lily.
function lilySkin(){return equipped[3]?2:+equipped[1]}
function lilyPose(g,skin,action,cx,feet,height){
 const frames=[seated[0][0],seated[0][0],...strides[0],impactFrames[0],simiFrames[5]];
 const base=frames[action];
 const dance=action===5;
 const custom=skin===2||dance;
 const sheet=custom?simi:[friends,eyesClosed,running,running,impact][action];
 const frame=custom?simiFrames[dance?5+skin:action]:
  [seated[skin][0],seated[skin][0],...strides[skin],impactFrames[skin]][action];
 const width=height*base[2]/base[3];
 if(sheet.complete&&sheet.naturalWidth){
  g.drawImage(sheet,...frame,cx-width/2,feet-height,width,height);
  return;
 }
 // Mantener el atuendo equipado mientras carga la animación.
 const fallback=skin===2?simi:friends;
 const rest=skin===2?simiFrames[0]:seated[skin][0];
 if(fallback.complete&&fallback.naturalWidth){
  pose(g,fallback,rest,cx,feet,height);
 }else if(friends.complete&&friends.naturalWidth){
  pose(g,friends,seated[skin===1?1:0][0],cx,feet,height);
 }else{
  // Silueta provisional si todavía no hay ninguna imagen disponible.
  g.save();
  g.translate(cx,feet-height);
  g.scale(height/34,height/34);
  g.fillStyle=skin===2?'#fff1d3':skin===1?'#b88972':'#e8b98f';
  g.fillRect(-10,10,20,20);
  g.fillRect(-10,2,6,12);g.fillRect(4,2,6,12);
  g.fillRect(-8,28,6,6);g.fillRect(2,28,6,6);
  g.fillStyle='#392038';
  g.fillRect(-6,15,3,3);g.fillRect(3,15,3,3);
  g.fillRect(-2,21,4,3);
  g.restore();
 }
}
simi.onload=()=>{paintCover();drawStickers()};
simi.src='bosque-simi.webp?v=23';
function drawSticker(canvas){
 const i=Number(canvas.dataset.reward);
 const g=canvas.getContext('2d');
 g.clearRect(0,0,168,144);
 if(i===0)pose(g,friends,seated[1][1],84,142,140);
 else lilyPose(g,i===3?2:1,0,84,142,140);
}
function drawStickers(){
 document.querySelectorAll('.skin canvas').forEach(drawSticker);
}
function paintCover(){
 $('cover').className=night?'night':'';
 const g=$('cover').getContext('2d');
 g.clearRect(0,0,410,410);
 g.fillStyle='#49304b';g.fillRect(0,360,410,50);
 for(let i=0;i<410;i+=10){
  g.fillStyle='#6b992d';g.fillRect(i,360,10,21+i%17);
  g.fillStyle='#d6eb60';g.fillRect(i,360,10,8+i%9);
 }
 lilyPose(g,lilySkin(),0,107,361,214);
 pose(g,friends,seated[+equipped[0]][1],300,361,214);
 g.save();g.scale(4,4);
 gem.forEach((row,j)=>[...row].forEach((k,i)=>{
  if(ruby[k]){g.fillStyle=ruby[k];g.fillRect(43+i,19+j,1,1)}
 }));
 g.restore();
}
function danceSimi(){
 const beat=(idleTicks-180)*Math.PI/24;
 const side=Math.cos(beat)>=0?1:-1;
 const bounce=Math.abs(Math.sin(beat));
 ctx.translate(3*Math.cos(beat),-3*bounce);
 ctx.rotate(.16*Math.cos(beat));
 ctx.scale(side,1);
 lilyPose(ctx,lilySkin(),5,0,0,35+2*bounce);
}
function wolf(X,Y,dir,leo=false){
 const skin=+equipped[leo?0:1];
 const hurt=!leo&&state==='hurt';
 const moving=!leo&&state==='play'&&(!ground||[...held.values()].some(k=>k==='left'||k==='right'));
 const jump=moving&&!ground;
 const stride=jump?Number(v>1):Math.floor(t/6)%2;
 const bob=reduced?.matches?0:Math.sin((t+(leo?29:0))/18)*.6;
 ctx.save();
 ctx.translate(Math.round(X),Math.round(Y));
 if(!hurt&&(leo||ground))rect(-11,-2,22,3,'#31143255');
 if(hurt&&!reduced?.matches)ctx.rotate(recoil*.32*Math.sin(Math.PI*wait/hurtTime));
 if(!leo)ctx.scale(dir,1);
 if(hurt){
  lilyPose(ctx,lilySkin(),4,-2,0,36);
 }else if(moving){
  lilyPose(ctx,lilySkin(),2+stride,-4,stride?0:-1,30);
 }else if(!leo&&state==='play'&&idleTicks>=180&&!reduced?.matches&&simi.naturalWidth){
  danceSimi();
 }else{
  const close=['hug','end','win'].includes(state);
  const near=close&&state==='hug'&&!reduced?.matches?Math.min(1,(90-wait)/22):1;
  const blink=!reduced?.matches&&(t+(leo?67:0))%174<8;
  const smile=close?near>.64:blink;
  const sheet=smile&&eyesClosed.naturalWidth?eyesClosed:friends;
  const height=34+(close?0:bob);
  const frame=seated[leo?skin:0][+leo];
  // Alinear las narices aunque las orejas y colas ocupen anchos distintos.
  const nose=(frame[2]/2-(leo?(skin?18:11):12))*height/frame[3];
  const offset=close?(leo?1:-1)*(nose-12+4*(1-near)):(leo?2:-3);
  const lift=close?Math.sin(near*Math.PI)*3:0;
  if(leo)pose(ctx,sheet,frame,offset,-lift,height);
  else lilyPose(ctx,lilySkin(),smile?1:0,offset,-lift,height);
 }
 ctx.restore();
}
const thorn=[
 '.........o.........',
 '........owo........',
 '..oo....oio....oo..',
 '..owoo.ohhho.oowo..',
 '...oihooooooohio...',
 '...ohohhlllddoho...',
 '....ohllllllldo....',
 '...ohloolllooldo...',
 '.ooollrrolorrldooo.',
 'owihllrrrlrrrldhiwo',
 '.ooollrrlllrrldooo.',
 '...oldlllllllddo...',
 '....oddlllldddo....',
 '...ohodddddddoho...',
 '...oihooooooohio...',
 '..owoo.ohhho.oowo..',
 '..oo....oio....oo..',
 '........owo........',
 '.........o.........'
];
const steel={o:'#230f32',w:'#fffce7',i:'#dedaff',h:'#a094c6',l:'#523967',d:'#341e4b',r:'#ff493b'};
function obstacle(a,b){
 sprite(thorn,steel,a-9,b-9,1);
 const glare=Math.sin(t/7+a)>0?'#fff790':'#ffac43';
 rect(a-3,b,2,1,glare);rect(a+2,b,2,1,glare);
}
const bolt=['.ooo.','owhho','ohsdo','osddo','.ooo.'];
function log(a,b,w,dx,dy){
 rect(a+2,b,w-4,12,ink);rect(a,b+2,w,8,ink);
 rect(a+1,b+2,w-2,7,'#ab5033');rect(a+2,b+9,w-4,2,'#682d31');
 rect(a+2,b+1,w-4,2,'#ffe297');rect(a+1,b+3,w-2,2,'#ea9050');
 for(let j=7;j<w-8;j+=9){
  rect(a+j,b+2,4,1,'#ffbc67');rect(a+j-1,b+5,6,1,'#cf703e');
  rect(a+j,b+7,5,1,'#753438');rect(a+j+3,b+8,3,1,'#803333');
 }
 for(const k of [a+3,a+w-8]){
  rect(k-1,b+1,7,10,'#762e3088');
  sprite(bolt,{o:ink,w:'#fff',h:'#ffdc98',s:'#cc8260',d:'#874452'},k,b+4,1);
 }
 if(dx||dy){
  ctx.save();ctx.translate(Math.round(a+w/2),Math.round(b+6));
  ctx.rotate(dx?(dy?Math.PI/4:0):Math.PI/2);
  sprite(['..x.....x..','.xx.....xx.','xxxxxxxxxxx','.xx.....xx.','..x.....x..'],{x:'#fff8c4'},-5,-2,1);
  ctx.restore();
 }
}
const flora={p:'#ff78a2',w:'#fff3d7',r:'#d13274',y:'#ffd242',l:'#bbdc43',g:'#4a903c',d:'#245442'};
function terrain([a,b,w,dx,dy],i){
 if(stage===6)return lagoonTile(a,b,w,i);
 if(stage===5)return gardenTile(a,b,w,i);
 if(stage===4)return caveTile(a,b,w,i);
 if(stage===3&&windSheet.naturalWidth)return windTile(a,b,w,i);
 if(stage===2&&hillSheet.naturalWidth)return hillTile(a,b,w,i);
 if(stage===1&&riverSheet.naturalWidth)return riverTile(a,b,w,i);
 if(!stage&&cherrySheet.naturalWidth)return cherryGround(a,b,w,i);
 if(i%4){
 const p=platforms[i], kind=platformKind(i);
 if(kind==='blink'&&p.off){ctx.save();ctx.globalAlpha=.22;log(a,b,w,dx,dy);ctx.restore();return}
 if(stage===1&&kind==='spring'){
  rect(a,b,w,7,'#214852');rect(a+2,b,w-4,4,'#8dda61');
  sprite(['....p....','.p.ppp.p.','ppppwpppp','hppwwwpph','.hhyyyhh.','..hhrhh..'],paints,a+w/2-9,b-10,2);return
 }
 if(kind==='spring'){rect(a,b,w,8,'#a94e76');rect(a+3,b-5,w-6,6,'#ff9cae');rect(a+5,b+8,w-10,5,'#f8dfb5');return}
 if(kind==='crumble'&&p.off)return;
 if(stage===1){
  if(kind==='lilyPad'){
   ctx.save();ctx.globalAlpha=p.off?.45:1;
   const yy=b;
   if(p.crack&&!p.off){
    const radius=8+p.crack%25;
    rect(a+w/2-radius,218,radius*2,1,'#ceffff');
   }
   rect(a+3,yy,w-6,9,'#244b46');rect(a,yy+2,w,5,'#244b46');
   rect(a+3,yy+1,w-6,5,'#58983f');rect(a+7,yy,w-14,3,'#a4d65d');
   for(let j=8;j<w-6;j+=9)rect(a+j,yy+3,5,1,'#d0e889');
   rect(a+w/2,yy,4,5,'#244b46');
   sprite(['..wpw..','.wpppw.','wpprppw','.pwywp.','..ggg..'],flora,a+7,yy-5,1);
   ctx.restore();return;
  }
  if(i===10){
   for(let j=0;j<16;j++){
    const yy=b+6+(j*7+clock*2)%Math.floor(211-b);
    rect(a+7+j*2.5,b+8,3,211-b,j%2?'#70e6ff':'#319edd');
    rect(a+7+j*2.5,yy,2,5,'#e2ffff');
   }
   rect(a+2,217,w-4,3,'#efffff');
  }
  if(i>=9){
   rect(a+2,b,w-4,13,'#343e54');rect(a,b+3,w,7,'#343e54');
   for(let j=3;j<w-4;j+=8){rect(a+j,b+3,7,8,'#718e91');rect(a+j,b+4,5,2,'#aec3b5');rect(a+j,b,7,3,'#739b42');rect(a+j,b,4,1,'#c3e27a')}
   return;
  }
 }
 log(a,b,w,dx,dy);
 if(kind==='crumble'){for(let j=8;j<w;j+=13)rect(a+j,b+2,2,7,'#41283d')}
 return;
 }
 // Roca estratificada con grietas y musgo. El patrón permanece fijo.
 rect(a,b,w,270-b,'#422340');
 for(let row=0;b+row*14<270;row++){
  for(let j=0;j<w;){
   const n=(j*7+row*23+i*3)%17;
   const width=Math.min(10+n,w-j);
   if(width<5)break;
   const X=a+j,Y=b+row*14+5;
   const shade=['#874560','#633451','#ad5457','#78334a'][n%4];
   rect(X+1,Y,width-2,14,shade);
   rect(X+2,Y-1,width-4,3,n%2?'#ca695c':'#9d545e');
   rect(X+1,Y+3,2,5,'#e5906777');
   rect(X+width-4,Y+5,3,9,'#49244099');
   rect(X+3,Y+12,width-4,3,'#522947');
   if(n%3===0)rect(X+2,Y+9,3,2,'#3c2544');
   j+=width;
  }
 }
 rect(a,b,w,12,'#293d37');
 for(let j=0;j<w;j+=4){
  const n=(j*23+i)%11,k=Math.min(w-j,4);
  rect(a+j,b,k,9+n,'#326039');
  rect(a+j,b,k,6+n/2,'#649931');
  rect(a+j,b,k,3+n%4,'#a7d637');
  rect(a+j,b,k,1+n%3,'#f6f88c');
  if(n<4)rect(a+j,b-2,2,3,'#d3ec54');
 }
 for(const offset of [5,12,19,w-15,w-8]){
  const h=6+(offset*7)%9;
  rect(a+offset,b-h,1,h,'#547631');
  sprite(['ll.g','.ggg','..d.'],flora,a+offset-3,b-4,1);
  sprite(['..wp..','wwpppw','wpyypw','.rppr.','..rr..'],flora,a+offset-3,b-h-3,1);
 }
 for(let j=7;j<w-5;j+=23){
  const X=a+j,Y=b+8;
  const length=2+(j*3+i)%6;
  rect(X,Y,1,length*4,'#437738');
  for(let k=0;k<length;k++)sprite(['ll.g','.ggg','..d.'],flora,X+(k%2?0:-3),Y+k*4,1);
  sprite(['..ww...','wpppww.','ppyyppw','.pyyppr','.rpprr.','..rr...'],flora,X-3,Y+(j%3?length*3:-15),1);
 }
}
const paints={
 o:'#291632',d:'#473053',w:'#fffbe6',k:'#ffd5a3',a:'#ed863c',y:'#ffcc36',
 l:'#e6ff78',g:'#92d63b',s:'#378254',r:'#f13b56',b:'#a42450',h:'#ff8c83',
 p:'#bc79ff',v:'#7942aa',m:'#f4baff',c:'#71bbeb',i:'#dbffff'
};
const bugFace=[
 '..oo....oo..','..oy....yo..','...o...o....','..ooooooo...',
 '.ollllllgo..','olggggggggo.','ogwoggowggo.','ogooggooggo.',
 'oghggggghgo.','.oggyyygso..','..ossssso...','...ooooo....'
];
const segment=['..ooo..','.ollgo.','olggggo','ogyggso','ogggsso','.ossso.','..ooo..'];
const cap=[
 '......ooooooo......','....oohhwwwrroo....','...ohhwwwwwrrrro...',
 '..ohrrrwwwrrrwwro..','.owwrrrrrrrrwwwrro.','.owwrrrwwwrrrwwrro.',
 'owwrrrwwwwwrrrrrrbo','orrrrrrwwwrrrbbbrbo','obbbbbbbbbbbbbbbbbo',
 '.ookkkkkkkkkkkkkoo.','...ooooooooooooo...'
];
const stem=['.ooooooooo.','.okkkkkkko.','.owowwwowo.','.owowwwowo.','owhwwwwwhwo','okkkwwwkkko','.ooo...ooo.'];
const bee=[
 '...oo...oo...........','....o..o...ooooo.....','..ooooooooodyyadoo...',
 '.oyyyyyyyoddyyaddoo..','oywoyywoyoodyyyddyoo.','oyooyyooyooddyyddyaoo',
 'oyhyyyyhyooddyydyaoo.','.oayyyyaooddyyadoo...','..oooooo..oooooo.....',
 '...o.o.....o.o.......'
];
const wings=[
 ['..ooo...oooo..','.oiiio.oiiiio.','oiwiiooiiwico.','oicciociiico..','.occcoiccco...','..ooo.oooo....'],
 ['......ooooooo..','...oooiiiiwiio.','..oiiiiicccco..','...ooooooooo...']
];
const spider=[
 '....ooooooo....','..oopmmppppoo..','.oppppppvvvvo..','opvvvvvvvvvvvo.',
 'ovvddddddddvvo.','odwwwdddwwwddo.','odwoowdwoowddo.','odoooddooooddo.',
 'odhdddddddhddo.','.odwwdddwwddo..','..oowooowooo...'
];
const glitter=['..w..','.wyw.','wylyw','.wyw.','..w..'];
const leaf=['...ll','..lgg','.lggs','lggs.','ss...'];
function enemyArt(e){
 if(e.lagoon)return lagoonEnemy(e);
 if(e.garden)return gardenEnemy(e);
 if(e.cave)return caveEnemy(e);
 if(e.wind)return windEnemy(e);
 if(e.hill)return hillEnemy(e);
 if(e.river&&riverSheet.naturalWidth)return riverCreature(e);
 if(!stage&&cherrySheet.naturalWidth)return cherryEnemy(e);
 const moving=!reduced?.matches;
 const step=moving?Math.floor(clock/8)%2:0;
 const paint=(rows,a,b)=>sprite(rows,paints,a,b,1);
 if(e.river){
 if(e.warning&&e.river!=='fish'){rect(-1,-19,2,5,'#fff181');rect(-1,-13,2,2,'#fff181')}
 if(e.river==='fish'&&e.hidden){
  if(e.warning)for(let j=0;j<3;j++)paint(['.ii.','i..i','.ii.'],j*5-6,-(clock+j*7)%19);
  return;
 }
 if(e.river==='otter'&&Math.cos(clock/16)>0)ctx.scale(-1,1);
 if(e.guard)for(const a of [-9,3])paint(['ro..or','hroorh','orrrro','.obbo.','..rr..'],a,-11);
 const art={
 slime:['.....oooooo.....','...oociccccoo...','..ociiwcccccco..','.ociiccccccccco.','.ocowoccccowoco.','occoooccccooocco','occhhccoocchhcco','occcccccccccccco','ovvvvvvvvvvvvvvo','.oooooooooooooo.'],
 otter:['.ooo...ooo......','opppooopppo.....','opppppppppo....o','opowppowppo...op','okookkkookpo..op','okkkkokkkkpo.opp','.okkkkkkkkppopp.','..ovvvvvvvvvvo..','.okkookkooooo...','..oo..oo........'],
 frog:['....ooo..ooo....','...ogwogogwog...','..olwoollwoolo..','.olgggggggggglo.','olggyg gggyggglo'.replace(' ', 'g'),'ogghgggggggghgo','oggggooooooggggo','.osggyyyygggso..','ooggssssssggsoo.','oooo......oooo..'],
 crab:['.orr o......orr o.'.replaceAll(' ',''),'orhro....orhro','..orro..orro..','...oooooooo...','..orhrrrrhro..','.orworrrowrro.','orrrrrrrrrrrro','..obbbbbbbbo..','.oo.o....o.oo.'],
 fish:['o......ooooo....','oa...oowwaaao...','owa.oaaawwaawo..','.oaoawwwwwooawo.','..oaawwaawowwwwo','.owowwwaaawwwwo.','oaa.oooowwwwoo..','oo.....ooooo....'],
 dragonfly:['..oiio....oiio..','.oiwwio..oiwwio.','..oiiio..oiiio..','....oocccoo.....','...ocwocwoco....','...occccccco....','....oocccoo.....','......oco.......','......oco.......','.......o........']
 }[e.river];
 if(e.river==='crab')ctx.translate(0,step);
 if(e.river==='dragonfly'&&step)ctx.scale(1,.82);
 if(e.river==='fish')ctx.rotate((clock%186-95)*.022);
 paint(art,-8,-7);
 return;
 }
 switch(e.type){
 case 0:
  if(Math.cos(clock*(1+stage*.025)/36)>0)ctx.scale(-1,1);
  for(let j=2;j>=0;j--){
   const a=5*j-4-(step&&j===2?1:0);
   paint(['.oo.','oaao','oooo'],a+step,5);
   paint(segment,a,-1-(j===1?step*2:0));
  }
  paint(bugFace,-12,-6-step);
  break;
 case 1:{
  const lifted=e.y<e.floor-10;
  for(const a of [-6,1])paint(['.ooo.','obbro','ooooo'],a,5+(lifted?1:0));
  paint(stem,-5,0);
  paint(cap,-9,-9-(lifted?1:0));
  break;
 }
 case 2:{
  if(Math.cos(clock*(1+stage*.025)/31)>0)ctx.scale(-1,1);
  const flap=moving?Math.floor(clock/4)%2:0;
  paint(wings[flap],-1,flap?-7:-10);
  paint(bee,-10,-5);
  break;
 }
 case 3:
  for(const side of [-1,1]){
   ctx.save();ctx.scale(side,1);
   for(let j=0;j<4;j++){
    const offset=(j+step)%2;
    paint(['...ooo.','..oppoo','ooov..o','......o'],5,-6+j*3+offset);
   }
   ctx.restore();
  }
  paint(spider,-7,-5);
  break;
 }
}
function burst(e,age){
 const p=age/36;
 if(reduced?.matches){
  if(age<14)sprite(glitter,paints,-5,-5);
  return;
 }
 // El cuerpo se aplasta desde la base antes de dispersarse.
 if(age<9){
  ctx.save();ctx.translate(0,8);ctx.scale(1+age*.045,1-age*.1);ctx.translate(0,-8);
  enemyArt(e);ctx.restore();
 }
 if(e.garden&&e.k>0){
  const colors=['','#8ee565','#ffdb43','#d680ff','#fff899','#f29fff'];
  for(let i=0;i<9;i++){
   const a=i*2.4,r=7+22*p;
   rect(Math.cos(a)*r,Math.sin(a)*r+16*p*p,3,3,colors[e.k]);
  }
 }
 if(e.garden&&e.k===0){
  ctx.save();ctx.translate(age*.55,-6-23*Math.sin(Math.PI*p));ctx.rotate(age*.2);ctx.globalAlpha=1-p;
  if(gardenSheet.naturalWidth)ctx.drawImage(gardenSheet,341,72,258,109,-11,-5,22,10);
  ctx.restore();
 }
 if(age<8)sprite(glitter,paints,-5,-14);
 ctx.globalAlpha=Math.min(1,(1-p)*3);
 for(let j=-3;j<=3;j++){
  const dx=j*(2+10*p);
  const dy=-5-(30-4*Math.abs(j))*4*p*(1-p)+10*p;
  if(j%2===0)sprite(glitter,paints,dx-2,dy-2,1);
  else if(!e.type){
   ctx.save();ctx.translate(Math.round(dx),Math.round(dy));
   ctx.scale(j<0?-1:1,age%12<6?-1:1);sprite(leaf,paints,-2,-2,1);ctx.restore();
  }else{
   sprite(['.rrr.','rwwrr','bbbbb','..k..'],paints,dx-2,dy-2,1);
  }
 }
}
function drawEnemy(e){
 if(e.x<camera-44||e.x>camera+524)return;
 if(e.cave&&e.hidden&&!e.dead)return;
 if(e.dead&&clock-e.dead>=36)return;
 if(e.type===3)rect(e.x,0,1,Math.max(0,Math.round(e.y-5)),'#fffadd');
 ctx.save();ctx.translate(Math.round(e.x),Math.round(e.y));
 if(e.dead&&e.lagoon&&e.k===5){
  const age=clock-e.dead;
  ctx.translate(0,age*5);ctx.scale(e.dir,1);
  lagoonSprite(9,-26,-18,49,37);
  for(let j=0;j<14;j++)rect(Math.sin(j*13)*age*1.4,-age*4+Math.sin(j*11)*age,2,2,'#afffff');
 }
 else if(e.dead)burst(e,clock-e.dead);
 else {if(stage<4)creatureDetails(e);enemyArt(e)}
 ctx.restore();
}
function marker(i){
 const [a,b]=platforms[i],active=checkpoint>=i;
 rect(a+24,b-36,2,36,ink);
 rect(a+26,b-34,17,13,active?'#128869':'#623d72');
 sprite(active?['....w','...w.','w.w..','.w...']:['..w..','..ww.','wwwww','..ww.','..w..'],{w:'#fff5bd'},a+29,b-32);
}
function drawLily(){
 if(state!=='hurt'){wolf(x,y,face);return}
 const p=1-wait/hurtTime;
 const motion=reduced?.matches?0:1;
 const arc=4*p*(1-p)*motion;
 const px=x+recoil*25*p*motion;
 const py=Math.min(264,y)-24*arc+18*p*p*motion;
 ctx.save();
 ctx.globalAlpha=1-p*p;
 wolf(px,py,face);
 ctx.restore();
 if(!motion)return;
 // Chispas al chocar y gotas si cae al agua.
 for(let i=0;i<8;i++){
  const angle=i*Math.PI/4;
  const a=x+Math.cos(angle)*(10+23*p);
  const b=recoil?y-14+Math.sin(angle)*(10+23*p)+p*p*24:(stage===1?217:267)-(14+i*3)*arc;
  rect(a-2,b,5,2,recoil?'#ffb348':'#72eaff');
  rect(a,b-2,1,5,'#fffadd');
 }
}
function landscapeLayer(image){
 const w=image.naturalWidth,h=image.naturalHeight;
 const span=Math.min(w*.93,h*480/270);
 const height=span*270/480;
 const pair=sceneAssets[stage];
 if(fade===1&&image===pair[0][0]&&pair[1][0].naturalWidth)return;
 ctx.drawImage(image,(w-span)*camera/endOffset,(h-height)*.22,span,height,0,0,480,270);
}
function meadowBreeze(){
 const time=reduced?.matches?0:t;
 const shift=reduced?.matches?0:camera;
 ctx.save();
 // Distant wisps drift slowly above the hills.
 ctx.globalAlpha=.52;
 for(let i=0;i<4;i++){
  const a=(700+i*169+time*.054-shift*.06)%700-105,b=60+i*18;
  const color=fade>.5?'#acb8f5':'#fff8de';
  rect(a,b,62,1,color);rect(a+13,b-2,32,2,color);
  rect(a+24,b-4,13,2,color);rect(a+52,b+3,18,1,color);
 }
 for(let i=0;i<28;i++){
  const angle=time*.033+i;
  const a=(600+i*113+time*(.18+i%3*.05)-shift*.23)%600-60+12*Math.sin(angle);
  const b=(i*37+time*(.24+i%4*.04))%285-8;
  ctx.globalAlpha=.85-.34*fade;
  rect(a,b,3,2,'#ff9fc7');rect(a+Math.cos(angle)*2,b-1,2,2,'#ffe5ef');
 }
 for(let i=0;i<42;i++){
  const a=(1080+i*137-shift*.64)%540-30,b=241+i*23%33;
  const lean=Math.sin(time*.045+a*.025)*2;
  ctx.globalAlpha=.92;
  rect(a,b-4,1,6,'#438555');rect(a+lean/2,b-7,1,4,'#538c48');
  const c=['#fff2cf','#ffc4d6','#ff91bb'][i%3];
  rect(a+lean-2,b-8,5,2,c);rect(a+lean-1,b-9,3,4,c);
  rect(a+lean,b-8,1,2,'#f29942');
 }
 ctx.restore();
}
function drawMoon(){
 ctx.save();
 ctx.globalAlpha=fade;
 landscapeLayer(moonlight);
 const time=reduced?.matches?0:t;
 for(let i=0;i<40;i++){
  const star=i<20;
  const x=(i*137+480-camera*.2)%480+(star?0:8*Math.sin(time/65+i));
  const y=star?8+i*37%86:116+i*53%130+6*Math.sin(time/45+i);
  ctx.globalAlpha=fade*(.6+.38*Math.sin(time/24+i*7));
  if(star){
   rect(x-1,y,3,1,'#ffefce');rect(x,y-1,1,3,'#ffefce');
  }else{
   rect(x-2,y-2,6,6,'#ffd55838');rect(x,y,2,2,'#fff994');
  }
 }
 const age=time%420;
 if(age>0&&age<52)for(let i=0;i<14;i++){
  ctx.globalAlpha=fade*(1-i/14)*Math.sin(age*Math.PI/52);
  rect(395-(age-i)*3,12+age-i,3,1,'#fff2c6');
 }
 ctx.restore();
}
// Escenarios originales dibujados por capas, con la misma geometría de día y noche.
function chapterBackdrop(n){
 const palettes=[['#ffc9d8','#ffe7c7','#c88ca7'],['#a9e5ed','#dff7df','#548e9f'],['#ffe0a2','#fff4c4','#91b36b'],['#bde5ed','#f4f9e7','#82aeb6'],['#74649d','#b9a4e1','#51436e'],['#f7b69a','#ffe1b5','#9c696d'],['#9ed9df','#e1f9ed','#548e91'],['#b9a9dc','#f0d6eb','#7770a4'],['#e5c2a0','#f6e3c4','#a38b86'],['#f4a9c5','#ffe1b8','#ba789c']];
 const [sky,light,hill]=palettes[stage], dark=n?'#252447':hill;
 const gradient=ctx.createLinearGradient(0,0,0,270);
 gradient.addColorStop(0,n?'#151a3b':sky);gradient.addColorStop(1,n?'#59446e':light);ctx.fillStyle=gradient;ctx.fillRect(0,0,480,270);
 const orbX=385-camera*.035;
 ctx.fillStyle=n?'#fff2ce':'#fff5d6';ctx.beginPath();ctx.arc(orbX,47,n?23:29,0,Math.PI*2);ctx.fill();
 if(n)for(let i=0;i<38;i++){const a=(i*137+480-camera*.08)%480,b=8+i*37%105;rect(a,b,i%5===0?2:1,1,'#fff0d8')}
 for(let layer=0;layer<2;layer++){
 ctx.fillStyle=layer?(n?'#343052':hill):dark;ctx.beginPath();ctx.moveTo(0,270);
 for(let a=0;a<=480;a+=8){const q=a+camera*(.12+layer*.14);ctx.lineTo(a,145+layer*37+Math.sin(q/70+stage)*28+Math.sin(q/31)*9)}
 ctx.lineTo(480,270);ctx.fill();
 }
 const shift=(i,spacing)=>((i*spacing-camera*.42)% (spacing*12)+spacing*12)%(spacing*12)-60;
 for(let i=0;i<12;i++){
 const a=shift(i,62),h=35+i%4*13,b=238;
 if(stage===0||stage===7||stage===9){
 rect(a,b-h,7,h,n?'#40304d':'#86586c');
 for(let j=0;j<7;j++){const xx=a-19+j*7,yy=b-h-12+Math.abs(j-3)*4;rect(xx,yy,15,17,n?'#72517d':stage===7?'#a28bc6':'#f29dbb');rect(xx+3,yy+2,6,4,n?'#ad88ae':'#ffe0e5')}
 }else if(stage===1||stage===6){
 rect(a,225,48,45,n?'#344b70':'#69b9cc');for(let j=0;j<4;j++)rect(a+j*9,231+j*8,16,2,n?'#9acbe4':'#d9ffff');
 if(stage===6){rect(a,65,17,166,n?'#547ba1':'#b5f5ff');rect(a+4,65,4,166,n?'#a0cce5':'#f0ffff')}
 }else if(stage===4){
 ctx.fillStyle=n?'#796ac1':'#9d8edb';ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(a-8,b-h+12);ctx.lineTo(a+5,b-h-12);ctx.lineTo(a+18,b-h+8);ctx.lineTo(a+20,b);ctx.fill();rect(a+5,b-h+4,3,h-4,n?'#c2aaff':'#e9dbff');
 }else if(stage===5){
 rect(a,b-h,10,h,n?'#a28a9b':'#f8dfb5');rect(a-14,b-h-12,38,12,n?'#995f91':'#d76b72');rect(a-8,b-h-20,26,9,n?'#b67eac':'#f09b91');rect(a-4,b-h-15,5,4,'#fff1cf');
 }else if(stage===8){
 rect(a,b-h,18,h,n?'#625976':'#b6a08b');rect(a-3,b-h,24,6,n?'#8d819b':'#e3cbb0');rect(a+4,b-h+9,3,h-9,n?'#8d819b':'#d4bda2');
 }else if(stage===2){
 rect(a,b-h,2,h,n?'#667d79':'#62934e');rect(a-5,b-h-4,12,8,n?'#d1a3ce':'#ffce6b');rect(a-1,b-h-2,4,4,'#fff3c6');
 }else if(stage===3){rect(a,80+i%3*25,34,3,n?'#8da0bf':'#fff9e9');rect(a+8,76+i%3*25,18,4,n?'#8da0bf':'#fff9e9')}
 }
 if(stage===9){const a=360-camera*.18;rect(a,111,64,104,n?'#655176':'#e2a1b6');for(const d of [0,48]){rect(a+d-8,90,24,125,n?'#77618d':'#f3b6c8');rect(a+d-11,83,30,10,n?'#9a78a2':'#c66b91')}rect(a+25,165,15,50,n?'#382b52':'#a95778')}
}
// Mantiene el arte original del bosque; añade un río pixelado con reflejos.
const riverArt=new Image(),riverMoon=new Image();


function riverBackdrop(){
 const time=reduced?.matches?0:t;
 const pan=36*camera/endOffset;
 if(riverArt.naturalWidth)landscapeLayer(riverArt);
 else if(!riverMoon.naturalWidth)rect(0,0,480,270,'#d793ae');
 ctx.save();
 if(riverMoon.naturalWidth&&(fade||!riverArt.naturalWidth)){
  ctx.globalAlpha=riverArt.naturalWidth?fade:1;
  landscapeLayer(riverMoon);
 }
 // El desplazamiento de la cascada y el reflejo sigue al fondo.
 const falls=447-pan,light=198-pan;
 for(let j=0;j<24;j++){
  const dy=(j*17+time*.84)%40;
  ctx.globalAlpha=.46;
  rect(falls+j*7%17-8-dy*.16,137+dy,1,3+j%5,'#dcffff');
  rect(falls-28+j*13%36,182-4*Math.abs(Math.sin(time*.08+j)),3,2,'#efffff');
 }
 for(let j=0;j<126;j++){
  const a=(j*71+time*(.18+j%4*.07)+540-pan*3)%510-16;
  const b=193+j*23%77;
  ctx.globalAlpha=.26+.2*Math.sin(time*.04+j);
  rect(a,b,4+j%10,1,'#adfaff');
  if(j<38){
   ctx.globalAlpha=.5+.34*Math.sin(time*.065+j);
   rect(light+Math.sin(j*31+time*.018)*26,b,3+j%10,1,'#fff7ce');
  }
 }
 for(let j=0;j<4;j++){
  const a=(j*157+time*.045+600-pan)%600-80,b=47+15*j;
  ctx.globalAlpha=.36;
  rect(a,b,56,1,'#ffe0ea');rect(a+11,b-2,25,2,'#ffe0ea');
 }
 for(let j=0;j<32;j++){
  const float=j<12;
  const a=(j*97+time*(float?.33:.16)+640-pan*3)%560-40+6*Math.sin(j+time*.03);
  const b=float?198+j*17%68+Math.sin(j+time*.05):(j*41+time*.29)%196;
  ctx.globalAlpha=float?.92:.74;
  rect(a,b,3,2,'#ff9ac8');rect(a+2,b-1,2,1,'#ffdfef');
  if(fade){
   ctx.globalAlpha=fade*(.5+.45*Math.sin(time*.049+j));
   rect(112+j*73%306-pan,32+j*43%68,2,2,'#fff9c3');
  }
 }
 ctx.restore();
}
function riverEffects(){
 for(const b of shots)if(b.shell&&riverSheet.naturalWidth){
  ctx.save();ctx.translate(b.x,b.y);ctx.rotate(clock*.18);riverFrame(11,-7,-6,14,12);ctx.restore();
 }else sprite(['..ooo..','.oiico.','oiwccco','oicccco','occccvo','.ocivo.','..ooo..'],paints,b.x-7,b.y-7);
 for(const r of ripples){
  const d=clock-r.start;
  for(const side of [-1,1]){
   rect(r.a+side*d-5,r.b,10,2,'#e5ffff');
   if(!reduced?.matches)rect(r.a+side*d*.6,r.b-d*(30-d)*.05,3,3,'#90edff');
  }
 }
}
const hills=new Image(),hillsMoon=new Image();


function flowerHills(){
 const time=reduced?.matches?0:t;
 const pan=camera/endOffset;
 ctx.save();
 if(hills.naturalWidth)landscapeLayer(hills);
 else rect(0,0,480,270,'#84cbea');
 if(hillsMoon.naturalWidth&&fade){
  ctx.globalAlpha=fade;
  landscapeLayer(hillsMoon);
 }
 for(let i=0;i<4;i++){
  const a=(620+i*158+time*.056-pan*24)%620-94,b=42+i*12;
  ctx.globalAlpha=.43;
  rect(a,b,65,1,'#fff4eb');rect(a+14,b-2,31,2,'#fff4eb');
  rect(a+21,b-4,14,2,'#fff4eb');
 }
 // Match the 93% landscape crop, including its horizontal travel.
 ctx.globalAlpha=1;
 ctx.save();
 ctx.translate((.795-.07*pan)*480/.93,75);
 ctx.rotate(Math.PI/4+time*.008);
 for(let i=0;i<4;i++){
  ctx.rotate(Math.PI/2);
  rect(-1,0,2,26,'#612e39');
  rect(-3,8,1,19,'#843d31');rect(3,8,1,19,'#783731');
  for(let j=8;j<=26;j+=3)rect(-3,j,7,1,'#b26a40');
  rect(-2,8,1,19,'#efb764');
 }
 rect(-3,-3,6,6,'#562438');rect(-1,-1,3,3,'#ffcb66');
 ctx.restore();
 for(let i=0;i<32;i++){
  const a=(1080+i*137-camera*.61)%540-30,b=249+i*17%28;
  if(a< -8||a>488||b>289)continue;
  const lean=Math.sin(time*.045+a*.032)*3;
  const petal=i%3===0?'#ffc845':fade>.5?'#ee77ff':'#ff7093';
  ctx.globalAlpha=1;
  for(let j=0;j<12;j+=3)rect(a+lean*j/12,b-j,2,4,fade>.5?'#149a96':'#438343');
  sprite(['p..p..p','phppphp','phppphp','.ppppp.','..ppp..'],{p:petal,h:'#fff2cf'},a+lean-3,b-15,1);
 }
 for(let i=0;i<6;i++){
  const a=44+i*84+25*Math.sin(time*.017+i)-pan*55;
  const b=112+i*13%54+9*Math.sin(time*.054+i);
  ctx.globalAlpha=.9*(1-fade);
  const wing=Math.sin(time*.23+i)>.1?3:1;
  for(const side of [-1,1]){
   rect(a+side*wing-1,b-2,wing,3,i%2?'#ffe180':'#b8f7ff');
   rect(a+side,b+1,2,2,'#c785fc');
  }
  rect(a,b,1,3,ink);
 }
 for(let i=0;i<38;i++){
  const a=(720+i*73+time*.13-pan*86)%520-20;
  const b=97+i*47%139+9*Math.sin(time*.03+i);
  ctx.globalAlpha=.54+.4*Math.sin(i+time*.058);
  rect(a,b,2,2,'#fff9b1');
  if(!fade)continue;
  ctx.globalAlpha*=fade*.28;
  rect(a-2,b-2,6,6,'#fff876');
 }
 ctx.restore();
}
const windArt=new Image(),windArtMoon=new Image();


function hangingBridge(time,pan){
 const left=116-pan,width=280;
 const sag=28+2*Math.sin(time*.035);
 for(let j=0;j<=width;j++){
  const u=j/width,a=left+j;
  const b=104+4*u*(1-u)*sag;
  rect(a,b,1,6,'#562637');
  if(j%8){
   rect(a,b,1,4,j%8===1?'#a65436':'#dd8950');
   rect(a,b,1,1,'#ffe197');
  }
  if(j%14===0){
   rect(a,b-14,2,17,'#813e32');
   rect(a,b-14,1,15,'#ffbd67');
   rect(a-1,b+1,3,2,'#663042');
  }
  rect(a,b-14,1,2,'#84352d');
  rect(a,b-14,1,1,'#ffd18a');
  rect(a,b-11,1,1,'#b96940');
 }
 for(const end of [left,left+width]){
  rect(end-3,83,7,28,'#592a39');
  rect(end-2,83,4,25,'#b76333');
  rect(end-2,83,1,24,'#ffcb74');
  for(const y of [83,89,91,103])rect(end-4,y,9,1,'#ffcd74');
  rect(end,59,2,25,'#663043');rect(end,59,1,25,'#ffcb76');
  for(let j=0;j<34;j++){
   const wave=j*.085*Math.sin(j*.27-time*.11+end*.01+pan*.01);
   for(let k=0;k<3;k++){
    const y=61+7*k+wave;
    rect(end+2+j,y,1,5-Math.floor(j/8),['#ed496a','#ffdfaa','#00aebd'][k]);
    rect(end+2+j,y,1,1,['#ff9ba7','#fff9df','#77f4ea'][k]);
   }
  }
 }
}
function windBackdrop(){
 const time=reduced?.matches?0:t,pan=36*camera/endOffset;
 ctx.save();
 if(windArt.naturalWidth)landscapeLayer(windArt);
 else rect(0,0,480,270,'#85d7fa');
 if(fade&&windArtMoon.naturalWidth){
  ctx.globalAlpha=fade;landscapeLayer(windArtMoon);
 }
 for(let i=0;i<18;i++){
  const a=(i*137+720+time*(i%2?.19:.08)-pan*3)%620-106;
  const b=192+i*37%78;
  ctx.globalAlpha=.22;
  const c=fade>.5?'#b6afff':'#fff9f7';
  rect(a,b,82,3,c);rect(a+13,b-3,53,3,c);rect(a+23,b-6,25,3,c);
  rect(a+28,b-8,14,2,c);
 }
 for(let i=0;i<26;i++){
  ctx.globalAlpha=fade*(.6+.4*Math.sin(time*.055+i));
  rect(85+i*53%350-pan,12+i*19%74,2,2,'#fff7ca');
 }
 ctx.globalAlpha=1;
 hangingBridge(time,pan);
 for(let i=0;i<24;i++){
  const a=(700+i*89+time*(.64+i%4*.21)-pan*3)%620-90;
  const b=48+i*43%182+8*Math.sin(time*.045+i);
  if(i%5===0){
   for(let j=0;j<30;j++){
    ctx.globalAlpha=.56*Math.sin(Math.PI*j/30);
    rect(a+j*2,b-j*j*.014,2,1,'#fffaff');
   }
  }else{
   ctx.globalAlpha=.85;
   rect(a,b,4,2,'#ff92bd');rect(a+2,b-1,2,1,'#fff1ef');
  }
 }
 ctx.restore();
}
const caveArt=new Image(),caveArtMoon=new Image();


const facets=[[55,38],[74,86],[105,137],[168,44],[250,131],[385,119],[428,86],[470,46],[468,136],[290,73]];
function crystalCave(){
 const time=reduced?.matches?0:t;
 ctx.save();
 if(caveArt.naturalWidth)landscapeLayer(caveArt);
 else rect(0,0,480,270,'#443969');
 if(fade&&caveArtMoon.naturalWidth){
  ctx.globalAlpha=fade;landscapeLayer(caveArtMoon);
 }
 // Align effects with the landscape crop.
 ctx.translate(-480*.07/.93*camera/endOffset,0);
 for(const [i,[a,b]] of facets.entries()){
  const pulse=(1+Math.sin(time*.043+i*5))/2;
  const glow=ctx.createRadialGradient(a,b,0,a,b,17);
  glow.addColorStop(0,i%2?'#ffd2ff':'#c4ffff');
  glow.addColorStop(1,'#c2eaff00');
  ctx.globalAlpha=(.16+.35*fade)*pulse;
  rect(a-17,b-17,34,34,glow);
  ctx.globalAlpha=pulse**5;
  rect(a-3,b,7,1,'#fffde1');rect(a,b-4,1,9,'#fffde1');
 }
 ctx.globalAlpha=.06+.035*Math.sin(time*.027);
 for(const slope of [.75,1.17,1.62]){
  ctx.beginPath();ctx.moveTo(445,0);ctx.lineTo(445-131*slope,131);
  ctx.lineTo(474-131*slope,131);ctx.lineTo(451,0);
  ctx.fillStyle='#fffbe7';ctx.fill();
 }
 for(let i=0;i<48;i++){
  ctx.globalAlpha=.4+.32*Math.sin(i+time*.04);
  rect(38+i*79%435+6*Math.sin(i+time*.02),182-(i*31+time*.13)%155,1,1,'#fff7d8');
  rect(289+i*8%21,118+(i*17+time*1.36)%72,1,4+i%5,'#d9ffff');
  rect(264+i*17%43,207-8*Math.abs(Math.sin(i+time*.075)),2,1,'#ffffff');
 }
 for(let j=0;j<96;j++){
  ctx.globalAlpha=.26+.23*Math.cos(j+time*.06);
  rect(j*83%514+4*Math.sin(time*.033+j),225+j*17%45,3+j%10,1,j%3?'#aeffff':'#ffccff');
 }
 for(const [i,a,b] of [[0,169,47],[1,189,79],[2,274,23],[3,324,60],[4,346,49]]){
  const p=(time+i*61)%181;
  ctx.globalAlpha=.82;
  if(p<54)rect(a,b+(218-b)*(p/54)**2,1,3,'#bffaff');
  else if(p<76){
   ctx.globalAlpha=(76-p)/26;
   rect(a-(p-54)/2,219,p-53,1,'#ddffff');
  }
 }
 ctx.restore();
}
const gardenArt=new Image(),gardenArtMoon=new Image();


const caps=[[94,74,58,'#ff65be'],[141,117,37,'#35fff4'],[90,134,23,'#d761ff'],[446,87,30,'#c984ff'],[423,119,16,'#ee86ff']];
function mushroomGarden(){
 const time=reduced?.matches?0:t;
 ctx.save();
 if(gardenArt.naturalWidth)landscapeLayer(gardenArt);
 else rect(0,0,480,270,'#469a91');
 if(fade&&gardenArtMoon.naturalWidth){
  ctx.globalAlpha=fade;landscapeLayer(gardenArtMoon);
 }
 ctx.translate(-480*.07/.93*camera/endOffset,0);
 for(const [a,b,r,color] of caps){
  ctx.save();ctx.translate(a,b);ctx.scale(1,.45);
  const light=ctx.createRadialGradient(0,0,0,0,0,r);
  light.addColorStop(0,'#fffde5');light.addColorStop(.44,fade>.5?color:'#ffcc59');
  light.addColorStop(1,color+'00');
  ctx.globalAlpha=.26+.2*Math.sin(time*(.022+r*.0003)+a);
  rect(-r,-r,r*2,r*2,light);ctx.restore();
 }
 ctx.globalAlpha=.06+.045*Math.sin(time*.025);
 for(const slope of [.73,1,1.34]){
  ctx.beginPath();ctx.moveTo(425,0);ctx.lineTo(425-130*slope,130);
  ctx.lineTo(447-130*slope,130);ctx.lineTo(430,0);
  ctx.fillStyle=fade>.5?'#9cedff':'#fff7b3';ctx.fill();
 }
 for(const a of [48,166,222,248,384,464]){
  const len=24+a%19;
  ctx.globalAlpha=.85;
  for(let j=0;j<len;j+=2){
   const u=a+5*Math.sin(time*.033+a-j*.04)*j/len;
   rect(u,j,1,3,'#306350');
   if(j%6===0)rect(u+(j%12?1:-3),j,3,4,fade>.5?'#519f99':'#9ac846');
  }
 }
 for(let i=0;i<44;i++){
  const a=25+i*73%470+8*Math.sin(time*.019+i);
  const b=65+(i*37+time*.13)%159;
  ctx.globalAlpha=.55+.4*Math.sin(time*.056+i*3);
  rect(a,b,1+Math.round(fade),2,'#fffaa1');
  ctx.globalAlpha*=fade*.28;rect(a-2,b-2,6,6,'#ffea65');
  if(i<15){
   ctx.globalAlpha=.74;
   rect(a+12*Math.sin(time*.035+i),(i*51+time*.32)%270,4,2,i%2?'#ffafd3':'#97df7e');
  }
 }
 ctx.globalAlpha=.93*(1-fade);
 for(let i=0;i<5;i++){
  const a=72+i*88+25*Math.sin(time*.016+i),b=124+34*Math.sin(time*.021+i*4);
  const w=Math.sin(time*.25+i)>0?3:1;
  for(const side of [-1,1]){
   rect(a+(side<0?-w:1),b-2,w,3,i%2?'#ffbb54':'#94ddff');
   rect(a+side,b+1,1,2,'#c560ed');
  }
  rect(a,b-1,1,4,ink);
 }
 ctx.restore();
}
const fallsArt=new Image(),fallsArtMoon=new Image();


const streams=[[85,86,94,127,10],[113,135,127,193,15],[378,72,360,187,18],[413,65,391,191,19],[446,53,430,174,15]];
const spectrum=['#ff7f99','#ffac72','#fff087','#90ffd2','#70dcff','#c19aff'];
function hiddenFalls(){
 const time=reduced?.matches?0:t;
 ctx.save();
 if(fallsArt.naturalWidth)landscapeLayer(fallsArt);
 else rect(0,0,480,270,'#488ba2');
 if(fade&&fallsArtMoon.naturalWidth){
  ctx.globalAlpha=fade;landscapeLayer(fallsArtMoon);
 }
 ctx.translate(-480*.07/.93*camera/endOffset,0);
 for(const [a,b,c,d,w] of streams){
  for(let j=0;j<w;j++){
   const p=(time*.012+j*.371)%1;
   ctx.globalAlpha=.45;
   rect(a+(c-a)*Math.min(1,p*3)+j-w/2,b+(d-b-6)*p*p,1,2+Math.floor(p*5),'#edffff');
   const q=(time*.024+j*.27)%1;
   rect(c+(j-w/2)*(1+q),d-32*q*(1-q),2,2,'#ebffff');
   ctx.globalAlpha=.16;
   rect(c+j-w+6*Math.sin(time*.02+j),d-4+3*Math.sin(j+time*.03),w,5,'#dcfaff');
  }
 }
 const intensity=(1-fade)*Math.max(0,Math.sin(time*.012+1))*.55;
 if(intensity)for(let j=0;j<100;j++){
  ctx.globalAlpha=intensity*Math.sin(j*.0314);
  const y=123+58*(1-j/100)**2;
  for(let k=0;k<6;k++)rect(366+j,y+k*2,1,2,spectrum[k]);
 }
 for(let j=0;j<12;j++){
  ctx.globalAlpha=.8;rect(40+(time*.23+j*83)%410,213+Math.sin(time*.04+j)*4+j%4*9,4,2,fade>.5?'#d6a7ff':'#ffa6cf');
 }
 for(let j=0;j<96;j++){
  ctx.globalAlpha=.27+.22*Math.sin(time*.045+j);
  rect(134+j*53%250+6*Math.sin(time*.026+j),201+j*13%68,3+j%11,1,'#cbffff');
 }
 for(const a of [34,87,174,209,346,481]){
  ctx.globalAlpha=.84;
  for(let j=0;j<44;j+=2){
   const u=a+j*.13*Math.sin(time*.033+a-j*.03);
   rect(u,j,1,3,'#215345');
   if(j%6===0)rect(u+(j%12?1:-3),j,3,4,fade>.5?'#398388':'#83c654');
  }
 }
 for(let i=0;i<28;i++){
  const a=44+i*97%430+13*Math.sin(time*.017+i),b=90+i*31%130+6*Math.sin(time*.05+i);
  if(i<5){
   ctx.globalAlpha=1-fade;
   const w=Math.sin(time*.26+i)>0?3:1;
   for(const side of [-1,1])rect(a+(side<0?-w:1),b,w,3,i%2?'#ffa942':'#56e6ff');
   rect(a,b,1,4,ink);
  }
  ctx.globalAlpha=fade*(.55+.44*Math.sin(time*.054+i));
  rect(a,b,2,2,'#fffeb0');ctx.globalAlpha*=.22;
  rect(a-2,b-2,6,6,'#fff973');
 }
 ctx.restore();
}
const forestArt=new Image(),forestArtMoon=new Image();


function fireflyForest(){
 const time=reduced?.matches?0:t;
 ctx.save();
 if(forestArt.naturalWidth)landscapeLayer(forestArt);
 else rect(0,0,480,270,'#183059');
 if(fade&&forestArtMoon.naturalWidth){ctx.globalAlpha=fade;landscapeLayer(forestArtMoon)}
 ctx.translate(-480*.07/.93*camera/endOffset,0);
 function light(x,y,r,color,alpha){
  const glow=ctx.createRadialGradient(x,y,0,x,y,r);
  glow.addColorStop(0,color);glow.addColorStop(1,color+'00');
  ctx.globalAlpha=alpha;
  rect(x-r,y-r,r*2,r*2,glow);
 }
 for(let i=0;i<5;i++){
  ctx.save();
  ctx.translate(65+i*94+40*Math.sin(time/170+i),155+14*Math.cos(i*4+time/130));
  ctx.scale(1,.12);
  light(0,0,115,'#ccedff',.16);
  ctx.restore();
 }
 for(const [x,y] of [[20,231],[35,222],[471,242],[492,228]])
  light(x,y,14,'#61ffff',.45+.28*Math.sin(time/28+x));
 for(const [x,y] of [[28,32],[139,55],[169,60],[205,31],[384,32],[496,40]]){
  for(let j=0;j<10;j++){
   const dx=Math.sin(time/47+x+j*.08)*j*.38;
   ctx.globalAlpha=.85;
   rect(x+dx+(j%2?1:-1),y+j*2,j<7?3:2,3,j%2?'#b778f2':'#f7baff');
  }
 }
 for(let i=0;i<20;i++){
  const y=(i*83+time*(.19+i%4*.04))%278;
  const x=(i*157+time*.15+12*Math.sin(y/16+i)+20)%520;
  ctx.globalAlpha=.68;
  rect(x,y,2+Math.sin(time/12+i),1.5,i%3?'#ffb8e5':'#99dfae');
 }
 // The swarm gathers, holds the outline, then drifts apart.
 const p=Math.min(1,Math.max(0,(135-Math.abs(time%720-360))/90));
 const blend=p*p*(3-2*p);
 for(let i=0;i<68;i++){
  const a=i*Math.PI/16;
  const k=i<32?blend:0;
  const x=(1-k)*(25+i*137%465+19*Math.sin(time/(42+i)+i))+k*(288+26*Math.sin(a)**3);
  const y=(1-k)*(38+i*89%195+12*Math.cos(time/(36+i)+i*3))+k*(77-1.6*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)));
  const intensity=(i<46?1:fade)*(.62+.36*Math.sin(time/19+i*3.7)+k*.2);
  if(!intensity)continue;
  light(x,y,6+k*2,'#ffae26',intensity*.72);
  ctx.globalAlpha=Math.min(1,intensity+.1*k);
  rect(x-1,y-1,2,2,'#fff697');
 }
 ctx.restore();
}
const ruinsArt=new Image(),ruinsArtMoon=new Image();


const runePath=[[690,512],[656,462],[625,402],[610,345],[634,286],[677,244],[732,228],[780,234],[846,260]];
function heartRuins(){
 const time=reduced?.matches?0:t;
 ctx.save();
 if(ruinsArt.naturalWidth)landscapeLayer(ruinsArt);
 else rect(0,0,480,270,'#73567d');
 if(fade&&ruinsArtMoon.naturalWidth){
  ctx.globalAlpha=fade;
  landscapeLayer(ruinsArtMoon);
 }
 // Anchor effects to the original 1672 x 941 artwork as the camera moves.
 const scale=480/(1672*.93);
 ctx.translate(-480*.07/.93*camera/endOffset,(270-941*scale)*.22);
 ctx.scale(scale,scale);
 function glow(x,y,r,color,opacity){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,color+'00');
  ctx.globalAlpha=opacity;
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
 }
 for(const [x,y] of [[572,95],[1160,90]]){
  ctx.save();ctx.translate(x,y);ctx.rotate(.56);
  const ray=ctx.createLinearGradient(0,0,0,480);
  ray.addColorStop(0,'#fff6ba');ray.addColorStop(1,'#fff6ba00');
  ctx.globalAlpha=(1-fade)*(.16+.07*Math.sin(time/63+x));
  rect(-23,0,46,480,ray);rect(34,0,10,390,ray);
  ctx.restore();
 }
 for(let i=0;i<5;i++){
  ctx.save();ctx.translate(300+i*270+90*Math.sin(time/165+i),475+46*Math.cos(i*3+time/130));
  ctx.scale(1,.13);glow(0,0,335,'#eddfff',.22);ctx.restore();
 }
 for(const [x,y] of [[436,153],[506,110],[654,96],[710,70],[1238,138],[1280,138],[1442,211]]){
  for(let j=0;j<10;j++){
   const dx=j*1.4*Math.sin(time/50+x+j*.09);
   ctx.globalAlpha=.9;
   rect(x+dx,y+j*7,3,9,'#414739');
   rect(x+dx+(j%2?1:-8),y+j*7,9,7,fade>.5?'#598392':'#879251');
  }
 }
 const phase=time%420;
 const pulse=Math.max(0,1-Math.abs(phase-300)/12,1-Math.abs(phase-326)/16);
 const tint=fade>.5?'#ff73d5':'#ffbe60';
 for(let i=0;i<runePath.length;i++){
  const [x,y]=runePath[i];
  const wave=Math.max(0,1-Math.abs(phase-80-i*19)/46);
  for(const px of i===8?[x]:[x,1692-x]){
   glow(px,y,64,tint,.09+.35*wave+.49*pulse);
   glow(px,y,17,'#fffadd',.18+.47*wave+.32*pulse);
  }
 }
 if(pulse)glow(846,260,120,'#fff4ea',pulse*.5);
 for(let i=0;i<42;i++){
  const x=320+i*137%1050+20*Math.sin(time/70+i);
  const y=630-(time*.36+i*89)%390;
  ctx.globalAlpha=.5+.43*Math.sin(time/22+i);
  rect(x,y,5,5,'#ffe99a');
  if(fade){
   ctx.globalAlpha*=fade;
   const sx=712+i*73%312,sy=12+i*43%145;
   rect(sx-3,sy,9,3,'#fffaff');rect(sx,sy-3,3,9,'#fffaff');
  }
 }
 for(let i=0;i<26;i++){
  const y=(time*(.62+i%4*.13)+i*137)%955;
  const x=(i*439+time*.42+36*Math.sin(y/61+i)+40)%1690;
  ctx.globalAlpha=.8;
  rect(x,y,7+4*Math.sin(time/13+i),5,i%2?'#ff9ebb':'#ffd5e3');
 }
 ctx.restore();
}
// Final encounter idea: darken sky, awaken guardians, shift jewel color,
// then briefly shake the arena before the boss enters (respect reduced motion).
const palaceArt=new Image(),palaceArtMoon=new Image();


function skyPalace(){
 const clock=reduced?.matches?0:t;
 ctx.save();
 if(palaceArt.naturalWidth)landscapeLayer(palaceArt);
 else rect(0,0,480,270,'#56386c');
 if(fade&&palaceArtMoon.naturalWidth){
  ctx.globalAlpha=fade;
  landscapeLayer(palaceArtMoon);
 }
 const scale=480/(1672*.93);
 ctx.translate(-480*.07/.93*camera/endOffset,(270-941*scale)*.22);
 ctx.scale(scale,scale);
 function shine(x,y,r,color,strength){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,color+'00');
  ctx.globalAlpha=strength;
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
 }
 for(let i=0;i<10;i++){
  ctx.save();
  ctx.translate(i%2?1180+i*42:100+i*48,465+i%4*46);
  ctx.scale(1,.28);
  shine(95*Math.sin(clock/(125+i*23)+i),0,190,fade>.5?'#a5aaff':'#ffe5fb',.23);
  ctx.restore();
 }
 const beat=Math.pow(.5+.5*Math.cos(clock/22),5);
 shine(838,235,95,'#ff3886',.28+.56*beat);
 shine(838,235,32,'#fff5f8',.12+.65*beat);
 shine(838,358,70,'#ffbc48',.18+.38*beat);
 for(const side of [1,-1]){
  ctx.save();
  if(side<0){ctx.translate(1672,0);ctx.scale(-1,1)}
  const trail=[[235,378],[252,341],[287,315],[312,268],[328,247],[345,270],[354,293],[372,303],[382,347],[397,378]];
  trail.forEach(([x,y],i)=>{
   const power=Math.max(0,1-Math.abs(clock%240-35-i*12)/32);
   shine(x,y,28,fade>.5?'#47ddff':'#ff971f',.11+.56*power);
   shine(x,y,9,'#fffaff',.68*power);
  });
  [[662,530],[721,496],[753,472],[774,454],[789,441],[800,432],[810,420],[818,411],[825,401]].forEach(([x,y],i)=>{
   const wave=Math.max(0,1-Math.abs(clock%280-35-i*20)/52);
   shine(x,y,44-i*4,'#ffbf35',.21+.57*wave);
   shine(x,y,15-i,'#fff9ab',.28+.48*wave+.1*Math.sin(clock/6+i));
  });
  // Wind-blown pennant tips hanging from the gold cords.
  for(const [x,y] of [[166,264],[278,112],[15,425]]){
   for(let j=0;j<18;j++){
    const dx=j*.85*Math.sin(clock/28-j*.26+x);
    ctx.globalAlpha=.96;
    rect(x-6+dx,y+j*3,12-j*.44,4,'#a01743');
    rect(x-6+dx,y+j*3,2,4,'#ffc46a');
   }
  }
  ctx.restore();
 }
 for(const [x,y,h,w] of [[421,541,89,36],[610,332,74,38],[688,405,73,27],[1005,355,53,16],[1092,315,63,18],[1246,539,73,32]]){
  for(let j=0;j<12;j++){
   const p=(clock*.021+j*.37)%1;
   ctx.globalAlpha=.32;
   rect(x+w*(j/12-.5),y+p*p*h,3,3+9*p,'#e8ffff');
   rect(x+w*(j/12-.5)*(1+p),y+h-54*p*(1-p),4,4,'#fffaff');
  }
 }
 for(let i=0;i<32;i++){
  const y=(clock*(.74+i%4*.14)+i*73)%675;
  ctx.globalAlpha=.72;
  rect((i*223+clock*.57+38*Math.sin(y/58+i)+40)%1710,y,8+4*Math.sin(clock/12+i),5,i%2?'#ff94bb':'#ffe1eb');
 }
 const star=clock%430;
 if(fade&&star<54){
  for(let i=0;i<18;i++){
   ctx.globalAlpha=fade*(1-i/18)*Math.sin(Math.PI*star/54);
   rect(1250-star*5+i*5,16+star*2-i*2,5,3,'#efffff');
  }
 }
 ctx.restore();
}
function draw(){
 ctx.clearRect(0,0,480,270);
 if(stage===9)skyPalace();
 else if(stage===8)heartRuins();
 else if(stage===7)fireflyForest();
 else if(stage===6)hiddenFalls();
 else if(stage===5)mushroomGarden();
 else if(stage===4)crystalCave();
 else if(stage===3)windBackdrop();
 else if(stage===2)flowerHills();
 else if(stage===1)riverBackdrop();
 else if(stage===0){
  if(bg.naturalWidth)landscapeLayer(bg);
  else chapterBackdrop(false);
  if(fade&&moonlight.naturalWidth)drawMoon();
  meadowBreeze();
 }
 ctx.save();ctx.translate(-camera,0);
 if(stage===6)lagoonNeck();
 platforms.forEach((p,i)=>{if(p[0]+p[2]>=camera&&p[0]<camera+480)terrain(p,i)});
 marker(4);marker(8);
 enemies.forEach(drawEnemy);
 if(stage===1)riverEffects();
 if(stage<=6)landingTrail();
 if(stage===6)lagoonEffects();
 if(stage===5)gardenEffects();
 if(stage===4)caveEffects();
 if(stage===2)hillEffects();
 if(stage===3)for(const b of shots)windSprite(6,b.x-5,b.y-6,10,12);
 for(const [a,b] of hazards)obstacle(a,b);
 ctx.save();ctx.translate(endOffset,0);
 const finish=platforms.at(-1)[1];
 rect(457,finish-58,3,58,ink);rect(436,finish-57,22,16,'#cf2858');
 heart(447,finish-49);
 ctx.restore();
 for(const h of items)if(!h.got&&Math.abs(h.x-camera-240)<255)heart(h.x,h.y+3*Math.sin(t/16+h.x),!collected.has(h.id),!collected.has(h.id));
 const guardian=(stage===5||stage===6)&&enemies[5];
 const approach=guardian?Math.max(0,18-(guardian.dead?clock-guardian.dead:0)):0;
 wolf(endOffset+438+approach,finish,-1,true);drawLily();
 if(['hug','end','win'].includes(state)){
  const age=state==='hug'?90-wait:90;
  heart(endOffset+426,y-43+(reduced?.matches?0:Math.sin(t/8)*3),true,true);
  if(!reduced?.matches&&age>=20&&age<75){
   for(const side of [-1,1]){
    const p=(age-20)/55;
    sprite(glitter,paints,endOffset+424+side*(10+17*p),y-26-26*p,1);
   }
  }
 }
 ctx.restore();
 rect(166,16,137,4,ink);
 rect(167,17,Math.round(135*x/(endOffset+414)),2,'#ffa1b1');
 for(const i of [4,8])rect(165+Math.round(135*platforms[i][0]/(endOffset+414)),14,4,8,checkpoint>=i?'#83f3aa':'#ffe7bd');
 rect(8,7,147,22,ink);rect(10,9,143,18,'#fff1d3');
 ctx.font='bold 12px Georgia';ctx.fillStyle=ink;
 ctx.fillText('Nivel '+(stage+1)+' / '+levels.length,17,22);ctx.font='bold 11px Georgia';rect(8,31,Math.ceil(ctx.measureText(chapterNames[stage]).width)+12,15,'#392038');ctx.fillStyle='#fff1d3';ctx.fillText(chapterNames[stage],14,42);ctx.font='bold 12px Georgia';ctx.fillStyle=ink;
 heart(100,18);ctx.fillText(score+' / '+items.length,115,22);
 for(let i=0;i<3;i++)heart(318+i*18,18,i<lives);
 rect(408,9,64,18,'#fff1d3');
 ctx.fillStyle=ink;ctx.fillText(formatTime(levelTicks),418,22);
 if(state==='hurt'&&!reduced?.matches){
  ctx.save();ctx.globalAlpha=wait/hurtTime;
  heart(318+lives*18,18+(hurtTime-wait)*.7);
  ctx.restore();
 }
}

 // Banda sonora original sintetizada, sin archivos externos.
 const sound=(()=>{
 let ac, music=true, effects=true, timer, step=0, lastTheme='', master;
 const themes={
 ready:[60,64,67,72,71,67,64,67,62,65,69,74,72,69,65,67],
 play:[72,76,79,76,74,77,81,77,76,79,84,79,74,77,79,71],
 middle:[69,72,76,81,79,76,74,72,67,71,74,79,77,74,72,71],
 late:[69,76,81,84,83,81,76,74,65,72,77,81,79,77,72,76],
 final:[72,79,84,88,86,84,79,76,77,81,84,89,88,84,79,76],
 moon:[60,67,72,76,74,72,67,64,57,64,69,72,71,69,64,62],
 dance:[72,72,76,79,76,79,81,79,74,74,77,81,77,81,84,81],
 hug:[72,76,79,84,83,79,76,74,72,77,81,84,81,79,76,72],
 lost:[69,65,64,60,62,64,60,57]
 };
 function note(n,at,duration,volume,type='sine'){
 const o=ac.createOscillator(),g=ac.createGain();
 o.type=type;o.frequency.value=440*Math.pow(2,(n-69)/12);
 g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(volume,at+.015);
 g.gain.exponentialRampToValueAtTime(.0001,at+duration);
 o.connect(g);g.connect(master);o.start(at);o.stop(at+duration+.02);
 }
 function theme(){return state==='ready'?'ready':state==='lost'?'lost':['hug','win','end'].includes(state)?'hug':night?'moon':state==='play'&&ground&&idleTicks>=180&&!reduced?.matches&&simi.naturalWidth?'dance':stage===9?'final':stage>=6?'late':stage>=3?'middle':'play'}
 // Instrumentos acústicos modelados mediante muestras PCM originales.
 const samples=new Map();
 let musicBus, reverb, track, trackGain, trackKey='', offset=0, started=0;
 const arrangements={
 ready:['piano','celesta',76],play:['flute','harp',104],middle:['violin','guitar',108],
 late:['violin','harp',116],final:['piano','violin',88],moon:['piano','harp',64],
 dance:['guitar','celesta',120],hug:['piano','violin',72],lost:['celesta','piano',68]
 };
 function sample(kind,n){
 const key=kind+n;if(samples.has(key))return samples.get(key);
 const rate=22050, length=rate*3, data=new Float32Array(length), f=440*2**((n-69)/12);
 const partials={piano:[1,.48,.22,.11,.06],celesta:[1,.15,.05,.16],harp:[1,.32,.12,.06],guitar:[1,.62,.27,.13,.08],flute:[1,.09,.035],violin:[1,.48,.31,.18,.13,.09]}[kind];
 const bowed=kind==='violin'||kind==='flute';
 for(let i=0;i<length;i++){
 const t=i/rate, attack=bowed?.12:.008, decay=kind==='piano'?1.5:kind==='celesta'?2:kind==='harp'?2.5:kind==='guitar'?3:0.3;
 const env=Math.min(1,t/attack)*Math.exp(-t*decay);
 let v=0;for(let h=0;h<partials.length;h++){
 const ratio=h+1, freq=f*ratio;if(freq>rate*.45)continue;
 const phase=2*Math.PI*freq*t+(bowed?.12*ratio*Math.sin(2*Math.PI*5*t):0);
 v+=partials[h]*Math.sin(phase)*Math.exp(-t*h*(bowed?.12:1.3));
 }
 data[i]=v*env*.38;
 }
 samples.set(key,data);return data;
 }
 const tracks=new Map();
 function renderTrack(k){
 if(tracks.has(k))return tracks.get(k);
 const [lead,back,bpm]=arrangements[k], rate=22050, beat=60/bpm;
 const bars=k==='lost'?8:32, seconds=bars*4*beat, size=Math.round(seconds*rate);
 const buffer=ac.createBuffer(1,size,rate), out=buffer.getChannelData(0);
 const chords=[[48,52,55,59],[45,48,52,55],[53,57,60,64],[43,47,50,55],[52,55,59,62],[45,48,52,55],[50,53,57,60],[43,47,50,55]];
 function add(kind,n,time,dur,vol){
 const data=sample(kind,n), start=Math.round(time*rate), count=Math.min(data.length,Math.round((dur+.24)*rate));
 for(let j=0;j<count;j++){const release=Math.min(1,(count-j)/(rate*.22));out[(start+j)%size]+=data[j]*vol*release}
 }
 for(let bar=0;bar<bars;bar++){
 const chord=chords[bar%8], time=bar*4*beat, section=Math.floor(bar/8), seq=themes[k];
 add(back,chord[0],time,beat*3.5,.15);
 for(let j=0;j<8;j++){const n=chord[1+j%3]+12+(j===6?12:0);add(back,n,time+j*beat/2,beat*.85,.09)}
 const rhythm=bar%4===3?[0,1,2]:bar%2?[0,1.5,2,3]:[0,.5,1.5,2.5,3.5];
 rhythm.forEach((pos,j)=>{
 let n=seq[(bar*3+j+section*5)%seq.length];
 if(section===2)n=chord[1+j%3]+24;
 if(bar%8===7&&j===rhythm.length-1)n=72;
 add(lead,n,time+pos*beat,beat*(j===rhythm.length-1?1.2:.8),.22);
 });
 if(section%2===1&&k!=='lost')add('violin',chord[2]+12,time,beat*3.6,.055);
 }
 for(let i=0;i<size;i++)out[i]=Math.tanh(out[i]*1.2);
 tracks.set(k,buffer);return buffer;
 }
 function stopTrack(remember=false){
 if(!track)return;
 if(remember)offset=(ac.currentTime-started+offset)%track.buffer.duration;else offset=0;
 const now=ac.currentTime;trackGain.gain.cancelScheduledValues(now);trackGain.gain.setTargetAtTime(0,now,.12);track.stop(now+.65);track=null;
 }
 let currentNoise;
 function waterAmbience(){
  const active=effects&&stage===1&&state==='play'&&!document.hidden;
  if(active&&!currentNoise){
   const source=ac.createBufferSource(),filter=ac.createBiquadFilter(),volume=ac.createGain();
   const buf=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),pcm=buf.getChannelData(0);
   for(let i=0;i<pcm.length;i++)pcm[i]=(Math.random()*2-1)*(.8+.2*Math.sin(i*6*Math.PI/pcm.length));
   filter.type='lowpass';filter.frequency.value=1300;
   source.buffer=buf;source.loop=true;volume.gain.value=0;
   source.connect(filter);filter.connect(volume);volume.connect(master);source.start();
   currentNoise={source,volume};
  }
  if(currentNoise){
   currentNoise.volume.gain.setTargetAtTime(active?(x>1100?.105:.054):0,ac.currentTime,.09);
   if(!active){currentNoise.source.stop(ac.currentTime+.4);currentNoise=null}
  }
 }
 function pulse(){
  waterAmbience();
 if(!ac||ac.state!=='running')return;
 if(!music||document.hidden||state==='paused'){stopTrack(true);return}
 const k=theme();
 if(track&&trackKey===k)return;
 if(trackKey!==k){stopTrack();offset=0;trackKey=k}
 const buffer=renderTrack(k);
 track=ac.createBufferSource();track.buffer=buffer;track.loop=true;
 trackGain=ac.createGain();trackGain.gain.value=0;track.connect(trackGain);trackGain.connect(musicBus);
 started=ac.currentTime;track.start(started,offset);trackGain.gain.setTargetAtTime(.8,started,.18);
 }
 function init(){try{if(!ac){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;ac=new Audio();master=ac.createGain();master.gain.value=.65;master.connect(ac.destination);musicBus=ac.createGain();musicBus.gain.value=.75;musicBus.connect(master);reverb=ac.createConvolver();const ir=ac.createBuffer(2,Math.floor(ac.sampleRate*1.4),ac.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3)*.12}reverb.buffer=ir;const wet=ac.createGain();wet.gain.value=.16;musicBus.connect(reverb);reverb.connect(wet);wet.connect(master);timer=setInterval(pulse,120)}if(ac.state==='suspended')ac.resume().catch(()=>{})}catch{}}
 function fx(kind){if(!ac||ac.state!=='running'||!effects)return;if(kind==='water'){for(let j=0;j<5;j++)note(65+j*3,ac.currentTime+j*.035,.09,.045);return}if(kind==='hit'){const at=ac.currentTime;note(55,at,.22,.20,'sawtooth');note(43,at+.09,.32,.18,'triangle');return}const seq={jump:[72,79],heart:[76,84,88],hit:[48,43],enemy:[60,72],reward:[72,76,79,84,88],win:[72,76,79,84]}[kind];if(!seq)return;seq.forEach((n,i)=>note(n,ac.currentTime+i*.075,.16,.075,'triangle'))}
 try{music=localStorage.getItem('bosque-music')!=='off';effects=localStorage.getItem('bosque-effects')!=='off'}catch{}
 function controls(){const bar=document.createElement('div');bar.id='gameAudio';bar.style.cssText='position:fixed;top:6px;left:8px;z-index:5;display:flex;gap:4px';for(const kind of ['music','effects']){const b=document.createElement('button');b.style.cssText='font-size:13px;min-height:36px;padding:4px 8px;pointer-events:auto';const sync=()=>{const on=kind==='music'?music:effects;b.textContent=(kind==='music'?'♫ Música':'♪ Efectos')+(on?' ✓':' ×');b.setAttribute('aria-label',b.textContent);b.setAttribute('aria-pressed',String(on))};b.onclick=()=>{init();if(kind==='music')music=!music;else effects=!effects;try{localStorage.setItem('bosque-'+kind,(kind==='music'?music:effects)?'on':'off')}catch{}sync()};sync();bar.append(b)}document.body.append(bar)}
 document.addEventListener('pointerdown',init);document.addEventListener('keydown',init);controls();
 return {fx};
 })();

const sceneAssets=[
 [[bg,'pradera.webp'],[moonlight,'pradera-luna.webp'],[cherrySheet,'pradera-sprites.webp']],
 [[riverArt,'rio.webp?v=29'],[riverMoon,'rio-luna.webp'],[riverSheet,'rio-sprites.webp']],
 [[hills,'colinas.webp'],[hillsMoon,'colinas-luna.webp'],[hillSheet,'colinas-sprites.webp']],
 [[windArt,'viento.webp'],[windArtMoon,'viento-luna.webp'],[windSheet,'viento-sprites.webp']],
 [[caveArt,'gruta.webp'],[caveArtMoon,'gruta-luna.webp'],[gemSheet,'gruta-sprites.webp']],
 [[gardenArt,'jardin.webp'],[gardenArtMoon,'jardin-luna.webp'],[gardenSheet,'jardin-sprites.webp']],
 [[fallsArt,'cascadas.webp'],[fallsArtMoon,'cascadas-luna.webp'],[lagoonSheet,'cascadas-sprites.webp']],
 [[forestArt,'luciernagas.webp'],[forestArtMoon,'luciernagas-luna.webp']],
 [[ruinsArt,'ruinas.webp'],[ruinsArtMoon,'ruinas-luna.webp']],
 [[palaceArt,'camino-leo.webp'],[palaceArtMoon,'camino-leo-luna.webp']]
];

let activeScene=-1,paintedState;
// Una imagen que falla también queda "complete": el juego sigue con su dibujo de respaldo.
function sceneReady(){
 return [...sceneAssets[stage].map(a=>a[0]),friends,running,eyesClosed,impact,...(stage<4?[flightSheet]:[])].every(i=>i.complete);
}
function drawLoading(now){
 rect(0,0,480,270,'#32183a');
 ctx.save();ctx.textAlign='center';ctx.fillStyle='#fff1d3';ctx.font='bold 18px Georgia';
 ctx.fillText('Cargando nivel '+(stage+1)+'…',240,130);
 ctx.restore();
 const beat=Math.floor(now/250)%3;
 for(let i=0;i<3;i++)heart(222+i*18,156,i<=beat);
}
function prepareScene(){
 if(activeScene===stage)return;

 if(activeScene>=0)for(const [image] of sceneAssets[activeScene])image.removeAttribute?.('src');
 activeScene=stage;
 if(stage<4&&!flightSheet.src)flightSheet.src='vuelo.webp';
 if(stage>=4&&flightSheet.src)flightSheet.removeAttribute?.('src');
 for(const [image,url] of sceneAssets[stage]){
  image.decoding='sync';
  image.src=url;
 }
}
setup();menu();
let last=performance.now(),acc=0;
function frame(now){
 requestAnimationFrame(frame);
 if(document.hidden||!['play','hug','hurt'].includes(state)){
  last=now;acc=0;
  if(state!==paintedState&&state!=='ready')draw();
  paintedState=state;return;
 }
 if(state==='play'&&!sceneReady()){
  drawLoading(now);last=now;acc=0;return;
 }
 // On high refresh displays render only when physics has advanced.
 acc+=Math.min(100,now-last);last=now;
 if(acc<1000/60)return;
 while(acc>=1000/60){
  tick();acc-=1000/60;
  if(state==='play'){
   const step=reduced?.matches?1:1/72;
   fade=night?Math.min(1,fade+step):Math.max(0,fade-step);
  }
 }
 draw();paintedState=state;
}
requestAnimationFrame(frame);
