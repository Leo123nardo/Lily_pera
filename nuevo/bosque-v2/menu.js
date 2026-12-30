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
// Scalable menu artwork. The small in-game sprites stay at their native scale.
function icon(k){
 const mirror=path=>path+'<g transform="translate(100 0) scale(-1 1)">'+path+'</g>';
 const heart='<path d="M50 88C37 76 6 54 6 30C6 7 35 2 50 22C65 2 94 7 94 30C94 54 63 76 50 88Z"/>';
 const art={
 heart,bonus:heart+'<path d="M44 29h12v12h12v12H56v12H44V53H32V41h12Z" fill="#fff9cf" stroke="#ba500f" stroke-width="2"/>',
 lock:'<path d="M29 48V32a21 21 0 0 1 42 0v16" fill="none" stroke-width="16"/><path d="M29 48V32a21 21 0 0 1 42 0v16" fill="none" stroke="#fff4bc" stroke-width="8"/><rect x="16" y="40" width="68" height="49" rx="9"/><path d="M50 58v14" stroke-width="9"/><circle cx="50" cy="59" r="6" fill="#451623"/>',
 shield:Array.from({length:10},(_,i)=>'<g transform="rotate('+i*36+' 50 50)"><path d="M50 29C24 15 40 -2 50 9C61 -2 75 16 50 29Z" stroke-width="2"/><path d="M41 14l3 -3" stroke="white" stroke-width="3"/></g>').join('')+'<path d="M50 32Q53 48 67 50Q53 53 50 68Q47 53 33 50Q47 47 50 32" fill="#ffe680" stroke-width="2"/>',
 wings:mirror('<path d="M49 80Q18 83 21 69Q8 69 13 55Q1 50 8 15Q14 24 35 30Q51 36 49 80Z"/><path d="M13 31Q40 43 43 65M17 48L32 57M23 63L35 67" stroke="#fff2ed" fill="none"/>')+'<circle cx="50" cy="76" r="7" fill="#ffe778"/>',
 fairy:mirror('<path d="M50 52C3 64 -9 0 19 11Q45 20 50 52C41 106 -8 82 21 54"/><path d="M21 27L38 43M26 68L36 61" stroke="white" stroke-width="7"/><path d="M50 43Q48 26 40 22" fill="none"/>')+'<ellipse cx="50" cy="56" rx="5" ry="20" fill="#ffcf62"/>',
 bow:mirror('<path d="M45 50L13 84L33 81L37 93L52 54Z"/><path d="M51 43Q3 -14 7 43Q1 86 51 50Z"/><path d="M20 41l12 4"/>')+'<g transform="translate(31 28) scale(.38)" fill="#ffd35e" stroke-width="9">'+heart+'</g>',
 scarf:'<path d="M68 46L93 72L73 70L65 88L50 57" fill="#b31838"/><path d="M9 28Q58 7 90 20L81 45L47 83L13 49Z"/><path d="M13 31Q21 58 84 32M20 55L60 51" fill="none"/>',
 coat:'<path d="M35 25Q50 15 65 25L84 29L96 72L76 79L70 61V87H30V61L24 79L4 72L16 29Z" fill="#fff5eb"/><path d="M16 42L31 47H69L85 42M11 60L27 65M73 65L90 60M31 68H69" fill="none" stroke-width="10"/><path d="M50 35Q3 8 50 9Q97 8 50 35Z" fill="#fff5ef"/><path d="M45 34V52M55 34V52" stroke="white" stroke-width="3"/>'
 };
 const colors={lock:'#ffad68',bonus:'#ffa609',wings:'#ff7cba',fairy:'#00cbe2',scarf:'#e7293e'};
 const id='paint'+(++paintId);
 return '<svg aria-hidden="true" viewBox="0 0 100 100"><defs><linearGradient id="'+id+'" x2="0" y2="1"><stop stop-color="#fff4cc"/><stop offset=".42" stop-color="'+(colors[k]||'#ff4b89')+'"/><stop offset="1" stop-color="'+(k==='fairy'?'#5055db':k==='bonus'?'#f87519':'#ba245d')+'"/></linearGradient></defs><g stroke="'+(k==='fairy'?'#16224c':'#53152c')+'" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" fill="url(#'+id+')">'+art[k]+'</g></svg>';
}
let paintId=0;
function choice(id,label,cls=''){
 return '<button id="'+id+'" class="'+cls+'">'+label+'</button>';
}
function model(i){
 const [a,b,w,h]=[[49,650,492,575],[49,34,492,565],[49,34,492,565],[702,650,419,575]][i];
 const im=scene.textures.get('dress').getSourceImage();
 return `<span class="model" style="aspect-ratio:${w}/${h};background-size:${100*im.width/w}% ${100*im.height/h}%;background-position:${100*a/(im.width-w)}% ${100*b/(im.height-h)}%">${i===1?icon('scarf'):i===2?icon('bow'):''}</span>`;
}
function board(title,body){
 return '<div class="room"><h2>'+title+'</h2>'+body+'</div>';
}

const previews=new Map();
function photo(i,moon){
 const path='../'+scenes[i]+(moon?'-luna':'');
 if(!previews.has(path)){
  const pending=(async()=>{
   for(const ext of ['.webp','.png']){
    const im=new Image();im.alt='';im.src=path+ext;
    try{await im.decode();return im}catch{}
   }
   if(previews.get(path)===pending)previews.delete(path);
   return null;
  })();
  if(previews.size>=8)previews.delete(previews.keys().next().value);
  previews.set(path,pending);
 }
 return previews.get(path);
}
function levelPage(){
 return board('Niveles',choice('back','←')+'<div id="cards" aria-live="polite"><strong>Cargando…</strong></div><button id="prev" aria-label="Nivel anterior">‹</button><button id="next" aria-label="Nivel siguiente">›</button>');
}
let revision=0;
async function paintLevels(){
 const el=$('cards'),n=place,moon=night,version=++revision;
 const wrap=d=>(n+d+names.length)%names.length;
 el.setAttribute('aria-busy','true');
 for(const id of ['go','dots'])if($(id)?.matches('button'))$(id).disabled=true;
 const ids=[wrap(-1),n,wrap(1)];
 const images=await Promise.all(ids.map(i=>photo(i,moon)));
 if(version!==revision||el!==$('cards')||screenId!=='levels')return;
 const action=n>1?'Próximamente':mode==='pause'&&river===!!n?'Continuar':'Jugar';
 el.innerHTML='<strong>'+names[n]+'</strong>'+ids.map((i,j)=>{
  const id=['leftCard',n>1?'locked':'go','rightCard'][j];
  return '<button class="postal" id="'+id+'" data-level="'+i+'" aria-label="'+names[i]+(j===1?' · '+action:'')+'">'+
   (images[j]?'':'<small>'+names[i]+'</small>')+(i>1?icon('lock'):model(2))+'</button>';
 }).join('')+('<'+(n>1?'span':'button')+' id="dots">'+(n+1)+' / '+names.length+' · '+action+(n>1?'</span>':'</button>'));
 el.querySelectorAll('.postal').forEach((b,j)=>{if(images[j])b.prepend(images[j])});
 el.setAttribute('aria-busy','false');
 photo(wrap(-2),moon);photo(wrap(2),moon);
}
function collectionPage(){
 const [name,need]=outfits[selected],active=selected===3?dog:selected<3?look===selected:trail===selected-2;
 const desc=need>best?'♥ '+best+' / '+need:active?'Desequipar':'Equipar';
 const item=i=>i===3?model(3):icon(['coat','scarf','bow',null,'bonus','fairy'][i]);
 const grid=outfits.map(([title,n],i)=>'<button id="slot'+i+'" aria-label="'+title+'" data-slot="'+i+'" aria-pressed="'+(selected===i)+'">'+(best<n?icon('lock'):item(i))+'</button>').join('');
 return board('Colección','<div class="dressing">'+(selected<4?model(selected):item(selected))+'<strong>'+name+'</strong></div><div class="wardrobe">'+grid+'</div><button id="equip" '+(need>best?'disabled':'')+'>'+desc+'</button>');
}
function bookPage(){
 const grid=handbook.map(([name,,key],i)=>'<button id="power'+i+'" aria-label="'+name+'" aria-pressed="'+(power===i)+'" data-power="'+i+'">'+icon(key)+'</button>').join('');
 const [title,effect,key]=handbook[power];
 return board('Poderes','<div class="paper"><div class="tabs">'+grid+'</div><div class="picture">'+icon(key)+'</div><div class="explain" aria-live="polite"><b>'+title+'</b><i>─ ♥ ─</i>'+effect+'</div></div>');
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
 const art=['home','levels','book','collection'].includes(page);
 document.body.classList.toggle('shelter',art);
 $('return').hidden=!['collection','book','trails'].includes(page);
 $('effects').hidden=page!=='collection';
 let html='';
 if(page==='home'){
  html=cover(start);
 }else if(page==='levels')html=levelPage();
 else if(page==='book')html=bookPage();
 else if(page==='collection')html=collectionPage();
 else if(page==='trails'){
  const [name,key,need]=prizes[selected];
  html='<article><h2>Estelas</h2><div class="trailGrid">'+prizes.map(([label,k],i)=>i?'<button data-trail="'+i+'" aria-pressed="'+(selected===i)+'" aria-label="'+label+'">'+icon(k)+'</button>':'').join('')+'</div><p>'+name+' · ♥ '+best+' / 9</p>'+(best>=need?choice('equip',trail===selected?'Desequipar':'Equipar'):'Necesitas '+need+' corazones')+'</article>';
 }else{
  const paused=page==='pause',win=mode==='win';
  html='<article><h2>'+(paused?'Pausa':win?'¡Juntos otra vez!':'Otro intento')+'</h2><p>♥ '+score+' / 9'+(paused?' · Punto de control '+(checkpoint+1):'')+'</p>'+
  (win&&!river?choice('rio','Río de los cerezos →','primary'):'')+choice('go',paused?'Seguir':'Volver a jugar','primary')+(paused?choice('reset','Reiniciar'):'')+choice('home','Menú principal')+'</article>';
 }
 box.innerHTML=html;if(page==='levels')paintLevels();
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
function moveCard(d){place=(place+d+names.length)%names.length;paintLevels()}
$('panel').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 const id=b.id;
 beep(575,.065);
 if(id==='rio'||(screenId==='levels'&&['go','dots'].includes(id)&&place<2)){
  const index=id==='rio'?1:place;
  if(river!==!!index)mode='start';
  Rio.select(index);play();
 }else if(id==='go')play();
 else if(id==='reset'){mode='start';play()}
 else if(id==='back')menuBack();
 else if(id==='prev'||id==='leftCard')moveCard(-1);
 else if(['next','rightCard'].includes(id))moveCard(1);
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
$('moon').onclick=()=>{night=!night;theme();saveMenu();if(screenId==='levels')paintLevels()};
$('sound').onclick=()=>{fx=!fx;$('sound').textContent=fx?'♪ Sí':'♪ No';saveMenu();beep(510)};
$('pause').onclick=()=>pause();

let swipe;
$('panel').addEventListener('pointerdown',e=>{
 swipe=screenId==='levels'&&e.target.closest('#cards')?e:null;
});
$('panel').addEventListener('pointerup',e=>{
 const from=swipe;swipe=null;
 if(!from||from.pointerId!==e.pointerId||screenId!=='levels')return;
 const dx=e.clientX-from.clientX;
 if(Math.abs(dx)>Math.max(30,Math.abs(e.clientY-from.clientY))){
  moveCard(dx<0?1:-1);
  const cancel=ev=>ev.stopImmediatePropagation();
  $('panel').addEventListener('click',cancel,{capture:true,once:true});
  setTimeout(()=>$('panel').removeEventListener('click',cancel,true),120);
 }
});
