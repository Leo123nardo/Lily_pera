'use strict';
const $=id=>document.getElementById(id);
const course=[[0,205,88],[125,178,58],[218,152,53],[311,178,48],[390,205,238],[665,190,58],[758,166,53],[851,142,48],[930,175,238],[1205,150,58],[1298,175,53],[1391,198,48],[1470,205,90]];
const poses=[[49,34,492,565],[702,34,500,565]];
const sheets={idle:['bosque-reposo',poses],hug:['bosque-rescate',poses],run:['bosque-carrera',[[30,84,566,450],[656,84,538,472]]],ouch:['bosque-golpe',[[146,81,619,762]]],
 meadow:['pradera-sprites',[[14,90,392,234],[420,59,403,288],[840,90,400,264],[40,461,350,306],[449,474,358,289],[893,475,311,276],[29,943,375,234],[459,876,332,314],[861,950,363,228]]],
 wings:['vuelo',Array.from({length:4},(_,i)=>[i*256,1280,256,256])]};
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
function panel(title,text,button){
 inputs.clear();$('panel').hidden=false;document.querySelector('h1').textContent=title;
 $('msg').textContent=text;$('go').hidden=false;$('go').textContent=button;$('reset').hidden=mode!=='pause';
}
function play(){
 if(!scene||mode==='loading')return;
 if(window.AudioContext){ac??=new AudioContext();ac.resume()}
 document.activeElement?.blur()
 if(mode!=='pause')reset();
 mode='play';$('panel').hidden=true;$('pause').textContent='Ⅱ';acc=0;
}
function pause(){
 if(mode==='pause')return play();
 if(mode!=='play')return;
 mode='pause';$('pause').textContent='▶';panel('Pausa',score+' de 9 corazones · Punto de control '+(checkpoint/4+1),'Continuar');
}
$('go').onclick=play;$('reset').onclick=()=>{mode='start';play()};$('pause').onclick=pause;
$('moon').onclick=()=>{night=!night;$('moon').textContent=night?'☀ Día':'☾ Noche'};
$('sound').onclick=()=>{fx=!fx;$('sound').textContent=fx?'♪ Sí':'♪ No';beep(510)};
function press(id,k){
 if(mode!=='play')return;
 inputs.set(id,k);
 if(k==='jump')queue=8;
 if(k==='dash'&&!cool){face=Number(down('right'))-Number(down('left'))||face;dash=9;cool=58;vy=0;beep(240)}
}
const keys={KeyA:'left',KeyD:'right',ArrowLeft:'left',ArrowRight:'right',Space:'jump',ArrowUp:'jump',KeyW:'jump',ShiftLeft:'dash',ShiftRight:'dash',KeyX:'dash'};
window.addEventListener('keydown',e=>{
 if(e.code==='Space'&&e.target.tagName==='BUTTON'&&mode!=='play')return;
 if(e.code==='Escape'&&!e.repeat)pause();
 if(!keys[e.code])return;
 e.preventDefault();if(e.repeat)return;
 if(e.code==='Space'&&mode!=='play')play();else press(e.code,keys[e.code]);
});
window.onkeyup=e=>inputs.delete(e.code);
for(const b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);b.classList.add('held');press(e.pointerId,b.dataset.key)};
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{inputs.delete(e.pointerId);b.classList.remove('held')};
}
window.onblur=()=>{inputs.clear();if(mode==='play')pause()};
function preload(){
 this.load.on('progress',p=>$('msg').textContent='Entrando al bosque · '+Math.floor(100*p)+'%');
 this.load.on('loaderror',()=>this.failed=true);
 for(const [k,[file]] of Object.entries(sheets))this.load.image(k,'../'+file+'.png');
 this.load.image('day','../pradera.png');this.load.image('night','../pradera-luna.png');
}
function create(){
 if(this.failed){$('msg').textContent='Faltan imágenes. Recarga la página.';return}
 scene=this;
 for(const [k,[,frames]] of Object.entries(sheets))frames.forEach((box,i)=>this.textures.get(k).add(i,0,...box));
 sky=this.add.image(0,-28,'day').setOrigin(0).setDisplaySize(1060,596);
 shade=this.add.image(0,-28,'night').setOrigin(0).setDisplaySize(1060,596).setAlpha(0);
 const halo=this.textures.createCanvas('halo',96,96),c=halo.context,g=c.createRadialGradient(48,48,0,48,48,48);
 g.addColorStop(0,'#fff7acaf');g.addColorStop(1,'#ffac4200');c.fillStyle=g;c.fillRect(0,0,96,96);halo.refresh();
 world=this.add.container(0,0).setScale(2);
 const heart=this.textures.createCanvas('heart',15,14),pen=heart.context;
 ['..####...####..','.######.######.','###############','###############','###############','.#############.','..###########..','...#########...','....#######....','.....#####.....','......###......','.......#.......'].forEach((row,j)=>[...row].forEach((v,i)=>{
 if(v==='#'){pen.fillStyle=j<2||i===row.indexOf('#')||i===row.lastIndexOf('#')?'#802047':j<5?'#ff89af':'#f02f68';pen.fillRect(i,j,1,1)}
 }));pen.fillStyle='white';pen.fillRect(3,2,3,2);heart.refresh();
 course.forEach(([a,b,w],i)=>{
 const n=Math.ceil(w/88),id=[0,1,2,0,0,2,1,0,0,1,2,1,0][i],h=w/n*.59;
 for(let j=0;j<n;j++)img(a+j*w/n,b-h*[.26,.35,.21][id],'meadow',id).setOrigin(0).setDisplaySize(w/n+1,h);
 if(i%4)hearts.push({a:a+w/2,b:b-29,s:img(a+w/2,b-29,'heart'),light:img(a+w/2,b-29,'halo').setDisplaySize(34,34)});
 else if(i&&i<12){world.add(this.add.rectangle(a+21,b-16,2,32,0x674059));img(a+21,b-32,'heart').setScale(.72)}
 });
 for(const [type,i,offset,phase] of [[0,2,27,31],[2,3,35,8],[1,4,146,88],[2,7,29,63],[1,8,142,27],[0,10,26,52],[2,11,24,120]]){
 const [a,b]=course[i];enemies.push({type,home:a+offset,b,phase,s:img(a,b,'meadow',3),warn:this.add.text(0,0,'!',{font:'bold 13px Arial',color:'#ffec68',stroke:'#42223d',strokeThickness:3}).setOrigin(.5)});world.add(enemies.at(-1).warn)
 }
 glow=img(0,0,'halo').setDisplaySize(90,90);
 shadow=this.add.ellipse(0,0,23,4,0x391633,.35);world.add(shadow);
 player=img(0,0,'idle',0).setOrigin(.5,1);leo=img(1519,205,'idle',1).setOrigin(.5,1);
 for(let j=0;j<40;j++){const s=this.add.rectangle(0,0,5,3,0xffadc6);world.add(s);pool.push(s.setVisible(false))}
 if(!reduced)for(let j=0;j<55;j++)motes.push(this.add.rectangle(0,0,3+j%5,2+j%4,0xffaace));
 this.game.canvas.parentElement.prepend(this.game.canvas);
 reset();mode='start';panel('Pradera de cerezos','Encuentra a Leo y reúne los nueve corazones. Salta sobre los enemigos y usa ⚡ para cruzar los huecos.','Empezar');
}
function img(a,b,key,i){const s=scene.add.image(a,b,key,i);world.add(s);return s}
function spawn(){
 x=course[checkpoint][0]+38;y=course[checkpoint][1];vx=vy=dash=cool=queue=land=0;ground=true;grace=6;face=1;inv=65;cam=clamp(x-133,0,1080)
}
function reset(){
 clock=score=checkpoint=finish=acc=0;life=3;spawn();
 for(const e of enemies){e.dead=false;e.dir=null;e.s.visible=true;e.warn.visible=false}
 for(const h of hearts){h.s.visible=h.light.visible=true}
 pool.forEach(s=>s.visible=false);hud()
}
function hud(){$('life').textContent='♥'.repeat(life)+'♡'.repeat(3-life);$('count').textContent='♡ '+score+' / 9'}
function burst(a,b,color,n=8){
 if(reduced)return;
 for(const s of pool){if(!s.visible){s.setPosition(a,b).setVisible(true).setFillStyle(color);s.dx=Math.random()*4-2;s.dy=-Math.random()*3;s.ttl=24;if(!--n)break}}
}
function patrol(e){
 const {type:k,b,home,s,phase}=e,f=clock+phase,p=f%180;
 let a=home,h=b-10,warn=false,guard=false,hit=false;
 if(k===0){
 const q=f%100;warn=q>=81;a+=10*Math.sin(f/18);h-=34*Math.max(0,Math.sin(q*Math.PI/50));
 }else if(k===1){
 guard=p<64;warn=p>151;
 a+=guard?-48*Math.cos(Math.PI*p/64):48*Math.cos(Math.PI*(p-64)/116);
 }else{
 if(p===108||e.dir==null)e.dir=x<home?-1:1;
 warn=p>=80&&p<108;hit=p>=108;
 const dive=hit?Math.sin(Math.PI*(p-108)/72):0;
 a+=16*Math.sin(f/28)+e.dir*dive*47;h=b-66+10*Math.sin(f/16)+dive*51;
 }
 s.setPosition(a,h).setFlipX(k===2?(hit?e.dir<0:x<a):x>a);
 if(k===2)s.setTexture('wings',[0,1,2,3,2,1][Math.floor(f/3)%6]).setDisplaySize(28,28);
 else s.setTexture('meadow',3+k+(guard||warn&&!k?3:0)).setDisplaySize(24,guard?22:warn?16:20);
 s.rotation=guard?f*.19:0;e.warn.setPosition(a,h-19).setVisible(warn);
 e.guard=guard;
}
function tick(){
 clock++;
 for(const s of pool)if(s.visible){s.x+=s.dx;s.y+=s.dy;s.dy+=.14;s.alpha=--s.ttl/24;if(!s.ttl)s.visible=false}
 if(mode==='hurt'){if(!--finish){if(!life){mode='lost';panel('Otro intento','Conseguiste '+score+' de 9 corazones.','Volver a jugar')}else{spawn();mode='play'}}return}
 if(mode==='hug'){if(!--finish){mode='win';panel('¡Juntos otra vez!',score+' de 9 corazones · Pradera completada','Jugar de nuevo')}return}
 for(const e of enemies)if(!e.dead)patrol(e);
 const dir=+down('right')-+down('left');
 if(inv)inv--;if(cool)cool--;if(land)land--;
 if(ground)grace=6;else if(grace)grace--;
 if(dir&&!dash)face=dir;
 if(queue&&grace&&!dash){vy=-8;grace=queue=0;ground=false;beep(380);burst(x,y,0xffcbe2,4)}
 if(queue)queue--;
 const prev=y;
 if(dash){vx=face*5.7;vy=0;dash--;burst(x,y-8,0xffbed6,1)}
 else{
 vx+=(dir*2.65-vx)*(ground ? .43 :.24);
 vy=Math.min(10,vy+(vy<0&&!down('jump') ? .76 :.39));
 }
 x=clamp(x+vx,9,1551);y+=vy;
 let on=false;
 for(const [a,b,w] of course)if(prev<=b&&y>=b&&x>a-5&&x<a+w+5&&vy>=0){
 if(!ground&&vy>2){land=6;burst(x,b,0xffbad8,4)}
 y=b;vy=0;on=true;break
 }
 ground=on;
 if(on)for(const i of [4,8])if(checkpoint<i&&x>=course[i][0]&&y===course[i][1]){
 checkpoint=i;burst(course[i][0]+21,y-32,0xffec91,16);beep(690)
 }
 cam+=(clamp(x-158+vx*9,0,1080)-cam)*.09;
 for(const h of hearts)if(h.s.visible&&Math.hypot(x-h.a,y-15-h.b)<20){
 h.s.visible=h.light.visible=false;score++;hud();burst(h.a,h.b,0xffdd64,13);beep(680+score*36)
 }
 if(y>281)return damage();
 for(const e of enemies)if(!e.dead&&!inv&&Math.abs(x-e.s.x)<15&&y>=e.s.y-10&&y-27<=e.s.y+8){
 if(!e.guard&&vy>0&&prev<=e.s.y-3){
 e.dead=true;e.warn.visible=e.s.visible=false;vy=-6.5;ground=false;grace=0;burst(e.s.x,e.s.y,0xffb4ad,14);beep(280)
 }else return damage()
 }
 if(on&&x>=1494){mode='hug';finish=94;x=1493;face=1;vx=0;burst(1506,168,0xff7399,25);beep(810,.35)}
}
function damage(){life--;hud();mode='hurt';finish=42;inputs.clear();beep(98,.3);burst(x,y-14,0xff5786,16)}
function update(now,dt){
 if(!player)return;
 if(mode==='pause'&&night===Boolean(Math.round(shade.alpha))&&Math.abs(shade.alpha-Number(night))<.01)return;
 const playing=mode==='play'||mode==='hurt'||mode==='hug';
 if(playing){
 acc+=Math.min(100,dt);
 while(acc>=1000/60){acc-=1000/60;tick();if(mode==='win'||mode==='lost')break}
 }else if(mode==='start')for(const e of enemies)patrol(e);
 const close=mode==='hug'||mode==='win',hurt=mode==='hurt'||mode==='lost',moving=!close&&(!ground||Math.abs(vx)>.4);
 const f=mode==='start'?now*.06:clock;
 const bob=reduced?0:Math.sin(f/16)*.85;
 const key=hurt?'ouch':moving?'run':close||f%158<7?'hug':'idle';
 const pose=moving&&!hurt?(ground?Math.floor(clock/6)%2:+(vy>1)):0;
 player.setTexture(key,pose).setFlipX(face<0);
 const height=(hurt?35:moving?30:34+bob)-(land&&!hurt?land*.6:0);
 player.setDisplaySize(height*player.frame.width/player.frame.height,height);
 player.setPosition(x-(moving?4:2)*face,y-(hurt?12*Math.sin(finish/42*Math.PI):0));
 player.rotation=hurt?face*.25:moving?clamp(vy*.024,-.2,.2)*face:0;
 player.alpha=inv>0&&inv<60&&life<3&&clock%8<4 ? .58 :1;
 leo.setTexture(close||(f+45)%164<8?'hug':'idle',1).setDisplaySize(30,34-bob);
 shadow.setPosition(x,y).setVisible(ground);glow.setPosition(x,y-14).setAlpha(shade.alpha*.55);
 world.x=-Math.round(cam*2);sky.x=shade.x=-cam*.09;
 shade.alpha+=((+night)-shade.alpha)*Math.min(1,dt/270);
 for(const h of hearts){h.s.y=h.light.y=h.b+(reduced?0:3*Math.sin(f/16+h.a));h.light.alpha=.42+.16*Math.cos(f/13+h.a)}
 motes.forEach((m,i)=>{
 const near=i%3===0;
 m.x=((i*97+f*(near ? .52 :.23)-cam*(near?2.28:.48))%1030+1030)%1030-30;
 m.y=(i*83+f*(near ? .52 :.22)+15*Math.sin(i+f/45))%580;
 m.rotation=i+f/33;m.alpha=.55+.25*Math.sin(i+f/22);
 m.fillColor=night?0xffef88:0xffacd7;
 });
 $('fill').style.width=Math.min(100,x/15)+'%';$('boost').style.opacity=cool ? .4 :1;
}
new Phaser.Game({type:Phaser.AUTO,parent:'stage',width:960,height:540,backgroundColor:'#291833',pixelArt:true,roundPixels:true,audio:{noAudio:true},input:{touch:false,keyboard:false},scene:{preload,create,update}});
