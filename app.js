'use strict';
const $=id=>document.getElementById(id), modal=$('modal'),box=$('body'),key='stars-v1'
let forFriend=location.hash==='#friend',sign=9,mode=0,current=null,archived=false,saved=[]
if(location.search)history.replaceState(history.state,'',location.pathname+location.hash)
try{saved=JSON.parse(localStorage.getItem(key)||'[]').slice(0,25)}catch{}
const samples=scenes.map(s=>s[1])
const habits=[
 'Давно мечтает жить у моря. Получится ли в этом году?',
 'Всю жизнь заботится о других. Когда кто-нибудь позаботится о ней?',
 'Он уже пять лет делает свой проект по ночам. Когда тот выстрелит?',
 'Ей тяжело дался этот год. Чему она обрадуется весной?',
 'Друг годами работает без отпуска. Когда у него будет время на себя?',
 'Мечтает о своём доме с большой кухней. Когда будем праздновать новоселье?'
]
const examples=[
 ['Полоса удачи','Когда у моего знака откроется коридор удачи? Во что превратятся последние десять лет работы?'],
 ['Про деньги','Годами работаю за троих. Когда я смогу больше зарабатывать и чаще бывать дома?'],
 ['Про любовь','Когда в моей жизни появится человек, с которым мне не придётся гадать, любят ли меня?']
]
const friendExamples=[
 ['Своя мечта',habits[0]],['Взаимность',habits[1]],['Своё дело',habits[2]]
]
function suggest(value){
 const field=$('question')
 field.value=value
 fixed=null
 reflect()
 field.focus({preventScroll:true})
 field.setSelectionRange(value.length,value.length)
}
function el(tag,txt='',cls=''){let e=document.createElement(tag);e.className=cls;e.textContent=txt;return e}
function btn(txt,cls,fn){let b=el('button',txt,cls);b.type='button';b.onclick=fn;return b}
function glyph(g){let s=el('span',g,'glyph');s.ariaHidden='true';return s}
function icon(){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.innerHTML='<use href="#down"/>';return svg}
for(let i=0;i<28;i++)$('rays').innerHTML+='<path transform="rotate('+i*360/28+' 24 24)" d="M24 8V'+(i%2?4:1)+'"/>'
const packs=["fortune","affection","haven","wishes","turning","solstice","zodiac-spring","zodiac-summer","zodiac-winter"]
const artURL=(i,mini=false)=>'art/'+packs[Math.floor(i/4)]+(mini?'-mini':'')+'.webp'
const artIndex=r=>r.edition||r.bySign?24+r.sign:scenes[r.scene]?r.scene:16
const artLabel=i=>i>=24?signs[i-24]:scenes[i][0]
let fixed=null
function art(i,cls='mini'){
 const e=el('span','',cls)
 const preview='url("'+artURL(i,true)+'")'
 e.style.backgroundImage=cls==='engraving'?'url("'+artURL(i)+'"),'+preview:preview
 e.style.backgroundPosition=(i%2?'99.5%':'0.5%')+' '+(i%4>1?'99.5%':'0.5%')
 if(cls==='engraving'){e.setAttribute('role','img');e.setAttribute('aria-label',artLabel(i))}
 else e.ariaHidden='true'
 return e
}
function reflect(){
 const val=$('question').value
 const i=fixed??(val.trim()?detect(val,mode):null)
 $('chosenTopic').textContent=i===null?'24 темы':scenes[i][0]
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
 const foot=el('div','','shuffle');foot.append(btn('По моему вопросу','link',()=>chooseScene(null)),btn('Случайная тема','link',()=>chooseScene(pick(scenes.map((_,i)=>i),fixed))))
 box.append(foot);openModal()
}
$('browse').onclick=$('retopic').onclick=browse
$('question').oninput=()=>{fixed=null;reflect()}
function update(){
 reflect()
 $('sign').replaceChildren(art(24+sign),el('span',signs[sign]),icon())
 $('tone').replaceChildren(glyph(glyphs[mode]),el('span',modes[mode]),icon())
 $('friendBox').hidden=!forFriend
 $('self').setAttribute('aria-pressed',String(!forFriend))
 $('pal').setAttribute('aria-pressed',String(forFriend))
 document.querySelector('label[for="sign"]').textContent=forFriend?'Знак друга':'Знак зодиака'
 document.querySelector('label[for="question"]').textContent=forFriend?'О чём мечтает друг?':'Чего тебе очень хочется?'
 $('go').lastChild.textContent=forFriend?'Погадать на друга':'Получить прогноз'
 $('question').placeholder=forFriend?'Например, она устала всё тянуть сама. Когда о ней тоже кто-нибудь позаботится?':'Например, я пять лет делаю свой проект по вечерам. Когда смогу жить на доход от него?'
 document.querySelector('.intro').textContent=forFriend?'Подари близкому человеку гороскоп, в который ему захочется поверить.':'Да, мы тоже не верим в гороскопы. Но, блин, как же иногда хочется.'
 $('examples').replaceChildren(...(forFriend?friendExamples:examples).map(([label,value])=>btn(label,'pill',()=>suggest(value))))
 $('hint').textContent=forFriend?'Добавь деталь, по которой друг узнает себя. Можно оставить поле пустым.':'Для личного прогноза добавь одну деталь о себе. Без вопроса получишь гороскоп по знаку.'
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
 b.setAttribute('aria-pressed',String(i===(z?sign:mode)))
 b.append(z?art(24+i):glyph(glyphs[i]),label);box.append(b)
 })
 openModal()
}
const drafts=[{},{}]
function audience(friend){
 if(forFriend===friend)return
 drafts[+forFriend]={value:$('question').value,fixed}
 forFriend=friend
 $('question').value=drafts[+friend].value||''
 fixed=drafts[+friend].fixed??null
 update()
}
$('self').onclick=()=>audience(false)
$('pal').onclick=()=>audience(true)
$('nextFriend').onclick=()=>{audience(true);fixed=null;mode=0;$('friend').value='';$('question').value='';home();picker(true)}
$('sign').onclick=()=>picker(true);$('tone').onclick=()=>picker(false)
$('random').onclick=()=>{fixed=null;$('question').value=pick(forFriend?habits:samples,$('question').value);reflect();$('question').focus()}
$('about').onclick=$('about2').onclick=()=>{
 show('Как это работает?')
 for(const t of ['Выбери свой знак или знак друга. Напиши что-нибудь узнаваемое, например «Каждый год обещает не покупать новую ёлку. Их уже пять». Или выбери один из 24 сюжетов.','Для персонального прогноза мы передаём ИИ вопрос, знак, настроение, режим и выбранный сюжет. Имя из отдельного поля добавляется на устройстве. Детали вопроса могут попасть в ответ. Проверь карточку перед отправкой.','С включённым персональным прогнозом каждый раз запрашиваем новый текст, даже без вопроса. Проверяем повторы на устройстве. Если отключить эту опцию, закончится лимит или прервётся связь, возьмём готовый прогноз из колоды. В ней сюжеты могут повторяться. На устройстве хранятся последние 25 ответов с именами. Удалить их можно в разделе «Мои прогнозы».'])box.append(el('p',t))
 box.append(btn('Всё понятно','gold',()=>modal.close()));openModal()
}
function persist(){try{localStorage.setItem(key,JSON.stringify(saved))}catch{}}
function title(r){return r.name||signs[r.sign]}
function stamp(r){return [r.date,r.name?signs[r.sign]:'',r.edition?'Гороскоп знака':r.fallback?'':r.whole&&!r.ai?'Из колоды':modes[r.mode]].filter(Boolean).join('   ·   ')}
function fallbackText(reason){
 return ({day:'Лимит на сегодня исчерпан',minute:'Попробуй через минуту',repeat:'Звёзды повторились'})[reason]||'Личный прогноз не загрузился'
}
function paragraphs(r){return Array.isArray(r.story)&&r.story.length?[...r.story,r.c]:[r.a,r.b,r.c]}
function display(r,old=false){
 current=r;archived=old
 document.body.classList.add('readingNow')
 const i=artIndex(r),visual=art(i,'engraving');visual.id='visual';$('visual').replaceWith(visual)
 $('retopic').textContent='✦  '+(i>=24?'Выбрать тему':artLabel(i))+'  ✦'
 $('retopic').hidden=old&&i>=24
 $('retopic').title='Сменить тему'
 $('retopic').disabled=old
 $('origin').textContent=r.fallback?fallbackText(r.reason)+' · Прогноз из колоды':''
 $('origin').hidden=!r.fallback
 $('retry').hidden=old||!r.fallback||['day','minute'].includes(r.reason)
 $('origin').className=r.fallback?'fallback':''
 $('nextFriend').textContent=r.forFriend?'Ещё одному другу':'Погадать на друга'

 $('home').hidden=true;$('result').hidden=false
 $('stamp').textContent='✦  '+stamp(r);$('who').textContent=title(r)
 $('text').replaceChildren(...paragraphs(r).map(p=>el('p',p)))
 $('edit').textContent=old?'К новому вопросу':'Изменить вопрос'
 $('flip').textContent=r.mode===2?'Хочу верить':'А теперь без пиздежа'
 $('flip').hidden=old||(!r.ai&&!r.edition);$('again').textContent=old?'Новый прогноз':r.ai||r.edition||r.fallback?'Погадать ещё':'Другой прогноз'
 if(!old){saved.unshift(r);saved=saved.slice(0,25);persist()}
 window.scrollTo(0,0)
}
let pending=null
function stop(){
 const request=pending
 if(!request)return
 pending=null
 request.abort()
 $('loading').close()
}
function reveal(sign,signal){
 $('orbitSign').replaceChildren(art(24+sign))
 $('orbitName').textContent=signs[sign]
 const status=$('status')
 status.textContent='Сверяемся со звёздами…'
 $('loading').showModal()
 const steps=[
  [950,editions[sign][1]+' берёт слово…'],
  [1900,'Собираем твой прогноз…'],
  [5200,'Сатурн с Юпитером ещё договариваются…'],
  [12500,'У звёзд есть что добавить…'],
  [22000,'Чуть дольше обычного. Ждём ответ…']
 ]
 const timers=steps.map(([ms,line])=>setTimeout(()=>{status.textContent=line},ms))
 const ready=new Promise(resolve=>{
  timers.push(setTimeout(resolve,2850))
  signal.addEventListener('abort',()=>{timers.forEach(clearTimeout);resolve()},{once:true})
 })
 return {ready,clear:()=>timers.forEach(clearTimeout)}
}
$('cancel').onclick=stop
$('loading').oncancel=stop
async function generate(){
 if(pending)return
 
 const q=$('question').value.trim(),name=forFriend?$('friend').value.trim():''
 const bySign=!q&&fixed===null&&mode!==4
 const topic=fixed??(bySign?freshChoice([15,16,19,17],saved.filter(r=>r.bySign&&!r.ai).map(r=>r.scene)):null)
 const baseReading=forecast(sign,mode,q,'',saved,topic)
 const r={...baseReading,name,forFriend,bySign}
 const controller=new AbortController()
 pending=controller
 const intro=reveal(sign,controller.signal)
 const cover=new Image()
 cover.src=artURL(artIndex(r))
 let timer
 try{
  if(!$('ai').checked)return
  timer=setTimeout(()=>controller.abort(),32500)
  let question=q.replace(/\S+@\S+|https?:\/\/\S+|sk-[\w-]{10,}|\+?\d(?:[\s().-]*\d){9,}/gi,'…')
  if(name.length>1)question=question.replace(new RegExp(name.replace(/[.*+?^\x24{}()|[\]\\]/g,'\\$&'),'gi'),'…')
  const rejected=[]
  for(let attempt=0;attempt<2;attempt++){
   if(controller.signal.aborted||pending!==controller)return
   const recent=[...rejected,...saved]
   const angle=newAngle(recent)
   const focus=bySign?freshChoice(Array.from({length:12},(_,i)=>i),recent.map(r=>r.focus)):undefined
   const response=await fetch('https://stars-severenit-api.vercel.app/api/forecast',{
    method:'POST',signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({question,sign,angle,focus,mode:forFriend&&mode===0?6:mode,forFriend,scene:fixed})
   })
   const data=await response.json()
   if(controller.signal.aborted||pending!==controller)throw Error('offline')
   if(!response.ok)throw Error(data.error||'offline')
   const {scene,a,b,c,story}=data
   if(!Number.isInteger(scene)||!scenes[scene]||!Array.isArray(story)||story.length<2||![a,b,c,...story].every(t=>typeof t==='string'&&t.trim()))throw Error('offline')
   if(repeated(data,saved)){
    if(attempt)throw Error('repeat')
    rejected.push({angle:data.angle??angle,focus,ai:true},{angle,ai:true})
    $('status').textContent='Звёзды повторились. Спросим иначе…'
    continue
   }
   Object.assign(r,{scene:fixed??scene,a,b,c,story,focus,angle:data.angle??angle,ai:true})
   if(!bySign&&artIndex(r)!==artIndex(baseReading))cover.src=artURL(artIndex(r))
   break
  }
 }catch(err){
  r.reason=['day','minute','repeat'].includes(err.message)?err.message:'offline'
  r.fallback=true
 }finally{
  clearTimeout(timer)
  await intro.ready
  intro.clear()
  if(pending===controller){pending=null;$('loading').close();display(r)}
 }
}
function home(){document.body.classList.remove('readingNow');$('result').hidden=true;$('home').hidden=false;update();window.scrollTo(0,0)}
$('brand').onclick=$('edit').onclick=home
$('ask').onsubmit=e=>{e.preventDefault();generate()}
$('retry').onclick=()=>generate()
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
 c.save();c.beginPath();c.roundRect(200,180,680,680,[104,104,36,36]);c.clip()
 c.drawImage(img,(i%2+.005)*w,(Math.floor(i%4/2)+.005)*h,w*.99,h*.99,200,180,680,680)
 c.restore();c.beginPath();c.roundRect(188,168,704,704,[116,116,48,48]);c.strokeStyle='#c9a66c';c.lineWidth=2;c.stroke()
 center('✦','62px Georgia',189,gold)
 center([i<24?artLabel(i):'',stamp(r)].filter(Boolean).join('   ·   '),'32px Arial',941,gold)
 center(title(r),'italic 86px Georgia',1030,cream)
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
 while(lines.at(-1).y>448&&size>24)lines=layout(--size)
 const y0=1315-lines.at(-1).y/2
 for(let l of lines)center(l.line,l.font,y0+l.y,l.j===2?gold:cream)
 center('Зар Захаров   ·   TG @zarzakharov','34px Arial',1640,gold)
 center('severenit.github.io/zvezdy','30px Arial',1690,'#c8c0da')
 return can
}
function shareFile(blob,filename,label){
 if(!navigator.share||!navigator.canShare||typeof File!=='function')return null
 const data={files:[new File([blob],filename,{type:blob.type})]}
 try{if(!navigator.canShare(data))return null}catch{return null}
 return btn(label,'pill send',async e=>{
  const button=e.currentTarget
  try{await navigator.share(data)}
  catch(err){if(err.name!=='AbortError')button.textContent='Скачай файл и отправь вручную'}
 })
}
function download(blob,filename,label,cls){
 const url=URL.createObjectURL(blob),link=el('a',label,cls)
 link.href=url;link.download=filename
 modal.addEventListener('close',()=>setTimeout(()=>URL.revokeObjectURL(url),20000),{once:true})
 return link
}
function copyButton(label,value){
 return btn(label,'link',async e=>{
  const button=e.currentTarget
  try{
   await navigator.clipboard.writeText(value)
   button.textContent='Скопировано'
   setTimeout(()=>button.textContent=label,1800)
  }catch{
   const field=el('textarea')
   field.value=value;field.readOnly=true;button.replaceWith(field);field.select()
  }
 })
}
function storyExport(can,filename,note){
 const make=btn('✦  Сторис с музыкой · 12 сек','gold save',async()=>{
  make.disabled=true
  make.textContent='Собираем видео…'
  const controller=new AbortController()
  const cancel=()=>controller.abort()
  modal.addEventListener('close',cancel,{once:true})
  const timeout=setTimeout(()=>{cancel();make.disabled=false;make.textContent='Собрать видео ещё раз';note.textContent='Слишком долгая сборка. Сохрани PNG или попробуй ещё раз.'},60000)
  try{
   const {makeStory}=await import('./story.js')
   const blob=await makeStory(can,controller.signal,n=>make.textContent='Собираем видео · '+n+'%')
   if(!modal.open||!can.isConnected)return
   controller.signal.throwIfAborted()
   const save=download(blob,filename,'Скачать MP4','gold save')
   const share=shareFile(blob,filename,'Поделиться видео')
   const video=el('video')
   video.controls=true;video.playsInline=true;video.preload='metadata'
   video.src=save.href;video.poster=can.toDataURL('image/jpeg',.88)
   video.setAttribute('aria-label','Прогноз с музыкой')
   modal.addEventListener('close',()=>{video.pause();video.removeAttribute('src');video.load()},{once:true})
   can.replaceWith(video)
   note.textContent='Послушай и сохрани ролик. В сторис добавь ссылку на гадание и отметку @zarzakharov.'
   make.replaceWith(...(share?[share,save]:[save]))
   modal.scrollTop=0
  }catch(err){
   if(!modal.open||!can.isConnected)return
   if(err.message==='codec'){
    make.remove()
    note.textContent='Здесь недоступна сборка MP4. Сохрани картинку и добавь музыку в редакторе сторис.'
   }else{
    make.textContent='Собрать видео ещё раз'
    note.textContent='Видео не собралось. Попробуй ещё раз или скачай картинку.'
   }
  }finally{
   make.disabled=false
   clearTimeout(timeout)
   modal.removeEventListener('close',cancel)
  }
 })
 return make
}
async function card(){
 const r=current,img=new Image();img.src=artURL(artIndex(r))
 show('Поделиться прогнозом','sharing');box.append(el('p','Проявляем звёзды…'));openModal()
 const linkTo='https://severenit.github.io/zvezdy/#friend'
 const message=[r.name?r.name+' · '+signs[r.sign]:title(r),...paragraphs(r),'✦ Теперь твоя очередь. Погадай на меня 👇'].join('\n\n')
 const txt=message+'\n'+linkTo
 const telegram=btn('Весь прогноз в Telegram','pill telegram',()=>{
  window.open('https://t.me/share/url?url='+encodeURIComponent(linkTo)+'&text='+encodeURIComponent(message),'_blank','noopener,noreferrer')
 })
 const copy=copyButton('Скопировать весь прогноз',txt)
 try{
  await img.decode()
  if(!modal.open||r!==current||$('heading').textContent!=='Поделиться прогнозом')return
  const can=poster(r,img)
  const blob=await new Promise(resolve=>can.toBlob(resolve,'image/png'))
  if(!blob)throw Error('PNG')
  if(!modal.open||r!==current||$('heading').textContent!=='Поделиться прогнозом')return
  const filename='zvezdy-'+(artIndex(r)+1)
  const link=download(blob,filename+'.png','Скачать PNG','pill')
  const share=shareFile(blob,filename+'.png','Поделиться PNG')
  const images=el('div','','shareRow')
  images.append(...(share?[link,share]:[link]))
  const note=el('p','Вертикальная карточка для сторис. Можно добавить музыку и сохранить видео.','note')
  note.setAttribute('role','status')
  const extras=el('div','','shareRow')
  extras.append(copyButton('Скопировать ссылку','https://severenit.github.io/zvezdy/'),copyButton('Скопировать @zarzakharov','@zarzakharov'))
  box.replaceChildren(can,note,storyExport(can,filename+'.mp4',note),images,telegram,extras,copy)
 }catch{
  if($('heading').textContent==='Поделиться прогнозом')box.replaceChildren(el('p','Не удалось загрузить иллюстрацию. Проверь соединение или скопируй текст.'),btn('Повторить','pill',()=>{modal.close();card()}),telegram,copy)
 }
}
$('pictureBtn').onclick=card
update()
