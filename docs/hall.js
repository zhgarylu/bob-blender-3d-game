const $=id=>document.getElementById(id)
const icons={
 helm:'M3 5l5 3 4-6 4 6 5-3-2 10-7 7-7-7z M8 12l4 2 4-2m-4 2v7',
 swords:'M3 3l4 1 13 14-2 2L4 7z M14 20l6-6m-1 5 2 2 M14 8l3-4 4-1-1 4-4 4M8 14l-5 6 1 1 6-5m-6-2 6 6',
 link:'M10 13a4 4 0 0 0 6 0l4-4a4.3 4.3 0 0 0-6-6l-2 2 M14 11a4 4 0 0 0-6 0l-4 4a4.3 4.3 0 0 0 6 6l2-2',
 github:'M9 22v-4c-4 1-4-2-6-2m12 6v-4c0-1-.2-1.5-1-2 3-.3 6-1.5 6-6 0-1-.3-2-1.2-3 .4-1.1.3-2.5 0-4-1.4 0-2.7.5-4 1.4a11 11 0 0 0-6 0A7 7 0 0 0 5 3c-.5 1.4-.5 3 0 4-1 1-1.3 2-1.3 3 0 4.5 3 5.7 6 6-.7.5-.7 1-1 2',
 play:'M6 4l13 8-13 8z',pause:'M6 4h3v16H6zM15 4h3v16h-3z',
 prev:'M5 5v14M19 5L8 12l11 7z',next:'M19 5v14M5 5l11 7-11 7z',
 full:'M3 9V4h6m6 0h6v5m0 6v5h-6m-6 0H3v-5',
 view:'M2 7h5l2-3h6l2 3h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 orbit:'M5 10c-.6-8 10-11 13-3s-3 15-10 12M3 9c-6 10 18 6 19 1 .4-2-3-3-6-3 M5 17l3 3-4 1',
 cube:'M12 2l9 5v10l-9 5-9-5V7z M3 7l9 5 9-5m-9 5v10M3 17l9-5 9 5M12 2v10',
 stars:'M10 3c0 6 2.5 9 8 9-6 0-8 3-8 9 0-6-2-9-8-9 6 0 8-3 8-9zM19 2v6m-3-3h6m-4 12v5m-2.5-2.5h5',
 mouse:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0zM12 6v4',
 enter:'M21 4v10H4m5-5-5 5 5 5',
 shuffle:'M3 6h3c5 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
 silent:'M3 9h4l6-5v16l-6-5H3z M17 10l5 5m0-5-5 5',
 sound:'M3 9h4l6-5v16l-6-5H3z M16 8q4 4 0 8m3-11q6 7 0 14',
 guard:'M12 2l8 3v6q-1 7-8 11-7-4-8-11V5z M12 6v11M8 10h8',
 run:'M2 10h6m-7 4h5m12-10a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M8 9l5-2 3 4h5m-8-4-3 7 5 2v6m-5-8-3 5H2',
 axe:'M4 21L18 3M9 5l10 9M8 4C5 5 4 7 3 11l7-1m10 4q-1 3-6 5l1-8M8 17l-2-2',
 arrow:'M3 21L20 4m-7 1 8-2-2 8M8 17l-5 1m5-1-1 5M2 10q10-1 12-8M14 22q1-10 8-12',
 ring:'M11 11a5 5 0 1 0-9 3l-1 4 4-1a5 5 0 0 0 6-6zM14 12a5 5 0 1 0 6-6l2-4-5 2q-4 2-3 8zM8 4l1-2M16 20l1 2',
 leap:'M3 15l9-8 9 8M3 21l9-8 9 8M7 7l5-5 5 5',
 dash:'M3 6l6 6-6 6m6-12 6 6-6 6m6-12 6 6-6 6',
 vortex:'M12 9c5-1 5 7 0 7-8 0-8-12 0-12 12 0 12 16 0 16-7 0-11-6-9-13m14-3 5 2-2-4M7 20l-5-2 2 4'
}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="'+(['play','pause'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const chars=[
 ['ember','烬角','EMBERHORN','霜焰重卫','巨斧破阵，重甲迎击。','axe','vortex'],
 ['aster','星璃','ASTERIA','星陨法师','星盘引路，群星陨落。','stars','stars'],
 ['gale','青翎','QINGLING','疾风弓手','借风跃起，满弦穿云。','arrow','leap'],
 ['moon','蚀月','SHIYUE','双环影刃','双环离手，回旋追猎。','ring','vortex']
]
let key='',frame=null,inner=null,run=0,move=0,angle=0,audio=false,dialogTimer,seed,previous='ember',fallback=false,velocity='1×',max=0
const get=id=>inner?.document.getElementById(id),click=id=>get(id)?.click(),press=(el,x)=>el.setAttribute('aria-pressed',String(!!x))
const tell=t=>{clearTimeout(dialogTimer);$('note').hidden=false;$('note').textContent=t;dialogTimer=setTimeout(()=>$('note').hidden=true,1900)}
const hash=()=>key==='raid'?'raid/'+seed:key+'/'+move
const updateLink=()=>history.replaceState(null,'','#'+hash())
function setPlay(){
 const playing=get('play')?.textContent==='暂停'
 if($('play').dataset.playing!==String(playing)){
  $('play').dataset.playing=playing;$('play').innerHTML=icon(playing?'pause':'play')
 }
}
function transfer(){
 const e=get('seek')
 if(!e||!inner.ready)return
 const v=+e.value,m=+e.max
 if(m!==max){max=m;$('seek').max=m}
 $('seek').value=v;$('seek').style.setProperty('--at',100*v/m+'%')
 $('clock').textContent=key==='raid'?(v/30).toFixed(1)+' / '+((m+1)/30).toFixed(1)+' s':Math.round(v)+' / '+m+' 帧'
 if(key==='raid'){
  $('chapter').selectedIndex=get('chapter').selectedIndex
  if($('brief').offsetWidth&&inner.battleState){
   const st=inner.battleState(v),a=st.attack
   const title=a?a.name+' · '+chars[a.target][1]:st.intent
   if($('intent').textContent!==title)$('intent').textContent=title
   chars.forEach(([,name],i)=>{
    const card=$('squad').children[i],action=inner.report.moves.find(m=>m.i===i&&m.start<=v&&v<m.end)
    const desc=st.party[i]<=0?'倒地':action?.title||st.why[i]
    if(card.lastChild.textContent!==desc)card.lastChild.textContent=desc
    card.style.setProperty('--hp',Math.max(0,st.party[i])+'%')
   })
  }
 }
 else press($('spin'),get('spin').classList.contains('active'))
 setPlay()
}
function update(){if(inner&&!document.hidden)transfer();requestAnimationFrame(update)}
function seek(v){const e=get('seek');if(!e)return;e.value=v;e.oninput({target:e});transfer()}
function refreshTools(){
 for(let k of ['wire','fx','spin'])press($(k),get(k)?.classList.contains('active'))
 $('view').querySelector('span').textContent=['主视角','侧面','俯视'][angle]
}
function chooseMove(index){
 const buttons=get('actions')?.children
 if(!buttons?.[index])return
 move=index;buttons[move].click()
 ;[...$('moves').children].forEach((b,j)=>press(b,j===move))
 refreshTools();updateLink()
}
function switchAudio(){
 audio=!audio;$('mute').innerHTML=icon(audio?'sound':'silent')
 press($('mute'),audio);click(key==='raid'?'sound':'audio')
}
function chooseSeed(n){if(!/^\d{1,9}$/.test(n))return tell('请输入 1 至 9 位数字');load('raid',+n)}
function showVideo(id){
 if(id!==run)return
 inner=null;frame.remove();fallback=true;document.body.classList.add('video');$('loading').hidden=true;$('fallback').hidden=false
 let video=$('fallback').querySelector('video')
 $('fallback').querySelector('p').textContent='3D 加载未完成，正在展示'+(key==='raid'?' 12 号战局':chars.find(x=>x[0]===key)[1])+'实录。'
 video.src='clips/'+key+'.mp4';video.muted=!audio;video.play().catch(()=>{})
}
async function load(k,value=0){
 const turn=++run
 clearTimeout(dialogTimer);$('note').hidden=true;key=k;inner=null;angle=0;max=0;fallback=false
 const raid=key==='raid',i=chars.findIndex(c=>c[0]===key)
 if(raid)seed=value;else previous=key
 history.replaceState(null,'','#'+key+'/'+value)
 $('fallback').querySelector('video').pause()
 document.body.classList.toggle('combat',raid);document.body.classList.remove('video')
 $('loading').hidden=false;$('fallback').hidden=true
 $('loading').querySelector('span').textContent=raid?'正在推演战局':'正在装配角色'
 press($('gallery'),!raid);press($('battle'),raid)
 if(!raid){
  const [,name,en,job,desc]=chars[i]
  $('number').textContent='0'+(i+1);$('roman').textContent=en
  document.querySelector('h1').textContent=name;$('job').textContent=job;$('story').textContent=desc
  ;[...$('roster').children].forEach((el,j)=>press(el,i===j))
  $('moves').replaceChildren();$('count').textContent=''
 }else{
  $('seed').value=seed
  document.querySelectorAll('[data-seed]').forEach(el=>press(el,+el.dataset.seed===seed))
  $('cam').querySelector('span').textContent='跟拍'
 }
 document.title=(raid?'AI 讨伐战 · '+seed:chars[i][1]+' · '+chars[i][3])+' | 蚀日王庭'
 const f=document.createElement('iframe')
 f.title=raid?'四人自主战斗':'3D 角色，可拖动旋转'
 f.allow='autoplay; fullscreen';f.src='app/'+k+'.html'+(raid?'?seed='+seed:'')
 frame=f;$('viewport').replaceChildren(f)
 const started=performance.now()
 while(turn===run){
  if(f.contentWindow?.loadFailure||performance.now()-started>45000){showVideo(turn);return}
  if(f.contentWindow?.ready)break
  await new Promise(r=>setTimeout(r,65))
 }
 if(turn!==run)return
 inner=f.contentWindow;inner.onkeydown=keyboard;inner.document.body.classList.add('clean')
 inner.document.addEventListener('webglcontextlost',()=>showVideo(turn),true)
 if(raid){
  $('chapter').replaceChildren(...[...get('chapter').options].map(o=>new Option(o.text,o.value)))
  $('seed').value=seed=inner.report.seed;updateLink()
 }else{
  const times=inner.__getTimeline()
  $('count').textContent='0'+times.length
  ;[...get('actions').children].forEach((el,j)=>{
    const b=document.createElement('button')
    b.innerHTML=icon(['guard','run',chars[i][5],chars[i][6],'dash','stars'][j])+el.textContent+'<span>'+Math.round(times[j].dur*30)+' F</span>'
    b.onclick=()=>chooseMove(j)
    $('moves').append(b)
  })
  chooseMove(Math.max(0,Math.min(times.length-1,value)))
 }
 if(audio)click(raid?'sound':'audio')
 for(let m=0;m<3&&get('speed').textContent!==velocity;m++)click('speed')
 $('speed').textContent=get('speed').textContent
 transfer();$('loading').hidden=true
}
function fromHash(){
 const [route,n]=location.hash.slice(1).split('/')
 if(route==='raid')load('raid',/^\d{1,9}$/.test(n)?+n:12)
 else load(chars.some(x=>x[0]===route)?route:'ember',/^\d$/.test(n)?+n:0)
}
for(const [k,name] of chars){
 const card=document.createElement('div')
 card.innerHTML='<img src="images/'+k+'.jpg" alt=""><b>'+name+'</b><span></span>'
 $('squad').append(card)
 const b=document.createElement('button')
 b.innerHTML='<span class="portrait"><img alt="" src="images/'+k+'.jpg"></span>'+name
 b.onclick=()=>load(k);$('roster').append(b)
}
$('gallery').onclick=()=>{if(key==='raid')load(previous)}
$('battle').onclick=()=>{if(key!=='raid')load('raid',12)}
$('retry').onclick=()=>load(key,key==='raid'?seed:0)
$('new').onclick=()=>{let id;do{id=Math.floor(Math.random()*900000)+100000}while(id===seed);load('raid',id)}
document.querySelectorAll('[data-seed]').forEach(b=>b.onclick=()=>chooseSeed(b.dataset.seed))
$('choose').onsubmit=e=>{e.preventDefault();chooseSeed($('seed').value)}
$('cam').onclick=()=>{if(inner){click('cam');$('cam').querySelector('span').textContent=get('cam').textContent}}
$('chapter').onchange=e=>{if(inner){get('chapter').value=e.target.value;get('chapter').onchange()}}
$('mute').innerHTML=icon('silent')
$('mute').onclick=()=>{switchAudio();if(fallback)$('fallback').querySelector('video').muted=!audio}
$('share').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);tell('已复制当前演示链接')}catch{prompt('复制当前演示链接',location.href)}}
$('view').onclick=()=>{if(inner){angle=(angle+1)%3;click(['reset','side','top'][angle]);refreshTools();tell($('view').querySelector('span').textContent)}}
for(let k of ['wire','fx','spin'])$(k).onclick=()=>{if(inner){click(k);refreshTools()}}
$('speed').onclick=()=>{if(inner){click('speed');$('speed').textContent=velocity=get('speed').textContent}}
$('play').onclick=()=>click('play')
$('seek').oninput=e=>seek(e.target.value)
$('prev').onclick=()=>seek(Math.round(+$('seek').value)-1)
$('next').onclick=()=>seek(Math.round(+$('seek').value)+1)
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{tell('当前设备请切换横屏查看')}}
function keyboard(e){
 if(['INPUT','SELECT'].includes(e.target?.tagName)||e.ctrlKey||e.metaKey||e.altKey)return
 const id={Space:'play',KeyM:'mute',ArrowLeft:'prev',ArrowRight:'next',KeyF:'full'}[e.code]
 if(id){e.preventDefault();$(id).click()}
}
for(const [id,title] of Object.entries({view:'切换视角',spin:'环绕',wire:'线框',fx:'特效',cam:'切换镜头'})){$(id).title=title;$(id).setAttribute('aria-label',title)}
window.onkeydown=keyboard;window.onhashchange=fromHash
fromHash();update()
