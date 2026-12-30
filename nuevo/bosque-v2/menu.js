'use strict';
const $=id=>document.getElementById(id);
const names=['Pradera de cerezos','Río de los cerezos','Colinas de flores','Puentes del viento','Gruta de cristal','Jardín de hongos','Cascadas escondidas','Bosque de luciérnagas','Ruinas del corazón','El camino hacia Leo'];
const prizes=[
 ['Noche de luna','globo-luna',0],['Pétalos','shield',0],['Polvo de oro','bonus',3],['Brisa azul','fairy',6],['Alas rosadas','wings',9],['Corazones','heart',9]
];
const trails=[0,0xffa7c7,0xffdf54,0x58edff,0xf48fff,0xff3763];
let screenId='loading',place=0,selected=2,best=0,trail=1;
function saveMenu(){
 try{localStorage.setItem('cerezos.demo.menu',JSON.stringify({night,fx,best,trail,look,dog}))}catch{}
}
function initMenu(){
 try{
  const data=JSON.parse(localStorage.getItem('cerezos.demo.menu'))||{};
  look=[0,1,2].includes(data.look)?data.look:-1;dog=data.dog===true;night=data.night===true;fx=data.fx!==false;
  if(Number.isInteger(data.best))best=clamp(data.best,0,9);
  if(Number.isInteger(data.trail)&&prizes[data.trail]?.[2]<=best)trail=Number(data.trail);
 }catch{}
 $('sound').textContent=fx?'♪ Sí':'♪ No';theme();
}
function theme(){
 document.body.classList.toggle('moon',night);
 $('moon').textContent=night?'☀ Día':'☾ Noche';
 $('moon').setAttribute('aria-pressed',night);
 $('moon').setAttribute('aria-label',night?'Volver al día':'Activar Noche de luna');
}
function recordHearts(){
 if(score>best){best=score;saveMenu()}
}
const scenes=['pradera','rio','colinas','viento','gruta','jardin','cascadas','luciernagas','ruinas','camino-leo'];
const outfits=[
 ['Lily Rayitas',0],['Pañuelo rojo',0],['Moño de corazón',0],['Leo Chihuahua',0],
 ['Polvo de oro',3],['Brisa azul',6]
];
const handbook=[
 ['Escudo de pétalos','Bloquea un golpe enemigo','shield'],
 ['Alas de cerezo','Doble salto por 15 s','wings'],
 ['Mariposa guardiana','Te salva de una caída','fairy'],
 ['Corazón dorado','Una vida extra, hasta 5','bonus']
];
let power=1,look=-1,dog=false,ribbon;
function makeRibbon(){
 const tex=scene.textures.createCanvas('bow',17,11),c=tex.context;
 const rows=[' oooo       oooo ',' ophhoo   oohhpo ',' ophpppoooppphpo ',' opppooyyyoooppo ',' opppoyyryyopppo ',' orrooyrrryoorro ',' ooooroyryoroooo ','   orpooyoo pro  ','  orppo   oppro  ',' orooo     oo oro',' oo           oo '];
 rows.forEach((row,j)=>[...row].forEach((ch,i)=>{
  if(ch===' ')return;
  c.fillStyle={o:'#48142f',p:'#f84286',h:'#ffd8dc',r:'#c61e47',y:'#ffda58'}[ch];
  c.fillRect(i,j,1,1);
 }));
 tex.refresh();
 const scarf=scene.textures.createCanvas('scarf',17,11),g=scarf.context;
 ['ooo          oooo','orroooooooooorpo ',' oppppppppppppo  ',' orrrrrrrrrrro   ','  orpppppppro    ','  orrpppppro     ',' oroorrppro      ','oro  orrro       ','oo    oro        ','       o         '].forEach((row,j)=>[...row].forEach((ch,i)=>{
  if(ch===' ')return;
  g.fillStyle={o:'#411326',p:'#ff4358',r:'#b51a3b'}[ch];g.fillRect(i,j,1,1);
 }));
 scarf.refresh();
 ribbon=img(0,0,'bow').setVisible(false);
}
function costume(texture,lily,close,hurt,h){
 ribbon.visible=false;
 if(look===0){
  const running=texture==='motion'&&lily!==13;
  const key=close?'cuddle':hurt?'ouch':running?'stride':'dress';
  const frame=running?(ground?Math.floor(stridePhase/13)%2:Number(vy>0)):0;
  player.setTexture(key,frame);
  player.setDisplaySize(h*player.frame.width/player.frame.height,h);
 }else if(look===1||look===2){
  const running=texture==='motion'||texture==='transition';
  const height=player.displayHeight;
  ribbon.setTexture(look===1?'scarf':'bow').setVisible(true).setAlpha(player.alpha)
   .setPosition(player.x+face*player.displayWidth*(running?.13:.09),player.y-height*(running?.39:.34))
   .setFlipX(face<0).setRotation(player.rotation).setDisplaySize(height*.46,height*.31);
 }
 if(dog){
  leo.setTexture(close?'cuddle':'dress',1);
  leo.displayWidth=leo.displayHeight*leo.frame.width/leo.frame.height;
 }
}
function icon(k){
 const url=k==='globo-luna'?'../globo-luna.png':scene.textures.get(k).getSourceImage().toDataURL();
 return '<img alt="" src="'+url+'">';
}
function choice(id,label,cls=''){
 return '<button id="'+id+'" class="'+cls+'">'+label+'</button>';
}
// Four native-size regions of the supplied illustration. Buttons share the same coordinates.
function hit(id,label,a,b,w,h,attrs='',content=''){
 return '<button id="'+id+'" aria-label="'+label+'" style="left:'+a/4.26+'%;top:'+b/3.9+'%;width:'+w/4.26+'%;height:'+h/3.9+'%" '+attrs+'>'+content+'</button>';
}
function painting(a,b,w,h){
 return 'background-image:url(refugio.png);background-size:'+173200/w+'% '+41500/h+'%;background-position:'+100*a/(1732-w)+'% '+100*b/(415-h)+'%';
}
function levelPage(start){
 const next=(place+1)%names.length,prev=(place+names.length-1)%names.length;
 let html=hit('back','Volver',5,3,57,53)+hit('prev','Nivel anterior',0,174,43,66)+hit('next','Nivel siguiente',383,174,43,66);
 for(const [i,a,id] of [[prev,30,'leftCard'],[place,119,place?'locked':'go'],[next,293,'rightCard']]){
  const center=i===place;
  const card=place?'<span class="postcard" style="background-image:url(../'+scenes[i]+'.png)">'+(i?'<b class="lock"></b>':'▶')+'</span>':'';
  html+=hit(id,names[i]+(i?' · Próximamente':' · '+start),a,center?128:142,center?169:96,center?176:139,'data-level="'+i+'"',card);
 }
 if(place)html+='<strong class="sceneName">'+names[place]+'</strong><span class="soon">'+(place+1)+' / 10 · Próximamente</span>';
 else html+=hit('dots','Siguiente nivel',155,311,99,43);
 return html;
}
function collectionPage(){
 const [name,need]=outfits[selected],active=selected===3?dog:selected<3?look===selected:trail===selected-2;
 const desc=need>best?'♥ '+best+' / '+need:active?'Desequipar':'Equipar';
 let html='';
 for(let i=0;i<6;i++){
  const [title,n]=outfits[i],chosen=selected===i;
  const cover=i===2&&!chosen?'<i class="plainBow">'+icon('bow')+'</i>':i>=4&&best>=n?icon(prizes[i-2][1]):'';
  html+=hit('slot'+i,title,214+(i%2)*97,77+Math.floor(i/2)*73,89,67,
   'data-slot="'+i+'" aria-pressed="'+chosen+'"',cover);
 }
 if(selected!==2){
  let preview=selected<4?'':icon(prizes[selected-2][1]);
  if(selected<4){
   const [a,b,w,h]=[[49,650,492,575],[49,34,492,565],[],[702,650,419,575]][selected];
   const image=scene.textures.get('dress').getSourceImage();
   preview='<i class="model" style="aspect-ratio:'+w+'/'+h+';background-size:'+100*image.width/w+'% '+100*image.height/h+'%;background-position:'+100*a/(image.width-w)+'% '+100*b/(image.height-h)+'%"></i>';
  }
  if(selected===1)preview+='<div style="position:absolute;left:44%;top:53%;width:36%">'+icon('scarf')+'</div>';
  html+='<div class="dressing">'+preview+'<strong>'+name+'</strong></div>';
 }
 return html+hit('equip',desc+' · '+name,91,316,244,53,need>best?'disabled':'',desc==='Equipar'?'':'<span class="label">'+desc+'</span>');
}
function bookPage(){
 let html='';
 handbook.forEach(([name,effect],i)=>{
  html+=hit('power'+i,name,42+i*89,67,83,70,'aria-pressed="'+(power===i)+'" data-power="'+i+'"',
   i===1&&power!==1?'<span class="pageWing">'+icon('wings')+'</span>':'');
 });
 const [title,effect]=handbook[power];
 if(power!==1)html+='<div class="picture">'+icon(handbook[power][2])+'</div><div class="explain"><b>'+title+'</b><i>─ ♥ ─</i>'+effect+'</div>';
 return html+'<span class="spoken" aria-live="polite">'+title+'. '+effect+'</span>';
}
function cover(start){
 const paths={
  go:'<path d="M5 2L22 12L5 22Z"/>',
  levels:'<circle cx="4" cy="10" r="2.6"/><ellipse cx="9" cy="5" rx="2.5" ry="3.5"/><ellipse cx="15" cy="5" rx="2.5" ry="3.5"/><circle cx="20" cy="10" r="2.6"/><path d="M5 18Q12 4 19 18C22 26 14 21 12 21S2 26 5 18"/>',
  collection:'<path d="M12 22C10 20 1 14 1 8C1 1 9 0 12 5C15 0 23 1 23 8C23 14 14 20 12 22Z"/>',
  book:'<path d="M10 1H21L14 10H21L6 24L10 14H3Z"/>'
 };
 const key=(id,text)=>'<button id="'+id+'"><svg aria-hidden="true" viewBox="0 0 24 24">'+paths[id]+'</svg>'+text+'</button>';
 return `<div class="cabin">
 <h1 aria-label="Bosque de corazones"><svg viewBox="0 0 1000 165" aria-hidden="true">
 <defs><path id="upper" d="M250 96Q500 51 750 96"/><path id="lower" d="M250 158Q500 117 750 158"/></defs>
 <text><textPath href="#upper" startOffset="50%">Bosque de</textPath></text>
 <text><textPath href="#lower" startOffset="50%">corazones</textPath></text>
 </svg></h1>
 ${key('go',start)}<div class="links">${key('levels','Niveles')}${key('collection','Colección')}${key('book','Poderes')}</div></div>`;
}
function showMenu(page){
 screenId=page;
 const box=$('panel'),start=mode==='pause'?'Continuar':'Jugar';
 inputs.clear();box.hidden=false;box.className=page;
 $('pause').hidden=page!=='pause';$('touch').hidden=true;
 const origin={home:6,levels:439,collection:871,book:1303};
 const art=Object.hasOwn(origin,page);
 document.body.classList.toggle('shelter',art);
 $('return').hidden=!['collection','book','trails'].includes(page);
 $('effects').hidden=page!=='collection';
 let html='';
 if(page==='home'){
  html=cover(start);
 }else if(page==='levels')html=levelPage(start);
 else if(page==='book')html=bookPage();
 else if(page==='collection')html=collectionPage();
 else if(page==='trails'){
  const [name,key,need]=prizes[selected];
  html='<article><h2>Estelas</h2><div class="trailGrid">'+prizes.map(([label,k],i)=>i?'<button data-trail="'+i+'" aria-pressed="'+(selected===i)+'" aria-label="'+label+'">'+icon(k)+'</button>':'').join('')+'</div><p>'+name+' · ♥ '+best+' / 9</p>'+(best>=need?choice('equip',trail===selected?'Desequipar':'Equipar'):'Necesitas '+need+' corazones')+'</article>';
 }else{
  const paused=page==='pause',win=mode==='win';
  html='<article><h2>'+(paused?'Pausa':win?'¡Juntos otra vez!':'Otro intento')+'</h2><p>♥ '+score+' / 9'+(paused?' · Punto de control '+(checkpoint+1):'')+'</p>'+
  choice('go',paused?'Seguir':'Volver a jugar','primary')+(paused?choice('reset','Reiniciar'):'')+choice('home','Menú principal')+'</article>';
 }
 box.innerHTML=art&&page!=='home'?'<div class="board" style="'+painting(origin[page],15,426,390)+'">'+html+'</div>':html;
}
function panel(){showMenu(mode==='start'?'home':mode==='pause'?'pause':'result')}
function menuBack(){
 if(screenId==='trails'){selected=2;showMenu('collection')}
 else if(['levels','collection','book'].includes(screenId))showMenu('home');
 else if(screenId==='home'&&mode==='pause')showMenu('pause');
 else pause();
}
$('return').onclick=menuBack;
$('effects').onclick=()=>{selected=trail||1;showMenu('trails')};
function moveCard(d){place=(place+d+10)%10;showMenu('levels')}
$('panel').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 const id=b.id;
 beep(575,.065);
 if(id==='go')play();
 else if(id==='reset'){mode='start';play()}
 else if(id==='back')menuBack();
 else if(id==='prev'||id==='leftCard')moveCard(-1);
 else if(['next','rightCard','dots'].includes(id))moveCard(1);
 else if(id==='locked')beep(180);
 else if(id==='equip'){
  if(screenId==='trails'||selected>=4){
   const n=screenId==='trails'?selected:selected-2;
   trail=trail===n?0:n;
  }else if(selected===3)dog=!dog;
  else look=look===selected?-1:selected;
  saveMenu();showMenu(screenId);
 }else if(b.dataset.slot!==undefined){selected=+b.dataset.slot;showMenu('collection')}
 else if(b.dataset.trail!==undefined){selected=+b.dataset.trail;showMenu('trails')}
 else if(b.dataset.power!==undefined){power=+b.dataset.power;showMenu('book')}
 else if(id)showMenu(id);
 if(e.detail===0&&!$('panel').hidden)($(id)||$('panel').querySelector('button'))?.focus();
};
$('moon').onclick=()=>{night=!night;theme();saveMenu()};
$('sound').onclick=()=>{fx=!fx;$('sound').textContent=fx?'♪ Sí':'♪ No';saveMenu();beep(510)};
$('pause').onclick=()=>pause();
