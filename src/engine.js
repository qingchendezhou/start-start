// Pure saved state per world, ephemeral interactions and visual effects per visit.
const games=[],register=g=>games.push(g),$=q=>document.querySelector(q)
let G=null,S=null,T=0,paused=false,speed=1,lastSave=0,uiDirty=true,returnScroll=0
let motion=null,fx=[],drag=null,ctxAudio=null,timerToast=0,storageOK=true
const lobby=$('#lobby'),main=$('#game'),canvas=$('#view'),panel=$('#console'),modal=$('#modal')
const icons={
 sound:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14',mute:'M3 9h4l5-5v16l-5-5H3z M16 10l5 5m0-5-5 5',
 pause:'M8 5v14M16 5v14',back:'M20 12H4m7-7-7 7 7 7',help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3v.2',
 full:'M3 9V4h6M15 4h6v5M21 15v5h-6M9 20H3v-5',reset:'M3 10a9 9 0 1 1 1 7M3 4v6h6',
 save:'M4 4h14l3 3v13H4z M8 4v6h8V4M8 20v-6h8v6',diamond:'M12 2 3 12l9 10 9-10z M12 8l-3 4 3 4 3-4z',
 star:'M12 2q1 9 10 10-9 1-10 10Q11 13 2 12q9-1 10-10Z',
 play:'M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z'
}
function icon(k,n=20){return `<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="${k==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="${k==='pause'?3:1.8}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`}
const logo=`<svg class="logo" width="56" height="56" viewBox="0 0 60 60" fill="none"><path d="M3 38 9 20Q11 13 21 13H39Q49 13 51 20L57 38Q59 46 52 49Q47 51 43 47L36 40H24L17 47Q13 51 8 49Q1 46 3 38" fill="#b5ff79"/><g stroke="#122027" stroke-width="4.2" stroke-linecap="round"><path d="M19 21v13m-6-6.5h12"/></g><circle cx="37" cy="30" r="3.3" fill="#172234"/><circle cx="44" cy="24" r="3.3" fill="#172234"/><path d="M50 -2Q51 5 58 6Q51 7 50 14Q49 7 42 6Q49 5 50-2" fill="#f0f8ff"/></svg>`
function storeKey(key){return 'tiny-arcade.v1.'+(games.length===1?'solo.':'')+key}
function read(key){try{return JSON.parse(localStorage.getItem(storeKey(key)))}catch{storageOK=false;return null}}
function write(key,value){try{localStorage.setItem(storeKey(key),JSON.stringify(value))}catch{storageOK=false}}
function save(){if(G&&S)write(G.id,S)}
let audioOn=read('audio')!==false
function audioStart(){if(!audioOn||!window.AudioContext)return;try{ctxAudio??=new AudioContext();if(ctxAudio.state==='suspended')ctxAudio.resume()}catch{}}
function ping(n=0,duration=.19,lag=0){
 if(!audioOn||!ctxAudio||ctxAudio.state!=='running')return
 const t=ctxAudio.currentTime+lag,o=ctxAudio.createOscillator(),a=ctxAudio.createGain()
 o.type='sine';o.frequency.value=392*pow(2,n/12);a.gain.setValueAtTime(.001,t);a.gain.exponentialRampToValueAtTime(.065,t+.009);a.gain.exponentialRampToValueAtTime(.0001,t+duration)
 o.connect(a);a.connect(ctxAudio.destination);o.start(t);o.stop(t+duration+.02)
}
function chime(){[0,4,7,12].forEach((n,i)=>ping(n,.38,i*.08))}
function tip(text){
 clearTimeout(timerToast);$('#toast').textContent=text;$('#toast').classList.add('show')
 timerToast=setTimeout(()=>$('#toast').classList.remove('show'),1800)
}
function pop(x,y,text,color=G.color){
 fx=fx.filter(p=>p.x!==x||p.y!==y||p.age>.32)
 fx.push({x,y,text,color,age:0})
 if(fx.length>28)fx.shift()
}
function effects(dt){
 for(const p of fx){
  p.age+=dt;const a=p.age;c.globalAlpha=clamp(1.4-1.5*a)
  for(let k=0;k<7;k++){let r=56*a*(1-a*.5),b=k*2.4;star(p.x+cos(b)*r,p.y+sin(b)*r-20*a,max(0,6-7*a),p.color,b)}
  if(p.text){c.shadowBlur=6;c.shadowColor='#070724';txt(p.text,p.x,p.y-20-48*a,23,'#fff');c.shadowBlur=0}
  c.globalAlpha=1
 }
 fx=fx.filter(p=>p.age<1)
}
const fmt=v=>floor(v).toLocaleString('en-US'), mult=()=>S.run+1
function btn(id,title,desc='',cost='',on=true,style=''){
 return `<button class="action ${style}" data-act="${id}" ${on?'':'disabled'}><span class="words"><b>${title}</b>${desc?'<small>'+desc+'</small>':''}</span>${cost?'<strong>'+cost+'</strong>':''}</button>`
}
function tile(id,label,selected=false,enabled=true){
 return `<button class="tile ${selected?'selected':''}" data-act="${id}" ${enabled?'':'disabled'}>${label}</button>`
}
const tiles=(...items)=>'<div class="tiles">'+items.join('')+'</div>'
const note=s=>'<div class="note">'+s+'</div>',desc=t=>'<p class="desc">'+t+'</p>',space='<div class="spacer"></div>'
function goal(name,progress,cap,label){
 return `<div class="goal"><div class="row"><span class="labels">${icon('diamond',17)}本轮目标</span><span class="count">${label||fmt(progress)+' / '+fmt(cap)}</span></div><h2>${name}</h2><div class="meter"><i style="width:${clamp(progress/cap)*100}%"></i></div></div>`
}
function stamp(id,ic,desc,withText=false){return `<button class="tool" id="${id}" title="${desc}" aria-label="${desc}">${icon(ic)}${withText?'<span>'+desc+'</span>':''}</button>`}
function menu(){
 $('#tools').innerHTML=(G?`<button class="tool" id="speed" title="切换速度" aria-label="切换速度">${speed}×</button>`+stamp('pause',paused?'play':'pause',paused?'继续':'暂停')+stamp('help','help','玩法说明'):'')+stamp('sound',audioOn?'sound':'mute',audioOn?'关闭声音':'开启声音')+stamp('full','full','切换全屏')
 if(G){
  $('#speed').onclick=()=>{speed=speed===1?2:speed===2?5:1;menu();tip('游戏速度 ×'+speed)}
  $('#pause').onclick=togglePause
  $('#help').onclick=()=>popup(G.title+' · 玩法',G.help)
 }
 $('#sound').onclick=()=>{audioOn=!audioOn;write('audio',audioOn);audioStart();ping(5);menu()}
 $('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{popup('全屏','当前环境无法切换全屏，可使用浏览器的全屏菜单。')}}
}
function togglePause(){
 if(motion)return
 paused=!paused;menu();$('#veil').hidden=!paused
 $('#veil').innerHTML=btn('play','继续游戏','','',true,'primary')
 $('#veil').querySelector('button').onclick=togglePause
 panel.inert=paused
}
function popup(title,text,confirm='',onOK){
 modal.innerHTML='<h2>'+title+'</h2>'+text.split('|').map(s=>'<p>'+s+'</p>').join('')+'<div class="flex">'+btn('cancel',confirm?'取消':'知道了','','',true,confirm?'':'primary')+(confirm?btn('ok',confirm,'','',true,'primary'):'')+'</div>'
 modal.querySelector('[data-act=cancel]').onclick=()=>modal.close()
 if(confirm)modal.querySelector('[data-act=ok]').onclick=()=>{modal.close();onOK()}
 drag=null;modal.showModal()
}
// Patch values in place so continuously updated counters never steal pointer or keyboard focus.
const temp=document.createElement('template')
function patch(a,b){
 for(let i=0;i<b.childNodes.length;i++){
  const n=b.childNodes[i],p=a.childNodes[i]
  if(!p){a.appendChild(n.cloneNode(true));continue}
  if(n.nodeName!==p.nodeName){p.replaceWith(n.cloneNode(true));continue}
  if(n.nodeType===3){if(p.data!==n.data)p.data=n.data;continue}
  for(const attr of [...p.attributes])if(!n.hasAttribute(attr.name))p.removeAttribute(attr.name)
  for(const attr of n.attributes)if(p.getAttribute(attr.name)!==attr.value)p.setAttribute(attr.name,attr.value)
  patch(p,n)
 }
 while(a.childNodes.length>b.childNodes.length)a.lastChild.remove()
}
function show(el,html){
 if(el._last===html)return
 temp.innerHTML=html;patch(el,temp.content);el._last=html
}
function ui(){
 const m=G.ui()
 show($('#stats'),m.stats.map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join(''))
 show($('#hint'),icon('star',19)+'<span>'+m.hint+'</span>')
 show(panel,m.body+(G.won()?btn('prestige',G.end,'下一轮 · '+G.perk+' ×'+(S.run+2),'↗',true,'primary'):''))
 uiDirty=false
}
function renderFooter(){
 $('footer').innerHTML=`<span class="mini">${icon('save',16)}${storageOK?'本机自动保存':'仅本次打开有效'}</span>`
 if(G){
  $('footer').innerHTML+=`<button id="reset" class="mini">${icon('reset',15)}本作重置</button>`
  $('#reset').onclick=()=>{if(!motion)popup('重新开始《'+G.title+'》？','将清除这款游戏的进度和转生加成，其他游戏不受影响。','确认重置',()=>{const game=G;S=fresh(game);save();openGame(game)})}
 }else{
  const marks=games.map(g=>read(g.id)?.run>0)
  $('footer').innerHTML+=`<span class="flex">已转生 ${marks.filter(Boolean).length} / 6 <span class="pips">${games.map((g,i)=>'<i style="background:'+(marks[i]?g.color:'')+'"></i>').join('')}</span></span>`
 }
}
function home(){
 save();G=null;S=null;drag=null;motion=null;cache.clear()
 document.body.className='';document.body.style.removeProperty('--accent');document.title='增量游乐场'
 $('#brand').innerHTML=logo+'<div><h1>增量游乐场</h1><div class="en">IDLE ARCADE</div></div>'
 main.hidden=true;lobby.hidden=false;lobby.innerHTML=''
 games.forEach(g=>{
  const state=read(g.id),b=document.createElement('button')
  b.className='cover';b.dataset.game=g.id;b.style.setProperty('--accent',g.color)
  b.innerHTML=`<div class="poster"></div><span class="artNo">0${g.id}</span>${state?'<span class="saved">'+(state.run?'第 '+(state.run+1)+' 轮':'继续')+'</span>':''}<div class="caption"><div><b>${g.title}</b><p>${g.sub}</p></div><div class="play">${icon('play',19)}</div></div>`
  poster(g,b.querySelector('.poster'));b.onclick=()=>{returnScroll=scrollY;openGame(g)};lobby.append(b)
 })
 menu();renderFooter();scrollTo(0,returnScroll)
}
function fresh(g,run=0){return {run,time:0,...g.init(run)}}
function openGame(g){
 G=g;S=read(g.id)||fresh(g);T=S.time;speed=1;paused=false;motion=null;drag=null;fx=[];cache.clear()
 document.body.className='playing';document.body.style.setProperty('--accent',g.color);document.title=g.title
 $('#brand').innerHTML=(games.length>1?stamp('back','back','选集',true):'')+'<h1>'+g.title+'</h1><span class="chip">第 '+(S.run+1)+' 轮 · ×'+mult()+'</span>'
 if($('#back'))$('#back').onclick=()=>{if(!motion)home()}
 lobby.hidden=true;main.hidden=false;panel.inert=false;$('#veil').hidden=true;$('#toast').className='';$('#toast').textContent='';main.removeAttribute('aria-busy')
 menu();ui();renderFooter();scrollTo(0,0);ping(4);save()
}
function prestige(){
 if(!G.won()||motion)return
 motion={age:0};drag=null;main.setAttribute('aria-busy','true');chime()
}
function dispatch(action){
 if(!G||paused||motion||modal.open)return
 if(action==='prestige')prestige();else G.act(action)
 ping(0,.095);ui();save()
}
function scene(dt){
 c=setup(canvas.getContext('2d'));c.setTransform(1.5,0,0,1.5,0,0)
 if(motion){
  motion.age+=dt;let k=clamp(motion.age/1.45),q=1-k*k
  bg('#080c1e','#1e1b3f');sparkles(207,180)
  at(400,270,max(.001,q),k*k*5);c.translate(-400,-270);G.draw();end()
  for(let j=0;j<70;j++){let r=q*(180+j*3),a=j*2.4+5*k;star(400+r*cos(a),270+r*sin(a),3,G.color,a)}
  if(k>.5){
   const rr=60*clamp((k-.5)*2)
   if(G.id===6)dot(400,270,rr,'#070719',G.color,4)
   else ball(400,270,rr,G.color,true)
   G.emblem?.(rr)
   txt(G.end,400,375,25);txt(G.perk+' ×'+(S.run+2),400,413,20,G.color)
  }
  if(motion.age>2.5){S=fresh(G,S.run+1);save();openGame(G);tip('新一轮已开始 · '+G.perk+' ×'+mult());chime()}
  return
 }
 G.draw();effects(dt)
}
