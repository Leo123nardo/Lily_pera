'use strict';
// Frames in the two atlases are grouped by species, then by pose.
const foeSheets={
 ataques:['ataques',[[74,64,217,212],[365,63,224,211],[667,76,215,202],[966,152,242,126],[69,383,232,191],[365,382,235,192],[674,385,207,191],[965,400,239,172],[73,680,203,180],[354,712,230,146],[638,649,240,184],[948,740,268,119],[42,952,263,239],[333,960,271,232],[634,935,276,222],[926,1009,304,184]]],
 pasos:['pasos',[[64,40,199,224],[368,70,227,194],[676,95,227,167],[981,74,218,187],[51,360,253,205],[362,360,239,205],[664,362,250,199],[976,360,242,205],[62,674,210,181],[361,698,233,157],[673,646,217,201],[979,690,224,163],[31,936,271,248],[338,938,274,248],[640,935,275,249],[951,939,286,241]]]
};
const arena={left:18180,right:18498,nest:18385};
const species=[
 {base:8,w:28,h:22,color:0xff79c9,range:128,frames:{idle:12,walk:10,wind:8,attack:12,stun:10,return:8,fade:12}},
 {base:4,w:30,h:24,color:0xdc9aff,range:143,frames:{idle:12,alert:6,wind:10,attack:16,stun:12,fade:12}},
 {base:0,w:29,h:24,color:0xffcf50,range:155,frames:{idle:12,alert:6,wind:8,attack:12,stun:10,fade:12}},
 {base:12,w:60,h:51,color:0xe396ff,range:220,frames:{idle:16,alert:8,wind:12,attack:16,stun:16,hit:12,fade:24}}
];
let guardian,marks;
function createFoes(){
 for(const [type,home,phase] of [...foes,[3,arena.nest,0]]){
  const kind=species[type];
  const halo=img(home,0,'halo').setTint(kind.color).setDisplaySize(kind.w*2.5,kind.w*2.5);
  const s=img(home,0,'ataques',kind.base).setOrigin(.5,1);
  const e={type,home,phase,kind,s,halo};
  if(type===2){
   e.altitude=levelAt(home)-61;
   for(let a=home-43;a<=home+43;a++)
    e.altitude=Math.min(e.altitude,surfaceY(a,belowAt(a,0))-35);
  }else if(type!==3){
   e.left=safeTarget(home,home-26);
   e.right=safeTarget(home,home+26);
  }
  enemies.push(e);
  if(type===3)guardian=e;
 }
 marks=scene.add.graphics();world.add(marks);
}
function enter(e,state,duration){
 e.recoil=null;e.state=state;e.age=0;e.duration=duration;e.from=e.a;e.startY=e.bottom;
}
function park(e){
 e.a=e.home;e.bottom=e.altitude??levelAt(e.a);
 e.dir=-1;e.wave=0;e.speed=0;e.active=false;e.support=undefined;
 e.s.visible=e.halo.visible=false;
 enter(e,'idle',e.type===0?42:60);
}
function resetFoes(full){
 for(const e of enemies){
  if(full)e.hp=e===guardian?3:1;
  park(e);
 }
}
function safeTarget(from,to){
 const d=Math.sign(to-from);
 for(let j=from;Math.abs(j-to)>1;j+=d)if(floorMap[Math.round(j+d*8)]>300)return j;
 return to;
}
function attackTarget(e){
 const dir=x<e.a?-1:1,limit=e===guardian?260:e.type===2?165:110;
 const target=e.a+dir*clamp(Math.abs(x-e.a),25,limit);
 if(e===guardian)return clamp(target,arena.left+28,arena.right-30);
 if(e.type===0)return safeTarget(e.a,target);
 if(e.type===2){
  // Aim at the first solid surface along the dive, never at an empty board.
  for(let a=target;dir*(a-e.a)>0;a-=dir){
   if(belowAt(a,0)!==undefined)return a;
  }
 }
 return target;
}
function recoverBee(e){
 e.support=undefined;
 e.flightY=e.altitude;
 for(let a=Math.min(e.home,e.a);a<=Math.max(e.home,e.a);a++)
  e.flightY=Math.min(e.flightY,surfaceY(a,belowAt(a,0))-30);
 enter(e,'return',Math.max(38,Math.ceil(Math.abs(e.home-e.a)/1.8)));
}
function dive(e,p){
 // Sweep across the dive so a fast bee can't tunnel through a narrow plank.
 const u=p*p,a=e.from+(e.to-e.from)*u;
 const h=e.startY+(e.aim-e.startY)*u;
 const steps=Math.max(1,Math.ceil(Math.abs(a-e.a)));
 const from=e.a,feet=e.bottom;
 for(let i=1;i<=steps;i++){
  const pos=from+(a-from)*i/steps,next=feet+(h-feet)*i/steps;
  const support=belowAt(pos,0),top=surfaceY(pos,support);
  if(top<e.bottom-2){recoverBee(e);return}
  e.a=pos;
  if(next>=top){
   e.bottom=top;e.support=support;
   if(support&&!support.stone)support.v+=.65;
   impact(e);return;
  }
  e.bottom=next;
 }
 if(p>=1)recoverBee(e);
}
function launch(e){
 const k=e.type;
 e.dir=x<e.a?-1:1;
 e.to=attackTarget(e);
 if(k===1)e.speed=2.4;
 if(k===2){
  const h=surfaceY(e.to,belowAt(e.to,e.bottom));
  e.aim=Number.isFinite(h)?h+2:levelAt(e.to)+10;
 }
 enter(e,'attack',[38,48,26,34+4*e.hp][k]);
}
function impact(e){
 const k=e.type;
 if(k===0||(k===3&&e.hp<3))e.wave=1;
 enter(e,'stun',[56,76,90,78][k]);
 burst(e.a,e.bottom-3,e.kind.color,k===3?18:6);
 if(k===3)beep(130,.19);
}
function enemyStep(e){
 const k=e.type,boss=k===3,bee=k===2;
 const t=++e.age,p=Math.min(1,t/e.duration),f=clock+e.phase;
 if(e.wave&&++e.wave>(boss?36:23))e.wave=0;
 switch(e.state){
 case 'idle':{
  if(!boss){
   const a=e.home+(bee?19:k?26:8)*Math.sin(f/(bee?26:43));
   const delta=clamp((bee?a:clamp(a,e.left,e.right))-e.a,-1,1);
   if(delta)e.dir=Math.sign(delta);
   e.a+=delta;
   e.bottom=bee?e.bottom+clamp(e.altitude-7*Math.sin(f/13)-e.bottom,-1,1):levelAt(e.a);
  }
  if(Math.abs(x-e.a)<e.kind.range&&(!boss||x>=arena.left)&&
     (bee||boss||Math.abs(y-e.bottom)<68)){
   e.dir=x<e.a?-1:1;
   if(k===0)enter(e,'wind',30);
   else enter(e,'alert',boss?24:14);
  }else if(!k&&p>=1)enter(e,'walk',24);
  break;
 }
 case 'walk':
  e.bottom=levelAt(e.a)-8*Math.sin(Math.PI*p);
  if(p>=1)enter(e,'idle',42);
  break;
 case 'alert':
  e.dir=x<e.a?-1:1;
  if(p>=1)e.windDir=e.dir;
  if(p>=1)enter(e,'wind',boss?24+e.hp*3:bee?22:26);
  break;
 case 'wind':
  e.dir=x<e.a?-1:1;
  if(bee){e.a=e.from-e.windDir*9*p;e.bottom=e.startY-10*p}
  if(p>=1)launch(e);
  break;
 case 'attack':
  if(bee){dive(e,p);if(e.state==='attack'&&t%4===0)burst(e.a-e.dir*8,e.bottom-10,e.kind.color,2);break}
  if(k===1){
   e.speed=clamp(e.speed+.08+slopeAt(e.a)*e.dir*.62,1.35,4.65);
   if(floorMap[Math.round(e.a+e.dir*14)]>300||Math.abs(e.a-e.home)>168){impact(e);break}
   e.a+=e.speed*e.dir;e.bottom=levelAt(e.a);
   if(!reduced&&t%6===0)burst(e.a-9*e.dir,e.bottom,0xe9ad76,2);
  }else{
   const u=p;
   e.a=e.from+(e.to-e.from)*u;
   e.bottom=e.startY+(levelAt(e.to)-e.startY)*u-(boss?82:49)*Math.sin(Math.PI*p);
   if(!reduced&&t%4===0)burst(e.a-e.dir*8,e.bottom-10,e.kind.color,2);
  }
  if(p>=1)impact(e);
  break;
 case 'stun':
  if(bee){
   const h=surfaceY(e.a,e.support);
   if(!Number.isFinite(h)||p>=1){recoverBee(e);break}
   e.bottom=h;break;
  }
  if(e.recoil!=null){
   const u=Math.min(1,t/15);
   e.a=e.from+(e.recoil-e.from)*u;
   e.bottom=e.startY+(levelAt(e.a)-e.startY)*u*u-6*Math.sin(Math.PI*u);
   if(u<1)break;
   e.recoil=null;
  }
 case 'hit':
  if(p>=1)enter(e,'return',boss?28:Math.max(30,Math.ceil(Math.abs(e.home-e.a)/1.8)));
  break;
 case 'return':
  e.dir=e.home<e.a?-1:1;
  {
   const travel=bee?Math.max(0,(p-.4)/.6):p;
   e.a=e.from+(e.home-e.from)*(.5-.5*Math.cos(travel*Math.PI));
   e.bottom=bee?e.startY+(e.flightY-e.startY)*Math.sin(Math.min(1,p/.4)*Math.PI/2):levelAt(e.a);
  }
  if(p>=1)enter(e,'idle',42);
  break;
 case 'fade':
  if(p>=1)park(e);
 }
}
function advanceFoes(){
 for(const e of enemies){
  if(!e.hp&&e.state!=='fade')continue;
  if(Math.abs(x-e.home)>650){if(e.active)park(e);continue}
  e.active=true;e.oldTop=e.bottom-foeHeight(e);enemyStep(e);
 }
}
function foeHeight(e){
 const h=e.kind.h;
 if(e.state==='stun'||e.state==='hit')return h*[.56,.78,.58,.63][e.type];
 if(e.state==='wind')return h*[.72,.88,1,.8][e.type];
 return h;
}
function waveX(e,dir){
 const u=e.a+dir*(9+e.wave*(e===guardian?2.5:1.9));
 return safeTarget(e.a,u)===u?u:null;
}
function fight(prev){
 if(inv)return false;
 for(const e of enemies){
  if(!e.hp||!e.active||e.state==='hit'||(e===guardian&&e.state==='return'))continue;
  const boss=e===guardian;
  if(e.wave)for(const dir of [-1,1]){
   const u=waveX(e,dir);
   if(u!==null&&Math.abs(x-u)<9&&y>=levelAt(u)-8&&y<=levelAt(u)+20){enemyHit(e);return true}
  }
  const top=e.bottom-foeHeight(e);
  if(Math.abs(x-e.a)>(boss?25:15)||y<top||y-24>e.bottom-3)continue;
  const exposed=e.state==='stun';
  if((exposed||e.type===0)&&vy>0&&prev<=e.oldTop+6){
   e.hp--;e.wave=0;
   enter(e,e.hp?'hit':'fade',boss?48:24);
   y=top;vy=-7;ground=false;foot=null;grace=dash=0;
   burst(e.a,top,e.kind.color,boss?24:12);beep(e.hp?330:580);
   return false;
  }
  if(!exposed){enemyHit(e);return true}
 }
 return false;
}

// Quantize each clip independently from the 60 Hz physics clock.
function drawEnemy(e){
 const {kind,s,halo,a,bottom,state,dir,type:k,age}=e;
 const boss=k===3,bee=k===2,roll=k===1&&state==='attack',warn=state==='wind'||state==='alert';
 const count=kind.frames[state]||12;
 const frame=state==='idle'?Math.floor((clock+e.phase)/(bee?2:5))%count:
  Math.min(count-1,Math.floor(age*count/e.duration));
 const p=frame/(count-1),cycle=Math.sin(p*2*Math.PI),arc=Math.sin(p*Math.PI);
 let w=kind.w,h=kind.h,key='ataques',pose=0,r=0,alpha=1,up=0;
 if(state==='idle'||state==='walk'||state==='return'){
  if(k||state!=='idle'){
   key='pasos';pose=frame%4;
   if(bee)h=[28,24,20,24][pose];
   else if(!k)h=[22,18,25,20][pose];
   else up=Math.abs(cycle)*(boss?2:1);
  }
  if(!reduced){h+=cycle*1.2;w-=cycle*.9}
 }else if(warn){
  pose=state==='wind'?1:0;
  if(bee){key='pasos';pose=age%4;h=[29,24,20,24][pose]}
  else{w*=1+.14*p;h*=1-(k===0 ? .38:.2)*p}
  if(!reduced)r=.06*Math.sin(frame*3);
 }else if(state==='attack'){
  pose=2;
  if(roll){w=h=26;r=dir*frame*Math.PI/4}
  else if(bee){r=-dir*(.34-.58*p);h+=cycle*2}
  else{w*=1+.15*arc;h*=1-.15*arc;r=dir*(p-.5)*.65}
 }else{
  if(bee&&state==='stun'&&e.support===null)r=Math.atan(slopeAt(a));
  pose=3;h=kind.h*[.56,.78,.58,.63][k];w*=1.16;
  if(state==='fade'){
   up=arc*(boss?26:13);w*=1-p*p;h*=1-p*p;r=dir*p*.8;alpha=1-p*p;
  }else if(state==='hit'){up=arc*9;alpha=.65+.35*Math.cos(frame*Math.PI)}
  else if(!reduced){w+=cycle*2;h-=cycle*1.5}
 }
 // Rotate around the body centre while keeping the feet aligned with terrain.
 s.setTexture(key,kind.base+pose).setOrigin(.5).setFlipX(dir>0)
  .setPosition(a,bottom-up-h/2).setDisplaySize(w,h).setRotation(r).setAlpha(alpha);
 const pulse=.5+.5*Math.sin(clock/9+e.phase);
 halo.setPosition(a,s.y).setAlpha(shade.alpha*(.42+pulse*.24)*alpha);
 s.setTint(shade.alpha>.5?[0xffc9f8,0xe9d1ff,0xffedaf,0xecd6ff][k]:0xffffff);
 const g=marks;
 if(shade.alpha>.2){
  const u=a+dir*w*.19,v=bottom-up-h*.8;
  if(bee&&state!=='stun'&&state!=='fade'){
   for(const offset of [.1,.28]){
    const ax=a+dir*w*offset;
    g.fillStyle(0xffd951,shade.alpha*.7).fillCircle(ax,v,2.6+pulse);
    g.fillStyle(0xffffa8,shade.alpha).fillRect(ax-1,v-1,2,2);
   }
  }
  if(k===1&&!roll){
   g.fillStyle(0xf794ff,.6*shade.alpha).fillCircle(a-dir*w*.25,v+3,2+pulse);
  }
  if(k===0)s.setAlpha(alpha*(1-.14*shade.alpha));
  g.fillStyle(kind.color,shade.alpha*.8*alpha).fillCircle(u,v,2+pulse);
  g.fillStyle(0xfff7cf,alpha).fillRect(u-1,v-1,2,2);
 }
 if(warn){
  const v=bottom-h-18-2*pulse;
  g.fillStyle(0x521338).fillRect(a-3,v-1,6,14);
  g.fillStyle(0xffed66).fillRect(a-1,v,2,7).fillRect(a-1,v+9,2,2);
  if(state==='wind'&&k!==1){
   const u=attackTarget(e);
   const aimY=bee?surfaceY(u,belowAt(u,bottom)):levelAt(u);
   if(Number.isFinite(aimY))g.lineStyle(2,0xff729c,.8).strokeEllipse(u,aimY,24-9*p,5);
  }
 }
 if(state==='stun'){
  for(let j=0;j<3;j++){
   const angle=j*2.094+(reduced?0:age*.12),u=a+Math.cos(angle)*w*.42,v=bottom-h-7+3*Math.sin(angle);
   g.fillStyle(0xffb21f).fillRect(u-3,v-1,7,3).fillRect(u-1,v-3,3,7);
   g.fillStyle(0xffffc9).fillRect(u-1,v-1,3,3);
  }
 }
 if(e.wave)for(const d of [-1,1]){
  const u=waveX(e,d);if(u===null)continue;
  const v=levelAt(u);
  g.fillStyle(kind.color).fillTriangle(u-8*d,v,u,v-11,u+4*d,v);
  g.fillStyle(0xfff5ed).fillRect(u-1,v-7,2,6);
 }
 if(state==='fade'||state==='hit'){
  for(let j=0;j<9;j++){
   const angle=j*2.4,dist=(boss?54:30)*p;
   g.fillStyle(j%2?kind.color:0xffef96,1-p).fillRect(a+dist*Math.cos(angle),bottom-h/2+dist*Math.sin(angle)-up,4,3);
  }
 }
}
function drawFoes(){
 marks.clear();
 for(const e of enemies){
  const show=e.active&&Math.abs(e.a-cam-240)<305;
  e.s.visible=e.halo.visible=show;
  if(show)drawEnemy(e);
 }
 const boss=guardian,locked=boss.hp||boss.state==='fade';
 if(locked&&arena.right-cam<520){
  for(let j=0;j<23;j++){
   const v=(j*13+(reduced?0:clock*.66))%216;
   marks.fillStyle(j%2?0xffda86:0xf477ba,.82).fillRect(arena.right+5+3*Math.sin(v/9),205-v,4,5);
  }
 }
 const label=$('guardian');
 label.hidden=!(locked&&x>=arena.left-50);
 if(!label.hidden){
  const hint=boss.state==='stun'?'¡Salta sobre él!':boss.state==='fade'?'¡Camino libre!':'Tanuki del cerezo';
  const text=hint+'  '+'♥'.repeat(boss.hp)+'♡'.repeat(3-boss.hp);
  if(label.textContent!==text)label.textContent=text;
 }
}
