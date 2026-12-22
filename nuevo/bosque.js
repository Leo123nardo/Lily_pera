'use strict';
const $=id=>document.getElementById(id);
const ctx=document.querySelector('canvas').getContext('2d');
const bg=new Image();
bg.src='bosque.png';
const levels=[
 [[0,209,110],[139,177,58],[226,149,55],[310,176,48],[386,207,94]],
 [[0,205,83],[126,165,47],[210,117,40],[285,183,41],[388,150,92]],
 [[0,203,74],[115,153,37],[203,198,32],[291,142,34],[388,110,92]],
 // Inicio, tres troncos y meta. Tras el ancho: amplitud X, Y y periodo en fotogramas.
 [[0,204,86],[133,171,48,21,0,210],[222,147,44],[312,168,41,20,0,180],[392,191,88]],
 [[0,199,80],[122,155,40,0,30,180],[209,132,39],[302,151,39,0,42,210],[389,122,91]],
 [[0,207,78],[118,167,41],[212,190,39,17,0,170],[301,143,39],[389,168,91]],
 [[0,193,78],[124,164,36,18,0,160],[214,124,36,0,28,165],[303,171,36],[390,147,90]],
 [[0,205,77],[127,170,34,0,33,144],[215,146,32,21,0,169],[303,168,32,0,30,151],[391,129,89]],
 [[0,194,75],[122,147,32,19,0,148],[214,177,33,0,30,155],[305,140,32,18,0,169],[391,175,89]],
 [[0,203,75],[123,161,31,16,16,154],[212,142,31,0,41,142],[304,164,31,18,14,139],[392,122,88]]
];
// Espinas flotantes en los huecos: centro, recorrido vertical y periodo.
const traps=[
 [],[],[],[],[],
 [[186,122,52,180]],
 [[263,104,56,150]],
 [[102,122,55,170],[364,118,51,155]],
 [[181,115,58,139],[276,125,56,157]],
 [[100,123,60,145],[271,116,55,129],[365,128,57,153]]
];
let clock,ride,hazards;
function moveScenery(){
 clock++;
 platforms.forEach((p,i)=>{
  const [a,b,,dx,dy,period]=levels[stage][i];
  p.oldY=p[1];
  if(!period)return;
  const wave=Math.sin(clock*2*Math.PI/period+i*2);
  const nx=a+dx*wave,ny=b+dy*wave;
  if(ride===p){x+=nx-p[0];y+=ny-p[1]}
  p[0]=nx;p[1]=ny;
  items[i-1].x=nx+p[2]/2;items[i-1].y=ny-29;
 });
 hazards=traps[stage].map(([a,b,range,period])=>[a,b+range*Math.sin(clock*2*Math.PI/period+2.1)]);
}
const held=new Map();
let stage=0,state='ready',platforms,items,x,y,v,ground,grace,buffer,face,lives,score,total=0,t=0,wait;
function spawn(){
 ride=platforms[0];held.clear();x=47;y=platforms[0][1];v=0;ground=true;grace=5;buffer=0;face=1;
}
function setup(){
 clock=0;platforms=levels[stage].map(p=>p.slice());
 items=platforms.slice(1,-1).map(([a,b,w])=>({x:a+w/2,y:b-29}));
 score=0;lives=3;spawn();moveScenery();
}
function mode(next,title,info,action){
 state=next;held.clear();buffer=0;
 $('panel').hidden=!action;
 if(action){
  $('title').textContent=title;$('info').textContent=info;$('go').textContent=action;
 }
}
function start(){
 if(state==='win'){total+=score;stage++;setup()}
 if(state==='end'){stage=total=0;setup()}
 if(state==='lost')setup();
 mode('play');
}
function pause(){
 if(state==='play')mode('paused','Pausa','Nivel '+(stage+1),'Continuar');
 else if(state==='paused')start();
}
$('go').onclick=start;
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
 if(e.code==='Escape'&&!e.repeat)pause();
 if(!keys[e.code])return;
 e.preventDefault();
 if(e.repeat)return;
 if(state!=='play'&&state!=='hug'&&keys[e.code]==='jump')start();
 else press(e.code,keys[e.code]);
};
window.onkeyup=e=>held.delete(e.code);
for(const key of ['left','right','jump']){
 const el=$(key);
 el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);press(e.pointerId,key)};
 el.onlostpointercapture=el.onpointerup=el.onpointercancel=e=>held.delete(e.pointerId);
 el.oncontextmenu=()=>false;
}
function tick(){
 if(state==='paused')return;
 t++;
 if(state==='hug'&&--wait===0){
  if(stage===levels.length-1)mode('end','¡Juntos por fin!',(total+score)+' de '+(levels.length*3)+' corazones','Jugar de nuevo');
  else mode('win','¡Encontraste a Leo!',score+' de 3 corazones','Nivel '+(stage+2));
 }
 if(state!=='play')return;
 moveScenery();
 const previousRide=ride;ride=null;
 const inputs=[...held.values()];
 const dir=Number(inputs.includes('right'))-Number(inputs.includes('left'));
 if(dir)face=dir;
 x=Math.min(469,Math.max(11,x+dir*2.35));
 if(ground)grace=6;else grace--;
 if(buffer>0&&grace>0){v=-7.6;grace=buffer=0}
 buffer--;
 const prev=y;
 v+=.38;y+=v;ground=false;
 for(const p of platforms){
  const [a,b,w]=p;
  if(prev<=(p===previousRide?b:p.oldY)+0.001&&y>=b&&x>a-5&&x<a+w+5){ride=p;y=b;v=0;ground=true;break}
 }
 for(const h of items){
  if(!h.got&&Math.abs(x-h.x)<18&&Math.abs(y-15-h.y)<23){h.got=true;score++}
 }
 if(y>300||hazards.some(([a,b])=>Math.hypot(x-a,y-13-b)<15)){
  spawn();
  if(--lives===0)mode('lost','¡Otra oportunidad!','Nivel '+(stage+1),'Reintentar');
 }
 if(ground&&x>=409&&y===platforms.at(-1)[1]){
  mode('hug');x=414;face=1;wait=90;
 }
}
const ink='#392038';
function rect(x,y,w,h,color){
 ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h);
}
function sprite(rows,palette,X,Y,s=2){
 rows.forEach((row,j)=>[...row].forEach((k,i)=>{if(palette[k])rect(X+i*s,Y+j*s,s,s,palette[k])}));
}
function heart(x,y,on=true){
 sprite(['.oo.oo.','owrorro','orrrrro','.orpro.','..oro..','...o...'],
 {o:ink,w:'#fff',r:on?'#ff416b':'#937389',p:'#ff95ac'},x-7,y-6);
}
function wolf(X,Y,dir,leo=false){
 ctx.save();ctx.translate(Math.round(X),Math.round(Y));ctx.scale(dir,1);
 const coat=leo?'#716381':'#fff1d3';
 const colors={o:ink,c:coat,p:'#ff97a7',w:'#fffaf1',s:leo?'#50405e':'#edbc97',r:'#ec356e'};
 const step=!leo&&ground&&held.size&&state==='play'?Math.floor(t/6)%2:0;
 const bob=step+Math.round(Math.sin(t/17));
 sprite(['oo.....','owoo...','owwco..','.occoo.','..ossso','...ooo.'],colors,-23,-15+bob);
 sprite(['..ooooo..','.occccwo.','occccwwwo','occsswwwo','.ooooooo.'],colors,-13,-14+bob);
 for(const a of [-10,0]){rect(a+(a?step:-step)*3,-7,6,7,ink);rect(a+1+(a?step:-step)*3,-6,4,4,coat)}
 sprite(['.o......o..','.oo....oo..','.opo..opo..','.oppooppo..','.occcccco..','occcccccco.','occoccccoo','ocpwwwpwwoo','.owwwwowwo.','..owwwwwo..','...ooooo...'],colors,-10,-32+bob);
 if(leo){
 for(const a of [-7,4]){ctx.strokeStyle=ink;ctx.lineWidth=1.5;ctx.strokeRect(a,-22+bob,8,7)}
 rect(1,-20+bob,3,2,ink);
 }else sprite(['ro.or','rprpr','rr.rr'],colors,-12,-29+bob);
 ctx.restore();
}
function terrain([a,b,w],i){
 if(i&&i<4){
  rect(a,b,w,12,ink);rect(a+2,b+2,w-4,7,'#bb643f');
  rect(a+2,b+1,w-4,3,'#ffbd72');
  for(const k of [a+4,a+w-8])rect(k,b+5,4,4,ink);
  return;
 }
 rect(a,b,w,270-b,'#513054');
 for(let j=0;j<w-8;j+=9){
  for(let k=9;k<270-b;k+=12){
   const n=(j*17+k*13)%7;
   rect(a+j,b+k,8,9+n%3,['#713954','#98465a','#c26058','#422544'][n%4]);
  }
  rect(a+j,b,9,8+j%7,'#497831');rect(a+j,b,9,5+j%4,'#a3ce41');
  if(j%4===0){
   rect(a+j+3,b-7,2,8,'#437636');rect(a+j,b-10,8,5,'#ff6998');rect(a+j+2,b-12,4,9,'#ff91ae');rect(a+j+3,b-9,3,3,'#ffea65');
  }
 }
 rect(a,b,w,3,'#e1f568');
}
function draw(){
 rect(0,0,480,270,'#b080ac');
 if(bg.naturalWidth)ctx.drawImage(bg,0,0,480,270);
 if(stage)rect(0,0,480,270,['#82437144','#fa73502b','#39248755','#25589242','#bf35704d'][stage%5]);
 for(let i=0;i<35;i++)rect((i*73+t*.23+9*Math.sin(t/32+i))%480,(i*119+t*.39)%270,3,2,'#ffe5ed');
 platforms.forEach(terrain);
 for(const [a,b] of hazards){
  sprite(['....o....','.o.oro.o.','oorrrrroo','.orwrwro.','orrrrrrro','.oroooro.','.orrrrro.','.o.oro.o.','....o....'],{o:ink,r:'#dc224a',w:'#ffffd5'},a-9,b-9);
 }
 for(const [a,b,w,dx,dy] of platforms){
  if(!dx&&!dy)continue;
  ctx.fillStyle='#fff6ce';ctx.font='bold 12px sans-serif';
  ctx.fillText(dx?'↔':'↕',Math.round(a+w/2-6),Math.round(b+10));
 }
 const finish=platforms.at(-1)[1];
 rect(457,finish-58,3,58,ink);rect(436,finish-57,22,16,'#cf2858');
 heart(447,finish-49);
 for(const h of items)if(!h.got)heart(h.x,h.y+3*Math.sin(t/16+h.x));
 wolf(438,finish,-1,true);wolf(x,y,face);
 if(['hug','end','win'].includes(state))heart(426,y-42+Math.sin(t/8)*3);
 rect(8,7,147,22,ink);rect(10,9,143,18,'#fff1d3');
 ctx.font='bold 12px Georgia';ctx.fillStyle=ink;
 ctx.fillText('Nivel '+(stage+1)+' / '+levels.length,17,22);
 heart(100,18);ctx.fillText(score+' / 3',115,22);
 for(let i=0;i<3;i++)heart(318+i*18,18,i<lives);
}
setup();
let last=performance.now(),acc=0;
function frame(now){
 acc+=Math.min(100,now-last);last=now;
 while(acc>=1000/60){tick();acc-=1000/60}
 draw();requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
