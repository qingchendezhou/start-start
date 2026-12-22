{
 const color='#74e2ff',fibs=[1,1,2,3,5,8,13],marks=[5,8,13,68]
 const names=['加珠器','分裂器','记忆轮','回旋环'],symbols=['+3','×2','+F','↻ ×2'],hues=['#ffce75','#69e8ff','#eb9dff','#91ffac']
 const pos=i=>[184+i*148,149+(i%2)*47]
 function calc(list,f){
  const out=[1]
  for(const j of list){const v=out.at(-1);out.push([v+3,2*v,v+f,2*v][j])}
  return out
 }
 function release(){
  const a=[...S.slots],f=fibs[S.step]
  S.batch={a,f,x:calc(a,f),grid:S.grid}
  if(a.includes(2))S.step=(S.step+1)%7
 }
 function up(){
  return [null,[5,0,'装上分裂器','把整批珠子翻倍'],[64,2,'装上记忆轮','按 1、1、2、3、5、8、13 循环加珠'],[180,3,'装上回旋环','绕环再翻一倍'],[450,4,'启动三层钉板','每层一分为二，结算 ×8']][S.slots.length]
 }
 function locate(p){return S.slots.findIndex((_,i)=>hypot(pos(i)[0]-p.x,pos(i)[1]-p.y)<59)}
 function swap(a,b){[S.slots[a],S.slots[b]]=[S.slots[b],S.slots[a]];S.pick=-1;tip('已换位，下一批生效')}
 function act(id){
  if(id==='start'&&!S.batch){release();return}
  if(id==='buy'){
   const u=up()
   if(!u||S.grid||S.coins<u[0]||S.done<u[1])return
   S.coins-=u[0];if(S.slots.length===4)S.grid=true;else S.slots.push(S.slots.length)
   S.pick=-1;tip('安装完成，下一批生效');chime()
  }
  if(id.startsWith('pick')){
   const i=+id.slice(4)
   if(i>=S.slots.length)return
   if(S.pick<0||S.pick===i)S.pick=S.pick===i?-1:i
   else swap(S.pick,i)
  }
  if(id.startsWith('move'))swap(+id[4],+id[5])
 }
 function tick(dt){
  if(!S.batch)return
  S.phase+=dt/1.95
  if(S.phase<1)return
  const b=S.batch.x.at(-1),gain=b*mult()*(S.batch.grid?8:1)
  S.total+=gain;S.coins+=gain;S.phase-=1;pop(395,498,'+'+gain)
  if(b===marks[S.done]){S.done++;tip('订单 '+b+' 颗 · 交付完成');chime()}else ping(-4,.15)
  if(!S.slots.length)S.slots.push(0)
  release()
 }
 const won=()=>S.done===4&&S.total>=2600
 function ui(){
  const target=marks[S.done],u=up(),f=fibs[S.step],next=calc(S.slots,f),values=fibs.map(n=>calc(S.slots,n).at(-1))
  let hint='拉下发射杆。首珠入仓后，将自动安装加珠器并连续发射。'
  let body=target?goal('本批恰好 '+target+' 颗',S.done,4,'订单 '+(S.done+1)+' / 4'):goal('装满弹珠仓',min(2600,S.total),2600)
  if(!S.batch)body+=note('四张精密订单　5 → 8 → 13 → 68<br>换一换装置顺序，试出指定的颗数。')+space+btn('start','发射首珠','自动运行，每批约 2 秒','▶',true,'primary')
  else{
   hint='同一批只加 3 颗。收集 5 枚弹珠购买分裂器。'
   if(S.slots.length){
    const n=S.slots.length
    body+=desc(S.pick<0?'下一批排列 · 点两件装置交换':'再选一件装置，或点原位取消')
    body+=tiles(...Array.from({length:4},(_,i)=>tile('pick'+i,i<n?symbols[S.slots[i]]+'<span>'+names[S.slots[i]]+'</span>':'＋',i===S.pick,i<n)))
    body+=note('下一批　'+next.join(' → ')+(S.grid?'　× 8':''))
    if(n>=3)body+=desc('从下一批开始的七批产量')+'<div class="sequence">'+fibs.map((_,i)=>{const v=values[(i+S.step)%7];return '<i class="'+(v===target?'hit':'')+'">'+v+'</i>'}).join('')+'</div>'
    if(n>=2)hint=['把 ×2 换到 +3 前面，试试先分裂再加珠。','把 +3 放到 ×2 前面，让新加入的珠子一起翻倍。','先加 3 再翻倍，记忆轮放在最后，等它吐出 5 颗。','先加 3，再加记忆轮，最后接两次翻倍。'][S.done]||'启动钉板后，每颗珠子会沿三层钉板分成 1、3、3、1 颗。'
    if(target&&values.includes(target))hint='排列正确！保持不动，等待对应批次入仓。'
    else if((S.done===2&&n===2)||(S.done===3&&n===3))hint='存够弹珠后，'+u[2]+'，继续完成订单。'
    if(!S.grid)body+=space+btn('buy',u[2],S.done>=u[1]?u[3]:'先完成 '+u[1]+' 张订单',u[0]+' 枚',S.done>=u[1]&&S.coins>=u[0],'primary')
    else body+=desc('三层钉板已启动 · 每批额外 ×8')
   }else body+=desc('首珠正在滚向收集仓…')
  }
  return {stats:[['弹珠余额',fmt(S.coins)],['本批珠数',S.batch?.x.at(-1)||1],['累计产量',fmt(S.total)]],body,hint:won()?'仓库已满！把整台机器装进下一颗弹珠。':hint}
 }
 function rail(d,ink){
  for(const [width,col] of [[40,'#020c25'],[34,'#30487e'],[29,ink],[24,'#091537'],[14,'#152859'],[6,'#203c64']])path(d,null,col,width)
  c.setLineDash([2,22]);path(d,null,'#b8f5ff9e',3);c.setLineDash([])
 }
 function poster(){
  bg('#112c69','#071335','#0c2954');grid('#ffffff0a',32);glow(421,125,335,'#2469ffaf')
  gear(722,40,118,20,.6,'#28528e','#0e204c')
  gear(70,302,155,20,.3,'#1c4277','#091639')
  sparkles(101,110)
  for(const [d,ink] of [['M-50 130 Q175 -10 355 162 T870 66','#fe8867'],['M-28 320 C235 389 232 -35 618 18 S753 363 291 185','#68dfff']])rail(d,ink)
  ball(156,191,42,'#ff995d');ball(589,78,29,'#efc372')
  at(0,0,1);c.shadowColor='#19f5ff';c.shadowBlur=24;path('M-10 363 Q300 405 577 241 T876 97',null,'#70eeff',32);end()
  rail('M-10 363 Q300 405 577 241 T876 97','#a0faff')
  ball(403,166,126,'#5ee4ff',true)
  star(304,92,32);star(490,234,16);star(658,273,14)
  at(219,80,1,-.21);tag('×2',0,0,'#ffe99e',83,47,31);end()
  ball(680,325,51,'#ed95ff')
 }
 function base(){
  bg('#09152e','#122957','#0b1b39');grid()
  for(let i=0;i<5;i++){let x=[100,734,75,694,400][i];gear(x,[464,94,290,380,216][i],85,17,.25,'#1d3c67','#102244')}
  const pts=[[65,165],...Array.from({length:4},(_,i)=>pos(i)),[713,205],[736,255],[708,296],[400,296]]
  rail('M'+pts.map(p=>p.join(' ')).join('L'),color)
  box(29,114,72,100,17,grad(0,114,0,214,'#475987','#112644'),'#92caff',3);box(44,137,42,55,19,'#061536')
  for(const x of [78,714]){
   const dir=x<400?1:-1
   at(x,405,dir,0,1);path('M-46 -60h150l83 120H-46Z','#142b53','#315291',4)
   for(let j=0;j<4;j++)box(-22+j*28,-30,13,57,6,'#26477b')
   end()
  }
  box(174,474,452,52,15,'#05142e','#78ccff',3)
 }
 function draw(){
  layer('pin',base)
  const b=S.batch,ph=S.phase
  const xs=[65,184,332,480,628,713,736,708,400],ys=[165,149,196,149,196,205,255,296,296],ts=[0,.10,.20,.30,.40,.46,.51,.56,.68]
  for(let i=0;i<4;i++){
   const [x,y]=pos(i),j=b?.a[i],col=hues[j]||'#416392'
   if(S.pick===i)dot(x,y,58,null,'white',2)
   if(j!==undefined)glow(x,y,80,col+'63')
   if(j===3){dot(x,y,47,null,'#17393d',12);dot(x,y,47,null,'#84ffde',3)}
   gear(x,y,52,16,T*.2*(i%2?1:-1),col,'#112043')
   dot(x,y,38,'#091a39',col,3)
   txt(j===undefined?'·':j===2?'+'+b.f:symbols[j],x,y,23,col)
   if(j!==undefined)tag(names[j],x,y+(i%2?63:-61),col,86,27,15)
  }
  const active=b?.grid,cc=active?'#ffcd6c':'#406184'
  for(let i=0;i<3;i++)for(let j=0;j<=i;j++){
   const x=400+(j-i/2)*90,y=330+i*46
   for(const d of [-1,1])line([[x,y],[x+45*d,y+46]],cc,2)
   dot(x,y,9,'#263958',cc,4)
  }
  for(let i=0;i<4;i++)txt([1,3,3,1][i],265+90*i,500,21,cc)
  if(!active)tag('三层钉板 · 未接通',400,395,'#c7dbff',176,38)
  if(!b){ball(65,165,19+sin(5*T),color);tag('发射',68,240,color,80);return}
  if(ph<.68){
   // Give the loop a fixed share of the trip without changing the production clock.
   const loop=b.a.indexOf(3)+1,lap=loop?.16:0,u=ph*(.68+lap)/.68
   const q=loop?(u-ts[loop])/lap:-1
   if(q>=0&&q<1){
    const x=xs[loop],y=ys[loop],theta=tau*q
    for(let j=0;j<min(10,b.x[loop]);j++){
     const a=theta-j*.25,r=47*clamp(5*min(q,1-q))
     ball(x+r*cos(a),y+r*sin(a),j?6:10,j%2?color:'#ffe295')
    }
    tag(b.x[loop],x+59,y-39,'white',48,26);return
   }
   const t=min(.679999,u-(q>=1?lap:0))
   let i=0;while(ts[i+1]<=t)i++
   const k=(t-ts[i])/(ts[i+1]-ts[i]),v=b.x[min(i,b.a.length)]
   const x=lerp(xs[i],xs[i+1],k),y=lerp(ys[i],ys[i+1],k)
   for(let j=0;j<min(12,v);j++){
    const a=j*2.4,r=sqrt(j)*8*sin(PI*k)
    ball(x+cos(a)*r,y+sin(a)*r,v<=2?12:7,j%2?color:'#ffdd81')
   }
   tag(v,x,y-47,'white',49,26)
  }else if(active){
   const h=(ph-.68)/.32*3.55-.55
   for(let j=0;j<(1<<max(0,Math.ceil(h)));j++){
    let x=400
    for(let k=0;k<3;k++)x+=45*((j>>k)&1?1:-1)*clamp(h-k)
    const spread=[0,-19,0,-19,19,0,19,0][j]*clamp(h-2)
    ball(x+spread,330+46*h-9*abs(sin(PI*h)),9,'#ffda71')
   }
  }else ball(400,296+197*pow((ph-.68)/.32,1.55),17,'#ffdc72')
 }
 register({id:1,title:'无穷弹珠',sub:'轨道组装 · 精准配数',color,end:'封装弹珠机',perk:'入仓收益',key:'start',help:'点击发射后，机器将自动运转。花弹珠安装装置，点击两块已安装的模块交换顺序，也可以在轨道上拖动。|订单看的是入钉板前整批珠子的数量。先做 5，再做 8、13、68。换位从下一批生效。记忆轮重复七个斐波那契数。|完成四张订单，累计 2600 枚后可以封装机器。新一轮收益增加，订单数量保持不变。',init:()=>({batch:null,slots:[],phase:0,coins:0,total:0,pick:-1,step:0,done:0,grid:false}),act,tick,draw,ui,poster,won,locate,
 hit(p,h){if(!S.batch)return 'start';const i=locate(p);if(i>=0)return h.from>=0&&i!==h.from?'move'+h.from+i:'pick'+i},
 emblem(r){gear(400,270,r*.55,13,T*.2,'#1d3e6c','#78e8ff')}
 })
}
