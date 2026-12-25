'use strict';
const $=id=>document.getElementById(id), modal=$('modal'),box=$('body'),key='stars-v1'
let forFriend=location.hash==='#friend',sign=9,mode=0,current=null,archived=false,saved=[]
if(location.search)history.replaceState(history.state,'',location.pathname+location.hash)
try{saved=JSON.parse(localStorage.getItem(key)||'[]').slice(0,25)}catch{}
const samples=scenes.map(s=>s[1])
const habits=[
 'Говорит «уже еду», а сам ещё в душе. Успеет к курантам?',
 'Она каждый декабрь покупает платье для новогодней ночи и встречает Новый год в пижаме.',
 'Он каждый раз обещает зайти на часок и утром помогает мыть посуду.',
 'В третий раз откладывает запуск приложения из-за оттенка кнопки.',
 'С июля зовёт всех на шашлыки. Уже декабрь. Уголь в багажнике.',
 'Купил абонемент в зал. Третий месяц ходит мимо.',
 'Она знает натальные карты всех бывших, а свой пароль от почты нет.',
 'Второй год не разбирает ёлку. Говорит, осталось чуть-чуть подождать.',
 'Скидывает в чат по 40 рилсов, но на вопрос «во сколько встречаемся?» не отвечает.',
 'Попросила ничего ей не дарить и прислала 16 ссылок. Что её ждёт?',
 'Он каждый раз говорит «буду без гарнира» и доедает мою картошку.'
]
const zodiac=i=>String.fromCodePoint(0x2648+i)+'︎'
function el(tag,txt='',cls=''){let e=document.createElement(tag);e.className=cls;e.textContent=txt;return e}
function btn(txt,cls,fn){let b=el('button',txt,cls);b.type='button';b.onclick=fn;return b}
function glyph(g){let s=el('span',g,'glyph');s.ariaHidden='true';return s}
function icon(){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.innerHTML='<use href="#down"/>';return svg}
for(let i=0;i<28;i++)$('rays').innerHTML+='<path transform="rotate('+i*360/28+' 24 24)" d="M24 8V'+(i%2?4:1)+'"/>'
const packs=['hustle','hearts','life','desires','fate','winter']
const artURL=i=>'art/'+packs[Math.floor(i/4)]+'.webp'
const artIndex=r=>scenes[r.scene]?r.scene:16
let fixed=null
function art(i,cls='mini'){
 const e=el('span','',cls)
 e.style.backgroundImage='url("'+artURL(i)+'")'
 e.style.backgroundPosition=(i%2?'99%':'1%')+' '+(i%4>1?'99%':'1%')
 e.ariaHidden='true'
 return e
}
function reflect(){
 const val=$('question').value
 const i=fixed??(val.trim()?detect(val,mode):null)
 $('chosenTopic').textContent=i===null?'24 сюжета':scenes[i][0]
 $('browse').querySelector('.fan').replaceChildren(...(i===null?[20,21,23]:[i]).map(j=>art(j)))
}
function chooseScene(i){
 const field=$('question'), replace=!field.value.trim()||scenes.some(s=>s[1]===field.value)
 fixed=i
 if(replace)field.value=i===null?'':scenes[i][1]
 modal.close();reflect()
 if(!$('result').hidden&&!archived)generate()
 else {home();field.focus({preventScroll:true})}
}
function browse(){
 show('На что гадаем?','gallery')
 ;[20,21,22,23,5,3,1,0,10,4,6,9,7,2,12,8,11,13,14,15,17,18,19,16].forEach(i=>{
 const button=btn('','tile',()=>chooseScene(i))
 button.append(art(i),el('span',scenes[i][0]))
 button.title=scenes[i][1]
 button.setAttribute('aria-pressed',String((fixed??($('question').value?detect($('question').value,mode):null))===i))
 box.append(button)
 })
 const foot=el('div','','shuffle');foot.append(btn('По моему вопросу','link',()=>chooseScene(null)),btn('Случайный сюжет','link',()=>chooseScene(pick(scenes.map((_,i)=>i),fixed))))
 box.append(foot);openModal()
}
$('browse').onclick=$('retopic').onclick=browse
$('question').oninput=()=>{fixed=null;reflect()}
function update(){
 reflect()
 $('sign').replaceChildren(glyph(zodiac(sign)),el('span',signs[sign]),icon())
 $('tone').replaceChildren(glyph(glyphs[mode]),el('span',modes[mode]),icon())
 $('friendBox').hidden=!forFriend
 $('self').setAttribute('aria-pressed',String(!forFriend))
 $('pal').setAttribute('aria-pressed',String(forFriend))
 document.querySelector('label[for="sign"]').textContent=forFriend?'Знак друга':'Знак зодиака'
 document.querySelector('label[for="question"]').textContent=forFriend?'Что он вечно делает?':'Что тебя волнует?'
 $('go').lastChild.textContent=forFriend?'Погадать на друга':'Получить прогноз'
 $('question').placeholder=forFriend?'Говорит «уже еду», а сам ещё в душе. Успеет к курантам?':'Купил абонемент в зал. Третий месяц хожу мимо. Что дальше?'
 document.querySelector('.intro').textContent=forFriend?'Выдай одну привычку или жми на кубик.':'Скажи, во что ты хочешь верить. Звёзды подыграют.'
}
function show(title,cl=''){
 $('heading').textContent=title;box.className=cl;box.replaceChildren()
}
function openModal(){modal.showModal();modal.scrollTop=0}
$('closeBtn').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}}
function picker(z){
 show(z?'Знак зодиака':'Настроение',z?'grid':'stack')
 ;(z?signs:modes.slice(0,6)).forEach((s,i)=>{
 let b=btn('','choice'+(i===(z?sign:mode)?' chosen':''),()=>{if(z)sign=i;else mode=i;update();modal.close()})
 let label=el('span',s);label.append(el('small',z?dates[i]:hints[i]))
 b.append(glyph(z?zodiac(i):glyphs[i]),label);box.append(b)
 })
 openModal()
}
$('self').onclick=()=>{forFriend=false;update()}
$('pal').onclick=()=>{forFriend=true;update();$('friend').focus({preventScroll:true})}
$('nextFriend').onclick=()=>{fixed=null;forFriend=true;mode=0;$('friend').value='';$('question').value='';home();picker(true)}
$('sign').onclick=()=>picker(true);$('tone').onclick=()=>picker(false)
$('random').onclick=()=>{fixed=null;$('question').value=pick(forFriend?habits:samples,$('question').value);reflect();$('question').focus()}
$('about').onclick=$('about2').onclick=()=>{
 show('Как это работает?')
 for(const t of ['Выбери свой знак или знак друга. Напиши что-нибудь узнаваемое, например «Каждый год обещает не покупать новую ёлку. Их уже пять». Или выбери один из 24 сюжетов.','Для персонального прогноза мы передаём ИИ вопрос, знак, настроение, режим и выбранный сюжет. Имя из отдельного поля добавляется на устройстве. Детали вопроса могут попасть в ответ. Проверь карточку перед отправкой.','Если отключить персональный прогноз или связь прервётся, звёзды выберут шутку из колоды по словам в вопросе. На устройстве хранятся последние 25 ответов с именами. Удалить их можно в разделе «Мои прогнозы».'])box.append(el('p',t))
 box.append(btn('Всё понятно','gold',()=>modal.close()));openModal()
}
function persist(){try{localStorage.setItem(key,JSON.stringify(saved))}catch{}}
function title(r){return r.name||signs[r.sign]}
function stamp(r){return [r.date,r.name?signs[r.sign]:'',modes[r.mode]].filter(Boolean).join('   ·   ')}
function fallbackText(reason){
 const message=reason==='day'?'Лимит персональных прогнозов на сегодня исчерпан.':reason==='minute'?'Дай звёздам минуту.':'Персональный прогноз пока недоступен.'
 return message+' Вот прогноз из колоды.'
}
function display(r,old=false){
 current=r;archived=old
 document.body.classList.add('readingNow')
 const i=artIndex(r),visual=art(i,'engraving');visual.id='visual';$('visual').replaceWith(visual)
 $('retopic').textContent='✦  '+scenes[i][0]+'  ✦'
 $('retopic').title='Сменить сюжет'
 $('retopic').disabled=old
 $('origin').textContent=r.ai?'✦ Персональный прогноз':(r.fallback?fallbackText(r.reason):'✦ Прогноз из колоды')
 $('origin').className=r.fallback?'fallback':''
 $('nextFriend').textContent=r.forFriend?'Ещё одному другу':'Погадать на друга'
 $('move').hidden=!r.step;$('step').textContent=r.step||''
 $('home').hidden=true;$('result').hidden=false
 $('stamp').textContent='✦  '+stamp(r);$('who').textContent=title(r)
 $('text').replaceChildren(...[r.a,r.b,r.c].map(p=>el('p',p)))
 $('edit').textContent=old?'К новому вопросу':'Изменить вопрос'
 $('flip').textContent=r.mode===2?'А теперь с юмором':'А теперь без пиздежа'
 $('flip').hidden=old;$('again').textContent=old?'Новый прогноз':'Погадать ещё'
 if(!old){saved.unshift(r);saved=saved.slice(0,25);persist()}
 window.scrollTo(0,0)
}
let pending=null
const stop=()=>{pending?.abort();pending=null;$('loading').close()}
$('cancel').onclick=stop
$('loading').oncancel=stop
async function generate(){
 if(pending)return
 
 const q=$('question').value.trim(),name=forFriend?$('friend').value.trim():''
 const topic=fixed??(!q&&mode!==4?pick([15,16,19,17],current?.scene):null)
 const r={...forecast(sign,mode,q,'',saved,topic),name,forFriend}
 if(!$('ai').checked)return display(r)
 const controller=new AbortController()
 pending=controller
 const timer=setTimeout(()=>controller.abort(),21500)
 $('status').textContent='✦ Сверяемся со звёздами…'
 const late=setTimeout(()=>{$('status').textContent='Сатурн с Юпитером ещё договариваются…'},4200)
 $('loading').showModal()
 try{
  let question=q.replace(/\S+@\S+|https?:\/\/\S+|sk-[\w-]{10,}|\+?\d(?:[\s().-]*\d){9,}/gi,'…')
  if(name.length>1)question=question.replace(new RegExp(name.replace(/[.*+?^\x24{}()|[\]\\]/g,'\\$&'),'gi'),'…')
  const response=await fetch('https://stars-severenit-api.vercel.app/api/forecast',{
   method:'POST',signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',
   headers:{'Content-Type':'application/json'},
   body:JSON.stringify({question,sign,mode:forFriend&&mode===0?6:mode,forFriend,scene:fixed})
  })
  const data=await response.json()
  if(!response.ok)throw Error(data.error||'offline')
  const {scene,a,b,c,step}=data
  if(!Number.isInteger(scene)||!scenes[scene]||![a,b,c,step].every(t=>typeof t==='string'&&t.trim()))throw Error('offline')
  Object.assign(r,{scene,a,b,c,step,ai:true})
 }catch(err){
  r.reason=['day','minute'].includes(err.message)?err.message:'offline'
  r.fallback=true
 }finally{
  clearTimeout(timer);clearTimeout(late)
  if(pending===controller){pending=null;$('loading').close();display(r)}
 }
}
function home(){document.body.classList.remove('readingNow');$('result').hidden=true;$('home').hidden=false;update();window.scrollTo(0,0)}
$('brand').onclick=$('edit').onclick=home
$('ask').onsubmit=e=>{e.preventDefault();generate()}
$('again').onclick=()=>archived?home():generate()
$('flip').onclick=()=>{mode=mode===2?0:2;update();generate()}
$('historyBtn').onclick=()=>{
 show('Мои прогнозы','stack')
 if(!saved.length)box.append(el('p','Здесь появится твой первый прогноз. Звёзды уже на месте.'))
 saved.forEach(r=>{let b=btn('','past',()=>{modal.close();display(r,true)});b.append(art(artIndex(r)),el('small',title(r)+' · '+stamp(r)),el('span',r.b));box.append(b)})
 if(saved.length){let clear=btn('Очистить историю','link',()=>{clear.textContent='Да, удалить все прогнозы';clear.onclick=()=>{saved=[];persist();box.replaceChildren(el('p','История очищена.'))}});box.append(clear)}
 openModal()
}
function poster(r,img){
 const can=el('canvas');can.width=1080;can.height=1920
 const c=can.getContext('2d'),i=artIndex(r),w=img.naturalWidth/2,h=img.naturalHeight/2
 const ink='#090b21',gold='#ffda8f',cream='#fff6e3'
 c.fillStyle=ink;c.fillRect(0,0,1080,1920)
 function center(txt,font,y,color=cream,max=950){
  c.textAlign='center';c.font=font;c.fillStyle=color;c.fillText(txt,540,y,max)
 }
 c.save();c.beginPath();c.roundRect(138,82,804,804,[300,300,42,42]);c.clip()
 c.drawImage(img,Math.floor(i%2)*w+3,Math.floor(i%4/2)*h+3,w-6,h-6,138,82,804,804)
 c.restore();c.beginPath();c.roundRect(126,70,828,828,[312,312,51,51]);c.strokeStyle='#c9a66c';c.lineWidth=2;c.stroke()
 center('✦','62px Georgia',91,gold)
 center([scenes[i][0],stamp(r)].join('   ·   '),'32px Arial',970,gold)
 center(title(r),'italic 92px Georgia',1080,cream)
 function layout(size){
  let y=0,lines=[]
  for(const [j,p] of [r.a,r.b,r.c].entries()){
   const font=(j===2?'italic ':'')+size+'px Georgia';c.font=font;let line=''
   for(const word of p.split(' ')){
    let attempt=line?line+' '+word:word
    if(line&&c.measureText(attempt).width>922){lines.push({line,y,j,font});y+=size*1.18;line=word}else line=attempt
   }
   lines.push({line,y,j,font});y+=size*1.18+27
  }
  return lines
 }
 let size=55,lines=layout(size)
 while(lines.at(-1).y>567&&size>30)lines=layout(--size)
 const y0=1437-lines.at(-1).y/2
 for(let l of lines)center(l.line,l.font,y0+l.y,l.j===2?gold:cream)
 center('✦    Звёзды одобряют    ✦','38px Georgia',1810,gold)
 center('severenit.github.io/zvezdy','28px Arial',1860,'#c8c0da')
 return can
}
async function card(){
 const r=current,img=new Image();img.src=artURL(artIndex(r))
 show('Карточка прогноза');box.append(el('p','Проявляем звёзды…'));openModal()
 const linkTo='https://severenit.github.io/zvezdy/#friend'
 const message=[r.name?r.name+' · '+signs[r.sign]:title(r),r.a,r.b,r.c,'✦ Теперь твоя очередь. Погадай на меня 👇'].join('\n\n')
 const txt=message+'\n'+linkTo
 const telegram=btn('Отправить текст в Telegram','pill telegram',()=>{
  window.open('https://t.me/share/url?url='+encodeURIComponent(linkTo)+'&text='+encodeURIComponent(message),'_blank','noopener,noreferrer')
 })
 const copy=btn('Скопировать текст','link',async()=>{
  try{await navigator.clipboard.writeText(txt);copy.textContent='Скопировано'}
  catch{let field=el('textarea');field.value=txt;field.style.height='160px';copy.replaceWith(field);field.focus();field.select()}
 })
 try{
  await img.decode()
  if(!modal.open||r!==current||$('heading').textContent!=='Карточка прогноза')return
  const can=poster(r,img)
  const blob=await new Promise(resolve=>can.toBlob(resolve,'image/png'))
  if(!blob)throw Error('PNG')
  if(!modal.open||r!==current||$('heading').textContent!=='Карточка прогноза')return
  const url=URL.createObjectURL(blob),link=el('a','Скачать PNG','gold save')
  link.download='zvezdy-'+(artIndex(r)+1)+'.png';link.href=url
  modal.addEventListener('close',()=>setTimeout(()=>URL.revokeObjectURL(url),20000),{once:true})
  box.replaceChildren(can,el('p','Проверь, чем делишься. Кнопка Telegram откроет текст прогноза и ссылку на игру.','note'))
  if(navigator.share&&navigator.canShare&&typeof File==='function'){
   const data={files:[new File([blob],link.download,{type:'image/png'})]}
   if(navigator.canShare(data))box.append(btn('Поделиться карточкой','pill send',async e=>{
    const button=e.currentTarget
    try{await navigator.share(data)}catch(err){if(err.name!=='AbortError')button.textContent='Скачай PNG и отправь вручную'}
   }))
  }
  box.append(link,telegram,copy)
 }catch{
  if($('heading').textContent==='Карточка прогноза')box.replaceChildren(el('p','Не удалось загрузить иллюстрацию. Проверь соединение или скопируй текст.'),btn('Повторить','pill',()=>{modal.close();card()}),telegram,copy)
 }
}
$('pictureBtn').onclick=card
update()
