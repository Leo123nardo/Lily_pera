// Pradera: superficies transitables, peligros y puntos de retorno.
const meadow={
 build(){
  this.py=0;this.speed=0;this.chase=null;this.slide=false;
  const tiles=[],thorns=[],flags=[],gates=[],hearts=[],zones=[];
  const add=(a,b,w,kind='land',rise=0)=>{
   const p=Object.assign([a,b,w],{a,b,kind,rise});
   tiles.push(p);return p;
  };
  let pos=0;
  const path=(w,end=205,kind='land')=>{
   const b=tiles.length?tiles.at(-1)[1]+tiles.at(-1).rise:205;
   const p=add(pos,b,w,kind,end-b);pos+=w;return p;
  };
  const zone=name=>{
   zones.push([pos,name]);flags.push(tiles.length);path(160);
  };
  const prize=(a,b)=>hearts.push({x:a,y:b,id:hearts.length});
  const pit=w=>{thorns.push([pos,244,w]);pos+=w};
  const hedge=(w=20)=>{thorns.push([pos,205,w]);path(w+126)};
  const step=(w,b,k='branch')=>{add(pos,b,w,k);pos+=w};
  const arch=(bonus=false)=>{
   const a=pos;
   add(a+12,174,65,'branch');
   add(a+85,143,68,'branch');
   add(a+161,115,166,'root');
   add(a+333,150,70,'branch');
   if(bonus)prize(a+242,92);
   gates.push([a+168,152]);
   add(a,205,433);pos+=433;path(115);
  };
  const swing=()=>{
   const a=pos;
   pit(124);add(a+16,189,92,'swing');
   add(pos,205,148);pos+=148;
  };
  const bridge=n=>{
   for(let i=0;i<n;i++){step(57,205,'bridge')}
   add(pos,205,144);pos+=144;
  };
  const launch=()=>{
   path(116,163);path(133,205);
   step(48,205,'bloom');pit(76);step(160,170,'land');path(94);
  };
  enemies=[];
  const foe=()=>{enemies.push({type:0,home:pos+91,floor:205});path(208)};
  zone('Bienvenida');
  path(142,163);path(125);pit(24);path(145);prize(pos-72,180);
  path(95,176);path(106);hedge();foe();path(105,182);path(120);
  zone('Sendero de raíces');
  arch(true);path(150,161);path(125);foe();arch();pit(31);path(134);
  zone('Jardín de espinas');
  hedge();hedge(25);path(106,157);path(136);pit(35);path(116);
  add(pos+35,165,67,'branch');add(pos+120,125,88,'branch');
  prize(pos+160,103);thorns.push([pos,205,20]);step(146,205,"land");hedge();foe();hedge(27);
  zone('Entre las copas');
  swing();swing();
  for(let i=0;i<6;i++)step(81,169-i*33,'branch');
  prize(pos-50,-19);
  for(let i=0;i<5;i++)step(75,40+i*33,'branch');
  step(165,205,'land');swing();
  zone('Puente quebradizo');
  bridge(4);swing();bridge(7);prize(pos-85,180);foe();bridge(6);
  zone('Viento de pétalos');
  prize(pos+342,86);launch();swing();launch();hedge();launch();
  zone('Carrera entre cerezos');
  this.run=pos;
  for(let i=0;i<3;i++){
   path(118,178);path(128);hedge();path(58);
   if(i===1)prize(pos-40,181);
  }
  this.stop=pos;
  zone('Claro del encuentro');
  arch(true);swing();launch();bridge(4);prize(pos-60,181);path(305);
  Object.assign(this,{tiles,thorns,flags,gates,hearts,zones});
  platforms=tiles;items=hearts;hazards=[];worldWidth=pos;endOffset=pos-480;
 },
 reset(){
  this.speed=this.boost=0;this.chase=null;this.slide=false;this.py=0;
  for(const p of platforms){p.off=false;p.timer=0}
 },
 top(p,X){return p[1]+(p.kind==="root"?16*((X-p[0])/83-1)**2:0)+p.rise*Math.max(0,Math.min(1,(X-p[0])/p[2]))},
 update(){
  clock++;patrol();
  for(const p of platforms){
   if(p.kind==='swing'){
    const a=.24*Math.sin(clock/35+p.a);
    const nx=p.a+114*Math.sin(a),ny=p.b-114*(1-Math.cos(a));
    if(ride===p){x+=nx-p[0];y+=ny-p[1]}
    p[0]=nx;p[1]=ny;
   }
   if(p.timer){p.timer++;p.off=p.timer>50;if(p.timer>175){p.timer=0;p.off=false}}
  }
 },
 play(){
  this.update();
  const keys=[...held.values()],dir=+keys.includes('right')-keys.includes('left');
  if(dir)face=dir;
  const prev=y,old=ride;
  if(this.chase!==null&&x<this.run)this.chase=null;
  if(ground)grace=6;else grace--;
  const low=this.gates.some(([a,w])=>x>a-6&&x<a+w+6&&y>184);
  this.slide=low&&ground;
  const wall=platforms.find(p=>p.kind==='land'&&y>p[1]+6&&y<237&&
    ((dir>0&&x<=p[0]&&p[0]-x<8)||(dir<0&&x>=p[0]+p[2]&&x-p[0]-p[2]<8)));
  if(buffer>0&&!low&&(grace>0||wall)){
   v=-7.6;grace=buffer=0;ground=false;sound.fx('jump');
   if(wall){this.speed=-dir*2.2;this.boost=8;face=-dir}
  }
  buffer--;
  const downhill=old&&old.rise*dir>0;
  if(this.boost>0)this.boost--;
  else this.speed+=(dir*(downhill?2.1:1.65)-this.speed)*(ground?.24:.12);
  x=Math.min(worldWidth-11,Math.max(11,x+this.speed));
  if(wall&&this.boost===0)x=dir>0?Math.min(x,wall[0]-1):Math.max(x,wall[0]+wall[2]+1);
  v+=.38;y+=v;ground=false;ride=null;
  let best=Infinity;
  for(const p of platforms){
   const margin=p.rise||p===old||p.kind==='land'?0:3;
   if(p.off||x<p[0]-margin||x>p[0]+p[2]+margin)continue;
   const h=this.top(p,x);
   if(v>=0&&prev<=h+1.4&&(y>=h||(old&&Math.abs(h-prev)<1.5))&&h<best){best=h;ride=p}
  }
  if(ride){
   y=best;v=0;ground=true;
   if(ride.kind==='branch')ride.flex=clock;
   if(ride.kind==='bridge'&&!ride.timer)ride.timer=1;
   if(ride.kind==='bloom'&&face>0){
    v=-9.7;this.speed=face*2.7;this.boost=45;ground=false;ride=null;grace=0;sound.fx('jump');
   }
  }
  idleTicks=ground&&!dir?idleTicks+1:0;
  follow();
  this.py+= (Math.min(0,y-114)-this.py)*.095;
  for(const h of items)if(!h.got&&Math.abs(x-h.x)<18&&Math.abs(y-15-h.y)<23){
   h.got=true;score++;sound.fx('heart');collect(h.id);
  }
  for(const i of this.flags)if(ground&&x>=platforms[i][0]+24)checkpoint=Math.max(checkpoint,i);
  if(x>=this.run&&x<this.stop){
   if(this.chase===null)this.chase=this.run-125;
   this.chase=Math.max(x-138,this.chase+1.24);
   if(x<this.chase+10)return hurt(1);
  }else if(x>=this.stop)this.chase=null;
  if(contact(prev))return;
  if(y>263||this.thorns.some(([a,b,w])=>x>a-3&&x<a+w+3&&y>b-13))return hurt(-1);
  if(ground&&x>=endOffset+409){
   unlocked=Math.max(unlocked,1);saveProgress();sound.fx('win');mode('hug');x=endOffset+414;face=1;wait=90;
  }
 },
 draw(){
  const time=reduced?.matches?0:t;
  const visible=(a,w)=>a+w>=camera-30&&a<=camera+510;
  const flower=(a,b)=>{
   rect(a-3,b-1,7,3,'#e95c8c');rect(a-1,b-3,3,7,'#ffbedd');rect(a,b,2,2,'#fff39d');
  };
  const rope=(a,b,c,d)=>{
   for(let j=0;j<d-b;j+=2){
    const u=a+(c-a)*j/(d-b);
    rect(u,b+j,4,3,'#4b302e');rect(u+1,b+j,2,2,j%6?'#da9b51':'#ffdb8a');
    if(j%24===0)flower(u,b+j);
   }
  };
  const thorn=(a,b)=>{
   sprite(['.....p..','....pd..','...pmd..','..pmmd..','.pmlmd.p','pmmlmdpd','dmmlmmd.','.dddddd.'],{p:'#ff77ad',m:'#8a2a68',d:'#371a42',l:'#d34286'},a,b-16);
  };
  for(const [a,b,w] of this.thorns)if(visible(a,w)){
   if(b>210)rect(a,b-2,w,40,'#401737');
   for(let j=0;j<w;j+=12)thorn(a+j,b);
  }
  for(const p of platforms){
   const [a,b,w]=p,k=p.kind;
   if(!visible(a,w)||p.off)continue;
   if(k==='branch'){
    for(let j=0;j<w;j+=3){
     const len=6+Math.round(14*(1-j/w)**2);
     rect(a+j,b+10,3,len,ink);rect(a+j,b+10,3,len-3,'#793649');
    }
   }
   if(k==='swing'||k==='bridge'){
    if(k==='swing'){
     rect(p.a-39,p.b-126,154,15,'#532841');
     rect(p.a-40,p.b-126,156,6,'#a0554c');
     for(let j=-39;j<112;j+=7)flower(p.a+j,p.b-125+Math.sin(j)*3);
     for(const j of [5,w-8])rope(p.a+j,p.b-114,a+j,b);
    }
    const dy=p.timer?Math.sin(t)*2:0;
    rect(a-3,b+4,w+6,5,ink);
    for(let j=0;j<w-5;j+=13){
     rect(a+j,b+dy,12,10,'#622c36');rect(a+j,b+dy,11,7,p.timer>28?'#ed7949':'#b4603c');
     rect(a+j,b+dy,11,2,'#ffda83');rect(a+j+4,b+dy+3,2,2,ink);
    }
    continue;
   }
   if(k==='bloom'){
    rect(a+21,b,6,80,'#437342');
    for(let j=-3;j<=3;j++){
     const h=b+Math.abs(j)*-2+Math.sin(time/11);
     rect(a+19+j*6,h,11,13,'#ae2956');rect(a+20+j*6,h,9,9,'#ff629c');rect(a+21+j*6,h,7,3,'#ffd6ea');
    }
    rect(a+13,b-3,22,5,'#ffe87a');
    for(let j=0;j<24;j++){
     const q=(j/24+time/100)%1;
     rect(a+q*123,b-435*q+392*q*q,4,2+j%3,'#ffb5df');
    }
    continue;
   }
   for(let j=0;j<w;j+=3){
    const u=a+j,h=Math.round(this.top(p,u)+(p.flex?3*Math.sin(j/w*Math.PI)*Math.max(0,1-(clock-p.flex)/14):0)),n=Math.floor(50+45*Math.sin(u*23)),d=Math.min(3,w-j);
    const deep=k==='land'?320:k==='root'?Math.round(181-h+6*Math.abs(j/83-1)):14;
    if(k==='root'){
     rect(u,h,d,deep,ink);
     for(let r=0;r<deep-3;r+=3){
      const stripe=Math.floor((r+6*Math.sin(j/24+r*.08))/6);
      rect(u,h+r,d,3,['#51283e','#71374a','#974456','#b65b50','#773543'][Math.abs(stripe)%5]);
     }
    }else{
    rect(u,h,d,deep,ink);
    rect(u,h,d,deep-3,'#612d42');
    rect(u,h,d,deep-6,'#834439');
    for(let z=12;z<Math.min(deep-7,295-h);z+=10){
     rect(u,h+z+n%4,d,4,(n+z)%7<3?'#a85e44':'#703141');
     if((n+z)%21===0)rect(u,h+z,3,2,'#d0875b');
    }
    }
    rect(u,h,d,8+n%6,'#423535');rect(u,h,d,5+n%6,'#558834');
    rect(u,h-1,d,4+n%3,'#91bf37');rect(u,h-2,d,2,'#e3f972');
    if(n%17===0)flower(u,h-5);
    if(n%11===0&&k!=='land'){rect(u,h+6,2,18+n%10,'#497837');flower(u,h+19)}
   }
  }
  if(this.chase!==null){
   for(let j=0;j<13;j++)thorn(this.chase-12+Math.sin(clock/6+j)*5,211-j*14);
  }
  for(const i of this.flags.slice(1))if(visible(platforms[i][0],40))marker(i);
 },
 label(){
  const [start,name]=this.zones.filter(([a])=>x>=a).at(-1);
  if(x-start>155&&this.chase===null)return;
  const msg=this.chase!==null?'¡Corre!':name;
  ctx.font='bold 11px Georgia';
  const w=ctx.measureText(msg).width+18;
  rect(240-w/2,30,w,17,'#392038eb');ctx.fillStyle='#fff1d3';ctx.fillText(msg,249-w/2,42);
 }
};

