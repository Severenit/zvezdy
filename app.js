'use strict';
const $=id=>document.getElementById(id), modal=$('modal'),box=$('body'),key='stars-v1'
let sign=9,mode=0,current=null,archived=false,saved=[]
try{saved=JSON.parse(localStorage.getItem(key)||'[]').slice(0,25)}catch{}
const samples=['Мне 38, я строю дом и опять придумал стартап. Когда уже можно выдохнуть?','Он не пишет третий день. Меркурий или мудак?','Когда я уже высплюсь?','Куда делась моя зарплата?','Когда мой пост разойдётся по всему интернету?','Уволиться или просто съездить на море?','А где мой шестилетний коридор удачи?','Есть ли жизнь после ремонта?','Пора ли просить повышение?','Когда уже встречу свою любовь?']
const zodiac=i=>String.fromCodePoint(0x2648+i)+'︎'
function el(tag,txt='',cls=''){let e=document.createElement(tag);e.className=cls;e.textContent=txt;return e}
function btn(txt,cls,fn){let b=el('button',txt,cls);b.type='button';b.onclick=fn;return b}
function glyph(g){let s=el('span',g,'glyph');s.ariaHidden='true';return s}
function icon(){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.innerHTML='<use href="#down"/>';return svg}
for(let i=0;i<28;i++)$('rays').innerHTML+='<path transform="rotate('+i*360/28+' 24 24)" d="M24 8V'+(i%2?4:1)+'"/>'
function update(){
 $('sign').replaceChildren(glyph(zodiac(sign)),el('span',signs[sign]),icon())
 $('tone').replaceChildren(glyph(glyphs[mode]),el('span',modes[mode]),icon())
 $('friendBox').hidden=mode!==6
}
function show(title,cl=''){
 $('heading').textContent=title;box.className=cl;box.replaceChildren()
}
function openModal(){modal.showModal();modal.scrollTop=0}
$('closeBtn').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}}
function picker(z){
 show(z?'Знак зодиака':'Настроение',z?'grid':'stack')
 ;(z?signs:modes).forEach((s,i)=>{
 let b=btn('','choice'+(i===(z?sign:mode)?' chosen':''),()=>{if(z)sign=i;else mode=i;update();modal.close()})
 let label=el('span',s);label.append(el('small',z?dates[i]:hints[i]))
 b.append(glyph(z?zodiac(i):glyphs[i]),label);box.append(b)
 })
 openModal()
}
$('sign').onclick=()=>picker(true);$('tone').onclick=()=>picker(false)
$('random').onclick=()=>{$('question').value=pick(samples,$('question').value);$('question').focus()}
$('about').onclick=$('about2').onclick=()=>{
 show('Как это работает?')
 for(const t of ['Выбери знак и настроение. Напиши вопрос или нажми на кубик, если пока не знаешь, о чём спросить.','Прогноз собирается из шуток по ключевым словам. Можно гадать сколько угодно, пока Вселенная не скажет то, что хочется услышать.','В этом браузере остаются последние 25 прогнозов, включая имя друга, если ты его укажешь. Вопрос в историю и на карточку не попадает.'])box.append(el('p',t))
 box.append(btn('Всё понятно','gold',()=>modal.close()));openModal()
}
function persist(){try{localStorage.setItem(key,JSON.stringify(saved))}catch{}}
function title(r){return r.name||signs[r.sign]}
function stamp(r){return [r.date,r.name?signs[r.sign]:'',modes[r.mode]].filter(Boolean).join('   ·   ')}
function display(r,old=false){
 current=r;archived=old
 $('home').hidden=true;$('result').hidden=false
 $('stamp').textContent='✦  '+stamp(r);$('who').textContent=title(r)
 $('text').replaceChildren(...[r.a,r.b,r.c].map(p=>el('p',p)))
 $('edit').textContent=old?'К новому вопросу':'Изменить вопрос'
 $('flip').textContent=r.mode===2?'А теперь с юмором':'А теперь без пиздежа'
 $('flip').hidden=old;$('again').textContent=old?'Новый прогноз':'Погадать ещё'
 if(!old){saved.unshift(r);saved=saved.slice(0,25);persist()}
 window.scrollTo(0,0)
}
function generate(){display(forecast(sign,mode,$('question').value,$('friend').value,current||{}))}
function home(){$('result').hidden=true;$('home').hidden=false;update();window.scrollTo(0,0)}
$('brand').onclick=$('edit').onclick=home
$('ask').onsubmit=e=>{e.preventDefault();generate()}
$('again').onclick=()=>archived?home():generate()
$('flip').onclick=()=>{mode=mode===2?0:2;generate()}
$('historyBtn').onclick=()=>{
 show('Мои прогнозы','stack')
 if(!saved.length)box.append(el('p','Здесь появится твой первый прогноз. Звёзды уже на месте.'))
 saved.forEach(r=>{let b=btn('','past',()=>{modal.close();display(r,true)});b.append(el('small',title(r)+' · '+stamp(r)),el('span',r.b));box.append(b)})
 if(saved.length){let clear=btn('Очистить историю','link',()=>{clear.textContent='Да, удалить все прогнозы';clear.onclick=()=>{saved=[];persist();box.replaceChildren(el('p','История очищена.'))}});box.append(clear)}
 openModal()
}
function poster(r){
 const can=el('canvas');can.width=1080;can.height=1920
 const c=can.getContext('2d'),img=$('sky')
 c.fillStyle='#0c0c22';c.fillRect(0,0,1080,1920)
 if(img.naturalWidth)c.drawImage(img,-385,0,1465,916)
 const shade=c.createLinearGradient(0,450,0,920);shade.addColorStop(0,'rgba(12,12,34,0)');shade.addColorStop(1,'#0c0c22');c.fillStyle=shade;c.fillRect(0,450,1080,500)
 c.fillStyle='#ffda8f';c.font='46px Georgia';c.fillText('✦  Звёзды одобряют',60,105)
 c.font='34px Arial';c.fillText(stamp(r),68,750,944);c.font='italic 100px Georgia';c.fillText(title(r),62,881,946)
 function layout(size){
 let y=990,lines=[]
 ;[r.a,r.b,r.c].forEach((p,i)=>{
 const font=(i===2?'italic ':'')+size+'px Georgia';c.font=font;let line=''
 for(let word of p.split(' ')){let attempt=line?line+' '+word:word;if(c.measureText(attempt).width>932&&line){lines.push({line,y,i,font});y+=size*1.23;line=word}else line=attempt}
 lines.push({line,y,i,font});y+=size*1.23+38
 })
 return lines
 }
 let size=59,lines=layout(size);while(lines.at(-1).y>1790&&size>32)lines=layout(--size)
 for(let l of lines){c.font=l.font;c.fillStyle=l.i===2?'#ffda8f':'#fff6e3';c.fillText(l.line,68,l.y,945)}
 c.textAlign='center';c.fillStyle='#ffda8f';c.font='34px Georgia';c.fillText('✧   ✦   ✧',540,1860);return can
}
$('pictureBtn').onclick=async()=>{
 const r=current;show('Карточка прогноза');await $('sky').decode().catch(()=>{})
 const can=poster(r),link=el('a','Скачать PNG','gold');link.download='zvezdy.png';link.href=can.toDataURL('image/png')
 const txt=[title(r),r.a,r.b,r.c,'✦ Звёзды одобряют'].join('\n\n')
 let copy=btn('Скопировать текст','link',async()=>{try{await navigator.clipboard.writeText(txt);copy.textContent='Скопировано'}catch{let field=el('textarea');field.value=txt;field.style.height='160px';copy.replaceWith(field);field.focus();field.select()}})
 box.append(can,link,copy);openModal()
}
update()
