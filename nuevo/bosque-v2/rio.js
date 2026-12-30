'use strict';
// River coordinates use the same 480 × 270 logical viewport as the meadow.
let river=false;
const Rio=(()=>{
 const tiles=[],actors=[],shots=[],sprites=[],meadowStops=stops.slice();
 let layer,water,foam,used,meadowArt,pickups,boss;
 const banks=Array.from({length:16},(_,i)=>i*1200);
 const atlas={
  fauna:[[75,0,198,202],[352,27,231,173],[667,10,252,191],[977,12,213,190],
  [14,218,293,150],[330,208,286,160],[629,221,299,142],[955,224,282,157],
  [34,383,208,217],[346,390,218,210],[635,387,242,214],[971,383,227,218],
  [42,600,224,176],[333,617,249,159],[626,651,310,116],[974,657,227,135],
  [26,782,274,185],[342,787,277,180],[632,784,307,183],[953,797,282,170],
  [35,967,245,281],[308,967,285,281],[589,1004,366,244],[950,999,285,249]],
  ribera:[[15,131,400,148],[431,87,423,204],[864,92,380,204],[6,383,416,166],[430,380,428,158],[874,396,368,152],
  [19,634,412,255],[455,717,450,83],[991,601,171,318],[10,945,414,254],[428,964,437,233],[873,980,370,218]]
 };
 function preload(loader){
  for(const key of Object.keys(atlas))loader.image(key,key+'.png');
  loader.image('riverDay','../rio.webp');loader.image('riverMoon','../rio-luna.webp');
 }
 function tile(k,a,w,h=205){
  const p={k,a,b:a+w,h,base:a,w,top:h,weak:[1,7].includes(k)};
  tiles.push(p);return p;
 }
 function foe(k,a,p){
  const e={k,home:a,p,h:[23,16,29,15,21,50][k]};
  actors.push(e);return e;
 }
 function build(){
  layer=scene.add.container(0,0);world.add(layer);layer.visible=false;
  water=scene.add.graphics();foam=scene.add.graphics();layer.add([water,foam]);
  for(const [key,rects] of Object.entries(atlas))rects.forEach((r,i)=>scene.textures.get(key).add(i,0,...r));
  for(const [i,a] of banks.entries()){
   const late=i>=11;
   tile(late?6:9,a,150);tile(i>=5&&i<11?10:late?6:9,a+150,150);
   if(i===15){
    for(let b=a+300;b<endX;b+=140)tile(b<a+580?6:9,b,140);
    boss=foe(5,arena.nest);break;
   }
   if(i>0)foe(late?4:i<5?0:2,a+212);
   if(late){
    for(let j=0;j<9;j++){
     const k=j===3||j===7?5:(j===1||j===5)&&i!==11?7:6;
     const p=tile(k,a+300+j*100+(k===5?12:0),k===5?76:100,205-Math.round(23*Math.sin(Math.PI*j/8)));
     if(j===4)foe(4,p.a+50,p);
    }
    continue;
   }
   const patterns=[
    [0,2,0,2,1,0],[2,1,0,1,2,0],[0,1,2,0,1,2],[1,0,2,1,0,2],[0,2,1,0,2,1],
    [3,4,3,2,4,3],[4,3,2,3,4,3],[3,3,4,2,3,4],[4,2,3,4,3,3],[3,4,3,4,3,2],[3,4,2,3,4,3]
   ];
   patterns[i].forEach((k,j)=>{
    const p=tile(k,a+326+150*j,98,k===2?194:212);
    if(i<5&&j===(i===4?3:2))foe(0,p.a+50,p);
   });
   if(i<5){foe(1,a+900);if(i>=2)foe(1,a+300)}
   else{foe(3,a+550);foe(i%2?1:3,a+1010)}
  }
 }
 function bind(){
  const shared=[...hearts,...bonuses,...drops];
  const keep=new Set(shared.flatMap(o=>[o.s,o.light]));
  meadowArt=world.list.filter(s=>s!==layer&&!keep.has(s));
  const coords=[[375,178],[2475,177],[4875,170],[6475,172],[8475,170],[10875,170],[13550,142],[15250,133],[17550,144]];
  pickups=shared.map(o=>{
   const list=o.key?drops.filter(d=>d.key===o.key):bonuses;
   const j=list.indexOf(o);
   const sites={shield:[0,2,4,5,7,9,11,13,15],wings:[1,3,6,8,10,12,14],fairy:[0,2,4,6,8,10,12],life:[1,3,5,8,11,15]};
   const idx=sites[o.key||'life'][j];
   const pt=hearts.includes(o)?coords[hearts.indexOf(o)]:[banks[idx]+({shield:130,wings:135,fairy:272}[o.key]||82),o.key?181:149];
   return {o,old:[o.a,o.b],pt};
  });
 }
 function select(index){
  place=index;
  if(river===!!index)return;
  river=!!index;
  for(const s of meadowArt){
   if(river){s.meadowVisible=s.visible;s.visible=false}else s.visible=s.meadowVisible;
  }
  layer.visible=river;
  stops.splice(0,stops.length,...(river?banks.map(a=>a+38):meadowStops));
  for(const {o,old,pt} of pickups){
   [o.a,o.b]=river?pt:old;
   o.s.setPosition(o.a,o.b);o.light.setPosition(o.a,o.b);
  }
  sky.setTexture(river?'riverDay':'day').setDisplaySize(1060,596);
  shade.setTexture(river?'riverMoon':'night').setDisplaySize(1060,596);
  $('guardian').hidden=true;zone=-1;
  document.querySelector('footer b').textContent='0'+(index+1)+'　'+names[index];
 }
 function reset(full){
  shots.length=0;boss.home=arena.nest;
  for(const p of tiles)Object.assign(p,{a:p.base,b:p.base+p.w,h:p.top,age:0,dy:0,v:0,gone:false});
  for(const e of actors){
   if(full)e.hp=e===boss?3:1;
   Object.assign(e,{a:e.home,b:205,dir:-1,t:0,pose:0,step:'idle',old:205,angle:0});
  }
 }
 function surfaces(){
  wind=0;
  for(const p of tiles){
   if(Math.abs(p.base-x)>680)continue;
   const old=p.a,standing=foot===p,k=p.k,t=clock+p.base;
   if(standing&&p.weak&&!p.age)p.age=1;
   if(p.age){
    const limit=k===1?180:46;
    if(++p.age===limit){p.gone=true;burst(p.a+p.w/2,p.h,k===1?0xff86ce:0xcd7631)}
    if(p.age>limit+125){p.gone=false;p.age=0}
   }
   if(k===3){
    // Fast downstream ride, slow upstream drift, in phase with adjacent rafts.
    const u=clock/52+Math.floor(p.base/1200);
    p.a=p.base+27*Math.sin(u+.36*Math.sin(u));p.b=p.a+p.w;
    if(standing)x+=p.a-old;
   }
   if(k===0||k===4){
    p.v=(p.v+((standing?6:0)-p.dy)*.22)*.77;p.dy+=p.v;
   }
   p.h=p.top+p.dy+(k===1?clamp((p.age-135)/5,0,9):0)+([0,1,3,4].includes(k)?2*Math.sin(t/16):0);
   if(k===5)p.h=215-68*(.5+.5*Math.sin(t/35));
   if(k===7&&p.age)p.h+=2*Math.sin(t);
   if(p.gone&&standing){foot=null;ground=false}
  }
 }
 function landOn(prev,was){
  let best=null;
  for(const p of tiles){
   if(p.gone||x<p.a-5||x>p.b+5)continue;
   if((was&&Math.abs(prev-p.h)<11||vy>=0&&prev<=p.h+4&&y>=p.h)&&(!best||p.h<best.h))best=p;
  }
  foot=best;
  if(!best)return false;
  if(!was){land=5;if(best.k===0)best.v=3;if(best.k<6)burst(x,best.h,0x89ebff,5)}
  y=best.h;vy=0;return true;
 }
 function fire(e,kind,dx,dy){
  shots.push({kind,a:e.a,b:e.b-(kind===2?4:17),dx,dy,t:0});
 }
 function advance(){
  for(const e of actors){
   if(!e.hp||Math.abs(e.home-x)>490)continue;
   e.old=e.b-e.h;e.angle=0;
   const k=e.k,dist=Math.abs(x-e.a),floor=e.p?.h??205;
   const t=++e.t;
   if(k===1){
    const u=(clock+e.home)%164;
    e.step=u<54?'leap':u>124?'warn':'under';
    e.b=235-101*arc(u,54);e.a=e.home+e.dir*(clamp(u,0,54)-27)*1.65;
    e.angle=e.dir*(u/54-.5)*2.5;e.pose=Math.floor(u/5)%4;
    if(u===0||u===53)burst(e.a,224,0xc1faff,12);
    if(u===100)e.dir=x>e.home?1:-1;
    continue;
   }
   const change=step=>{e.step=step;e.t=0};
   if(e.step==='idle'){
    e.dir=x>e.a?1:-1;
    e.pose=k===3?[0,1,2,3,2,1][Math.floor(t/3)%6]:k===4?Math.floor(t/11)%2:0;
    e.b=k===3?128+10*Math.sin(t/19):floor;
    if(k===3||k===4)e.a=e.home+Math.sin(t/32)*(k===3?35:13);
    if(k===5&&x<arena.left-45)continue;
    if(t>35&&dist<[161,0,199,145,98,325][k]){
     change('warn');e.start=e.a;e.high=e.b;
    }
   }else if(e.step==='warn'){
    const duration=k===5?57:40;
    if(t<duration-10){
     e.dir=x>e.a?1:-1;
     e.aim=x;
    }
    e.pose=k===0?(t<14?1:2):k===3?Math.floor(t/2)%4:1;
    if(k===5&&e.hp===1){e.pose=Math.floor(t/6)%2;}
    if(k===5&&e.hp===1)e.b=205-80*clamp(t/36,0,1);
    if(t>=duration){
     e.target=clamp(e.aim,k===5?arena.left:e.home-(k===4?34:112),k===5?arena.right-16:e.home+(k===4?34:112));
     if(k===0)fire(e,0,e.dir*1.5,0);
     if(k===2)fire(e,1,e.dir*2.3,-2.1);
     change('strike');
    }
   }else if(e.step==='strike'){
    e.pose=k===0?3:k===3?[0,1,2,3,2,1][Math.floor(t/2)%6]:k===5&&e.hp===2?Math.floor(t/6)%2:2;
    if(k===5&&e.hp===2)e.b=205-22*arc(t,68);
    if(k===3||k===4||k===5&&e.hp!==2){
     const f=clamp(t/(k===4?14:26),0,1);
     e.a=e.start+(e.target-e.start)*f;
     if(k===3){e.b=e.high+(203-e.high)*f;e.angle=e.dir*.55}
     if(k===5&&e.hp===1){
      e.b=125+80*f;e.angle=e.dir*.45;
      if(t===26){for(const d of [-1,1])fire(e,2,d*2.6,0);burst(e.a,205,0xcfffff,22)}
     }
    }
    if(k===5&&e.hp===2&&dist<340){
     wind=e.dir*1.3;
     if(ground)x=clamp(x+wind,9,arena.right);
     if(t%4===0)burst(e.a+e.dir*t*2,175+t%27,0xb7f5ff,4);
    }
    if(t>=(k===5&&e.hp===2?68:k===5?38:k===3?26:20))change('stun');
   }else if(e.step==='stun'){
    e.pose=k===3?2:k===0?1:3;
    if(t>(k===5?112:60)){e.start=e.a;e.high=e.b;change('return')}
   }else if(e.step==='return'){
    e.a=e.start+(e.home-e.start)*t/38;
    e.b=e.high+((k===3?128:floor)-e.high)*t/38;
    e.pose=k===3?[0,1,2,3,2,1][Math.floor(t/3)%6]:k===5?Math.floor(t/5)%2:0;
    if(t>=38)change('idle');
   }
  }
  for(let i=shots.length-1;i>=0;i--){
   const s=shots[i];s.t++;s.a+=s.dx;
   if(s.kind===0)s.b+=.48*Math.cos(s.t/9);
   if(s.kind===1){
    s.dy+=.13;s.b+=s.dy;
    if(s.b>=213){s.b=212;s.dy=-3;burst(s.a,215,0xafffff,4)}
   }
   if(s.t>115||Math.abs(x-s.a)>370)shots.splice(i,1);
  }
 }
 function contact(prev){
  if(inv)return false;
  for(const s of shots)if(Math.abs(x-s.a)<13&&y>s.b-7&&y-24<s.b+7){
   shots.splice(shots.indexOf(s),1);enemyHit(guardian);return true;
  }
  for(const e of actors){
   if(!e.hp||Math.abs(x-e.home)>490||e.step==='return'||e.step==='under'||(e.k===1&&e.step!=='leap'))continue;
   const big=e===boss,top=e.b-e.h,stun=e.step==='stun';
   const reach=big&&e.step==='strike'&&e.hp!==2&&e.dir*(x-e.a)>0?39:big?21:14;
   if(Math.abs(e.a-x)>reach||y<top||y-23>e.b)continue;
   if(vy>0&&prev<=e.old+7&&(big?stun:e.k!==4||stun)){
    if(big){
     // Leave the landing area free while Lily bounces off the crown.
     e.home=e.a>arena.nest-50?arena.nest-120:arena.nest;
    }
    e.hp--;e.deadAt=clock;e.step='return';e.start=e.a;e.high=e.b;e.t=0;
    if(big)shots.length=0;
    y=top;vy=-7;ground=false;foot=null;grace=dash=0;
    burst(e.a,top,big?0xffadfb:0xffe482,18);beep(610);
    return false;
   }
   if(!stun){enemyHit(guardian);return true}
  }
  return false;
 }
 function sprite(key,i,a,b,w,h,anchor=.5){
  if(!sprites[used]){
   const s=scene.add.image(0,0,key,i);layer.add(s);sprites.push(s);
  }
  return sprites[used++].setTexture(key,i).setVisible(true).setOrigin(.5,anchor).setPosition(a,b)
   .setDisplaySize(w,h).setFlipX(false).setRotation(0).setAlpha(1).setTint(night?0xc8c8ff:0xffffff);
 }
 function draw(t){
  used=0;water.clear();foam.clear();
  const moon=shade.alpha;
  const shine=night?0x8eefff:0xfff5dc;
  for(let i=0;i<42*particleBudget;i++){
   const a=cam+((i*67+t*.73)%520)-20,b=220+i%17*3;
   water.fillStyle(shine,.34+.18*Math.sin(i+t/14)).fillRect(a,b,5+i%15,1);
  }
  for(const p of tiles){
   if(p.b<cam-12||p.a>cam+494)continue;
   const mid=p.a+p.w/2,k=p.k;
   if(p.base%1200===0&&p.base){
    const a=p.a+38,lit=x>=a||stops[checkpoint]>=a;
    water.fillStyle(0x542845).fillRect(a-1,159,3,47);
    for(let i=0;i<18;i++)water.fillStyle(lit?0xff6292:0xffdf92).fillRect(a+i,160+2*Math.sin(t/10+i/4),1,12-i*.35);
    if(lit)sprite('halo',undefined,a+9,165,34,34).setAlpha(.5);
   }
   if(p.gone){
    const dt=p.age-(k===1?180:46);
    if(dt<22)sprite('ribera',k,mid,p.h+dt*3,p.w,18).setRotation(dt*.06).setAlpha(1-dt/22);
    continue;
   }
   const h=p.h,w=p.w+(k===9?12:3);
   if(k===5){
    water.fillStyle(0x33c8fc,.7).fillRect(mid-23,h,46,235-h);
    for(let j=0;j<9;j++)water.fillStyle(shine,.84).fillRect(mid-21+j*5,h+((j*27-t*2+10000)%(235-h)+(235-h))%(235-h),2,8);
    sprite('ribera',11,mid,226,72,25+4*Math.sin(t/4));
   }
   if(k===6){
    sprite('ribera',6,mid,h-52,w+5,105,0);
    if(p.a%300===0){
     sprite('halo',undefined,p.a+11,h-35,55,55).setAlpha(.2+moon*.6);
     sprite('ribera',8,p.a+11,h-35,13,23).setRotation(.08*Math.sin(t/21));
    }
    for(let i=0;i<21;i++)foam.fillStyle(0xffc967).fillRect(p.a+i*w/21,h+11+9*Math.sin(Math.PI*i/21)+Math.sin(i*.2+t/9)*(p===foot?3:1),5,2);
   }else{
    const height=[20,32,53,25,23,26,0,14,0,83,76][k];
    const s=sprite('ribera',k,mid,h-[6,10,8,6,6,6,0,2,0,25,10][k],w,height,0);
    if(k===4)s.setRotation(.075*Math.sin(t/18+p.a));
    if((k===7&&p.age)||(k===1&&p.age>135))s.setTint(t%12<6?0xff8954:0xffdc99);
    if(k<5){
     water.fillStyle(shine,.85).fillEllipse(mid,225+Math.sin(t/11),w+9,4);
     if(k===3||k===4){
      const speed=k===3?1.5+.8*Math.cos(t/52):.65;
      for(let i=0;i<6;i++)water.fillStyle(shine,.65).fillRect(p.a-16+(t*speed+i*27)%123,229+i%3*3,6+i,1);
     }
     if(k===3)sprite('ribera',11,p.a+6,222,29,12+3*Math.sin(t/4));
     if(night)sprite('halo',undefined,mid,h,72,44).setTint(0x72fcff).setAlpha(.34);
    }
   }
  }
  for(const e of actors){
   if(Math.abs(e.a-cam-240)>300)continue;
   const k=e.k,age=clock-e.deadAt;
   if(!e.hp&&(!Number.isFinite(age)||age>=24))continue;
   if(k===1&&e.step!=='leap'){
    if(e.step==='warn')for(let j=0;j<5;j++)foam.lineStyle(1,shine).strokeCircle(e.home-e.dir*44+Math.sin(j*4)*9,232-(t+j*7)%29,2+j%3);
    continue;
   }
   if(k===1&&e.b>210)sprite('ribera',11,e.a,222,38,18);
   const width=[28,32,31,35,32,55][k],pulse=reduced?0:Math.sin(t/6);
   const fade=e.hp?0:age/24;
   if(k===5&&night&&!reduced)for(let i=0;i<5;i++){
    const q=(t+i*7)%35;
    foam.fillStyle(0xe4acff,1-q/35).fillRect(e.a-e.dir*(16+q*.6),e.b-17-i*6+q*.4,2,2);
   }
   if(e.step==='strike'&&k===3)for(let j=1;j<=4;j++)
    foam.fillStyle(0x50eaff,.8-j*.15).fillRect(e.a-e.dir*j*7,e.b-8-j*4,6,2);
   if(e.step==='strike'&&k===5&&e.hp===2)for(let j=0;j<9;j++){
    const u=e.a+e.dir*((t*5+j*31)%218);
    foam.fillStyle(shine,.75).fillRect(u,144+j*7,18,1);
   }
   const s=sprite('fauna',k*4+e.pose,e.a,e.b-15*Math.sin(fade*Math.PI),width*(1+.04*pulse)*(k===5&&e.pose===2?1.48:1),e.h+pulse,1);
   s.setFlipX(e.dir<0).setRotation(e.angle+fade*4).setAlpha(1-fade);
   if(e.step==='warn'||e.step==='stun'){
    const a=e.a,b=e.b-e.h-11;
    if(k===5&&e.hp!==2&&e.step==='warn'){
     const spot=clamp(e.aim??x,arena.left,arena.right-16);
     foam.fillStyle(0xff733a,.6).fillEllipse(spot,204,42,5);
     foam.fillStyle(0xfff799).fillTriangle(spot-5,190,spot+5,190,spot,196);
    }
    if(e.step==='warn')foam.fillStyle(0x53213a).fillRect(a-3,b-7,6,14).fillStyle(0xffda36).fillRect(a-1,b-6,3,7).fillRect(a-1,b+3,3,3);
    else for(let i=0;i<3;i++)foam.fillStyle(0xffde46).fillRect(a+12*Math.sin(t/8+i*2),b+3*Math.cos(t/8+i*2),4,3);
   }
  }
  for(const s of shots){
   if(s.kind===2)sprite('ribera',11,s.a,s.b,27,21).setFlipX(s.dx<0);
   else if(s.kind===1)sprite('ribera',5,s.a,s.b,12,8).setRotation(t/4);
   else foam.fillStyle(0xff8fe2,.68).fillCircle(s.a,s.b,8).lineStyle(1,0xffffff).strokeCircle(s.a,s.b,8).fillStyle(0xffffff).fillCircle(s.a-3,s.b-3,2);
  }
  for(let j=used;j<sprites.length;j++)sprites[j].visible=false;
  layer.bringToTop(foam);
  const label=$('guardian');
  label.hidden=!boss.hp||x<arena.left-45;
  if(!label.hidden){
   const hint=(boss.step==='stun'?'¡Salta sobre ella!':'Garza imperial')+'  '+'♥'.repeat(boss.hp)+'♡'.repeat(3-boss.hp);
   if(label.textContent!==hint)label.textContent=hint;
   for(let i=0;i<20;i++)foam.fillStyle(shine).fillRect(arena.right,205-(i*11+t)%202,2,4);
  }
  const next=x<6000?0:x<13200?1:2;
  if(zone!==next){zone=next;document.querySelector('footer b').textContent='02　'+['Nenúfares saltarines','A la deriva','Puente de las garzas'][zone]}
 }
 return {preload,build,bind,select,reset,surfaces,advance,landOn,contact,draw,get locked(){return boss.hp>0}};
})();
