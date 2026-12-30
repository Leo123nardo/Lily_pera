'use strict';
const $=id=>document.getElementById(id);
const names=['Pradera de cerezos','Río de los cerezos','Colinas de flores','Puentes del viento','Gruta de cristal','Jardín de hongos','Cascadas escondidas','Bosque de luciérnagas','Ruinas del corazón','El camino hacia Leo'];
const route=[[13,79],[25,74],[36,83],[46,69],[57,83],[69,77],[83,69],[73,53],[61,44],[91,25]];
const prizes=[
 ['Noche de luna','globo-luna',0],['Pétalos','shield',0],['Polvo de oro','bonus',3],['Brisa azul','fairy',6],['Alas rosadas','wings',9],['Corazones','heart',9]
];
const trails=[0,0xffa7c7,0xffdf54,0x58edff,0xf48fff,0xff3763];
let screenId='loading',place=0,selected=0,best=0,trail=1;
function saveMenu(){
 try{localStorage.setItem('cerezos.demo.menu',JSON.stringify({night,fx,best,trail}))}catch{}
}
function initMenu(){
 try{
  const data=JSON.parse(localStorage.getItem('cerezos.demo.menu'))||{};
  night=data.night===true;fx=data.fx!==false;
  if(Number.isInteger(data.best))best=clamp(data.best,0,9);
  if(Number.isInteger(data.trail)&&prizes[data.trail]?.[2]<=best)trail=Number(data.trail);
 }catch{}
 $('sound').textContent=fx?'♪ Sí':'♪ No';theme();
}
function theme(){
 document.body.classList.toggle('moon',night);
 $('moon').textContent=night?'☀ Día':'☾ Noche';
 $('moon').setAttribute('aria-pressed',night);
 $('moon').setAttribute('aria-label',night?'Volver a Aventura de cerezos':'Activar Noche de luna');
}
function recordHearts(){
 if(score>best){best=score;saveMenu()}
}
function sprite(key,i=0){
 const [file,frames]=sheets[key], [a,b,w,h]=frames[i],img=scene.textures.get(key).getSourceImage();
 return '<i aria-hidden="true" style="aspect-ratio:'+w+'/'+h+';background-image:url('+file+'.png);background-size:'+img.width/w*100+'% '+img.height/h*100+'%;background-position:'+a/(img.width-w)*100+'% '+b/(img.height-h)*100+'%"></i>';
}
let lastPose='';
function animateCover(now){
 if(reduced||screenId!=='home')return;
 const t=Math.floor(now*.06)%300;
 const l=frameAt([[0,0],[72,2],[78,3],[84,2],[90,0]],t);
 const r=frameAt([[0,0],[148,1],[157,2],[163,1],[171,0]],t);
 if(lastPose===l+':'+r)return;
 lastPose=l+':'+r;
 const pair=$('panel').querySelectorAll('.wolves div');
 pair[0].innerHTML=sprite('rest',l);
 pair[1].innerHTML=sprite('partner',r);
}
function wolves(){
 return '<div class="wolves"><div>'+sprite('rest')+'</div><div>'+sprite('partner')+'</div></div>';
}
function icon(k){
 const url=k==='globo-luna'?'../globo-luna.png':scene.textures.get(k).getSourceImage().toDataURL();
 return '<img alt="" src="'+url+'">';
}
function choice(id,label,cls=''){
 return '<button id="'+id+'" class="'+cls+'">'+label+'</button>';
}
function showMenu(page){
 screenId=page;lastPose='';
 const box=$('panel'),resume=mode==='pause',start=resume?'Continuar':'Jugar';
 inputs.clear();box.hidden=false;box.className=page;
 $('pause').hidden=page!=='pause';
 $('touch').hidden=true;
 const back=choice('back','‹ Volver','back');
 let html='';
 if(page==='home'){
  html='<h1>Bosque de<br>corazones</h1><div class="jewel">'+icon('heart')+'</div>'+wolves()+
   '<div class="actions">'+choice('go',start,'primary')+choice('levels','Niveles')+choice('collection','Colección')+'</div>';
 }else if(page==='levels'){
  html=back+'<h2>'+names[place]+'</h2><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="'+route.map(p=>p.join(',')).join(' ')+'"/></svg>'+
   route.map(([a,b],i)=>'<button class="node" data-place="'+i+'" style="left:'+a+'%;top:'+b+'%" aria-label="'+names[i]+(i?', próximamente':'')+'" aria-pressed="'+(i===place)+'">'+(i+1)+'</button>').join('')+
   '<div class="pin">'+sprite('rest')+'</div><div class="mapAction">'+(place?'<span>Próximamente</span>':'<span>♥ '+best+' / 9</span>'+choice('go',start,'primary'))+'</div>';
 }else if(page==='collection'){
  const [name,key,need]=prizes[selected],locked=best<need;
  const action=selected===0?(night?'Desactivar':'Activar'):trail===selected?'Desequipar':'Equipar';
  html=back+'<h2>Colección</h2><div class="preview">'+sprite('rest')+icon(key)+'</div>'+
  '<div class="slots">'+prizes.map(([label,k,n],i)=>'<button data-item="'+i+'" aria-label="'+label+'" aria-pressed="'+(selected===i)+'">'+icon(k)+(n>best?'<small>♥ '+n+'</small>':(i===trail||(!i&&night))?'<small>✓</small>':'')+'</button>').join('')+'</div>'+
  '<div class="equip"><span>'+(selected?'Estela · ':'')+name+'</span>'+(locked?'<span>♥ '+best+' / '+need+'</span>':choice('equip',action,'primary'))+'</div>';
 }else{
  const paused=page==='pause',win=mode==='win';
  html='<article><h2>'+(paused?'Pausa':win?'¡Juntos otra vez!':'Otro intento')+'</h2><p>♥ '+score+' / 9'+(paused?' · Punto de control '+(checkpoint+1):'')+'</p>'+
  choice('go',paused?'Seguir':'Volver a jugar','primary')+(paused?choice('reset','Reiniciar'):'')+choice('home','Menú principal')+'</article>';
 }
 box.innerHTML='<div class="flakes" aria-hidden="true">'+Array.from({length:reduced?0:17},(_,j)=>'<b style="left:'+j*6+'%;animation-delay:-'+j*1.32+'s;animation-duration:'+(5+j%5)+'s"></b>').join('')+'</div>'+html;
}
function panel(){showMenu(mode==='start'?'home':mode==='pause'?'pause':'result')}
function menuBack(){
 if(['levels','collection'].includes(screenId))showMenu('home');
 else if(screenId==='home'&&mode==='pause')showMenu('pause');
 else pause();
}
$('panel').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 beep(575,.065);
 const id=b.id;
 if(id==='go')play();
 else if(id==='reset'){mode='start';play()}
 else if(id==='back')menuBack();
 else if(id==='equip'){
  if(selected===0){night=!night;theme()}
  else trail=trail===selected?0:selected;
  saveMenu();showMenu('collection');
 }else if(b.dataset.place!==undefined){place=+b.dataset.place;showMenu('levels')}
 else if(b.dataset.item!==undefined){selected=+b.dataset.item;showMenu('collection')}
 else if(id)showMenu(id);
 if(e.detail===0&&!$('panel').hidden){
  ($('panel').querySelector('[aria-pressed=true]')||$('go')||$('back'))?.focus();
 }
};
$('moon').onclick=()=>{
 night=!night;theme();saveMenu();
 if(screenId==='collection')showMenu('collection');
};
$('sound').onclick=()=>{fx=!fx;$('sound').textContent=fx?'♪ Sí':'♪ No';saveMenu();beep(510)};
$('pause').onclick=()=>pause();
