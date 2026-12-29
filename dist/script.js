'use strict';
const $ = selector => document.querySelector(selector);
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const wishes = [
  'Пусть каждый день будет вкусным, а на столе всегда найдётся место любимым блюдам и маленьким гастрономическим радостям!',
  'Пусть каждый кадр получается прекрасным, а галерея телефона пополняется всё новыми счастливыми моментами!',
  'Пусть в жизни будет как можно больше солнечных путешествий, тёплых вечеров у моря и беззаботных дней в любимых уголках мира!'
];
const descriptions = ['Мама за столом','Наше селфи на солнце','Мы у бассейна вечером'];
const names = ['Первое письмо','Второе письмо','Третье письмо'];
const preload = window.photos.map(src => { const img=new Image(); img.src=src; return img; });
const read = new Set();
let current = 'intro', active = 0, opening, timer;
let homeScroll = 0;
const letters = wishes.map((wish,i)=>{
  const button = document.createElement('button');
  button.className='letter';
  button.setAttribute('aria-label',names[i]);
  button.append($('#folds').content.cloneNode(true));
  button.addEventListener('click',()=>openLetter(i));
  $('.letters').append(button);
  return button;
});
function cancelOpening(){
  clearTimeout(timer);
  opening?.remove();
  opening = null;
  $('main').removeAttribute('inert');
}
function show(page,i,push=true){
  const from = current;
  if(from==='intro') homeScroll = window.scrollY;
  cancelOpening();
  $('.confetti')?.remove();
  if(page==='final' && read.size<3) page='mailbox';
  if(page==='read'){
    active=i;
    read.add(i);
    const photo=$('.picture');
    photo.hidden=!window.photos[i];
    $('.mark').hidden=!photo.hidden;
    if(window.photos[i]){
      photo.src=window.photos[i];
      photo.alt=descriptions[i];
    }else photo.removeAttribute('src');
    $('#wish').textContent=wishes[i];
    $('#next').textContent=read.size===3?'К финалу':'К конвертам';
    $('#next').dataset.page=read.size===3?'final':'mailbox';
    $('#more').hidden=read.size!==3;
  }
  if(page==='mailbox'){
    letters.forEach((el,j)=>{
      el.classList.toggle('done',read.has(j));
      el.setAttribute('aria-label',names[j]+(read.has(j)?', прочитано':''));
    });
    $('#hint').textContent=['Открой любой конверт','Прочитано одно письмо из трёх','Осталось одно письмо','Все три письма прочитаны'][read.size];
    $('#finish').hidden=read.size!==3;
  }
  if(push) history.pushState({page,i},'');
  current=page;
  document.querySelectorAll('.scene').forEach(scene=>scene.hidden=scene.id!==page);
  const focus=page==='mailbox'&&from==='read'?letters[active]:$('#'+page+' [tabindex]');
  window.scrollTo(0,page==='intro'?homeScroll:0);
  focus.focus({preventScroll:true});
  if(page==='final'&&!reduce.matches) celebrate();
}
function openLetter(i){
  if(opening) return;
  if(reduce.matches) return show('read',i);
  const start=letters[i].getBoundingClientRect();
  const env=$('#folds').content.cloneNode(true);
  const image = new Image();
  image.alt='';
  image.src=window.photos[i]||'seal.webp';
  env.querySelector('.insert').append(image);
  opening=document.createElement('div');
  opening.className='opening';
  opening.setAttribute('aria-hidden','true');
  opening.append(env);
  document.body.append(opening);
  $('main').setAttribute('inert','');
  const letter=opening.firstElementChild;
  const end=letter.getBoundingClientRect();
  if(letter.animate){
    const dx=start.left+start.width/2-end.left-end.width/2;
    const dy=start.top+start.height/2-end.top-end.height/2;
    letter.animate([
      {transform:'translate(-50%,-50%) translate('+dx+'px,'+dy+'px) scale('+(start.width/end.width)+')'},
      {transform:'translate(-50%,-50%)'}
    ],{duration:380,easing:'cubic-bezier(.18,.8,.29,1)'});
    letter.animate([{opacity:1},{opacity:0,transform:'translate(-50%,-30%)'}],{duration:300,delay:1450,fill:'forwards'});
  }
  timer=setTimeout(()=>show('read',i),1710);
}
function celebrate(){
  const layer=document.createElement('div');
  layer.className='confetti';
  layer.setAttribute('aria-hidden','true');
  document.body.append(layer);
  for(let j=0;j<54;j++){
    const p=document.createElement('i');
    p.style.cssText='left:'+Math.random()*100+'%;width:'+(4+Math.random()*4)+'px;height:11px;--x:'+(100-Math.random()*200)+'px;animation-delay:'+Math.random()*1.25+'s;background:'+['#efb579','#d45569','#fee5ad'][j%3];
    layer.append(p);
  }
  setTimeout(()=>layer.remove(),4900);
}
for(let i=0;i<115;i++){
  const p=document.createElement('i');
  let x=Math.random(), y=Math.random(), star=i%8===0;
  if(x>.055 && x<.945 && y>.10 && y<.91) continue;
  if(star) p.className='star';
  let d=star?7:Math.random()*2.6;
  p.style.cssText='left:'+x*100+'%;top:'+y*100+'%;width:'+d+'px;height:'+d+'px;animation-delay:-'+Math.random()*4+'s';
  $('#specks').append(p);
}
document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>{if(!opening) show(b.dataset.page)});
$('.picture').onerror=()=>{ $('.picture').hidden=true;$('.mark').hidden=false };
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape') return;
  if(opening) cancelOpening();
  else if(current!=='intro') show(current==='mailbox'?'intro':'mailbox');
});
if('scrollRestoration' in history) history.scrollRestoration='manual';
history.replaceState({page:'intro'},'');
addEventListener('popstate',e=>show(e.state?.page||'intro',e.state?.i,false));
