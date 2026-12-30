'use strict';
// All durations use simulation ticks, including the HUD countdown.
const powers={shield:false,wings:0,fairy:false,spent:false,rescue:null};
const drops=[],items=[
 ['shield','Escudo de pétalos',0xff88b9,[345,2790,5780,7690,10000,12360,13943,16110,18098]],
 ['wings','Alas de cerezo',0xffc3ea,[825,3050,6020,7550,10760,13520,15820]],
 ['fairy','Mariposa guardiana',0x65faff,[905,4130,7370,10495,13595,14810,15945]]
];
let lastSafe,magic,orb,plumes,guide,aura,shieldStart,jumpStart;
function makeArt(){
 const {sin,cos,PI,round,abs}=Math,T=2*PI;
 const mix=(a,b,t)=>a+(b-a)*t;
 let c;
 function tile(key,w,h,draw){
  const tex=scene.textures.createCanvas(key,w,h);
  c=tex.context;draw();tex.refresh();
 }
 function rect(x,y,w,h,k){c.fillStyle=k;c.fillRect(round(x),round(y),round(w),round(h))}
function line(x,y,a,b,k,r=1){let d=Math.ceil(Math.max(abs(x-a),abs(y-b)))||1;for(let i=0;i<=d;i++)rect(mix(x,a,i/d),mix(y,b,i/d),r,r,k)}
function shine(x,y,r,col='#fff5aa'){rect(x-r,y,2*r+1,1,col);rect(x,y-r,1,2*r+1,col);rect(x-1,y-1,3,3,'white')}
function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');rect(x-r,y-r,2*r,2*r,g)}

 function flower(x,y,r){for(let j=0;j<5;j++){let a=T*j/5;let u=x+r*cos(a),v=y+r*sin(a);rect(u-2,v-2,5,5,'#9c2251');rect(u-1,v-2,3,4,'#ff8aaf');rect(u-1,v-2,2,2,'#fff1d6')}rect(x-1,y-1,3,3,'#ffcd40')}

 const wing=[
'   wwwww','  wpppppwwww','  wphhhpppppwww','   wpphhhhhhpppww','   wpwpppphhhhhhpww','    wpwbbpppphhhhhpw','    wpbwwbbppphhhhpww','     wpbbwwbbpphhhhhpw','     wpppppwwbbphhhhpw','      wwwppppwwbphhhhpw','     wpppwwppppwbphhhpw','    wphhpppwwpppwbphhpw','    wphhhppppwwppwbphpw','    wphhhhhhpppwwpwbppw','     wpppphhhhpppwwbppw','      wwwpppphhhhppwwpw','         wwwpppphhppwpw','            wwwppppppww','               wwwpppww','                  wwww'];
const fairy=[
' wwwww','wphhhpwww','wphhhhhhpw','wpphbbbhhpw',' wphpbbbphpw',' wphhpbbbhpw','  wphhpbbbpw','   wpphppbbpw','    wwpphpbpw','      wwpphpw','   wwwppwwpww','  wphhhhppwww',' wphhbbhhpww',' wphbbbhpww',' wphhhhpww','  wpppww','   www'];
function shape(arr,x,y,sx,sy,blue){
 const pal=blue?{w:'#292163',p:'#5964ea',b:'#f9ffff',h:'#57edff'}:{w:'#962b62',p:'#ff82ab',b:'#f54980',h:'#fff8db'};
 arr.forEach((row,j)=>[...row].forEach((key,i)=>{if(key!==' ')rect(x+(i-rowMax)*(sx),y+(j-arr.length+1)*sy,Math.sign(sx)*Math.ceil(abs(sx)),Math.ceil(sy),pal[key])}));
}
let rowMax=22;
function wings(x,y,f){
 rowMax=22;
 glow(x,y,29,'#ff73acaf');
 shape(wing,x+6,y-3,1.1,.88+f*.64,false);
 shape(wing,x-1,y,1.54,.5+f*1.1,false);
 flower(x-3,y,4);
}
function moth(x,y,t){
 rowMax=12;let width=.32+.68*abs(sin(t*.37));glow(x,y,34,'#64efffd4');
 for(let k of [-1,1]){shape(fairy,x,y+7,width*k*1.55,1.37,true);line(x,y,x+5*k,y-9,'#332569');rect(x+5*k-1,y-10,3,3,'#fffbb4')}
 rect(x-2,y-5,5,12,'#30235b');rect(x-1,y-4,3,9,'#fff488');shine(x,y-2,2);
 for(let i=0;i<3;i++)shine(x+24*cos(t*.06+i*2),y+14*sin(t*.06+i*2),1,'#84ffff')
}

 tile('shield',32,32,()=>{
  for(let j=0;j<12;j++){
   const a=j*T/12,u=16+10*cos(a),v=16+10*sin(a);
   rect(u-3,v-3,6,6,'#752348');rect(u-2,v-2,4,4,'#ff95ba');rect(u-1,v-2,2,2,'#fff0da');
  }
  flower(16,16,5);shine(16,16,2);
 });
 tile('wings',52,34,()=>{
  for(const d of [-1,1])shape(wing,26,24,d,1,false);
  flower(26,24,4);
 });
 tile('fairy',52,44,()=>moth(26,24,4));
 tile('bonus',25,23,()=>{
  const rows=['  ooooo     ooooo  ',' oogyyyo   oyyygoo ','ogywwwyyo oyyyyyygo','ogwwyyyyyoyyyyyyygo','oywyyyyyyyyyyyyyygo','oyyyyyyyrrryyyyyygo','ogyyyyyyrwryyyyyygo',' ogyyyrrrwrrryyygo ',' ogyyyrwwwwwryyygo ','  ogyyrrrwrrryygo  ','   ogyyyrwryyygo   ','    ogygrrrgygo    ','     orgggggro     ','      orgggro      ','       orgro       ','        oro        ','         o         '];
  const colors={o:'#632044',g:'#ff981a',y:'#ffdd38',r:'#be4724',w:'#fffce5'};
  rows.forEach((row,j)=>[...row].forEach((v,i)=>{if(colors[v])rect(i+3,j+3,1,1,colors[v])}));
  shine(5,6,2);shine(21,14,1);
 });
 for(let i=0;i<8;i++){
  tile('flight'+i,54,44,()=>wings(43,39,.5+.48*sin(T*i/8)));
  tile('guide'+i,56,44,()=>moth(28,23,i*PI/(8*.37)));
 }
 tile('ring',64,64,()=>{
  for(let j=0;j<180;j++){
   const a=j*T/180,u=32+26*cos(a),v=32+26*sin(a);
   rect(u-1,v-1,3,3,'#d93f778c');rect(u,v,2,2,j%47<25?'#fff7cd':'#ff9cc0');
  }
  for(let j=0;j<12;j++){
   const a=j*T/12,u=32+26*cos(a),v=32+26*sin(a);
   if(j%4===0)flower(u,v,3);
   else{line(u,v,u+3*cos(a),v+3*sin(a),'#ff95b9',3);rect(u,v,2,2,'#fff0e8')}
  }
 });
}
function createPowers(){
 makeArt();
 for(const [key,label,color,sites] of items){
  const badge=document.createElement('span');
  badge.id='power-'+key;badge.title=label;badge.hidden=true;
  const icon=document.createElement('img');
  icon.src=scene.textures.get(key).getSourceImage().toDataURL();icon.alt=label;
  badge.append(icon,document.createTextNode(''));$('powers').append(badge);
  for(const a of sites){
   const b=surfaceY(a,belowAt(a,0))-24;
   drops.push({a,b,key,color,light:img(a,b,'halo').setTint(color).setDisplaySize(46,46),
    s:img(a,b,key).setScale(key==='shield' ? .8:.61)});
  }
 }
}
function createMagic(){
 aura=img(0,0,'halo').setDisplaySize(82,82);
 orb=img(0,0,'ring');plumes=img(0,0,'flight0').setOrigin(43/54,39/44);
 guide=img(0,0,'guide0');magic=scene.add.graphics();world.add(magic);
}
function powerHud(){
 for(const [key] of items){
  const el=$('power-'+key);
  el.hidden=!powers[key];
  if(key==='wings'){
   const seconds=Math.ceil(powers.wings/60)+' s';
   if(el.lastChild.data!==seconds)el.lastChild.data=seconds;
  }
 }
}
function resetPowers(){
 Object.assign(powers,{shield:false,wings:0,fairy:false,spent:false,rescue:null});
 for(const d of drops)d.light.visible=d.s.visible=true;
 shieldStart=jumpStart=-100;powerHud();
}
function takePowers(){
 for(const d of drops){
  if(!d.s.visible||Math.abs(x-d.a)>18||Math.abs(y-15-d.b)>22)continue;
  if(d.key==='wings')powers.wings=900;
  else if(powers[d.key])continue;
  else powers[d.key]=true;
  if(d.key==='shield')shieldStart=clock;
  d.s.visible=d.light.visible=false;
  burst(d.a,d.b,d.color,13);beep(830,.18);powerHud();
 }
}
function enemyHit(e){
 if(!powers.shield)return damage();
 powers.shield=false;inv=80;respawning=true;powerHud();
 burst(x,y-16,0xff94bd,26);beep(465,.24);
 if(e===guardian)return;
 e.wave=0;
 if(e.type===2)recoverBee(e);
 else {
  enter(e,'stun',60);
  e.recoil=safeTarget(e.a,e.a+(e.a<x?-18:18));
 }
}
function rememberSafe(){
 if(!ground)return;
 powers.spent=false;
 if(foot){
  if(!foot.weak&&(!river||![3,5].includes(foot.k)))lastSafe={a:clamp(x,foot.a+8,foot.b-8),p:foot};
 }else if(floorMap[Math.round(x)-8]<300&&floorMap[Math.round(x)+8]<300)lastSafe={a:x,p:null};
}
function beginRescue(){
 powers.fairy=false;powerHud();
 powers.rescue={a:x,b:y,age:0};
 inputs.clear();queue=grace=dash=vy=vx=0;foot=null;ground=false;
 burst(x,y-14,0x8ceaff,16);beep(740,.3);
}
function carry(){
 const r=powers.rescue,t=++r.age/(reduced?24:96);
 const target=river?(lastSafe.p?.h??205):surfaceY(lastSafe.a,lastSafe.p);
 const p=clamp((t-.13)/.87,0,1),ease=p*p*(3-2*p);
 x=r.a+(lastSafe.a-r.a)*ease;
 y=r.b+(target-r.b)*ease-84*Math.sin(Math.PI*p);
 cam+=(clamp(x-210,0,cameraEnd)-cam)*.1;
 if(t>=1){
  powers.rescue=null;ground=true;foot=lastSafe.p;land=6;grace=6;inv=100;
  powers.spent=false;respawning=true;cool=0;inputs.clear();
  burst(x,y-35,0x8ceaff,18);beep(965);
 }
}

function drawPowers(f){
 const t=reduced?0:f,r=powers.rescue,active=mode==='play'||mode==='pause';
 magic.clear();
 for(const d of drops){
  if(!d.s.visible||Math.abs(d.a-cam-240)>275)continue;
  const phase=t*.078+d.a;
  d.light.y=d.s.y=Math.round(d.b+3*Math.sin(phase));
  d.light.alpha=(night?.84:.53)+.14*Math.sin(phase);
  if(!reduced){
   const u=Math.round(d.a+15*Math.cos(phase)),v=Math.round(d.s.y+12*Math.sin(phase));
   magic.fillStyle(0xfffdda,.9).fillRect(u-2,v,5,1).fillRect(u,v-2,1,5);
  }
 }
 orb.visible=active&&powers.shield;
 if(orb.visible)orb.setPosition(x,y-16).setRotation(t*.025)
  .setScale(reduced?1:Math.min(1,.4+(clock-shieldStart)*.06)+.025*Math.sin(t*.13));
 plumes.visible=active&&!ground&&powers.spent&&!r;
 if(plumes.visible){
  const frame=reduced?2:Math.floor((clock-jumpStart)/3)%8;
  plumes.setTexture('flight'+frame).setFlipX(face<0).setOrigin(face<0?11/54:43/54,39/44)
   .setPosition(x-face*7,y-13).setScale(.76);
  if(!reduced)for(let j=0;j<8;j++){
   const age=(t+j*3)%24;
   magic.fillStyle(j%2?0xff87c0:0xfffdda,1-age/24)
    .fillRect(Math.round(x-face*(14+age)),Math.round(y-19+age*.7+6*Math.sin(j*5+t*.09)),3,2);
  }
 }
 guide.visible=active&&(powers.fairy||!!r);
 if(guide.visible){
  const dive=r?Math.min(1,r.age/12):0;
  const u=x-face*(1-dive)*(35+4*Math.cos(t*.05)),v=y-39+4*Math.sin(t*.11)-dive*6;
  guide.setTexture('guide'+(reduced?4:Math.floor(t/(r?2:3))%8)).setPosition(u,v).setScale(.58+.27*dive);
  if(r)for(let j=0;j<12;j++){
   const age=(t+5*j)%30;
   magic.fillStyle(0xa1ffff,1-age/34).fillRect(Math.round(u+Math.sin(j*3.9+t*.12)*13),Math.round(v+age),2,2);
  }
 }
 aura.visible=orb.visible||plumes.visible||!!r;
 if(aura.visible)aura.setPosition(x,y-17).setTint(r?0x60ecff:0xff7cb5).setAlpha(night?.28:.14);
}
