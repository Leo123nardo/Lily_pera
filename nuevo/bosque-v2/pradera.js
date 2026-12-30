'use strict';
// World coordinates are in logical pixels. The same surfaces drive paint and contact.
const endX=18720, cameraEnd=endX-480, goal=endX-100;
const stops=[38,1520,3100,4460,6080,7540,9100,10700,12300,13600,14720,15800,17000,18100];
const sections=[[0,'Entrada a la pradera'],[1520,'Colinas de pétalos'],[4460,'El gran cerezo'],[7540,'Raíces escondidas'],[10700,'Colinas elevadas'],[13600,'Puente de los enamorados'],[17000,'Claro de los cerezos']];
const hills=[],gaps=[],branches=[],bridges=[],heartsAt=[],foes=[];
const widthBoard=22;
function hill(a,w,depth){hills.push([a,w,depth])}
function gap(a,w){gaps.push([a,a+w])}
function limb(a,h,w,stone=false){branches.push({stone,a,b:a+w,h,dy:0,v:0})}
function bridge(a,n,holes,weak){
 gap(a,n*widthBoard);
 const deck=Array.from({length:n},(_,i)=>({a:a+i*widthBoard,b:a+(i+1)*widthBoard,h:205+(a===16000?-22:18)*Math.sin(Math.PI*(i+.5)/n),dy:0,v:0,hole:holes.includes(i),weak:weak.includes(i),age:0}));
 bridges.push({festival:a===16000,a,b:a+n*widthBoard,deck});
}
function grove(a){
 limb(a+55,153,112);limb(a+225,105,148,true);limb(a+430,134,144,true);
 limb(a+624,96,129);limb(a+818,125,163,true);limb(a+1030,150,96);
}
function ramp(a,w){
 hill(a-390,300,31);hill(a-120,240,-34);gap(a,w);
}
hill(120,510,-35);hill(650,385,26);gap(1090,37);hill(1150,306,-34);
for(const a of [2170,2940,3750,4270,11300,12060,12900,13400])ramp(a,a<4400?53:72);
for(const a of [4580,6190,7770,9320])grove(a);
gap(5920,45);gap(7425,48);gap(9000,48);gap(10550,50);
hill(5610,300,-25);hill(7310,240,-34);hill(8850,315,-33);hill(10360,320,-30);
for(const a of [10890,11600,12440,13000]){limb(a,138,90);limb(a+143,93,107,true)}
bridge(13800,32,[9,22],[4,5,14,15,16,26,27]);
bridge(14920,30,[6,17,25],[2,3,10,11,12,20,21,22]);
bridge(16000,35,[8,9,20,29],[3,4,13,14,15,23,24,25,31]);
hill(17070,540,-47);hill(17650,400,22);gap(18040,36);hill(18130,348,-31);
heartsAt.push([370,145],[2188,112],[4865,79],[6880,72],[8490,180],[10400,170],[11785,69],[14160,182],[17400,137]);
for(const [k,list] of [
 [0,[710,1880,3220,4010,5075,7250,8010,8840,9810,11100,12700,14580,17260]],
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
  if(p.stone)continue;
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
// null is earth, undefined is open air. Objects keep identity as the deck flexes.
function surfaceY(a,s){
 if(s===undefined)return Infinity;
 if(s===null)return floorMap[Math.round(a)]<300?levelAt(a):Infinity;
 return s.hole||s.age>=39?Infinity:s.h+s.dy;
}
function surfacesAt(a,margin,visit){
 if(floorMap[Math.round(a)]<300)visit(levelAt(a),null);
 for(const p of branches)if(a>=p.a-margin&&a<=p.b+margin)visit(p.h+p.dy,p);
 for(const {a:left,b,deck} of bridges)if(a>=left&&a<b){
  const p=deck[Math.floor((a-left)/widthBoard)];
  if(!p.hole&&p.age<39)visit(p.h+p.dy,p);
 }
}
function belowAt(a,feet){
 let nearest=Infinity,support;
 surfacesAt(a,0,(h,p)=>{if(h>=feet-1&&h<nearest){nearest=h;support=p}});
 return support;
}
// Sample the path of the paws, including the leading edge during a dash.
function landOnSurface(prev,wasGround,from=x){
 const target=x,dy=y-prev,steps=Math.max(1,Math.ceil(Math.abs(target-from)));
 let supported=wasGround,sole=prev;
 for(let i=1;i<=steps;i++){
  const u=from+(target-from)*i/steps;
  const height=prev+dy*i/steps;
  let top=Infinity,next=null;
  function test(h,p){
   const step=supported&&Math.abs(sole-h)<=10;
   const crossing=vy>=0&&sole<=h+1&&height>=h;
   const lip=vy>=0&&height>=h&&sole-h<=7&&(!p||p.hole!==undefined);
   if(h<top&&(step||crossing||lip)){top=h;next=p}
  }
  surfacesAt(u,4,test);
  // Permit a toe landing only over empty space, not across a whole missing board.
  if(!Number.isFinite(top)&&belowAt(u,0)===undefined){
   surfacesAt(u-6,0,test);surfacesAt(u+6,0,test);
  }
  if(!Number.isFinite(top)){
   const support=belowAt(u,0);
   // A missed jump cannot travel through a cliff face and look like a fall on land.
   if((support===null||support?.hole===false)&&height>surfaceY(u,support)+7){
    x=from+(target-from)*(i-1)/steps;vx=dash=0;
    foot=null;grade=0;return false;
   }
   sole=height;supported=false;foot=null;grade=0;
   continue;
  }
  if(!supported&&vy>2){
   land=6;burst(u,top,next?.stone?0xd99a6c:0xffbad8,5);
   if(next&&!next.stone)next.v+=1.5;
  }
  sole=top;supported=true;foot=next;grade=next?0:slopeAt(u);
 }
 if(supported){y=sole;vy=0}
 return supported;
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
// Native-resolution wood tiles. The top pixel row is the collision line.
function plankTextures(){
 for(let id=0;id<12;id++){
  const festival=id>=6,weak=id%6>=3,n=id%3;
  const tex=scene.textures.createCanvas('plank'+id,widthBoard,15),c=tex.context;
  const rect=(u,v,w,h,color)=>{c.fillStyle=color;c.fillRect(u,v,w,h)};
  const edge='#371b35',light=weak?'#ffb185':'#ffdf8a';
  rect(0,0,22,13,edge);rect(1,12,20,2,edge);
  rect(1,1,20,6,weak?'#dc6144':['#e3944a','#ec9958','#edaf62'][n]);
  rect(1,0,20,1,light);rect(1,1,20,1,weak?'#f78659':'#ffbd6e');
  for(let j=0;j<3;j++){
   const a=2+(n*5+j*7)%11,b=2+j*2;
   rect(a,b,6,1,weak?'#973548':'#b5613a');rect(a+5,b-1,3,1,light);
  }
  rect(1,7,20,1,light);
  rect(1,8,20,4,festival?'#93233d':'#88394a');
  rect(2,8,18,1,festival?'#ff5846':'#c76c41');
  rect(6,10,7,1,festival?'#531437':'#652338');
  for(const a of [2,17]){
   rect(a,8,3,4,edge);rect(a,8,2,3,festival?'#f89435':'#b4a1a3');rect(a,8,1,1,'#fff6ba');
  }
  if(festival){rect(1,12,20,1,'#ed9136');rect(9,9,3,2,'#ffd460')}
  if(weak){
   [10,9,9,10,11,12,11,10,9,9,8,8,7].forEach((u,v)=>{
    rect(u,v,2,1,edge);rect(u+2,v,1,1,'#ffbe79');
   });
   rect(12,4,4,1,edge);rect(15,3,2,1,edge);
  }
  tex.refresh();
 }
}
function createPradera(){
 plankTextures();
 for(const {a,b} of bridges)ravine(a,b);
 for(let i=0;i<endX;i+=480)paintStrip(i);
 for(const p of branches){
  p.art=img((p.a+p.b)/2,p.h,'jardin',p.stone?1:0).setOrigin(.5,p.stone ? .22:.28).setDisplaySize(p.b-p.a,p.stone?42:37);
 }
 for(const {a,b,deck,festival} of bridges){
  for(const [i,p] of deck.entries())if(!p.hole){
   const id=(festival?6:0)+(p.weak?3:0)+(i%3);
   p.board=img(p.a,p.h,'plank'+id).setOrigin(0);
  }
 }
 for(const a of stops.slice(1))flags.push({a,s:img(a,levelAt(a)-33,'heart').setScale(.68)});
 for(let a=45;a<endX;a+=73)if(floorMap[a]<270)flowers.push(a);
 ink=scene.add.graphics();world.add(ink);
 for(const bridge of bridges){
  const {a,b,festival,deck}=bridge;
  const sites=[[a,205],[b,205]];
  if(festival)for(let j=6;j<deck.length-2;j+=6)if(!deck[j].hole&&!deck[j].weak)sites.push([deck[j].a+11,deck[j].h]);
  bridge.posts=sites.map(([u,v])=>{
   const post=img(u,v+5,'jardin',festival?3:2).setOrigin(festival ? .5 : u===b ? .17 : .83,1)
    .setDisplaySize(festival?30:48,festival?67:55).setFlipX(u===b);
   const lamp=festival?img(u,v-42,'halo').setDisplaySize(76,76):null;
   return {post,lamp};
  });
 }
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
  if(!dark&&Math.sin(t/22+a)>.75){box(a-5,b-3,3,1,0xffffff);box(a-4,b-4,1,3,0xccffff)}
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
 for(const p of branches)if(p.art.visible){
  for(let j=0;j<2;j++){
   const u=p.a+(j ? .72:.25)*(p.b-p.a),v=p.h+p.dy+(p.stone?19:12);
   for(let m=0;m<(p.stone?6:2);m++){
    const q=u+Math.sin(t/25+m*.17+u)*m;
    box(q,v+m*2,2,3,0x435520);
    box(q+(m%2?1:-2),v+m*2,3,2,dark?0x53b691:0x9dd737);
   }
  }
 }
 for(const {a,b,deck,festival,posts} of bridges){
  const inView=b>=cam-60&&a<=cam+540;
  for(const {post,lamp} of posts){
   post.visible=inView&&visible(post.x);
   if(lamp)lamp.visible=post.visible;
  }
  if(!inView)continue;
  const breeze=Math.sin(t/43);
  for(let j=0;j<particleBudget*85;j++){
   const u=a+108+(j*79+t*.34)%(b-a-229);
   if(!visible(u))continue;
   const glint=festival&&Math.abs((u-a)%132-66)>45;
   box(u,243+(j*17)%26,4+j%10,1,glint?0xffda87:dark?0x9590fa:0xd9ffff);
   if(!(j%6))box(u+6,242+(j*17)%26,3,2,dark?0xb5d9ff:0xffffff);
  }
  for(let n=0;n<6;n++){
   const u=a+113+(b-a-226)*n/5;
   if(!visible(u))continue;
   const v=249+Math.round(3*Math.sin(n*3.4));
   box(u,v,12,5,0x383059);box(u+2,v-2,7,3,0x75507e);box(u+3,v-2,4,1,0xffb889);
   for(let j=0;j<5;j++)box(u-3+j*4,v+4+Math.sin(t/7+j),3,2,dark?0xb6d6ff:0xffffff);
  }
  let last=a,high=171;
  for(const [i,p] of deck.entries()){
   const u=p.a,v=p.h+p.dy,rail=(festival?p.h:v)-34;
   if(visible(u)){
    const layers=festival?[[7,0x451335],[4,0xc53240],[1,0xffbf68]]:[[4,0x451635],[2,0xcb8046],[1,0xffd989]];
    for(const [w,c] of layers)line(last,high-(w===1?1:0),u+11,rail-(w===1?1:0),w,c);
    if(festival){
     line(last,high+13,u+11,rail+13,4,0x771630);
     line(last,high+12,u+11,rail+12,1,0xff5752);
     if(i%2===0&&!p.hole){
      box(u+7,rail,8,34,0x53152e);box(u+9,rail,4,32,0xd63d36);
      box(u+7,rail-2,8,6,0xf8a340);box(u+9,rail-1,3,3,0xffed92);
      if(i%4===0){
       const swing=breeze*4;
       line(u+11,v+8,u+11+swing,v+18,1,0xfca650);
       box(u+8+swing,v+17,7,5,0xffbe45);box(u+10+swing,v+21,3,7,0xcc253f);
      }
     }
    }else{
     for(let j=1;j<5;j++)line(last+4*j,high+(rail-high)*j/5+1,last+4*j+2,high+(rail-high)*j/5-1,1,0x984b39);
     if(!p.hole&&p.age<39){line(u+11,rail,u+11,v,3,0x51223a);line(u+11,rail,u+11,v,1,0xffc470)}
     box(u+9,rail-2,5,5,0x732e29);box(u+10,rail-2,3,3,0xffda84);
    }
   }
   last=u+11;high=rail;
   if(!p.board)continue;
   p.board.visible=visible(u)&&p.age<39;
   if(!p.board.visible){
    if(visible(u)&&p.age>=39&&p.age<62){
     const d=p.age-39;
     for(let n=-2;n<=2;n++)box(u+9+n*(4+d*.52),v+.22*d*d-Math.abs(n)*d*.56,4,5+n,n%2?0x783544:0xe2995c);
    }
    continue;
   }
   p.board.y=v;p.board.setTint(dark?0xd4c5ff:0xffffff);
   if(!p.weak&&i%4===1){
    const sway=2*Math.sin(t/31+i);
    for(let j=0;j<5;j++){
     const q=u+8+j*2+sway*j*.25;
     box(q,v+13+j,4,4,dark?0x28646b:0x477322);
     box(q,v+13+j,3,2,dark?0x5fcab4:0xa7d337);
    }
    box(u+11+sway,v+13,5,8,0xfe79ae);box(u+9+sway,v+15,9,4,0xffb4ce);box(u+12+sway,v+16,3,2,0xffea85);
   }
   if(p.weak){
    const h=Math.round(v);
    if(p.age>0){
     const jolt=reduced?0:Math.sin(p.age*1.8);
     box(u+8+jolt,h-11,5,6,0xffcf4a);box(u+9+jolt,h-4,3,2,0xffcf4a);
    }
    box(u+7,h,4,1,0xffe5a5);
    line(u+9,h,u+13,h+5,2,0x361931);
    if(p.age>10)line(u+13,h+5,u+6,h+9,2,0x361931);
    if(p.age>20)line(u+12,h+4,u+20,h+6,2,0x361931);
    if(p.age>28)box(u+2,h,18,1,0xff5278);
   }
  }
  line(last,high,b,171,festival?5:3,festival?0xb63242:0x68353d);
  for(const {post,lamp} of posts)if(post.visible){
   if(lamp){
    lamp.alpha=(.69+.19*Math.sin(t/14+post.x)+.11*Math.sin(t/6))* (.6+shade.alpha*.4);
    const u=post.x;
    const reflection=clamp(u,a+110,b-122);
    for(let n=0;n<8;n++)box(reflection+5*Math.cos(t/16+n),243+3*n,6+n,2,0xffcb60);
   }else{
    post.rotation=.025*Math.sin(t/19);
    post.setScale((48+2*breeze)/post.frame.width,55/post.frame.height);
   }
  }
 }
}
