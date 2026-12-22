'use strict';
const $=id=>document.getElementById(id);
const ctx=document.querySelector('canvas').getContext('2d');
const bg=new Image();
bg.src='bosque.png';
const sections=[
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
const sectionTraps=[
 [],[],[],[],[],
 [[186,122,52,180]],
 [[263,104,56,150]],
 [[102,122,55,170],[364,118,51,155]],
 [[181,115,58,139],[276,125,56,157]],
 [[100,123,60,145],[271,116,55,129],[365,128,57,153]]
];
// Cada tramo comparte su última isla con el inicio del siguiente.
const stride=540, endOffset=stride*2, worldWidth=endOffset+480;
const routes=[
 [0,1,0],[1,0,1],[0,2,2],[2,3,3],[3,1,4],
 [4,2,5],[3,4,6],[4,5,7],[6,3,8],[5,6,9]
];
const levels=routes.map(route=>route.flatMap((id,n)=>{
 const part=sections[id];
 return part.slice(n?1:0).map(([a,b,w,...motion],j)=>{
  if(a+w===480&&n<2){
   const next=sections[route[n+1]][0];
   return [a+n*stride,next[1],stride-a+next[2]];
  }
  return [a+n*stride,b,w,...motion];
 });
}));
const traps=routes.map(route=>route.flatMap((id,n)=>sectionTraps[id].map(([a,...rest])=>[a+n*stride,...rest])));
let enemies,checkpoint,camera;
function follow(){
 camera=Math.round(Math.max(0,Math.min(endOffset,x-160)));
}
function populate(){
 enemies=[];
 for(const i of [4,8]){
  const [a,b]=platforms[i];
  const type=(i===4?stage%2:stage===0?0:1-stage%2);
  enemies.push({type,home:a+115,floor:b});
 }
 // Los voladores vigilan los huecos, lejos de las zonas de reaparición.
 if(stage>=2)enemies.push({type:2,home:189,floor:159});
 if(stage>=3)enemies.push({type:3,home:stride+274,floor:153});
}
function patrol(){
 for(const e of enemies){
  if(e.dead)continue;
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
 for(const e of enemies){
  if(e.dead||Math.abs(x-e.x)>15||y<e.y-9||y>e.y+32)continue;
  if(e.type<2&&v>0&&prev<=e.y-3){
   e.dead=clock;v=-5.5;ground=false;ride=null;grace=0;
  }else{hurt(x<e.x?-1:1);return true}
 }
 return false;
}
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
const equipped=[false,false];
const storageKey='bosque-corazones-v1';
const collected=new Set();
let unlocked=0,localOnly=false;
try{
 const saved=JSON.parse(localStorage.getItem(storageKey)||'{}');
 if(Array.isArray(saved.ids))for(const id of saved.ids){
  if(Number.isInteger(id)&&id>=0&&id<90)collected.add(id);
 }
 equipped.forEach((_,i)=>{equipped[i]=saved.equipped?.[i]===true&&collected.size>=gifts[i].cost});
 if(Number.isInteger(saved.level))unlocked=Math.max(0,Math.min(9,saved.level));
}catch{localOnly=true}
function saveProgress(){
 try{localStorage.setItem(storageKey,JSON.stringify({ids:[...collected],level:unlocked,equipped}))}
 catch{localOnly=true}
}
function collect(id){
 if(collected.has(id))return;
 collected.add(id);saveProgress();
 const index=gifts.findIndex(g=>g.cost===collected.size);
 if(index>=0){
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
 gifts.forEach(({cost,name},i)=>{
  const skin=!levelsView&&i<2;
  const tile=document.createElement(levelsView||skin?'button':'div');
  const available=levelsView?i<=unlocked:collected.size>=cost;
  tile.className='tile'+(available?' open':'');
  const label=document.createElement('span');
  label.textContent=levelsView?'Nivel '+(i+1):available?name||'Regalo '+(i+1):'¿?';
  if(skin){
   tile.className+=' skin';
   tile.disabled=!available;
   label.textContent=name;
   const portrait=document.createElement('canvas');
   portrait.width=42;portrait.height=36;
   wolf(i===0?17:24,35,i===0?-1:1,i===0,portrait.getContext('2d'),true);
   tile.append(portrait);
  }else if(levelsView){
   tile.disabled=!available;
   tile.onclick=()=>{book.close();choose(i)};
  }else{
   const box=document.createElement('i');
   box.className='gift';tile.append(box);
  }
  const detail=document.createElement('span');
  detail.textContent=levelsView?available?countLevel(i)+' / 9 ♥':'Bloqueado':available?'Desbloqueado':cost+' ♥';
  if(skin&&available){
   const sync=()=>{
    detail.textContent=equipped[i]?'Desequipar':'Equipar';
    tile.setAttribute('aria-pressed',String(equipped[i]));
   };
   tile.onclick=()=>{
    equipped[i]=!equipped[i];sync();saveProgress();paintCover();
    if(localOnly)$('storage').textContent='Progreso disponible solo en esta sesión.';
   };
   sync();
  }
  tile.append(label,detail);grid.append(tile);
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
 ride=platforms[checkpoint];held.clear();x=ride[0]+(checkpoint?32:47);y=ride[1];follow();v=0;ground=true;grace=5;buffer=0;face=1;
}
function setup(){
 clock=0;platforms=levels[stage].map(p=>p.slice());
 checkpoint=0;populate();
 items=platforms.filter((_,i)=>i%4).map((p,j)=>{
  p.item={id:stage*9+j,x:p[0]+p[2]/2,y:p[1]-29};
  return p.item;
 });
 score=0;lives=3;spawn();moveScenery();
}
function mode(next,title,info,action){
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
 if($('book').open||(!$('panel').hidden&&e.target?.tagName==='BUTTON'&&e.code==='Space'))return;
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
 lives--;
 recoil=direction;
 mode('hurt');
 wait=hurtTime;
}
function tick(){
 if(state==='paused')return;
 t++;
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
  if(stage===levels.length-1)mode('end','¡Juntos por fin!',collected.size+' de 90 corazones en tu colección','Jugar de nuevo');
  else mode('win','¡Encontraste a Leo!',score+' de '+items.length+' corazones','Nivel '+(stage+2));
 }
 if(state!=='play')return;
 moveScenery();
 const previousRide=ride;ride=null;
 const inputs=[...held.values()];
 const dir=Number(inputs.includes('right'))-Number(inputs.includes('left'));
 if(dir)face=dir;
 x=Math.min(worldWidth-11,Math.max(11,x+dir*2.35));
 follow();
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
  if(!h.got&&Math.abs(x-h.x)<18&&Math.abs(y-15-h.y)<23){h.got=true;score++;collect(h.id)}
 }
 if(ride===platforms[4]||ride===platforms[8])checkpoint=Math.max(checkpoint,platforms.indexOf(ride));
 if(contact(prev))return;
 const spike=hazards.find(([a,b])=>Math.hypot(x-a,y-13-b)<15);
 if(spike||y>269){
  hurt(spike?(x<spike[0]?-1:1):0);
  return;
 }
 if(ground&&x>=endOffset+409&&y===platforms.at(-1)[1]){
  unlocked=Math.max(unlocked,Math.min(stage+1,levels.length-1));saveProgress();
  mode('hug');x=endOffset+414;face=1;wait=90;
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
  ctx.shadowColor='#ff337a';ctx.shadowBlur=8;
  rect(x-5,y-4,10,8,ruby.a);
  ctx.restore();
 }
 sprite(gem,on?ruby:empty,x-8,y-7,1);
 if(shine&&Math.sin(t/10+x)>.38){
  rect(x+6,y-9,1,7,'#ffffdc');rect(x+4,y-6,5,1,'#fff');
 }
}
// Capas de píxeles compartidas. El origen está entre las patas.
const fur={
 o:'#301d38',d:'#ba6958',s:'#e5996d',c:'#ffca89',h:'#ffe3ab',
 w:'#fff9e6',m:'#f4ceb3',p:'#ff888d',r:'#d92d61',b:'#ff5683',a:'#ffadbf',i:'#ffffff'
};
const grey={...fur,d:'#433452',s:'#60506d',c:'#817994',h:'#ada7bf',m:'#d8c5d3'};
const head=[
 '...oo.............oo...',
 '..ohho...........ocho..',
 '..ohcho...ooo...ochco..',
 '..ocpchooohhhooochpco..',
 '..ocapchhhhhhchhcpaco..',
 '..osppccchhhcccccppso..',
 '..osdscchccccccccsdso..',
 '..occccccccccccccccco..',
 '.ohccccwwccccccwwcccho.',
 '.occccwwwwccccwwwwccco.',
 '.osccwwwwwwccwwwwwwcso.',
 'oosccwwwwwwwwwwwwwwcco.',
 'ohsccwwwwwwwwwwwwwwwco.',
 '.occcwpppwwwwwwwwpppwo.',
 'osccwwpppwwwooowwpppwo.',
 '.oswwwwwwwwwwowwwwwwwo.',
 '..omwwwwwwowwwwwowwwo..',
 '...oomwwwwwooooowwmo...',
 '.....ooommmmmmmmmoo....',
 '........ooooooooo......'
];
const plume=[
 '.ooooo.........',
 'owwwwwooo......',
 'omwwwwhwcoo....',
 '.omwmwhhhcco...',
 '..ommhchhccco..',
 '..owhccccccsco.',
 '...omcccccscsso',
 '....ossccscssso',
 '.....oodssssdo.',
 '.......oooooo..'
];
const torso=[
 '.....ooooooo......',
 '...oohhhccccooo...',
 '..ohhccccccwwmwo..',
 '.ohccccccswwwwwo..',
 'ohccchccssmwwwwwo.',
 'occccccscsmwwwwmo.',
 'oscccccssssmwwmo..',
 '.oscccsssssmwmo...',
 '..oodssddssmmo....',
 '....ooooooooo.....'
];
const paw=['oscco','occho','omwwo','owwwwo','.oooo.'];
const bow=['.ooo....ooo.','orabo..obaoo','oabrroorbabo','obbrabbrrbbo','orbrrbbrrbro','orboorrrobro','.oo.ororo.o.','...oro.oro..'];
const lens=['..ooooo..','.o.....o.','o.i.....o','o.......o','o.......o','o.......o','.o.....o.','..ooooo..'];
const black={...fur,o:'#110f1b',s:'#1b1925',c:'#272631',h:'#464452',d:'#17141e',m:'#b89b8a',w:'#fff0d4'};
const ear=['..oooo....','.ohhcco...','ohpppcco..','ocpaappco.','ocpappcco.','ocpppccco.','.occccco..','..oscco...','...ooo....'];
const curl=['....ooo','...ohoo','..oco..','..oco..','..oso..','...oco.','....oco','.....oo'];
const hoodie=['.....ooooooooooo..','...oowwwwwwwwwwwo.','..owwwwwwwwwwwwwo.','.ooooooooooooooooo.','owwwwwwwwwwwwwwwwo','owwwwwwwwwwwwwwwwo','oooooooooooooooooo','.owwwwwwwwwwwwwwo.','..oooooooooooooo..','...owwwwwwwwwwo...'];
function paintCover(){
 const cover=$('cover').getContext('2d');
 cover.clearRect(0,0,82,82);
 cover.fillStyle='#49304b';cover.fillRect(0,72,82,10);
 for(let i=0;i<82;i+=3){
  cover.fillStyle='#6b992d';cover.fillRect(i,72,3,4+i%5);
  cover.fillStyle='#d6eb60';cover.fillRect(i,72,3,1+i%3);
 }
 wolf(27,72,1,false,cover);
 wolf(55,72,-1,true,cover);
 cover.fillStyle='#ed3566';
 ['0110110','1111111','1111111','0111110','0011100','0001000'].forEach((row,j)=>[...row].forEach((bit,i)=>{
  if(bit==='1')cover.fillRect(34+i*2,21+j*2,2,2);
 }));
}
function wolf(X,Y,dir,leo=false,target=ctx,skin=equipped[leo?0:1]){
 const ctx=target;
 const dog=leo&&skin,striped=!leo&&skin;
 const c=dog?black:leo?grey:fur;
 const rect=(a,b,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(Math.round(a),Math.round(b),w,h)};
 const together=['hug','end','win'].includes(state);
 const air=!leo&&!ground;
 const run=!leo&&ground&&state==='play'&&[...held.values()].some(k=>k!=='jump');
 const time=t+(leo?58:0);
 const phase=Math.floor(time/5)%4;
 const lift=air?-2:run?-(phase%2):0;
 const bob=lift+(run||air?0:Math.round(Math.sin(time/17)));
 const reach=air?(v<0?4:2):run?[3,0,-2,0][phase]:0;
 const blink=together||time%205<7;
 const paint=(rows,a,b)=>rows.forEach((row,j)=>[...row].forEach((k,i)=>{
  if(c[k])rect(a+i,b+j,1,1,c[k]);
 }));
 ctx.save();
 ctx.translate(Math.round(X)+(together?(leo?0:-1):0),Math.round(Y));ctx.scale(dir,1);
 if(!air){
  rect(-12,-2,22,3,'#31143255');
  rect(-8,-1,15,1,'#31143266');
 }
 const sway=air?(v<0?4:-3):Math.round(3*Math.sin(time/(run?4:10)));
 if(dog)paint(curl,-17,-12);
 else plume.forEach((row,j)=>[...row].forEach((k,i)=>{
  if(c[k])rect(i-24,j-17+lift+sway*(14-i)/14,1,1,c[k]);
 }));
 // Patas lejanas, lomo y patas delanteras.
 paint(paw,-8+reach,-5+lift);paint(paw,2-reach,-5+lift);
 paint(striped?hoodie:torso,-12,-12+lift);
 paint(paw,-11-reach,-5+(air?-3:run&&phase===1?-2:0));
 if(air&&v<0)paint(["ooccoo","occhwo","omwwwo",".oooo."],3,-10);
 else paint(paw,1+reach,-5+(run&&phase===3?-2:0));
 if(striped){
  paint(['owwwwwwo','ommmmmmo','.oooooo.'],-8,-14+lift);
  if(!air)paint(['oooooo','owwwwo','oooooo','owwwwo'],1+reach,-7+lift);
 }
 if(dog)paint(['rrrrrrrrrr','..rbbbbbr.','...rrbbr..','....rrr...','.....r....'],-5,-11);
 ctx.translate(-9,-29+bob);
 if(dog){
  paint(ear,-2,-3);
  ctx.save();ctx.translate(25,0);ctx.scale(-1,1);paint(ear,0,-4);ctx.restore();
  paint(head.slice(5),0,5);
  paint(['....ooooooooooooooo....','...occhhccchhhhhccco...','...occccccccccccccco...','...occccccccccccccco...'],0,2);
 }else paint(head,0,0);
 for(const eye of [8,18]){
  if(!leo&&state==='hurt')paint(eye===8?['oo.','..o','oo.']:['.oo','o..','.oo'],eye-1,10);
  else if(blink)paint(['.oo.','o..o'],eye-2,leo||striped?10:11);
  else paint(['ooo','oio','ooo','odo'],eye-1,leo||striped?9:10);
 }
 if(leo||striped){
  paint(lens,3,6);paint(lens,14,6);
  rect(11,10,4,1,ink);rect(1,10,4,1,ink);
 }
 if(!leo){
  paint(bow,-3,1);
  if(!blink&&state!=='hurt'){rect(6,10,1,1,ink);rect(20,10,1,1,ink)}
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
 if(i%4)return log(a,b,w,dx,dy);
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
 const moving=!reduced?.matches;
 const step=moving?Math.floor(clock/8)%2:0;
 const paint=(rows,a,b)=>sprite(rows,paints,a,b,1);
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
 if(e.dead&&clock-e.dead>=36)return;
 if(e.type===3)rect(e.x,0,1,Math.max(0,Math.round(e.y-5)),'#fffadd');
 ctx.save();ctx.translate(Math.round(e.x),Math.round(e.y));
 if(e.dead)burst(e,clock-e.dead);
 else enemyArt(e);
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
  const b=recoil?y-14+Math.sin(angle)*(10+23*p)+p*p*24:267-(14+i*3)*arc;
  rect(a-2,b,5,2,recoil?'#ffb348':'#72eaff');
  rect(a,b-2,1,5,'#fffadd');
 }
}
function draw(){
 rect(0,0,480,270,'#b080ac');
 if(bg.naturalWidth){
  const span=bg.naturalHeight*480/270;
  const pan=(bg.naturalWidth-span)*camera/endOffset;
  ctx.drawImage(bg,Math.round(pan),0,span,bg.naturalHeight,0,0,480,270);
 }
 if(stage)rect(0,0,480,270,['#82437144','#fa73502b','#39248755','#25589242','#bf35704d'][stage%5]);
 for(let i=0;i<35;i++)rect((i*73+t*.23+9*Math.sin(t/32+i))%480,(i*119+t*.39)%270,3,2,'#ffe5ed');
 ctx.save();ctx.translate(-camera,0);
 platforms.forEach((p,i)=>{if(p[0]+p[2]>=camera&&p[0]<camera+480)terrain(p,i)});
 marker(4);marker(8);
 enemies.forEach(drawEnemy);
 for(const [a,b] of hazards)obstacle(a,b);
 ctx.save();ctx.translate(endOffset,0);
 const finish=platforms.at(-1)[1];
 rect(457,finish-58,3,58,ink);rect(436,finish-57,22,16,'#cf2858');
 heart(447,finish-49);
 ctx.restore();
 for(const h of items)if(!h.got&&Math.abs(h.x-camera-240)<255)heart(h.x,h.y+3*Math.sin(t/16+h.x),!collected.has(h.id),!collected.has(h.id));
 wolf(endOffset+438,finish,-1,true);drawLily();
 if(['hug','end','win'].includes(state))heart(endOffset+426,y-42+Math.sin(t/8)*3,true,true);
 ctx.restore();
 rect(166,16,137,4,ink);
 rect(167,17,Math.round(135*x/(endOffset+414)),2,'#ffa1b1');
 for(const i of [4,8])rect(165+Math.round(135*platforms[i][0]/(endOffset+414)),14,4,8,checkpoint>=i?'#83f3aa':'#ffe7bd');
 rect(8,7,147,22,ink);rect(10,9,143,18,'#fff1d3');
 ctx.font='bold 12px Georgia';ctx.fillStyle=ink;
 ctx.fillText('Nivel '+(stage+1)+' / '+levels.length,17,22);
 heart(100,18);ctx.fillText(score+' / '+items.length,115,22);
 for(let i=0;i<3;i++)heart(318+i*18,18,i<lives);
 if(state==='hurt'&&!reduced?.matches){
  ctx.save();ctx.globalAlpha=wait/hurtTime;
  heart(318+lives*18,18+(hurtTime-wait)*.7);
  ctx.restore();
 }
}
setup();menu();
let last=performance.now(),acc=0;
function frame(now){
 acc+=Math.min(100,now-last);last=now;
 while(acc>=1000/60){tick();acc-=1000/60}
 draw();requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
