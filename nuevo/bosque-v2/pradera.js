'use strict';
// World coordinates are in logical pixels. The same surfaces drive paint and contact.
const endX=18720, cameraEnd=endX-480, goal=endX-100;
const stops=[38,1520,3100,4460,6080,7540,9100,10700,12300,13600,14720,15800,17000,18100];
const sections=[[0,'Entrada a la pradera'],[1520,'Colinas de pétalos'],[4460,'El gran cerezo'],[7540,'Raíces escondidas'],[10700,'Colinas elevadas'],[13600,'Puente de los enamorados'],[17000,'Claro de los cerezos']];
const hills=[],gaps=[],branches=[],bridges=[],trees=[],heartsAt=[],foes=[],arches=[];
const widthBoard=22;
function hill(a,w,depth){hills.push([a,w,depth])}
function gap(a,w){gaps.push([a,a+w])}
function limb(a,h,w){branches.push({a,b:a+w,h,dy:0,v:0})}
function bridge(a,n,holes,weak){
 gap(a,n*widthBoard);
 const deck=Array.from({length:n},(_,i)=>({a:a+i*widthBoard,b:a+(i+1)*widthBoard,h:205+18*Math.sin(Math.PI*(i+.5)/n),dy:0,v:0,hole:holes.includes(i),weak:weak.includes(i),age:0}));
 bridges.push({a,b:a+n*widthBoard,deck});
}
function grove(a){
 trees.push(a+148,a+635);
 arches.push(a+215,a+700);
 limb(a+55,153,112);limb(a+225,105,148);limb(a+430,134,144);
 limb(a+624,96,129);limb(a+818,125,163);limb(a+1030,150,96);
}
function ramp(a,w){
 hill(a-390,300,31);hill(a-120,240,-34);gap(a,w);
}
hill(120,510,-35);hill(650,385,26);gap(1090,37);hill(1150,306,-34);
trees.push(340,1310,1650,2810,4030,5890,7370,8930,10500,12000,13400,14600,15660,16810,17970,18580);
for(const a of [2170,2940,3750,4270,11300,12060,12900,13400])ramp(a,a<4400?53:72);
for(const a of [4580,6190,7770,9320])grove(a);
gap(5920,45);gap(7425,48);gap(9000,48);gap(10550,50);
hill(5610,300,-25);hill(7310,240,-34);hill(8850,315,-33);hill(10360,320,-30);
for(const a of [10890,11600,12440,13000]){limb(a,138,90);limb(a+143,93,107)}
bridge(13800,32,[9,22],[4,5,14,15,16,26,27]);
bridge(14920,30,[6,17,25],[2,3,10,11,12,20,21,22]);
bridge(16000,35,[8,9,20,29],[3,4,13,14,15,23,24,25,31]);
hill(17070,540,-47);hill(17650,400,22);gap(18040,36);hill(18130,348,-31);
heartsAt.push([370,145],[2188,112],[4865,79],[6880,72],[8490,180],[10400,170],[11785,69],[14160,182],[17400,137]);
for(const [k,list] of [
 [0,[710,1880,3220,4010,5075,7250,8010,8840,9810,11100,12700,14580,17260,18260]],
 [1,[1280,2520,3440,5580,6560,8280,10100,11500,12200,13200,15700,17770]],
 [2,[970,2720,3880,5360,6810,8700,9680,10430,11870,13010,14190,15250,16440,17560]]]){
 for(const a of list)foes.push([k,a,a%173]);
}
const heights=new Float32Array(endX+1).fill(205);
for(const [a,w,d] of hills)for(let j=0;j<=w;j++)heights[a+j]+=d*Math.sin(Math.PI*j/w)**2;
const floorMap=heights.slice();
for(const [a,b] of gaps)floorMap.fill(999,a,b);
const levelAt=a=>heights[clamp(Math.round(a),0,endX)];
const slopeAt=a=>(levelAt(a+4)-levelAt(a-4))/8;
let rise=0,foot=null,grade=0,wind=0,zone=-1;
function resetSurfaces(){
 foot=null;rise=grade=wind=0;
 for(const p of [...branches,...bridges.flatMap(b=>b.deck)])p.v=p.dy=p.age=0;
}
function springs(){
 wind=0;
 for(const p of branches){
  p.v=(p.v+((p===foot?5:0)-p.dy)*.18)*.76;p.dy+=p.v;
 }
 for(const {a,b,deck} of bridges){
  if(x>a&&x<b)wind=.34*Math.sin(clock/43);
  for(let i=0;i<deck.length;i++){
   const p=deck[i];
   if(p.weak&&p===foot&&!p.age)p.age=1;
   if(p.age&&++p.age===39)burst(p.a+11,p.h,0xc67a40,7);
   if(p.age>260&&Math.abs(p.a+11-x)>26)p.age=0;
   const wave=((deck[i-1]?.dy||0)+(deck[i+1]?.dy||0)-2*p.dy)*.17;
   p.v=(p.v+wave+(foot===p?1.28:0)-p.dy*.1)*.86;p.dy+=p.v;
  }
 }
}
function landOnSurface(prev,wasGround){
 let top=999,next=null;
 function test(h,p){
  if(h<top&&((wasGround&&Math.abs(prev-h)<7)||(prev<=h+1&&y>=h&&vy>=0))){top=h;next=p}
 }
 test(floorMap[Math.round(x)],null);
 for(const p of branches)if(x>=p.a-3&&x<=p.b+3)test(p.h+p.dy,p);
 for(const {a,b,deck} of bridges)if(x>=a&&x<b){
  const p=deck[Math.floor((x-a)/widthBoard)];
  if(!p.hole&&p.age<39)test(p.h+p.dy,p);
 }
 foot=next;grade=top<300&&!next?slopeAt(x):0;
 if(top>300)return false;
 if(!wasGround&&vy>2){land=6;burst(x,top,0xffbad8,5);if(next)next.v+=1.5}
 y=top;vy=0;return true;
}

// Bake the rock strata, grass fringe and flower clusters once, in camera-sized strips.
const terrainArt=[],flags=[],flowers=[];
let ink;
function paintStrip(start){
 const tex=scene.textures.createCanvas('bank'+start,480,174),c=tex.context;
 let seed=start+197;
 const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
 function dot(u,v,w,h,color){c.fillStyle=color;c.fillRect(Math.round(u),Math.round(v)-96,w,h)}
 c.save();c.beginPath();
 for(let i=0;i<480;i++){
  const h=floorMap[start+i];
  if(h>270)continue;
  c.rect(i,Math.round(h)-96,1,174);
  dot(i,h,1,140,'#492339');
 }
 c.clip();
 for(let j=0;j<9;j++)for(let i=-20;i<500;){
  const r=6+rand(11),v=128+j*18+rand(6),t=rand(3);
  const pal=[['#64304a','#904457','#c77364','#f1a47a'],['#56314e','#814660','#ae6770','#e99587'],['#6a3345','#994e49','#ca7354','#ef9868']][t];
  for(let z=-r;z<=r;z++){
   const d=Math.round(2+Math.sqrt(r*r-z*z)*.64+rand(2));
   dot(i+z,v-d,1,2*d,pal[0]);dot(i+z,v-d,1,d+2,pal[1]);
   if(z<r*.65)dot(i+z,v-d,1,Math.ceil(d*.59),pal[2]);
   if(z<0&&z>-.82*r)dot(i+z,v-d+1,1,2,pal[3]);
  }
  i+=r*2+rand(4);
 }
 for(let i=0;i<480;i+=2){
  const h=levelAt(start+i),d=Math.floor(11+3*Math.sin((start+i)/5)+rand(6));
  dot(i,h,2,d+4,'#331e39');dot(i,h,2,d+1,'#426329');dot(i,h,2,d-2,'#749322');
  dot(i,h,2,5+rand(5),'#aecb28');dot(i,h,2,3+rand(2),'#e3f44b');
  if(rand(2))dot(i,h,2,2,'#fff790');
  if(!rand(6))dot(i,h+d+rand(7),2,3,'#a3ac31');
 }
 c.restore();
 for(let i=0;i<480;i++){
  const h=floorMap[start+i];
  if(h>270)continue;
  dot(i,h-2,1,2,'#41263b');
  if(!rand(4))dot(i,h-2-rand(3),2,4,'#98b22b');
  if(!rand(14)){
   const v=h-3-rand(5),col=rand(3)?'#ff93bb':'#fff9e4';
   dot(i,v,1,Math.ceil(h-v),'#52742d');dot(i-3,v-1,7,4,'#952d58');
   dot(i-2,v-3,5,6,col);dot(i-3,v-1,7,2,col);dot(i-1,v-1,2,2,'#ffb91f');dot(i-2,v-2,2,1,'#fff');
  }
 }
 tex.refresh();terrainArt.push(img(start,96,'bank'+start).setOrigin(0));
}
function ravine(a,b){
 const tex=scene.textures.createCanvas('water'+a,b-a,105),c=tex.context;
 const w=b-a;
 for(let j=0;j<w;j+=2){
  const edge=Math.min(j,w-j);
  const h=Math.round(16+8*Math.sin(j/42)+5*Math.cos(j/15)+2*Math.sin(j*.53));
  for(const [off,col] of [[0,'#789080'],[4,'#56617b'],[12,'#494368'],[24,'#373055']]){
   c.fillStyle=col;c.fillRect(j,h+off,2,105);
  }
  const base=Math.round(74+3*Math.cos(j/35));
  c.fillStyle='#428aca';c.fillRect(j,base,2,35);
  c.fillStyle='#77d8ef';c.fillRect(j,base,2,4);
  for(let z=0;z<3;z++){
   c.fillStyle=['#99edff','#4283c9','#205188'][z];c.fillRect(j,base+5+Math.floor(23*Math.abs(Math.sin(Math.floor(j/10)*7.5+z*2))),2,2);
  }
  if(edge<115){
   const v=Math.floor(20+edge*.71+4*Math.cos(j/9)+2*Math.sin(j));
   for(const [d,col] of [[0,'#879839'],[5,'#424130'],[9,'#78445a'],[16,'#4c2e4c']]){
    c.fillStyle=col;c.fillRect(j,v+d,2,105);
   }
  }
 }
 tex.refresh();terrainArt.push(img(a,165,'water'+a).setOrigin(0));
}
function rootArt(a){
 const tex=scene.textures.createCanvas('root'+a,290,110),c=tex.context;
 for(let j=0;j<290;j++){
  const h=Math.round(90-70*Math.sin(Math.PI*(j-20)/250)+3*Math.sin(j/13));
  const thickness=Math.round(28+6*Math.cos(j/15));
  for(let z=0;z<thickness;z++){
   const v=z+Math.round(2*Math.sin(j/14+z*.36)+Math.sin(j/6));
   c.fillStyle=z<2||z>thickness-3?'#381b38':z<6?'#894154':z>thickness-8?'#552444':['#71324a','#af5356','#c86758','#f59968','#924053','#78324a','#572140'][Math.abs(v)%7];
   c.fillRect(j,h+z,1,1);
  }
  if(Math.cos(j*.067)>.1){
   c.fillStyle='#436127';c.fillRect(j,h-1,1,6+Math.round(4*Math.sin(j/4)));
   c.fillStyle='#abd63c';c.fillRect(j,h-2,1,3);
   if(j%13===0){c.fillStyle='#ff84af';c.fillRect(j-3,h-5,7,5);c.fillStyle='#fff0dc';c.fillRect(j-1,h-6,3,5)}
  }
 }
 tex.refresh();terrainArt.push(img(a-20,115,'root'+a).setOrigin(0));
}
function createPradera(){
 for(const {a,b} of bridges)ravine(a,b);
 for(const [i,a] of trees.entries()){
  const w=i%3===0?376:442,flip=i%4===1;
  terrainArt.push(img(a+(flip?-1:1)*w*.17,levelAt(a)+22,'sakura').setOrigin(.5,1).setFlipX(flip).setDisplaySize(w,w*2/3));
 }
 for(const a of arches)rootArt(a);
 for(let i=0;i<endX;i+=480)paintStrip(i);
 for(const p of branches){
  p.art=img((p.a+p.b)/2,p.h,'meadow',1).setOrigin(.5,.35).setDisplaySize(p.b-p.a,41);
 }
 for(const a of stops.slice(1))flags.push({a,s:img(a,levelAt(a)-33,'heart').setScale(.68)});
 for(let a=45;a<endX;a+=73)if(floorMap[a]<270)flowers.push(a);
 ink=scene.add.graphics();world.add(ink);
 for(const [a,b] of heartsAt)hearts.push({a,b,s:img(a,b,'heart'),light:img(a,b,'halo').setDisplaySize(34,34)});
}
function drawPradera(f){
 const visible=a=>a>cam-50&&a<cam+530;
 const dark=shade.alpha>.5,tint=dark?0xaba0fc:0xffffff;
 for(const s of terrainArt){
  s.visible=s.x+s.displayWidth>=cam&&s.x-(s.originX?230:0)<cam+481;
  if(s.visible)s.setTint(tint);
 }
 for(const p of branches){p.art.y=p.h+p.dy;p.art.setTint(tint);p.art.visible=visible(p.a)||visible(p.b)}
 const stage=sections.findLastIndex(([a])=>x>=a);
 if(stage!==zone){zone=stage;document.querySelector('footer b').textContent='01 · '+sections[zone][1]}
 const t=reduced?0:f;
 ink.clear();
 function box(a,b,w,h,col){ink.fillStyle(col).fillRect(Math.round(a),Math.round(b),w,h)}
 function line(a,b,u,v,w,col){ink.lineStyle(w,col).lineBetween(a,b,u,v)}
 for(const a of flowers)if(visible(a)){
  const b=levelAt(a),bend=Math.round(2*Math.sin(a+t/23)+(Math.abs(x-a)<16&&ground?face*4:0));
  line(a,b,a+bend,b-9,2,0x618228);
  box(a+bend-4,b-10,9,3,0xff96b3);box(a+bend-2,b-13,5,8,dark?0xffddfa:0xffc0d6);box(a+bend-1,b-10,3,3,0xffb721);
  if(dark){const k=2*Math.sin(a+t/22);box(a+6+k,b-19+k,2,2,0xffff93)}
 }
 for(const [a,b] of gaps)if(visible(a)&&b-a<100){
  const u=a-55,v=levelAt(u);
  box(u,v-24,3,24,0x553045);box(u-7,v-26,19,10,0x4a2137);box(u-6,v-25,17,7,0xd88549);
  line(u-3,v-22,u+7,v-22,2,0xffedb5);line(u+4,v-25,u+7,v-22,2,0xffedb5);line(u+4,v-19,u+7,v-22,2,0xffedb5);
  for(let j=0;j<5;j++){
   const r=j/4,yy=levelAt(a)-23-26*Math.sin(r*Math.PI)+Math.sin(t/16+j)*2;
   box(a-17+r*(b-a+35),yy,4,3,j%2?0xff9ac6:0xffecbe);
  }
 }
 for(const [i,{a,s}] of flags.entries())if(visible(a)){
  const b=levelAt(a);box(a-1,b-40,3,40,0x66344a);
  for(let j=0;j<22;j++)box(a+2+j,b-39+Math.sin(t/12-j/4)*1.6,1,14-Math.floor(j/2),checkpoint>i?0xff4474:0x825177);
  s.y=b-32;s.x=a+9;s.alpha=checkpoint>i?1:.65;
 }
 for(const {a,b,deck} of bridges){
  if(b<cam-60||a>cam+540)continue;
  const breeze=Math.sin(t/43);
  for(let j=0;j<38;j++){
   const u=a+95+(j*79+t*.34)%(b-a-190);
   box(u,246+(j*17)%23,5+j%9,1,dark?0x9590fa:0xbcf5ff);
  }
  for(const post of [a,b]){
   box(post-4,165,8,42,0x482039);box(post-2,166,4,38,0xc57444);box(post-3,165,6,3,0xffc36f);
   for(let j=0;j<18;j++)box(post+j*breeze,171+j*.55+Math.sin(j/3-t/8),3,4,0xff548a);
  }
  let last=a,high=171;
  for(const p of deck){
   const u=p.a,v=p.h+p.dy;
   line(last,high,u+11,v-34,3,0x4d233a);line(last,high-1,u+11,v-35,1,0xffbc6b);
   last=u+11;high=v-34;
   if(p.hole||p.age>65)continue;
   const drop=Math.max(0,p.age-38),h=v+drop*drop*.27+(p.age&&!drop?Math.sin(p.age*2):0);
   if(!drop)line(last,high,last,h,2,0x743846);
   box(u,h,22,10,0x341c33);box(u+1,h+1,20,6,p.weak?0x99414b:0xc66a42);
   box(u+2,h+6,8,1,0x683246);box(u+7,h+3,8,1,0xf99763);box(u+1,h,20,2,p.weak?0xff8a79:0xffc881);box(u+3,h+3,2,2,0x5d2940);box(u+16,h+3,2,2,0x5d2940);
   if(p.weak){line(u+9,h,u+12,h+4,2,0x43192d);line(u+12,h+4,u+9,h+6,1,0x43192d);if(p.age)line(u+9,h+6,u+13,h+10,2,0x42152b)}
  }
  line(last,high,b,171,3,0x68353d);
 }
}
