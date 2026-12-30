'use strict';


const sheets={
 transition:['transition',[[36,54,256,231],[345,64,258,221],[653,71,259,214],[964,80,265,206],[32,380,261,201],[348,380,258,204],[659,381,256,202],[968,382,258,202],[29,671,246,217],[341,678,247,207],[649,673,239,215],[958,728,271,160],[26,1060,268,156],[340,1014,250,199],[644,995,248,219],[961,981,234,232]]],
 greet:['greet',[[63,31,237,264],[365,24,237,271],[660,36,243,259],[979,20,225,275],[64,335,236,265],[353,335,256,266],[646,325,263,276],[955,327,261,274],[60,653,240,259],[339,686,271,226],[639,667,263,245],[940,656,276,256],[22,961,284,269],[345,976,265,256],[634,957,270,275],[932,965,291,267]]],
 rest:['rest',[[31,24,242,267],[336,29,249,262],[641,65,251,226],[954,49,245,242],[30,372,272,214],[335,348,266,233],[637,344,266,229],[946,368,278,226],[41,639,228,259],[324,686,271,209],[630,716,284,184],[955,686,244,214],[32,1006,238,223],[323,999,259,225],[630,977,275,250],[946,955,230,272]]],
 partner:['partner',[[64,33,234,262],[363,34,236,261],[657,54,250,241],[975,38,231,257],[63,336,235,264],[353,339,253,261],[654,337,254,264],[979,340,234,261],[25,702,274,211],[349,643,257,270],[654,633,261,248],[956,674,281,239],[35,950,262,286],[332,956,270,280],[629,965,283,271],[942,968,286,268]]],
 motion:['motion',[[28,55,273,215],[346,61,264,208],[656,71,256,199],[973,66,251,203],[28,377,256,205],[338,372,263,209],[650,369,261,213],[963,364,267,203],[32,658,244,250],[340,659,251,198],[655,675,252,174],[963,673,258,210],[24,1013,255,194],[331,986,241,220],[632,993,273,203],[954,971,240,237]]],
 meadow:['pradera-sprites',[[14,90,392,234],[420,59,403,288],[840,90,400,264],[40,461,350,306],[449,474,358,289],[893,475,311,276],[29,943,375,234],[459,876,332,314],[861,950,363,228]]],
 jardin:['jardin',[[38,135,564,226],[674,125,526,269],[77,462,359,427],[823,437,205,454],[37,1015,570,113],[648,1016,567,112]]],
 ...foeSheets};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let mode='loading',night=false,fx=true,ac,scene,player,leo,world,shade,shadow,sky,glow;
let x,y,vy,vx,face,ground,grace,queue,dash,cool,life,checkpoint,inv,score,clock,cam,acc,land,finish;
const inputs=new Map(),down=k=>[...inputs.values()].includes(k);
const enemies=[],hearts=[],motes=[],pool=[];
const clamp=Phaser.Math.Clamp;
function beep(hz,d=.11){
 if(!fx||!ac)return;
 const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;
 o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(hz*1.5,t+d);
 g.gain.value=.045;g.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(g).connect(ac.destination);o.start();o.stop(t+d);
}
function play(){
 if(!scene||mode==='loading')return;
 if(window.AudioContext){ac??=new AudioContext();ac.resume()}
 document.activeElement?.blur()
 if(mode!=='pause')reset();
 document.body.classList.remove('shelter');$('return').hidden=$('effects').hidden=true;mode='play';screenId='game';$('panel').hidden=true;$('touch').hidden=false;$('pause').hidden=false;$('pause').textContent='Ⅱ';acc=0;
}
function pause(){
 if(mode==='pause')return play();
 if(mode!=='play')return;
 mode='pause';$('pause').textContent='▶';panel();
}
function press(id,k){
 if(mode!=='play'||powers.rescue)return;
 inputs.set(id,k);
 if(k==='jump')queue=8;
 if(k==='dash'&&!cool){face=Number(down('right'))-Number(down('left'))||face;dash=9;cool=58;vy=Math.min(0,vy);beep(240)}
}
const keys={KeyA:'left',KeyD:'right',ArrowLeft:'left',ArrowRight:'right',Space:'jump',ArrowUp:'jump',KeyW:'jump',ShiftLeft:'dash',ShiftRight:'dash',KeyX:'dash'};
window.addEventListener('keydown',e=>{
 if(e.code==='Space'&&e.target.tagName==='BUTTON'&&mode!=='play')return;
 if(e.code==='Escape'&&!e.repeat){menuBack();return}
 if(screenId==='levels'&&['ArrowLeft','ArrowRight'].includes(e.code)){
  e.preventDefault();if(!e.repeat)moveCard(e.code==='ArrowLeft'?-1:1);return;
 }
 if(!keys[e.code])return;
 e.preventDefault();if(e.repeat)return;
 if(e.code==='Space'&&!$('panel').hidden)$('go')?.click();else press(e.code,keys[e.code]);
});
window.onkeyup=e=>inputs.delete(e.code);
for(const b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);b.classList.add('held');press(e.pointerId,b.dataset.key)};
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{inputs.delete(e.pointerId);b.classList.remove('held')};
}
window.onblur=()=>{inputs.clear();if(mode==='play')pause()};
function preload(){
 Rio.preload(this.load);
 this.load.on('progress',p=>$('msg').textContent='Entrando al bosque · '+Math.floor(100*p)+'%');
 this.load.on('loaderror',()=>this.failed=true);
 for(const [k,[file]] of Object.entries(sheets))this.load.image(k,(['rest','partner','motion','transition','greet','ataques','pasos','jardin'].includes(k)?'':'../')+file+'.png');
 for(const [k,file] of Object.entries({dress:'reposo',stride:'carrera',ouch:'golpe',cuddle:'rescate'}))this.load.image(k,'../bosque-'+file+'.webp');
 this.load.image('day','../pradera.png');this.load.image('night','../pradera-luna.png');
}
function create(){
 if(this.failed){$('msg').textContent='Faltan imágenes. Recarga la página.';return}
 scene=this;
 const poses={dress:[[49,650,492,575],[702,650,419,575]],stride:[[29,684,571,492],[656,684,540,501]],cuddle:[[49,650,492,575],[702,650,419,575]],ouch:[[972,81,615,762]]};
 for(const [k,frames] of Object.entries(poses))frames.forEach((rect,i)=>this.textures.get(k).add(i,0,...rect));

 for(const [k,[,frames]] of Object.entries(sheets))frames.forEach((box,i)=>this.textures.get(k).add(i,0,...box));
 sky=this.add.image(0,-28,'day').setOrigin(0).setDisplaySize(1060,596);
 shade=this.add.image(0,-28,'night').setOrigin(0).setDisplaySize(1060,596).setAlpha(0);
 const halo=this.textures.createCanvas('halo',96,96),c=halo.context,g=c.createRadialGradient(48,48,0,48,48,48);
 g.addColorStop(0,'#fff7acaf');g.addColorStop(1,'#ffac4200');c.fillStyle=g;c.fillRect(0,0,96,96);halo.refresh();
 createTwilight();
 if(!reduced)breeze=this.add.graphics();
 world=this.add.container(0,0).setScale(2);
 const heart=this.textures.createCanvas('heart',15,14),pen=heart.context;
 ['..####...####..','.######.######.','###############','###############','###############','.#############.','..###########..','...#########...','....#######....','.....#####.....','......###......','.......#.......'].forEach((row,j)=>[...row].forEach((v,i)=>{
 if(v==='#'){pen.fillStyle=j<2||i===row.indexOf('#')||i===row.lastIndexOf('#')?'#802047':j<5?'#ff89af':'#f02f68';pen.fillRect(i,j,1,1)}
 }));pen.fillStyle='white';pen.fillRect(3,2,3,2);heart.refresh();
 Rio.build();createPradera();createPowers();createBonuses();
 createFoes();Rio.bind();
 glow=img(0,0,'halo').setDisplaySize(90,90);
 shadow=this.add.ellipse(0,0,23,4,0x391633,.35);world.add(shadow);
 player=img(0,0,'rest',0).setOrigin(.5,1);leo=img((goal+25),205,'partner',0).setOrigin(.5,1);createExtras();makeRibbon();createMagic();
 for(let j=0;j<40;j++){const s=this.add.rectangle(0,0,5,3,0xffadc6);world.add(s);pool.push(s.setVisible(false))}
 if(!reduced)for(let j=0;j<24;j++)motes.push(this.add.rectangle(0,0,3+j%5,2+j%4,0xffaace));
 this.game.canvas.parentElement.prepend(this.game.canvas);
 initMenu();reset();mode='start';panel();
}
function img(a,b,key,i){const s=scene.add.image(a,b,key,i);world.add(s);return s}
let respawning=false;
function spawn(afterHit=false){
 respawning=afterHit;lastSafe={a:stops[checkpoint],p:null};powers.spent=false;
 runTicks=settle=restTicks=stridePhase=0;resetSurfaces();if(river)Rio.reset(false);else resetFoes(false);x=stops[checkpoint];y=river?205:levelAt(x);vx=vy=dash=cool=queue=land=0;ground=true;grace=6;face=1;inv=65;cam=clamp(x-133,0,cameraEnd)
}
function reset(){
 clock=score=checkpoint=finish=acc=0;life=3;spawn();
 if(river)Rio.reset(true);else resetFoes(true);resetPowers();
 for(const h of [...hearts,...bonuses]){h.s.visible=h.light.visible=true}
 pool.forEach(s=>s.visible=false);hud()
}
const maxLife=5,bonuses=[];
function createBonuses(){
 for(const a of [580,4525,10630,13670,15885,18145]){
  const b=levelAt(a)-22;
  bonuses.push({a,b,light:img(a,b,'halo').setDisplaySize(52,52),s:img(a,b,'bonus')});
 }
}
function takeBonus(){
 if(life>=maxLife)return;
 for(const item of bonuses)if(item.s.visible&&Math.abs(x-item.a)<18&&Math.abs(y-15-item.b)<21){
  item.s.visible=item.light.visible=false;
  life++;hud();burst(item.a,item.b,0xffe45c,16);beep(935,.24);
  if(!reduced)$('life').animate?.([{transform:'scale(1.15)',color:'#ffdf55'},{transform:'scale(1)'}],350);
  break;
 }
}
function hud(){$('life').textContent='♥'.repeat(life)+'♡'.repeat(maxLife-life);$('count').textContent='♡ '+score+' / 9'}
function burst(a,b,color,n=8){
 if(reduced)return;
 for(const s of pool){if(!s.visible){s.setPosition(a,b).setVisible(true).setFillStyle(color);s.dx=Math.random()*4-2;s.dy=-Math.random()*3;s.ttl=24;if(!--n)break}}
}
function tick(){
 clock++;
 for(const s of pool)if(s.visible){s.x+=s.dx;s.y+=s.dy;s.dy+=.14;s.alpha=--s.ttl/24;if(!s.ttl)s.visible=false}
 if(mode==='hurt'){if(!--finish){if(!life){mode='lost';panel()}else{spawn(true);mode='play'}}return}
 if(mode==='hug'){if(!--finish){mode='win';panel()}return}
 if(powers.rescue){carry();return}
 if(powers.wings>0&&--powers.wings%60===0)powerHud();
 if(river){Rio.surfaces();Rio.advance()}else{springs();advanceFoes()}
 const dir=+down('right')-+down('left');
 if(inv)inv--;if(cool)cool--;if(land)land--;
 if(ground)grace=6;else if(grace)grace--;
 if(dir&&!dash)face=dir;
 if(queue&&grace){vy=foot?.k===0?-9.7:foot?.art&&!foot.stone?-9.45:-8;
 if(foot?.art&&!foot.stone){foot.v=-2;burst(x,y,0xff8cbd,8)}
 foot=null;grace=queue=0;ground=false;beep(380);burst(x,y,0xffcbe2,4)}
 else if(queue&&!ground&&powers.wings&&!powers.spent){
  vy=-7.8;dash=queue=grace=0;powers.spent=true;jumpStart=clock;burst(x,y,0xffa2ce,10);beep(620);
 }
 if(queue)queue--;
 const prev=y,from=x;
 if(dash){vx=face*5.7;vy=Math.min(0,vy+.39);dash--;burst(x,y-8,trails[trail]||0xffbed6,1)}
 else{
 const cruise=dir*2.65;
 if(ground){
  const downhill=grade*dir;
  if(!dir&&Math.abs(vx)>2.5)burst(x,y-1,0xc58466,3);
  vx+=(cruise-vx)*(dir&&dir*vx>2.6 ? .025:.43);
  if(downhill>0)vx+=grade*.19;
  vx=clamp(vx,-4.4,4.4);
 }else{
  vx+=(cruise+wind-vx)*(dir*vx>2.65 ? (cool>24 ? .12:.014):.24);
 }
 vy=Math.min(10,vy+(vy<0&&!down('jump') ? .76 :.39));
 }
 x=clamp(x+vx,9,(river?Rio.locked:guardian.hp||guardian.state==="fade")?arena.right:endX-9);y+=vy;
 if(trail&&!reduced&&clock%5===0&&Math.abs(vx)>1.5)burst(x-face*11,y-6,trails[trail],1);
 const on=river?Rio.landOn(prev,ground):landOnSurface(prev,ground,from);
 if(on&&!reduced&&Math.abs(vx)>3.1&&clock%4===0)burst(x-9*face,y-2,0xff96bf,2);
 ground=on;
 restTicks=ground&&Math.abs(vx)<=.4?restTicks+1:0;
 if(!ground||dash||land){runTicks=dir?15:0;settle=0}
 else if(dir){runTicks++;settle=0}
 else{settle=runTicks?16:Math.max(0,settle-1);runTicks=0}
 if(ground)stridePhase+=Math.abs(vx);
 if(on&&checkpoint+1<stops.length&&x>=stops[checkpoint+1]){
  checkpoint++;burst(stops[checkpoint]+9,y-32,0xffec91,16);beep(690)
 }
 // Follow high canopy jumps without shifting the HUD or the distant skyline.
 const desiredRise=clamp(86-y,0,112);
 rise=Math.max(50-y,rise+(desiredRise-rise)*(desiredRise>rise ? .24:.11));
 cam+=(clamp(x-210+vx*17,0,cameraEnd)-cam)*.09;
 for(const h of hearts)if(h.s.visible&&Math.hypot(x-h.a,y-15-h.b)<20){
 h.s.visible=h.light.visible=false;score++;recordHearts();hud();burst(h.a,h.b,0xffdd64,13);beep(680+score*36)
 }
 takeBonus();rememberSafe();takePowers();
 if(!ground&&y>247&&powers.fairy)return beginRescue();
 if(y>281)return damage();
 if(river?Rio.contact(prev):fight(prev))return;
 if(on&&x>=goal){rise=0;mode='hug';finish=132;x=goal-1;face=1;vx=0;burst((goal+12),168,0xff7399,25);beep(810,.35)}
}
function damage(){life--;hud();mode='hurt';finish=42;inputs.clear();beep(98,.3);burst(x,y-14,0xff5786,16)}
let runTicks=0, settle=0, restTicks=0, stridePhase=0, butterfly, kiss;
function createExtras(){
 kiss=img((goal+12),160,'heart').setVisible(false);
 const wings=scene.textures.createCanvas('petalWings',11,8);
 ['pp.......pp','prp.....prp','pwrp...prwp','.prrp.prrp.','..pppkppp..','.prrpkprrp.','.prp.k.prp.','..p.....p..'].forEach((row,j)=>[...row].forEach((v,i)=>{
  if(v==='.')return;
  wings.context.fillStyle={p:'#78265b',r:'#ff66ac',w:'#fff1bd',k:'#3d2241'}[v];
  wings.context.fillRect(i,j,1,1);
 }));
 wings.refresh();butterfly=img(0,0,'petalWings').setVisible(false);
}

// All poses use the paws as their vertical anchor. Travel is measured in world pixels.
// Each entry marks the first simulation tick of a hand-drawn pose.
const repose=[
 [0,0],[96,2],[99,3],[104,2],[107,0],
 [160,1],[197,4],[207,5],[217,6],[227,7],[235,4],[243,1],
 [277,4],[287,5],[297,6],[307,7],[315,4],[323,1],[364,0],
 [418,2],[430,8],[455,3],[468,2],[485,9],[512,10],[534,11],
 [776,12],[796,13],[818,14],[845,4],[878,15],[895,0]
];
const stand=[[0,0],[3,1],[6,2],[9,3],[11,4],[13,5]];
const sit=[[0,6],[4,7],[8,1],[12,0]];
const recover=[[0,8],[5,9],[10,10],[16,11],[21,12],[28,13],[33,14],[38,15]];
const greeting=[[0,0],[10,1],[19,2],[32,3],[45,4],[53,5],[61,6],[68,7],[75,6],[82,7],[89,6],[96,5],[104,8],
 [117,9],[126,10],[136,11],[144,12],[155,11],[163,10],[171,9],[179,13],[188,14],[197,15],[208,14],[216,0]];
const leoRest=[[0,0],[72,1],[79,3],[134,4],[142,5],[149,6],[167,5],[174,4],[182,7],[229,2],[237,0]];
const leap=[[0,8],[6,9],[14,10],[23,11],[31,0]];
const welcome=[[0,0],[9,8],[17,9],[26,10],[35,11],[43,0],[54,12],[64,13],[77,14],[90,15]];
function frameAt(sequence,t){
 for(let i=sequence.length-1;i>=0;i--)if(t>=sequence[i][0])return sequence[i][1];
 return 0;
}
function arc(t,length){return Math.sin(Math.PI*clamp(t/length,0,1))}
function drawCerezo(f){
 const close=mode==='hug'||mode==='win',hurt=mode==='hurt'||mode==='lost';
 const idle=reduced?0:restTicks%912,breath=reduced?0:Math.sin(f/18)*.55;
 const pace=Math.floor(stridePhase/3)%8;
 let texture='rest',lily=frameAt(repose,idle),partner=frameAt(leoRest,reduced?0:f%512);
 let leoSheet='partner',lift=0,hop=0,px=x-3*face,lx=(goal+25);
 kiss.visible=butterfly.visible=false;
 if(close){
  const age=reduced?132:132-finish;
  partner=frameAt(welcome,age);
  lily=frameAt([[0,0],[9,4],[17,5],[26,6],[35,7],[43,0],[57,1],[90,3]],age);
  lift=hop=9*arc(age-16,21);
  const approach=.5-.5*Math.cos(Math.PI*clamp((age-43)/46,0,1));
  px=goal-7+4.5*approach;lx=goal+32-4.5*approach;
  kiss.setVisible(age>=78).setAlpha(clamp((age-78)/12,0,1)).setPosition((goal+12),159-2*breath).setScale(1.2+.15*breath);
 }else{
  if(!reduced&&x<=(goal-134)&&f%512>=284){
   leoSheet='greet';partner=frameAt(greeting,f%512-284);
  }else if(x>(goal-134)&&!reduced&&f%121<44){
   partner=frameAt(leap,f%121);hop=6*arc(f%121-6,18);
  }
  if(!reduced&&hurt){
   texture='transition';lily=frameAt(recover,42-finish);lift=10*arc(42-finish,17);
  }else if(!reduced&&(settle||(runTicks>0&&runTicks<15))&&!dash&&ground&&!land){
   texture='transition';lily=settle?frameAt(sit,16-settle):frameAt(stand,runTicks);
  }else if(hurt||dash||!ground||land||Math.abs(vx)>.4){
   texture='motion';
   if(hurt){lily=15;lift=12*arc(finish,42)}
   else if(dash)lily=14;
   else if(!ground)lily=vy< -4?8:vy< -1?9:vy<1.5?10:11;
   else if(land>2)lily=12;
   else if(Math.abs(vx)<.85)lily=13;
   else{lily=pace;lift=[2,0,0,1,0,0,1,2][pace]}
  }else if(idle>=850&&idle<878){
   texture='transition';lily=idle<861?13:idle<873?14:15;
  }else if(idle>=142&&idle<372){
   const t=idle-142;
   const strength=Math.min(1,t/32,(230-t)/40);
   const reach=arc(idle-207,21)+arc(idle-287,21);
   lift=reach*9;px+=face*reach*4;
   butterfly.setVisible(true).setAlpha(strength).setPosition(x+face*(18+8*Math.cos(t/17)+22*(1-strength)),y-38-6*Math.sin(t/11)-20*(1-strength)).setScale(.64+.32*Math.sin(t/2),1);
  }
 }
 const h=texture==='transition'?[34,32,31,29,28,28,29,29,31,30,31,23,23,29,32,34][lily]:
  texture==='rest'?[34,34,30,32,28,30,30,29,34,26,23,24,25,27,29,34][lily]:
  [28,28,27,27,27,28,28,28,32,27,24,28,26,29,26,31][lily];
 player.setTexture(texture,lily).setFlipX(face<0);
 player.setDisplaySize(h*player.frame.width/player.frame.height,h+(texture==='rest'?breath:0));
 player.setPosition(px,y-lift);player.rotation=ground&&!hurt&&!close?Math.atan(grade)*.83:0;
 if(!reduced&&ground&&Math.abs(vx)>3.1)player.rotation+=.025*Math.sin(f*.85);

 player.alpha=inv>0&&inv<60&&respawning&&clock%8<4 ? .58 :1;
 leo.setTexture(leoSheet,partner).setPosition(lx,205-hop);
 const lh=leoSheet==='greet'?[35,36,34,36,35,35,36,36,34,29,32,33,34,33,36,35][partner]:
  [35,35,33,35,35,35,35,35,28,35,33,30,35,35,34,33][partner];
 leo.setDisplaySize(lh*leo.frame.width/leo.frame.height,lh-breath);
 costume(texture,lily,close,hurt,h);
}
// Screen-space effects behind all walkable surfaces. No per-frame texture creation.
let breeze;
let particleBudget=1,averageMs=16,twilight;
function createTwilight(){
 const tex=scene.textures.createCanvas('twilight',2,270);
 const c=tex.context,skyGradient=c.createLinearGradient(0,0,0,270);
 for(const [y,color] of [[0,'#973973'],[.26,'#ff6783'],[.48,'#ffac55'],[.62,'#ffbf5990'],[1,'#da574200']])skyGradient.addColorStop(y,color);
 c.fillStyle=skyGradient;c.fillRect(0,0,2,270);tex.refresh();
 twilight=scene.add.image(0,0,'twilight').setOrigin(0).setDisplaySize(960,540).setAlpha(0);
}
function gardenWind(g,t,moon,wrap){
 const sunset=twilight.alpha,day=1-moon;
 // Local breeze rolls in from the left, then breaks into individual petals.
 for(let j=0;j<Math.floor(28*particleBudget);j++){
  const u=((t*1.28+1600-j*23)%1600)-90;
  if(u<0||u>970)continue;
  const a=t/27+j*.54,v=145+46*Math.sin(u/121+t/81)+23*Math.sin(a);
  const w=Math.round(2+7*Math.abs(Math.cos(a)));
  const color=moon>.5?0xffc7ff:sunset>.28?0xffcf4f:0xff94bc;
  g.fillStyle(color,.82).fillRect(u,v,w,4).fillRect(u+Math.sin(a)*3,v-3,w*.67,4);
  g.fillStyle(0xfff7eb,.93).fillRect(u+1,v-2,2,2);
 }
 for(let j=0;j<Math.ceil(5*particleBudget);j++){
  const phase=t/51+j*47;
  const u=wrap(191*j-cam*.64+42*Math.sin(phase)),v=324+43*Math.cos(phase*1.3)-j*10;
  const flap=2+6*Math.abs(Math.sin(t/4+j));
  for(const sign of [-1,1]){
   const w=flap*sign;
   g.fillStyle(0x401b58,.88).fillTriangle(u,v,u+w,v-9,u+w,v+3);
   g.fillStyle(moon>.5?0x8cffff:j%2?0x5bceff:0xffde91).fillTriangle(u,v,u+w*.84,v-6,u+w*.84,v+2);
   g.fillStyle(0xfffcff).fillRect(u+w*.68,v-4,2,2);
  }
  g.fillStyle(0x492648).fillRect(u-1,v-3,2,7);
 }
 for(let i=0;i<16*particleBudget;i++){
  const u=wrap(i*129+t*.41-cam*.3),v=340+68*Math.sin(i+t/151)-i*6;
  g.fillStyle(0xfffbd6,.8*day).fillRect(u,v,5,2).fillRect(u+2,v-2,1,6);
  g.fillStyle(0xfffbd6,.5*day).fillRect(u+1,v+4,1,4);
 }
 if(moon>.05){
  const r=(t%540)/72;
  if(r<1){
   const u=875-410*r,v=33+133*r;
   g.lineStyle(2,0xffd79c,moon*Math.sin(r*Math.PI)).lineBetween(u,v,u+88,v-29);
   g.fillStyle(0xfff6bf,moon).fillRect(u,v,5,5);
  }
  for(let j=0;j<3;j++)g.fillStyle(0x9be5ff,.05*moon).fillTriangle(817+sky.x,55,480+j*64,382,535+j*64,382);
 }
}
function drawSky(t){
 twilight.alpha=river?0:clamp((x-14800)/1600,0,1)*(1-shade.alpha)*.53;
 if(!breeze)return;
 const g=breeze.clear(),moon=shade.alpha,day=1-moon;
 const wrap=u=>((u%1040)+1040)%1040-40;
 gardenWind(g,t,moon,wrap);
 if(day>.01){
  for(let i=0;i<5;i++){
   const a=945-i*50+sky.x+16*Math.sin(t/190+i),w=12+i*8;
   g.fillStyle(0xfff7bf,day*(.045+.022*Math.cos(t/80+i)));
   g.fillTriangle(a,-2,a+w,-2,a-455,338);
  }
  for(let i=0;i<32*particleBudget;i++){
   const u=wrap(i*107+t*.36-cam*.28),v=310+(i*37)%129;
   g.fillStyle(0xfff7a4,day*(.24+.19*Math.sin(t/28+i)));
   for(let j=0;j<5;j++)g.fillRect(Math.floor(u+j*4),Math.round(v+2*Math.sin(j*.7+t/18+i)),3,2);
  }
 }
 for(let i=0;i<45*particleBudget;i++){
  const u=Math.round(wrap(137*i-cam*.13+t*.29+18*Math.sin(t/55+i)));
  const v=Math.round((i*79+t*.32)%530+9*Math.sin(i+t/33));
  const pulse=.5+.5*Math.sin(i+t/25);
  if(day>.01){
   const w=2+Math.round(4*pulse);
   g.fillStyle(0xfc7fae,.8*day).fillRect(u,v,w,3);
   g.fillStyle(0xffdfed,day).fillRect(u+1,v-2,w,2);
  }
  if(moon>.01){
   const sx=Math.round(50+((i*73)%968)+sky.x),sy=20+i*43%230;
   g.fillStyle(0xfff6dd,moon*pulse).fillRect(sx,sy,2,2);
   if(pulse>.85)g.fillStyle(0xcdfbff,moon*(pulse-.85)*5).fillRect(sx-3,sy,8,2).fillRect(sx,sy-3,2,8);
   const h=Math.round(278+i*37%178+19*Math.cos(i+t/45));
   g.fillStyle(0xd1ff72,.14*moon*pulse).fillRect(u-4,h-4,11,11);
   g.fillStyle(0xfffa97,moon*pulse).fillRect(u,h,3,3);
  }
 }
}
function update(now,dt){
 if(!player)return;
 if(['home','levels','collection','book','trails'].includes(screenId))return;
 if(mode==='pause'&&night===Boolean(Math.round(shade.alpha))&&Math.abs(shade.alpha-Number(night))<.01)return;
 const playing=mode==='play'||mode==='hurt'||mode==='hug';
 if(playing){
 averageMs+=(Math.min(80,dt)-averageMs)*.04;
 if(averageMs>25)particleBudget=.55;else if(averageMs<19)particleBudget=1;
 acc+=Math.min(100,dt);
 while(acc>=1000/60){acc-=1000/60;tick();if(mode==='win'||mode==='lost')break}
 }
 const f=mode==='start'?now*.06:clock;
 if(river)Rio.draw(f);else{drawPradera(f);drawFoes()}drawCerezo(f);drawPowers(f);
 shadow.setPosition(x,y).setVisible(ground);glow.setPosition(x,y-14).setAlpha(shade.alpha*.55);
 world.y=Math.round(rise*2);world.x=-Math.round(cam*2);sky.x=shade.x=-cam*100/cameraEnd;
 shade.alpha+=((+night)-shade.alpha)*Math.min(1,dt/270);
 for(const h of hearts){h.s.y=h.light.y=h.b+(reduced?0:3*Math.sin(f/16+h.a));h.light.alpha=.42+.16*Math.cos(f/13+h.a)}
 for(const item of bonuses)if(item.s.visible){
  item.s.y=item.light.y=item.b+(reduced?0:3*Math.sin(f/15+item.a));
  item.light.alpha=life===maxLife ? .22:.74+.22*Math.sin(f/12);
 }
 drawSky(f);
 motes.forEach((m,i)=>{
 m.visible=i<motes.length*particleBudget;if(!m.visible)return;
 const near=i%3===0;
 m.x=((i*97+f*(near ? .52 :.23)-cam*(near?2.28:.48))%1030+1030)%1030-30;
 m.y=(i*83+f*(near ? .52 :.22)+15*Math.sin(i+f/45))%580;
 m.rotation=i+f/33;m.alpha=.55+.25*Math.sin(i+f/22);
 m.fillColor=night?0xffef88:0xffacd7;
 });
 $('fill').style.width=Math.min(100,100*x/goal)+'%';$('boost').style.opacity=cool ? .4 :1;
}
new Phaser.Game({type:Phaser.AUTO,parent:'stage',width:960,height:540,backgroundColor:'#291833',pixelArt:true,roundPixels:true,audio:{noAudio:true},input:{touch:false,keyboard:false},scene:{preload,create,update}});
